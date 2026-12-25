/* ============================================================
   管理端 PC
   ============================================================ */

const isOverdue = b => b.status === '待回款' && b.dueDate < APP_TODAY;
const notifyCustomer = (o, type, text) => {
  if (o.customerId !== DB.customerId) return;
  DB.messages.unshift({ id: 'm' + Date.now(), type, text, time: nowShort(), read: false });
};

const Admin = {
  menu(m) { UI.admin.menu = m; renderAdmin(); },
  setOrderFilter(f) { UI.admin.orderFilter = f; renderAdmin(); },

  /* ---------- 订单 ---------- */
  viewOrder(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    const c = custById(o.customerId);
    let footer = `<button class="btn" onclick="closeModal()">关闭</button>`;
    if (o.status === '待审核') footer = `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();Admin.approveOrder('${id}')">审核通过</button>`;
    else if (o.status === '待发货') footer = `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();Admin.shipModal('${id}')">发货</button>`;
    openModal('订单详情', `
      <div class="row between" style="margin-bottom:12px">
        <div><b style="font-size:14px">${o.id}</b><span class="muted xs" style="margin-left:8px">${o.createdAt}</span></div>
        ${badge(o.status)}
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>客户</span><b>${esc(c.name)}（${c.level}）</b></div>
        <div class="detail-kv"><span>结算方式</span><b>${o.payment}</b></div>
        <div class="detail-kv"><span>配送日期</span><b>${o.deliveryDate}</b></div>
        <div class="detail-kv"><span>订单金额</span><b style="color:var(--money)">${fmtY(orderAmount(o))}</b></div>
      </div>
      <div class="detail-kv" style="border-bottom:0"><span>收货地址</span><b>${esc(o.address)}</b></div>
      <div class="detail-kv" style="border-bottom:0"><span>订单备注</span><b>${o.remark ? esc(o.remark) : '—'}</b></div>
      ${o.logistics ? `<div class="logi" style="margin-top:10px">${ICONS.truck}<div><b>${esc(o.logistics.company)} · <span class="num-mono">${esc(o.logistics.no)}</span></b><span>${o.logistics.shippedAt} 发货 · ${esc(o.logistics.note || '')}</span></div></div>` : ''}
      <div class="detail-sec-title">商品明细（${o.items.length} 种 / ${orderQty(o)} 件）</div>
      <ul class="mini-items">
        ${o.items.map(it => { const p = prodById(it.productId); return `<li>${p ? art(p) : ''}
          <div class="mi-n"><b>${p ? esc(p.name) : it.productId}</b><span>${p ? esc(p.spec) : ''} · ${fmtY(it.price)} × ${it.qty}</span></div>
          <span class="mi-q">${p ? p.sku : ''}</span><span class="mi-a">${fmtY(it.price * it.qty)}</span></li>`; }).join('')}
      </ul>`, footer, true);
  },

  approveOrder(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待审核') return;
    const c = custById(o.customerId);
    const amt = orderAmount(o);
    if (o.payment === '月结 30 天') {
      const used = custUnpaid(c.id);
      if (used + amt > c.creditLimit) {
        openModal('超出信用额度', `
          <p style="margin:0 0 8px">客户 <b>${esc(c.name)}</b> 的待回款为 ${fmtY(used)}，加上本单 ${fmtY(amt)} 后超过信用额度 ${fmtY(c.creditLimit)}。</p>
          <p class="muted xs" style="margin:0">请先登记回款，或在「客户管理」中调整信用额度后再审核。</p>`,
          `<button class="btn primary" onclick="closeModal()">知道了</button>`);
        return;
      }
    }
    o.status = '待发货';
    notifyCustomer(o, '订单', `订单 ${o.id} 已审核通过，正在安排配货`);
    renderAdmin(true);
    toast('审核通过，订单进入待发货');
  },

  shipModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    const rand = String(Math.floor(Math.random() * 900) + 100);
    openModal('订单发货', `
      <p class="muted" style="margin:0 0 12px">订单 <b class="num-mono" style="color:var(--text)">${o.id}</b> · ${esc(custById(o.customerId).name)} · ${fmtY(orderAmount(o))}</p>
      <div class="form-grid">
        <label class="field"><span>配送方式</span>
          <select id="shipCompany"><option>货满仓配送</option><option>自有配送</option><option>第三方物流</option></select></label>
        <label class="field"><span>物流单号<em>*</em></span>
          <input id="shipNo" value="FH${APP_TODAY.replace(/-/g, '')}${rand}"></label>
      </div>
      <label class="field" style="margin-bottom:0"><span>发货说明</span>
        <input id="shipNote" value="已装车，预计次日送达"></label>
      <p class="muted xs" style="margin:10px 0 0">确认发货后将自动扣减商品库存、生成出库流水，并把月结订单计入当期对账单。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doShip('${id}')">确认发货</button>`);
  },

  doShip(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待发货') return;
    const no = ($('#shipNo').value || '').trim();
    if (!no) { toast('请填写物流单号'); return; }
    const shortage = o.items.find(it => { const p = prodById(it.productId); return !p || p.stock < it.qty; });
    if (shortage) {
      const p = prodById(shortage.productId);
      toast(`库存不足：${p ? p.name : shortage.productId} 仅剩 ${p ? p.stock : 0}${p ? p.unit : ''}，无法发货`);
      return;
    }
    const company = $('#shipCompany').value;
    const note = ($('#shipNote').value || '').trim() || '已发货';
    const t = nowDateTime();
    o.items.forEach(it => {
      const p = prodById(it.productId);
      p.stock -= it.qty;
      DB.stockLogs.unshift({ time: t, productId: p.id, type: '出库', qty: it.qty, stock: p.stock, note: `订单出库 ${o.id}` });
    });
    o.status = '配送中';
    o.logistics = { company, no, shippedAt: t, note };
    if (o.payment === '月结 30 天') {
      let bill = DB.bills.find(b => b.customerId === o.customerId && b.period === '2026-12' && b.status === '待回款');
      if (!bill) {
        bill = { id: nextDailyId('B', DB.bills), customerId: o.customerId, period: '2026-12', orderIds: [], dueDate: addDays(APP_TODAY, 31), status: '待回款', invoiced: '未开票', receivedAt: null };
        DB.bills.unshift(bill);
      }
      if (!bill.orderIds.includes(o.id)) bill.orderIds.push(o.id);
    } else {
      DB.bills.unshift({ id: nextDailyId('B', DB.bills), customerId: o.customerId, period: '2026-12', orderIds: [o.id], dueDate: APP_TODAY, status: '已回款', invoiced: '已开票', receivedAt: APP_TODAY });
    }
    notifyCustomer(o, '物流', `订单 ${o.id} 已发货，物流单号 ${no}`);
    closeModal();
    renderAdmin(true);
    toast('已发货：库存已扣减，对账单已更新');
  },

  /* ---------- 商品 ---------- */
  setKw(v) { UI.admin.productKw = v; const box = $('#prodTableBox'); if (box) box.innerHTML = productTableHtml(); },
  setCat(v) { UI.admin.productCat = v; const box = $('#prodTableBox'); if (box) box.innerHTML = productTableHtml(); },

  productModal(id) {
    const p = id ? prodById(id) : null;
    const cats = DB.categories.map(c => `<option ${p && p.category === c ? 'selected' : ''}>${c}</option>`).join('');
    const units = ['箱', '袋', '包', '盒', '瓶'].map(u => `<option ${p && p.unit === u ? 'selected' : ''}>${u}</option>`).join('');
    openModal(p ? '编辑商品' : '新增商品', `
      <div class="form-grid">
        <label class="field"><span>商品名称<em>*</em></span><input id="pfName" value="${p ? esc(p.name) : ''}" placeholder="如：原味苏打饼干"></label>
        <label class="field"><span>包装规格<em>*</em></span><input id="pfSpec" value="${p ? esc(p.spec) : ''}" placeholder="如：400g×12盒/箱"></label>
        <label class="field"><span>商品分类</span><select id="pfCat">${cats}</select></label>
        <label class="field"><span>计价单位</span><select id="pfUnit">${units}</select></label>
      </div>
      <div class="form-grid g3">
        <label class="field"><span>普通客户价<em>*</em></span><input id="pfP1" type="number" min="0" step="0.5" value="${p ? p.prices['普通'] : ''}"></label>
        <label class="field"><span>银卡客户价<em>*</em></span><input id="pfP2" type="number" min="0" step="0.5" value="${p ? p.prices['银卡'] : ''}"></label>
        <label class="field"><span>金卡客户价<em>*</em></span><input id="pfP3" type="number" min="0" step="0.5" value="${p ? p.prices['金卡'] : ''}"></label>
      </div>
      <div class="form-grid">
        ${p ? `<label class="field"><span>当前库存<small>通过库存入库调整</small></span><input value="${p.stock}" disabled></label>`
            : `<label class="field"><span>期初库存</span><input id="pfStock" type="number" min="0" value="0"></label>`}
        <label class="field"><span>安全库存<small>低于该值预警</small></span><input id="pfSafe" type="number" min="0" value="${p ? p.safeStock : 20}"></label>
        <label class="field"><span>建议起订量</span><input id="pfMoq" type="number" min="1" value="${p ? p.moq : 1}"></label>
        <label class="field"><span>上架状态</span><select id="pfStatus"><option ${!p || p.status === '在售' ? 'selected' : ''}>在售</option><option ${p && p.status === '已下架' ? 'selected' : ''}>已下架</option></select></label>
      </div>
      <label class="field" style="margin-bottom:0"><span>商品说明</span><textarea id="pfDesc" placeholder="卖点、保质期、适用渠道等">${p ? esc(p.desc) : ''}</textarea></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveProduct('${id || ''}')">保存</button>`, true);
  },

  saveProduct(id) {
    const name = ($('#pfName').value || '').trim();
    const spec = ($('#pfSpec').value || '').trim();
    const category = $('#pfCat').value;
    const unit = $('#pfUnit').value;
    const p1 = Number($('#pfP1').value), p2 = Number($('#pfP2').value), p3 = Number($('#pfP3').value);
    const safe = Math.max(0, Number($('#pfSafe').value) || 0);
    const moq = Math.max(1, Number($('#pfMoq').value) || 1);
    const status = $('#pfStatus').value;
    const desc = ($('#pfDesc').value || '').trim() || '整箱起订，货满仓配送，支持临期调换。';
    if (!name || !spec) { toast('请填写商品名称与包装规格'); return; }
    if (!(p1 > 0 && p2 > 0 && p3 > 0)) { toast('请填写完整的三档客户价'); return; }
    if (id) {
      const p = prodById(id);
      if (!p) return;
      Object.assign(p, { name, spec, category, unit, prices: { '普通': p1, '银卡': p2, '金卡': p3 }, safeStock: safe, moq, status, desc });
      toast('商品信息已更新');
    } else {
      const n = DB.products.length + 1;
      DB.products.push({ id: 'p' + pad2(n), sku: 'HM-NP-' + pad2(n), name, spec, unit, category, prices: { '普通': p1, '银卡': p2, '金卡': p3 }, stock: Math.max(0, Number($('#pfStock').value) || 0), safeStock: safe, sales30: 0, moq, status, desc });
      toast('商品已新增');
    }
    closeModal();
    renderAdmin(true);
  },

  toggleProduct(id) {
    const p = prodById(id);
    if (!p) return;
    p.status = p.status === '在售' ? '已下架' : '在售';
    renderAdmin(true);
    toast(p.status === '在售' ? '商品已上架' : '商品已下架，客户端不再展示');
  },

  /* ---------- 客户 ---------- */
  customerModal(id) {
    const c = custById(id);
    if (!c) return;
    const unpaid = custUnpaid(c.id);
    const pct = Math.min(100, Math.round(unpaid / c.creditLimit * 100));
    const orders = custOrders(c.id).slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 4);
    openModal('客户详情', `
      <div class="row between" style="margin-bottom:12px">
        <div class="cust-cell"><span class="cust-av">${esc(c.short.slice(0, 1))}</span><div><b style="font-size:14px">${esc(c.name)}</b><small>${esc(c.group)} · ${esc(c.term)}</small></div></div>
        ${badge(c.level)}　${badge(c.term)}
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>负责人角色</span><b>${esc(c.contactRole)}</b></div>
        <div class="detail-kv"><span>联系电话</span><b>${esc(c.phone)}</b></div>
        <div class="detail-kv"><span>信用额度</span><b>${fmtY(c.creditLimit)}</b></div>
        <div class="detail-kv"><span>待回款</span><b style="color:var(--money)">${fmtY(unpaid)}</b></div>
      </div>
      <div class="detail-kv" style="border-bottom:0"><span>收货地址</span><b>${esc(c.address)}</b></div>
      <div class="detail-sec-title">信用额度使用 ${pct}%</div>
      <div class="progress ${pct >= 80 ? 'red' : pct >= 50 ? 'amber' : ''}"><i style="width:${pct}%"></i></div>
      <div class="detail-sec-title">最近订单</div>
      <ul class="mini-items">
        ${orders.length ? orders.map(o => `<li>${art(prodById(o.items[0].productId))}
          <div class="mi-n"><b class="num-mono">${o.id}</b><span>${o.createdAt} · ${o.items.length} 种商品</span></div>
          <span class="mi-q">${fmtY(orderAmount(o))}</span><span class="mi-a">${badge(o.status)}</span></li>`).join('') : '<li class="muted xs">暂无订单</li>'}
      </ul>`,
      `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();Admin.levelModal('${c.id}')">调整等级与额度</button>`, true);
  },

  levelModal(id) {
    const c = custById(id);
    if (!c) return;
    openModal('调整等级与额度', `
      <p class="muted" style="margin:0 0 12px">${esc(c.name)} · 当前 ${c.level}客户，待回款 ${fmtY(custUnpaid(c.id))}</p>
      <label class="field"><span>客户等级</span>
        <select id="lvSel">${['普通', '银卡', '金卡'].map(l => `<option ${c.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select>
      </label>
      <label class="field"><span>信用额度（元）</span><input id="lvCredit" type="number" min="0" value="${c.creditLimit}"></label>
      <p class="muted xs" style="margin:0">等级决定客户端展示与结算的等级价：普通价 / 银卡价 / 金卡价。额度用于月结订单审核校验。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveLevel('${c.id}')">保存</button>`);
  },

  saveLevel(id) {
    const c = custById(id);
    if (!c) return;
    const lv = $('#lvSel').value;
    const credit = Number($('#lvCredit').value);
    if (!(credit >= 0)) { toast('请填写正确的信用额度'); return; }
    c.level = lv;
    c.creditLimit = credit;
    closeModal();
    renderAdmin(true);
    toast(`${c.name} 已调整为${lv}客户，额度 ${fmtY(credit)}`);
  },

  /* ---------- 库存 ---------- */
  invTab(t) { UI.admin.inventTab = t; renderAdmin(); },
  stockInModal(id) {
    const p = prodById(id);
    if (!p) return;
    openModal('库存入库', `
      <div class="row between" style="margin-bottom:12px">
        <div class="prod-cell">${art(p)}<div><div class="pn">${esc(p.name)}</div><div class="ps">${esc(p.spec)} · 当前库存 ${p.stock} ${p.unit}</div></div></div>
      </div>
      <div class="form-grid">
        <label class="field"><span>入库数量（${p.unit}）<em>*</em></span><input id="siQty" type="number" min="1" value="20"></label>
        <label class="field"><span>入库类型</span><select id="siType"><option>采购入库</option><option>退货入库</option><option>盘点调整</option></select></label>
      </div>
      <label class="field" style="margin-bottom:0"><span>备注</span><input id="siNote" value="采购入库 · 批次 ${APP_TODAY.replace(/-/g, '')}"></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doStockIn('${id}')">确认入库</button>`);
  },
  doStockIn(id) {
    const p = prodById(id);
    if (!p) return;
    const qty = Number($('#siQty').value);
    if (!(qty > 0) || Math.floor(qty) !== qty) { toast('入库数量需为正整数'); return; }
    const type = $('#siType').value;
    const note = ($('#siNote').value || '').trim() || type;
    p.stock += qty;
    DB.stockLogs.unshift({ time: nowDateTime(), productId: p.id, type: '入库', qty, stock: p.stock, note });
    closeModal();
    renderAdmin(true);
    toast(`已入库 ${qty} ${p.unit}，当前库存 ${p.stock} ${p.unit}`);
  },

  /* ---------- 对账 ---------- */
  billModal(id) {
    const b = DB.bills.find(x => x.id === id);
    if (!b) return;
    const c = custById(b.customerId);
    const orders = billOrders(b);
    let footer = `<button class="btn" onclick="closeModal()">关闭</button>`;
    if (b.invoiced === '未开票') footer += `<button class="btn" onclick="Admin.toggleInvoice('${b.id}')">开具发票</button>`;
    if (b.status === '待回款') footer += `<button class="btn primary" onclick="closeModal();Admin.receiptModal('${b.id}')">登记回款</button>`;
    openModal('对账单明细', `
      <div class="row between" style="margin-bottom:12px">
        <div><b style="font-size:14px">${b.period} 对账单</b><span class="muted xs" style="margin-left:8px">${b.id}</span></div>
        ${badge(b.status)}${isOverdue(b) ? '　<span class="badge b-red">已逾期</span>' : ''}
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>客户</span><b>${esc(c.name)}（${c.level}）</b></div>
        <div class="detail-kv"><span>账期</span><b>${esc(c.term)}</b></div>
        <div class="detail-kv"><span>到期日</span><b>${b.dueDate}</b></div>
        <div class="detail-kv"><span>开票状态</span><b>${b.invoiced}${b.receivedAt ? ` · 回款日 ${b.receivedAt}` : ''}</b></div>
      </div>
      <div class="modal-tot"><span>对账金额（${orders.length} 笔订单）</span><b>${fmtY(billAmount(b))}</b></div>
      <div class="detail-sec-title">关联订单</div>
      <ul class="mini-items">
        ${orders.length ? orders.map(o => `<li><span class="mi-n"><b class="num-mono">${o.id}</b><span>${o.createdAt} · ${o.items.length} 种 / ${orderQty(o)} 件</span></span><span class="mi-q">${o.status}</span><span class="mi-a">${fmtY(orderAmount(o))}</span></li>`).join('') : '<li class="muted xs">暂无关联订单</li>'}
      </ul>`, footer, true);
  },
  toggleInvoice(id) {
    const b = DB.bills.find(x => x.id === id);
    if (!b) return;
    b.invoiced = '已开票';
    closeModal();
    renderAdmin(true);
    toast('发票已开具，电子发票已发送至客户邮箱');
  },
  receiptModal(id) {
    const b = DB.bills.find(x => x.id === id);
    if (!b) return;
    const c = custById(b.customerId);
    openModal('登记回款', `
      <p style="margin:0 0 8px">确认已收到 <b>${esc(c.name)}</b> 的回款？</p>
      <div class="modal-tot" style="margin-top:0"><span>${b.period} 对账单 · ${b.orderIds.length} 笔订单</span><b>${fmtY(billAmount(b))}</b></div>
      <p class="muted xs" style="margin:10px 0 0">登记后对账单状态变为“已回款”，客户的已用信用额度同步释放。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doReceipt('${id}')">确认已收款</button>`);
  },
  doReceipt(id) {
    const b = DB.bills.find(x => x.id === id);
    if (!b || b.status === '已回款') return;
    b.status = '已回款';
    b.receivedAt = APP_TODAY;
    notifyCustomerById(b.customerId, '账单', `${b.period} 对账单 ${fmtY(billAmount(b))} 已回款核销`);
    closeModal();
    renderAdmin(true);
    toast('回款已登记，应收已核销');
  }
};

function notifyCustomerById(cid, type, text) {
  if (cid !== DB.customerId) return;
  DB.messages.unshift({ id: 'm' + Date.now(), type, text, time: nowShort(), read: false });
}

/* ============================================================
   渲染
   ============================================================ */
const ADMIN_MENU = [
  ['dashboard', '数据看板', ICONS.chart],
  ['orders', '订单管理', ICONS.list],
  ['products', '商品与价格', ICONS.box],
  ['customers', '客户管理', ICONS.users],
  ['inventory', '库存管理', ICONS.layers],
  ['finance', '对账中心', ICONS.wallet]
];
const ADMIN_TITLES = {
  dashboard: ['数据看板', '今日订单、销售额、待办与库存预警一屏掌握'],
  orders: ['订单管理', '订单审核、拣货发货、物流登记，状态全程可查'],
  products: ['商品与价格', '商品上下架、三档等级价与安全库存'],
  customers: ['客户管理', '客户等级、信用额度、待回款与历史订单'],
  inventory: ['库存管理', '库存总览、入库登记、订单出库与流水'],
  finance: ['对账中心', '月结对账单、回款登记与开票状态']
};

function productTableHtml() {
  const kw = UI.admin.productKw.trim().toLowerCase();
  const cat = UI.admin.productCat;
  const list = DB.products.filter(p => (cat === '全部' || p.category === cat) && (!kw || p.name.toLowerCase().includes(kw) || p.sku.toLowerCase().includes(kw)));
  if (!list.length) return `<div class="empty">${ICONS.empty}没有符合条件的商品</div>`;
  return `<div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>商品</th><th>分类</th><th>普通价</th><th>银卡价</th><th>金卡价</th><th>库存</th><th>30天销量</th><th>状态</th><th>操作</th></tr></thead>
    <tbody>${list.map(p => {
      const s = stockInfo(p);
      return `<tr>
        <td><div class="prod-cell">${art(p)}<div><div class="pn">${esc(p.name)}</div><div class="ps">${esc(p.spec)} · ${p.sku}</div></div></div></td>
        <td>${p.category}</td>
        <td class="price-cell">${fmtY(p.prices['普通'])}</td>
        <td class="price-cell">${fmtY(p.prices['银卡'])}</td>
        <td class="price-cell"><b>${fmtY(p.prices['金卡'])}</b></td>
        <td class="${p.stock <= p.safeStock ? 'low-stock' : 'ok-stock'}">${p.stock} ${p.unit}${p.stock <= p.safeStock ? `<span class="sub" style="color:var(--red)">安全线 ${p.safeStock}</span>` : ''}</td>
        <td class="price-cell">${p.sales30}</td>
        <td>${badge(p.status)}</td>
        <td><span class="op" onclick="Admin.productModal('${p.id}')">编辑</span><span class="op" onclick="Admin.toggleProduct('${p.id}')">${p.status === '在售' ? '下架' : '上架'}</span></td>
      </tr>`;
    }).join('')}</tbody>
  </table></div>`;
}

function adminDashboard() {
  const active = DB.orders.filter(o => o.status !== '已取消');
  const todayOrders = active.filter(o => o.createdAt.startsWith(APP_TODAY));
  const monthOrders = active.filter(o => o.createdAt.startsWith('2026-12'));
  const monthSales = monthOrders.reduce((s, o) => s + orderAmount(o), 0);
  const pendingAudit = DB.orders.filter(o => o.status === '待审核').length;
  const pendingShip = DB.orders.filter(o => o.status === '待发货').length;
  const inTransit = DB.orders.filter(o => o.status === '配送中').length;
  const totalUnpaid = DB.bills.filter(b => b.status === '待回款').reduce((s, b) => s + billAmount(b), 0);
  const unpaidCnt = DB.bills.filter(b => b.status === '待回款').length;
  const warns = DB.products.filter(p => p.stock <= p.safeStock);
  const days = ['12-19', '12-20', '12-21', '12-22', '12-23', '12-24', '12-25'];
  const vals = days.map(d => active.filter(o => o.createdAt.slice(5, 10) === d).reduce((s, o) => s + orderAmount(o), 0));
  const maxV = Math.max(...vals, 1);
  const custRank = DB.customers.map(c => ({ c, amt: monthOrders.filter(o => o.customerId === c.id).reduce((s, o) => s + orderAmount(o), 0) })).sort((a, b) => b.amt - a.amt);
  const rankMax = Math.max(...custRank.map(r => r.amt), 1);
  const recent = DB.orders.slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 5);

  return `
    <div class="kpis">
      <div class="kpi"><div class="k-top"><span>今日订单</span><span class="k-ic">${ICONS.list}</span></div><b>${todayOrders.length}</b><small class="up">今日下单金额 ${fmtY(todayOrders.reduce((s, o) => s + orderAmount(o), 0))}</small></div>
      <div class="kpi"><div class="k-top"><span>本月销售额</span><span class="k-ic">${ICONS.coin}</span></div><b class="amber">${fmtY(monthSales)}</b><small>共 ${monthOrders.length} 笔有效订单</small></div>
      <div class="kpi"><div class="k-top"><span>待审核订单</span><span class="k-ic">${ICONS.clock}</span></div><b>${pendingAudit}</b><small class="${pendingAudit ? 'warn' : ''}">待发货 ${pendingShip} 单 · 配送中 ${inTransit} 单</small></div>
      <div class="kpi"><div class="k-top"><span>待回款金额</span><span class="k-ic">${ICONS.wallet}</span></div><b class="amber">${fmtY(totalUnpaid)}</b><small class="${unpaidCnt ? 'warn' : ''}">${unpaidCnt} 笔对账单待回款</small></div>
    </div>

    <div class="grid2">
      <div class="panel">
        <div class="panel-hd"><h3>近 7 日订单金额</h3><span class="muted">单位：元</span></div>
        <div class="bars">
          ${days.map((d, i) => `<div class="bar ${i === days.length - 1 ? 'hot' : ''}" title="${d} ${fmtY(vals[i])}">
            <em>${vals[i] >= 1000 ? (vals[i] / 1000).toFixed(1) + 'k' : vals[i]}</em>
            <i style="height:${Math.max(4, Math.round(vals[i] / maxV * 100))}%"></i><span>${d.slice(3)}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>客户销售排行</h3><span class="muted">12 月订单额</span></div>
        ${custRank.map((r, i) => `<div class="rank-row">
          <span class="rk">${i + 1}</span><span class="nm">${esc(r.c.name)}</span>
          <div class="progress ${i === 0 ? '' : 'amber'}"><i style="width:${Math.round(r.amt / rankMax * 100)}%"></i></div>
          <span class="val">${fmtY(r.amt)}</span>
        </div>`).join('')}
      </div>
    </div>

    <div class="grid2even mt12">
      <div class="panel">
        <div class="panel-hd"><h3>库存预警</h3><button class="link" onclick="Admin.menu('inventory')">去库存管理 →</button></div>
        ${warns.length ? warns.map(p => `<div class="warn-row">
          ${art(p)}
          <div class="wn"><b>${esc(p.name)}</b><span>${esc(p.spec)} · 安全库存 ${p.safeStock} ${p.unit}</span></div>
          <span class="badge b-red">仅剩 ${p.stock} ${p.unit}</span>
        </div>`).join('') : `<div class="empty">${ICONS.empty}库存充足，暂无预警</div>`}
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>待办事项</h3><span class="muted">需要处理的单据</span></div>
        <div class="todo-row" onclick="Admin.menu('orders')"><span class="ti">${ICONS.clock}</span><span class="tn">待审核订单</span><span class="tc warn">${pendingAudit}</span></div>
        <div class="todo-row" onclick="Admin.menu('orders')"><span class="ti">${ICONS.truck}</span><span class="tn">待发货订单</span><span class="tc">${pendingShip}</span></div>
        <div class="todo-row" onclick="Admin.menu('finance')"><span class="ti">${ICONS.wallet}</span><span class="tn">待回款对账单</span><span class="tc warn">${unpaidCnt}</span></div>
        <div class="todo-row" onclick="Admin.menu('inventory')"><span class="ti">${ICONS.layers}</span><span class="tn">库存预警商品</span><span class="tc warn">${warns.length}</span></div>
      </div>
    </div>

    <div class="panel mt12">
      <div class="panel-hd"><h3>最近订单</h3><button class="link" onclick="Admin.menu('orders')">进入订单管理 →</button></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>订单号</th><th>客户</th><th>商品</th><th>金额</th><th>结算方式</th><th>下单时间</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>${recent.map(o => {
          const c = custById(o.customerId); const first = prodById(o.items[0].productId);
          return `<tr>
            <td class="mono">${o.id}</td>
            <td>${esc(c.name)}</td>
            <td>${first ? esc(first.name) : ''}${o.items.length > 1 ? `<span class="sub">等 ${o.items.length} 种</span>` : ''}</td>
            <td class="mono">${fmtY(orderAmount(o))}</td>
            <td>${o.payment}</td>
            <td class="mono">${o.createdAt}</td>
            <td>${badge(o.status)}</td>
            <td><span class="op" onclick="Admin.viewOrder('${o.id}')">查看</span></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>`;
}

function adminOrders() {
  const filters = ['全部', '待审核', '待发货', '配送中', '已完成', '已取消'];
  const list = DB.orders.filter(o => UI.admin.orderFilter === '全部' || o.status === UI.admin.orderFilter)
    .slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  return `<div class="panel">
    <div class="panel-hd"><h3>订单列表</h3><span class="muted">共 ${list.length} 笔 · 支持审核、发货与物流登记</span></div>
    <div class="toolbar">
      <div class="chips">${filters.map(f => {
        const n = f === '全部' ? DB.orders.length : DB.orders.filter(o => o.status === f).length;
        return `<button class="chip ${UI.admin.orderFilter === f ? 'on' : ''}" onclick="Admin.setOrderFilter('${f}')">${f} ${n}</button>`;
      }).join('')}</div>
    </div>
    ${list.length ? `<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>订单号</th><th>客户</th><th>商品</th><th>金额</th><th>结算方式</th><th>下单时间</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${list.map(o => {
        const c = custById(o.customerId); const first = prodById(o.items[0].productId);
        let ops = `<span class="op" onclick="Admin.viewOrder('${o.id}')">查看</span>`;
        if (o.status === '待审核') ops += `<span class="op warn" onclick="Admin.approveOrder('${o.id}')">审核通过</span>`;
        if (o.status === '待发货') ops += `<span class="op warn" onclick="Admin.shipModal('${o.id}')">发货</span>`;
        return `<tr>
          <td class="mono">${o.id}</td>
          <td><b style="font-weight:600">${esc(c.name)}</b><span class="sub">${c.level}客户 · ${esc(c.group)}</span></td>
          <td>${first ? esc(first.name) : ''}${o.items.length > 1 ? `<span class="sub">等 ${o.items.length} 种 / ${orderQty(o)} 件</span>` : `<span class="sub">${orderQty(o)} ${first ? first.unit : '件'}</span>`}</td>
          <td class="mono">${fmtY(orderAmount(o))}</td>
          <td>${badge(o.payment)}</td>
          <td class="mono">${o.createdAt}</td>
          <td>${badge(o.status)}</td>
          <td>${ops}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>` : `<div class="empty">${ICONS.empty}该状态下暂无订单</div>`}
  </div>`;
}

function adminProducts() {
  const cats = ['全部', ...DB.categories];
  return `<div class="panel">
    <div class="panel-hd"><h3>商品与价格</h3><button class="btn primary sm" onclick="Admin.productModal()">+ 新增商品</button></div>
    <div class="toolbar">
      <input id="prodKw" value="${esc(UI.admin.productKw)}" placeholder="搜索商品名称 / 编码" oninput="Admin.setKw(this.value)">
      <select id="prodCat" onchange="Admin.setCat(this.value)">${cats.map(c => `<option ${UI.admin.productCat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
      <span class="muted xs" style="margin-left:auto">三档价格按客户等级自动带出</span>
    </div>
    <div id="prodTableBox">${productTableHtml()}</div>
  </div>`;
}

function adminCustomers() {
  return `<div class="panel">
    <div class="panel-hd"><h3>客户档案</h3><span class="muted">共 ${DB.customers.length} 家 · 等级决定客户端价格</span></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>客户</th><th>等级</th><th>负责组</th><th>联系电话</th><th>结算方式</th><th>信用额度</th><th>待回款</th><th>额度使用</th><th>操作</th></tr></thead>
      <tbody>${DB.customers.map(c => {
        const unpaid = custUnpaid(c.id);
        const pct = Math.min(100, Math.round(unpaid / c.creditLimit * 100));
        return `<tr>
          <td><div class="cust-cell"><span class="cust-av">${esc(c.short.slice(0, 1))}</span><div><b>${esc(c.name)}</b><small>${esc(c.contactRole)}</small></div></div></td>
          <td>${badge(c.level)}</td>
          <td>${esc(c.group)}</td>
          <td class="mono">${esc(c.phone)}</td>
          <td>${badge(c.term)}</td>
          <td class="mono">${fmtY(c.creditLimit)}</td>
          <td class="mono" style="color:${unpaid ? 'var(--money)' : 'var(--text-2)'}">${fmtY(unpaid)}</td>
          <td style="min-width:120px"><div class="row" style="gap:7px"><div class="progress ${pct >= 80 ? 'red' : pct >= 50 ? 'amber' : ''}" style="flex:1"><i style="width:${pct}%"></i></div><span class="mono">${pct}%</span></div></td>
          <td><span class="op" onclick="Admin.customerModal('${c.id}')">详情</span><span class="op" onclick="Admin.levelModal('${c.id}')">调级/额度</span></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>
  </div>
  <p class="muted xs" style="margin:12px 2px 0">提示：把客户等级调整为金卡 / 银卡后，客户端订货 H5 的价格会按新等级同步展示。</p>`;
}

function adminInventory() {
  const totalStock = DB.products.reduce((s, p) => s + p.stock, 0);
  const warns = DB.products.filter(p => p.stock <= p.safeStock).length;
  const monthOut = DB.stockLogs.filter(l => l.type === '出库' && l.time.startsWith('2026-12')).length;
  const monthIn = DB.stockLogs.filter(l => l.type === '入库' && l.time.startsWith('2026-12')).length;
  const stockTable = `<div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>商品</th><th>分类</th><th>当前库存</th><th>安全库存</th><th>状态</th><th>近 30 天销量</th><th>操作</th></tr></thead>
    <tbody>${DB.products.map(p => {
      const s = stockInfo(p);
      return `<tr>
        <td><div class="prod-cell">${art(p)}<div><div class="pn">${esc(p.name)}</div><div class="ps">${esc(p.spec)} · ${p.sku}</div></div></div></td>
        <td>${p.category}</td>
        <td class="mono ${p.stock <= p.safeStock ? 'low-stock' : ''}">${p.stock} ${p.unit}</td>
        <td class="mono">${p.safeStock} ${p.unit}</td>
        <td><span class="badge ${s.cls}">${s.text}</span></td>
        <td class="mono">${p.sales30}</td>
        <td><span class="op" onclick="Admin.stockInModal('${p.id}')">入库</span></td>
      </tr>`;
    }).join('')}</tbody>
  </table></div>`;
  const logsTable = `<div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>时间</th><th>商品</th><th>类型</th><th>数量</th><th>结存</th><th>说明</th></tr></thead>
    <tbody>${DB.stockLogs.map(l => {
      const p = prodById(l.productId);
      return `<tr>
        <td class="mono">${l.time}</td>
        <td><div class="prod-cell">${p ? art(p) : ''}<div><div class="pn">${p ? esc(p.name) : l.productId}</div><div class="ps">${p ? esc(p.spec) : ''}</div></div></div></td>
        <td><span class="badge ${l.type === '入库' ? 'b-green' : 'b-amber'}">${l.type}</span></td>
        <td class="mono" style="color:${l.type === '入库' ? 'var(--green)' : 'var(--accent-2)'}">${l.type === '入库' ? '+' : '-'}${l.qty}${p ? p.unit : ''}</td>
        <td class="mono">${l.stock}${p ? p.unit : ''}</td>
        <td>${esc(l.note)}</td>
      </tr>`;
    }).join('')}</tbody>
  </table></div>`;
  return `<div class="kpis">
    <div class="kpi"><div class="k-top"><span>商品 SKU</span><span class="k-ic">${ICONS.box}</span></div><b>${DB.products.length}</b><small>在售 ${DB.products.filter(p => p.status === '在售').length} 个</small></div>
    <div class="kpi"><div class="k-top"><span>库存总件数</span><span class="k-ic">${ICONS.layers}</span></div><b>${totalStock}</b><small>按最小计价单位汇总</small></div>
    <div class="kpi"><div class="k-top"><span>库存预警</span><span class="k-ic">${ICONS.clock}</span></div><b>${warns}</b><small class="${warns ? 'warn' : ''}">低于或等于安全库存</small></div>
    <div class="kpi"><div class="k-top"><span>本月出入库</span><span class="k-ic">${ICONS.truck}</span></div><b>${monthIn + monthOut}</b><small>入库 ${monthIn} 笔 · 出库 ${monthOut} 笔</small></div>
  </div>
  <div class="panel">
    <div class="panel-hd">
      <h3>${UI.admin.inventTab === 'stock' ? '库存总览' : '出入库流水'}</h3>
      <div class="inv-tabs">
        <button class="${UI.admin.inventTab === 'stock' ? 'on' : ''}" onclick="Admin.invTab('stock')">库存总览</button>
        <button class="${UI.admin.inventTab === 'logs' ? 'on' : ''}" onclick="Admin.invTab('logs')">出入库流水</button>
      </div>
    </div>
    ${UI.admin.inventTab === 'stock' ? stockTable : logsTable}
  </div>`;
}

function adminFinance() {
  const bills = DB.bills.slice().sort((a, b) => {
    const pa = a.status === '待回款' ? 0 : 1, pb = b.status === '待回款' ? 0 : 1;
    if (pa !== pb) return pa - pb;
    return b.period + b.id > a.period + a.id ? 1 : -1;
  });
  const unpaid = DB.bills.filter(b => b.status === '待回款');
  const overdue = DB.bills.filter(isOverdue);
  const unpaidAmt = unpaid.reduce((s, b) => s + billAmount(b), 0);
  const paidAmt = DB.bills.filter(b => b.status === '已回款').reduce((s, b) => s + billAmount(b), 0);
  const sum = (list) => list.reduce((s, b) => s + billAmount(b), 0);
  return `<div class="kpis">
    <div class="kpi"><div class="k-top"><span>本期应收合计</span><span class="k-ic">${ICONS.wallet}</span></div><b class="amber">${fmtY(unpaidAmt)}</b><small>${unpaid.length} 笔对账单待回款</small></div>
    <div class="kpi"><div class="k-top"><span>逾期未回款</span><span class="k-ic">${ICONS.clock}</span></div><b>${fmtY(sum(overdue))}</b><small class="${overdue.length ? 'warn' : ''}">${overdue.length} 笔已超过到期日</small></div>
    <div class="kpi"><div class="k-top"><span>已回款金额</span><span class="k-ic">${ICONS.check}</span></div><b>${fmtY(paidAmt)}</b><small class="up">已核销 ${DB.bills.filter(b => b.status === '已回款').length} 笔</small></div>
    <div class="kpi"><div class="k-top"><span>待开票</span><span class="k-ic">${ICONS.doc}</span></div><b>${DB.bills.filter(b => b.invoiced === '未开票').length}</b><small>笔对账单未开票</small></div>
  </div>
  <div class="panel">
    <div class="panel-hd"><h3>对账单列表</h3><span class="muted">按账期统一对账 · 支持回款登记与开票</span></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>对账单号</th><th>客户</th><th>账期</th><th>订单数</th><th>金额</th><th>到期日</th><th>开票</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${bills.map(b => {
        const c = custById(b.customerId);
        let ops = `<span class="op" onclick="Admin.billModal('${b.id}')">明细</span>`;
        if (b.status === '待回款') ops += `<span class="op warn" onclick="Admin.receiptModal('${b.id}')">登记回款</span>`;
        if (b.invoiced === '未开票') ops += `<span class="op" onclick="Admin.toggleInvoice('${b.id}')">开票</span>`;
        return `<tr>
          <td class="mono">${b.id}</td>
          <td><b style="font-weight:600">${esc(c.name)}</b><span class="sub">${c.level}客户</span></td>
          <td>${b.period}</td>
          <td class="mono">${b.orderIds.length} 笔</td>
          <td class="mono" style="color:var(--money);font-weight:700">${fmtY(billAmount(b))}</td>
          <td class="mono ${isOverdue(b) ? 'low-stock' : ''}">${b.dueDate}${isOverdue(b) ? ' · 逾期' : ''}</td>
          <td>${badge(b.invoiced)}</td>
          <td>${badge(b.status)}${b.status === '已回款' ? `<span class="sub">${b.receivedAt} 回款</span>` : ''}</td>
          <td>${ops}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>
  </div>`;
}

function adminShell() {
  const [title, sub] = ADMIN_TITLES[UI.admin.menu];
  const pending = DB.orders.filter(o => o.status === '待审核').length;
  const unpaidCnt = DB.bills.filter(b => b.status === '待回款').length;
  const warnCnt = DB.products.filter(p => p.stock <= p.safeStock).length;
  const badgeMap = { orders: pending, finance: unpaidCnt, inventory: warnCnt };
  const contentMap = { dashboard: adminDashboard, orders: adminOrders, products: adminProducts, customers: adminCustomers, inventory: adminInventory, finance: adminFinance };
  const content = (contentMap[UI.admin.menu] || adminDashboard)();
  return `<div class="pc">
    <div class="pc-top">
      <span class="dots"><i></i><i></i><i></i></span>
      <span class="url">erp.huomancang.local</span>
      <span class="tag">管理端</span>
    </div>
    <div class="pc-body">
      <aside class="pc-side">
        <div class="pc-brand">
          <span class="logo">货</span>
          <div><b>货满仓</b><small>经销商订货与进销存</small></div>
        </div>
        <div class="pc-menu">
          ${ADMIN_MENU.map(([k, label, icon]) => `<div class="s-item ${UI.admin.menu === k ? 'on' : ''}" onclick="Admin.menu('${k}')">${icon}<span>${label}</span>${badgeMap[k] ? `<em class="s-badge">${badgeMap[k]}</em>` : ''}</div>`).join('')}
        </div>
        <div class="pc-foot">货满仓 · 一期建设<br>管理端 PC · v1.0.0</div>
      </aside>
      <div class="pc-main">
        <div class="pc-head">
          <div><h2>${title}</h2><p>${sub}</p></div>
          <div class="pc-user"><span>运营管理员</span><div class="pc-avatar">运</div></div>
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
  <div class="device-hint">管理端 PC · 点击左侧菜单与操作按钮体验完整流程</div>`;
  if (keep) { const nm = wrap.querySelector('.pc-main'); if (nm) nm.scrollTop = oldScroll; }
}
