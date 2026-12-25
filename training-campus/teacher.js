/* ============================================================
   教师端 H5
   ============================================================ */

function tTabbar() {
  const pending = teacherSessions(DB.teacherId).filter(s => s.status === '未点名').length;
  const items = [['schedule', '课表', ICONS.calendar], ['attendance', '点名', ICONS.clipboard], ['me', '我的', ICONS.user]];
  return `<div class="tabbar">${items.map(([k, label, icon]) => `
    <button class="tab ${UI.teacher.tab === k ? 'on' : ''}" onclick="Teacher.tab('${k}')">${icon}<span>${label}</span>${k === 'attendance' && pending ? `<i class="dot">${pending}</i>` : ''}</button>`).join('')}</div>`;
}
function tHeader(title, sub) {
  return `<div class="m-top"><div class="m-header">
    <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    <span class="m-tag sun">教师端 H5</span>
  </div></div>`;
}
function currentTeacher() { return teacherById(DB.teacherId); }

const Teacher = {
  tab(t) { UI.teacher.tab = t; UI.teacher.view = t; renderTeacher(); },

  checkInModal(sessionId) {
    const s = sessionById(sessionId);
    if (!s || s.status !== '未点名') return;
    const cls = classById(s.classId);
    const c = courseById(cls.courseId);
    const rows = s.attendance.map(a => {
      const st = studentById(a.studentId);
      const rem = courseRemaining(st.id, cls.courseId);
      const cur = a.status === '请假' ? '请假' : (['到课', '缺勤'].includes(a.status) ? a.status : '到课');
      return `<div class="att-row">
        <span class="aa">${esc(st.avatar)}</span>
        <div class="an">
          <b>${esc(st.name)}</b>
          <span class="${rem <= LOW_THRESHOLD ? 'low' : ''}">${esc(c.name)} 剩余 ${rem} 课时${a.leaveRequested ? ` · <span class="leave">已请假：${esc(a.leaveNote || '')}</span>` : ''}</span>
        </div>
        <select id="att_${st.id}" class="att-sel">
          ${['到课', '请假', '缺勤'].map(x => `<option value="${x}" ${x === cur ? 'selected' : ''}>${x}</option>`).join('')}
        </select>
      </div>`;
    }).join('');
    openModal(`点名 · ${esc(cls.name)}`, `
      <div class="detail-grid" style="margin-bottom:4px">
        <div class="detail-kv"><span>上课时间</span><b>${s.date} ${s.startTime}-${s.endTime}</b></div>
        <div class="detail-kv"><span>教室 / 教师</span><b>${esc(s.room)} · ${teacherById(s.teacherId).name}</b></div>
      </div>
      <div class="err-tip" id="tmErr"></div>
      <label class="field" style="margin-top:8px"><span>课堂主题</span>
        <input id="tmTopic" value="${esc(s.topic || courseById(cls.courseId).name + '常规课')}"></label>
      <div class="detail-sec-title" style="margin-top:4px">学员点名（到课 / 缺勤扣 1 课时，请假不扣）</div>
      ${rows}
      <label class="field" style="margin-top:12px"><span>课堂点评<small>将同步至家长端</small></span>
        <textarea id="tmFeedback" placeholder="本节课的学习内容、孩子的表现与进步…">${esc(s.feedback || '')}</textarea></label>
      <label class="field" style="margin-bottom:0"><span>作业布置</span>
        <textarea id="tmHomework" placeholder="课后练习或复习建议…">${esc(s.homework || '')}</textarea></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Teacher.doCheckIn('${sessionId}')">确认点名并发布反馈</button>`, true);
  },
  doCheckIn(sessionId) {
    const s = sessionById(sessionId);
    if (!s || s.status !== '未点名') return;
    const cls = classById(s.classId);
    const c = courseById(cls.courseId);
    const picks = s.attendance.map(a => ({ entry: a, status: ($('#att_' + a.studentId) || {}).value || '到课', student: studentById(a.studentId) }));
    for (const p of picks) {
      if (p.status === '到课' || p.status === '缺勤') {
        const rem = courseRemaining(p.student.id, cls.courseId);
        if (rem < 1) {
          const msg = `「${p.student.name}」${c.name}剩余课时不足（当前 ${rem} 课时），请提醒家长续费，或将该学员改为「请假」后再点名。`;
          const tip = $('#tmErr'); if (tip) { tip.textContent = msg; tip.classList.add('on'); }
          toast(`${p.student.name} 剩余课时不足，无法消课`);
          return;
        }
      }
    }
    picks.forEach(p => {
      if (p.status === '到课' || p.status === '缺勤') deductHour(p.student.id, cls.courseId);
      p.entry.status = p.status;
      p.entry.leaveRequested = false;
    });
    const topic = ($('#tmTopic').value || '').trim() || `${c.name}常规课`;
    const fb = ($('#tmFeedback').value || '').trim() || '本节课同学们认真参与，完成了课堂练习，表现都很棒。';
    const hw = ($('#tmHomework').value || '').trim() || '复习本节课内容，完成练习册对应页。';
    s.status = '已完成';
    s.checkedAt = nowDateTime();
    s.topic = topic;
    s.feedback = fb;
    s.homework = hw;
    closeModal();
    renderTeacher(true);
    toast('点名完成，课堂反馈已同步家长端');
  },
  viewSessionModal(sessionId) {
    const s = sessionById(sessionId);
    if (!s) return;
    const cls = classById(s.classId);
    const rows = s.attendance.map(a => {
      const st = studentById(a.studentId);
      return `<div class="att-line"><span class="aa" style="width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--brand-soft);color:var(--brand-2);font-weight:700;font-size:10.5px">${esc(st.avatar)}</span><span class="an">${esc(st.name)}</span>${attBadge(a.status === '未点名' ? '请假' : a.status)}</div>`;
    }).join('');
    let footer = `<button class="btn" onclick="closeModal()">关闭</button>`;
    if (s.status === '未点名') footer += `<button class="btn primary" onclick="closeModal();Teacher.checkInModal('${s.id}')">去点名</button>`;
    openModal(`课次详情 · ${esc(cls.name)}`, `
      <div class="detail-grid">
        <div class="detail-kv"><span>上课时间</span><b>${s.date} ${s.startTime}-${s.endTime}</b></div>
        <div class="detail-kv"><span>教室</span><b>${esc(s.room)}</b></div>
        <div class="detail-kv"><span>课程主题</span><b>${esc(s.topic)}</b></div>
        <div class="detail-kv"><span>状态</span><b>${s.status === '已完成' ? '已点名 · ' + (s.checkedAt || '') : '待点名'}</b></div>
      </div>
      <div class="detail-sec-title">点名情况</div>
      ${rows}
      ${s.status === '已完成' ? `<div class="detail-sec-title">课堂点评</div><div class="xs" style="line-height:1.75;color:var(--text-2)">${esc(s.feedback)}</div>
      <div class="detail-sec-title">作业布置</div><div class="xs" style="line-height:1.75;color:var(--text-2)">${esc(s.homework)}</div>` : ''}`,
      footer, true);
  },
  classModal(classId) {
    const cls = classById(classId);
    if (!cls) return;
    const c = courseById(cls.courseId);
    const rows = cls.studentIds.map(sid => {
      const st = studentById(sid);
      const rem = courseRemaining(sid, cls.courseId);
      return `<div class="att-row"><span class="aa">${esc(st.avatar)}</span><div class="an"><b>${esc(st.name)}</b><span class="${rem <= LOW_THRESHOLD ? 'low' : ''}">${c.name} 剩余 ${rem} 课时</span></div>${rem <= LOW_THRESHOLD ? '<span class="badge b-red">课时不足</span>' : '<span class="badge b-green">课时充足</span>'}</div>`;
    }).join('');
    openModal(`班级学员 · ${esc(cls.name)}`, `
      <div class="detail-kv"><span>课程</span><b>${esc(c.name)}</b></div>
      <div class="detail-kv"><span>上课时间</span><b>${cls.weekday === 0 ? '周日' : '周' + ['', '一', '二', '三', '四', '五', '六'][cls.weekday]} ${cls.startTime}-${cls.endTime}</b></div>
      <div class="detail-kv"><span>教室</span><b>${esc(cls.room)}</b></div>
      <div class="detail-sec-title">学员名单（${cls.studentIds.length}/${cls.capacity}）</div>
      ${rows}`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`, true);
  },
  certModal() {
    const t = currentTeacher();
    openModal('资质证书', `
      <div class="detail-kv"><span>教师资格</span><b>高级中学美术教师资格证</b></div>
      <div class="detail-kv"><span>专业背景</span><b>美术教育 · 本科</b></div>
      <div class="detail-kv"><span>教龄</span><b>${t.years} 年 · ${t.level === '资深' ? '资深教师' : t.level}</b></div>
      <div class="detail-kv"><span>教学专长</span><b>水粉 / 创意线描 / 综合材料</b></div>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  campusModal() {
    openModal('校区信息', `
      <div class="detail-kv"><span>校区</span><b>${esc(DB.campus.name)}</b></div>
      <div class="detail-kv"><span>地址</span><b>${esc(DB.campus.address)}</b></div>
      <div class="detail-kv"><span>营业时间</span><b>${DB.campus.hours}</b></div>
      <div class="detail-kv"><span>教务电话</span><b>${DB.campus.phone}</b></div>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  contactAdmin() { toast('已发送消息给教务老师，请保持电话畅通'); }
};

/* ---------------- 课表卡片 ---------------- */
function tSessCard(s, compact) {
  const cls = classById(s.classId);
  const c = courseById(cls.courseId);
  const isToday = s.date === APP_TODAY;
  const leaveCnt = s.attendance.filter(a => a.status === '请假' && a.leaveRequested).length;
  let action = s.status === '未点名'
    ? `<button class="btn primary sm" onclick="Teacher.checkInModal('${s.id}')">去点名</button>`
    : `<button class="btn sm" onclick="Teacher.viewSessionModal('${s.id}')">查看点名</button>`;
  return `<div class="tsess ${isToday ? 'today' : ''}">
    <div class="ttime"><b>${s.startTime}</b><span class="tend">${s.endTime}</span><span class="tday">${weekdayLabel(s.date)}${isToday ? ' 今天' : ''}</span></div>
    <div class="tmain">
      <div class="tname">${esc(cls.name)}</div>
      <div class="tmeta">${s.date.slice(5)} · ${esc(s.room)} · ${esc(c.name)}</div>
      <div class="ttopic">主题：${esc(s.topic || c.name + '常规课')}</div>
      <div class="tfoot">
        <span class="lft">${s.status === '已完成' ? `已点名 · ${s.checkedAt || ''}` : (leaveCnt ? `${leaveCnt} 人已请假 · 共 ${s.attendance.length} 人` : `共 ${s.attendance.length} 名学员`)}</span>
        <span class="badge ${s.status === '已完成' ? 'b-green' : 'b-amber'}">${s.status === '已完成' ? '已点名' : '待点名'}</span>
        ${action}
      </div>
    </div>
  </div>`;
}

function teacherSchedule() {
  const t = currentTeacher();
  const all = teacherSessions(t.id);
  const weekStart = WEEK_DATES[0].date, weekEnd = WEEK_DATES[6].date;
  const today = all.filter(s => s.date === APP_TODAY);
  const weekOther = all.filter(s => s.date !== APP_TODAY && s.date >= weekStart && s.date <= weekEnd);
  const later = all.filter(s => s.date > weekEnd);
  const weekCount = all.filter(s => s.date >= weekStart && s.date <= weekEnd).length;
  const monthDone = all.filter(s => s.status === '已完成' && s.date.startsWith('2026-12')).length;
  const students = new Set();
  DB.classes.filter(c => c.teacherId === t.id).forEach(c => c.studentIds.forEach(id => students.add(id)));
  const body = `
    <div class="t-hero">
      <div class="th-row">
        <div class="th-av">${esc(t.name.slice(0, 1))}</div>
        <div><div class="th-nm">${t.name}，下午好</div><div class="th-sub">${t.title} · ${t.level} · 教龄 ${t.years} 年 · 评分 ${t.rating}</div></div>
      </div>
      <div class="th-stats">
        <div><b>${weekCount}</b><span>本周课次</span></div>
        <div><b>${monthDone}</b><span>本月已点名</span></div>
        <div><b>${students.size}</b><span>带班学员</span></div>
      </div>
    </div>
    <div class="sec-hd"><h3>今日课程</h3><span class="xs muted">${APP_TODAY.slice(5)} ${weekdayLabel(APP_TODAY)}</span></div>
    ${today.length ? today.map(s => tSessCard(s)).join('') : `<div class="empty">${ICONS.empty}今天没有排课，好好休息</div>`}
    <div class="sec-hd"><h3>本周其他课程</h3><span class="xs muted">12-21 ~ 12-27</span></div>
    ${weekOther.length ? weekOther.map(s => tSessCard(s)).join('') : `<div class="empty">${ICONS.empty}本周暂无其他课次</div>`}
    ${later.length ? `<div class="sec-hd"><h3>后续安排</h3><span class="xs muted">下周及以后</span></div>${later.map(s => tSessCard(s)).join('')}` : ''}`;
  return { body, flush: true };
}

function teacherAttendance() {
  const t = currentTeacher();
  const all = teacherSessions(t.id);
  const pending = all.filter(s => s.status === '未点名');
  const done = all.filter(s => s.status === '已完成').slice().reverse().slice(0, 8);
  return {
    top: tHeader('课堂点名', `${t.name} · 待点名与已点名记录`),
    body: `
      <div class="sec-hd"><h3>待点名课次</h3><span class="xs muted">${pending.length} 节</span></div>
      ${pending.length ? pending.map(s => tSessCard(s)).join('') : `<div class="empty">${ICONS.empty}暂无待点名课次</div>`}
      <div class="sec-hd"><h3>已点名记录</h3><span class="xs muted">最近 ${done.length} 节</span></div>
      ${done.length ? done.map(s => tSessCard(s)).join('') : `<div class="empty">${ICONS.empty}暂无已点名记录</div>`}`
  };
}

function teacherMe() {
  const t = currentTeacher();
  const all = teacherSessions(t.id);
  const weekStart = WEEK_DATES[0].date, weekEnd = WEEK_DATES[6].date;
  const weekCount = all.filter(s => s.date >= weekStart && s.date <= weekEnd).length;
  const monthDone = all.filter(s => s.status === '已完成' && s.date.startsWith('2026-12')).length;
  const myClasses = DB.classes.filter(c => c.teacherId === t.id);
  const students = new Set();
  myClasses.forEach(c => c.studentIds.forEach(id => students.add(id)));
  return {
    top: tHeader('我的', `${t.name} · ${t.title}`),
    body: `
      <div class="t-profile">
        <div class="tp-top">
          <div class="tp-av">${esc(t.name.slice(0, 1))}</div>
          <div><div class="tp-nm">${t.name} <span class="badge">${t.level}</span></div><div class="tp-sub">${t.title} · 教龄 ${t.years} 年 · 评分 ${t.rating}</div></div>
        </div>
        <div class="tp-stats">
          <div><b>${weekCount}</b><span>本周课次</span></div>
          <div><b>${monthDone}</b><span>本月已点名</span></div>
          <div><b>${students.size}</b><span>带班学员</span></div>
        </div>
      </div>
      <div class="sec-hd"><h3>我的班级</h3><span class="xs muted">${myClasses.length} 个班</span></div>
      ${myClasses.map(c => {
        const course = courseById(c.courseId);
        return `<div class="class-mini" onclick="Teacher.classModal('${c.id}')">
          ${artOf(course)}
          <div class="cm"><b>${esc(c.name)}</b><span>${c.weekday === 0 ? '周日' : '周' + ['', '一', '二', '三', '四', '五', '六'][c.weekday]} ${c.startTime}-${c.endTime} · ${esc(c.room)} · ${c.studentIds.length} 名学员</span></div>
          <span class="arrow" style="color:var(--text-3);font-size:14px">›</span>
        </div>`;
      }).join('')}
      <div class="sec-hd"><h3>教学专长</h3></div>
      <div class="row wrap" style="gap:6px">
        <span class="badge b-brand">少儿美术</span><span class="badge b-brand">水粉</span><span class="badge b-brand">创意线描</span><span class="badge b-brand">综合材料</span>
      </div>
      <div style="height:12px"></div>
      <div class="menu-list">
        <div class="menu-row" onclick="Teacher.certModal()">${ICONS.doc}资质证书<span class="extra">${teacherById(t.id).level === '资深' ? '资深教师' : t.level}</span><span class="arrow">›</span></div>
        <div class="menu-row" onclick="Teacher.campusModal()">${ICONS.pin}校区信息<span class="extra">${esc(DB.campus.short)}</span><span class="arrow">›</span></div>
        <div class="menu-row" onclick="Teacher.contactAdmin()">${ICONS.phone}联系教务<span class="arrow">›</span></div>
        <div class="menu-row" onclick="toast('知芽成长中心教师端 · v1.0.0')">${ICONS.spark}关于教师端<span class="extra">v1.0.0</span><span class="arrow">›</span></div>
      </div>
      <p class="foot-note">知芽成长中心 · 教师端 H5 · v1.0.0</p>`
  };
}

function renderTeacher(keepScroll) {
  const st = UI.teacher;
  const old = $('#tBody');
  const oldScroll = keepScroll && old ? old.scrollTop : 0;
  const views = { schedule: teacherSchedule, attendance: teacherAttendance, me: teacherMe };
  const page = (views[st.view] || teacherSchedule)();
  $('#page-teacher').innerHTML = `<div class="device-wrap"><div>
    <div class="phone"><div class="phone-screen ${st.view === 'schedule' ? 'dark-top' : ''}">
      <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
      ${page.top || ''}
      <div class="m-body ${page.flush ? 'body-flush' : ''}" id="tBody">${page.body || ''}</div>
      ${tTabbar()}
    </div></div>
    <div class="device-hint">教师端 H5 · 点击页面元素体验完整流程</div>
  </div></div>`;
  if (keepScroll) { const nb = $('#tBody'); if (nb) nb.scrollTop = oldScroll; }
}
