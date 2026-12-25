/* ============================================================
   用户端 H5
   ============================================================ */

function uTabbar() {
  const m = currentMember();
  const active = DB.appointments.filter(a => a.memberId === m.id && ['待确认', '已确认', '服务中'].includes(a.status)).length;
  const items = [['home', '首页', ICONS.home], ['projects', '项目', ICONS.grid], ['orders', '订单', ICONS.list], ['me', '我的', ICONS.user]];
  return `<div class="tabbar">${items.map(([k, label, icon]) => `
    <button class="tab ${UI.user.tab === k ? 'on' : ''}" onclick="Client.tab('${k}')">${icon}<span>${label}</span>${k === 'orders' && active ? `<i class="dot">${active}</i>` : ''}</button>`).join('')}</div>`;
}

function uHeader(title, sub, backJs) {
  return `<div class="m-top"><div class="m-header">
    ${backJs ? `<button class="back" onclick="${backJs}">${ICONS.back}</button>` : ''}
    <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    <span class="m-tag">用户端 H5</span>
  </div></div>`;
}

function uPrice(svc, m) {
  const now = priceFor(m, svc);
  const mem = isMemberPrice(m);
  return `<div class="price">${now}<small>${mem ? '会员价' : '门市价'}</small></div>${mem ? `<span class="old-price">¥${svc.price}</span>` : ''}`;
}

function serviceRow(svc, m) {
  return `<div class="srow" onclick="Client.openService('${svc.id}')">
    ${art(svc)}
    <div class="si">
      <div class="sname">${esc(svc.name)}</div>
      <div class="ssub">${svc.category} · ${svc.duration} 分钟 · 已售 ${svc.sold}</div>
      <div class="sbot"><span class="row" style="gap:4px;flex-wrap:wrap">${uPrice(svc, m)}</span><button class="book-btn" onclick="event.stopPropagation();Client.openService('${svc.id}')">预约</button></div>
    </div>
  </div>`;
}

function apptSteps(o) {
  const labels = ['提交预约', '门店确认', '到店服务', '完成评价'];
  const map = { '待确认': [1, 1], '已确认': [2, 2], '服务中': [3, 3], '已完成': [4, -1] };
  const [done, now] = map[o.status] || [1, 1];
  return `<div class="steps">${labels.map((l, i) => {
    const cls = i < done ? (i === now ? 'done now' : 'done') : '';
    return `<div class="ob-step ${cls}"><i>${i < done && i !== now ? '✓' : i + 1}</i>${l}</div>`;
  }).join('')}</div>`;
}

const Client = {
  tab(t) { UI.user.tab = t; UI.user.view = t; renderUser(); },
  go(view) { UI.user.view = view; if (['home', 'projects', 'orders', 'me'].includes(view)) UI.user.tab = view; renderUser(); },
  back() {
    const pv = ['home', 'projects', 'orders', 'me'].includes(UI.user.prevView) ? UI.user.prevView : 'me';
    UI.user.view = pv; UI.user.tab = pv; renderUser();
  },
  openService(id) {
    const cur = UI.user.view;
    if (['home', 'projects'].includes(cur)) UI.user.prevView = cur;
    UI.user.serviceId = id;
    UI.user.view = 'detail';
    renderUser();
  },
  backDetail() { UI.user.view = 'detail'; renderUser(); },
  backToOrders() { UI.user.tab = 'orders'; UI.user.view = 'orders'; renderUser(); },
  setKw(v) { UI.user.kw = v; const box = $('#svcList'); if (box) box.innerHTML = serviceListHtml(); },
  setCat(c) { UI.user.cat = c; UI.user.kw = ''; renderUser(); },

  /* ---------- 预约 ---------- */
  resetBooking() { UI.user.booking = { staffId: null, date: '2026-12-26', time: '14:00', remark: '' }; },
  goBooking() {
    if (!serviceById(UI.user.serviceId)) return;
    Client.resetBooking();
    UI.user.view = 'booking';
    renderUser();
  },
  ensureSlot() {
    const b = UI.user.booking;
    if (!b.staffId) return;
    if (isSlotTaken(b.staffId, b.date, b.time)) {
      const t = BOOK_TIMES.find(x => !isSlotTaken(b.staffId, b.date, x));
      if (t) b.time = t;
    }
  },
  setStaff(id) {
    const b = UI.user.booking;
    if (id) { const t = staffById(id); if (t.status !== '在岗') { toast(`${t.name} 今日休息，请选择其他技师`); return; } }
    b.staffId = id || null;
    Client.ensureSlot();
    renderUser(true);
  },
  setDate(d) { UI.user.booking.date = d; Client.ensureSlot(); renderUser(true); },
  setTime(t) {
    const b = UI.user.booking;
    if (b.staffId && isSlotTaken(b.staffId, b.date, t)) { toast('该时段已约满，请更换时间'); return; }
    b.time = t; renderUser(true);
  },
  setRemark(v) { UI.user.booking.remark = v; },
  submitBooking() {
    const m = currentMember();
    const s = serviceById(UI.user.serviceId);
    if (!s || s.status !== '上架') { toast('该项目暂未开放预约'); return; }
    const b = UI.user.booking;
    if (b.staffId && isSlotTaken(b.staffId, b.date, b.time)) { toast('该时段已约满，请更换时间或技师'); return; }
    const id = nextDailyId('YY', DB.appointments, 'id', 3);
    const appt = {
      id, memberId: m.id, serviceId: s.id, staffId: b.staffId || null,
      date: b.date, time: b.time, status: '待确认', createdAt: nowDateTime(), confirmedAt: null, checkedInAt: null, finishedAt: null,
      amount: 0, payMethod: '', paidAt: null, rating: 0, review: '', remark: (b.remark || '').trim(), cancelReason: ''
    };
    DB.appointments.unshift(appt);
    DB.messages.unshift({ id: 'm' + Date.now(), type: '预约', text: `预约 ${id} 已提交，门店将尽快为你确认`, time: nowShort(), read: false });
    UI.user.apptId = id;
    UI.user.prevView = 'orders';
    UI.user.view = 'apptDetail';
    UI.user.tab = 'orders';
    renderUser();
    toast('预约已提交，等待门店确认');
  },
  openAppt(id) {
    if (UI.user.view === 'orders') UI.user.prevView = 'orders';
    UI.user.apptId = id;
    UI.user.view = 'apptDetail';
    renderUser();
  },
  setApptFilter(f) { UI.user.apptFilter = f; renderUser(); },
  rebook(serviceId) {
    UI.user.serviceId = serviceId;
    Client.goBooking();
  },
  rebookCard(serviceId) {
    UI.user.serviceId = serviceId;
    Client.goBooking();
  },

  /* ---------- 取消 / 评价 ---------- */
  cancelModal(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o || !['待确认', '已确认'].includes(o.status)) return;
    openModal('取消预约', `
      <p style="margin:0 0 10px">确定取消预约 <b>${esc(serviceById(o.serviceId).name)}</b>（${o.date} ${o.time}）吗？</p>
      <label class="field" style="margin-bottom:0"><span>取消原因</span>
        <select id="cancelReason"><option>临时有事，改期再来</option><option>预约错时间了</option><option>其他原因</option></select></label>`,
      `<button class="btn" onclick="closeModal()">再想想</button><button class="btn primary" onclick="Client.doCancel('${id}')">确认取消</button>`);
  },
  doCancel(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o) return;
    o.cancelReason = ($('#cancelReason') && $('#cancelReason').value) || '用户取消预约';
    o.status = '已取消';
    notifyMember(o, '预约', `预约 ${o.id} 已取消，期待下次光临`);
    closeModal();
    renderUser(true);
    toast('预约已取消');
  },
  rateModal(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o || o.status !== '已完成') return;
    UI.user.stars = o.rating || 0;
    const t = o.staffId ? staffById(o.staffId) : null;
    openModal('评价服务', `
      <p class="muted" style="margin:0 0 4px;text-align:center">${esc(serviceById(o.serviceId).name)} · ${t ? t.name : '门店服务'}</p>
      <div class="star-pick" id="starPick">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" class="${n <= (o.rating || 0) ? 'on' : ''}" onclick="Client.setStars(${n})">★</button>`).join('')}</div>
      <div class="xs muted" id="starLabel" style="text-align:center;margin-bottom:12px">${ratingLabel(o.rating || 0)}</div>
      <label class="field" style="margin-bottom:0"><span>说说这次体验</span>
        <textarea id="rateText" placeholder="技师手法、门店环境、服务细节…">${esc(o.review || '')}</textarea></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Client.doRate('${id}')">提交评价</button>`);
  },
  setStars(n) {
    UI.user.stars = n;
    $$('#starPick button').forEach(b => b.classList.toggle('on', Number(b.dataset.n) <= n));
    const lab = $('#starLabel'); if (lab) lab.textContent = ratingLabel(n);
  },
  doRate(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o) return;
    if (!UI.user.stars) { toast('请先选择评分'); return; }
    o.rating = UI.user.stars;
    o.review = (($('#rateText') && $('#rateText').value) || '').trim();
    notifyMember(o, '到店', `感谢你的评价，期待再次光临悦颜美业`);
    closeModal(); renderUser(true); toast('感谢你的评价');
  },

  /* ---------- 充值 ---------- */
  setPkg(p) { UI.user.rechargePkg = p; renderUser(true); },
  setPay(m) { UI.user.payMethod = m; renderUser(true); },
  doRecharge() {
    const pkg = RECHARGE_PACKAGES.find(p => p.principal === UI.user.rechargePkg) || RECHARGE_PACKAGES[2];
    const res = rechargeMember(currentMember().id, pkg.principal, pkg.bonus, UI.user.payMethod);
    renderUser(true);
    if (res.upgraded) toast(`充值成功，已升级为${res.level}`);
    else toast(`充值成功，到账 ${fmtY(pkg.principal + pkg.bonus)}`);
  },

  /* ---------- 消息 / 弹窗 ---------- */
  readMsg(id) { const m = DB.messages.find(x => x.id === id); if (m) { m.read = true; renderUser(true); } },
  readAll() { DB.messages.forEach(m => m.read = true); renderUser(true); toast('已全部标为已读'); },
  storeModal() {
    openModal('门店信息', `
      <div class="detail-kv"><span>门店</span><b>${esc(DB.store.name)}</b></div>
      <div class="detail-kv"><span>地址</span><b>${esc(DB.store.address)}</b></div>
      <div class="detail-kv"><span>营业时间</span><b>${DB.store.hours}</b></div>
      <div class="detail-kv"><span>预约电话</span><b>${DB.store.phone}</b></div>
      <p class="muted xs" style="margin:10px 0 0">预约后如需改期，请至少提前 2 小时取消并重新预约；到店请提前 10 分钟。</p>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  callStore() { toast(`正在拨打门店电话 ${DB.store.phone}`); }
};

function ratingLabel(n) { return ['', '很不满意', '不太满意', '一般', '比较满意', '非常满意'][n] || '点击星星评分'; }

/* ---------------- 首页 ---------------- */
function userHome(m) {
  const unread = unreadCount();
  const upcoming = DB.appointments.filter(a => a.memberId === m.id && ['待确认', '已确认', '服务中'].includes(a.status))
    .slice().sort((a, b) => {
      const pa = a.status === '服务中' ? 0 : 1, pb = b.status === '服务中' ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return (a.date + a.time) > (b.date + b.time) ? 1 : -1;
    })[0];
  const hot = DB.services.filter(s => s.status === '上架').slice().sort((a, b) => b.sold - a.sold).slice(0, 4);
  const hero = `
    <div class="u-top">
      <div class="u-brand">悦颜美业 <i>${esc(DB.store.short)}</i></div>
      <button class="u-bell" onclick="Client.goMessages()">${ICONS.bell}${unread ? `<span class="cnt">${unread}</span>` : ''}</button>
    </div>
    <div class="u-greet"><h3>Hi，${esc(m.name)}</h3><span class="u-lv">${m.level}</span></div>
    <p class="u-tip">${esc(m.tag)} · 门店营业 ${DB.store.hours}</p>
    <div class="u-wallet-mini">
      <div><span>储值余额</span><b>${fmt2(m.balance)}</b></div>
      <div><span>积分</span><b>${m.points}</b></div>
      <button class="u-charge" onclick="Client.go('recharge')">储值有礼</button>
    </div>
    <div class="u-search" onclick="Client.tab('projects')">${ICONS.search}<span>搜索项目：小气泡 / 猫眼美甲 / 肩颈按摩</span></div>`;

  const body = `
    <div class="u-hero">${hero}</div>
    <div class="promo-gold" onclick="Client.go('recharge')">
      <span class="pg-ic">${ICONS.gift}</span>
      <div><b>储值有礼 · 充 ¥2,000 送 ¥500</b><span>余额全店通用，累计充值自动升级会员</span></div>
      <span class="pg-btn">去充值</span>
    </div>
    ${upcoming ? `<div class="next-card" onclick="Client.openAppt('${upcoming.id}')">
      ${art(serviceById(upcoming.serviceId))}
      <div class="nc-n"><b>${esc(serviceById(upcoming.serviceId).name)}</b><span>${upcoming.date.slice(5)} ${upcoming.time} · ${upcoming.staffId ? staffById(upcoming.staffId).name : '到店安排技师'} · ${upcoming.status}</span></div>
      <span class="nc-go">查看${ICONS.arrow}</span>
    </div>` : ''}
    <div class="sec-hd"><h3>项目分类</h3><button class="link" onclick="Client.tab('projects')">全部项目 →</button></div>
    <div class="cat-grid">
      ${DB.categories.map(c => { const sample = DB.services.find(s => s.category === c) || { category: c }; return `<div class="cat-item" onclick="Client.gotoCat('${c}')">${art(sample)}<span class="t">${c}</span></div>`; }).join('')}
    </div>
    <div class="sec-hd"><h3>人气项目</h3><span class="xs muted">按近 30 天预约</span></div>
    ${hot.map(s => serviceRow(s, m)).join('')}`;
  return { top: '', body, flush: true };
}
Client.goMessages = function () {
  const cur = UI.user.view;
  if (['home', 'me'].includes(cur)) UI.user.prevView = cur;
  UI.user.view = 'messages';
  renderUser();
};
Client.gotoCat = function (c) { UI.user.cat = c; UI.user.kw = ''; UI.user.tab = 'projects'; UI.user.view = 'projects'; renderUser(); };

/* ---------------- 全部项目 ---------------- */
function serviceListHtml() {
  const m = currentMember();
  const kw = UI.user.kw.trim().toLowerCase();
  const list = DB.services.filter(s => s.status === '上架' && (UI.user.cat === '全部' || s.category === UI.user.cat) && (!kw || s.name.toLowerCase().includes(kw) || s.category.toLowerCase().includes(kw) || s.desc.toLowerCase().includes(kw)));
  if (!list.length) return `<div class="empty">${ICONS.empty}没有找到相关项目<br>换个关键词或分类试试</div>`;
  return `<div class="list-count">共 ${list.length} 个项目</div>` + list.map(s => serviceRow(s, m)).join('');
}
function userProjects(m) {
  const cats = ['全部', ...DB.categories];
  return {
    top: uHeader('全部项目', `${esc(DB.store.name)} · ${m.level}专享${isMemberPrice(m) ? '会员价' : '门市价'}`),
    body: `
      <div class="m-search">${ICONS.search}<input value="${esc(UI.user.kw)}" placeholder="搜索项目名称、分类" oninput="Client.setKw(this.value)"></div>
      <div class="chips scroll">${cats.map(c => `<button class="chip ${UI.user.cat === c ? 'on' : ''}" onclick="Client.setCat('${c}')">${c}</button>`).join('')}</div>
      <div id="svcList">${serviceListHtml()}</div>`
  };
}

/* ---------------- 项目详情 ---------------- */
function userDetail(m) {
  const s = serviceById(UI.user.serviceId);
  if (!s) return { top: uHeader('项目详情', '', 'Client.back()'), body: `<div class="empty">${ICONS.empty}项目不存在</div>` };
  const mem = isMemberPrice(m);
  const save = s.price - s.memberPrice;
  const body = `
    <div class="svc-hero">${art(s)}<span class="corner-tag">${s.category}</span></div>
    <div class="detail-card">
      <h3>${esc(s.name)}</h3>
      <div class="dsub"><b>${starsHtml(Math.round(s.rating))} ${s.rating}</b><span>已售 ${s.sold}</span><span>约 ${s.duration} 分钟</span></div>
      <div class="dprice-row">
        <div>
          <div class="price">${priceFor(m, s)}<small>${mem ? '会员价' : '门市价'}</small></div>
          ${mem ? `<div style="margin-top:5px"><span class="old-price" style="font-size:10.5px">门市价 ¥${s.price}</span> <span class="badge b-gold" style="margin-left:4px">${m.level}立省 ¥${save}</span></div>` : `<div class="xs muted" style="margin-top:5px">门市价 ¥${s.price}，充值升级会员即享会员价 ¥${s.memberPrice}</div>`}
        </div>
        <span class="guar">${m.level}可用</span>
      </div>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 8px"><h3>项目介绍</h3></div>
      <p class="tip-note" style="margin-bottom:10px">${esc(s.desc)}</p>
      <ul class="inc-list">${(s.includes || []).map(x => `<li>${ICONS.check}<span>${esc(x)}</span></li>`).join('')}</ul>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 10px"><h3>服务流程</h3></div>
      <div class="flow-mini">${['线上预约', '门店确认', '到店服务', '评价有礼'].map((t, i) => `<div class="fm"><i>${i + 1}</i>${t}</div>`).join('')}</div>
    </div>
    <div class="detail-card">
      <div class="kv"><span>服务门店</span><span>${esc(DB.store.name)}</span></div>
      <div class="kv"><span>营业时间</span><span>${DB.store.hours}</span></div>
      <div class="kv"><span>服务时长</span><span>约 ${s.duration} 分钟</span></div>
      <div class="kv"><span>到店结算</span><span>会员余额 / 次卡 / 微信 / 现金</span></div>
    </div>
    <p class="tip-note">温馨提示：预约提交后门店会尽快确认；如需改期请提前 2 小时取消后重新预约。到店请提前 10 分钟，以便更换拖鞋与储物。会员价仅限会员本人使用。</p>`;
  const bottom = `<div class="bottom-bar">
    <div class="bb-tot"><small>${mem ? '会员价' : '门市价'} · 到店结算</small><b>${priceFor(m, s)}</b></div>
    <button class="btn primary" onclick="Client.goBooking()">立即预约</button>
  </div>`;
  return { top: uHeader('项目详情', `${s.category} · 约 ${s.duration} 分钟`, 'Client.back()'), body, bottom };
}

/* ---------------- 确认预约 ---------------- */
function userBooking(m) {
  const s = serviceById(UI.user.serviceId);
  if (!s) return { top: uHeader('确认预约', '', 'Client.back()'), body: `<div class="empty">${ICONS.empty}项目不存在</div>` };
  const b = UI.user.booking;
  const experts = staffForService(s);
  const price = priceFor(m, s);
  const staffChips = `<div class="staff-scroll">
    <div class="staff-chip random ${!b.staffId ? 'on' : ''}" onclick="Client.setStaff(null)">
      <div class="sa">${ICONS.spark}</div><b>不指定</b><span>门店安排</span><em>随机</em>
    </div>
    ${experts.map(t => {
      const off = t.status !== '在岗';
      return `<div class="staff-chip ${b.staffId === t.id ? 'on' : ''} ${off ? 'off' : ''}" onclick="${off ? `toast('${t.name} 今日休息，请选择其他技师')` : `Client.setStaff('${t.id}')`}">
        <div class="sa">${esc(t.name.slice(0, 1))}</div><b>${t.name}</b><span>${esc(t.role)}</span><em>${off ? '今日休息' : '★ ' + t.rating}</em>
      </div>`;
    }).join('')}
  </div>`;

  const timeBtns = BOOK_TIMES.map(t => {
    const taken = b.staffId && isSlotTaken(b.staffId, b.date, t);
    return `<button type="button" class="time-btn ${b.time === t && !taken ? 'on' : ''}" ${taken ? 'disabled' : ''} onclick="Client.setTime('${t}')">${t}</button>`;
  }).join('');

  const body = `
    <div class="sum-card">
      <h4>${ICONS.spark}预约项目</h4>
      <div class="svc-pick">${art(s)}<div><b>${esc(s.name)}</b><span>${s.category} · 约 ${s.duration} 分钟 · 门市价 ¥${s.price}${isMemberPrice(m) ? ' · 会员价 ¥' + s.memberPrice : ''}</span></div></div>
    </div>
    <div class="sum-card">
      <h4>${ICONS.heart}选择技师</h4>
      ${staffChips}
    </div>
    <div class="sum-card">
      <h4>${ICONS.calendar}预约时间</h4>
      <div class="date-scroll">
        ${BOOK_DATES.map(d => `<div class="date-chip ${b.date === d.v ? 'on' : ''}" onclick="Client.setDate('${d.v}')"><b>${d.d}</b><span>${d.w}</span></div>`).join('')}
      </div>
      <div class="time-grid">${timeBtns}</div>
      <p class="tip-note" style="margin-top:9px">${b.staffId ? `已选择 ${staffById(b.staffId).name}，划掉的时段已约满` : '未指定技师时由门店按排班安排；指定技师后可查看该技师的可约时段'}</p>
    </div>
    <div class="sum-card">
      <h4>${ICONS.doc}备注（选填）</h4>
      <textarea placeholder="如：想做的风格、过敏史、希望多留一点时间沟通" oninput="Client.setRemark(this.value)">${esc(b.remark)}</textarea>
    </div>
    <div class="sum-card">
      <h4>${ICONS.wallet}费用预估</h4>
      <div class="price-line"><span>门市价</span><b>${fmtY(s.price)}</b></div>
      ${isMemberPrice(m) ? `<div class="price-line"><span>${m.level}优惠</span><b style="color:var(--brand)">- ${fmtY(s.price - s.memberPrice)}</b></div>` : ''}
      <div class="price-line total"><span>预计到店支付</span><b>${fmtY(price)}</b></div>
      <p class="tip-note" style="margin-top:8px">到店完成服务后由前台开单结算，支持会员余额、次卡核销、微信或现金；到店前取消不收取任何费用。</p>
    </div>`;
  const bottom = `<div class="bottom-bar">
    <div class="bb-tot"><small>${b.date.slice(5)} ${b.time} · ${b.staffId ? staffById(b.staffId).name : '门店安排技师'}</small><b>${price}</b></div>
    <button class="btn primary" onclick="Client.submitBooking()">确认预约</button>
  </div>`;
  return { top: uHeader('确认预约', `${esc(DB.store.name)}`, 'Client.backDetail()'), body, bottom };
}

/* ---------------- 我的预约 ---------------- */
function apptCard(o, m) {
  const s = serviceById(o.serviceId);
  const t = o.staffId ? staffById(o.staffId) : null;
  let acts = `<button class="btn sm" onclick="event.stopPropagation();Client.openAppt('${o.id}')">查看</button>`;
  if (['待确认', '已确认'].includes(o.status)) acts = `<button class="btn sm" onclick="event.stopPropagation();Client.cancelModal('${o.id}')">取消预约</button>` + acts;
  if (o.status === '已完成' && !o.rating) acts = `<button class="btn primary sm" onclick="event.stopPropagation();Client.rateModal('${o.id}')">评价</button>` + acts;
  const amt = o.status === '已完成' ? o.amount : priceFor(m, s);
  return `<div class="ocard" onclick="Client.openAppt('${o.id}')">
    <div class="oh"><span class="oid">${o.id}</span>${badge(o.status)}</div>
    <div class="omain">${art(s)}<div>
      <div class="oname">${esc(s.name)}</div>
      <div class="osub">${o.date.slice(5)} ${o.time} · ${t ? t.name : '到店安排技师'} · ${esc(DB.store.short)}</div>
    </div></div>
    <div class="of"><span class="oamt"><small>${o.status === '已完成' ? '实付' : '预计'} </small>${fmtY(amt)}</span><span class="oact">${acts}</span></div>
  </div>`;
}
function userOrders(m) {
  const filters = ['全部', '待确认', '已确认', '服务中', '已完成'];
  const list = memberAppts(m.id).filter(a => UI.user.apptFilter === '全部' || a.status === UI.user.apptFilter);
  return {
    top: uHeader('我的预约', '预约进度 · 到店服务 · 评价'),
    body: `
      <div class="chips scroll">${filters.map(f => `<button class="chip ${UI.user.apptFilter === f ? 'on' : ''}" onclick="Client.setApptFilter('${f}')">${f}</button>`).join('')}</div>
      ${list.length ? list.map(o => apptCard(o, m)).join('') : `<div class="empty">${ICONS.empty}该状态下暂无预约<br><button class="btn primary sm mt8" onclick="Client.tab('projects')">去预约项目</button></div>`}`
  };
}

/* ---------------- 预约详情 ---------------- */
function userApptDetail(m) {
  const o = DB.appointments.find(x => x.id === UI.user.apptId && x.memberId === m.id);
  if (!o) return { top: uHeader('预约详情', '', 'Client.backToOrders()'), body: `<div class="empty">${ICONS.empty}预约不存在</div>` };
  const s = serviceById(o.serviceId);
  const t = o.staffId ? staffById(o.staffId) : null;
  const banners = {
    '待确认': ['rose', '预约已提交，等待门店确认', '门店将在营业时间内尽快确认，请留意消息通知'],
    '已确认': ['plum', '预约已确认，请按时到店', `${o.date} ${o.time} · ${t ? t.name : '到店安排技师'} · ${DB.store.short}`],
    '服务中': ['gold', '已到店，服务进行中', `到店时间 ${o.checkedInAt || ''}`],
    '已完成': ['green', '服务已完成，感谢到店', `${o.finishedAt} · ${o.payMethod} ${fmtY(o.amount)}`],
    '已取消': ['gray', '预约已取消', o.cancelReason || '用户取消预约']
  };
  const [bcls, btitle, bsub] = banners[o.status] || banners['待确认'];
  const price = o.status === '已完成' ? o.amount : priceFor(m, s);

  const expertCard = t ? `<div class="expert-card">
    <div class="expert-av">${esc(t.name.slice(0, 1))}</div>
    <div class="expert-info"><div class="expert-line"><b>${t.name}</b><span class="badge b-gray">${esc(t.level)}</span></div><div class="expert-sub">${esc(t.role)} · 评分 ${t.rating} · 已服务 ${t.served} 单</div></div>
    <button class="pill-btn" onclick="Client.callStore()">${ICONS.phone}门店</button>
  </div>` : '';

  const reviewHtml = o.rating ? `<div class="review-box"><div class="row between"><span>我的评价</span>${starsHtml(o.rating)}</div>${o.review ? `<div style="margin-top:5px">${esc(o.review)}</div>` : ''}</div>` : '';

  const body = `
    <div class="obanner ${bcls}"><b>${btitle}</b><small>${bsub}</small>${o.status !== '已取消' ? apptSteps(o) : ''}</div>
    ${expertCard}
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 4px"><h3>预约信息</h3></div>
      <div class="kv"><span>预约编号</span><span style="font-family:ui-monospace,monospace">${o.id}</span></div>
      <div class="kv"><span>预约项目</span><span>${esc(s.name)}</span></div>
      <div class="kv"><span>预约时间</span><span>${o.date} ${o.time}</span></div>
      <div class="kv"><span>服务门店</span><span style="max-width:220px">${esc(DB.store.name)}<br><span class="xs muted">${esc(DB.store.address)}</span></span></div>
      <div class="kv"><span>备注</span><span style="max-width:220px">${o.remark ? esc(o.remark) : '—'}</span></div>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 6px"><h3>费用信息</h3><span class="xs muted">到店结算</span></div>
      <div class="price-line"><span>${esc(s.name)}（门市价）</span><b>${fmtY(s.price)}</b></div>
      ${isMemberPrice(m) ? `<div class="price-line"><span>${m.level}优惠</span><b style="color:var(--brand)">- ${fmtY(s.price - s.memberPrice)}</b></div>` : ''}
      <div class="price-line total"><span>${o.status === '已完成' ? '实付金额' : '预计应付'}</span><b>${fmtY(price)}</b></div>
      ${o.status === '已完成' ? `<div class="kv" style="margin-top:6px"><span>支付方式</span><span>${badge(o.payMethod)}　${o.paidAt || ''}</span></div>` : `<p class="tip-note" style="margin-top:8px">服务完成后由前台开单，可使用会员余额、次卡核销、微信或现金。</p>`}
      ${reviewHtml}
    </div>`;

  let bottom = '';
  if (['待确认', '已确认'].includes(o.status)) bottom = `<div class="bottom-bar"><button class="btn" style="flex:1" onclick="Client.callStore()">联系门店</button><button class="btn" style="flex:1" onclick="Client.cancelModal('${o.id}')">取消预约</button></div>`;
  else if (o.status === '服务中') bottom = `<div class="bottom-bar"><button class="btn block" style="flex:1" disabled>服务进行中，请耐心等待</button></div>`;
  else if (o.status === '已完成' && !o.rating) bottom = `<div class="bottom-bar"><button class="btn primary block" style="flex:1" onclick="Client.rateModal('${o.id}')">评价服务</button></div>`;
  else if (o.status === '已完成') bottom = `<div class="bottom-bar"><button class="btn primary block" style="flex:1" onclick="Client.rebook('${s.id}')">再次预约</button></div>`;
  else if (o.status === '已取消') bottom = `<div class="bottom-bar"><button class="btn primary block" style="flex:1" onclick="Client.rebook('${s.id}')">重新预约</button></div>`;

  return { top: uHeader('预约详情', o.id, 'Client.backToOrders()'), body, bottom };
}

/* ---------------- 消息 ---------------- */
function userMessages() {
  return {
    top: uHeader('消息通知', '预约 · 优惠 · 储值 · 到店', 'Client.back()'),
    body: `
      <div class="row between" style="margin:2px 0 10px"><span class="xs muted">共 ${DB.messages.length} 条，未读 ${unreadCount()} 条</span><button class="link" onclick="Client.readAll()">全部已读</button></div>
      ${DB.messages.map(m => `<div class="mmsg" onclick="Client.readMsg('${m.id}')">
        <span class="mt t-${m.type}">${m.type}</span>
        <div class="mc"><div class="mtext">${esc(m.text)}</div><div class="mtime">${m.time}</div></div>
        ${!m.read ? '<span class="mdot"></span>' : ''}
      </div>`).join('')}`
  };
}

/* ---------------- 我的 ---------------- */
function userMe(m) {
  const cards = activeCardCount(m.id);
  const active = DB.appointments.filter(a => a.memberId === m.id && ['待确认', '已确认', '服务中'].includes(a.status)).length;
  const body = `
    <div class="profile-card">
      <div class="pf-top">
        <div class="pf-av">${esc(m.avatar)}</div>
        <div><div class="pf-nm">${esc(m.name)} <span class="badge">${m.level}</span></div><div class="pf-sub">${esc(m.phone)} · ${m.joined} 加入 · 生日 ${m.birthday}</div></div>
      </div>
      <div class="pf-stats">
        <div><b>${fmt2(m.balance)}</b><span>储值余额</span></div>
        <div><b>${m.points}</b><span>积分</span></div>
        <div><b>${cards}</b><span>次卡</span></div>
      </div>
    </div>
    <div class="charge-banner" onclick="Client.go('recharge')">
      <span class="cb-ic">${ICONS.gift}</span>
      <div><b>储值有礼 · 充 ¥2,000 送 ¥500</b><span>累计充值满 ¥1,000 升级银卡，满 ¥2,000 升级金卡</span></div>
      <span class="cb-btn">去充值</span>
    </div>
    <div class="menu-list">
      <div class="menu-row" onclick="Client.tab('orders')">${ICONS.calendar}我的预约<span class="extra ${active ? 'hot' : ''}">${active ? active + ' 个进行中' : '查看全部'}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.go('recharge')">${ICONS.wallet}储值充值<span class="extra hot">充 2000 送 500</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.go('cards')">${ICONS.card}我的次卡<span class="extra">${cards} 张可用</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.go('coupons')">${ICONS.gift}优惠券<span class="extra">${m.coupons.length} 张可用</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.go('txs')">${ICONS.doc}消费明细<span class="arrow">›</span></div>
    </div>
    <div class="menu-list">
      <div class="menu-row" onclick="Client.storeModal()">${ICONS.store}门店信息<span class="extra">${DB.store.hours}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.callStore()">${ICONS.phone}联系门店<span class="extra">${DB.store.phone}</span><span class="arrow">›</span></div>
    </div>
    <p class="foot-note">悦颜美业 · 门店预约与会员储值 · v1.0.0</p>`;
  return { top: uHeader('我的', '会员权益 · 储值 · 预约'), body };
}

/* ---------------- 储值充值 ---------------- */
function userRecharge(m) {
  const sel = RECHARGE_PACKAGES.find(p => p.principal === UI.user.rechargePkg) || RECHARGE_PACKAGES[2];
  const body = `
    <div class="balance-card">
      <div class="bl-l">当前储值余额</div>
      <div class="bl-amt">${fmt2(m.balance)}</div>
      <div class="bl-sub">${m.level} · 累计充值 ${fmtY(m.totalRecharge)} · 积分 ${m.points}</div>
    </div>
    <div class="sec-hd"><h3>选择充值金额</h3><span class="xs muted">充多送多</span></div>
    <div class="pkg-grid">
      ${RECHARGE_PACKAGES.map(p => `<div class="pkg ${UI.user.rechargePkg === p.principal ? 'on' : ''}" onclick="Client.setPkg(${p.principal})">
        <span class="pk-tag">${p.tag}</span>
        <div class="pk-p">¥${p.principal.toLocaleString()}</div>
        <div class="pk-b">赠送 ¥${p.bonus.toLocaleString()}</div>
        <div class="pk-t">到账 ¥${(p.principal + p.bonus).toLocaleString()}</div>
      </div>`).join('')}
    </div>
    <div class="sum-card" style="margin-top:12px">
      <h4>${ICONS.wallet}支付方式</h4>
      ${['微信支付', '支付宝'].map(p => `<div class="pay-opt ${UI.user.payMethod === p ? 'on' : ''}" onclick="Client.setPay('${p}')">
        <input type="radio" name="rpay" ${UI.user.payMethod === p ? 'checked' : ''}><div><b>${p}</b><small>${p === '微信支付' ? '推荐使用，实时到账' : '支持花呗 / 余额宝'}</small></div>
      </div>`).join('')}
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 6px"><h3>储值说明</h3></div>
      <ul class="inc-list">
        <li>${ICONS.check}<span>充值金额与赠送金额实时到账，余额全店通用、不可提现</span></li>
        <li>${ICONS.check}<span>累计充值满 ¥1,000 升级银卡会员，满 ¥2,000 升级金卡会员</span></li>
        <li>${ICONS.check}<span>银卡 / 金卡会员消费享会员价，充值赠送比例更高</span></li>
        <li>${ICONS.check}<span>余额消费可与其他优惠券叠加，以收银台实际结算为准</span></li>
      </ul>
    </div>`;
  const bottom = `<div class="bottom-bar">
    <div class="bb-tot"><small>实付 ${fmtY(sel.principal)} · 到账（含赠 ${fmtY(sel.bonus)}）</small><b>${sel.principal + sel.bonus}</b></div>
    <button class="btn primary" onclick="Client.doRecharge()">立即充值</button>
  </div>`;
  return { top: uHeader('储值充值', `${m.level} · 当前余额 ${fmt2(m.balance)}`, "Client.go('me')"), body, bottom };
}

/* ---------------- 次卡 / 优惠券 / 明细 ---------------- */
function userCards(m) {
  const cards = memberCards(m.id);
  const body = cards.length ? cards.map(c => {
    const s = serviceById(c.serviceId);
    const left = c.total - c.used;
    const pct = Math.round(c.used / c.total * 100);
    return `<div class="mcard">
      <div class="mh">${art(s)}<div><b>${esc(c.name)}</b><span>${s ? s.category + ' · 约 ' + s.duration + ' 分钟' : ''}</span></div><span class="badge b-purple">次卡</span></div>
      <div class="mb">
        <span class="remain">剩余 <b>${left}</b> 次 / 共 ${c.total} 次</span>
        <button class="book-btn" ${left <= 0 ? 'disabled' : ''} onclick="Client.rebookCard('${c.serviceId}')">去预约</button>
      </div>
      <div class="progress"><i style="width:${pct}%"></i></div>
      <div class="expire">有效期至 ${c.expire} · ${c.boughtAt} 购买</div>
    </div>`;
  }).join('') : `<div class="empty">${ICONS.empty}暂无次卡</div>`;
  return { top: uHeader('我的次卡', `共 ${cards.length} 张 · 剩余 ${sum(cards.map(c => c.total - c.used))} 次`, "Client.go('me')"), body };
}
function userCoupons(m) {
  const body = m.coupons.length ? m.coupons.map(c => `<div class="coupon">
    <div class="cv-amt">${c.amount}<span>满 ${c.min} 可用</span></div>
    <div class="cv-i"><b>${esc(c.name)}</b><span>有效期至 ${c.expire}<br>限悦颜美业万象城店到店使用</span></div>
    <button class="book-btn" onclick="Client.tab('projects')">去使用</button>
  </div>`).join('') : `<div class="empty">${ICONS.empty}暂无优惠券</div>`;
  return { top: uHeader('优惠券', `${m.coupons.length} 张可用`, "Client.go('me')"), body };
}
function userTxs(m) {
  const list = memberTx(m.id);
  const body = `<div class="detail-card" style="padding:4px 13px">
    ${list.length ? list.map(t => {
      let right = '';
      if (t.type === '充值') right = `<div class="tx-a plus">+${fmt2(t.amount)}<small>含赠送 ¥${t.bonus}</small></div>`;
      else if (t.type === '次卡') right = `<div class="tx-a minus">扣 1 次<small>次卡</small></div>`;
      else if (t.payMethod === '会员余额') right = `<div class="tx-a minus">-${fmt2(t.amount)}<small>会员余额</small></div>`;
      else right = `<div class="tx-a">${fmt2(t.amount)}<small>${esc(t.payMethod || '')}</small></div>`;
      return `<div class="tx-row">
        <span class="tx-ic t-${t.type}">${t.type}</span>
        <div class="tx-m"><b>${esc(t.title)}</b><span>${t.time}${t.type === '次卡' && t.cardName ? ' · ' + esc(t.cardName) : ''}</span></div>
        ${right}
      </div>`;
    }).join('') : `<div class="empty">${ICONS.empty}暂无消费记录</div>`}
  </div>
  <p class="tip-note" style="text-align:center;margin-top:12px">充值赠送金额同样可用于全店消费，不可提现</p>`;
  return { top: uHeader('消费明细', `共 ${list.length} 条记录`, "Client.go('me')"), body };
}

/* ---------------- 渲染入口 ---------------- */
function renderUser(keepScroll) {
  const st = UI.user;
  const m = currentMember();
  const old = $('#uBody');
  const oldScroll = keepScroll && old ? old.scrollTop : 0;
  const views = { home: userHome, projects: userProjects, detail: userDetail, booking: userBooking, orders: userOrders, apptDetail: userApptDetail, messages: userMessages, me: userMe, recharge: userRecharge, cards: userCards, coupons: userCoupons, txs: userTxs };
  const page = (views[st.view] || userHome)(m);
  const tabbar = ['home', 'projects', 'orders', 'me'].includes(st.view) ? uTabbar() : '';
  $('#page-user').innerHTML = `<div class="device-wrap"><div>
    <div class="phone"><div class="phone-screen">
      <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
      ${page.top || ''}
      <div class="m-body${page.flush ? ' body-flush' : ''}" id="uBody">${page.body || ''}</div>
      ${page.bottom || ''}
      ${tabbar}
    </div></div>
    <div class="device-hint">用户端 H5 · 点击页面元素体验完整流程</div>
  </div></div>`;
  if (keepScroll) { const nb = $('#uBody'); if (nb) nb.scrollTop = oldScroll; }
}
