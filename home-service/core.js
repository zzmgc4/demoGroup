/* ============================================================
   百帮到家 · 通用工具 / 图标 / 数据计算 / 路由 / 方案总览
   ============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtY = n => '¥' + Number(n).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
const pad2 = n => String(n).padStart(2, '0');
const round2 = n => Math.round(n * 100) / 100;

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
  shield: I('<path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  calendar: I('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  phone: I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  truck: I('<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3.5V16h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'),
  box: I('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
  wallet: I('<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 14.5h2.5"/>'),
  coin: I('<circle cx="12" cy="12" r="8.5"/><path d="M9 9.5h6M9 13h6M12 9.5V17"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  layers: I('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>'),
  upload: I('<path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M4 20h16"/>'),
  empty: I('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 12h6"/>'),
  star: I('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  phoneBig: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  monitor: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
  spark: I('<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>'),
  doc: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  cash: I('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/>')
};

/* 品类线稿插画 */
const ART = {
  '家电维修': I('<path d="M14.7 6.3a4.2 4.2 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4.2 4.2 0 0 0 5.4-5.4l-2.4 2.4-2.5-2.5z"/>'),
  '家电清洗': I('<rect x="7" y="9" width="10" height="11" rx="2"/><path d="M10 9V5h4v4"/><path d="M10.5 13h3M10.5 16h2"/><circle cx="18" cy="5.5" r="1.2"/><circle cx="20" cy="9" r=".8"/>'),
  '水电安装': I('<path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/><path d="m13.2 9.5-2.6 4h3l-1.2 3.5"/>'),
  '管道疏通': I('<path d="M4 9h6a3 3 0 0 1 3 3v1a3 3 0 0 0 3 3h4"/><path d="M4 6v6M20 13v6"/><path d="M8 6h4"/>'),
  '保洁收纳': I('<path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M5 19c2-1.8 4-1.8 6 0s4 1.8 6 0"/>'),
  '开锁换锁': I('<rect x="5.5" y="11" width="13" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 6.7-1.4"/><path d="M12 15v2"/>')
};
const art = (svc, cls = '') => `<span class="art c-${svc.category} ${cls}">${ART[svc.category] || ICONS.box}</span>`;

/* ---------------- 数据计算 ---------------- */
const userById = id => DB.users.find(u => u.id === id);
const workerById = id => DB.workers.find(w => w.id === id);
const serviceById = id => DB.services.find(s => s.id === id);
const currentUser = () => userById(DB.userId);
const currentWorker = () => workerById(DB.workerId);
const orderBase = o => { const s = serviceById(o.serviceId); return s ? s.price * (o.qty || 1) : 0; };
const orderAddons = o => (o.addons || []).reduce((sum, a) => sum + Number(a.amount || 0), 0);
const orderTotal = o => round2(orderBase(o) + orderAddons(o));
const workerLoad = id => DB.orders.filter(o => o.workerId === id && ['待接单', '待上门', '服务中'].includes(o.status)).length;
const userActiveOrders = uid => DB.orders.filter(o => o.userId === uid && !['已完成', '已取消'].includes(o.status));
const workerActiveOrders = wid => DB.orders.filter(o => o.workerId === wid && ['待接单', '待上门', '服务中'].includes(o.status));
const unreadCount = () => DB.messages.filter(m => !m.read).length;

function workerStats(wid) {
  const entries = DB.settlements.filter(s => s.workerId === wid);
  const settled = round2(entries.filter(s => s.status === '已结算').reduce((a, s) => a + s.income, 0));
  const pending = round2(entries.filter(s => s.status === '待结算').reduce((a, s) => a + s.income, 0));
  const withdrawn = round2(DB.withdrawals.filter(w => w.workerId === wid).reduce((a, w) => a + w.amount, 0));
  const month = round2(entries.filter(s => { const o = DB.orders.find(x => x.id === s.orderId); return o && o.paidAt && o.paidAt.startsWith('2026-12'); }).reduce((a, s) => a + s.income, 0));
  return { settled, pending, withdrawn, available: round2(settled - withdrawn), month };
}

const BADGE_CLS = {
  '待派单': 'b-amber', '待接单': 'b-blue', '待上门': 'b-cyan', '服务中': 'b-purple', '待验收': 'b-rose', '已完成': 'b-green', '已取消': 'b-gray',
  '待结算': 'b-amber', '已结算': 'b-green', '已到账': 'b-green', '待结算收入': 'b-amber',
  '接单中': 'b-green', '休息中': 'b-gray', '已认证': 'b-green', '审核中': 'b-amber',
  '上架': 'b-green', '已下架': 'b-gray', 'L4 金牌': 'b-amber', 'L3 银牌': 'b-blue', 'L2 铜牌': 'b-cyan', 'L1 新手': 'b-gray'
};
const badge = s => `<span class="badge ${BADGE_CLS[s] || 'b-gray'}">${esc(s)}</span>`;
function badgeCls(s) { return BADGE_CLS[s] || 'b-gray'; }

function starsHtml(n) {
  let h = '<span class="stars">';
  for (let i = 1; i <= 5; i++) h += i <= n ? '★' : '<span class="off">★</span>';
  return h + '</span>';
}

function timelineOf(o) {
  const w = o.workerId ? workerById(o.workerId) : null;
  const items = [
    { title: '提交预约', desc: o.createdAt, done: true },
    { title: '平台派单', desc: o.assignedAt ? `${o.assignedAt} · ${o.dispatchMode === '抢单' ? '师傅抢单' : '人工指派'}${w ? ' · ' + w.name : ''}` : '等待平台派单', done: !!o.assignedAt },
    { title: '师傅接单', desc: o.acceptedAt ? `${o.acceptedAt} · ${w ? w.name : ''}已接单` : (o.status === '待接单' ? '等待师傅确认接单' : '—'), done: !!o.acceptedAt },
    { title: '上门签到', desc: o.signedAt ? `${o.signedAt} · 师傅已到达并开始服务` : '—', done: !!o.signedAt },
    { title: '完工提交', desc: o.finishedAt ? `${o.finishedAt} · 等待用户验收` : '—', done: !!o.finishedAt },
    { title: '验收支付', desc: o.paidAt ? `${o.paidAt} · ${o.payMethod} ${fmtY(o.paid)}` : '—', done: !!o.paidAt }
  ];
  if (o.status === '已取消') return [{ title: '提交预约', desc: o.createdAt, done: true }, { title: '订单已取消', desc: o.cancelReason || '用户取消预约', done: true }];
  return items;
}

function nowDateTime() { const d = new Date(); return `${APP_TODAY} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function nowShort() { const d = new Date(); return `${APP_TODAY.slice(5, 7)}-${APP_TODAY.slice(8, 10)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function addDays(dateStr, days) { const d = new Date(dateStr + 'T00:00:00'); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function nextDailyId(prefix, list, field = 'id', width = 2) {
  const base = prefix + APP_TODAY.replace(/-/g, '');
  let max = 0;
  list.forEach(x => { const v = x[field]; if (typeof v === 'string' && v.startsWith(base)) { const n = parseInt(v.slice(base.length), 10); if (!isNaN(n) && n > max) max = n; } });
  return base + String(max + 1).padStart(width, '0');
}
function notifyUser(o, type, text) {
  if (o.userId !== DB.userId) return;
  DB.messages.unshift({ id: 'm' + Date.now(), type, text, time: nowShort(), read: false });
}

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
  if (name === 'user') renderUser();
  if (name === 'worker') renderWorker();
  if (name === 'admin') renderAdmin();
}

/* ---------------- 方案总览 ---------------- */
const FLOW_STEPS = [
  { no: '01', name: '用户预约下单', desc: '选择服务、上门时间与地址，描述故障或需求', tag: '用户端 H5', end: 'user' },
  { no: '02', name: '平台派单 / 抢单', desc: '调度人工指派师傅，或由空闲师傅在抢单大厅接单', tag: '管理端 PC + 师傅端', end: 'admin' },
  { no: '03', name: '师傅接单', desc: '师傅确认接单，用户可查看师傅资质、评分与联系方式', tag: '师傅端 H5', end: 'worker' },
  { no: '04', name: '上门签到', desc: '师傅到达服务地址签到，服务过程与现场加项全程留痕', tag: '师傅端 H5', end: 'worker' },
  { no: '05', name: '完工验收', desc: '师傅提交完工说明，用户核对费用明细后确认验收', tag: '用户端 + 师傅端', end: 'user' },
  { no: '06', name: '结算评价', desc: '用户在线支付并评价，平台按 80% 结算师傅收入', tag: '管理端 PC + 师傅端', end: 'admin' }
];

const END_CARDS = [
  {
    end: 'user', icon: 'phoneBig', cls: '', title: '用户端 H5', en: 'CUSTOMER H5',
    features: [
      ['服务预约', '按分类找服务，查看价格、服务内容与质保'],
      ['上门预约', '选上门时间、填写需求并上传现场照片'],
      ['订单跟踪', '待派单 / 待接单 / 待上门 / 服务中 / 待验收全程可查'],
      ['验收支付', '核对服务费与现场加项，在线支付后完成'],
      ['评价售后', '五星评价、联系师傅、再来一单与消息通知']
    ]
  },
  {
    end: 'worker', icon: 'spark', cls: 'navy', title: '师傅端 H5', en: 'WORKER H5',
    features: [
      ['抢单大厅', '查看待派单订单，按分类筛选，一键抢单'],
      ['接单管理', '接收指派、确认接单或拒单'],
      ['上门签到', '到达地址签到，开始服务计时'],
      ['现场加项', '现场添加配件/高空作业等费用，完工提交'],
      ['收入提现', '收入明细、待结算金额、提现到微信零钱']
    ]
  },
  {
    end: 'admin', icon: 'monitor', cls: 'gold', title: '管理端 PC', en: 'DISPATCH CONSOLE',
    features: [
      ['数据看板', '今日订单、成交额、待派单与在线师傅一屏掌握'],
      ['订单调度', '按状态筛选、人工指派/改派、查看订单全程时间线'],
      ['师傅管理', '资质、等级、负荷、评分与接单状态管理'],
      ['服务与定价', '服务上下架、价格与质保维护'],
      ['结算管理', '完工订单按 20% 抽佣结算，师傅收入到账']
    ]
  }
];

const VALUE_CARDS = [
  { icon: 'layers', title: '派单双模式', desc: '平台人工指派兜底，抢单大厅提升响应速度，急单不积压。' },
  { icon: 'shield', title: '服务全程留痕', desc: '接单、签到、加项、完工、验收每一步都有时间与记录。' },
  { icon: 'cash', title: '验收后再付款', desc: '用户核对费用明细再支付，平台按 20% 抽佣统一结算。' },
  { icon: 'star', title: '评价反哺派单', desc: '评分、准时率与负荷清晰可见，好师傅接到更多单。' }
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
      <p class="eyebrow">BAIBANG HOME SERVICE · DISPATCH PLATFORM</p>
      <h1 class="hero-title">百帮到家
        <span class="thin">家政 / 维修上门服务派单平台 · 用户端 + 师傅端 + 管理端</span>
      </h1>
      <p class="hero-sub">用户在线预约，平台统一派单，师傅抢单上门，服务完成验收后再付款。订单、师傅、定价、结算在同一条链路上跑通，每一步都有记录。</p>
      <div class="hero-bar">
        <button class="btn primary" onclick="goEnd('user')">进入用户端 H5</button>
        <button class="btn navy" onclick="goEnd('worker')">进入师傅端 H5</button>
        <button class="btn" onclick="goEnd('admin')">进入管理端 PC</button>
        <div class="hero-stats">
          <div><b>6</b><span>步主流程</span></div>
          <div><b>3</b><span>端协同</span></div>
          <div><b>15</b><span>项功能</span></div>
        </div>
      </div>
      <div class="hero-tags">
        <span>家政保洁</span><span>家电维修</span><span>家电清洗</span><span>水电安装</span><span>管道疏通</span><span>开锁换锁</span><span>本地生活服务</span>
      </div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>一期业务主流程</h2>
          <p>用户预约 → 平台派单/抢单 → 师傅接单 → 上门签到 → 完工验收 → 结算评价</p>
        </div>
        <span class="muted xs">点击步骤可进入对应端</span>
      </div>
      <div class="flow-grid">${stepHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>三端功能切分</h2>
          <p>用户下单、师傅上门、平台调度，每端只做自己最需要的事</p>
        </div>
      </div>
      <div class="end-grid">${endHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>核心价值</h2>
          <p>围绕本地生活服务最常发生的四件事：派单、留痕、收款、口碑</p>
        </div>
      </div>
      <div class="value-grid">${valueHtml}</div>
    </div>`;
}
