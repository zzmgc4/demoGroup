/* ============================================================
   客户端订货 H5
   ============================================================ */

function cQty(id) { return UI.customer.cart[id] || 0; }
function cCount() { return Object.values(UI.customer.cart).reduce((s, n) => s + n, 0); }
function cTotal(cust) { return Object.entries(UI.customer.cart).reduce((s, [id, n]) => { const p = prodById(id); return s + (p ? priceFor(p, cust) * n : 0); }, 0); }
function cUnread() { return DB.messages.filter(m => !m.read).length; }

function priceHtml(p, cust) {
  const now = priceFor(p, cust);
  return `<div class="price"><span class="now">${now}</span>
    ${cust.level !== '普通' ? `<span class="lv">${cust.level}价</span>` : ''}</div>`;
}

function stepperHtml(id, qty, opts = {}) {
  const big = opts.big ? ' big' : '';
  if (!qty && !opts.always) {
    return `<button class="btn-mini" onclick="Client.inc('${id}',1,event)" title="加入购物车">${ICONS.plus}</button>`;
  }
  const p = prodById(id);
  const maxed = p && qty >= p.stock;
  return `<span class="step-ctl${big}">
    <button onclick="Client.inc('${id}',-1,event)" ${qty <= 0 ? 'disabled' : ''}>−</button>
    <span>${qty}</span>
    <button onclick="Client.inc('${id}',1,event)" ${maxed ? 'disabled' : ''}>+</button>
  </span>`;
}

function productRow(p, cust, qty) {
  const s = stockInfo(p);
  return `<div class="prow" onclick="Client.openProduct('${p.id}')">
    ${art(p)}
    <div class="pi">
      <div class="pname">${esc(p.name)}</div>
      <div class="pspec">${esc(p.spec)} · ${s.text === '库存预警' ? `<span class="stock-warn">仅剩 ${p.stock} ${p.unit}</span>` : `库存 ${p.stock} ${p.unit}`}</div>
      <div class="pbot">
        ${priceHtml(p, cust)}
        ${stepperHtml(p.id, qty)}
      </div>
    </div>
  </div>`;
}

const Client = {
  tab(t) {
    UI.customer.tab = t;
    UI.customer.view = t;
    renderCustomer();
  },
  go(view) {
    const cur = UI.customer.view;
    if (['home', 'category', 'orders', 'me', 'bills', 'messages'].includes(cur) && cur !== view) UI.customer.prevView = cur;
    UI.customer.view = view;
    if (['home', 'category', 'orders', 'me'].includes(view)) UI.customer.tab = view;
    renderCustomer();
  },
  back() {
    const pv = UI.customer.prevView || 'home';
    UI.customer.view = ['cart', 'checkout', 'detail', 'messages', 'bills', 'orderDetail'].includes(pv) ? 'home' : pv;
    if (['home', 'category', 'orders', 'me'].includes(UI.customer.view)) UI.customer.tab = UI.customer.view;
    renderCustomer();
  },
  inc(id, delta, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const p = prodById(id);
    if (!p) return;
    const cur = cQty(id);
    const next = cur + delta;
    if (next > p.stock) { toast(`库存仅剩 ${p.stock} ${p.unit}`); return; }
    if (next <= 0) delete UI.customer.cart[id]; else UI.customer.cart[id] = next;
    renderCustomer(true);
  },
  setQty(id, n) {
    const p = prodById(id);
    if (!p) return;
    if (n <= 0) delete UI.customer.cart[id];
    else UI.customer.cart[id] = Math.min(n, p.stock);
    renderCustomer(true);
  },
  removeItem(id) {
    delete UI.customer.cart[id];
    renderCustomer();
  },
  setKw(v) {
    UI.customer.kw = v;
    const box = $('#catList');
    if (box) box.innerHTML = categoryListHtml(currentCustomer());
  },
  setCat(cat) {
    UI.customer.cat = cat;
    UI.customer.kw = '';
    renderCustomer();
  },
  openProduct(id) {
    const p = prodById(id);
    if (!p) return;
    UI.customer.detailId = id;
    UI.customer.detailQty = Math.max(1, Math.min(p.stock || 1, cQty(id) || p.moq || 1));
    Client.go('detail');
  },
  detailInc(delta) {
    const p = prodById(UI.customer.detailId);
    if (!p) return;
    const next = (UI.customer.detailQty || 1) + delta;
    if (next < 1) return;
    if (next > p.stock) { toast(`库存仅剩 ${p.stock} ${p.unit}`); return; }
    UI.customer.detailQty = next;
    renderCustomer(true);
  },
  addDetailToCart() {
    const p = prodById(UI.customer.detailId);
    if (!p) return;
    const cur = cQty(p.id);
    const add = UI.customer.detailQty || 1;
    if (cur + add > p.stock) { toast(`库存仅剩 ${p.stock} ${p.unit}，购物车已有 ${cur} ${p.unit}`); return; }
    UI.customer.cart[p.id] = cur + add;
    UI.customer.prevView = 'home';
    toast(`已加入购物车 ×${add}`);
    UI.customer.view = 'cart';
    renderCustomer();
  },
  setDelivery(v) { UI.customer.deliveryDate = v; },
  setPayment(v) { UI.customer.payment = v; renderCustomer(true); },
  setRemark(v) { UI.customer.remark = v; },
  submitOrder() {
    const cust = currentCustomer();
    const entries = Object.entries(UI.customer.cart).filter(([id, n]) => prodById(id) && n > 0);
    if (!entries.length) { toast('购物车是空的'); return; }
    const items = entries.map(([id, qty]) => { const p = prodById(id); return { productId: id, qty, price: priceFor(p, cust) }; });
    const id = nextDailyId('D', DB.orders, 'id', 3);
    DB.orders.unshift({
      id, customerId: cust.id, status: '待审核', createdAt: nowDateTime(),
      deliveryDate: UI.customer.deliveryDate, payment: UI.customer.payment, remark: UI.customer.remark.trim(),
      address: cust.address, logistics: null, items
    });
    DB.messages.unshift({ id: 'm' + Date.now(), type: '订单', text: `订单 ${id} 已提交，等待平台审核`, time: nowShort(), read: false });
    UI.customer.cart = {};
    UI.customer.remark = '';
    UI.customer.orderId = id;
    UI.customer.prevView = 'orders';
    UI.customer.view = 'orderDetail';
    renderCustomer();
    toast('订单已提交，等待商家审核');
  },
  cancelOrder(id, ev) {
    if (ev) ev.stopPropagation();
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待审核') return;
    openModal('取消订单', `<p style="margin:0 0 6px">确定取消订单 <b>${o.id}</b> 吗？</p><p class="muted xs" style="margin:0">取消后可重新下单。</p>`,
      `<button class="btn" onclick="closeModal()">再想想</button><button class="btn primary" onclick="Client.doCancel('${id}')">确认取消</button>`);
  },
  doCancel(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    o.status = '已取消';
    closeModal();
    renderCustomer(true);
    toast('订单已取消');
  },
  receiveOrder(id, ev) {
    if (ev) ev.stopPropagation();
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '配送中') return;
    openModal('确认收货', `<p style="margin:0 0 6px">确认已收到订单 <b>${o.id}</b> 的全部商品？</p><p class="muted xs" style="margin:0">确认后订单完成，月结订单将按账期进入对账单。</p>`,
      `<button class="btn" onclick="closeModal()">再看看</button><button class="btn primary" onclick="Client.doReceive('${id}')">确认收货</button>`);
  },
  doReceive(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    o.status = '已完成';
    DB.messages.unshift({ id: 'm' + Date.now(), type: '订单', text: `订单 ${id} 已确认收货，感谢订购`, time: nowShort(), read: false });
    closeModal();
    renderCustomer(true);
    toast('已确认收货，订单完成');
  },
  buyAgain(id, ev) {
    if (ev) ev.stopPropagation();
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    o.items.forEach(it => {
      const p = prodById(it.productId);
      if (!p) return;
      UI.customer.cart[it.productId] = Math.min(p.stock, (UI.customer.cart[it.productId] || 0) + it.qty);
    });
    UI.customer.prevView = 'orders';
    UI.customer.view = 'cart';
    renderCustomer();
  },
  openBill(id) {
    const b = DB.bills.find(x => x.id === id);
    if (!b) return;
    const orders = billOrders(b);
    const rows = orders.map(o => `<li>
      ${art(prodById(o.items[0].productId))}
      <div class="mi-n"><b>${o.id}</b><span>${o.createdAt.slice(0, 10)} · ${o.items.length} 种商品 · ${o.status}</span></div>
      <span class="mi-a">${fmtY(orderAmount(o))}</span></li>`).join('');
    openModal('对账明细', `
      <div class="detail-kv"><span>对账单号</span><b>${b.id}</b></div>
      <div class="detail-kv"><span>账期</span><b>${b.period}</b></div>
      <div class="detail-kv"><span>到期日</span><b>${b.dueDate}</b></div>
      <div class="detail-kv"><span>开票状态</span><b>${b.invoiced}</b></div>
      <div class="detail-sec-title">关联订单（${orders.length}）</div>
      <ul class="mini-items">${rows}</ul>`,
      `<button class="btn primary" onclick="closeModal()">关闭</button>`);
  },
  readMsg(id) {
    const m = DB.messages.find(x => x.id === id);
    if (m) { m.read = true; renderCustomer(true); }
  },
  readAll() {
    DB.messages.forEach(m => m.read = true);
    renderCustomer(true);
    toast('已全部标为已读');
  },
  addrInfo() {
    const c = currentCustomer();
    openModal('收货地址', `
      <div class="detail-kv"><span>收货单位</span><b>${esc(c.name)}</b></div>
      <div class="detail-kv"><span>收货地址</span><b>${esc(c.address)}</b></div>
      <div class="detail-kv"><span>联系人</span><b>${esc(c.contactRole)}</b></div>
      <div class="detail-kv"><span>联系电话</span><b>${esc(c.phone)}</b></div>
      <div class="detail-kv"><span>配送范围</span><b>城区当日达 / 次日达</b></div>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  invoiceInfo() {
    const c = currentCustomer();
    openModal('开票信息', `
      <div class="detail-kv"><span>开票抬头</span><b>${esc(c.name)}</b></div>
      <div class="detail-kv"><span>纳税人类别</span><b>小规模纳税人</b></div>
      <div class="detail-kv"><span>开票内容</span><b>货物销售（预包装食品 / 日用百货）</b></div>
      <div class="detail-kv"><span>交付方式</span><b>电子发票，结算后 3 个工作日内开具</b></div>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  }
};

/* ---------------- 框架 ---------------- */
function phoneTopHome(cust) {
  const unread = cUnread();
  return `<div class="m-top">
    <div class="m-home-top">
      <div class="m-logo">货</div>
      <div><b>货满仓</b><small>${esc(cust.name)} · ${cust.level}客户</small></div>
      <button class="m-bell" onclick="Client.go('messages')" title="消息通知">${ICONS.bell}${unread ? `<span class="cnt">${unread}</span>` : ''}</button>
    </div>
  </div>`;
}
function mHeader(title, sub, backJs, tag) {
  return `<div class="m-top"><div class="m-header">
    ${backJs ? `<button class="back" onclick="${backJs}">${ICONS.back}</button>` : ''}
    <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    ${tag ? `<span class="m-tag">${tag}</span>` : ''}
  </div></div>`;
}
function cTabbar() {
  const cust = currentCustomer();
  const pending = custOrders(cust.id).filter(o => ['待审核', '待发货', '配送中'].includes(o.status)).length;
  const items = [['home', '首页', ICONS.home], ['category', '分类', ICONS.grid], ['orders', '订单', ICONS.list], ['me', '我的', ICONS.user]];
  return `<div class="tabbar">${items.map(([k, label, icon]) => `
    <button class="tab ${UI.customer.tab === k ? 'on' : ''}" onclick="Client.tab('${k}')">
      ${icon}<span>${label}</span>${k === 'orders' && pending ? `<i class="dot">${pending}</i>` : ''}
    </button>`).join('')}</div>`;
}
function cCartBar(cust) {
  const n = cCount();
  if (!n) return '';
  return `<div class="cart-bar" onclick="Client.go('cart')">
    <span class="ci">${ICONS.cart}<em>${n}</em></span>
    <span class="ct">已选 ${n} 件<small>合计</small><b>${fmtY(cTotal(cust))}</b></span>
    <button class="go" onclick="event.stopPropagation();Client.go('checkout')">去结算</button>
  </div>`;
}

function statusSteps(status) {
  const steps = ['提交订单', '审核通过', '已发货', '已收货'];
  let done = 0, now = -1;
  if (status === '待审核') { done = 1; now = 1; }
  else if (status === '待发货') { done = 2; now = 2; }
  else if (status === '配送中') { done = 3; now = 3; }
  else if (status === '已完成') { done = 4; now = -1; }
  return `<div class="steps">${steps.map((s, i) => {
    const cls = i < done ? (i === now ? 'done now' : 'done') : '';
    return `<div class="ob-step ${cls}"><i>${i < done && i !== now ? '✓' : i + 1}</i>${s}</div>`;
  }).join('')}</div>`;
}

/* ---------------- 各页面 ---------------- */
function clientHome(cust) {
  const orders = custOrders(cust.id);
  const cnt = st => orders.filter(o => o.status === st).length;
  const unpaid = custUnpaid(cust.id);
  const hot = DB.products.filter(p => p.status === '在售').slice().sort((a, b) => b.sales30 - a.sales30).slice(0, 4);
  return `<div class="m-body">
    <div class="m-search" onclick="Client.tab('category')">${ICONS.search}<span>搜索商品名称、规格</span></div>

    <div class="promo">
      <span class="p-tag">12 月订货节</span>
      <h3>满 ¥3,000 返 ¥100 运费券</h3>
      <p>活动截至 12-31，多订多返，上不封顶</p>
      <button class="p-btn" onclick="Client.tab('category')">去订货 →</button>
    </div>

    <div class="stat-row">
      <div class="stat-tile" onclick="Client.openOrders('待审核')">${cnt('待审核') ? `<span class="dot"></span>` : ''}<b>${cnt('待审核')}</b><span>待审核</span></div>
      <div class="stat-tile" onclick="Client.openOrders('待发货')"><b>${cnt('待发货')}</b><span>待发货</span></div>
      <div class="stat-tile" onclick="Client.openOrders('配送中')"><b>${cnt('配送中')}</b><span>配送中</span></div>
      <div class="stat-tile" onclick="Client.go('bills')"><b class="money-sm">${unpaid ? fmtY(unpaid) : '¥0'}</b><span>待回款</span></div>
    </div>

    <div class="sec-hd"><h3>商品分类</h3><button class="link" onclick="Client.tab('category')">全部商品 →</button></div>
    <div class="cat-grid">
      ${DB.categories.map(c => {
        const sample = DB.products.find(p => p.category === c);
        return `<div class="cat-item" onclick="Client.gotoCat('${c}')"><span class="art c-${c}">${ART[c]}</span><span>${c}</span></div>`;
      }).join('')}
    </div>

    <div class="sec-hd"><h3>本月热销</h3><span class="muted xs">按 30 天销量</span></div>
    ${hot.map(p => productRow(p, cust, cQty(p.id))).join('')}
  </div>`;
}
Client.openOrders = function (status) {
  UI.customer.orderFilter = status || '全部';
  UI.customer.prevView = 'home';
  UI.customer.view = 'orders';
  UI.customer.tab = 'orders';
  renderCustomer();
};
Client.gotoCat = function (cat) {
  UI.customer.cat = cat || '全部';
  UI.customer.kw = '';
  UI.customer.tab = 'category';
  UI.customer.view = 'category';
  renderCustomer();
};

function categoryListHtml(cust) {
  const kw = UI.customer.kw.trim().toLowerCase();
  const list = DB.products.filter(p => p.status === '在售' && (UI.customer.cat === '全部' || p.category === UI.customer.cat) && (!kw || p.name.toLowerCase().includes(kw) || p.spec.toLowerCase().includes(kw)));
  if (!list.length) return `<div class="empty">${ICONS.empty}没有找到相关商品<br>换个关键词试试</div>`;
  return `<div class="list-count">共 ${list.length} 件商品</div>` + list.map(p => productRow(p, cust, cQty(p.id))).join('');
}

function clientCategory(cust) {
  const cats = ['全部', ...DB.categories];
  return `<div class="m-body" style="padding-bottom:76px">
    <div class="cat-wrap">
      <div class="cat-side">
        ${cats.map(c => `<button class="cat-tab ${UI.customer.cat === c ? 'on' : ''}" onclick="Client.setCat('${c}')">${c}</button>`).join('')}
      </div>
      <div class="cat-main">
        <div class="m-search">${ICONS.search}<input id="catKw" value="${esc(UI.customer.kw)}" placeholder="搜索商品名称、规格" oninput="Client.setKw(this.value)"></div>
        <div id="catList">${categoryListHtml(cust)}</div>
      </div>
    </div>
  </div>`;
}

function clientDetail(cust) {
  const p = prodById(UI.customer.detailId);
  if (!p) return `<div class="m-body"><div class="empty">${ICONS.empty}商品不存在</div></div>`;
  const qty = UI.customer.detailQty || 1;
  const price = priceFor(p, cust);
  const s = stockInfo(p);
  return `<div class="m-body" style="padding-bottom:10px">
    <div class="detail-hero">${art(p)}<span class="badge ${p.status === '在售' ? 'b-brand' : 'b-gray'}">${p.status}</span></div>
    <div class="detail-card">
      <h3>${esc(p.name)}</h3>
      <div class="spec">${esc(p.spec)} · 单位：${p.unit} · 编码 ${p.sku}</div>
      <div class="detail-price">
        <div>
          <span class="now">${price}</span>
          ${cust.level !== '普通' ? `<span class="lv">${cust.level}价</span> <span class="old">¥${p.prices['普通']}</span>` : ''}
          <div class="xs muted" style="margin-top:4px">${cust.name} 当前为 ${cust.level}客户，下单自动按 ${cust.level}价结算</div>
        </div>
        <span class="badge ${s.cls}">${s.text}</span>
      </div>
      <div class="detail-meta">
        <div><b>${p.stock} ${p.unit}</b><span>可订库存</span></div>
        <div><b>${p.moq} ${p.unit}</b><span>建议起订</span></div>
        <div><b>${p.sales30}</b><span>30 天销量</span></div>
      </div>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 6px"><h3>商品说明</h3></div>
      <p class="detail-desc">${esc(p.desc)}</p>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 4px"><h3>规格与价格</h3></div>
      <div class="kv"><span>商品品类</span><span>${p.category}</span></div>
      <div class="kv"><span>包装规格</span><span>${esc(p.spec)}</span></div>
      <div class="kv"><span>普通客户价</span><span>${fmtY(p.prices['普通'])} / ${p.unit}</span></div>
      <div class="kv"><span>银卡客户价</span><span>${fmtY(p.prices['银卡'])} / ${p.unit}</span></div>
      <div class="kv"><span>金卡客户价</span><span>${fmtY(p.prices['金卡'])} / ${p.unit}</span></div>
      <div class="kv"><span>配送方式</span><span>货满仓配送 · 城区次日达</span></div>
    </div>
  </div>
  <div class="bottom-bar">
    <div class="step-ctl big">
      <button onclick="Client.detailInc(-1)" ${qty <= 1 ? 'disabled' : ''}>−</button><span>${qty}</span><button onclick="Client.detailInc(1)" ${qty >= p.stock ? 'disabled' : ''}>+</button>
    </div>
    <div class="bb-tot" style="text-align:right"><small>合计 ${fmtY(price)} × ${qty}</small><b>${fmtY(price * qty)}</b></div>
    <button class="btn primary" onclick="Client.addDetailToCart()" ${p.status !== '在售' ? 'disabled' : ''}>加入购物车</button>
  </div>`;
}

function clientCart(cust) {
  const entries = Object.entries(UI.customer.cart).filter(([id, n]) => prodById(id) && n > 0);
  const body = !entries.length
    ? `<div class="empty">${ICONS.empty}购物车还是空的<br><button class="btn primary sm mt8" onclick="Client.tab('category')">去逛逛</button></div>`
    : `<div class="secondary-tip">共 ${entries.length} 种商品，${cCount()} 件</div>` + entries.map(([id, qty]) => {
        const p = prodById(id); const price = priceFor(p, cust);
        return `<div class="citem">
          ${art(p)}
          <div class="ci-main">
            <div class="row between" style="align-items:flex-start"><div class="ci-name">${esc(p.name)}</div><button class="ci-del" onclick="Client.removeItem('${id}')">删除</button></div>
            <div class="ci-spec">${esc(p.spec)} · ${cust.level}价 ${fmtY(price)}/${p.unit}</div>
            <div class="ci-bot"><span class="money-sm">${fmtY(price * qty)}</span>${stepperHtml(id, qty)}</div>
          </div>
        </div>`;
      }).join('');
  return `<div class="m-body">${body}</div>
    ${entries.length ? `<div class="bottom-bar">
      <div class="bb-tot"><small>共 ${cCount()} 件，不含运费</small><b>${fmtY(cTotal(cust))}</b></div>
      <button class="btn primary" onclick="Client.go('checkout')">去结算</button>
    </div>` : ''}`;
}

function clientCheckout(cust) {
  const entries = Object.entries(UI.customer.cart).filter(([id, n]) => prodById(id) && n > 0);
  if (!entries.length) return `<div class="m-body"><div class="empty">${ICONS.empty}购物车是空的<br><button class="btn primary sm mt8" onclick="Client.tab('category')">去逛逛</button></div></div>`;
  const unpaid = custUnpaid(cust.id);
  const avail = Math.max(0, cust.creditLimit - unpaid);
  const dates = [['2026-12-26', '12-26（明天）'], ['2026-12-27', '12-27（后天）'], ['2026-12-28', '12-28（周一）']];
  return `<div class="m-body">
    <div class="sum-card">
      <h4>${ICONS.store}收货信息</h4>
      <div class="addr-line">${esc(cust.name)} · ${esc(cust.address)}</div>
      <div class="addr-sub">${esc(cust.contactRole)}　${esc(cust.phone)}　<a class="link" href="javascript:;" onclick="Client.addrInfo()">查看</a></div>
    </div>

    <div class="sum-card">
      <h4>${ICONS.truck}配送与结算</h4>
      <label class="field" style="margin-bottom:9px"><span>配送日期</span>
        <select onchange="Client.setDelivery(this.value)">${dates.map(([v, l]) => `<option value="${v}" ${UI.customer.deliveryDate === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      </label>
      <div class="pay-opt ${UI.customer.payment === '月结 30 天' ? 'on' : ''}" onclick="Client.setPayment('月结 30 天')">
        <input type="radio" name="cpay" ${UI.customer.payment === '月结 30 天' ? 'checked' : ''}>
        <div><b>月结 30 天</b><small>可用信用额度 ${fmtY(avail)}，发货后生成对账单，到期日 2027-01-25</small></div>
      </div>
      <div class="pay-opt ${UI.customer.payment === '现结' ? 'on' : ''}" onclick="Client.setPayment('现结')">
        <input type="radio" name="cpay" ${UI.customer.payment === '现结' ? 'checked' : ''}>
        <div><b>现结</b><small>发货时一次性结清，无需进入月结对账单</small></div>
      </div>
    </div>

    <div class="sum-card">
      <h4>${ICONS.list}商品清单（${cCount()} 件）</h4>
      <div class="checkout-lines">
        ${entries.map(([id, qty]) => { const p = prodById(id); const price = priceFor(p, cust); return `<div class="cl"><span>${esc(p.name)} <span class="muted">×${qty}${p.unit}</span></span><b>${fmtY(price * qty)}</b></div>`; }).join('')}
      </div>
      <div class="checkout-total"><span class="xs muted">商品合计（不含运费）</span><b>${fmtY(cTotal(cust))}</b></div>
    </div>

    <div class="sum-card">
      <label class="field" style="margin:0"><span>订单备注</span>
        <textarea placeholder="如：请上午送达，到货前电话联系" oninput="Client.setRemark(this.value)">${esc(UI.customer.remark)}</textarea>
      </label>
    </div>
  </div>
  <div class="bottom-bar">
    <div class="bb-tot"><small>应付合计</small><b>${fmtY(cTotal(cust))}</b></div>
    <button class="btn primary" onclick="Client.submitOrder()">提交订单</button>
  </div>`;
}

function orderCard(o) {
  const first = prodById(o.items[0].productId);
  let act = `<button class="btn sm" onclick="event.stopPropagation();Client.openOrder('${o.id}')">查看</button>`;
  if (o.status === '待审核') act = `<button class="btn sm" onclick="Client.cancelOrder('${o.id}',event)">取消订单</button>` + act;
  if (o.status === '配送中') act = `<button class="btn primary sm" onclick="Client.receiveOrder('${o.id}',event)">确认收货</button>` + act;
  if (o.status === '已完成') act = `<button class="btn sm" onclick="Client.buyAgain('${o.id}',event)">再来一单</button>` + act;
  return `<div class="ocard" onclick="Client.openOrder('${o.id}')">
    <div class="oh"><span class="oid">${o.id}</span>${badge(o.status)}</div>
    <div class="othumb">
      ${first ? art(first) : ''}
      <div class="oinfo"><div class="oname">${first ? esc(first.name) : '订单商品'}${o.items.length > 1 ? ` 等 ${o.items.length} 种` : ''}</div>
        <div class="osub">${o.createdAt} · ${o.items.length} 种 / ${orderQty(o)} 件 · ${o.payment}</div></div>
    </div>
    <div class="of"><span class="oamt"><small>合计 </small>${fmtY(orderAmount(o))}</span><span class="oact">${act}</span></div>
  </div>`;
}
Client.openOrder = function (id) {
  UI.customer.orderId = id;
  UI.customer.prevView = 'orders';
  UI.customer.view = 'orderDetail';
  renderCustomer();
};

function clientOrders(cust) {
  const filters = ['全部', '待审核', '待发货', '配送中', '已完成'];
  const list = custOrders(cust.id).filter(o => UI.customer.orderFilter === '全部' || o.status === UI.customer.orderFilter)
    .slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  return `<div class="m-body">
    <div class="chips scroll" style="margin:2px 0 11px">
      ${filters.map(f => `<button class="chip ${UI.customer.orderFilter === f ? 'on' : ''}" onclick="Client.setOrderFilter('${f}')">${f}</button>`).join('')}
    </div>
    ${list.length ? list.map(orderCard).join('') : `<div class="empty">${ICONS.empty}该状态下暂无订单<br><button class="btn primary sm mt8" onclick="Client.tab('category')">去订货</button></div>`}
  </div>`;
}
Client.setOrderFilter = function (f) { UI.customer.orderFilter = f; renderCustomer(); };

function clientOrderDetail(cust) {
  const o = DB.orders.find(x => x.id === UI.customer.orderId && x.customerId === cust.id);
  if (!o) return `<div class="m-body"><div class="empty">${ICONS.empty}订单不存在</div></div>`;
  const banners = {
    '待审核': ['amber', '等待商家审核', '商家将核对库存与信用额度，审核通过后安排配货', 1],
    '待发货': ['blue', '商家已审核，正在配货', `预计 ${o.deliveryDate} 送达，请保持电话畅通`, 2],
    '配送中': ['purple', '商品配送中', o.logistics ? `${o.logistics.company} · ${o.logistics.no}` : '配送员正在路上', 3],
    '已完成': ['green', '订单已完成', '感谢订购，月结订单将按账期进入对账单', -1],
    '已取消': ['gray', '订单已取消', '如需订货可重新下单', -2]
  };
  const [bcls, btitle, bsub, idx] = banners[o.status] || banners['待审核'];
  const stepHtml = idx >= 0 ? statusSteps(o.status) : '';
  const act = [];
  if (o.status === '待审核') act.push(`<button class="btn block" style="flex:1" onclick="Client.cancelOrder('${o.id}')">取消订单</button>`);
  if (o.status === '配送中') act.push(`<button class="btn primary block" style="flex:1" onclick="Client.receiveOrder('${o.id}')">确认收货</button>`);
  if (o.status === '已完成') act.push(`<button class="btn primary block" style="flex:1" onclick="Client.buyAgain('${o.id}')">再来一单</button>`);
  if (o.status === '已取消') act.push(`<button class="btn primary block" style="flex:1" onclick="Client.buyAgain('${o.id}')">重新下单</button>`);
  if (o.status === '待发货') act.push(`<button class="btn block" style="flex:1" disabled>等待发货</button>`);

  return `<div class="m-body">
    <div class="obanner ${bcls}"><b>${btitle}</b><small>${bsub}</small>${stepHtml}</div>

    ${o.logistics ? `<div class="logi">${ICONS.truck}<div><b>${esc(o.logistics.company)} · <span class="num-mono">${esc(o.logistics.no)}</span></b><span>${o.logistics.shippedAt} 发货 · ${esc(o.logistics.note || '')}</span></div></div>` : ''}

    <div class="detail-card" style="padding:4px 13px">
      <ul class="mini-items">
        ${o.items.map(it => { const p = prodById(it.productId); return `<li>${p ? art(p) : ''}
          <div class="mi-n"><b>${p ? esc(p.name) : it.productId}</b><span>${p ? esc(p.spec) : ''} · ${fmtY(it.price)} × ${it.qty}</span></div>
          <span class="mi-a">${fmtY(it.price * it.qty)}</span></li>`; }).join('')}
      </ul>
    </div>

    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 4px"><h3>订单信息</h3><span class="xs muted">共 ${o.items.length} 种 / ${orderQty(o)} 件</span></div>
      <div class="kv"><span>订单编号</span><span class="num-mono">${o.id}</span></div>
      <div class="kv"><span>下单时间</span><span>${o.createdAt}</span></div>
      <div class="kv"><span>配送日期</span><span>${o.deliveryDate}</span></div>
      <div class="kv"><span>结算方式</span><span>${o.payment}</span></div>
      <div class="kv"><span>收货地址</span><span style="max-width:220px">${esc(o.address)}</span></div>
      <div class="kv"><span>订单备注</span><span style="max-width:220px">${o.remark ? esc(o.remark) : '—'}</span></div>
      <div class="kv"><span>订单金额</span><span style="color:var(--money);font-weight:700;font-family:ui-monospace,monospace">${fmtY(orderAmount(o))}</span></div>
    </div>
  </div>
  ${act.length ? `<div class="bottom-bar">${act.join('')}</div>` : ''}`;
}

function clientBills(cust) {
  const bills = custBills(cust.id).slice().sort((a, b) => (b.period + b.id > a.period + a.id ? 1 : -1));
  const unpaid = custUnpaid(cust.id);
  const usedPct = Math.min(100, Math.round(unpaid / cust.creditLimit * 100));
  const avail = Math.max(0, cust.creditLimit - unpaid);
  return `<div class="m-body">
    <div class="bill-hero">
      <div class="bh-l">待回款金额</div>
      <div class="bh-amt">${fmtY(unpaid)}</div>
      <div class="bh-row"><span>信用额度 <b>${fmtY(cust.creditLimit)}</b></span><span>可用额度 <b>${fmtY(avail)}</b></span></div>
      <div class="bar"><i style="width:${usedPct}%"></i></div>
    </div>
    <div class="sec-hd" style="margin-top:4px"><h3>对账单</h3><span class="xs muted">${cust.term}</span></div>
    ${bills.length ? bills.map(b => {
      const orders = billOrders(b);
      return `<div class="bill-card" onclick="Client.openBill('${b.id}')">
        <div class="bch"><div><div class="bct">${b.period} 对账单</div><div class="bcs">单号 ${b.id} · 到期日 ${b.dueDate}</div></div>${badge(b.status)}</div>
        <div class="bcf">
          <div><div class="bcs">${orders.length} 笔订单${b.receivedAt ? ` · ${b.receivedAt} 回款` : ''}</div><div class="bops">${badge(b.invoiced)}<span class="xs muted">点击查看明细</span></div></div>
          <span class="bamt">${fmtY(billAmount(b))}</span>
        </div>
      </div>`;
    }).join('') : `<div class="empty">${ICONS.empty}暂无对账单</div>`}
    <p class="muted xs" style="text-align:center;margin:10px 0 0">月结账单到期前 3 天提醒，逾期将影响信用额度</p>
  </div>`;
}

function clientMessages() {
  return `<div class="m-body">
    <div class="row between" style="margin:2px 0 10px">
      <span class="xs muted">共 ${DB.messages.length} 条，未读 ${cUnread()} 条</span>
      <button class="link" onclick="Client.readAll()">全部已读</button>
    </div>
    ${DB.messages.map(m => `<div class="mmsg" onclick="Client.readMsg('${m.id}')">
      <span class="mt t-${m.type}">${m.type}</span>
      <div class="mc"><div class="mtext">${esc(m.text)}</div><div class="mtime">${m.time}</div></div>
      ${!m.read ? `<span class="mdot"></span>` : ''}
    </div>`).join('')}
  </div>`;
}

function clientMe(cust) {
  const unpaid = custUnpaid(cust.id);
  const monthOrders = custOrders(cust.id).filter(o => o.createdAt.startsWith('2026-12') && o.status !== '已取消').length;
  return `<div class="m-body">
    <div class="profile-card">
      <div class="pf-top">
        <div class="pf-av">${esc(cust.short.slice(0, 1))}</div>
        <div><div class="pf-nm">${esc(cust.name)}</div><div class="pf-sub">${cust.group} · ${cust.term}</div></div>
        <span class="pf-lv">${cust.level}客户</span>
      </div>
      <div class="pf-stats">
        <div><b>${fmtY(cust.creditLimit)}</b><span>信用额度</span></div>
        <div><b>${fmtY(unpaid)}</b><span>待回款</span></div>
        <div><b>${monthOrders}</b><span>本月订单</span></div>
      </div>
    </div>

    <div class="menu-list">
      <div class="menu-row" onclick="Client.go('bills')">${ICONS.wallet}对账单<span class="extra">${unpaid ? `待回款 ${fmtY(unpaid)}` : '暂无待回款'}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.go('messages')">${ICONS.bell}消息通知<span class="extra">${cUnread() ? `${cUnread()} 条未读` : '全部已读'}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.addrInfo()">${ICONS.store}收货地址<span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.invoiceInfo()">${ICONS.doc}开票信息<span class="arrow">›</span></div>
      <div class="menu-row" onclick="toast('已通知 ${cust.group}，业务员将尽快联系您')">${ICONS.phone}联系业务员<span class="extra">${cust.group}</span><span class="arrow">›</span></div>
    </div>
    <p class="muted xs" style="text-align:center;margin-top:18px">货满仓 · 经销商订货与进销存 · v1.0.0</p>
  </div>`;
}

/* ---------------- 渲染入口 ---------------- */
function renderCustomer(keepScroll) {
  const st = UI.customer;
  const cust = currentCustomer();
  const oldBody = $('#mBody');
  const oldScroll = keepScroll && oldBody ? oldBody.scrollTop : 0;

  const views = { home: clientHome, category: clientCategory, detail: clientDetail, cart: clientCart, checkout: clientCheckout, orders: clientOrders, orderDetail: clientOrderDetail, bills: clientBills, messages: clientMessages, me: clientMe };
  const view = views[st.view] ? st.view : 'home';
  let top = '', body = '', bottom = '', cartBar = '', tabbar = '';

  if (view === 'home') { top = phoneTopHome(cust); body = clientHome(cust); cartBar = cCartBar(cust); tabbar = cTabbar(); }
  else if (view === 'category') { top = mHeader('全部商品', `等级价已按 ${cust.level} 客户展示`, null, '客户端 H5'); body = clientCategory(cust); cartBar = cCartBar(cust); tabbar = cTabbar(); }
  else if (view === 'detail') { const p = prodById(st.detailId); top = mHeader('商品详情', p ? esc(p.sku) : '', 'Client.back()', '客户端 H5'); const html = clientDetail(cust); const idx = html.lastIndexOf('<div class="bottom-bar">'); body = html.slice(0, idx); bottom = html.slice(idx); }
  else if (view === 'cart') { top = mHeader('购物车', `共 ${cCount()} 件商品`, 'Client.back()', '客户端 H5'); const html = clientCart(cust); const idx = html.lastIndexOf('<div class="bottom-bar">'); body = idx > 0 ? html.slice(0, idx) : html; bottom = idx > 0 ? html.slice(idx) : ''; }
  else if (view === 'checkout') { top = mHeader('确认订单', '核对配送与结算信息', "Client.go('cart')", '客户端 H5'); const html = clientCheckout(cust); const idx = html.lastIndexOf('<div class="bottom-bar">'); body = html.slice(0, idx); bottom = html.slice(idx); }
  else if (view === 'orders') { top = mHeader('我的订单', '订单列表 · 状态跟踪', null, '客户端 H5'); body = clientOrders(cust); tabbar = cTabbar(); }
  else if (view === 'orderDetail') { top = mHeader('订单详情', st.orderId || '', "Client.go('orders')", '客户端 H5'); const html = clientOrderDetail(cust); const idx = html.lastIndexOf('<div class="bottom-bar">'); if (idx > 0) { body = html.slice(0, idx); bottom = html.slice(idx); } else body = html; }
  else if (view === 'bills') { top = mHeader('对账单', '月结账单 · 回款记录 · 开票状态', 'Client.back()', '客户端 H5'); body = clientBills(cust); }
  else if (view === 'messages') { top = mHeader('消息通知', '订单 · 物流 · 账单 · 活动', 'Client.back()', '客户端 H5'); body = clientMessages(); }
  else if (view === 'me') { top = mHeader('我的', '账户 · 等级 · 服务', null, '客户端 H5'); body = clientMe(cust); tabbar = cTabbar(); }

  $('#page-customer').innerHTML = `<div class="device-wrap"><div>
    <div class="phone"><div class="phone-screen">
      <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
      ${top}
      <div class="m-body" id="mBody">${body.replace(/^<div class="m-body"[^>]*>/, '').replace(/<\/div>\s*$/, '')}</div>
      ${cartBar}
      ${bottom}
      ${tabbar}
    </div></div>
    <div class="device-hint">客户端订货 H5 · 点击页面元素体验完整流程</div>
  </div></div>`;

  if (keepScroll) {
    const nb = $('#mBody');
    if (nb) nb.scrollTop = oldScroll;
  }
}
