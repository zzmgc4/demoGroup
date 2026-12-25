/* ============================================================
   商家后台 PC
   ============================================================ */

const Admin = {
  _pay: '微信支付',
  _discountDraft: 0,

  menu(m) { UI.admin.menu = m; renderAdmin(); },
  setOrderFilter(f) { UI.admin.orderFilter = f; renderAdmin(); },
  setDishKw(v) { UI.admin.dishKw = v; const box = $('#dishTableBox'); if (box) box.innerHTML = dishTableHtml(); },
  setDishCat(v) { UI.admin.dishCat = v; const box = $('#dishTableBox'); if (box) box.innerHTML = dishTableHtml(); },

  /* ---------- 桌台 ---------- */
  tableModal(id) {
    const t = tableById(id);
    if (!t) return;
    const st = tableState(id);
    const o = st.order;
    let body = `
      <div class="row between" style="margin-bottom:10px">
        <div><b style="font-size:15px;font-family:'Songti SC','STSong',serif">${t.id} 桌</b><span class="muted xs" style="margin-left:8px">${t.zone} · ${t.seats} 人位</span></div>
        ${badge(st.label)}
      </div>`;
    if (!o) {
      body += `<div class="empty" style="padding:18px 0">${ICONS.empty}该桌空闲，可开台点餐或等待顾客扫码</div>`;
      openModal('桌台详情', body, `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();Admin.posOpen('${id}','open')">开台点餐</button>`);
      return;
    }
    body += `
      <div class="detail-grid">
        <div class="detail-kv"><span>订单号</span><b>${o.id}</b></div>
        <div class="detail-kv"><span>人数 / 开台</span><b>${o.guests} 人 · ${o.createdAt.slice(11)}</b></div>
      </div>
      <div class="detail-sec-title">已点菜品（${orderDishCount(o)} 道 / ${orderQty(o)} 件）${o.urgeCount ? ` · <span style="color:var(--brand)">催菜 ${o.urgeCount} 次</span>` : ''}</div>
      <ul class="mini-items">
        ${o.items.map(i => `<li><div class="mi-n"><b>${esc(i.name)}${i.spec ? '（' + esc(i.spec) + '）' : ''} × ${i.qty}</b><span>第 ${i.round} 轮 · ${itemLabel(i.status)}</span></div><span class="mi-a" style="width:auto;${i.status === '已退菜' ? 'text-decoration:line-through;color:var(--text-3)' : ''}">${fmtY(i.price * i.qty)}</span></li>`).join('')}
      </ul>
      <div class="bill-box">
        <div class="bill-line"><span>菜品合计</span><b>${fmtY(orderSubtotal(o))}</b></div>
        <div class="bill-line"><span>茶位费 ¥${TEA_FEE} × ${o.guests} 人</span><b>${fmtY(orderTea(o))}</b></div>
        ${o.discount ? `<div class="bill-line"><span>整单优惠</span><b>- ${fmtY(o.discount)}</b></div>` : ''}
        <div class="bill-line total"><span>${o.status === '已完成' ? '实付' : '应收'}</span><b>${fmtY(o.status === '已完成' ? o.paidAmount : orderDue(o))}</b></div>
      </div>`;
    const footer = o.status === '已完成'
      ? `<button class="btn" onclick="closeModal()">关闭</button><button class="btn" onclick="closeModal();Admin.orderModal('${o.id}')">查看订单</button>`
      : `<button class="btn" onclick="closeModal()">关闭</button>${o.status === '就餐中' ? `<button class="btn" onclick="closeModal();Admin.posOpen('${id}','add')">代客加菜</button>` : ''}<button class="btn" onclick="closeModal();Admin.orderModal('${o.id}')">查看订单</button><button class="btn primary" onclick="closeModal();Admin.checkoutModal('${o.id}')">${o.status === '待结账' ? '结账收款' : '结账'}</button>`;
    openModal('桌台详情', body, footer, true);
  },

  /* ---------- 代客点餐（POS） ---------- */
  posOpen(tableId, mode) {
    UI.admin.pos = { tableId, mode, guests: 2, cart: {} };
    Admin.renderPos();
  },
  posEntries() {
    return Object.entries(UI.admin.pos.cart).filter(([k, q]) => q > 0).map(([k, qty]) => {
      const [dishId, spec] = k.split('|');
      const d = dishById(dishId);
      return d ? { key: k, dish: d, spec: spec || '', qty } : null;
    }).filter(Boolean);
  },
  renderPos() {
    const pos = UI.admin.pos;
    const t = tableById(pos.tableId);
    if (!t) return;
    const entries = Admin.posEntries();
    const total = sum(entries.map(e => e.dish.price * e.qty));
    const count = sum(entries.map(e => e.qty));
    const dishes = DB.dishes.filter(d => d.status === '上架' && !d.soldOut);
    const menu = DB.categories.map(c => {
      const list = dishes.filter(d => d.category === c);
      if (!list.length) return '';
      return `<div class="pos-cat">${c}</div>` + list.map(d => {
        const key = d.id + '|' + (d.specs[0] || '');
        const q = pos.cart[key] || 0;
        return `<div class="pos-dish">
          <span class="pn">${esc(d.name)}${d.specs.length ? `<span class="ps">${esc(d.specs[0])}起</span>` : ''}</span>
          <span class="pp">${fmtY(d.price)}</span>
          ${q > 0
            ? `<span class="stepper"><button onclick="Admin.posInc('${esc(key)}',-1)">−</button><span>${q}</span><button onclick="Admin.posInc('${esc(key)}',1)">+</button></span>`
            : `<button class="stepper" style="border-color:var(--brand);background:var(--brand);color:#fff;width:22px;justify-content:center;cursor:pointer;font-size:14px" onclick="Admin.posInc('${esc(key)}',1)">+</button>`}
        </div>`;
      }).join('');
    }).join('');
    const body = `<div class="pos-wrap">
      <div class="pos-menu">${menu || `<div class="pos-empty">暂无可点菜品</div>`}</div>
      <div class="pos-cart">
        <h4>${t.id} 桌 · 已点 ${count} 件</h4>
        ${pos.mode === 'open' ? `<div class="guest-row" style="margin-bottom:8px"><div><b>${pos.guests} 人用餐</b><span>茶位费 ¥${TEA_FEE}/位</span></div><span class="stepper"><button onclick="Admin.posGuests(-1)">−</button><span>${pos.guests}</span><button onclick="Admin.posGuests(1)">+</button></span></div>` : ''}
        ${entries.length ? entries.map(e => `<div class="pc-line"><span>${esc(e.dish.name)}${e.spec ? `<br><span style="color:var(--text-3);font-size:9px">${esc(e.spec)}</span>` : ''}</span><b>×${e.qty} ${fmtY(e.dish.price * e.qty)}</b></div>`).join('') : '<div class="pos-empty">还没选菜<br>从左侧菜单点击 + 添加</div>'}
        <div class="pc-line" style="border-top:1px dashed var(--line-2);margin-top:6px;padding-top:8px"><span>菜品小计</span><b>${fmtY(total)}</b></div>
      </div>
    </div>`;
    const title = pos.mode === 'open' ? `开台点餐 · ${t.id} 桌` : `代客加菜 · ${t.id} 桌`;
    const btn = pos.mode === 'open' ? '开台并下单' : '确认加菜';
    openModal(title, body, `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.posSubmit()">${btn}</button>`, true);
  },
  posInc(key, delta) {
    const pos = UI.admin.pos;
    const next = (pos.cart[key] || 0) + delta;
    if (next <= 0) delete pos.cart[key]; else pos.cart[key] = next;
    Admin.renderPos();
  },
  posGuests(delta) {
    const pos = UI.admin.pos;
    pos.guests = Math.min(12, Math.max(1, pos.guests + delta));
    Admin.renderPos();
  },
  posSubmit() {
    const pos = UI.admin.pos;
    const entries = Admin.posEntries();
    if (!entries.length) { toast('请先选择菜品'); return; }
    const active = tableActiveOrder(pos.tableId);
    const now = nowDateTime();
    const stamp = Date.now();
    if (pos.mode === 'open') {
      if (active) { toast('该桌已有进行中订单'); return; }
      const id = nextDailyId('CD', DB.orders, 'id', 3);
      DB.orders.unshift({
        id, tableId: pos.tableId, guests: pos.guests, status: '就餐中', createdAt: now, openedAt: now,
        items: entries.map((e, idx) => ({ lineId: 'l' + stamp + idx, dishId: e.dish.id, name: e.dish.name, category: e.dish.category, spec: e.spec, price: e.dish.price, qty: e.qty, round: 1, kitchen: e.dish.kitchen, status: e.dish.kitchen ? '待接单' : '已出餐' })),
        urgeCount: 0, urgeAt: null, discount: 0, paidAmount: 0, payMethod: '', paidAt: null, rating: 0, review: '', cancelReason: '', serveNote: ''
      });
      closeModal(); renderAdmin(true);
      toast(`已为 ${pos.tableId} 桌开台并下单`);
    } else {
      if (!active || active.status !== '就餐中') { toast('该桌当前不可加菜'); return; }
      const round = Math.max(0, ...active.items.map(i => i.round)) + 1;
      entries.forEach((e, idx) => {
        active.items.push({ lineId: 'l' + stamp + idx, dishId: e.dish.id, name: e.dish.name, category: e.dish.category, spec: e.spec, price: e.dish.price, qty: e.qty, round, kitchen: e.dish.kitchen, status: e.dish.kitchen ? '待接单' : '已出餐' });
      });
      closeModal(); renderAdmin(true);
      toast(`已为 ${pos.tableId} 桌代客加菜（第 ${round} 轮）`);
    }
  },

  /* ---------- 订单 / 退菜 / 结账 ---------- */
  orderModal(id) {
    const o = orderById(id);
    if (!o) return;
    const canReturn = ['就餐中', '待结账'].includes(o.status);
    const rounds = [...new Set(o.items.map(i => i.round))].sort((a, b) => b - a)[0] || 1;
    let footer = `<button class="btn" onclick="closeModal()">关闭</button>`;
    if (canReturn) footer += `<button class="btn primary" onclick="closeModal();Admin.checkoutModal('${o.id}')">结账收款</button>`;
    const tl = [{ title: '开台 / 下单', desc: o.createdAt, done: true }];
    if (rounds > 1) tl.push({ title: '加菜', desc: `共 ${rounds} 轮点餐，最后加菜第 ${rounds} 轮`, done: true });
    if (o.urgeCount) tl.push({ title: '催菜', desc: `顾客催菜 ${o.urgeCount} 次${o.urgeAt ? ' · ' + o.urgeAt : ''}`, done: true });
    if (o.checkoutAt || o.status === '待结账') tl.push({ title: '顾客发起结账', desc: o.checkoutAt || '等待收款', done: true });
    if (o.paidAt) tl.push({ title: '结账收款', desc: `${o.paidAt} · ${o.payMethod} ${fmtY(o.paidAmount)}`, done: true });
    if (o.status === '已取消') tl.push({ title: '订单取消', desc: o.cancelReason || '已取消', done: true });

    openModal('订单详情', `
      <div class="row between" style="margin-bottom:12px">
        <div><b style="font-size:14px">${o.id}</b><span class="muted xs" style="margin-left:8px">${o.tableId} 桌 · ${o.guests} 人 · ${o.createdAt}</span></div>
        ${badge(o.status)}
      </div>
      <div class="detail-sec-title">菜品明细（${orderDishCount(o)} 道 / ${orderQty(o)} 件）</div>
      <ul class="mini-items">
        ${o.items.map(i => `<li>
          <div class="mi-n"><b>${esc(i.name)}${i.spec ? '（' + esc(i.spec) + '）' : ''} × ${i.qty}</b><span>第 ${i.round} 轮 · ${i.kitchen ? '后厨' : '直接出餐'} · ${i.status === '已退菜' ? '已退菜' : itemLabel(i.status)}</span></div>
          <span class="mi-q">${fmtY(i.price)}</span>
          <span class="mi-a" style="width:58px;${i.status === '已退菜' ? 'text-decoration:line-through;color:var(--text-3)' : ''}">${fmtY(i.price * i.qty)}</span>
          ${canReturn && i.status !== '已退菜' ? `<span class="op" style="margin:0 0 0 8px" onclick="Admin.returnModal('${o.id}','${i.lineId}')">退菜</span>` : ''}
        </li>`).join('')}
      </ul>
      <div class="bill-box">
        <div class="bill-line"><span>菜品合计</span><b>${fmtY(orderSubtotal(o))}</b></div>
        <div class="bill-line"><span>茶位费 ¥${TEA_FEE} × ${o.guests} 人</span><b>${fmtY(orderTea(o))}</b></div>
        ${o.discount ? `<div class="bill-line"><span>整单优惠</span><b>- ${fmtY(o.discount)}</b></div>` : ''}
        <div class="bill-line total"><span>${o.status === '已完成' ? '实付金额' : '应收金额'}</span><b>${fmtY(o.status === '已完成' ? o.paidAmount : orderDue(o))}</b></div>
      </div>
      ${o.rating ? `<div class="detail-sec-title">顾客评价</div><div class="row" style="gap:8px"><span class="stars">${'★'.repeat(o.rating)}${'<span class="off">★</span>'.repeat(5 - o.rating)}</span><span class="xs muted">${esc(o.review || '顾客未填写文字评价')}</span></div>` : ''}
      <div class="detail-sec-title">订单时间线</div>
      <div class="tl">${tl.map(it => `<div class="tl-item ${it.done ? 'done' : ''}"><div class="tl-dot"></div><div><div class="tl-title">${it.title}</div><div class="tl-desc">${esc(it.desc)}</div></div></div>`).join('')}</div>`,
      footer, true);
  },
  returnModal(orderId, lineId) {
    const o = orderById(orderId);
    const it = o && o.items.find(i => i.lineId === lineId);
    if (!o || !it || it.status === '已退菜') return;
    const warn = ['制作中', '已出餐'].includes(it.status) ? '该菜品已开始制作或已出餐，退菜前请与顾客确认并回收菜品；' : '该菜品尚未开始制作，退菜后后厨工单将同步移除；';
    openModal('退菜确认', `
      <p style="margin:0 0 8px">${o.tableId} 桌 · 退掉 <b>${esc(it.name)}${it.spec ? '（' + esc(it.spec) + '）' : ''} × ${it.qty}</b>（${fmtY(it.price * it.qty)}）？</p>
      <p class="muted xs" style="margin:0 0 10px">${warn}退菜后金额将实时从账单中扣除。</p>
      <label class="field" style="margin-bottom:0"><span>退菜原因</span>
        <select id="returnReason"><option>上菜太慢，顾客不要了</option><option>点错菜 / 重复下单</option><option>菜品质量问题</option><option>其他原因</option></select></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doReturn('${orderId}','${lineId}')">确认退菜</button>`);
  },
  doReturn(orderId, lineId) {
    const o = orderById(orderId);
    const it = o && o.items.find(i => i.lineId === lineId);
    if (!o || !it) return;
    it.status = '已退菜';
    it.returnReason = ($('#returnReason') && $('#returnReason').value) || '';
    closeModal();
    renderAdmin(true);
    toast('已退菜，账单已更新');
  },
  checkoutModal(id) {
    const o = orderById(id);
    if (!o || !['就餐中', '待结账'].includes(o.status)) return;
    Admin._pay = '微信支付';
    Admin._discountDraft = 0;
    const sub = orderSubtotal(o), tea = orderTea(o), due = round2(sub + tea);
    openModal('结账收款', `
      <div class="row between" style="margin-bottom:10px">
        <div><b style="font-size:13.5px">${o.tableId} 桌 · ${o.guests} 人</b><span class="muted xs" style="margin-left:8px">${o.id}</span></div>
        ${badge(o.status)}
      </div>
      <div class="bill-box" style="margin-top:0">
        <div class="bill-line"><span>菜品合计（${orderDishCount(o)} 道 / ${orderQty(o)} 件）</span><b>${fmtY(sub)}</b></div>
        <div class="bill-line"><span>茶位费 ¥${TEA_FEE} × ${o.guests} 人</span><b>${fmtY(tea)}</b></div>
        <div class="bill-line" style="align-items:center"><span>整单优惠 / 抹零</span><span style="display:flex;align-items:center;gap:5px"><b style="color:var(--text-2)">-</b><input id="ckDiscount" type="number" min="0" step="1" value="0" style="width:86px;padding:4px 8px;font-size:11.5px;text-align:right" oninput="Admin.ckDiscount(this.value)"></span></div>
        <div class="bill-line total"><span>应收金额</span><b id="ckDue">${fmtY(due)}</b></div>
      </div>
      <div class="detail-sec-title">收款方式</div>
      <div class="pay-opts">
        ${['微信支付', '支付宝', '现金', '银行卡'].map(p => `<div class="pay-opt ${p === Admin._pay ? 'on' : ''}" data-pay="${p}" onclick="Admin.choosePay('${p}')">
          <input type="radio" name="ckPay" ${p === '微信支付' ? 'checked' : ''}><div><b>${p}</b></div>
        </div>`).join('')}
      </div>
      <p class="muted xs" style="margin:10px 0 0">优惠金额不能超过应收；确认收款后订单完成、桌台自动释放，并计入今日日结报表。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" id="ckBtn" onclick="Admin.doCheckout('${id}')">确认收款 ${fmtY(due)}</button>`, true);
  },
  ckDiscount(v) {
    const id = Admin._checkoutId;
    const ord = id ? orderById(id) : null;
    const raw = Number(v);
    const discount = isFinite(raw) ? Math.max(0, raw) : 0;
    Admin._discountDraft = discount;
    if (ord) {
      const due = Math.max(0, round2(orderSubtotal(ord) + orderTea(ord) - discount));
      const dueEl = $('#ckDue'); if (dueEl) dueEl.textContent = fmtY(due);
      const btn = $('#ckBtn'); if (btn) btn.textContent = `确认收款 ${fmtY(due)}`;
    }
  },
  choosePay(p) {
    Admin._pay = p;
    $$('.pay-opt[data-pay]').forEach(el => {
      const on = el.dataset.pay === p;
      el.classList.toggle('on', on);
      const radio = el.querySelector('input'); if (radio) radio.checked = on;
    });
  },
  doCheckout(id) {
    const o = orderById(id);
    if (!o || !['就餐中', '待结账'].includes(o.status)) return;
    const sub = orderSubtotal(o), tea = orderTea(o), total = round2(sub + tea);
    const dEl = $('#ckDiscount');
    const discount = dEl ? Number(dEl.value) : 0;
    if (!isFinite(discount) || discount < 0) { toast('请输入正确的优惠金额'); return; }
    if (discount > total) { toast(`优惠金额不能超过应收 ${fmtY(total)}`); return; }
    const due = round2(total - discount);
    o.discount = round2(discount);
    o.paidAmount = due;
    o.payMethod = Admin._pay || '微信支付';
    o.paidAt = nowDateTime();
    o.status = '已完成';
    closeModal();
    renderAdmin(true);
    toast(`收款成功 ${fmtY(due)}（${o.payMethod}${discount ? '，已优惠 ' + fmtY(discount) : ''}）`);
  },

  /* ---------- 菜品管理 ---------- */
  dishModal(id) {
    const d = id ? dishById(id) : null;
    const cats = DB.categories.map(c => `<option ${d && d.category === c ? 'selected' : ''}>${c}</option>`).join('');
    const units = ['份', '例', '碗', '杯', '瓶', '个'].map(u => `<option ${d && d.unit === u ? 'selected' : ''}>${u}</option>`).join('');
    openModal(d ? '编辑菜品' : '新增菜品', `
      <div class="form-grid">
        <label class="field"><span>菜品名称<em>*</em></span><input id="dfName" value="${d ? esc(d.name) : ''}" placeholder="如：干锅肥肠"></label>
        <label class="field"><span>菜品分类</span><select id="dfCat">${cats}</select></label>
        <label class="field"><span>售价（元）<em>*</em></span><input id="dfPrice" type="number" min="0" step="0.1" value="${d ? d.price : ''}"></label>
        <label class="field"><span>计价单位</span><select id="dfUnit">${units}</select></label>
        <label class="field"><span>规格 / 口味<small>逗号分隔，选填</small></span><input id="dfSpecs" value="${d ? esc((d.specs || []).join(',')) : ''}" placeholder="如：微辣,中辣,特辣"></label>
        <label class="field"><span>售卖状态</span><select id="dfStatus"><option ${!d || d.status === '上架' ? 'selected' : ''}>上架</option><option ${d && d.status === '已下架' ? 'selected' : ''}>已下架</option></select></label>
        <label class="field"><span>沽清状态</span><select id="dfSoldOut"><option ${!d || !d.soldOut ? 'selected' : ''}>正常售卖</option><option ${d && d.soldOut ? 'selected' : ''}>已售罄（沽清）</option></select></label>
        <label class="field"><span>标签</span><select id="dfTag"><option ${!d || d.tag === '' ? 'selected' : ''}>无</option><option ${d && d.tag === '招牌' ? 'selected' : ''}>招牌</option><option ${d && d.tag === '人气' ? 'selected' : ''}>人气</option></select></label>
      </div>
      <label class="field" style="margin-bottom:0"><span>菜品简介</span><textarea id="dfDesc" placeholder="主要食材、口味特点">${d ? esc(d.desc) : ''}</textarea></label>
      <p class="muted xs" style="margin:10px 0 0">除「饮品」外，其余分类下单后均进入后厨 KDS；饮品下单即出餐。规格留空则顾客可直接加购。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveDish('${id || ''}')">保存</button>`, true);
  },
  saveDish(id) {
    const name = ($('#dfName').value || '').trim();
    const category = $('#dfCat').value;
    const price = Number($('#dfPrice').value);
    const unit = $('#dfUnit').value;
    const specs = ($('#dfSpecs').value || '').split(/[,，]/).map(x => x.trim()).filter(Boolean);
    const status = $('#dfStatus').value;
    const soldOut = $('#dfSoldOut').value.includes('售罄');
    const tag = $('#dfTag').value === '无' ? '' : $('#dfTag').value;
    const desc = ($('#dfDesc').value || '').trim() || '门店现点现做，口味可咨询服务员。';
    if (!name) { toast('请填写菜品名称'); return; }
    if (!(price > 0)) { toast('请填写正确的售价'); return; }
    const kitchen = category !== '饮品';
    if (id) {
      const d = dishById(id);
      if (!d) return;
      Object.assign(d, { name, category, price: round2(price), unit, specs, kitchen, status, soldOut, tag, desc });
      toast('菜品信息已更新');
    } else {
      const n = DB.dishes.length + 1;
      DB.dishes.push({ id: 'd' + pad2(n), name, category, price: round2(price), unit, specs, kitchen, tag, sold30: 0, desc, status, soldOut, kitchenNo: 'K' + pad2(n) });
      toast('菜品已新增，菜单实时更新');
    }
    closeModal();
    renderAdmin(true);
  },
  toggleSoldOut(id) {
    const d = dishById(id);
    if (!d) return;
    d.soldOut = !d.soldOut;
    renderAdmin(true);
    toast(d.soldOut ? `「${d.name}」已沽清，顾客端显示售罄` : `「${d.name}」已恢复售卖`);
  },
  toggleDishStatus(id) {
    const d = dishById(id);
    if (!d) return;
    d.status = d.status === '上架' ? '已下架' : '上架';
    renderAdmin(true);
    toast(d.status === '上架' ? '菜品已上架' : '菜品已下架，顾客端不再展示');
  }
};

/* 在结账弹窗打开时记录订单号，供优惠输入实时换算使用 */
const _rawCheckoutModal = Admin.checkoutModal;
Admin.checkoutModal = function (id) { Admin._checkoutId = id; _rawCheckoutModal.call(Admin, id); };

/* ============================================================
   渲染
   ============================================================ */
const ADMIN_MENU = [
  ['dashboard', '数据看板', ICONS.chart],
  ['tables', '桌台管理', ICONS.grid],
  ['orders', '订单管理', ICONS.list],
  ['dishes', '菜品管理', ICONS.tray],
  ['reports', '日结报表', ICONS.doc]
];
const ADMIN_TITLES = {
  dashboard: ['数据看板', '今日营业额、订单、桌台与后厨实时概况一屏掌握'],
  tables: ['桌台管理', '桌台状态、开台点餐、代客加菜与结账'],
  orders: ['订单管理', '订单明细、退菜处理、整单优惠与多渠道收款'],
  dishes: ['菜品管理', '菜品上下架、沽清与售价 / 规格维护'],
  reports: ['日结报表', '近 7 日营业日报、支付方式占比、分类销售与菜品排行']
};

function dishTableHtml() {
  const kw = UI.admin.dishKw.trim().toLowerCase();
  const cat = UI.admin.dishCat;
  const list = DB.dishes.filter(d => (cat === '全部' || d.category === cat) && (!kw || d.name.toLowerCase().includes(kw) || d.category.toLowerCase().includes(kw)));
  if (!list.length) return `<div class="empty">${ICONS.empty}没有符合条件的菜品</div>`;
  return `<div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>菜品</th><th>分类</th><th>售价</th><th>单位</th><th>规格 / 口味</th><th>月销</th><th>状态</th><th>操作</th></tr></thead>
    <tbody>${list.map(d => `<tr>
      <td><div class="prod-cell">${art(d)}<div><div class="pn">${esc(d.name)}${d.tag ? ` <span class="badge ${d.tag === '招牌' ? 'b-rose' : 'b-gold'}" style="font-size:9px;padding:1px 6px">${d.tag}</span>` : ''}</div><div class="ps">${esc(d.desc)}</div></div></div></td>
      <td>${d.category}</td>
      <td class="mono" style="color:var(--brand-2);font-weight:700">${fmtY(d.price)}</td>
      <td>${d.unit}</td>
      <td>${d.specs.length ? d.specs.join(' / ') : '<span class="muted">—</span>'}</td>
      <td class="mono">${d.sold30}</td>
      <td>${badge(d.status)}${d.soldOut ? ' <span class="badge b-red">已售罄</span>' : ''}</td>
      <td>
        <span class="op" onclick="Admin.dishModal('${d.id}')">编辑</span>
        <span class="op ${d.soldOut ? 'gold' : ''}" onclick="Admin.toggleSoldOut('${d.id}')">${d.soldOut ? '恢复售卖' : '沽清'}</span>
        <span class="op" onclick="Admin.toggleDishStatus('${d.id}')">${d.status === '上架' ? '下架' : '上架'}</span>
      </td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function last7Completed() {
  return DB.orders.filter(o => o.status === '已完成' && o.paidAt && REVENUE_DAYS.includes(o.paidAt.slice(5, 10)));
}
const fullDate = d => '2026-' + d;

function adminDashboard() {
  const todayDone = DB.orders.filter(o => o.status === '已完成' && o.paidAt && o.paidAt.startsWith(APP_TODAY));
  const todayRev = sum(todayDone.map(o => o.paidAmount));
  const todayOrders = DB.orders.filter(o => o.createdAt.startsWith(APP_TODAY) && o.status !== '已取消');
  const occupied = DB.tables.filter(t => tableActiveOrder(t.id)).length;
  const waitCheckout = DB.orders.filter(o => o.status === '待结账');
  const urged = DB.orders.filter(o => o.status === '就餐中' && (o.urgeCount || 0) > 0);
  const tickets = kitchenTickets();
  const waitTk = tickets.filter(t => t.status === '待接单');
  const cookTk = tickets.filter(t => t.status === '制作中');
  const avg = todayDone.length ? todayRev / todayDone.length : 0;

  const vals = REVENUE_DAYS.map(d => activeOrdersByDate(fullDate(d)).revenue);
  const maxV = Math.max(...vals, 1);

  // 近 7 日菜品销量排行
  const map = {};
  DB.orders.filter(o => o.status !== '已取消' && REVENUE_DAYS.includes(o.createdAt.slice(5, 10))).forEach(o => {
    activeItems(o).forEach(i => {
      if (!map[i.dishId]) map[i.dishId] = { name: i.name, qty: 0, rev: 0 };
      map[i.dishId].qty += i.qty; map[i.dishId].rev += i.qty * i.price;
    });
  });
  const rank = Object.values(map).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const rankMax = Math.max(...rank.map(r => r.qty), 1);

  const recent = DB.orders.slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 5);

  return `
    <div class="kpis">
      <div class="kpi"><div class="k-top"><span>今日营业额</span><span class="k-ic">${ICONS.coin}</span></div><b class="amber">${fmtY(todayRev)}</b><small class="up">已完成 ${todayDone.length} 单 · 客单价 ${fmtY(avg)}</small></div>
      <div class="kpi"><div class="k-top"><span>今日订单</span><span class="k-ic">${ICONS.receipt}</span></div><b>${todayOrders.length}</b><small>堂食 ${todayOrders.reduce((s, o) => s + o.guests, 0)} 人用餐</small></div>
      <div class="kpi"><div class="k-top"><span>占用桌台</span><span class="k-ic">${ICONS.grid}</span></div><b>${occupied}<span> / ${DB.tables.length}</span></b><small>空闲 ${DB.tables.length - occupied} 桌可开台</small></div>
      <div class="kpi"><div class="k-top"><span>待结账</span><span class="k-ic">${ICONS.wallet}</span></div><b>${waitCheckout.length}</b><small class="${waitCheckout.length || urged.length ? 'warn' : ''}">催菜 ${urged.length} 桌 · 待接单 ${waitTk.length} 单</small></div>
    </div>

    <div class="grid2">
      <div class="panel">
        <div class="panel-hd"><h3>近 7 日营业额</h3><span class="muted">单位：元（按结账日期）</span></div>
        <div class="bars">
          ${REVENUE_DAYS.map((d, i) => `<div class="bar ${i === REVENUE_DAYS.length - 1 ? 'hot' : ''}" title="${d} ${fmtY(vals[i])}">
            <em>${vals[i] >= 1000 ? (vals[i] / 1000).toFixed(1) + 'k' : vals[i]}</em>
            <i style="height:${Math.max(4, Math.round(vals[i] / maxV * 100))}%"></i><span>${d.slice(3)}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>菜品销量排行</h3><span class="muted">近 7 日</span></div>
        ${rank.length ? rank.map((r, i) => `<div class="rank-row">
          <span class="rk">${i + 1}</span><span class="nm">${esc(r.name)}</span>
          <div class="progress ${i === 0 ? '' : 'gold'}"><i style="width:${Math.round(r.qty / rankMax * 100)}%"></i></div>
          <span class="val">${r.qty} 份 · ${fmtY(r.rev)}</span>
        </div>`).join('') : `<div class="empty">${ICONS.empty}暂无销量数据</div>`}
      </div>
    </div>

    <div class="grid2even mt12">
      <div class="panel">
        <div class="panel-hd"><h3>后厨实时</h3><button class="link" onclick="goEnd('kds')">进入后厨 KDS →</button></div>
        ${[...waitTk, ...cookTk].sort((a, b) => (a.urged !== b.urged ? (a.urged ? -1 : 1) : (a.createdAt > b.createdAt ? 1 : -1))).slice(0, 4).map(t => `<div class="todo-row" onclick="goEnd('kds')">
          <span class="ti">${t.urged ? ICONS.bellRing : ICONS.fire}</span>
          <span class="tn">${t.tableId} 桌 · 第 ${t.round} 轮 · ${t.items.map(i => i.name).slice(0, 2).join('、')}${t.items.length > 2 ? ' 等' : ''}</span>
          <span class="tc" style="color:${t.status === '待接单' ? 'var(--brand)' : 'var(--blue)'}">${t.status}${t.urged ? ' · 催菜' : ''}</span>
        </div>`).join('') || `<div class="empty">${ICONS.empty}后厨暂无待处理工单</div>`}
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>待办事项</h3><span class="muted">需要处理的事项</span></div>
        <div class="todo-row" onclick="goEnd('kds')"><span class="ti">${ICONS.tray}</span><span class="tn">待接单工单</span><span class="tc">${waitTk.length}</span></div>
        <div class="todo-row" onclick="goEnd('kds')"><span class="ti">${ICONS.fire}</span><span class="tn">制作中工单</span><span class="tc">${cookTk.length}</span></div>
        <div class="todo-row" onclick="Admin.setOrderFilter('待结账');Admin.menu('orders')"><span class="ti">${ICONS.wallet}</span><span class="tn">待结账订单</span><span class="tc">${waitCheckout.length}</span></div>
        <div class="todo-row" onclick="goEnd('kds')"><span class="ti">${ICONS.bellRing}</span><span class="tn">催菜桌台</span><span class="tc">${urged.length}</span></div>
      </div>
    </div>

    <div class="panel mt12">
      <div class="panel-hd"><h3>最近订单</h3><button class="link" onclick="Admin.menu('orders')">进入订单管理 →</button></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>订单号</th><th>桌台</th><th>人数</th><th>菜品</th><th>金额</th><th>下单时间</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>${recent.map(o => `<tr>
          <td class="mono">${o.id}</td>
          <td><span class="table-tag ${o.status === '就餐中' ? 'dining' : o.status === '待结账' ? 'wait' : ''}">${o.tableId}</span></td>
          <td>${o.guests} 人</td>
          <td>${orderDishCount(o)} 道 / ${orderQty(o)} 件</td>
          <td class="mono">${fmtY(o.status === '已完成' ? o.paidAmount : orderDue(o))}</td>
          <td class="mono">${o.createdAt}</td>
          <td>${badge(o.status)}</td>
          <td><span class="op" onclick="Admin.orderModal('${o.id}')">查看</span></td>
        </tr>`).join('')}</tbody>
      </table></div>
    </div>`;
}

function adminTables() {
  const states = DB.tables.map(t => ({ t, st: tableState(t.id) }));
  const free = states.filter(x => x.st.key === 'free').length;
  const dining = states.filter(x => x.st.key === 'dining').length;
  const wait = states.filter(x => x.st.key === 'wait').length;
  return `<div class="panel">
    <div class="panel-hd"><h3>桌台状态</h3><span class="muted">空闲 ${free} · 就餐中 ${dining} · 待结账 ${wait} · 共 ${DB.tables.length} 桌</span></div>
    <div class="tgrid-legend"><span><i></i>空闲</span><span><i class="dining"></i>就餐中</span><span><i class="wait"></i>待结账</span><span style="margin-left:auto">点击桌台查看账单 / 开台点餐 / 代客加菜 / 结账</span></div>
    <div class="tgrid">
      ${states.map(({ t, st }) => {
        const o = st.order;
        return `<div class="tbl-card ${st.key === 'dining' ? 'dining' : st.key === 'wait' ? 'wait' : ''}" onclick="Admin.tableModal('${t.id}')">
          <div class="tc-h"><span class="tc-n">${t.id}</span>${badge(st.label)}</div>
          <div class="tc-z">${t.zone} · ${t.seats} 人位</div>
          <div class="tc-i">
            ${o ? `${o.guests} 人 · ${orderDishCount(o)} 道菜<br>开台 ${o.createdAt.slice(11)}${o.urgeCount ? ` · <span style="color:var(--brand)">催菜 ${o.urgeCount} 次</span>` : ''}` : '空闲 · 可开台点餐'}
          </div>
          <div class="tc-f">
            <span class="tc-amt">${o ? fmtY(o.status === '已完成' ? o.paidAmount : orderDue(o)) : '—'}</span>
            <span class="tc-go">${o ? (st.key === 'wait' ? '去结账 →' : '查看 →') : '开台 →'}</span>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

function adminOrders() {
  const filters = ['全部', '就餐中', '待结账', '已完成', '已取消'];
  const list = DB.orders.filter(o => UI.admin.orderFilter === '全部' || o.status === UI.admin.orderFilter)
    .slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  return `<div class="panel">
    <div class="panel-hd"><h3>订单列表</h3><span class="muted">共 ${DB.orders.length} 笔 · 进行中订单实时同步顾客端与后厨</span></div>
    <div class="toolbar">
      <div class="chips">${filters.map(f => {
        const n = f === '全部' ? DB.orders.length : DB.orders.filter(o => o.status === f).length;
        return `<button class="chip ${UI.admin.orderFilter === f ? 'on' : ''}" onclick="Admin.setOrderFilter('${f}')">${f} ${n}</button>`;
      }).join('')}</div>
    </div>
    ${list.length ? `<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>订单号</th><th>桌台</th><th>人数</th><th>菜品</th><th>金额</th><th>状态</th><th>时间</th><th>操作</th></tr></thead>
      <tbody>${list.map(o => {
        let ops = `<span class="op" onclick="Admin.orderModal('${o.id}')">查看</span>`;
        if (['就餐中', '待结账'].includes(o.status)) ops += `<span class="op gold" onclick="Admin.checkoutModal('${o.id}')">结账</span>`;
        const time = o.status === '已完成' ? `结账 ${o.paidAt}` : o.status === '已取消' ? `取消 ${o.cancelReason || ''}` : `开台 ${o.createdAt}`;
        return `<tr>
          <td class="mono">${o.id}<span class="sub">${o.createdAt}</span></td>
          <td><span class="table-tag ${o.status === '就餐中' ? 'dining' : o.status === '待结账' ? 'wait' : ''}">${o.tableId}</span></td>
          <td>${o.guests} 人</td>
          <td>${orderDishCount(o)} 道 / ${orderQty(o)} 件${o.urgeCount ? `<span class="sub" style="color:var(--brand)">催菜 ${o.urgeCount} 次</span>` : ''}</td>
          <td class="mono" style="color:var(--brand-2);font-weight:700">${fmtY(o.status === '已完成' ? o.paidAmount : orderDue(o))}${o.discount ? `<span class="sub">已优惠 ${fmtY(o.discount)}</span>` : ''}</td>
          <td>${badge(o.status)}</td>
          <td class="mono">${time}</td>
          <td>${ops}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>` : `<div class="empty">${ICONS.empty}该状态下暂无订单</div>`}
  </div>`;
}

function adminDishes() {
  const cats = ['全部', ...DB.categories];
  return `<div class="panel">
    <div class="panel-hd"><h3>菜单菜品</h3><button class="btn primary sm" onclick="Admin.dishModal()">+ 新增菜品</button></div>
    <div class="toolbar">
      <input id="dishKw" value="${esc(UI.admin.dishKw)}" placeholder="搜索菜品名称 / 分类" oninput="Admin.setDishKw(this.value)">
      <select id="dishCatSel2" onchange="Admin.setDishCat(this.value)">${cats.map(c => `<option ${UI.admin.dishCat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
      <span class="tip">沽清后顾客端显示「已售罄」且不可加购</span>
    </div>
    <div id="dishTableBox">${dishTableHtml()}</div>
  </div>`;
}

function adminReports() {
  const rows = REVENUE_DAYS.map(d => { const r = activeOrdersByDate(fullDate(d)); return { d, ...r, avg: r.count ? r.revenue / r.count : 0 }; });
  const totals = { orders: sum(rows.map(r => r.count)), revenue: sum(rows.map(r => r.revenue)), discount: sum(rows.map(r => r.discount)) };
  const todayR = rows[rows.length - 1];
  const done7 = last7Completed();
  const total7 = sum(done7.map(o => o.paidAmount));

  const payMap = {};
  done7.forEach(o => { if (!payMap[o.payMethod]) payMap[o.payMethod] = { cnt: 0, amt: 0 }; payMap[o.payMethod].cnt += 1; payMap[o.payMethod].amt += o.paidAmount; });
  const pays = Object.entries(payMap).map(([k, v]) => ({ k, ...v })).sort((a, b) => b.amt - a.amt);

  const catMap = {};
  done7.forEach(o => activeItems(o).forEach(i => {
    const d = dishById(i.dishId);
    const c = d ? d.category : i.category || '其他';
    if (!catMap[c]) catMap[c] = 0;
    catMap[c] += i.price * i.qty;
  }));
  const cats = DB.categories.map(c => ({ c, amt: catMap[c] || 0 }));
  const catMax = Math.max(...cats.map(x => x.amt), 1);

  const dishMap = {};
  done7.forEach(o => activeItems(o).forEach(i => {
    if (!dishMap[i.dishId]) dishMap[i.dishId] = { name: i.name, qty: 0, rev: 0 };
    dishMap[i.dishId].qty += i.qty; dishMap[i.dishId].rev += i.price * i.qty;
  }));
  const topDishes = Object.values(dishMap).sort((a, b) => b.qty - a.qty).slice(0, 8);
  const dishMax = Math.max(...topDishes.map(d => d.qty), 1);

  return `
    <div class="kpis">
      <div class="kpi"><div class="k-top"><span>今日营业额</span><span class="k-ic">${ICONS.coin}</span></div><b class="amber">${fmtY(todayR.revenue)}</b><small class="up">${todayR.count} 单已完成结账</small></div>
      <div class="kpi"><div class="k-top"><span>今日订单数</span><span class="k-ic">${ICONS.receipt}</span></div><b>${todayR.count}</b><small>${DB.orders.filter(o => o.createdAt.startsWith(APP_TODAY) && o.status !== '已取消').length} 单下单（含进行中）</small></div>
      <div class="kpi"><div class="k-top"><span>今日客单价</span><span class="k-ic">${ICONS.chart}</span></div><b>${fmtY(todayR.avg)}</b><small>营业额 ÷ 已完成订单</small></div>
      <div class="kpi"><div class="k-top"><span>今日优惠 / 抹零</span><span class="k-ic">${ICONS.wallet}</span></div><b>${fmtY(todayR.discount)}</b><small>近 7 日累计 ${fmtY(totals.discount)}</small></div>
    </div>

    <div class="panel">
      <div class="panel-hd"><h3>近 7 日营业日报</h3><span class="muted">按结账日期统计 · 合计 ${totals.orders} 单 / ${fmtY(totals.revenue)}</span></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>日期</th><th>订单数</th><th>营业额</th><th>客单价</th><th>优惠 / 抹零</th><th>占比</th></tr></thead>
        <tbody>${rows.map(r => `<tr>
          <td class="mono">${fullDate(r.d)}${r.d === '12-25' ? ' <span class="badge b-rose" style="font-size:9px;padding:1px 6px;margin-left:4px">今日</span>' : ''}</td>
          <td class="mono">${r.count} 单</td>
          <td class="mono" style="color:var(--brand-2);font-weight:700">${fmtY(r.revenue)}</td>
          <td class="mono">${fmtY(r.avg)}</td>
          <td class="mono">${fmtY(r.discount)}</td>
          <td style="min-width:120px"><div class="row" style="gap:7px"><div class="progress" style="flex:1"><i style="width:${totals.revenue ? Math.round(r.revenue / totals.revenue * 100) : 0}%"></i></div><span class="mono">${totals.revenue ? Math.round(r.revenue / totals.revenue * 100) : 0}%</span></div></td>
        </tr>`).join('')}</tbody>
        <tfoot><tr style="background:var(--surface-3)"><td style="font-weight:700">合计</td><td class="mono" style="font-weight:700">${totals.orders} 单</td><td class="mono" style="font-weight:700;color:var(--brand-2)">${fmtY(totals.revenue)}</td><td class="mono">${totals.orders ? fmtY(totals.revenue / totals.orders) : '¥0'}</td><td class="mono">${fmtY(totals.discount)}</td><td>100%</td></tr></tfoot>
      </table></div>
    </div>

    <div class="grid2even mt12">
      <div class="panel">
        <div class="panel-hd"><h3>近 7 日支付方式</h3><span class="muted">按实收金额</span></div>
        ${pays.length ? pays.map(p => `<div class="rpt-kv">
          <span class="nm">${p.k}</span>
          <div class="progress gold"><i style="width:${total7 ? Math.round(p.amt / total7 * 100) : 0}%"></i></div>
          <span class="val">${p.cnt} 笔 · ${fmtY(p.amt)} · ${total7 ? Math.round(p.amt / total7 * 100) : 0}%</span>
        </div>`).join('') : `<div class="empty">${ICONS.empty}暂无支付数据</div>`}
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>近 7 日分类销售</h3><span class="muted">按菜品销售额</span></div>
        ${cats.some(x => x.amt > 0) ? cats.map(x => `<div class="rpt-kv">
          <span class="nm">${x.c}</span>
          <div class="progress"><i style="width:${Math.round(x.amt / catMax * 100)}%"></i></div>
          <span class="val">${fmtY(x.amt)}</span>
        </div>`).join('') : `<div class="empty">${ICONS.empty}暂无销售数据</div>`}
      </div>
    </div>

    <div class="panel mt12">
      <div class="panel-hd"><h3>近 7 日菜品销量排行</h3><span class="muted">Top ${topDishes.length}</span></div>
      ${topDishes.length ? topDishes.map((d, i) => `<div class="rank-row">
        <span class="rk">${i + 1}</span><span class="nm" style="width:130px">${esc(d.name)}</span>
        <div class="progress ${i < 3 ? '' : 'gold'}"><i style="width:${Math.round(d.qty / dishMax * 100)}%"></i></div>
        <span class="val">${d.qty} 份 · ${fmtY(d.rev)}</span>
      </div>`).join('') : `<div class="empty">${ICONS.empty}暂无销量数据</div>`}
    </div>`;
}

function adminShell() {
  const [title, sub] = ADMIN_TITLES[UI.admin.menu];
  const waitCheckout = DB.orders.filter(o => o.status === '待结账').length;
  const urged = DB.orders.filter(o => o.status === '就餐中' && (o.urgeCount || 0) > 0).length;
  const badgeMap = { orders: waitCheckout, tables: urged };
  const contentMap = { dashboard: adminDashboard, tables: adminTables, orders: adminOrders, dishes: adminDishes, reports: adminReports };
  const content = (contentMap[UI.admin.menu] || adminDashboard)();
  return `<div class="pc">
    <div class="pc-top">
      <span class="dots"><i></i><i></i><i></i></span>
      <span class="url">pos.zhaoshangxian.local</span>
      <span class="tag">商家后台</span>
    </div>
    <div class="pc-body">
      <aside class="pc-side">
        <div class="pc-brand">
          <span class="logo">灶</span>
          <div><b>灶上鲜</b><small>${esc(DB.store.short)} · 商家后台</small></div>
        </div>
        <div class="pc-menu">
          ${ADMIN_MENU.map(([k, label, icon]) => `<div class="s-item ${UI.admin.menu === k ? 'on' : ''}" onclick="Admin.menu('${k}')">${icon}<span>${label}</span>${badgeMap[k] ? `<em class="s-badge">${badgeMap[k]}</em>` : ''}</div>`).join('')}
        </div>
        <div class="pc-foot">灶上鲜 · ${esc(DB.store.short)}<br>商家后台 · v1.0.0</div>
      </aside>
      <div class="pc-main">
        <div class="pc-head">
          <div><h2>${title}</h2><p>${sub}</p></div>
          <div class="pc-user"><span>门店运营</span><div class="pc-avatar">运</div></div>
        </div>
        ${content}
      </div>
    </div>
  </div>`;
}

function renderAdmin(keep) {
  const wrap = $('#page-admin');
  const old = keep ? wrap.querySelector('.pc-main') : null;
  const oldScroll = old ? old.scrollTop : 0;
  wrap.innerHTML = `<div class="device-wrap"><div style="width:100%;display:flex;justify-content:center">
    ${adminShell()}
  </div></div>
  <div class="device-hint">商家后台 PC · 点击左侧菜单与操作按钮体验完整流程</div>`;
  if (keep) { const nm = wrap.querySelector('.pc-main'); if (nm) nm.scrollTop = oldScroll; }
}
