/* ============================================================
   通用工具 / 路由 / 方案总览
   ============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const money = n => '¥' + Number(n).toLocaleString('zh-CN');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nowText = () => {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

/* ---------------- icons ---------------- */
const I = (paths, cls = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="${cls}">${paths}</svg>`;

const ICONS = {
  home: I('<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  list: I('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
  bell: I('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  user: I('<circle cx="12" cy="7" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/>'),
  users: I('<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M17 11a3 3 0 1 0-1.5-5.6"/><path d="M18 20a5.5 5.5 0 0 0-3-4.9"/>'),
  grid: I('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'),
  check: I('<path d="M20 6 9 17l-5-5"/>'),
  wallet: I('<path d="M3 7h18v12H3z"/><path d="M3 7l3-3h12l3 3"/><path d="M16 13h2"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  back: I('<path d="m15 6-6 6 6 6"/>'),
  arrow: I('<path d="m9 6 6 6-6 6"/>'),
  upload: I('<path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M4 20h16"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  spark: I('<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  box: I('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
  doc: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  phone: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  monitor: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
  empty: I('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 12h6"/>'),
  coin: I('<circle cx="12" cy="12" r="8.5"/><path d="M9 9.5h6M9 13h6M12 9.5V17"/>'),
  shield: I('<path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
  camera: I('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.2"/>')
};

/* ---------------- 状态样式 ---------------- */
const STATUS_CLS = {
  '待支付': 'b-amber', '待派单': 'b-blue', '派单中': 'b-blue', '进行中': 'b-cyan',
  '待验收': 'b-purple', '已完成': 'b-green', '待分配': 'b-amber', '跟进中': 'b-cyan',
  '已成交': 'b-green', '待对账': 'b-amber', '已对账': 'b-green',
  '接单中': 'b-green', '暂停接单': 'b-gray', '待评审': 'b-amber'
};
const badge = s => `<span class="badge ${STATUS_CLS[s] || 'b-gray'}">${esc(s)}</span>`;

/* ---------------- toast / modal ---------------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}
function openModal(title, body, footer) {
  $('#modalBox').innerHTML = `
    <div class="modal-hd"><h3>${title}</h3><button onclick="closeModal()">✕</button></div>
    <div class="modal-bd">${body}</div>
    ${footer ? `<div class="modal-ft">${footer}</div>` : ''}`;
  $('#modal').classList.add('on');
}
function closeModal() {
  $('#modal').classList.remove('on');
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

/* ---------------- 路由 ---------------- */
let CURRENT = 'overview';
function goEnd(name) {
  CURRENT = name;
  $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + name));
  $$('#topnav button').forEach(b => b.classList.toggle('on', b.dataset.end === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'overview') renderOverview();
  if (name === 'client') renderClient();
  if (name === 'designer') renderDesigner();
  if (name === 'admin') renderAdmin();
}
$$('#topnav button').forEach(b => b.addEventListener('click', () => goEnd(b.dataset.end)));

/* ---------------- 方案总览 ---------------- */
const FLOW_STEPS = [
  { no: '①', name: '客户发布需求', desc: '提交需求单与设计图纸，明确诉求', tag: '客户端 H5', end: 'client' },
  { no: '②', name: '平台派单', desc: '设计师抢单 或 平台人工指派订单', tag: '管理端 PC', end: 'admin' },
  { no: '③', name: '设计师接单', desc: '报价、工期确认，双方达成合作', tag: '设计师端 H5', end: 'designer' },
  { no: '④', name: '交付与验收', desc: '按里程碑交付，约定修改轮次', tag: '设计师端 + 客户端', end: 'designer' },
  { no: '⑤', name: '收款结算', desc: '预付款、尾款、月结多种方式', tag: '客户端 + 管理端', end: 'admin' },
  { no: '⑥', name: '数据看板', desc: '订单、业绩、设计师负荷可视化', tag: '管理端 PC', end: 'admin' }
];

const END_CARDS = [
  {
    end: 'client', icon: 'phone', cls: 'blue', title: '客户端 H5', en: 'CLIENT H5',
    features: ['注册登录：微信授权登录，建立用户身份', '发布需求：需求单填写、设计图纸上传', '我的订单：订单列表、状态跟踪、进度查看', '支付与账单：在线支付、账单明细、开票', '消息通知：派单、交付、验收节点推送']
  },
  {
    end: 'designer', icon: 'spark', cls: 'purple', title: '设计师端 H5', en: 'DESIGNER H5',
    features: ['认证入驻：资料提交、资质审核、入驻开通', '接单大厅：抢单与指派任务浏览、承接', '我的任务：任务列表、里程碑进度管理', '成果提交：设计稿上传、修改反馈处理', '收入结算：收入明细、提现与账单查询']
  },
  {
    end: 'admin', icon: 'monitor', cls: 'amber', title: '管理端 PC', en: 'ADMIN CONSOLE',
    features: ['线索池 · 下单客户：线索归集、分配与跟进', '订单与派单：订单管理、抢单与人工指派调度', '设计师管理：资质、等级、负荷与绩效管理', '结算中心：预付款、尾款、月结统一对账', '数据看板：销售数据与经营数据统计分析']
  }
];

function renderOverview() {
  const stepHtml = FLOW_STEPS.map(s => `
    <div class="flow-step" onclick="goEnd('${s.end}')">
      <div class="num">${s.no.replace(/[①②③④⑤⑥]/, m => ['1', '2', '3', '4', '5', '6']['①②③④⑤⑥'.indexOf(m)])}</div>
      <h4>${s.no} ${s.name}</h4>
      <p>${s.desc}</p>
      <span class="tagline">${s.tag}</span>
    </div>`).join('');

  const endHtml = END_CARDS.map(c => `
    <div class="end-card">
      <div class="end-icon ${c.cls}">${ICONS[c.icon]}</div>
      <h3>${c.title} <span class="muted xs">（一期）</span></h3>
      <p class="en">${c.en}</p>
      <ul>${c.features.map(f => `<li>${f}</li>`).join('')}</ul>
      <button class="btn block" onclick="goEnd('${c.end}')">进入 →</button>
    </div>`).join('');

  $('#page-overview').innerHTML = `
    <div class="hero">
      <p class="eyebrow">DESIGNER WORKBENCH · PHASE I BUILD PLAN</p>
      <h1 class="hero-title">设计师工作台 <span>一期建设方案</span></h1>
      <p class="hero-sub">需求发布 · 平台派单 · 接单交付 · 结算看板 · 三端协同</p>
      <div class="hero-bar">
        <button class="btn primary" onclick="goEnd('client')">进入客户端 H5</button>
        <button class="btn" onclick="goEnd('designer')">进入设计师端 H5</button>
        <button class="btn" onclick="goEnd('admin')">进入管理端 PC</button>
        <div class="hero-stats">
          <div><b>6</b><span>步主流程</span></div>
          <div><b>3</b><span>端协同</span></div>
          <div><b>21</b><span>项功能</span></div>
        </div>
      </div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2><i>◆</i>一期业务主流程</h2>
          <p>需求 → 派单 → 接单 → 交付 → 结算 → 看板，跑通从需求发布到收款结算的完整闭环</p>
        </div>
        <span class="muted xs">点击步骤可进入对应端</span>
      </div>
      <div class="flow-grid">${stepHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2><i>◆</i>三端模块切分</h2>
          <p>客户端 H5 · 设计师端 H5 · 管理端 PC，每端 5 项功能</p>
        </div>
      </div>
      <div class="end-grid">${endHtml}</div>
    </div>`;
}
