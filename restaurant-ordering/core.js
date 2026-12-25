/* ============================================================
   灶上鲜 · 通用工具 / 图标 / 数据计算 / 路由 / 方案总览
   ============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtY = n => '¥' + Number(n).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
const fmt2 = n => '¥' + Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pad2 = n => String(n).padStart(2, '0');
const round2 = n => Math.round(n * 100) / 100;
const sum = arr => arr.reduce((a, b) => a + b, 0);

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
  pin: I('<path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  back: I('<path d="m15 6-6 6 6 6"/>'),
  arrow: I('<path d="m9 6 6 6-6 6"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  check: I('<path d="M20 6 9 17l-5-5"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  cart: I('<path d="M3 4h2.2l2.2 11.2a1.6 1.6 0 0 0 1.6 1.3h7.8a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>'),
  fire: I('<path d="M12 3c1 3 4 4.2 4 8a4 4 0 0 1-8 0c0-1.5.7-2.6 1.5-3.5C9 9.5 9 11 10 12c.5-3 1-6 2-9z"/><path d="M6 21h12"/>'),
  tray: I('<path d="M4 13h16a8 8 0 0 1-16 0z"/><path d="M9 8c0-2 1.5-2 1.5-4M14 8c0-1.5 1.2-1.8 1.2-3.5"/><path d="M3 20h18"/>'),
  wallet: I('<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 14.5h2.5"/>'),
  coin: I('<circle cx="12" cy="12" r="8.5"/><path d="M9 9.5h6M9 13h6M12 9.5V17"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  doc: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  layers: I('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>'),
  store: I('<path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6a3 3 0 0 1-5.5 1.4A3 3 0 0 1 12 12a3 3 0 0 1-3.5-.6A3 3 0 0 1 3 10z"/><path d="M9 20v-5h6v5"/>'),
  phoneBig: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  monitor: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
  kds: I('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 8h5M7 11h8M8 17l-2 3M16 17l2 3"/>'),
  empty: I('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 12h6"/>'),
  bellRing: I('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0M2 8a10 10 0 0 1 3-7M22 8a10 10 0 0 0-3-7"/>'),
  receipt: I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h4"/>')
};

/* 菜品分类线稿 */
const ART = {
  '招牌热菜': I('<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M9 8c0-2 1.5-2 1.5-4.5M13.5 8c0-2 1.5-2.5 1.5-4.5"/><path d="M3 20h18"/>'),
  '家常小炒': I('<path d="M3 12h14a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M17 12h4M7 17v3M13 17v3"/><path d="m14 8 5-4"/>'),
  '凉菜': I('<circle cx="12" cy="13" r="7"/><path d="M8 13c1.5-2 6.5-2 8 0M9.5 10.5c1.5-1.5 3.5-1.5 5 0"/>'),
  '汤羹': I('<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M9 8c0-2 1.5-2 1.5-4M14 8c0-1.5 1-1.8 1-3.5"/><path d="M18 5l3 1-3 2"/>'),
  '主食': I('<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M7 12c0-3 2-5 5-5s5 2 5 5"/><path d="M9 17v2M15 17v2"/>'),
  '饮品': I('<path d="M7 8h10l-1.2 12H8.2z"/><path d="M9.5 5h6l-.8 3M12 5V2.5"/><circle cx="10.5" cy="15" r=".8"/><circle cx="13.5" cy="13" r=".8"/>')
};
const art = (dish, cls = '') => `<span class="art c-${dish.category} ${cls}">${ART[dish.category] || ICONS.tray}</span>`;

/* ---------------- 数据计算 ---------------- */
const dishById = id => DB.dishes.find(d => d.id === id);
const tableById = id => DB.tables.find(t => t.id === id);
const orderById = id => DB.orders.find(o => o.id === id);
const activeItems = o => o.items.filter(i => i.status !== '已退菜');
const orderSubtotal = o => sum(activeItems(o).map(i => i.price * i.qty));
const orderTea = o => TEA_FEE * (o.guests || 0);
const orderDue = o => Math.max(0, round2(orderSubtotal(o) + orderTea(o) - (o.discount || 0)));
const orderQty = o => sum(activeItems(o).map(i => i.qty));
const orderDishCount = o => activeItems(o).length;
const tableActiveOrder = tid => DB.orders.find(o => o.tableId === tid && ['就餐中', '待结账'].includes(o.status));
const tableOrders = tid => DB.orders.filter(o => o.tableId === tid).slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
function tableState(tid) {
  const o = tableActiveOrder(tid);
  if (!o) return { key: 'free', label: '空闲', order: null };
  return { key: o.status === '待结账' ? 'wait' : 'dining', label: o.status, order: o };
}

const BADGE_CLS = {
  '就餐中': 'b-rose', '待结账': 'b-amber', '已完成': 'b-green', '已取消': 'b-gray',
  '待接单': 'b-amber', '制作中': 'b-blue', '已出餐': 'b-green', '已退菜': 'b-gray',
  '上架': 'b-green', '已下架': 'b-gray', '已售罄': 'b-red', '空闲': 'b-green', '在岗': 'b-green',
  '微信支付': 'b-green', '支付宝': 'b-blue', '现金': 'b-amber', '银行卡': 'b-purple',
  '招牌': 'b-rose', '人气': 'b-gold'
};
const badge = s => `<span class="badge ${BADGE_CLS[s] || 'b-gray'}">${esc(s)}</span>`;
const itemLabel = st => (st === '已出餐' ? '已上菜' : st);
const itemBadge = i => `<span class="badge ${BADGE_CLS[i.status] || 'b-gray'}">${i.status === '已退菜' ? '已退菜' : itemLabel(i.status)}</span>`;

function kitchenTickets() {
  const list = [];
  DB.orders.forEach(o => {
    if (o.status === '已取消') return;
    const rounds = [...new Set(o.items.filter(i => i.kitchen).map(i => i.round))].sort((a, b) => a - b);
    rounds.forEach(r => {
      const items = o.items.filter(i => i.kitchen && i.round === r && i.status !== '已退菜');
      if (!items.length) return;
      let status = '待接单';
      if (items.every(i => i.status === '已出餐')) status = '已出餐';
      else if (items.some(i => i.status === '制作中' || i.status === '已出餐')) status = '制作中';
      list.push({
        key: o.id + '#' + r, orderId: o.id, round: r, tableId: o.tableId, guests: o.guests, status, items,
        urged: (o.urgeCount || 0) > 0 && o.status === '就餐中', urgeCount: o.urgeCount || 0,
        createdAt: o.createdAt, isToday: o.createdAt.startsWith(APP_TODAY),
        categories: [...new Set(items.map(i => i.category))]
      });
    });
  });
  return list;
}

function nowDateTime() { const d = new Date(); return `${APP_TODAY} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function nowHM() { const d = new Date(); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function nextDailyId(prefix, list, field = 'id', width = 3) {
  const base = prefix + APP_TODAY.replace(/-/g, '');
  let max = 0;
  list.forEach(x => { const v = x[field]; if (typeof v === 'string' && v.startsWith(base)) { const n = parseInt(v.slice(base.length), 10); if (!isNaN(n) && n > max) max = n; } });
  return base + String(max + 1).padStart(width, '0');
}
function activeOrdersByDate(date) {
  const list = DB.orders.filter(o => o.status === '已完成' && o.paidAt && o.paidAt.startsWith(date));
  return { orders: list, revenue: sum(list.map(o => o.paidAmount)), count: list.length, discount: sum(list.map(o => o.discount || 0)) };
}
const REVENUE_DAYS = ['12-19', '12-20', '12-21', '12-22', '12-23', '12-24', '12-25'];
function dayLabel(d) { return d.length === 5 ? `${Number(d.slice(0, 2))}-${d.slice(3)}` : d; }

/* ---------------- toast / modal ---------------- */
let _toastTimer = null;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(_toastTimer); _toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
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
    if ($('#modal') && $('#modal').classList.contains('on')) closeModal();
    if ($('#snap') && $('#snap').classList.contains('on')) closeSnap();
  }
});
function onMask(e) {
  if (e.target && e.target.id === 'modal') closeModal();
  if (e.target && e.target.id === 'snap') closeSnap();
}

/* ---------------- 路由 ---------------- */
let CURRENT = 'overview';
function goEnd(name) {
  CURRENT = name;
  $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + name));
  $$('#topnav button').forEach(b => b.classList.toggle('on', b.dataset.end === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'overview') renderOverview();
  if (name === 'customer') renderCustomer();
  if (name === 'kds') renderKds();
  if (name === 'admin') renderAdmin();
}

/* ---------------- 方案总览 ---------------- */
const FLOW_STEPS = [
  { no: '01', name: '扫码点餐', desc: '顾客选择桌台扫码，按分类选菜、选辣度等规格，加入购物车', tag: '顾客点餐 H5', end: 'customer' },
  { no: '02', name: '后厨接单', desc: '新单实时进入 KDS，厨师接单制作、出餐，催菜自动高亮', tag: '后厨 KDS', end: 'kds' },
  { no: '03', name: '上菜就餐', desc: '热菜按轮次出餐，饮品即时出餐，顾客随时查看每道菜进度', tag: '顾客 H5 + 后厨 KDS', end: 'kds' },
  { no: '04', name: '加菜与退菜', desc: '用餐中随时加菜进入后厨；未制作菜品顾客自助退，已出餐由前台退菜', tag: '顾客 H5 + 商家后台', end: 'customer' },
  { no: '05', name: '结账收银', desc: '顾客发起结账，前台核对账单，支持整单优惠与多种支付方式', tag: '商家后台 PC', end: 'admin' },
  { no: '06', name: '日结报表', desc: '营业额、客单价、支付方式、分类销售与菜品排行自动汇总', tag: '商家后台 PC', end: 'admin' }
];

const END_CARDS = [
  {
    end: 'customer', icon: 'phoneBig', cls: '', title: '顾客点餐 H5', en: 'CUSTOMER ORDERING H5',
    features: [
      ['扫码选桌', '当前桌台一键切换，多桌演示互不影响'],
      ['分类点餐', '招牌热菜 / 小炒 / 凉菜 / 汤羹 / 主食 / 饮品，选规格加购'],
      ['加菜退菜', '用餐中随时加菜，待接单菜品可自助退菜'],
      ['进度与账单', '每道菜待接单 / 制作中 / 已上菜状态，茶位费与合计清晰'],
      ['催菜与评价', '一键催菜后厨高亮提醒，餐后五星评价与再次下单']
    ]
  },
  {
    end: 'kds', icon: 'kds', cls: 'gold', title: '后厨 KDS 大屏', en: 'KITCHEN DISPLAY',
    features: [
      ['三列分区', '待接单 / 制作中 / 已出餐，一屏看清后厨节奏'],
      ['一键流转', '接单制作、出餐两步操作，新单桌号与轮次醒目'],
      ['加菜与催菜', '加菜标注轮次，催菜单红框高亮置顶'],
      ['分类筛选', '按热菜 / 小炒 / 凉菜 / 汤羹 / 主食筛选工单'],
      ['实时联动', '出餐后顾客端状态同步，已退菜自动从工单消失']
    ]
  },
  {
    end: 'admin', icon: 'monitor', cls: 'ink', title: '商家后台 PC', en: 'MERCHANT CONSOLE',
    features: [
      ['数据看板', '今日营业额、订单、桌台占用、待结账与菜品排行'],
      ['桌台管理', '桌台状态一屏掌握，开台点餐 / 代客加菜 / 结账'],
      ['订单管理', '订单明细、已出餐退菜、整单优惠与多渠道收款'],
      ['菜品管理', '菜品上下架、沽清（售罄）切换、规格与价格维护'],
      ['日结报表', '近 7 日营业日报、支付方式占比、分类销售构成']
    ]
  }
];

const VALUE_CARDS = [
  { icon: 'grid', title: '一桌一码', desc: '顾客自己点、自己加菜，减少服务员来回跑，出错少。' },
  { icon: 'kds', title: '后厨不丢单', desc: '下单即进 KDS，接单/出餐一键流转，催菜立刻高亮。' },
  { icon: 'receipt', title: '账单实时算', desc: '茶位费、加菜、退菜、优惠自动计入账单，结账不扯皮。' },
  { icon: 'chart', title: '日结一目了然', desc: '营业额、客单价、支付方式与菜品排行每天自动汇总。' }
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
      <p class="eyebrow">ZHAO SHANG XIAN · SCAN ORDER &amp; KITCHEN DISPLAY</p>
      <h1 class="hero-title">灶上鲜 <em>·</em> 扫码点餐与后厨系统
        <span class="thin">现炒小馆 / 湘菜馆 / 中式正餐 · 顾客 H5 + 后厨 KDS + 商家后台</span>
      </h1>
      <p class="hero-sub">顾客扫桌台码点餐，下单直达后厨大屏；加菜、退菜、催菜、结账、日结在同一条链路上跑通。让前厅少跑腿，后厨不丢单，老板每天看清账。</p>
      <div class="hero-bar">
        <button class="btn primary" onclick="goEnd('customer')">进入顾客点餐 H5</button>
        <button class="btn gold" onclick="goEnd('kds')">进入后厨 KDS 大屏</button>
        <button class="btn" onclick="goEnd('admin')">进入商家后台 PC</button>
        <div class="hero-stats">
          <div><b>6</b><span>步主流程</span></div>
          <div><b>3</b><span>端协同</span></div>
          <div><b>15</b><span>项功能</span></div>
        </div>
      </div>
      <div class="hero-tags">
        <span>中式正餐</span><span>现炒小馆</span><span>湘菜 / 川菜</span><span>火锅烧烤</span><span>茶饮烘焙</span><span>连锁门店</span>
      </div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>一期业务主流程</h2>
          <p>扫码点餐 → 后厨接单 → 上菜就餐 → 加菜退菜 → 结账收银 → 日结报表</p>
        </div>
        <span class="muted xs">点击步骤可进入对应端</span>
      </div>
      <div class="flow-grid">${stepHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>三端功能切分</h2>
          <p>顾客点餐、后厨出餐、前台收银，三块屏各司其职</p>
        </div>
      </div>
      <div class="end-grid">${endHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>核心价值</h2>
          <p>围绕小餐饮最常发生的四件事：点餐、出餐、结账、算账</p>
        </div>
      </div>
      <div class="value-grid">${valueHtml}</div>
    </div>`;
}
