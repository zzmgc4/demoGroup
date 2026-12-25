/* ============================================================
   知芽成长中心 · 通用工具 / 图标 / 数据计算 / 路由 / 方案总览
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
  calendar: I('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  list: I('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
  user: I('<circle cx="12" cy="7.5" r="3.6"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>'),
  users: I('<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16.5 11a2.8 2.8 0 1 0-1.4-5.2"/><path d="M18 20a5.2 5.2 0 0 0-2.8-4.6"/>'),
  bell: I('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  pin: I('<path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  back: I('<path d="m15 6-6 6 6 6"/>'),
  arrow: I('<path d="m9 6 6 6-6 6"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  check: I('<path d="M20 6 9 17l-5-5"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  coin: I('<circle cx="12" cy="12" r="8.5"/><path d="M9 9.5h6M9 13h6M12 9.5V17"/>'),
  wallet: I('<rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18M16 14.5h2.5"/>'),
  card: I('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9.5h18M7 14h4"/>'),
  doc: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  spark: I('<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>'),
  heart: I('<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/>'),
  phone: I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  megaphone: I('<path d="M3 10v4l4 1 8 4V5L7 9z"/><path d="M15 8a4 4 0 0 1 0 8M7 15l1 5h3l-1-4"/>'),
  clipboard: I('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8.5 10h7M8.5 14h7M8.5 18h4"/>'),
  empty: I('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 12h6"/>'),
  phoneBig: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  monitor: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
  teacherCap: I('<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6"/>'),
  sprout: I('<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3.2 2.5 5 6 5z"/>'),
  star: I('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  receipt: I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h4"/>')
};

/* 课程插画 */
const ART = {
  '美术': I('<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.8 0-.8-.4-1.3-.4-2 0-1 .8-1.7 1.8-1.7h2.1A3.7 3.7 0 0 0 21 11.8C21 6.9 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/>'),
  '书法': I('<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/><path d="m14 7 3 3M4 20h6"/>'),
  '编程': I('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
  '口才': I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>'),
  '围棋': I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.5 4v16M14.5 4v16M4 9.5h16M4 14.5h16"/><circle cx="9.5" cy="9.5" r="1.7" fill="currentColor"/><circle cx="14.5" cy="14.5" r="1.7"/>')
};
function artOf(courseOrArt, cls = '') {
  const art = typeof courseOrArt === 'string' ? courseOrArt : (ART[courseOrArt.art] ? courseOrArt.art : (DB.courses.find(c => c.id === courseOrArt.id)?.art || '美术'));
  return `<span class="art c-${art} ${cls}">${ART[art] || ICONS.sprout}</span>`;
}

/* ---------------- 数据计算 ---------------- */
const courseById = id => DB.courses.find(c => c.id === id);
const teacherById = id => DB.teachers.find(t => t.id === id);
const classById = id => DB.classes.find(c => c.id === id);
const studentById = id => DB.students.find(s => s.id === id);
const sessionById = id => DB.sessions.find(s => s.id === id);
const packageById = id => DB.packages.find(p => p.id === id);
const leadById = id => DB.leads.find(l => l.id === id);

function weekdayLabel(date) {
  const d = new Date(date + 'T00:00:00');
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
}
function studentClassIds(sid) { return DB.classes.filter(c => c.studentIds.includes(sid)).map(c => c.id); }
function studentClasses(sid) { return DB.classes.filter(c => c.studentIds.includes(sid)); }
function studentPackages(sid) { return DB.packages.filter(p => p.studentId === sid); }
function studentCourseIds(sid) {
  const ids = [];
  studentPackages(sid).forEach(p => { if (p.status === '有效' && !ids.includes(p.courseId)) ids.push(p.courseId); });
  return ids;
}
function courseRemaining(sid, cid) {
  return sum(DB.packages.filter(p => p.studentId === sid && p.courseId === cid && p.status === '有效').map(p => p.total - p.used));
}
function studentRemaining(sid) {
  return sum(DB.packages.filter(p => p.studentId === sid && p.status === '有效').map(p => p.total - p.used));
}
function studentUsed(sid) {
  return sum(DB.packages.filter(p => p.studentId === sid && p.status !== '已退费').map(p => p.used));
}
function lowCourses(sid) {
  const out = [];
  studentClasses(sid).forEach(cls => {
    if (out.some(x => x.courseId === cls.courseId)) return;
    const rem = courseRemaining(sid, cls.courseId);
    if (rem <= LOW_THRESHOLD) out.push({ courseId: cls.courseId, courseName: courseById(cls.courseId).name, remaining: rem });
  });
  return out;
}
function lowStudents() { return DB.students.filter(s => s.status === '在读' && lowCourses(s.id).length > 0); }
function sessionEnrolledCourses(cid) { return DB.classes.filter(c => c.courseId === cid); }
function courseEnrollCount(cid) { return sum(DB.classes.filter(c => c.courseId === cid).map(c => c.studentIds.length)); }

function deductHour(sid, cid) {
  const list = DB.packages.filter(p => p.studentId === sid && p.courseId === cid && p.status === '有效' && p.total - p.used > 0)
    .slice().sort((a, b) => (a.expireAt > b.expireAt ? 1 : -1) || (a.purchasedAt > b.purchasedAt ? 1 : -1));
  if (!list.length) return false;
  const p = list[0];
  p.used += 1;
  if (p.used >= p.total) p.status = '已用完';
  return true;
}
function nextPkgId() {
  let max = 0;
  DB.packages.forEach(p => { const n = parseInt(String(p.id).replace(/^pk/, ''), 10); if (!isNaN(n) && n > max) max = n; });
  return 'pk' + String(max + 1).padStart(2, '0');
}
function nextPaymentId() {
  let max = 0;
  DB.payments.forEach(p => { const n = parseInt(String(p.id).replace(/^FE/, ''), 10); if (!isNaN(n) && n > max) max = n; });
  return 'FE' + String(max + 1).padStart(4, '0');
}
function nextStudentId() {
  let max = 0;
  DB.students.forEach(s => { const n = parseInt(String(s.id).replace(/^s/, ''), 10); if (!isNaN(n) && n > max) max = n; });
  return 's' + String(max + 1).padStart(2, '0');
}
function nextLeadId() {
  let max = 0;
  DB.leads.forEach(l => { const n = parseInt(String(l.id).replace(/^ld/, ''), 10); if (!isNaN(n) && n > max) max = n; });
  return 'ld' + String(max + 1).padStart(2, '0');
}
function nextSessionId() {
  let max = 0;
  DB.sessions.forEach(s => { const n = parseInt(String(s.id).replace(/^S/, ''), 10); if (!isNaN(n) && n > max) max = n; });
  return 'S' + String(max + 1).padStart(3, '0');
}

function nowDateTime() { const d = new Date(); return `${APP_TODAY} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function nowShort() { const d = new Date(); return `${APP_TODAY.slice(5, 7)}-${APP_TODAY.slice(8, 10)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function addYear(dateStr, years = 1) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setFullYear(d.getFullYear() + years);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function toMin(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }
function timeOverlap(aS, aE, bS, bE) { return toMin(aS) < toMin(bE) && toMin(bS) < toMin(aE); }

function renewPackage(sid, cid, hours, payMethod) {
  const c = courseById(cid);
  const pack = c.packs.find(p => p.hours === hours) || c.packs[0];
  const pkg = {
    id: nextPkgId(), studentId: sid, courseId: cid, name: `${c.name} ${pack.hours}课时包`, total: pack.hours, used: 0,
    price: pack.price, purchasedAt: APP_TODAY, expireAt: addYear(APP_TODAY, 1), status: '有效'
  };
  DB.packages.push(pkg);
  const payment = { id: nextPaymentId(), studentId: sid, courseId: cid, packageName: pkg.name, hours: pack.hours, type: '续费', amount: pack.price, payMethod, time: nowDateTime(), packageId: pkg.id };
  DB.payments.unshift(payment);
  return { pkg, payment, course: c, pack };
}
function refundPackage(pkgId, reason) {
  const p = packageById(pkgId);
  if (!p || p.status !== '有效') return null;
  const remain = p.total - p.used;
  if (remain <= 0) return null;
  const refund = round2(p.price * remain / p.total);
  p.status = '已退费';
  const payment = { id: nextPaymentId(), studentId: p.studentId, courseId: p.courseId, packageName: p.name, hours: remain, type: '退费', amount: refund, payMethod: '原路退回', time: nowDateTime(), packageId: p.id, note: reason || '' };
  DB.payments.unshift(payment);
  return { payment, refund, remain };
}

function sessionConflict(cand, exceptId) {
  const cls = classById(cand.classId);
  for (const s of DB.sessions) {
    if (s.id === exceptId || s.date !== cand.date || s.status === '已取消') continue;
    if (!timeOverlap(cand.startTime, cand.endTime, s.startTime, s.endTime)) continue;
    const sCls = classById(s.classId);
    if (cand.teacherId && s.teacherId === cand.teacherId) {
      return `时间冲突：${teacherById(cand.teacherId).name} 在 ${s.startTime}-${s.endTime} 已有「${sCls.name}」课程`;
    }
    if (cand.room && s.room === cand.room) {
      return `时间冲突：${cand.room} 在 ${s.startTime}-${s.endTime} 已被「${sCls.name}」占用`;
    }
    if (cand.classId && s.classId === cand.classId) {
      return `时间冲突：「${cls.name}」在 ${cand.date} ${s.startTime}-${s.endTime} 已有排课`;
    }
  }
  return null;
}

const BADGE_CLS = {
  '待跟进': 'b-amber', '已预约试听': 'b-blue', '已试听': 'b-purple', '已报名': 'b-green', '已流失': 'b-gray',
  '待试听': 'b-blue', '已转化': 'b-green', '已取消': 'b-gray',
  '未点名': 'b-amber', '已完成': 'b-green',
  '到课': 'b-green', '请假': 'b-amber', '缺勤': 'b-red',
  '新报': 'b-green', '续费': 'b-blue', '退费': 'b-gray',
  '有效': 'b-green', '已用完': 'b-gray', '已退费': 'b-gray',
  '微信支付': 'b-green', '支付宝': 'b-blue', '现金': 'b-amber', '银行卡': 'b-purple', '原路退回': 'b-gray',
  '招生中': 'b-blue', '已满班': 'b-green', '在读': 'b-green', '在职': 'b-green',
  '硬笔书法': 'b-blue', '创意美术': 'b-rose', '图形化编程': 'b-cyan', '口才主持': 'b-gold', '少儿围棋': 'b-purple'
};
const badge = s => `<span class="badge ${BADGE_CLS[s] || 'b-gray'}">${esc(s)}</span>`;
const courseNameOf = id => { const c = courseById(id); return c ? c.name : id; };
const sessionBadge = s => s.status === '已完成' ? '<span class="badge b-green">已点名</span>' : s.status === '已取消' ? '<span class="badge b-gray">已取消</span>' : '<span class="badge b-amber">待点名</span>';
function attBadge(status) { return `<span class="badge ${BADGE_CLS[status] || 'b-gray'}">${status}</span>`; }
function sessionForStudent(session, sid) { return session.attendance.find(a => a.studentId === sid); }

function parentSessions(sid) {
  const cids = studentClassIds(sid);
  return DB.sessions.filter(s => cids.includes(s.classId) && s.status !== '已取消')
    .slice().sort((a, b) => ((a.date + a.startTime) > (b.date + b.startTime) ? 1 : -1));
}
function teacherSessions(tid) {
  return DB.sessions.filter(s => s.teacherId === tid && s.status !== '已取消')
    .slice().sort((a, b) => ((a.date + a.startTime) > (b.date + b.startTime) ? 1 : -1));
}
function paymentList() { return DB.payments.slice().sort((a, b) => (b.time > a.time ? 1 : -1)); }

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
  if (name === 'parent') renderParent();
  if (name === 'teacher') renderTeacher();
  if (name === 'admin') renderAdmin();
}

/* ---------------- 方案总览 ---------------- */
const FLOW_STEPS = [
  { no: '01', name: '线索与试听', desc: '家长留资 / 顾问录入线索，跟进沟通并预约试听课程与教师', tag: '教务工作台 PC', end: 'admin' },
  { no: '02', name: '试听转化报名', desc: '试听完成，选择班级与课时包，缴费成功自动建立学员档案与课时', tag: '教务工作台 PC', end: 'admin' },
  { no: '03', name: '班级排课', desc: '按班级、教师、教室、日期排课，教师 / 教室 / 班级冲突自动校验', tag: '教务工作台 PC', end: 'admin' },
  { no: '04', name: '上课点名', desc: '教师查看课表，点名到课 / 请假 / 缺勤，到课与缺勤自动消课', tag: '教师端 H5', end: 'teacher' },
  { no: '05', name: '课堂反馈', desc: '点名同时发布课堂主题、点评与作业，家长端实时查看课表与反馈', tag: '教师端 H5 → 家长端 H5', end: 'parent' },
  { no: '06', name: '续费与报表', desc: '课时不足提醒续费，家长在线续费到账，营收 / 课消 / 续费自动汇总', tag: '家长端 H5 + 教务工作台', end: 'parent' }
];

const END_CARDS = [
  {
    end: 'parent', icon: 'phoneBig', cls: '', title: '家长 / 学员 H5', en: 'PARENT H5',
    features: [
      ['我的课表', '按日期查看本周与后续课次、教师、教室与课堂主题'],
      ['上课请假', '待上课课次提前请假，老师点名时自动带入请假状态'],
      ['课时与续费', '剩余课时、课时包进度、课时不足提醒，在线续费即时到账'],
      ['课堂反馈', '课堂点评、作业布置与出勤结果随时查看'],
      ['缴费记录', '新报 / 续费 / 退费每一笔缴费清晰可查']
    ]
  },
  {
    end: 'teacher', icon: 'teacherCap', cls: 'sun', title: '教师端 H5', en: 'TEACHER H5',
    features: [
      ['我的课表', '今日课次与本周课表，课程、班级、教室一目了然'],
      ['点名消课', '到课 / 请假 / 缺勤一键点名，自动扣除对应课时包'],
      ['课堂反馈', '点名同时填写课堂主题、点评和作业，同步家长端'],
      ['我的班级', '查看所带班级与学员名单'],
      ['课时统计', '本周课次、本月已点名课次与学员人数统计']
    ]
  },
  {
    end: 'admin', icon: 'monitor', cls: 'ink', title: '教务工作台 PC', en: 'ACADEMIC CONSOLE',
    features: [
      ['数据看板', '在读学员、本月课消、本月营收、待续费学员与近 7 日收费'],
      ['线索与试听', '线索录入与跟进、预约试听、试听完成、一键转报名'],
      ['学员与课时', '学员档案、课时包余额、续费 / 退费、缴费记录'],
      ['班级排课', '本周课表总览、新增排课（教师 / 教室 / 班级冲突校验）'],
      ['教师管理', '教师专长、教龄、带班与学员、本月课次统计'],
      ['财务收费', '本月收费、退费、净收入与每笔缴费流水']
    ]
  }
];

const VALUE_CARDS = [
  { icon: 'megaphone', title: '线索到报名一条线', desc: '线索、试听、报名不再散在表格和微信里，转化过程有据可查。' },
  { icon: 'calendar', title: '排课不撞车', desc: '教师、教室、班级三重时间校验，调课代课也不再靠记忆。' },
  { icon: 'clipboard', title: '点名即消课', desc: '到课与缺勤自动扣课时，请假不扣课时，课消数据实时准确。' },
  { icon: 'heart', title: '反馈与续费闭环', desc: '课堂反馈直达家长，课时不足自动提醒续费，家长可直接在线续费。' }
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
      <p class="eyebrow">ZHIYA GROWTH CENTER · ACADEMIC &amp; ENROLLMENT OS</p>
      <h1 class="hero-title">知芽成长中心 <em>·</em> 教务管理系统
        <span class="thin">素质教育机构（美术 / 书法 / 编程 / 口才 / 围棋）· 家长端 + 教师端 + 教务工作台</span>
      </h1>
      <p class="hero-sub">从一条试听线索到报名缴费，从班级排课到点名消课，从课堂反馈到续费提醒——线索、学员、课时、教师与财务在一条链路上跑通。让教务少熬夜，老师少填表，家长看得见孩子的每一次进步。</p>
      <div class="hero-bar">
        <button class="btn primary" onclick="goEnd('parent')">进入家长端 H5</button>
        <button class="btn sun" onclick="goEnd('teacher')">进入教师端 H5</button>
        <button class="btn ink" onclick="goEnd('admin')">进入教务工作台 PC</button>
        <div class="hero-stats">
          <div><b>6</b><span>步主流程</span></div>
          <div><b>3</b><span>端协同</span></div>
          <div><b>16</b><span>项功能</span></div>
        </div>
      </div>
      <div class="hero-tags">
        <span>少儿美术</span><span>硬笔书法</span><span>图形化编程</span><span>口才主持</span><span>少儿围棋</span><span>素质教育机构</span>
      </div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>一期业务主流程</h2>
          <p>线索与试听 → 试听转化报名 → 班级排课 → 上课点名 → 课堂反馈 → 续费与报表</p>
        </div>
        <span class="muted xs">点击步骤可进入对应端</span>
      </div>
      <div class="flow-grid">${stepHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>三端功能切分</h2>
          <p>家长端看课表与反馈、教师端点名与评价、教务工作台管线索排课财务</p>
        </div>
      </div>
      <div class="end-grid">${endHtml}</div>
    </div>

    <div class="sec">
      <div class="sec-head">
        <div>
          <h2>核心价值</h2>
          <p>围绕教培机构最常发生的四件事：招生、排课、课消、续费</p>
        </div>
      </div>
      <div class="value-grid">${valueHtml}</div>
    </div>`;
}
