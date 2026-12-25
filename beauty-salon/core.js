/* ============================================================
   悦颜美业 · 通用工具 / 图标 / 数据计算 / 路由 / 方案总览
   ============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtY = n => '¥' + Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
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
  shield: I('<path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  calendar: I('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  phone: I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  wallet: I('<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 14.5h2.5"/>'),
  coin: I('<circle cx="12" cy="12" r="8.5"/><path d="M9 9.5h6M9 13h6M12 9.5V17"/>'),
  gift: I('<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M12 9v11M3.5 13h17"/><path d="M12 9C10.5 5 6 5 6 7.5 6 9 8.5 9 12 9zM12 9c1.5-4 6-4 6-1.5C18 9 15.5 9 12 9z"/>'),
  card: I('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9.5h18M7 14h4"/>'),
  doc: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  spark: I('<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>'),
  star: I('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  heart: I('<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  layers: I('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>'),
  store: I('<path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6a3 3 0 0 1-5.5 1.4A3 3 0 0 1 12 12a3 3 0 0 1-3.5-.6A3 3 0 0 1 3 10z"/><path d="M9 20v-5h6v5"/>'),
  phoneBig: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  monitor: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
  empty: I('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 12h6"/>'),
  diamond: I('<path d="m6 4-3 5 9 11 9-11-3-5z"/><path d="M3 9h18M9 4l3 16M15 4l-3 16"/>')
};

/* 品类线稿 */
const ART = {
  '皮肤管理': I('<path d="M12 3s5 5.2 5 9a5 5 0 0 1-10 0c0-3.8 5-9 5-9z"/><path d="m9.6 12 1.7 1.7 3.2-3.4"/>'),
  '美甲': I('<path d="M9 9h6v10.5H9z"/><path d="M10.5 9V6h3v3"/><path d="M11 3.5h2V6h-2z"/><path d="M9 12.5h6"/>'),
  '美睫': I('<path d="M3 12c2.5-4 6-6 9-6s6.5 2 9 6c-2.5 4-6 6-9 6s-6.5-2-9-6z"/><circle cx="12" cy="12" r="2.6"/><path d="M6.2 6.6 5.2 4.6M12 5.6V3.2M17.8 6.6l1-2"/>'),
  '美发': I('<circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.6 8.4 20 17M8.6 15.6 20 7"/>'),
  '身体护理': I('<path d="M12 20c-5-1.5-8-5-8-9 3 0 5 1 6.5 2.5C10 9 11 5.5 12 3c1 2.5 2 6 1.5 10.5C15 12 17 11 20 11c0 4-3 7.5-8 9z"/>')
};
const art = (svc, cls = '') => `<span class="art c-${svc.category} ${cls}">${ART[svc.category] || ICONS.spark}</span>`;

/* ---------------- 数据计算 ---------------- */
const memberById = id => DB.members.find(m => m.id === id);
const staffById = id => DB.staff.find(s => s.id === id);
const serviceById = id => DB.services.find(s => s.id === id);
const currentMember = () => memberById(DB.memberId);
const isMemberPrice = m => m.level !== '普通会员';
const priceFor = (m, s) => (isMemberPrice(m) ? s.memberPrice : s.price);
const memberCards = mid => DB.cards.filter(c => c.memberId === mid);
const activeCardCount = mid => memberCards(mid).filter(c => c.total - c.used > 0).length;
const memberTx = mid => DB.transactions.filter(t => t.memberId === mid).slice().sort((a, b) => (b.time > a.time ? 1 : -1));
const memberAppts = mid => DB.appointments.filter(a => a.memberId === mid).slice().sort((a, b) => ((b.date + b.time) > (a.date + a.time) ? 1 : -1));
const availCard = (mid, sid) => DB.cards.find(c => c.memberId === mid && c.serviceId === sid && c.total - c.used > 0 && c.expire >= APP_TODAY);
const staffForService = s => DB.staff.filter(t => t.skills.includes(s.category));
const isSlotTaken = (staffId, date, time, exceptId) => !!staffId && DB.appointments.some(a => a.staffId === staffId && a.date === date && a.time === time && !['已完成', '已取消'].includes(a.status) && a.id !== exceptId);
const unreadCount = () => DB.messages.filter(m => !m.read).length;

const BOOK_DATES = [
  { v: '2026-12-25', d: '12-25', w: '今天' },
  { v: '2026-12-26', d: '12-26', w: '明天' },
  { v: '2026-12-27', d: '12-27', w: '周日' },
  { v: '2026-12-28', d: '12-28', w: '周一' },
  { v: '2026-12-29', d: '12-29', w: '周二' }
];

const BADGE_CLS = {
  '待确认': 'b-amber', '已确认': 'b-blue', '服务中': 'b-gold', '已完成': 'b-green', '已取消': 'b-gray',
  '金卡会员': 'b-gold', '银卡会员': 'b-purple', '普通会员': 'b-gray',
  '在岗': 'b-green', '休息': 'b-gray', '上架': 'b-green', '已下架': 'b-gray',
  '首席': 'b-gold', '高级': 'b-rose', '资深': 'b-purple',
  '会员余额': 'b-rose', '次卡': 'b-purple', '微信支付': 'b-green', '支付宝': 'b-blue', '现金': 'b-amber',
  '充值': 'b-gold', '消费': 'b-rose'
};
const badge = s => `<span class="badge ${BADGE_CLS[s] || 'b-gray'}">${esc(s)}</span>`;

function starsHtml(n) {
  let h = '<span class="stars">';
  for (let i = 1; i <= 5; i++) h += i <= n ? '★' : '<span class="off">★</span>';
  return h + '</span>';
}

function apptTimeline(o) {
  const t = staffById(o.staffId);
  return [
    { title: '提交预约', desc: o.createdAt, done: true },
    { title: '门店确认', desc: o.confirmedAt ? `${o.confirmedAt} · 门店已确认` : '等待门店确认', done: !!o.confirmedAt },
    { title: '到店服务', desc: o.checkedInAt ? `${o.checkedInAt} · 已到店，由${t ? t.name : '技师'}服务` : '—', done: !!o.checkedInAt },
    { title: '服务完成', desc: o.finishedAt ? `${o.finishedAt} · ${o.payMethod || '到店结算'} ${fmtY(o.amount)}` : '—', done: !!o.finishedAt },
    { title: '评价', desc: o.rating ? `已评价 ${o.rating} 星` : (o.status === '已完成' ? '等待评价' : '—'), done: !!o.rating }
  ];
}

/* ---------------- 时间 / 编号 ---------------- */
function nowDateTime() { const d = new Date(); return `${APP_TODAY} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function nowShort() { const d = new Date(); return `${APP_TODAY.slice(5, 7)}-${APP_TODAY.slice(8, 10)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function nextDailyId(prefix, list, field = 'id', width = 2) {
  const base = prefix + APP_TODAY.replace(/-/g, '');
  let max = 0;
  list.forEach(x => { const v = x[field]; if (typeof v === 'string' && v.startsWith(base)) { const n = parseInt(v.slice(base.length), 10); if (!isNaN(n) && n > max) max = n; } });
  return base + String(max + 1).padStart(width, '0');
}
function nextTxId() {
  let max = 0;
  DB.transactions.forEach(t => { const n = parseInt(String(t.id).replace(/^TX/, ''), 10); if (!isNaN(n) && n > max) max = n; });
  return 'TX' + String(max + 1).padStart(4, '0');
}

/* ---------------- 会员业务 ---------------- */
function levelOf(total) {
  if (total >= 2000) return '金卡会员';
  if (total >= 1000) return '银卡会员';
  return '普通会员';
}
function rechargeMember(mid, principal, bonus, payMethod) {
  const m = memberById(mid);
  if (!m) return { ok: false };
  const prevLevel = m.level;
  m.balance = round2(m.balance + principal + bonus);
  m.totalRecharge = round2(m.totalRecharge + principal);
  m.level = levelOf(m.totalRecharge);
  DB.transactions.unshift({ id: nextTxId(), memberId: mid, type: '充值', title: '储值充值', amount: principal + bonus, bonus, payMethod, time: nowDateTime() });
  if (mid === DB.memberId) {
    DB.messages.unshift({ id: 'm' + Date.now(), type: '储值', text: `储值到账 ¥${(principal + bonus).toLocaleString()}，当前余额 ¥${m.balance.toLocaleString()}`, time: nowShort(), read: false });
  }
  return { ok: true, upgraded: m.level !== prevLevel, level: m.level, prevLevel };
}
function notifyMember(appt, type, text) {
  if (appt.memberId !== DB.memberId) return;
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
  if (name === 'admin') renderAdmin();
}

/* ---------------- 方案总览 ---------------- */
const FLOW_STEPS = [
  { no: '01', name: '项目展示与预约', desc: '用户按项目、技师与时间预约到店，会员自动享会员价', tag: '用户端 H5', end: 'user' },
  { no: '02', name: '门店确认', desc: '门店工作台确认预约，列入今日到店日程', tag: '门店工作台 PC', end: 'admin' },
  { no: '03', name: '到店签到', desc: '用户按时到店，前台签到开始服务并自动计时', tag: '门店工作台 PC', end: 'admin' },
  { no: '04', name: '开单收银', desc: '服务完成开单，支持会员余额、次卡核销、微信或现金', tag: '门店工作台 PC', end: 'admin' },
  { no: '05', name: '会员储值', desc: '用户在线充值或门店充值，充多送多，累计自动升级会员', tag: '用户端 H5 + 门店工作台', end: 'user' },
  { no: '06', name: '评价与复购', desc: '会员评价、余额与次卡长期留存，看板呈现项目与储值数据', tag: '用户端 H5 + 门店工作台', end: 'admin' }
];

const END_CARDS = [
  {
    end: 'user', icon: 'phoneBig', cls: '', title: '用户端 H5', en: 'MEMBER H5',
    features: [
      ['项目预约', '按分类找项目，查看门市价 / 会员价与项目介绍'],
      ['选择技师', '选心仪技师或随机安排，日期时段实时判断已约满'],
      ['我的预约', '待确认 / 已确认 / 服务中 / 已完成全程可查，可取消'],
      ['储值充值', '充 500 送 50 至充 5000 送 1500，在线充值即时到账'],
      ['次卡与权益', '次卡剩余次数、优惠券、消费明细与积分一应俱全'],
      ['评价服务', '服务完成后五星评价，写下真实体验分享给其他会员']
    ]
  },
  {
    end: 'admin', icon: 'monitor', cls: 'gold', title: '门店工作台 PC', en: 'STORE CONSOLE',
    features: [
      ['数据看板', '今日预约、本月营业额、会员储值余额与项目排行'],
      ['预约与收银', '确认预约、到店签到、开单结算（余额 / 次卡 / 微信 / 现金）'],
      ['会员管理', '会员等级、储值余额、次卡、优惠券、消费明细与充值'],
      ['技师排班', '技师擅长项目、评分、今日预约与在岗 / 休息切换'],
      ['项目与价格', '门市价 / 会员价、时长维护，上下架实时同步到用户端']
    ]
  }
];

const VALUE_CARDS = [
  { icon: 'calendar', title: '预约不撞档', desc: '选技师、选时间自动校验已约时段，到店日程清清楚楚。' },
  { icon: 'diamond', title: '会员价 + 储值礼', desc: '金卡 / 银卡 / 普通会员自动分级，充值满额自动升级。' },
  { icon: 'card', title: '余额 / 次卡 / 收银', desc: '开单时灵活选择扣余额、核销次卡或当面收款，一笔业务多种走法。' },
  { icon: 'heart', title: '留客有抓手', desc: '余额、次卡、优惠券与积分沉淀会员资产，评价与复购看得见。' }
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
      <p class="eyebrow">YUEYAN BEAUTY · BOOKING &amp; MEMBERSHIP</p>
      <h1 class="hero-title">悦颜美业 <em>·</em> 门店预约与会员储值
        <span class="thin">美容院 / 美甲美睫 / 美发 / 身体护理 · 用户端 + 门店工作台</span>
      </h1>
      <p class="hero-sub">顾客在线挑项目、选技师、约时间，到店签到后开单收银；储值充值、会员等级、次卡核销与优惠券沉淀为长期会员资产。让预约、收银、会员三步在一个工作台里转起来。</p>
      <div class="hero-bar">
        <button class="btn primary" onclick="goEnd('user')">进入用户端 H5</button>
        <button class="btn gold" onclick="goEnd('admin')">进入门店工作台 PC</button>
        <div class="hero-stats">
          <div><b>6</b><span>步主流程</span></div>
          <div><b>2</b><span>端协同</span></div>
          <div><b>11</b><span>项功能</span></div>
        </div>
      </div>
      <div class="hero-tags">
        <span>皮肤管理</span><span>美甲</span><span>美睫</span><span>美发</span><span>身体护理</span><span>单店 / 连锁门店</span>
      </div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>一期业务主流程</h2>
          <p>项目预约 → 门店确认 → 到店签到 → 开单收银 → 会员储值 → 评价复购</p>
        </div>
        <span class="muted xs">点击步骤可进入对应端</span>
      </div>
      <div class="flow-grid">${stepHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>两端功能切分</h2>
          <p>用户端负责约、充、评；门店工作台负责确认、服务、收银、留客</p>
        </div>
      </div>
      <div class="end-grid">${endHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>核心价值</h2>
          <p>围绕美业门店最常发生的四件事：预约、收款、储值、复购</p>
        </div>
      </div>
      <div class="value-grid">${valueHtml}</div>
    </div>`;
}
