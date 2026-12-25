/* ============================================================
   家长端 H5
   ============================================================ */

function pTabbar() {
  const items = [['home', '首页', ICONS.home], ['schedule', '课表', ICONS.calendar], ['feedback', '反馈', ICONS.clipboard], ['me', '我的', ICONS.user]];
  return `<div class="tabbar">${items.map(([k, label, icon]) => `
    <button class="tab ${UI.parent.tab === k ? 'on' : ''}" onclick="Parent.tab('${k}')">${icon}<span>${label}</span></button>`).join('')}</div>`;
}
function pHeader(title, sub, backJs) {
  return `<div class="m-top"><div class="m-header">
    ${backJs ? `<button class="back" onclick="${backJs}">${ICONS.back}</button>` : ''}
    <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    <span class="m-tag">家长端 H5</span>
  </div></div>`;
}
function parentArt(cls) { return artOf(courseById(cls.courseId)); }

const Parent = {
  tab(t) { UI.parent.tab = t; UI.parent.view = t; renderParent(); },
  go(view) { UI.parent.view = view; renderParent(); },
  back() { UI.parent.tab = 'me'; UI.parent.view = 'me'; renderParent(); },
  goSchedule() { UI.parent.tab = 'schedule'; UI.parent.view = 'schedule'; renderParent(); },
  goPayments() { UI.parent.view = 'payments'; renderParent(); },
  goRenew(courseId) {
    const s = currentStudent();
    const cids = studentClasses(s.id).map(c => c.courseId).filter((v, i, a) => a.indexOf(v) === i);
    const cid = courseId || (lowCourses(s.id)[0] && lowCourses(s.id)[0].courseId) || cids[0];
    UI.parent.renewCourseId = cid;
    const c = courseById(cid);
    UI.parent.renewHours = c.packs[0].hours;
    UI.parent.payMethod = '微信支付';
    UI.parent.view = 'renew';
    renderParent();
  },
  setRenewCourse(cid) {
    UI.parent.renewCourseId = cid;
    const c = courseById(cid);
    if (!c.packs.some(p => p.hours === UI.parent.renewHours)) UI.parent.renewHours = c.packs[0].hours;
    renderParent(true);
  },
  setRenewHours(h) { UI.parent.renewHours = h; renderParent(true); },
  setPay(m) { UI.parent.payMethod = m; renderParent(true); },
  doRenew() {
    const s = currentStudent();
    const cid = UI.parent.renewCourseId;
    const c = courseById(cid);
    const pack = c.packs.find(p => p.hours === UI.parent.renewHours) || c.packs[0];
    const r = renewPackage(s.id, cid, pack.hours, UI.parent.payMethod);
    UI.parent.tab = 'me'; UI.parent.view = 'me';
    renderParent();
    toast(`续费成功：${c.name} +${pack.hours} 课时，实付 ${fmtY(r.pack.price)}`);
  },

  /* ---------- 请假 ---------- */
  leaveModal(sessionId) {
    const s = currentStudent();
    const ses = sessionById(sessionId);
    const entry = ses && sessionForStudent(ses, s.id);
    if (!ses || ses.status !== '未点名' || !entry) { toast('该课次当前不可请假'); return; }
    if (entry.status === '请假') { toast('已请假，无需重复提交'); return; }
    openModal('请假申请', `
      <p class="muted" style="margin:0 0 10px">${ses.date} ${weekdayLabel(ses.date)} ${ses.startTime}-${ses.endTime} · ${esc(classById(ses.classId).name)}</p>
      <label class="field"><span>请假原因</span>
        <select id="leaveReason"><option>孩子身体不适</option><option>临时有事，无法到课</option><option>学校 / 其他安排冲突</option><option>其他原因</option></select></label>
      <label class="field" style="margin-bottom:0"><span>补充说明（选填）</span>
        <input id="leaveNote" placeholder="如：感冒在家休息，下次课补上"></label>
      <p class="muted xs" style="margin:10px 0 0">提交后老师点名时会自动带入「请假」，<b>请假不扣课时</b>；上课前可随时取消请假。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Parent.doLeave('${sessionId}')">提交请假</button>`);
  },
  doLeave(sessionId) {
    const s = currentStudent();
    const ses = sessionById(sessionId);
    const entry = ses && sessionForStudent(ses, s.id);
    if (!ses || ses.status !== '未点名' || !entry) return;
    const reason = $('#leaveReason').value;
    const note = ($('#leaveNote').value || '').trim();
    entry.status = '请假';
    entry.leaveRequested = true;
    entry.leaveNote = reason + (note ? '：' + note : '');
    closeModal();
    renderParent(true);
    toast('请假已提交，老师点名时将同步');
  },
  cancelLeave(sessionId) {
    const s = currentStudent();
    const ses = sessionById(sessionId);
    const entry = ses && sessionForStudent(ses, s.id);
    if (!ses || ses.status !== '未点名' || !entry) return;
    entry.status = '未点名';
    entry.leaveRequested = false;
    entry.leaveNote = '';
    renderParent(true);
    toast('已取消请假，请按时到课');
  },

  storeModal() {
    openModal('校区信息', `
      <div class="detail-kv"><span>校区</span><b>${esc(DB.campus.name)}</b></div>
      <div class="detail-kv"><span>地址</span><b>${esc(DB.campus.address)}</b></div>
      <div class="detail-kv"><span>营业时间</span><b>${DB.campus.hours}</b></div>
      <div class="detail-kv"><span>咨询电话</span><b>${DB.campus.phone}</b></div>
      <p class="muted xs" style="margin:10px 0 0">请提前 10 分钟到校区签到，家长可在休息区等候；如需请假请至少提前 2 小时在「课表」中提交。</p>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  contactTeacher() { toast(`${currentStudent().name} 的班主任是 ${teacherById('t1').name}，消息已发送`); }
};
function currentStudent() { return studentById(DB.studentId); }

/* ---------------- 首页 ---------------- */
function parentHome(s) {
  const courses = studentClassIds(s.id).length ? studentClasses(s.id).map(c => c.courseId).filter((v, i, a) => a.indexOf(v) === i) : studentCourseIds(s.id);
  const rem = studentRemaining(s.id);
  const all = parentSessions(s.id);
  const monthAttended = all.filter(x => x.status === '已完成' && x.date.startsWith('2026-12-') && (sessionForStudent(x, s.id) || {}).status === '到课').length;
  const low = lowCourses(s.id);
  const upcoming = all.filter(x => x.status === '未点名' && x.date >= APP_TODAY).slice(0, 2);
  const doneFb = all.filter(x => x.status === '已完成' && x.feedback).slice().reverse();
  const latest = doneFb[0];

  const body = `
    <div class="p-hero">
      <div class="p-top-row">
        <div class="p-brand">知芽成长中心 <span>${esc(DB.campus.short)}</span></div>
        <span class="p-child">${esc(s.name)} · 在读</span>
      </div>
      <h3 class="p-hi">${esc(s.parent)}，下午好</h3>
      <p class="p-say">${esc(s.name)}本学期在学 ${courses.map(courseNameOf).join(' / ')}，每一次坚持都在发芽</p>
      <div class="p-hero-stats">
        <div><b>${rem}</b><span>剩余课时</span></div>
        <div><b>${courses.length}</b><span>在读课程</span></div>
        <div><b>${monthAttended}</b><span>本月已上课</span></div>
      </div>
    </div>

    <div class="quick-row">
      <button class="quick-btn" onclick="Parent.tab('schedule')"><span class="qi">${ICONS.calendar}</span>我的课表</button>
      <button class="quick-btn" onclick="Parent.tab('schedule')"><span class="qi">${ICONS.clock}</span>上课请假</button>
      <button class="quick-btn" onclick="Parent.tab('feedback')"><span class="qi">${ICONS.clipboard}</span>课堂反馈</button>
      <button class="quick-btn" onclick="Parent.goRenew()"><span class="qi">${ICONS.card}</span>在线续费</button>
    </div>

    ${low.map(l => `<div class="low-banner" onclick="Parent.goRenew('${l.courseId}')">
      <span class="li">${ICONS.bell}</span>
      <div><b>${esc(l.courseName)}仅剩 ${l.remaining} 课时</b><span>课时不足会影响正常上课，建议提前续费</span></div>
      <span class="go">去续费</span>
    </div>`).join('')}

    <div class="sec-hd"><h3>近期课程</h3><button class="link" onclick="Parent.tab('schedule')">全部课表 →</button></div>
    ${upcoming.length ? upcoming.map(x => parentSessCard(x, s)).join('') : `<div class="empty">${ICONS.empty}近期暂无课程安排</div>`}

    <div class="sec-hd"><h3>最新课堂反馈</h3><button class="link" onclick="Parent.tab('feedback')">查看全部 →</button></div>
    ${latest ? parentFbCard(latest, s) : `<div class="empty">${ICONS.empty}老师发布课堂反馈后会显示在这里</div>`}`;
  return { body, flush: true, top: '', tabbar: pTabbar() };
}

function parentSessCard(ses, s) {
  const cls = classById(ses.classId);
  const t = teacherById(ses.teacherId);
  const entry = sessionForStudent(ses, s.id) || { status: '未点名' };
  const isDone = ses.status === '已完成';
  let right = '';
  if (isDone) right = attBadge(entry.status);
  else if (entry.status === '请假') right = '<span class="badge b-amber">已请假</span>';
  else right = '<span class="badge b-blue">待上课</span>';
  let acts = `<span class="note">${isDone ? '课堂反馈已发布' : '请提前 10 分钟到校区'}</span>`;
  if (!isDone) {
    if (entry.status === '请假') acts += `<button class="link" onclick="Parent.cancelLeave('${ses.id}')">取消请假</button>`;
    else acts += `<button class="btn sm" onclick="Parent.leaveModal('${ses.id}')">请假</button>`;
  } else {
    acts += `<button class="link" onclick="Parent.tab('feedback')">查看反馈 →</button>`;
  }
  return `<div class="sess-card ${isDone ? 'done' : ''}">
    <div class="sc-top">
      <div class="date-block"><b>${ses.date.slice(8, 10)}</b><span>${weekdayLabel(ses.date)}${ses.date === APP_TODAY ? ' · 今天' : ''}</span></div>
      <div class="sc-main">
        <div class="sc-title">${esc(cls.name)}</div>
        <div class="sc-meta">${ses.startTime}-${ses.endTime} · ${t.name} · ${esc(ses.room)}</div>
      </div>
      ${right}
    </div>
    <div class="sc-topic">课堂主题：${esc(ses.topic || courseById(cls.courseId).name + '常规课')}</div>
    <div class="sc-acts">${acts}</div>
  </div>`;
}
function parentFbCard(ses, s) {
  const cls = classById(ses.classId);
  const t = teacherById(ses.teacherId);
  const entry = sessionForStudent(ses, s.id) || { status: '未点名' };
  return `<div class="fb-card">
    <div class="fb-top"><span class="fb-date">${ses.date} ${weekdayLabel(ses.date)} · ${esc(cls.name)}</span>${attBadge(entry.status === '未点名' ? '已点名' : entry.status)}</div>
    <div class="fb-title">${esc(ses.topic || '课堂记录')}</div>
    <div class="fb-sub">${t.name} · ${esc(courseById(cls.courseId).name)} · ${ses.startTime}-${ses.endTime}</div>
    <div class="fb-block"><div class="lb">老师点评</div><div class="tx">${esc(ses.feedback || '老师正在整理课堂反馈。')}</div></div>
    <div class="fb-block warn"><div class="lb">作业布置</div><div class="tx">${esc(ses.homework || '认真复习本节课内容。')}</div></div>
    <div class="fb-foot">—— ${t.name} · ${ses.checkedAt || ''}</div>
  </div>`;
}

/* ---------------- 课表 ---------------- */
function parentSchedule(s) {
  const list = parentSessions(s.id).filter(x => x.date >= '2026-12-21');
  let lastDate = '';
  const rows = list.map(x => {
    let head = '';
    if (x.date !== lastDate) {
      lastDate = x.date;
      head = `<div class="history-title" style="display:flex;align-items:center;gap:7px;font-size:10.5px;color:var(--text-3);margin:12px 2px 7px;font-weight:600">${x.date.slice(5)} ${weekdayLabel(x.date)}${x.date === APP_TODAY ? ' · 今天' : ''}</div>`;
    }
    return head + parentSessCard(x, s);
  }).join('');
  return {
    top: pHeader('我的课表', `${s.name} · 本周与后续课次`, null),
    body: `<div class="m-body" id="pBody">${rows || `<div class="empty">${ICONS.empty}暂无课程安排</div>`}</div>`
  };
}

/* ---------------- 反馈 ---------------- */
function parentFeedback(s) {
  const list = parentSessions(s.id).filter(x => x.status === '已完成' && x.feedback).slice().reverse();
  return {
    top: pHeader('课堂反馈', `${s.name} · 课堂点评与作业`, null),
    body: list.length ? list.map(x => parentFbCard(x, s)).join('') : `<div class="empty">${ICONS.empty}老师发布课堂反馈后会显示在这里</div>`
  };
}

/* ---------------- 我的 ---------------- */
function parentMe(s) {
  const rem = studentRemaining(s.id);
  const used = studentUsed(s.id);
  const cids = studentClasses(s.id).map(c => c.courseId).filter((v, i, a) => a.indexOf(v) === i);
  const cards = cids.map(cid => {
    const c = courseById(cid);
    const active = DB.packages.filter(p => p.studentId === s.id && p.courseId === cid && p.status === '有效');
    const totalRem = sum(active.map(p => p.total - p.used));
    const p = active.slice().sort((a, b) => (a.expireAt > b.expireAt ? 1 : -1))[0];
    const ref = p || DB.packages.filter(x => x.studentId === s.id && x.courseId === cid).slice(-1)[0];
    const pct = ref ? Math.min(100, Math.round((ref.total - ref.used) / ref.total * 100)) : 0;
    const low = totalRem <= LOW_THRESHOLD;
    return `<div class="pkg-card">
      <div class="pk-top">${artOf(c)}<div class="pk-n"><b>${esc(c.name)}</b><span>${ref ? esc(ref.name) + ' · 有效期至 ' + ref.expireAt : '暂无有效课时包'}</span></div>${low ? '<span class="badge b-red">课时不足</span>' : '<span class="badge b-green">使用中</span>'}</div>
      <div class="pk-mid"><span>${ref ? `已上 ${ref.used} / ${ref.total} 课时（本包）` : '已用完'} · 合计剩余</span><b class="${low ? 'low' : ''}">${totalRem} 课时</b></div>
      <div class="progress ${low ? 'red' : ''}"><i style="width:${pct}%"></i></div>
      <div class="pk-foot"><span>${low ? '课时不足，建议尽快续费' : '消课按到期时间优先扣减'}</span><button class="btn sm ${low ? 'sun' : ''}" onclick="Parent.goRenew('${cid}')">续费</button></div>
    </div>`;
  }).join('');

  const body = `
    <div class="p-profile">
      <div class="pf-top">
        <div class="pf-av">${esc(s.avatar)}</div>
        <div><div class="pf-nm">${esc(s.name)} <span class="badge">在读</span></div><div class="pf-sub">${esc(s.parent)} · ${s.phone} · ${s.joined} 入学</div></div>
      </div>
      <div class="pf-stats">
        <div><b>${rem}</b><span>剩余课时</span></div>
        <div><b>${used}</b><span>已消课时</span></div>
        <div><b>${cids.length}</b><span>在读课程</span></div>
      </div>
    </div>

    <div class="sec-hd"><h3>我的课时包</h3><button class="link" onclick="Parent.goPayments()">缴费记录 →</button></div>
    ${cards}

    <div class="menu-list">
      <div class="menu-row" onclick="Parent.goRenew()">${ICONS.card}在线续费<span class="extra">课时实时到账</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Parent.goPayments()">${ICONS.receipt}缴费记录<span class="extra">${DB.payments.filter(p => p.studentId === s.id).length} 笔</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Parent.storeModal()">${ICONS.pin}校区信息<span class="extra">${esc(DB.campus.short)}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Parent.contactTeacher()">${ICONS.phone}联系班主任<span class="extra">${teacherById('t1').name}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="toast('知芽成长中心学员端 · v1.0.0')">${ICONS.doc}关于<span class="extra">v1.0.0</span><span class="arrow">›</span></div>
    </div>
    <p class="foot-note">知芽成长中心 · 家长端 H5 · v1.0.0</p>`;
  return { top: pHeader('我的', '学员档案 · 课时包', null), body };
}

/* ---------------- 续费 ---------------- */
function parentRenew(s) {
  const cids = studentClasses(s.id).map(c => c.courseId).filter((v, i, a) => a.indexOf(v) === i);
  let cid = UI.parent.renewCourseId;
  if (!cids.includes(cid)) cid = cids[0];
  const c = courseById(cid);
  if (!c.packs.some(p => p.hours === UI.parent.renewHours)) UI.parent.renewHours = c.packs[0].hours;
  const pack = c.packs.find(p => p.hours === UI.parent.renewHours);
  const body = `
    <div class="sum-card" style="background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px">
      <div class="pkg-top" style="display:flex;align-items:center;gap:10px">
        ${artOf(c)}
        <div style="flex:1;min-width:0"><b style="display:block;font-size:13px">${esc(s.name)} · ${esc(c.name)}</b><span style="display:block;font-size:10px;color:var(--text-3);margin-top:3px">当前剩余 <b style="color:var(--brand-2)">${courseRemaining(s.id, cid)}</b> 课时 · 续费后自动叠加</span></div>
      </div>
    </div>

    <div class="sum-card" style="background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px">
      <div class="sec-hd" style="margin:0 0 9px"><h3>选择课程</h3><span class="xs muted">已报读课程</span></div>
      <div class="rcourse-list">
        ${cids.map(id => { const cc = courseById(id); return `<div class="rcourse ${cid === id ? 'on' : ''}" onclick="Parent.setRenewCourse('${id}')">
          ${artOf(cc)}<div><b>${esc(cc.name)}</b><span>剩余 ${courseRemaining(s.id, id)} 课时</span></div>
        </div>`; }).join('')}
      </div>
    </div>

    <div class="sum-card" style="background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px">
      <div class="sec-hd" style="margin:0 0 9px"><h3>选择课时包</h3><span class="xs muted">${esc(c.name)} · 门市单价 ¥${c.unitPrice}/课时</span></div>
      <div class="pack-grid">
        ${c.packs.map((p, i) => `<div class="pack-opt ${UI.parent.renewHours === p.hours ? 'on' : ''}" onclick="Parent.setRenewHours(${p.hours})">
          ${i === c.packs.length - 1 ? '<span class="pc-tag">更划算</span>' : ''}
          <b>${p.hours} 课时</b>
          <span class="pc-price">¥${p.price.toLocaleString()}</span>
          <span class="pc-unit">约 ¥${(p.price / p.hours).toFixed(0)}/课时 · 有效期 1 年</span>
        </div>`).join('')}
      </div>
    </div>

    <div class="sum-card" style="background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px">
      <div class="sec-hd" style="margin:0 0 9px"><h3>支付方式</h3></div>
      ${['微信支付', '支付宝'].map(pm => `<div class="pay-opt ${UI.parent.payMethod === pm ? 'on' : ''}" onclick="Parent.setPay('${pm}')">
        <input type="radio" name="rpay" ${UI.parent.payMethod === pm ? 'checked' : ''}><div><b>${pm}</b><small>${pm === '微信支付' ? '推荐，支付后课时实时到账' : '支持花呗 / 余额宝'}</small></div>
      </div>`).join('')}
    </div>

    <div class="sum-card" style="background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px">
      <div class="sec-hd" style="margin:0 0 7px"><h3>续费说明</h3></div>
      <ul class="tip-list">
        <li>${ICONS.check}<span>支付成功后课时立即到账，可在「我的 - 我的课时包」查看。</span></li>
        <li>${ICONS.check}<span>同一课程多个课时包叠加使用，消课按到期时间优先扣减。</span></li>
        <li>${ICONS.check}<span>到课与缺勤扣 1 课时，提前请假不扣课时；课时包有效期 1 年。</span></li>
      </ul>
    </div>`;
  const bottom = `<div class="bottom-bar">
    <div class="bb-tot"><small>${esc(c.name)} · ${pack.hours} 课时（${UI.parent.payMethod}）</small><b>${pack.price}</b></div>
    <button class="btn primary" onclick="Parent.doRenew()">确认支付</button>
  </div>`;
  return { top: pHeader('在线续费', `${s.name} · 课时实时到账`, 'Parent.back()'), body, bottom };
}

/* ---------------- 缴费记录 ---------------- */
function parentPayments(s) {
  const list = DB.payments.filter(p => p.studentId === s.id).slice().sort((a, b) => (b.time > a.time ? 1 : -1));
  const body = list.length ? list.map(p => `<div class="pkg-card">
    <div class="pk-top">${artOf(courseById(p.courseId))}
      <div class="pk-n"><b>${esc(p.packageName)}</b><span>${p.time} · ${esc(p.payMethod)} · ${p.type === '退费' ? '退回' : '实付'} ${fmtY(p.amount)}</span></div>
      ${badge(p.type)}
    </div>
    <div class="pk-mid"><span>${p.type === '退费' ? `退回 ${p.hours} 课时` : `${p.hours} 课时`}</span><b style="${p.type === '退费' ? 'color:var(--red)' : ''}">${p.type === '退费' ? '-' : ''}${fmtY(p.amount)}</b></div>
  </div>`).join('') : `<div class="empty">${ICONS.empty}暂无缴费记录</div>`;
  return { top: pHeader('缴费记录', `共 ${list.length} 笔 · 新报 / 续费 / 退费`, 'Parent.back()'), body };
}

/* ---------------- 渲染入口 ---------------- */
function renderParent(keepScroll) {
  const st = UI.parent;
  const s = currentStudent();
  const old = $('#pBody') || $('#pScroll');
  const oldScroll = keepScroll && old ? old.scrollTop : 0;
  const views = { home: parentHome, schedule: parentSchedule, feedback: parentFeedback, me: parentMe, renew: parentRenew, payments: parentPayments };
  const page = (views[st.view] || parentHome)(s);
  if (st.view === 'home') {
    $('#page-parent').innerHTML = `<div class="device-wrap"><div>
      <div class="phone"><div class="phone-screen dark-top">
        <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
        <div class="m-body body-flush" id="pBody">${page.body}</div>
        ${page.tabbar || ''}
      </div></div>
      <div class="device-hint">家长端 H5 · 点击页面元素体验完整流程</div>
    </div></div>`;
  } else {
    const tabbar = ['schedule', 'feedback', 'me'].includes(st.view) ? pTabbar() : '';
    $('#page-parent').innerHTML = `<div class="device-wrap"><div>
      <div class="phone"><div class="phone-screen">
        <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
        ${page.top || ''}
        ${st.view === 'schedule' ? page.body : `<div class="m-body" id="pBody">${page.body || ''}</div>`}
        ${page.bottom || ''}
        ${tabbar}
      </div></div>
      <div class="device-hint">家长端 H5 · 点击页面元素体验完整流程</div>
    </div></div>`;
  }
  if (keepScroll) { const nb = $('#pBody'); if (nb) nb.scrollTop = oldScroll; }
}
