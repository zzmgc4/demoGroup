/* ============================================================
   用户端 H5
   ============================================================ */

function uTabbar() {
  const u = currentUser();
  const active = userActiveOrders(u.id).length;
  const items = [['home', '首页', ICONS.home], ['services', '服务', ICONS.grid], ['orders', '订单', ICONS.list], ['me', '我的', ICONS.user]];
  return `<div class="tabbar">${items.map(([k, label, icon]) => `
    <button class="tab ${UI.user.tab === k ? 'on' : ''}" onclick="Client.tab('${k}')">${icon}<span>${label}</span>
      ${k === 'orders' && active ? `<i class="dot">${active}</i>` : ''}</button>`).join('')}</div>`;
}

function serviceRow(s) {
  return `<div class="srow" onclick="Client.openService('${s.id}')">
    ${art(s)}
    <div class="si">
      <div class="sname">${esc(s.name)}</div>
      <div class="ssub">${s.category} · ${s.duration} · 已售 ${s.sold}</div>
      <div class="sbot">
        <div class="price">${s.price}<small>${s.priceType === '起' ? '起/' + s.unit : '/' + s.unit}</small></div>
        <button class="book-btn" onclick="event.stopPropagation();Client.openService('${s.id}')">预约</button>
      </div>
    </div>
  </div>`;
}

function userStepsHtml(o) {
  const labels = ['提交预约', '平台派单', '师傅接单', '上门服务', '验收支付'];
  const map = { '待派单': [1, 1], '待接单': [2, 2], '待上门': [3, 3], '服务中': [4, 4], '待验收': [4, 4], '已完成': [5, -1] };
  const [done, now] = map[o.status] || [1, 1];
  return `<div class="steps">${labels.map((l, i) => {
    const cls = i < done ? (i === now ? 'done now' : 'done') : '';
    return `<div class="ob-step ${cls}"><i>${i < done && i !== now ? '✓' : i + 1}</i>${l}</div>`;
  }).join('')}</div>`;
}

const Client = {
  tab(t) { UI.user.tab = t; UI.user.view = t; renderUser(); },
  go(view) { UI.user.view = view; if (['home', 'services', 'orders', 'me'].includes(view)) UI.user.tab = view; renderUser(); },
  back() {
    const pv = ['home', 'services', 'orders', 'me'].includes(UI.user.prevView) ? UI.user.prevView : 'home';
    UI.user.view = pv; UI.user.tab = pv; renderUser();
  },
  openService(id) {
    const cur = UI.user.view;
    if (['home', 'services'].includes(cur)) UI.user.prevView = cur;
    UI.user.serviceId = id;
    UI.user.view = 'detail';
    renderUser();
  },
  backDetail() { UI.user.view = 'detail'; renderUser(); },
  backToOrders() { UI.user.tab = 'orders'; UI.user.view = 'orders'; renderUser(); },

  /* ---------- 服务列表搜索 ---------- */
  setKw(v) { UI.user.kw = v; const box = $('#svcList'); if (box) box.innerHTML = serviceListHtml(); },
  setCat(c) { UI.user.cat = c; UI.user.kw = ''; renderUser(); },

  /* ---------- 预约 ---------- */
  goBooking() {
    const s = serviceById(UI.user.serviceId);
    if (!s) return;
    UI.user.booking = { qty: 1, appointment: '2026-12-26 09:00-11:00', desc: '', photo: '' };
    UI.user.view = 'booking';
    renderUser();
  },
  bumpQty(d) {
    const b = UI.user.booking;
    const next = (b.qty || 1) + d;
    if (next < 1) return;
    if (next > 5) { toast('单次预约最多 5 件'); return; }
    b.qty = next;
    renderUser(true);
  },
  setBookingField(k, v) { UI.user.booking[k] = v; if (k === 'photo') { const el = $('#bkPhotoName'); if (el) el.textContent = v || '未选择照片'; } },
  submitBooking() {
    const s = serviceById(UI.user.serviceId);
    if (!s) return;
    if (s.status !== '上架') { toast('该服务暂未开放预约'); return; }
    const b = UI.user.booking;
    const id = nextDailyId('D', DB.orders, 'id', 3);
    DB.orders.unshift({
      id, userId: DB.userId, serviceId: s.id, qty: b.qty || 1, appointment: b.appointment,
      desc: (b.desc || '').trim(), photos: b.photo ? [b.photo] : [],
      status: '待派单', workerId: null, dispatchMode: null, createdAt: nowDateTime(),
      assignedAt: null, acceptedAt: null, signedAt: null, finishedAt: null, finishNote: '',
      paidAt: null, payMethod: '', paid: 0, rating: 0, review: '', addons: [], cancelReason: ''
    });
    DB.messages.unshift({ id: 'm' + Date.now(), type: '订单', text: `订单 ${id} 已提交，平台正在为你匹配师傅`, time: nowShort(), read: false });
    UI.user.orderId = id;
    UI.user.tab = 'orders';
    UI.user.view = 'orderDetail';
    renderUser();
    toast('预约已提交，等待平台派单');
  },
  openOrder(id) {
    if (['orders'].includes(UI.user.view)) UI.user.prevView = 'orders';
    UI.user.orderId = id;
    UI.user.view = 'orderDetail';
    renderUser();
  },
  setOrderFilter(f) { UI.user.orderFilter = f; renderUser(); },
  rebook(serviceId) {
    UI.user.serviceId = serviceId;
    UI.user.booking = { qty: 1, appointment: '2026-12-26 09:00-11:00', desc: '', photo: '' };
    UI.user.view = 'booking';
    renderUser();
  },

  /* ---------- 取消 ---------- */
  cancelModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || !['待派单', '待接单', '待上门'].includes(o.status)) return;
    openModal('取消订单', `
      <p style="margin:0 0 10px">确定取消订单 <b>${o.id}</b>（${esc(serviceById(o.serviceId).name)}）吗？</p>
      <label class="field" style="margin-bottom:0"><span>取消原因</span>
        <select id="cancelReason"><option>时间冲突，改天再约</option><option>问题已自行解决</option><option>其他原因</option></select></label>`,
      `<button class="btn" onclick="closeModal()">再想想</button><button class="btn primary" onclick="Client.doCancel('${id}')">确认取消</button>`);
  },
  doCancel(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    o.cancelReason = ($('#cancelReason') && $('#cancelReason').value) || '用户取消预约';
    o.status = '已取消';
    notifyUser(o, '订单', `订单 ${o.id} 已取消，可随时重新预约`);
    closeModal();
    renderUser(true);
    toast('订单已取消');
  },

  /* ---------- 验收支付 ---------- */
  setPayMethod(m) {
    UI.user.payMethod = m;
    $$('.pay-opt').forEach(el => el.classList.toggle('on', el.dataset.m === m));
  },
  acceptModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待验收') return;
    const s = serviceById(o.serviceId);
    const total = orderTotal(o);
    openModal('确认验收并支付', `
      <p class="muted" style="margin:0 0 10px">${esc(s.name)} · ${o.qty}${s.unit}</p>
      <div class="fee-box">
        <div class="addon-line"><span>服务费 ${fmtY(s.price)} × ${o.qty}</span><b>${fmtY(orderBase(o))}</b></div>
        ${(o.addons || []).map(a => `<div class="addon-line"><span>现场加项 · ${esc(a.name)}</span><b>+ ${fmtY(a.amount)}</b></div>`).join('')}
        <div class="fee-total"><span>应付合计</span><b>${fmtY(total)}</b></div>
      </div>
      <div class="muted xs" style="margin:12px 0 6px">选择支付方式</div>
      ${['微信支付', '支付宝'].map(m => `<div class="pay-opt ${UI.user.payMethod === m ? 'on' : ''}" data-m="${m}" onclick="Client.setPayMethod('${m}')">
        <input type="radio" name="upay" ${UI.user.payMethod === m ? 'checked' : ''}><div><b>${m}</b></div></div>`).join('')}
      <p class="muted xs" style="margin:10px 0 0">确认后订单完成，费用由平台结算给师傅；如有问题可在完成后联系客服。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Client.payOrder('${id}')">确认支付 ${fmtY(total)}</button>`);
  },
  payOrder(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待验收') return;
    const total = orderTotal(o);
    o.paid = total;
    o.paidAt = nowDateTime();
    o.payMethod = UI.user.payMethod || '微信支付';
    o.status = '已完成';
    const income = round2(total * (1 - COMMISSION_RATE));
    const commission = round2(total * COMMISSION_RATE);
    DB.settlements.unshift({ id: nextDailyId('ST', DB.settlements), orderId: o.id, workerId: o.workerId, amount: total, commission, income, status: '待结算', settledAt: null });
    notifyUser(o, '结算', `订单 ${o.id} 支付成功，${o.payMethod} ${fmtY(total)}，感谢使用百帮到家`);
    closeModal();
    renderUser(true);
    toast('支付成功，服务已完成');
  },

  /* ---------- 评价 ---------- */
  rateModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '已完成') return;
    UI.user.stars = o.rating || 0;
    const s = serviceById(o.serviceId);
    openModal('评价服务', `
      <p class="muted" style="margin:0 0 4px;text-align:center">${esc(s.name)} · ${o.workerId ? workerById(o.workerId).name : ''}</p>
      <div class="star-pick" id="starPick">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" class="${n <= (o.rating || 0) ? 'on' : ''}" onclick="Client.setStars(${n})">★</button>`).join('')}</div>
      <div class="xs muted" id="starLabel" style="text-align:center;margin-bottom:12px">${ratingLabel(o.rating || 0)}</div>
      <label class="field" style="margin-bottom:0"><span>说说这次服务体验</span>
        <textarea id="rateText" placeholder="师傅是否准时、服务是否专业、收费是否透明…">${esc(o.review || '')}</textarea></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Client.doRate('${id}')">提交评价</button>`);
  },
  setStars(n) {
    UI.user.stars = n;
    $$('#starPick button').forEach(b => b.classList.toggle('on', Number(b.dataset.n) <= n));
    const lab = $('#starLabel'); if (lab) lab.textContent = ratingLabel(n);
  },
  doRate(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    if (!UI.user.stars) { toast('请先选择评分'); return; }
    o.rating = UI.user.stars;
    o.review = (($('#rateText') && $('#rateText').value) || '').trim();
    notifyUser(o, '订单', `感谢你对「${serviceById(o.serviceId).name}」的评价`);
    closeModal();
    renderUser(true);
    toast('感谢你的评价');
  },

  /* ---------- 消息 ---------- */
  readMsg(id) { const m = DB.messages.find(x => x.id === id); if (m) { m.read = true; renderUser(true); } },
  readAll() { DB.messages.forEach(m => m.read = true); renderUser(true); toast('已全部标为已读'); },

  /* ---------- 弹窗 ---------- */
  addrModal() {
    const u = currentUser();
    openModal('常用地址', `
      <div class="detail-kv"><span>联系人</span><b>${esc(u.name)}</b></div>
      <div class="detail-kv"><span>联系电话</span><b>${esc(u.phone)}</b></div>
      <div class="detail-kv"><span>服务地址</span><b>${esc(u.address)}</b></div>
      <div class="detail-kv"><span>地址标签</span><b>家 · 默认地址</b></div>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  couponModal() {
    openModal('我的优惠券', `
      <div class="detail-kv"><span>新客立减 ¥10</span><b>满 50 元可用</b></div>
      <div class="detail-kv"><span>空调清洗立减 ¥20</span><b>满 129 元可用</b></div>
      <div class="detail-kv"><span>深度保洁立减 ¥30</span><b>满 299 元可用</b></div>
      <p class="muted xs" style="margin:10px 0 0">下单时选择对应服务即可自动抵扣，具体以结算页为准。</p>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  guardModal() {
    openModal('服务保障', `
      <div class="inc-list" style="gap:11px">
        <div class="row" style="align-items:flex-start">${ICONS.coin}<span><b>明码标价</b>：服务前可查看价格，现场加项提前说明并记录在订单中。</span></div>
        <div class="row" style="align-items:flex-start">${ICONS.shield}<span><b>实名认证</b>：师傅均经过身份与资质审核，持证上岗。</span></div>
        <div class="row" style="align-items:flex-start">${ICONS.pin}<span><b>上门签到</b>：到达服务地址后签到开始服务，进度实时可查。</span></div>
        <div class="row" style="align-items:flex-start">${ICONS.check}<span><b>验收后付款</b>：服务完成并确认无误后在线支付，30 天质保。</span></div>
      </div>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  }
};

function ratingLabel(n) {
  return ['', '很不满意', '不太满意', '一般', '比较满意', '非常满意'][n] || '点击星星评分';
}

/* ---------------- 各页面 ---------------- */
function userHome(u) {
  const active = userActiveOrders(u.id).sort((a, b) => {
    const pri = { '待验收': 0, '服务中': 1, '待上门': 2, '待接单': 3, '待派单': 4 };
    return pri[a.status] - pri[b.status];
  })[0];
  const hot = DB.services.filter(s => s.status === '上架').slice().sort((a, b) => b.sold - a.sold).slice(0, 4);
  const unread = unreadCount();
  const heroTop = `
    <div class="u-loc">${ICONS.pin}<b>${esc(u.name)}</b><span class="loc-tag">已实名</span>
      <button class="u-bell" onclick="Client.goMessages()">${ICONS.bell}${unread ? `<span class="cnt">${unread}</span>` : ''}</button>
    </div>
    <h3>上门服务，就找百帮到家</h3>
    <p class="u-sub">明码标价 · 师傅实名认证 · 验收后再付款</p>
    <div class="u-search" onclick="Client.tab('services')">${ICONS.search}<span>搜索空调清洗、水电维修…</span></div>`;

  const body = `
    <div class="u-hero">${heroTop}</div>
    <div class="guard-row">
      <div class="guard-item" onclick="Client.guardModal()">${ICONS.coin}<span>明码标价</span></div>
      <div class="guard-item" onclick="Client.guardModal()">${ICONS.shield}<span>实名认证</span></div>
      <div class="guard-item" onclick="Client.guardModal()">${ICONS.pin}<span>上门签到</span></div>
      <div class="guard-item" onclick="Client.guardModal()">${ICONS.check}<span>售后质保</span></div>
    </div>
    ${active ? `<div class="active-card" onclick="Client.openOrder('${active.id}')">
      ${art(serviceById(active.serviceId))}
      <div class="ac-n"><b>${esc(serviceById(active.serviceId).name)}</b><span>预约 ${active.appointment} · ${active.status === '待验收' ? '待验收' : (active.workerId ? workerById(active.workerId).name + ' · ' + active.status : active.status)}</span></div>
      <span class="ac-go">${active.status === '待验收' ? '去验收' : '查看'}${ICONS.arrow}</span>
    </div>` : ''}
    <div class="sec-hd"><h3>服务分类</h3><button class="link" onclick="Client.tab('services')">全部服务 →</button></div>
    <div class="cat-grid">
      ${DB.categories.map(c => { const s = DB.services.find(x => x.category === c); return `<div class="cat-item" onclick="Client.gotoCat('${c}')">${art(s || { category: c })}<span class="t">${c}</span></div>`; }).join('')}
    </div>
    <div class="sec-hd"><h3>热门服务</h3><span class="xs muted">按近 30 天预约</span></div>
    ${hot.map(serviceRow).join('')}`;
  return { body, top: '', flush: true };
}
Client.goMessages = function () {
  const cur = UI.user.view;
  if (['home', 'me'].includes(cur)) UI.user.prevView = cur;
  UI.user.view = 'messages';
  renderUser();
};
Client.gotoCat = function (c) { UI.user.cat = c; UI.user.kw = ''; UI.user.tab = 'services'; UI.user.view = 'services'; renderUser(); };

function serviceListHtml() {
  const kw = UI.user.kw.trim().toLowerCase();
  const list = DB.services.filter(s => s.status === '上架' && (UI.user.cat === '全部' || s.category === UI.user.cat) && (!kw || s.name.toLowerCase().includes(kw) || s.category.toLowerCase().includes(kw) || s.desc.toLowerCase().includes(kw)));
  if (!list.length) return `<div class="empty">${ICONS.empty}没有找到相关服务<br>换个关键词或分类试试</div>`;
  return `<div class="list-count">共 ${list.length} 项服务</div>` + list.map(serviceRow).join('');
}
function userServices() {
  const cats = ['全部', ...DB.categories];
  return {
    body: `
      <div class="m-search">${ICONS.search}<input value="${esc(UI.user.kw)}" placeholder="搜索服务名称、分类" oninput="Client.setKw(this.value)"></div>
      <div class="chips scroll">${cats.map(c => `<button class="chip ${UI.user.cat === c ? 'on' : ''}" onclick="Client.setCat('${c}')">${c}</button>`).join('')}</div>
      <div id="svcList">${serviceListHtml()}</div>`,
    top: `<div class="m-top"><div class="m-header"><div><h2>全部服务</h2><p>${esc(currentUser().name)} · 附近师傅可上门</p></div><span class="m-tag">用户端 H5</span></div></div>`
  };
}

function userDetail() {
  const s = serviceById(UI.user.serviceId);
  if (!s) return { body: `<div class="empty">${ICONS.empty}服务不存在</div>`, bottom: '' };
  const body = `
    <div class="svc-hero">${art(s)}<span class="corner-tag">${s.category}</span></div>
    <div class="detail-card">
      <h3>${esc(s.name)}</h3>
      <div class="dsub"><b>${starsHtml(Math.round(s.rating))} ${s.rating}</b><span>已售 ${s.sold}</span><span>${s.duration}</span></div>
      <div class="dprice-row">
        <div class="price">${s.price}<small>${s.priceType === '起' ? '起/' + s.unit : '/' + s.unit}</small></div>
        <span class="guar">${s.warranty}</span>
      </div>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 8px"><h3>服务内容</h3></div>
      <ul class="inc-list">${(s.includes || []).map(x => `<li>${ICONS.check}<span>${esc(x)}</span></li>`).join('')}</ul>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 10px"><h3>服务流程</h3></div>
      <div class="flow-mini">
        ${['预约下单', '平台派单', '师傅上门', '服务验收', '支付评价'].map((t, i) => `<div class="fm"><i>${i + 1}</i>${t}</div>`).join('')}
      </div>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 4px"><h3>服务说明</h3></div>
      <p class="tip-note">${esc(s.desc)}</p>
      <div class="kv" style="margin-top:8px"><span>计价方式</span><span>${s.priceType === '起' ? fmtY(s.price) + ' 起/' + s.unit + '，现场按实际情况报价' : fmtY(s.price) + ' / ' + s.unit}</span></div>
      <div class="kv"><span>服务时长</span><span>${s.duration}</span></div>
      <div class="kv"><span>质保承诺</span><span>${s.warranty}</span></div>
      <div class="kv"><span>服务范围</span><span>城东 / 城西主城区，其他区域可咨询客服</span></div>
    </div>
    <p class="tip-note">温馨提示：下单后平台将安排实名认证师傅上门，师傅检测后会先说明方案与费用；现场加项会在完工前记录在订单中，验收后再付款。</p>`;
  const bottom = `<div class="bottom-bar">
    <div class="bb-tot"><small>${s.priceType === '起' ? '上门服务费' : '服务价'}</small><b>${s.price}</b></div>
    <button class="btn primary" onclick="Client.goBooking()">立即预约</button>
  </div>`;
  return {
    body, bottom,
    top: `<div class="m-top"><div class="m-header"><button class="back" onclick="Client.back()">${ICONS.back}</button><div><h2>服务详情</h2><p>${s.category} · ${s.warranty}</p></div><span class="m-tag">用户端 H5</span></div></div>`
  };
}

function userBooking() {
  const s = serviceById(UI.user.serviceId);
  const u = currentUser();
  const b = UI.user.booking;
  if (!s) return { body: `<div class="empty">${ICONS.empty}服务不存在</div>`, bottom: '' };
  const total = s.price * (b.qty || 1);
  const times = ['2026-12-25 18:00-20:00', '2026-12-26 09:00-11:00', '2026-12-26 14:00-16:00', '2026-12-27 09:00-11:00', '2026-12-27 14:00-16:00'];
  return {
    body: `
      <div class="sum-card">
        <h4>${ICONS.box}预约服务</h4>
        <div class="svc-pick">${art(s)}<div><b>${esc(s.name)}</b><span>${s.priceType === '起' ? fmtY(s.price) + ' 起/' + s.unit : fmtY(s.price) + '/' + s.unit} · ${s.warranty}</span></div></div>
      </div>
      <div class="sum-card">
        <h4>${ICONS.pin}上门信息</h4>
        <div class="addr-line">${esc(u.name)} · ${esc(u.phone)}</div>
        <div class="addr-sub">${esc(u.address)}</div>
      </div>
      <div class="sum-card">
        <h4>${ICONS.calendar}预约时间与数量</h4>
        <label class="field"><span>上门时间</span>
          <select onchange="Client.setBookingField('appointment', this.value)">${times.map(t => `<option ${b.appointment === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
        </label>
        <div class="row between" style="padding-top:2px">
          <div><div style="font-size:12px;font-weight:600">服务数量（${s.unit}）</div><div class="xs muted" style="margin-top:3px">${s.priceType === '起' ? '具体费用以师傅现场检测报价为准' : '按件计费，最多 5 ' + s.unit}</div></div>
          <span class="step-ctl"><button onclick="Client.bumpQty(-1)" ${(b.qty || 1) <= 1 ? 'disabled' : ''}>−</button><span>${b.qty || 1}</span><button onclick="Client.bumpQty(1)" ${(b.qty || 1) >= 5 ? 'disabled' : ''}>+</button></span>
        </div>
      </div>
      <div class="sum-card">
        <h4>${ICONS.doc}需求描述</h4>
        <textarea placeholder="请描述故障现象、服务位置或特殊要求，方便师傅提前准备" oninput="Client.setBookingField('desc', this.value)">${esc(b.desc)}</textarea>
        <div style="margin-top:9px">
          <label class="upload-box" for="bkPhoto">${ICONS.upload}上传现场照片（选填）<br><span id="bkPhotoName">${b.photo ? esc(b.photo) : '未选择照片'}</span></label>
          <input id="bkPhoto" type="file" accept="image/*" style="display:none" onchange="Client.setBookingField('photo', this.files[0] ? this.files[0].name : '')">
        </div>
      </div>
      <div class="sum-card">
        <h4>${ICONS.coin}费用预估</h4>
        <div class="price-line"><span>服务费 ${fmtY(s.price)} × ${b.qty || 1}</span><b>${fmtY(total)}</b></div>
        <div class="price-line total"><span>预估合计</span><b>${fmtY(total)}</b></div>
        <p class="tip-note" style="margin-top:8px">下单后平台派单，师傅上门检测后报价；现场加项会记录在订单中，服务完成并验收后再付款。</p>
      </div>`,
    bottom: `<div class="bottom-bar">
      <div class="bb-tot"><small>预估合计 · 验收后付款</small><b>${total}</b></div>
      <button class="btn primary" onclick="Client.submitBooking()">提交预约</button>
    </div>`,
    top: `<div class="m-top"><div class="m-header"><button class="back" onclick="Client.backDetail()">${ICONS.back}</button><div><h2>确认预约</h2><p>核对上门时间与地址</p></div><span class="m-tag">用户端 H5</span></div></div>`
  };
}

function orderCard(o) {
  const s = serviceById(o.serviceId);
  const w = o.workerId ? workerById(o.workerId) : null;
  let acts = `<button class="btn sm" onclick="event.stopPropagation();Client.openOrder('${o.id}')">查看</button>`;
  if (o.status === '待验收') acts = `<button class="btn primary sm" onclick="event.stopPropagation();Client.acceptModal('${o.id}')">去验收</button>` + acts;
  if (['待派单', '待接单', '待上门'].includes(o.status)) acts = `<button class="btn sm" onclick="event.stopPropagation();Client.cancelModal('${o.id}')">取消订单</button>` + acts;
  if (o.status === '已完成' && !o.rating) acts = `<button class="btn primary sm" onclick="event.stopPropagation();Client.rateModal('${o.id}')">评价</button>` + acts;
  return `<div class="ocard" onclick="Client.openOrder('${o.id}')">
    <div class="oh"><span class="oid">${o.id}</span>${badge(o.status)}</div>
    <div class="omain">${art(s)}<div><div class="oname">${esc(s.name)}</div><div class="osub">预约 ${o.appointment}</div><div class="osub">${w ? w.name + ' · ' + w.level : '等待平台派单'}</div></div></div>
    <div class="of"><span class="oamt"><small>合计 </small>${fmtY(orderTotal(o))}</span><span class="oact">${acts}</span></div>
  </div>`;
}

function userOrders(u) {
  const filters = ['全部', '待派单', '待接单', '待上门', '服务中', '待验收', '已完成'];
  const list = DB.orders.filter(o => o.userId === u.id && (UI.user.orderFilter === '全部' || o.status === UI.user.orderFilter))
    .slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  return {
    body: `
      <div class="chips scroll">${filters.map(f => `<button class="chip ${UI.user.orderFilter === f ? 'on' : ''}" onclick="Client.setOrderFilter('${f}')">${f}</button>`).join('')}</div>
      ${list.length ? list.map(orderCard).join('') : `<div class="empty">${ICONS.empty}该状态下暂无订单<br><button class="btn primary sm mt8" onclick="Client.tab('services')">去预约服务</button></div>`}`,
    top: `<div class="m-top"><div class="m-header"><div><h2>我的订单</h2><p>预约进度 · 验收支付 · 评价</p></div><span class="m-tag">用户端 H5</span></div></div>`
  };
}

function userOrderDetail(u) {
  const o = DB.orders.find(x => x.id === UI.user.orderId && x.userId === u.id);
  if (!o) return { body: `<div class="empty">${ICONS.empty}订单不存在</div>`, bottom: '' };
  const s = serviceById(o.serviceId);
  const w = o.workerId ? workerById(o.workerId) : null;
  const banners = {
    '待派单': ['orange', '已提交，等待平台派单', '平台正在为你匹配合适的师傅，附近师傅也可抢单'],
    '待接单': ['navy', '已指派师傅，等待接单', w ? `${w.name} · 预约 ${o.appointment}` : '等待师傅确认'],
    '待上门': ['teal', '师傅已接单，等待上门', w ? `${w.name}（${w.title}）· 预约 ${o.appointment}` : ''],
    '服务中': ['purple', '师傅正在服务中', `上门签到 ${o.signedAt || ''}，现场加项会提前与你确认`],
    '待验收': ['rose', '服务已完成，请验收', '核对费用明细，确认无误后在线支付'],
    '已完成': ['green', '服务已完成', `${o.paidAt} · ${o.payMethod} ${fmtY(o.paid)}`],
    '已取消': ['gray', '订单已取消', o.cancelReason || '用户取消预约']
  };
  const [bcls, btitle, bsub] = banners[o.status] || banners['待派单'];

  const workerCard = w ? `<div class="wcard">
    <div class="wav">${esc(w.name.slice(0, 1))}</div>
    <div class="wn"><div class="wc-line"><b>${w.name}</b>${badge(w.level)}</div><div class="wc-sub">${w.title} · 评分 ${w.rating} · 已完成 ${w.orders} 单</div></div>
    <button class="wcall" onclick="toast('已为您拨打 ${w.name} 电话（号码已脱敏）')">${ICONS.phone}联系</button>
  </div>` : '';

  const fee = `<div class="detail-card fee-box">
    <div class="sec-hd" style="margin:0 0 6px"><h3>费用明细</h3><span class="xs muted">验收后支付</span></div>
    <div class="addon-line"><span>服务费 ${fmtY(s.price)} × ${o.qty}${s.unit}</span><b>${fmtY(orderBase(o))}</b></div>
    ${(o.addons || []).map(a => `<div class="addon-line"><span>现场加项 · ${esc(a.name)}</span><b>+ ${fmtY(a.amount)}</b></div>`).join('')}
    <div class="fee-total"><span>${o.paid ? '实付金额' : '合计'}</span><b>${fmtY(o.paid || orderTotal(o))}</b></div>
  </div>`;

  const finishCard = o.finishNote ? `<div class="detail-card">
    <div class="sec-hd" style="margin:0 0 7px"><h3>师傅完工说明</h3></div>
    <div class="finish-note">${esc(o.finishNote)}</div>
  </div>` : '';

  const reviewCard = o.rating ? `<div class="review-box"><div class="row between"><span>我的评价</span>${starsHtml(o.rating)}</div>${o.review ? `<div style="margin-top:5px">${esc(o.review)}</div>` : ''}</div>` : '';

  const body = `
    <div class="obanner ${bcls}"><b>${btitle}</b><small>${bsub}</small>${o.status !== '已取消' ? userStepsHtml(o) : ''}</div>
    ${workerCard}
    ${fee}
    ${finishCard}
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 4px"><h3>预约信息</h3></div>
      <div class="kv"><span>订单编号</span><span style="font-family:ui-monospace,monospace">${o.id}</span></div>
      <div class="kv"><span>预约时间</span><span>${o.appointment}</span></div>
      <div class="kv"><span>服务地址</span><span style="max-width:220px">${esc(u.address)}</span></div>
      <div class="kv"><span>需求描述</span><span style="max-width:220px">${o.desc ? esc(o.desc) : '—'}</span></div>
      ${o.paid ? `<div class="kv"><span>支付方式</span><span>${o.payMethod} · ${o.paidAt}</span></div>` : ''}
      ${reviewCard}
    </div>`;

  let bottom = '';
  if (o.status === '待验收') bottom = `<div class="bottom-bar"><button class="btn primary block" style="flex:1" onclick="Client.acceptModal('${o.id}')">确认验收并支付</button></div>`;
  else if (['待派单', '待接单', '待上门'].includes(o.status)) bottom = `<div class="bottom-bar"><button class="btn block" style="flex:1" onclick="Client.cancelModal('${o.id}')">取消订单</button></div>`;
  else if (o.status === '服务中') bottom = `<div class="bottom-bar"><button class="btn block" style="flex:1" disabled>师傅服务中，完成后将通知你验收</button></div>`;
  else if (o.status === '已完成' && !o.rating) bottom = `<div class="bottom-bar"><button class="btn primary block" style="flex:1" onclick="Client.rateModal('${o.id}')">评价服务</button></div>`;
  else if (o.status === '已完成') bottom = `<div class="bottom-bar"><button class="btn primary block" style="flex:1" onclick="Client.rebook('${o.serviceId}')">再来一单</button></div>`;
  else if (o.status === '已取消') bottom = `<div class="bottom-bar"><button class="btn primary block" style="flex:1" onclick="Client.rebook('${o.serviceId}')">重新预约</button></div>`;

  return {
    body, bottom,
    top: `<div class="m-top"><div class="m-header"><button class="back" onclick="Client.backToOrders()">${ICONS.back}</button><div><h2>订单详情</h2><p>${o.id}</p></div><span class="m-tag">用户端 H5</span></div></div>`
  };
}

function userMessages() {
  return {
    body: `
      <div class="row between" style="margin:2px 0 10px"><span class="xs muted">共 ${DB.messages.length} 条，未读 ${unreadCount()} 条</span><button class="link" onclick="Client.readAll()">全部已读</button></div>
      ${DB.messages.map(m => `<div class="mmsg" onclick="Client.readMsg('${m.id}')">
        <span class="mt t-${m.type}">${m.type}</span>
        <div class="mc"><div class="mtext">${esc(m.text)}</div><div class="mtime">${m.time}</div></div>
        ${!m.read ? '<span class="mdot"></span>' : ''}
      </div>`).join('')}`,
    top: `<div class="m-top"><div class="m-header"><button class="back" onclick="Client.back()">${ICONS.back}</button><div><h2>消息通知</h2><p>订单 · 派单 · 验收 · 结算</p></div><span class="m-tag">用户端 H5</span></div></div>`
  };
}

function userMe(u) {
  const total = DB.orders.filter(o => o.userId === u.id && o.status !== '已取消').length;
  const active = userActiveOrders(u.id).length;
  const body = `
    <div class="profile-card">
      <div class="pf-top">
        <div class="pf-av">${esc(u.short.slice(0, 1))}</div>
        <div><div class="pf-nm">${esc(u.name)}</div><div class="pf-sub">${esc(u.tag)}</div></div>
        <span class="pf-lv">${u.joined} 加入</span>
      </div>
      <div class="pf-stats">
        <div><b>${total}</b><span>累计订单</span></div>
        <div><b>${u.coupons}</b><span>优惠券</span></div>
        <div><b>${u.points}</b><span>积分</span></div>
      </div>
    </div>
    <div class="menu-list">
      <div class="menu-row" onclick="Client.tab('orders')">${ICONS.list}我的订单<span class="extra ${active ? 'badge-extra' : ''}">${active ? active + ' 个进行中' : '查看全部'}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.addrModal()">${ICONS.pin}常用地址<span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.couponModal()">${ICONS.coin}我的优惠券<span class="extra">${u.coupons} 张可用</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.guardModal()">${ICONS.shield}服务保障<span class="arrow">›</span></div>
      <div class="menu-row" onclick="toast('客服热线 400-800-1234（9:00-21:00）')">${ICONS.phone}联系客服<span class="extra">400-800-1234</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="toast('百帮到家 · 版本 v1.0.0')">${ICONS.doc}关于百帮到家<span class="extra">v1.0.0</span><span class="arrow">›</span></div>
    </div>
    <p class="foot-note">百帮到家 · 上门服务派单平台 · v1.0.0</p>`;
  return {
    body,
    top: `<div class="m-top"><div class="m-header"><div><h2>我的</h2><p>账户 · 地址 · 服务保障</p></div><span class="m-tag">用户端 H5</span></div></div>`
  };
}

/* ---------------- 渲染入口 ---------------- */
function renderUser(keepScroll) {
  const st = UI.user;
  const u = currentUser();
  const old = $('#uBody');
  const oldScroll = keepScroll && old ? old.scrollTop : 0;

  const views = { home: userHome, services: userServices, detail: userDetail, booking: userBooking, orders: userOrders, orderDetail: userOrderDetail, messages: userMessages, me: userMe };
  const fn = views[st.view] || userHome;
  const page = fn(u);
  const top = page.top || '';
  const body = page.body || '';
  const bottom = page.bottom || '';
  const tabbar = ['home', 'services', 'orders', 'me'].includes(st.view) ? uTabbar() : '';
  const flush = page.flush ? ' body-flush' : '';

  $('#page-user').innerHTML = `<div class="device-wrap"><div>
    <div class="phone"><div class="phone-screen">
      <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
      ${top}
      <div class="m-body${flush}" id="uBody">${body}</div>
      ${bottom}
      ${tabbar}
    </div></div>
    <div class="device-hint">用户端 H5 · 点击页面元素体验完整流程</div>
  </div></div>`;

  if (keepScroll) { const nb = $('#uBody'); if (nb) nb.scrollTop = oldScroll; }
}
