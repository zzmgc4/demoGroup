/* ============================================================
   货满仓 · 通用工具 / 图标 / 路由 / 方案总览
   ============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtY = n => '¥' + Number(n).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
const pad2 = n => String(n).padStart(2, '0');

/* ---------------- 图标 ---------------- */
const I = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const ICONS = {
  home: I('<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  grid: I('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
  list: I('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
  user: I('<circle cx="12" cy="7.5" r="3.6"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>'),
  users: I('<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16.5 11a2.8 2.8 0 1 0-1.4-5.2"/><path d="M18 20a5.2 5.2 0 0 0-2.8-4.6"/>'),
  bell: I('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  search: I('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  cart: I('<path d="M3 4h2.2l2.2 11.2a1.6 1.6 0 0 0 1.6 1.3h7.8a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>'),
  back: I('<path d="m15 6-6 6 6 6"/>'),
  arrow: I('<path d="m9 6 6 6-6 6"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  minus: I('<path d="M5 12h14"/>'),
  check: I('<path d="M20 6 9 17l-5-5"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  truck: I('<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3.5V16h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'),
  box: I('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
  wallet: I('<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 14.5h2.5"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  layers: I('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>'),
  store: I('<path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6a3 3 0 0 1-5.5 1.4A3 3 0 0 1 12 12a3 3 0 0 1-3.5-.6A3 3 0 0 1 3 10z"/><path d="M9 20v-5h6v5"/>'),
  shield: I('<path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
  doc: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  phone: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  monitor: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
  spark: I('<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>'),
  coin: I('<circle cx="12" cy="12" r="8.5"/><path d="M9 9.5h6M9 13h6M12 9.5V17"/>'),
  empty: I('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 12h6"/>'),
  trash: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  chevR: I('<path d="m9 6 6 6-6 6"/>')
};

/* 品类线稿插画（商品缩略图） */
const ART = {
  '饮品': I('<path d="M8.5 7.5h7L15 20H9z"/><path d="M8.5 7.5 9.6 4h4.8l1.1 3.5"/><path d="M10 11.5h4M10.3 15h3.4"/>'),
  '零食': I('<path d="M7 6.5c1.2-1 2.4-1 3.6 0s2.4 1 3.5 0 2.4-1 3.4 0l-1 13.5H8z"/><path d="M9.5 11h5M9.5 14.5h3"/>'),
  '粮油': I('<path d="M8 7c2-1.6 6-1.6 8 0v12.5H8z"/><path d="M8 7c1 1.4 2.5 2 4 2s3-.6 4-2"/><path d="M10 11.5h4"/>'),
  '乳品': I('<path d="M7 9.5 9.2 4.5h5.6L17 9.5V19H7z"/><path d="M9.2 4.5 8 9.5M14.8 4.5 16 9.5M7 9.5h10"/><path d="M10 13h4"/>'),
  '日化': I('<path d="M9 8h6v11H9z"/><path d="M10 8V5.5h4V8"/><path d="M12 5.5V4h3.5"/><path d="M11 11.5h2"/>')
};
const art = (p, cls = '') => `<span class="art c-${p.category} ${cls}">${ART[p.category] || ICONS.box}</span>`;

/* ---------------- 数据计算 ---------------- */
const custById = id => DB.customers.find(c => c.id === id);
const prodById = id => DB.products.find(p => p.id === id);
const currentCustomer = () => custById(DB.customerId);
const priceFor = (p, c) => (p.prices && p.prices[c.level] != null ? p.prices[c.level] : p.prices['普通']);
const orderAmount = o => o.items.reduce((s, i) => s + i.qty * i.price, 0);
const orderQty = o => o.items.reduce((s, i) => s + i.qty, 0);
const billOrders = b => b.orderIds.map(id => DB.orders.find(o => o.id === id)).filter(Boolean);
const billAmount = b => billOrders(b).reduce((s, o) => s + orderAmount(o), 0);
const custBills = cid => DB.bills.filter(b => b.customerId === cid);
const custUnpaid = cid => custBills(cid).filter(b => b.status === '待回款').reduce((s, b) => s + billAmount(b), 0);
const custOrders = cid => DB.orders.filter(o => o.customerId === cid);
const prodName = id => { const p = prodById(id); return p ? p.name : id; };
const prodSpec = id => { const p = prodById(id); return p ? `${p.spec}` : ''; };

const BADGE_CLS = {
  '待审核': 'b-amber', '待发货': 'b-blue', '配送中': 'b-purple', '已完成': 'b-green', '已取消': 'b-gray',
  '待回款': 'b-amber', '已回款': 'b-green', '未开票': 'b-gray', '已开票': 'b-green',
  '在售': 'b-green', '已下架': 'b-gray', '金卡': 'b-amber', '银卡': 'b-blue', '普通': 'b-gray',
  '月结 30 天': 'b-blue', '现结': 'b-amber'
};
const badge = s => `<span class="badge ${BADGE_CLS[s] || 'b-gray'}">${esc(s)}</span>`;

function stockInfo(p) {
  if (p.stock <= 0) return { text: '缺货', cls: 'b-red' };
  if (p.stock <= p.safeStock) return { text: '库存预警', cls: 'b-red' };
  if (p.stock <= p.safeStock * 1.5) return { text: '偏低', cls: 'b-amber' };
  return { text: '正常', cls: 'b-green' };
}

function nowDateTime() {
  const d = new Date();
  return `${APP_TODAY} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function nowShort() {
  const d = new Date();
  return `${APP_TODAY.slice(5, 7)}-${APP_TODAY.slice(8, 10)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function nextDailyId(prefix, list, field = 'id', width = 2) {
  const base = prefix + APP_TODAY.replace(/-/g, '');
  let max = 0;
  list.forEach(x => {
    const v = x[field];
    if (typeof v === 'string' && v.startsWith(base)) {
      const n = parseInt(v.slice(base.length), 10);
      if (!isNaN(n) && n > max) max = n;
    }
  });
  return base + String(max + 1).padStart(width, '0');
}

/* ---------------- toast / modal ---------------- */
let _toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}
function openModal(title, body, footer, wide) {
  $('#modalBox').className = 'modal-box' + (wide ? ' wide' : '');
  $('#modalBox').innerHTML = `
    <div class="modal-hd"><h3>${title}</h3><button type="button" onclick="closeModal()">✕</button></div>
    <div class="modal-bd">${body}</div>
    ${footer ? `<div class="modal-ft">${footer}</div>` : ''}`;
  $('#modal').classList.add('on');
}
function closeModal() { $('#modal').classList.remove('on'); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#modal').classList.contains('on')) closeModal();
    if ($('#snap').classList.contains('on') && typeof closeSnap === 'function') closeSnap();
  }
});
document.addEventListener('click', e => {
  if (e.target && e.target.id === 'modal') closeModal();
  if (e.target && e.target.id === 'snap') { if (typeof closeSnap === 'function') closeSnap(); }
});

/* ---------------- 路由 ---------------- */
let CURRENT = 'overview';
function goEnd(name) {
  CURRENT = name;
  $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + name));
  $$('#topnav button').forEach(b => b.classList.toggle('on', b.dataset.end === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'overview') renderOverview();
  if (name === 'customer') renderCustomer();
  if (name === 'admin') renderAdmin();
}

/* ---------------- 方案总览 ---------------- */
const FLOW_STEPS = [
  { no: '01', name: '商品上架', desc: '按普通 / 银卡 / 金卡三档设置价格，维护规格与安全库存', tag: '管理端 PC · 商品与价格', end: 'admin' },
  { no: '02', name: '客户下单', desc: '客户在 H5 看等级价、加购物车，选择配送日期与结算方式', tag: '客户端订货 H5', end: 'customer' },
  { no: '03', name: '订单审核', desc: '后台核对库存与信用额度，审核通过进入配货队列', tag: '管理端 PC · 订单管理', end: 'admin' },
  { no: '04', name: '拣货发货', desc: '登记物流单号完成出库，库存自动扣减并留下流水', tag: '管理端 PC · 库存联动', end: 'admin' },
  { no: '05', name: '收货确认', desc: '客户看到物流进度，收货后订单完成，状态全程可查', tag: '客户端订货 H5', end: 'customer' },
  { no: '06', name: '对账回款', desc: '月结 / 现结自动进入对账单，登记回款后核销应收', tag: '管理端 PC · 对账中心', end: 'admin' }
];

const END_CARDS = [
  {
    end: 'customer', icon: 'phone', cls: '', title: '客户端订货 H5', en: 'CUSTOMER ORDERING H5',
    features: [
      ['商品订货', '按客户等级自动展示专属价，支持分类与搜索'],
      ['购物车下单', '选配送日期、月结或现结，备注送货要求'],
      ['订单跟踪', '待审核 / 待发货 / 配送中 / 已完成全程可查'],
      ['对账单', '返回待回款金额、账期与到期日'],
      ['消息通知', '订单审核、发货物流、账单生成及时提醒']
    ]
  },
  {
    end: 'admin', icon: 'monitor', cls: 'amber', title: '管理端 PC', en: 'ADMIN CONSOLE',
    features: [
      ['数据看板', '今日订单、本月销售额、待回款与库存预警'],
      ['订单管理', '审核、发货、物流登记，联动库存与应收'],
      ['商品与价格', '三档价格、上下架、新增商品与安全库存'],
      ['客户管理', '客户等级、信用额度、应收与历史订单'],
      ['库存管理', '入库登记、订单出库、库存流水与预警'],
      ['对账中心', '月结对账单、回款登记、开票状态管理']
    ]
  }
];

const VALUE_CARDS = [
  { icon: 'cart', title: '客户自己下单', desc: '微信里就能看价、加购、下单，减少电话和微信报单的错漏。' },
  { icon: 'layers', title: '等级价自动算', desc: '普通、银卡、金卡三档价格，按客户等级自动带出，不用人工改价。' },
  { icon: 'box', title: '库存实时联动', desc: '审核看库存，发货自动扣减，低于安全库存立刻预警。' },
  { icon: 'wallet', title: '账期对账清楚', desc: '月结订单自动归集对账单，回款核销后额度实时释放。' }
];

function renderOverview() {
  const stepHtml = FLOW_STEPS.map(s => `
    <div class="flow-step" onclick="goEnd('${s.end}')">
      <div class="num">${s.no}</div>
      <h4>${s.name}</h4>
      <p>${s.desc}</p>
      <span class="tagline">${s.tag}</span>
    </div>`).join('');

  const endHtml = END_CARDS.map(c => `
    <div class="end-card">
      <div class="end-head">
        <div class="end-icon ${c.cls}">${ICONS[c.icon]}</div>
        <div>
          <h3>${c.title}</h3>
          <p class="en">${c.en}</p>
        </div>
      </div>
      <ul>${c.features.map(([b, d]) => `<li><span><b>${b}</b>${d}</span></li>`).join('')}</ul>
      <button class="btn block" onclick="goEnd('${c.end}')">进入${c.title} →</button>
    </div>`).join('');

  const valueHtml = VALUE_CARDS.map(v => `
    <div class="value-card">
      <div class="vi">${ICONS[v.icon]}</div>
      <h4>${v.title}</h4>
      <p>${v.desc}</p>
    </div>`).join('');

  $('#page-overview').innerHTML = `
    <div class="hero">
      <p class="eyebrow">HUOMANCANG · B2B ORDERING &amp; INVENTORY</p>
      <h1 class="hero-title">货满仓
        <span class="thin">经销商订货与进销存 · 客户端 H5 + 管理端 PC</span>
      </h1>
      <p class="hero-sub">让下游门店自己看价下单，让订单、库存、账期对账在同一条链路上跑通。从客户下单到回款核销，六步闭环，一屏掌握。</p>
      <div class="hero-bar">
        <button class="btn primary" onclick="goEnd('customer')">进入客户端订货 H5</button>
        <button class="btn" onclick="goEnd('admin')">进入管理端 PC</button>
        <div class="hero-stats">
          <div><b>6</b><span>步主流程</span></div>
          <div><b>2</b><span>端协同</span></div>
          <div><b>11</b><span>项功能</span></div>
        </div>
      </div>
      <div class="hero-tags">
        <span>快消品经销</span><span>食品酒水</span><span>五金建材</span><span>农资农贸</span><span>汽配批发</span><span>母婴日用</span><span>中央厨房</span>
      </div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>一期业务主流程</h2>
          <p>商品上架 → 客户下单 → 订单审核 → 拣货发货 → 收货确认 → 对账回款</p>
        </div>
        <span class="muted xs">点击步骤可进入对应端</span>
      </div>
      <div class="flow-grid">${stepHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>两端功能切分</h2>
          <p>客户端订货 H5 让客户自己下单，管理端 PC 把订单、库存、账目管清楚</p>
        </div>
      </div>
      <div class="end-grid">${endHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>核心价值</h2>
          <p>围绕经销商每天真实发生的四件事：接单、算价、发货、对账</p>
        </div>
      </div>
      <div class="value-grid">${valueHtml}</div>
    </div>`;
}
