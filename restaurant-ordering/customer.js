/* ============================================================
   顾客点餐 H5
   ============================================================ */

function cTabbar() {
  const active = tableActiveOrder(DB.tableId);
  return `<div class="tabbar">
    <button class="tab ${UI.customer.tab === 'menu' ? 'on' : ''}" onclick="Client.tab('menu')">${ICONS.tray}<span>点餐</span></button>
    <button class="tab ${UI.customer.tab === 'orders' ? 'on' : ''}" onclick="Client.tab('orders')">${ICONS.receipt}<span>订单</span>${active ? '<i class="dot">1</i>' : ''}</button>
    <button class="tab ${UI.customer.tab === 'me' ? 'on' : ''}" onclick="Client.tab('me')">${ICONS.user}<span>我的</span></button>
  </div>`;
}
function cHeader(title, sub, backJs) {
  return `<div class="m-top"><div class="m-header">
    ${backJs ? `<button class="back" onclick="${backJs}">${ICONS.back}</button>` : ''}
    <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    <span class="m-tag">顾客端 H5</span>
  </div></div>`;
}

/* ---------------- 购物车辅助 ---------------- */
function cartEntries() {
  return Object.entries(UI.customer.cart).filter(([k, q]) => q > 0).map(([k, qty]) => {
    const [dishId, spec] = k.split('|');
    const d = dishById(dishId);
    return d ? { key: k, dish: d, spec: spec || '', qty } : null;
  }).filter(Boolean);
}
function cartCount() { return cartEntries().reduce((s, e) => s + e.qty, 0); }
function cartTotal() { return sum(cartEntries().map(e => e.dish.price * e.qty)); }
function dishQty(dishId) { return cartEntries().filter(e => e.dish.id === dishId).reduce((s, e) => s + e.qty, 0); }
function cartKey(dishId, spec) { return dishId + '|' + (spec || ''); }

const Client = {
  tab(t) { UI.customer.tab = t; UI.customer.view = t; renderCustomer(); },
  go(view) { UI.customer.view = view; renderCustomer(); },
  back() {
    const pv = ['menu', 'orders', 'me'].includes(UI.customer.prevView) ? UI.customer.prevView : 'menu';
    UI.customer.view = pv; UI.customer.tab = pv; renderCustomer();
  },
  goMenu() { UI.customer.tab = 'menu'; UI.customer.view = 'menu'; renderCustomer(); },
  setCat(c) { UI.customer.cat = c; renderCustomer(); },

  /* ---------- 点餐加入购物车 ---------- */
  openSpecModal(dishId) {
    const d = dishById(dishId);
    if (!d) return;
    const active = tableActiveOrder(DB.tableId);
    if (active && active.status === '待结账') { toast('本桌已发起结账，如需加菜请联系服务员'); return; }
    if (d.soldOut) { toast('该菜品已售罄'); return; }
    openModal(`${esc(d.name)} · 选择规格`, `
      <p class="muted" style="margin:0 0 10px">${esc(d.desc)}</p>
      <div class="xs muted" style="margin-bottom:6px">请选择口味 / 规格</div>
      <div class="opt-grid">
        ${d.specs.map(sp => `<button class="opt-btn" onclick="Client.pickSpec('${dishId}','${esc(sp)}')">${esc(sp)}</button>`).join('')}
      </div>
      <p class="muted xs" style="margin:0">单价 ${fmtY(d.price)} / ${d.unit}，选择后自动加入购物车。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button>`);
  },
  pickSpec(dishId, spec) {
    closeModal();
    Client.addToCart(dishId, spec);
  },
  addDish(dishId, ev) {
    if (ev) ev.stopPropagation();
    const d = dishById(dishId);
    if (!d) return;
    const active = tableActiveOrder(DB.tableId);
    if (active && active.status === '待结账') { toast('本桌已发起结账，如需加菜请联系服务员'); return; }
    if (d.soldOut) { toast('该菜品已售罄'); return; }
    if (d.specs && d.specs.length) { Client.openSpecModal(dishId); return; }
    Client.addToCart(dishId, '');
  },
  addToCart(dishId, spec) {
    const d = dishById(dishId);
    const key = cartKey(dishId, spec);
    UI.customer.cart[key] = (UI.customer.cart[key] || 0) + 1;
    if (d) toast(`已加入：${d.name}${spec ? '（' + spec + '）' : ''}`);
    renderCustomer(true);
  },
  changeQty(key, delta, ev) {
    if (ev) ev.stopPropagation();
    const cur = UI.customer.cart[key] || 0;
    const next = cur + delta;
    if (next <= 0) delete UI.customer.cart[key]; else UI.customer.cart[key] = next;
    renderCustomer(true);
  },
  setGuests(d) {
    const next = Math.min(10, Math.max(1, UI.customer.guests + d));
    UI.customer.guests = next;
    renderCustomer(true);
  },
  setRemark(v) { UI.customer.remark = v; },

  /* ---------- 提交下单 / 加菜 ---------- */
  submitOrder() {
    const entries = cartEntries();
    if (!entries.length) { toast('请先选择菜品'); return; }
    const active = tableActiveOrder(DB.tableId);
    if (active && active.status === '待结账') { toast('本桌已发起结账，如需加菜请联系服务员'); return; }
    const now = nowDateTime();
    const stamp = Date.now();
    if (active) {
      const round = Math.max(0, ...active.items.map(i => i.round)) + 1;
      entries.forEach((e, idx) => {
        active.items.push({ lineId: 'l' + stamp + idx, dishId: e.dish.id, name: e.dish.name, category: e.dish.category, spec: e.spec, price: e.dish.price, qty: e.qty, round, kitchen: e.dish.kitchen, status: e.dish.kitchen ? '待接单' : '已出餐' });
      });
      toast(`加菜成功（第 ${round} 轮），已通知后厨`);
      UI.customer.view = 'orders'; UI.customer.tab = 'orders';
    } else {
      const id = nextDailyId('CD', DB.orders, 'id', 3);
      DB.orders.unshift({
        id, tableId: DB.tableId, guests: UI.customer.guests, status: '就餐中', createdAt: now, openedAt: now,
        items: entries.map((e, idx) => ({ lineId: 'l' + stamp + idx, dishId: e.dish.id, name: e.dish.name, category: e.dish.category, spec: e.spec, price: e.dish.price, qty: e.qty, round: 1, kitchen: e.dish.kitchen, status: e.dish.kitchen ? '待接单' : '已出餐' })),
        urgeCount: 0, urgeAt: null, discount: 0, paidAmount: 0, payMethod: '', paidAt: null, rating: 0, review: '', cancelReason: '', serveNote: ''
      });
      toast('下单成功，已通知后厨');
      UI.customer.view = 'orders'; UI.customer.tab = 'orders';
    }
    UI.customer.cart = {}; UI.customer.remark = '';
    renderCustomer();
  },

  /* ---------- 换桌 ---------- */
  tableModal() {
    const cur = DB.tableId;
    const cells = DB.tables.map(t => {
      const st = tableState(t.id);
      const cls = st.key === 'free' ? 'free' : (st.key === 'wait' ? 'wait' : 'busy');
      const txt = st.key === 'free' ? '空闲' : st.key === 'wait' ? '待结账' : '就餐中';
      return `<div class="tp ${cls} ${t.id === cur ? 'cur' : ''}" onclick="Client.pickTable('${t.id}')">
        <b>${t.id}</b><span>${t.zone} · ${t.seats} 人</span><small>${txt}</small>
      </div>`;
    }).join('');
    openModal('选择桌台', `
      <p class="muted" style="margin:0 0 10px">当前桌台 <b style="color:var(--text)">${cur}</b> · ${esc(tableById(cur).zone)} ${tableById(cur).seats} 人桌</p>
      <div class="table-pick">${cells}</div>
      <p class="muted xs" style="margin:10px 0 0">点击任意桌台模拟扫码换桌：将切换该桌的菜单、历史订单与后厨进度，购物车会清空。</p>`,
      `<button class="btn" onclick="closeModal()">关闭</button>`);
  },
  pickTable(tid) {
    DB.tableId = tid;
    UI.customer.cart = {}; UI.customer.remark = ''; UI.customer.guests = 2;
    closeModal();
    UI.customer.tab = 'menu'; UI.customer.view = 'menu';
    renderCustomer();
    toast(`已切换至 ${tid} 桌`);
  },

  /* ---------- 订单操作 ---------- */
  returnModal(orderId, lineId) {
    const o = orderById(orderId);
    const it = o && o.items.find(i => i.lineId === lineId);
    if (!o || !it || it.status !== '待接单') return;
    openModal('退菜确认', `
      <p style="margin:0 0 8px">确定退掉 <b>${esc(it.name)}${it.spec ? '（' + esc(it.spec) + '）' : ''}</b> × ${it.qty} 吗？</p>
      <p class="muted xs" style="margin:0">仅未开始制作的菜品可自助退菜，退菜后金额将实时从账单中扣除。</p>`,
      `<button class="btn" onclick="closeModal()">再想想</button><button class="btn primary" onclick="Client.doReturn('${orderId}','${lineId}')">确认退菜</button>`);
  },
  doReturn(orderId, lineId) {
    const o = orderById(orderId);
    const it = o && o.items.find(i => i.lineId === lineId);
    if (o && it) { it.status = '已退菜'; toast('已退菜，账单已更新'); }
    closeModal();
    renderCustomer(true);
  },
  urge(orderId) {
    const o = orderById(orderId);
    if (!o) return;
    o.urgeCount = (o.urgeCount || 0) + 1;
    o.urgeAt = nowHM();
    toast('已催菜，后厨已收到提醒');
    renderCustomer(true);
  },
  askCheckout(orderId) {
    const o = orderById(orderId);
    if (!o || o.status !== '就餐中') return;
    if (!activeItems(o).length) { toast('本桌还没有有效菜品'); return; }
    openModal('呼叫结账', `
      <p class="muted" style="margin:0 0 10px">${o.tableId} 桌 · ${o.guests} 人 · ${esc(orderById(o.id).id)}</p>
      <div class="bill-box" style="margin-top:0">
        <div class="bill-line"><span>菜品合计（${orderDishCount(o)} 道 / ${orderQty(o)} 件）</span><b>${fmtY(orderSubtotal(o))}</b></div>
        <div class="bill-line"><span>茶位费 ¥${TEA_FEE} × ${o.guests} 人</span><b>${fmtY(orderTea(o))}</b></div>
        ${o.discount ? `<div class="bill-line"><span>整单优惠</span><b>- ${fmtY(o.discount)}</b></div>` : ''}
        <div class="bill-line total"><span>应付金额</span><b>${fmtY(orderDue(o))}</b></div>
      </div>
      <p class="muted xs" style="margin:10px 0 0">确认后订单变为「待结账」，服务员将到桌收款，支持微信、支付宝、现金、银行卡。</p>`,
      `<button class="btn" onclick="closeModal()">再想想</button><button class="btn primary" onclick="Client.doAskCheckout('${orderId}')">呼叫服务员结账</button>`);
  },
  doAskCheckout(orderId) {
    const o = orderById(orderId);
    if (!o) return;
    o.status = '待结账';
    o.checkoutAt = nowDateTime();
    closeModal();
    UI.customer.tab = 'orders'; UI.customer.view = 'orders';
    renderCustomer(true);
    toast('已通知服务员前来结账');
  },
  billModal(orderId) {
    const o = orderById(orderId);
    if (!o) return;
    openModal('账单详情', `
      <div class="detail-kv"><span>订单号</span><b>${o.id}</b></div>
      <div class="detail-kv"><span>桌台 / 人数</span><b>${o.tableId} 桌 · ${o.guests} 人</b></div>
      <div class="detail-kv"><span>开台时间</span><b>${o.createdAt}</b></div>
      ${o.paidAt ? `<div class="detail-kv"><span>结账</span><b>${o.payMethod} · ${o.paidAt}</b></div>` : ''}
      <div class="detail-sec-title">菜品明细</div>
      <ul class="mini-items">
        ${o.items.map(i => `<li><div class="mi-n"><b>${esc(i.name)}${i.spec ? '（' + esc(i.spec) + '）' : ''} ${i.status === '已退菜' ? '· 已退菜' : ''}</b><span>${fmtY(i.price)} × ${i.qty}</span></div><span class="mi-a" style="width:auto;${i.status === '已退菜' ? 'text-decoration:line-through;color:var(--text-3)' : ''}">${fmtY(i.price * i.qty)}</span></li>`).join('')}
      </ul>
      <div class="bill-box">
        <div class="bill-line"><span>菜品合计</span><b>${fmtY(orderSubtotal(o))}</b></div>
        <div class="bill-line"><span>茶位费 ¥${TEA_FEE} × ${o.guests}</span><b>${fmtY(orderTea(o))}</b></div>
        ${o.discount ? `<div class="bill-line"><span>整单优惠</span><b>- ${fmtY(o.discount)}</b></div>` : ''}
        <div class="bill-line total"><span>${o.status === '已完成' ? '实付金额' : '应付金额'}</span><b>${fmtY(o.status === '已完成' ? o.paidAmount : orderDue(o))}</b></div>
      </div>`,
      `<button class="btn primary" onclick="closeModal()">关闭</button>`, true);
  },

  /* ---------- 评价 / 再来一单 ---------- */
  rateModal(orderId) {
    const o = orderById(orderId);
    if (!o || o.status !== '已完成') return;
    UI.customer.stars = o.rating || 0;
    openModal('评价本次用餐', `
      <p class="muted" style="margin:0 0 4px;text-align:center">${DB.store.name} · ${o.tableId} 桌</p>
      <div class="star-pick" id="starPick">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" class="${n <= (o.rating || 0) ? 'on' : ''}" onclick="Client.setStars(${n})">★</button>`).join('')}</div>
      <div class="xs muted" id="starLabel" style="text-align:center;margin-bottom:12px">${ratingLabel(o.rating || 0)}</div>
      <label class="field" style="margin-bottom:0"><span>说说菜品和体验</span>
        <textarea id="rateText" placeholder="哪道菜最好吃？上菜速度和服务怎么样？">${esc(o.review || '')}</textarea></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Client.doRate('${orderId}')">提交评价</button>`);
  },
  setStars(n) {
    UI.customer.stars = n;
    $$('#starPick button').forEach(b => b.classList.toggle('on', Number(b.dataset.n) <= n));
    const lab = $('#starLabel'); if (lab) lab.textContent = ratingLabel(n);
  },
  doRate(orderId) {
    const o = orderById(orderId);
    if (!o) return;
    if (!UI.customer.stars) { toast('请先选择评分'); return; }
    o.rating = UI.customer.stars;
    o.review = (($('#rateText') && $('#rateText').value) || '').trim();
    closeModal(); renderCustomer(true); toast('感谢你的评价');
  },
  reorder(orderId) {
    const o = orderById(orderId);
    if (!o) return;
    const active = tableActiveOrder(DB.tableId);
    if (active && active.status === '待结账') { toast('本桌待结账，请先完成结账'); return; }
    activeItems(o).forEach(i => { const key = cartKey(i.dishId, i.spec); UI.customer.cart[key] = (UI.customer.cart[key] || 0) + i.qty; });
    UI.customer.view = 'cart';
    renderCustomer();
    toast('已按上次菜品加入购物车');
  },
  contactStaff() { toast(`已呼叫服务员 · 门店电话 ${DB.store.phone}`); }
};

function ratingLabel(n) { return ['', '很不满意', '不太满意', '一般', '比较满意', '非常满意'][n] || '点击星星评分'; }

/* ---------------- 点餐页 ---------------- */
function dishBtnHtml(d, canOrder) {
  if (d.soldOut) return `<button class="spec-btn" disabled style="background:var(--gray);border-color:var(--gray)">已售罄</button>`;
  const q = dishQty(d.id);
  const dis = canOrder ? '' : 'disabled';
  if (d.specs && d.specs.length) {
    return `<span style="display:flex;align-items:center">${q ? `<span class="qty-badge">已选 ${q}</span>` : ''}<button class="spec-btn ${q ? 'again' : ''}" ${dis} onclick="Client.openSpecModal('${d.id}')">${q ? '再来一份' : '选规格'}</button></span>`;
  }
  const key = cartKey(d.id, '');
  if (q > 0) return `<span class="step-ctl"><button onclick="Client.changeQty('${key}',-1,event)" ${dis}>−</button><span>${q}</span><button class="plus" onclick="Client.changeQty('${key}',1,event)" ${dis}>+</button></span>`;
  return `<button class="spec-btn" ${dis} onclick="Client.addDish('${d.id}',event)">＋ 加入</button>`;
}

function customerMenu() {
  const st = UI.customer;
  const t = tableById(DB.tableId);
  const active = tableActiveOrder(DB.tableId);
  const locked = !!(active && active.status === '待结账');
  const dishes = DB.dishes.filter(d => d.category === st.cat && d.status === '上架');
  const top = `
    <div class="c-top">
      <div class="c-top-row">
        <div><div class="c-top-name">灶上鲜</div><div class="c-top-sub">${esc(DB.store.short)} · 现炒下饭菜</div></div>
        <button class="c-table-pill" onclick="Client.tableModal()">${ICONS.pin}${t.id} 桌 · ${t.seats} 人位 ▾</button>
      </div>
      <div class="c-table-tip">${esc(t.zone)} · 堂食 · 下单后后厨立即接单，先吃后付</div>
    </div>`;

  const strip = active
    ? (locked
        ? `<div class="c-strip" style="background:var(--warn-soft);border-color:color-mix(in srgb,var(--warn) 35%,transparent)">${ICONS.clock}<span><b>本桌已发起结账</b>，如需加菜请联系服务员</span></div>`
        : `<div class="c-strip" onclick="Client.tab('orders')" style="cursor:pointer">${ICONS.receipt}<span><b>本桌已点 ${orderDishCount(active)} 道菜</b> · 合计 ${fmtY(orderSubtotal(active))}，可继续加菜</span><span style="margin-left:auto;color:var(--brand);font-weight:600;white-space:nowrap">查看订单 →</span></div>`)
    : '';

  const body = `
    <div class="c-menu-wrap">
      <div class="c-side">
        ${DB.categories.map(c => `<button class="c-cat ${st.cat === c ? 'on' : ''}" onclick="Client.setCat('${c}')">${c}</button>`).join('')}
      </div>
      <div class="c-main" id="cMain">
        ${strip}
        <div class="dcat-title">${st.cat}<small>${dishes.length} 道 · 招牌 / 人气均已标注</small></div>
        ${dishes.length ? dishes.map(d => `<div class="dish ${d.soldOut ? 'out' : ''}">
          ${art(d)}
          <div class="dish-i">
            <div class="dish-name">${esc(d.name)}</div>
            <div class="dish-tags">
              ${d.tag === '招牌' ? '<span class="tag-mini signature">招牌</span>' : ''}
              ${d.tag === '人气' ? '<span class="tag-mini hot">人气</span>' : ''}
              ${d.specs.some(x => x.includes('辣')) ? '<span class="tag-mini spicy">可选辣度</span>' : ''}
              <span class="tag-mini sold">月销 ${d.sold30}</span>
            </div>
            <div class="dish-desc">${esc(d.desc)}</div>
            <div class="dish-bot">
              <span class="dprice">${d.price}<small>/${d.unit}</small></span>
              ${dishBtnHtml(d, !locked)}
            </div>
          </div>
          ${d.soldOut ? '<span class="out-tag">已售罄</span>' : ''}
        </div>`).join('') : `<div class="empty">${ICONS.empty}该分类暂无菜品</div>`}
        <p class="muted xs" style="text-align:center;margin:12px 0 0">菜品图片仅供参考，以门店实际出品为准</p>
      </div>
    </div>`;

  const n = cartCount();
  const cartBar = n > 0 ? `<div class="cart-bar" onclick="Client.go('cart')">
    <span class="ci">${ICONS.cart}<em>${n}</em></span>
    <span class="ct">${active && active.status === '就餐中' ? '本次加菜' : '已选菜品'} ${n} 件<small>菜品合计</small><b>${fmtY(cartTotal())}</b></span>
    <button class="go" onclick="event.stopPropagation();Client.go('cart')">去${active && active.status === '就餐中' ? '加菜' : '下单'}</button>
  </div>` : '';

  return { menu: true, title: `${DB.store.name}`, topC: top, body, cartBar, tabbar: cTabbar() };
}

/* ---------------- 购物车页 ---------------- */
function customerCart() {
  const entries = cartEntries();
  const active = tableActiveOrder(DB.tableId);
  const t = tableById(DB.tableId);
  let body;
  if (!entries.length) {
    body = `<div class="empty">${ICONS.empty}购物车还是空的<br><button class="btn primary sm mt8" onclick="Client.goMenu()">去点餐</button></div>`;
  } else {
    body = `
      ${entries.map(e => `<div class="citem">
        ${art(e.dish)}
        <div class="ci-main">
          <div class="row between" style="align-items:flex-start">
            <div class="ci-name">${esc(e.dish.name)}</div>
            <span class="step-ctl"><button onclick="Client.changeQty('${esc(e.key)}',-1,event)">−</button><span>${e.qty}</span><button class="plus" onclick="Client.changeQty('${esc(e.key)}',1,event)">+</button></span>
          </div>
          <div class="ci-spec">${e.spec ? '规格：' + esc(e.spec) + ' · ' : ''}${fmtY(e.dish.price)} / ${e.dish.unit}</div>
          <div class="ci-bot"><span class="ci-price">${fmtY(e.dish.price * e.qty)}</span><span class="xs muted">${e.dish.kitchen ? '后厨现做' : '下单即出餐'}</span></div>
        </div>
      </div>`).join('')}
      ${active ? `<div class="sum-card" style="padding:10px 13px"><div class="xs muted" style="line-height:1.7">本桌已开台（${active.tableId} 桌 · ${active.guests} 人），本次提交将作为<strong>加菜</strong>进入后厨，用餐人数不变。</div></div>`
        : `<div class="sum-card">
          <h4>${ICONS.users}用餐人数</h4>
          <div class="guest-row">
            <div><b>${UI.customer.guests} 人用餐</b><span>茶位费 ¥${TEA_FEE}/位，共 ${fmtY(TEA_FEE * UI.customer.guests)}</span></div>
            <span class="step-ctl"><button onclick="Client.setGuests(-1)" ${UI.customer.guests <= 1 ? 'disabled' : ''}>−</button><span>${UI.customer.guests}</span><button class="plus" onclick="Client.setGuests(1)" ${UI.customer.guests >= 10 ? 'disabled' : ''}>+</button></span>
          </div>
        </div>`}
      <div class="sum-card">
        <h4>${ICONS.doc}订单备注</h4>
        <textarea placeholder="如：少辣、不要香菜、先上凉菜等" oninput="Client.setRemark(this.value)">${esc(UI.customer.remark)}</textarea>
      </div>
      <div class="sum-card" style="padding:10px 13px">
        <div class="bill-line"><span>菜品合计（${cartCount()} 件）</span><b>${fmtY(cartTotal())}</b></div>
        ${active ? '' : `<div class="bill-line"><span>茶位费 ¥${TEA_FEE} × ${UI.customer.guests} 人</span><b>${fmtY(TEA_FEE * UI.customer.guests)}</b></div>`}
        <p class="muted xs" style="margin:4px 0 0">${active ? '加菜金额将计入本桌最终账单，与已点菜品一并结账。' : '下单后菜品进入后厨，结账时一并收取茶位费。'}</p>
      </div>`;
  }
  const bottom = entries.length ? `<div class="bottom-bar">
    <div class="bb-tot"><small>${active ? '本次加菜合计' : '菜品 + 茶位费（' + UI.customer.guests + ' 人）'}</small><b>${cartTotal() + (active ? 0 : TEA_FEE * UI.customer.guests)}</b></div>
    <button class="btn primary" onclick="Client.submitOrder()">${active ? '确认加菜' : '提交下单'}</button>
  </div>` : '';
  return { top: cHeader(active ? '确认加菜' : '确认菜品', `${DB.tableId} 桌 · ${esc(DB.store.short)}`, 'Client.goMenu()'), body, bottom };
}

/* ---------------- 订单页 ---------------- */
function activeOrderHtml(o) {
  const rows = o.items.map(i => `<div class="oitem ${i.status === '已退菜' ? 'returned' : ''}">
    ${itemBadge(i)}
    <div class="oi-m"><div class="oi-n">${esc(i.name)}${i.spec ? '（' + esc(i.spec) + '）' : ''} × ${i.qty}</div><div class="oi-s">${i.kitchen ? '后厨现做' : '直接出餐'} · 第 ${i.round} 轮</div></div>
    <span class="oi-p">${fmtY(i.price * i.qty)}</span>
    ${o.status === '就餐中' && i.status === '待接单' ? `<button class="ret" onclick="Client.returnModal('${o.id}','${i.lineId}')">退菜</button>` : ''}
  </div>`).join('');
  const payPending = o.status !== '已完成';
  const amt = o.status === '已完成' ? o.paidAmount : orderDue(o);
  let acts = '';
  if (o.status === '就餐中') {
    acts = `<button class="btn" onclick="Client.goMenu()">继续点餐</button>
      <button class="btn" onclick="Client.urge('${o.id}')">催菜${o.urgeCount ? `（${o.urgeCount}）` : ''}</button>
      <button class="btn primary" onclick="Client.askCheckout('${o.id}')">去结账</button>`;
  } else if (o.status === '待结账') {
    acts = `<button class="btn" disabled>等待服务员收款</button>`;
  } else if (o.status === '已完成') {
    acts = `${o.rating ? '' : `<button class="btn primary" onclick="Client.rateModal('${o.id}')">评价</button>`}<button class="btn" onclick="Client.reorder('${o.id}')">再来一单</button>`;
  }
  return `<div class="ocard active">
    <div class="oh"><span class="oid">${o.id}</span>${badge(o.status)}</div>
    <div class="otable"><b>${o.tableId} 桌</b><span>${o.guests} 人</span><span>开台 ${o.createdAt.slice(11)}</span><span>共 ${orderDishCount(o)} 道 / ${orderQty(o)} 件</span></div>
    <div class="oitems">${rows}</div>
    <div class="bill-box">
      <div class="bill-line"><span>菜品合计</span><b>${fmtY(orderSubtotal(o))}</b></div>
      <div class="bill-line"><span>茶位费 ¥${TEA_FEE} × ${o.guests} 人</span><b>${fmtY(orderTea(o))}</b></div>
      ${o.discount ? `<div class="bill-line"><span>整单优惠</span><b>- ${fmtY(o.discount)}</b></div>` : ''}
      <div class="bill-line total"><span>${payPending ? '应付金额' : '实付金额'}</span><b>${fmtY(amt)}</b></div>
    </div>
    ${o.status === '待结账' ? `<div class="wait-note">已通知服务员前来结账，请稍候（也可到前台报桌号付款）。</div>` : ''}
    ${o.status === '已完成' ? `<div class="xs muted" style="margin-top:8px">${o.payMethod} · ${o.paidAt} 已结账${o.discount ? ' · 已优惠 ' + fmtY(o.discount) : ''}</div>` : ''}
    ${o.rating ? `<div class="review-box"><div class="row between"><span>我的评价</span>${starsHtml(o.rating)}</div>${o.review ? `<div style="margin-top:4px">${esc(o.review)}</div>` : ''}</div>` : ''}
    <div class="oacts">${acts}</div>
  </div>`;
}
function starsHtml(n) { let h = '<span class="stars">'; for (let i = 1; i <= 5; i++) h += i <= n ? '★' : '<span class="off">★</span>'; return h + '</span>'; }

function customerOrders() {
  const active = tableActiveOrder(DB.tableId);
  const history = DB.orders.filter(o => o.tableId === DB.tableId && (!active || o.id !== active.id) && o.status !== '就餐中' && o.status !== '待结账')
    .slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  const body = `
    ${active ? activeOrderHtml(active) : `<div class="empty" style="padding:22px 0">${ICONS.empty}${DB.tableId} 桌暂无进行中的订单<br><button class="btn primary sm mt8" onclick="Client.goMenu()">去点餐</button></div>`}
    ${history.length ? `<div class="history-title">${DB.tableId} 桌历史订单</div>` + history.map(o => {
      const first = o.items.find(i => i.status !== '已退菜') || o.items[0];
      return `<div class="ocard" style="cursor:pointer" onclick="Client.billModal('${o.id}')">
        <div class="oh"><span class="oid">${o.id}</span>${badge(o.status)}</div>
        <div class="otable"><b>${o.tableId} 桌</b><span>${o.guests} 人</span><span>${o.createdAt}</span></div>
        <div class="xs muted" style="margin-top:7px;line-height:1.6">${first ? esc(first.name) + ` 等 ${orderDishCount(o)} 道菜` : '无菜品'}${o.status === '已完成' ? ` · 实付 ${fmtY(o.paidAmount)}` : ''}${o.status === '已取消' ? ' · ' + esc(o.cancelReason || '已取消') : ''}</div>
        ${o.rating ? `<div class="review-box"><div class="row between"><span>已评价</span>${starsHtml(o.rating)}</div></div>` : ''}
        <div class="oacts">
          ${o.status === '已完成' && !o.rating ? `<button class="btn primary" onclick="event.stopPropagation();Client.rateModal('${o.id}')">评价</button>` : ''}
          ${o.status === '已完成' ? `<button class="btn" onclick="event.stopPropagation();Client.reorder('${o.id}')">再来一单</button>` : ''}
        </div>
      </div>`;
    }).join('') : ''}`;
  return { top: cHeader('我的订单', `${DB.tableId} 桌 · ${esc(DB.store.short)}`), body };
}

/* ---------------- 我的 ---------------- */
function customerMe() {
  const t = tableById(DB.tableId);
  const active = tableActiveOrder(DB.tableId);
  const body = `
    <div class="store-card">
      <div class="sc-name">${esc(DB.store.name)}</div>
      <div class="sc-sub">${esc(DB.store.address)}<br>营业时间 ${DB.store.hours}</div>
      <div class="sc-row">
        <button class="sc-btn" onclick="Client.tableModal()">切换桌台（当前 ${t.id}）</button>
        <button class="sc-btn" onclick="Client.contactStaff()">呼叫服务员</button>
      </div>
    </div>
    <div class="sum-card">
      <h4>${ICONS.pin}当前桌台</h4>
      <div class="kv"><span>桌台</span><span>${t.id} 桌（${esc(t.zone)} · ${t.seats} 人位）</span></div>
      <div class="kv"><span>状态</span><span>${active ? (active.status === '待结账' ? '待结账' : '就餐中 · 已点 ' + orderDishCount(active) + ' 道菜') : '空闲，可扫码点餐'}</span></div>
      <div class="kv"><span>WiFi</span><span>${esc(DB.store.wifi)}</span></div>
      <div class="kv"><span>门店电话</span><span>${DB.store.phone}</span></div>
    </div>
    <div class="menu-list">
      <div class="menu-row" onclick="Client.tab('orders')">${ICONS.receipt}本桌订单<span class="extra">${active ? '进行中 1 单' : '暂无进行中'}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.tableModal()">${ICONS.grid}切换桌台<span class="extra">共 ${DB.tables.length} 桌</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.contactStaff()">${ICONS.bell}呼叫服务员<span class="arrow">›</span></div>
    </div>
    <div class="sum-card">
      <h4>${ICONS.doc}就餐须知</h4>
      <ul class="tip-list">
        <li>${ICONS.check}<span>下单后后厨立即接单制作，热菜约 10–20 分钟出餐，饮品下单即出餐。</span></li>
        <li>${ICONS.check}<span>未开始制作的菜品可在订单页自助退菜，已出餐菜品如需退菜请联系服务员。</span></li>
        <li>${ICONS.check}<span>用餐中可随时继续点餐，加菜作为新一轮进入后厨。</span></li>
        <li>${ICONS.check}<span>本店先吃后付，结账支持微信、支付宝、现金与银行卡，茶位费 ¥${TEA_FEE}/位。</span></li>
      </ul>
    </div>
    <p class="foot-note">灶上鲜 · 扫码点餐与后厨系统 · v1.0.0</p>`;
  return { top: cHeader('我的', '桌台 · 门店 · 就餐须知'), body };
}

/* ---------------- 渲染入口 ---------------- */
function renderCustomer(keepScroll) {
  const st = UI.customer;
  const oldMain = $('#cMain'); const oldBody = $('#cBody');
  const oldScroll = keepScroll ? ((oldMain && oldMain.scrollTop) || (oldBody && oldBody.scrollTop) || 0) : 0;
  const views = { menu: customerMenu, cart: customerCart, orders: customerOrders, me: customerMe };
  const p = (views[st.view] || customerMenu)();
  let screen;
  if (p.menu) {
    screen = `<div class="phone"><div class="phone-screen dark-top">
      <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
      ${p.topC}
      ${p.body}
      ${p.cartBar || ''}
      ${p.tabbar || ''}
    </div></div>`;
  } else {
    const tabbar = ['orders', 'me'].includes(st.view) ? cTabbar() : '';
    screen = `<div class="phone"><div class="phone-screen">
      <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
      ${p.top || ''}
      <div class="m-body" id="cBody">${p.body || ''}</div>
      ${p.bottom || ''}
      ${tabbar}
    </div></div>`;
  }
  $('#page-customer').innerHTML = `<div class="device-wrap"><div>
    ${screen}
    <div class="device-hint">顾客点餐 H5 · 点击页面元素体验完整流程</div>
  </div></div>`;
  if (keepScroll) {
    const nm = $('#cMain'); const nb = $('#cBody');
    if (p.menu && nm) nm.scrollTop = oldScroll;
    if (!p.menu && nb) nb.scrollTop = oldScroll;
  }
}
