/* ============================================================
   教务工作台 PC
   ============================================================ */

function monthConsumedByCourse() {
  const map = {};
  DB.sessions.forEach(s => {
    if (s.status !== '已完成' || !s.date.startsWith('2026-12')) return;
    const cid = classById(s.classId).courseId;
    const n = s.attendance.filter(a => a.status === '到课' || a.status === '缺勤').length;
    map[cid] = (map[cid] || 0) + n;
  });
  return map;
}
function consumedTotal() {
  const m = monthConsumedByCourse();
  return sum(Object.values(m));
}
function monthPayments(type) {
  return DB.payments.filter(p => p.time.startsWith('2026-12') && p.type !== '退费');
}
function monthRefunds() {
  return DB.payments.filter(p => p.time.startsWith('2026-12') && p.type === '退费');
}
function teacherOwnedClassIds(tid) { return DB.classes.filter(c => c.teacherId === tid).map(c => c.id); }

const Admin = {
  menu(m) { UI.admin.menu = m; renderAdmin(); },
  setLeadFilter(f) { UI.admin.leadFilter = f; renderAdmin(); },
  setStuFilter(f) { UI.admin.stuFilter = f; renderAdmin(); },
  setStuKw(v) { UI.admin.stuKw = v; const box = $('#stuTableBox'); if (box) box.innerHTML = stuTableHtml(); },
  setPayFilter(f) { UI.admin.payFilter = f; renderAdmin(); },

  /* ================= 线索与试听 ================= */
  addLeadModal() {
    const courses = DB.courses.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
    const sources = ['老带新', '公众号', '地推活动', '抖音团购', '朋友推荐', '官网表单'].map(s => `<option>${s}</option>`).join('');
    openModal('新增线索', `
      <div class="form-grid">
        <label class="field"><span>学员昵称<em>*</em></span><input id="nlChild" placeholder="如：团团"></label>
        <label class="field"><span>家长称呼<em>*</em></span><input id="nlParent" placeholder="如：团团妈妈"></label>
        <label class="field"><span>联系电话<em>*</em></span><input id="nlPhone" placeholder="如：138****0000"></label>
        <label class="field"><span>意向课程</span><select id="nlCourse">${courses}</select></label>
        <label class="field"><span>线索来源</span><select id="nlSource">${sources}</select></label>
        <label class="field"><span>负责人</span><select id="nlOwner"><option>招生一组</option><option>招生二组</option></select></label>
      </div>
      <label class="field" style="margin-bottom:0"><span>跟进备注</span><textarea id="nlNote" placeholder="孩子情况、家长诉求、方便联系的时间…"></textarea></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveLead()">保存线索</button>`, true);
  },
  saveLead() {
    const child = ($('#nlChild').value || '').trim();
    const parent = ($('#nlParent').value || '').trim();
    const phone = ($('#nlPhone').value || '').trim();
    if (!child || !parent || !phone) { toast('请填写学员昵称、家长称呼与联系电话'); return; }
    DB.leads.unshift({
      id: nextLeadId(), child, parent, phone, source: $('#nlSource').value, intentCourseId: $('#nlCourse').value,
      stage: '待跟进', owner: $('#nlOwner').value, note: ($('#nlNote').value || '').trim() || '新录入线索，待首次联系', createdAt: nowDateTime(), trial: null
    });
    closeModal(); renderAdmin(true);
    toast(`线索「${child}」已录入，记得及时跟进`);
  },
  followModal(id) {
    const l = leadById(id);
    if (!l) return;
    const stages = ['待跟进', '已预约试听', '已试听', '已报名', '已流失'];
    openModal('跟进线索', `
      <p class="muted" style="margin:0 0 10px">${esc(l.child)} · ${esc(l.parent)} · 意向 ${esc(courseById(l.intentCourseId).name)} · ${esc(l.source)}</p>
      <label class="field"><span>跟进记录</span>
        <textarea id="flNote" placeholder="本次沟通内容、家长顾虑与下一步安排">${esc(l.note || '')}</textarea></label>
      <label class="field" style="margin-bottom:0"><span>更新阶段</span>
        <select id="flStage">${stages.map(s => `<option ${l.stage === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <p class="muted xs" style="margin:10px 0 0">线索阶段：待跟进 → 已预约试听 → 已试听 → 已报名；暂不考虑可标记已流失。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveFollow('${id}')">保存跟进</button>`);
  },
  saveFollow(id) {
    const l = leadById(id);
    if (!l) return;
    const note = ($('#flNote').value || '').trim();
    if (note) l.note = note;
    l.stage = $('#flStage').value;
    closeModal(); renderAdmin(true);
    toast('跟进记录已保存');
  },
  trialModal(id) {
    const l = leadById(id);
    if (!l) return;
    const cid = (l.trial && l.trial.courseId) || l.intentCourseId;
    const courses = DB.courses.map(c => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
    const dates = BOOK_DATES.map(d => `<option value="${d.v}">${d.label}</option>`).join('');
    const times = ['10:00-11:00', '14:00-15:30', '16:30-18:00'].map(t => `<option ${l.trial && l.trial.time === t ? 'selected' : ''}>${t}</option>`).join('');
    const teachers = DB.teachers.filter(t => t.status === '在职').map(t => `<option value="${t.id}" ${l.trial && l.trial.teacherId === t.id ? 'selected' : ''}>${t.name} · ${t.title}（${t.skills.join('/')}）</option>`).join('');
    openModal(l.trial ? '修改试听预约' : '预约试听', `
      <p class="muted" style="margin:0 0 10px">${esc(l.child)}（${esc(l.parent)}）· 意向 ${esc(courseById(l.intentCourseId).name)}</p>
      <div class="form-grid">
        <label class="field"><span>试听课程</span><select id="trCourse">${courses}</select></label>
        <label class="field"><span>试听教师</span><select id="trTeacher">${teachers}</select></label>
        <label class="field"><span>试听日期</span><select id="trDate">${dates}</select></label>
        <label class="field"><span>试听时段</span><select id="trTime">${times}</select></label>
      </div>
      <p class="muted xs" style="margin:0">预约成功后线索进入「已预约试听」，试听结束请及时标记并跟进转化。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveTrial('${id}')">确认预约</button>`);
  },
  saveTrial(id) {
    const l = leadById(id);
    if (!l) return;
    const trial = { courseId: $('#trCourse').value, teacherId: $('#trTeacher').value, date: $('#trDate').value, time: $('#trTime').value, status: '待试听' };
    l.trial = trial; l.intentCourseId = trial.courseId; l.stage = '已预约试听';
    closeModal(); renderAdmin(true);
    toast(`${l.child} 试听已预约：${trial.date.slice(5)} ${trial.time} · ${teacherById(trial.teacherId).name}`);
  },
  trialDone(id) {
    const l = leadById(id);
    if (!l || !l.trial) return;
    l.trial.status = '已试听'; l.stage = '已试听';
    renderAdmin(true);
    toast(`${l.child} 试听完成，可跟进转化报名`);
  },
  enrollModal(id) {
    const l = leadById(id);
    if (!l) return;
    const cid = (l.trial && l.trial.courseId) || l.intentCourseId;
    const c = courseById(cid);
    const list = DB.classes.filter(cls => cls.courseId === cid);
    if (!list.length) { toast(`「${c.name}」暂无可报名班级`); return; }
    const clsOpts = list.map(cls => `<option value="${cls.id}">${esc(cls.name)} · ${teacherById(cls.teacherId).name} · ${weekdayText(cls.weekday)} ${cls.startTime}-${cls.endTime} · ${esc(cls.room)}（${cls.studentIds.length}/${cls.capacity}）</option>`).join('');
    const packOpts = c.packs.map((p, i) => `<option value="${p.hours}" ${i === 0 ? 'selected' : ''}>${p.hours} 课时 · ${fmtY(p.price)}</option>`).join('');
    openModal('试听转化 · 报名缴费', `
      <div class="readonly-info" style="font-size:11.5px;color:var(--text-2);background:var(--surface-2);border:1px solid var(--line);border-radius:10px;padding:9px 11px;margin-bottom:12px">
        学员 <b style="color:var(--text)">${esc(l.child)}</b> · 家长 ${esc(l.parent)} · ${esc(l.phone)} · 意向课程 <b style="color:var(--text)">${esc(c.name)}</b>
      </div>
      <label class="field"><span>报名班级</span><select id="enClass">${clsOpts}</select></label>
      <div class="form-grid">
        <label class="field"><span>课时包</span><select id="enPack">${packOpts}</select></label>
        <label class="field"><span>支付方式</span><select id="enPay"><option>微信支付</option><option>支付宝</option><option>现金</option><option>银行卡</option></select></label>
      </div>
      <p class="muted xs" style="margin:0">确认后自动生成学员档案、课时包与缴费记录，并把学员加入所选班级的待上课次。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doEnroll('${id}')">确认报名并缴费</button>`);
  },
  doEnroll(leadId) {
    const l = leadById(leadId);
    if (!l) return;
    if (l.studentId) { toast('该线索已完成报名'); return; }
    const cls = classById($('#enClass').value);
    if (!cls) { toast('请选择报名班级'); return; }
    const hours = Number($('#enPack').value);
    const pay = $('#enPay').value;
    const c = courseById(cls.courseId);
    const pack = c.packs.find(p => p.hours === hours) || c.packs[0];
    const sid = nextStudentId();
    DB.students.push({ id: sid, name: l.child, avatar: l.child.slice(0, 1), parent: l.parent, phone: l.phone, joined: APP_TODAY, status: '在读', source: l.source, tag: `新报名 · ${c.name}` });
    const pkg = { id: nextPkgId(), studentId: sid, courseId: c.id, name: `${c.name} ${pack.hours}课时包`, total: pack.hours, used: 0, price: pack.price, purchasedAt: APP_TODAY, expireAt: addYear(APP_TODAY, 1), status: '有效' };
    DB.packages.push(pkg);
    DB.payments.unshift({ id: nextPaymentId(), studentId: sid, courseId: c.id, packageName: pkg.name, hours: pack.hours, type: '新报', amount: pack.price, payMethod: pay, time: nowDateTime(), packageId: pkg.id });
    cls.studentIds.push(sid);
    DB.sessions.forEach(s => { if (s.classId === cls.id && s.status === '未点名' && s.date >= APP_TODAY) s.attendance.push({ studentId: sid, status: '未点名' }); });
    l.stage = '已报名'; l.studentId = sid;
    if (l.trial) l.trial.status = '已转化';
    closeModal(); renderAdmin(true);
    toast(`${l.child} 报名成功：${cls.name} · ${pack.hours} 课时，实收 ${fmtY(pack.price)}`);
  },

  /* ================= 学员与课时 ================= */
  studentModal(id) {
    const s = studentById(id);
    if (!s) return;
    const pkgs = studentPackages(id).slice().sort((a, b) => (a.status === '有效' ? 0 : 1) - (b.status === '有效' ? 0 : 1) || (b.purchasedAt > a.purchasedAt ? 1 : -1));
    const lows = lowCourses(id);
    const done = [];
    DB.sessions.forEach(ses => {
      if (ses.status !== '已完成') return;
      const cid = classById(ses.classId).courseId;
      if (!studentClassIds(id).includes(ses.classId)) return;
      const entry = sessionForStudent(ses, id);
      if (entry) done.push({ ses, entry });
    });
    done.sort((a, b) => ((b.ses.date + b.ses.startTime) > (a.ses.date + a.ses.startTime) ? 1 : -1));
    const pkgRows = pkgs.map(p => {
      const c = courseById(p.courseId);
      const rem = p.total - p.used;
      const low = p.status === '有效' && rem <= LOW_THRESHOLD;
      return `<div class="pkg-row">
        ${artOf(c)}
        <div class="pkg-i"><b>${esc(c.name)} · ${esc(p.name)}</b><span>购于 ${p.purchasedAt} · 到期 ${p.expireAt} · 实付 ${fmtY(p.price)} · 已用 ${p.used}/${p.total}</span></div>
        <span class="pkg-rem ${low ? 'low' : ''}" style="margin-right:8px">剩 ${rem}</span>
        ${badge(p.status)}
        ${p.status === '有效' ? `<span style="color:var(--brand);cursor:pointer;font-size:10px;font-weight:600" onclick="closeModal();Admin.renewModal('${id}','${p.courseId}')">续费</span>${rem > 0 ? `<span style="color:var(--red);cursor:pointer;font-size:10px;font-weight:600;margin-left:6px" onclick="closeModal();Admin.refundModal('${id}','${p.id}')">退费</span>` : ''}` : `<span style="color:var(--brand);cursor:pointer;font-size:10px;font-weight:600" onclick="closeModal();Admin.renewModal('${id}','${p.courseId}')">续费</span>`}
      </div>`;
    }).join('');
    const recentAtt = done.slice(0, 6).map(({ ses, entry }) => {
      const cls = classById(ses.classId);
      return `<li><div class="mi-n"><b>${ses.date.slice(5)} · ${esc(cls.name)}</b><span>${ses.topic || ''} · ${esc(ses.room)}</span></div><span class="mi-q">${badge(entry.status)}</span></li>`;
    }).join('');
    openModal('学员档案', `
      <div class="row between" style="margin-bottom:12px">
        <div class="av-cell"><span class="av" style="width:36px;height:36px;border-radius:10px;font-size:14px">${esc(s.avatar)}</span><div><b style="font-size:14px">${esc(s.name)}</b><small>${esc(s.parent)} · ${s.phone} · ${s.joined} 入学 · ${esc(s.source)}</small></div></div>
        <div class="row" style="gap:6px">${badge(s.status)}${lows.length ? '<span class="badge b-red">课时不足</span>' : ''}</div>
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>剩余课时</span><b style="color:${lows.length ? 'var(--red)' : 'var(--brand-2)'}">${studentRemaining(id)} 课时</b></div>
        <div class="detail-kv"><span>已消课时</span><b>${studentUsed(id)} 课时</b></div>
        <div class="detail-kv"><span>在读课程</span><b>${studentClasses(id).map(c => courseById(c.courseId).name).filter((v, i, a) => a.indexOf(v) === i).join(' / ')}</b></div>
        <div class="detail-kv"><span>学员标签</span><b>${esc(s.tag || '—')}</b></div>
      </div>
      ${lows.length ? `<div class="err-tip on" style="margin-top:10px;color:var(--warn);background:var(--warn-soft);border-color:color-mix(in srgb,var(--warn) 30%,transparent)">${lows.map(l => `「${l.courseName}」仅剩 ${l.remaining} 课时`).join('；')}，建议尽快续费。</div>` : ''}
      <div class="detail-sec-title">课时包（${pkgs.length}）</div>
      ${pkgRows || '<div class="muted xs">暂无课时包</div>'}
      <div class="detail-sec-title">最近上课记录</div>
      ${recentAtt ? `<ul class="mini-items">${recentAtt}</ul>` : '<div class="muted xs">暂无上课记录</div>'}`,
      `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();Admin.renewModal('${id}')">续费</button>`, true);
  },
  renewModal(studentId, courseId) {
    const s = studentById(studentId);
    if (!s) return;
    const cids = studentClasses(studentId).map(c => c.courseId).filter((v, i, a) => a.indexOf(v) === i);
    const list = cids.length ? cids : DB.courses.map(c => c.id);
    let cid = courseId || list[0];
    if (!list.includes(cid)) cid = list[0];
    const c = courseById(cid);
    UI.admin._renewSid = studentId;
    openModal('续费 · 选择课时包', `
      <p class="muted" style="margin:0 0 10px">${esc(s.name)} · ${esc(s.parent)} · 当前剩余 <b style="color:var(--brand-2)">${studentRemaining(studentId)}</b> 课时</p>
      <label class="field"><span>续费课程</span>
        <select id="rnCourse" onchange="Admin.renewCourseChange()">${list.map(id => `<option value="${id}" ${id === cid ? 'selected' : ''}>${esc(courseById(id).name)} · 剩余 ${courseRemaining(studentId, id)} 课时</option>`).join('')}</select></label>
      <div class="form-grid">
        <label class="field"><span>课时包</span><select id="rnPack">${c.packs.map(p => `<option value="${p.hours}">${p.hours} 课时 · ${fmtY(p.price)}</option>`).join('')}</select></label>
        <label class="field"><span>支付方式</span><select id="rnPay"><option>微信支付</option><option>支付宝</option><option>现金</option><option>银行卡</option></select></label>
      </div>
      <p class="muted xs" id="rnHint" style="margin:0">${hintRenew(s, courseById(cid))}</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doRenew('${studentId}')">确认续费并收款</button>`);
  },
  renewCourseChange() {
    const cid = $('#rnCourse').value;
    const c = courseById(cid);
    const packEl = $('#rnPack');
    if (packEl) packEl.innerHTML = c.packs.map(p => `<option value="${p.hours}">${p.hours} 课时 · ${fmtY(p.price)}</option>`).join('');
    const hint = $('#rnHint');
    const sid = UI.admin._renewSid;
    if (hint && sid) hint.textContent = hintRenew(studentById(sid), c);
  },
  doRenew(studentId) {
    const s = studentById(studentId);
    if (!s) return;
    const cid = $('#rnCourse').value;
    const hours = Number($('#rnPack').value);
    const pay = $('#rnPay').value;
    const c = courseById(cid);
    renewPackage(studentId, cid, hours, pay);
    closeModal(); renderAdmin(true);
    toast(`续费成功：${s.name}「${c.name}」+${hours} 课时，实收 ${fmtY(courseById(cid).packs.find(p => p.hours === hours)?.price || 0)}`);
  },
  refundModal(studentId, pkgId) {
    const p = packageById(pkgId);
    if (!p) return;
    const s = studentById(studentId);
    const remain = p.total - p.used;
    const refund = round2(p.price * remain / p.total);
    openModal('课时包退费', `
      <p style="margin:0 0 10px">确定要为 <b>${esc(s.name)}</b> 办理退费吗？</p>
      <div class="detail-kv"><span>课程 / 课时包</span><b>${esc(courseById(p.courseId).name)} · ${esc(p.name)}</b></div>
      <div class="detail-kv"><span>原价 / 已用</span><b>${fmtY(p.price)} / ${p.used} 课时</b></div>
      <div class="detail-kv"><span>剩余课时</span><b>${remain} 课时（退费后收回）</b></div>
      <div class="modal-tot"><span>预计退费金额（按剩余比例）</span><b>${fmtY(refund)}</b></div>
      <label class="field" style="margin:10px 0 0"><span>退费原因</span>
        <select id="rfReason"><option>搬家 / 时间冲突</option><option>课程调整</option><option>孩子暂不适应</option><option>其他原因</option></select></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doRefund('${studentId}','${pkgId}')">确认退费</button>`);
  },
  doRefund(studentId, pkgId) {
    const reason = ($('#rfReason') && $('#rfReason').value) || '';
    const r = refundPackage(pkgId, reason);
    if (!r) { toast('该课时包当前不可退费'); return; }
    closeModal(); renderAdmin(true);
    toast(`已退费 ${fmtY(r.refund)}，收回 ${r.remain} 课时`);
  },

  /* ================= 班级排课 ================= */
  addSessionModal(preClassId) {
    const classes = DB.classes.map(c => `<option value="${c.id}" ${c.id === preClassId ? 'selected' : ''}>${esc(c.name)} · ${esc(courseById(c.courseId).name)} · ${teacherById(c.teacherId).name}</option>`).join('');
    const rooms = ROOMS.map(r => `<option>${r}</option>`).join('');
    const teachers = DB.teachers.map(t => `<option value="${t.id}">${t.name} · ${t.title}</option>`).join('');
    openModal('新增排课', `
      <div class="err-tip" id="nsErr"></div>
      <div class="form-grid">
        <label class="field"><span>班级<em>*</em></span><select id="nsClass" onchange="Admin.syncSessionForm()">${classes}</select></label>
        <label class="field"><span>上课日期<em>*</em></span><input id="nsDate" type="date" value="2026-12-28"></label>
        <label class="field"><span>开始时间<em>*</em></span><input id="nsStart" type="time" value="16:30"></label>
        <label class="field"><span>结束时间<em>*</em></span><input id="nsEnd" type="time" value="18:00"></label>
        <label class="field"><span>教室<em>*</em></span><select id="nsRoom">${rooms}</select></label>
        <label class="field"><span>授课教师<em>*</em></span><select id="nsTeacher">${teachers}</select></label>
      </div>
      <label class="field" style="margin-bottom:0"><span>课程主题</span><input id="nsTopic" placeholder="如：几何形体组合写生"></label>
      <p class="muted xs" style="margin:10px 0 0">保存时自动校验教师、教室与班级在同一时段是否冲突；排课成功后立即同步到教师端课表与家长端课表。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveSession()">确认排课</button>`, true);
    Admin.syncSessionForm();
  },
  syncSessionForm(keepTopic) {
    const sel = $('#nsClass');
    if (!sel) return;
    const cls = classById(sel.value);
    const c = courseById(cls.courseId);
    if ($('#nsStart')) $('#nsStart').value = cls.startTime;
    if ($('#nsEnd')) $('#nsEnd').value = cls.endTime;
    if ($('#nsRoom')) $('#nsRoom').value = cls.room;
    if ($('#nsTeacher')) $('#nsTeacher').value = cls.teacherId;
    if ($('#nsTopic') && !keepTopic) $('#nsTopic').value = `${c.name}常规课`;
    const err = $('#nsErr'); if (err) err.classList.remove('on');
  },
  saveSession() {
    const cls = classById($('#nsClass').value);
    const date = ($('#nsDate').value || '').trim();
    const startTime = ($('#nsStart').value || '').trim();
    const endTime = ($('#nsEnd').value || '').trim();
    const room = $('#nsRoom').value;
    const teacherId = $('#nsTeacher').value;
    const topic = ($('#nsTopic').value || '').trim() || `${courseById(cls.courseId).name}常规课`;
    const err = $('#nsErr');
    const fail = msg => { if (err) { err.textContent = msg; err.classList.add('on'); } toast(msg); };
    if (!date) { fail('请选择上课日期'); return; }
    if (!startTime || !endTime) { fail('请填写开始与结束时间'); return; }
    if (toMin(endTime) <= toMin(startTime)) { fail('结束时间必须晚于开始时间'); return; }
    const conflict = sessionConflict({ classId: cls.id, date, startTime, endTime, teacherId, room }, null);
    if (conflict) { fail(conflict); return; }
    const s = {
      id: nextSessionId(), classId: cls.id, date, startTime, endTime, room, teacherId,
      status: '未点名', topic, feedback: '', homework: '', checkedAt: null,
      attendance: cls.studentIds.map(sid => ({ studentId: sid, status: '未点名' }))
    };
    DB.sessions.push(s);
    closeModal(); renderAdmin(true);
    toast(`排课成功：${cls.name} ${date} ${startTime}-${endTime}，已同步教师端与家长端`);
  },
  sessionModal(id) {
    const s = sessionById(id);
    if (!s) return;
    const cls = classById(s.classId), c = courseById(cls.courseId);
    const rows = s.attendance.map(a => {
      const st = studentById(a.studentId);
      const txt = s.status === '已完成' ? (a.status === '未点名' ? '—' : a.status) : (a.status === '请假' ? '已请假：' + (a.leaveNote || '') : '未点名');
      return `<div class="att-line"><span class="an">${esc(st.name)}</span>${s.status === '已完成' ? attBadge(a.status) : `<span class="xs muted">${esc(txt)}</span>`}</div>`;
    }).join('');
    let footer = `<button class="btn" onclick="closeModal()">关闭</button>`;
    if (s.status === '未点名') footer += `<button class="btn primary" onclick="Admin.cancelSessionConfirm('${id}')">取消排课</button>`;
    openModal('排课详情', `
      <div class="row between" style="margin-bottom:10px">
        <div><b style="font-size:14px">${esc(cls.name)}</b><span class="muted xs" style="margin-left:8px">${s.id}</span></div>
        ${sessionBadge(s)}
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>课程</span><b>${esc(c.name)}</b></div>
        <div class="detail-kv"><span>上课时间</span><b>${s.date} ${weekdayLabel(s.date)} ${s.startTime}-${s.endTime}</b></div>
        <div class="detail-kv"><span>授课教师</span><b>${teacherById(s.teacherId).name}（${teacherById(s.teacherId).title}）</b></div>
        <div class="detail-kv"><span>教室</span><b>${esc(s.room)}</b></div>
        <div class="detail-kv"><span>课程主题</span><b>${esc(s.topic)}</b></div>
        <div class="detail-kv"><span>点名时间</span><b>${s.checkedAt || '—'}</b></div>
      </div>
      <div class="detail-sec-title">学员名单（${s.attendance.length} 人）</div>
      ${rows}
      ${s.status === '已完成' ? `<div class="detail-sec-title">课堂点评</div><div class="xs" style="line-height:1.75;color:var(--text-2)">${esc(s.feedback)}</div><div class="detail-sec-title">作业布置</div><div class="xs" style="line-height:1.75;color:var(--text-2)">${esc(s.homework)}</div>` : ''}`,
      footer, true);
  },
  cancelSessionConfirm(id) {
    const s = sessionById(id);
    if (!s) return;
    openModal('取消排课', `
      <p style="margin:0 0 8px">确定取消 <b>${esc(classById(s.classId).name)}</b>（${s.date} ${s.startTime}-${s.endTime}）的排课吗？</p>
      <p class="muted xs" style="margin:0">仅「未点名」课次可取消；取消后将从教师端、家长端课表中同步移除。</p>`,
      `<button class="btn" onclick="closeModal()">再想想</button><button class="btn primary" onclick="Admin.doCancelSession('${id}')">确认取消排课</button>`);
  },
  doCancelSession(id) {
    const s = sessionById(id);
    if (!s) return;
    s.status = '已取消';
    closeModal(); renderAdmin(true);
    toast('已取消排课，教师端与家长端已同步移除');
  },

  /* ================= 教师管理 ================= */
  teacherModal(id) {
    const t = teacherById(id);
    if (!t) return;
    const clsList = DB.classes.filter(c => c.teacherId === id);
    const done = DB.sessions.filter(s => s.teacherId === id && s.status === '已完成' && s.date.startsWith('2026-12'));
    const pending = DB.sessions.filter(s => s.teacherId === id && s.status === '未点名');
    const students = new Set();
    clsList.forEach(c => c.studentIds.forEach(sid => students.add(sid)));
    openModal('教师详情', `
      <div class="row between" style="margin-bottom:12px">
        <div class="av-cell"><span class="av sun" style="width:36px;height:36px;border-radius:10px;font-size:14px">${esc(t.name.slice(0, 1))}</span><div><b style="font-size:14px">${t.name}</b><small>${esc(t.title)} · 教龄 ${t.years} 年 · ${t.phone}</small></div></div>
        <div class="row" style="gap:6px">${badge('在职')}<span class="badge b-gold">${t.level}</span></div>
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>教学专长</span><b>${t.skills.map(skillName).join(' / ')}</b></div>
        <div class="detail-kv"><span>学员评分</span><b>${t.rating}</b></div>
        <div class="detail-kv"><span>带班数量</span><b>${clsList.length} 个班</b></div>
        <div class="detail-kv"><span>在读学员</span><b>${students.size} 人</b></div>
        <div class="detail-kv"><span>本月已点名</span><b>${done.length} 节</b></div>
        <div class="detail-kv"><span>待点名课次</span><b>${pending.length} 节</b></div>
      </div>
      <div class="detail-kv" style="border-bottom:0;align-items:flex-start"><span>教师简介</span><b style="max-width:380px">${esc(t.intro)}</b></div>
      <div class="detail-sec-title">带班列表</div>
      <ul class="mini-items">
        ${clsList.length ? clsList.map(c => `<li><span class="art c-${courseById(c.courseId).art}" style="width:28px;height:28px;border-radius:8px">${ART[courseById(c.courseId).art]}</span><div class="mi-n"><b>${esc(c.name)}</b><span>${weekdayText(c.weekday)} ${c.startTime}-${c.endTime} · ${esc(c.room)} · ${c.studentIds.length}/${c.capacity} 人</span></div><span class="mi-a" style="width:auto;color:var(--text-2);font-weight:500">${courseById(c.courseId).name}</span></li>`).join('') : '<li class="muted xs">暂无带班</li>'}
      </ul>`,
      `<button class="btn primary" onclick="closeModal()">关闭</button>`, true);
  }
};

function skillName(sk) { return sk; }
function weekdayText(w) { return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][w]; }
function hintRenew(s, c) {
  if (!s || !c) return '';
  return `「${c.name}」当前剩余 ${courseRemaining(s.id, c.id)} 课时；本次续费成功后课时立即叠加到账，有效期 1 年。`;
}

/* ============================================================
   渲染辅助
   ============================================================ */
const ADMIN_MENU = [
  ['dashboard', '数据看板', ICONS.chart],
  ['leads', '线索与试听', ICONS.megaphone],
  ['students', '学员与课时', ICONS.users],
  ['schedule', '班级排课', ICONS.calendar],
  ['teachers', '教师管理', ICONS.teacherCap],
  ['finance', '财务收费', ICONS.wallet]
];
const ADMIN_TITLES = {
  dashboard: ['数据看板', '在读学员、课消、营收与续费提醒一屏掌握'],
  leads: ['线索与试听', '线索录入、跟进、预约试听与试听转化报名'],
  students: ['学员与课时', '学员档案、课时包余额、续费与退费'],
  schedule: ['班级排课', '班级列表与本周课表，教师 / 教室 / 班级冲突校验'],
  teachers: ['教师管理', '教师专长、带班与学员、本月课次统计'],
  finance: ['财务收费', '新报 / 续费 / 退费流水与本月收费汇总']
};

function stuTableHtml() {
  const kw = UI.admin.stuKw.trim().toLowerCase();
  const list = DB.students.filter(s => {
    const okKw = !kw || s.name.toLowerCase().includes(kw) || s.parent.toLowerCase().includes(kw) || s.phone.includes(kw);
    const okF = UI.admin.stuFilter === '全部' || lowCourses(s.id).length > 0;
    return okKw && okF;
  });
  if (!list.length) return `<div class="empty">${ICONS.empty}没有符合条件的学员</div>`;
  return `<div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>学员</th><th>在读课程</th><th>剩余课时</th><th>已消课时</th><th>课时包</th><th>入学 / 来源</th><th>操作</th></tr></thead>
    <tbody>${list.map(s => {
      const rem = studentRemaining(s.id);
      const lows = lowCourses(s.id);
      const cids = studentClasses(s.id).map(c => c.courseId).filter((v, i, a) => a.indexOf(v) === i);
      const activePkgs = studentPackages(s.id).filter(p => p.status === '有效').length;
      return `<tr>
        <td><div class="av-cell"><span class="av ${lows.length ? 'sun' : ''}">${esc(s.avatar)}</span><div><b>${esc(s.name)}</b><small>${esc(s.parent)} · ${s.phone}</small></div></div></td>
        <td>${cids.map(cid => `<span class="badge ${BADGE_CLS[courseById(cid).name] || 'b-brand'}" style="margin-right:4px">${esc(courseById(cid).name)}</span>`).join('') || '<span class="muted">—</span>'}</td>
        <td class="mono"><span class="${lows.length ? 'low-text' : 'ok-text'}" style="font-size:12px;font-weight:700">${rem} 课时</span>${lows.length ? `<span class="sub"><span style="color:var(--red)">${lows.map(l => l.courseName + '仅剩 ' + l.remaining).join('、')}</span></span>` : ''}</td>
        <td class="mono">${studentUsed(s.id)} 课时</td>
        <td class="mono">${activePkgs} 个有效</td>
        <td class="mono">${s.joined}<span class="sub">${esc(s.source)}</span></td>
        <td><span class="op" onclick="Admin.studentModal('${s.id}')">详情</span><span class="op ${lows.length ? 'sun' : ''}" onclick="Admin.renewModal('${s.id}')">续费</span></td>
      </tr>`;
    }).join('')}</tbody>
  </table></div>`;
}

function adminDashboard() {
  const activeStudents = DB.students.filter(s => s.status === '在读').length;
  const consumed = consumedTotal();
  const attAll = { 到课: 0, 缺勤: 0, 请假: 0 };
  DB.sessions.forEach(s => { if (s.status === '已完成' && s.date.startsWith('2026-12')) s.attendance.forEach(a => { if (attAll[a.status] !== undefined) attAll[a.status] += 1; }); });
  const rate = (attAll.到课 + attAll.缺勤) ? Math.round(attAll.到课 / (attAll.到课 + attAll.缺勤) * 100) : 0;
  const pays = monthPayments();
  const refunds = monthRefunds();
  const revenue = sum(pays.map(p => p.amount));
  const renewCnt = pays.filter(p => p.type === '续费').length;
  const lows = lowStudents();
  const pendingLeads = DB.leads.filter(l => l.stage === '待跟进');
  const trialReady = DB.leads.filter(l => l.stage === '已试听');
  const weekSessions = DB.sessions.filter(s => s.status !== '已取消' && s.date >= WEEK_DATES[0].date && s.date <= WEEK_DATES[6].date);
  const pendingCheck = DB.sessions.filter(s => s.status === '未点名');
  const todaySessions = DB.sessions.filter(s => s.date === APP_TODAY && s.status !== '已取消').sort((a, b) => a.startTime > b.startTime ? 1 : -1);

  // 近 7 日收费
  const days = ['12-19', '12-20', '12-21', '12-22', '12-23', '12-24', '12-25'];
  const vals = days.map(d => sum(DB.payments.filter(p => p.time.startsWith('2026-' + d)).map(p => p.type === '退费' ? -p.amount : p.amount)));
  const maxV = Math.max(...vals, 1);

  // 本月课程课消
  const cmap = monthConsumedByCourse();
  const courseRank = DB.courses.map(c => ({ c, n: cmap[c.id] || 0 })).sort((a, b) => b.n - a.n);
  const maxC = Math.max(...courseRank.map(x => x.n), 1);

  const recentPays = paymentList().slice(0, 5);

  return `
    <div class="kpis">
      <div class="kpi"><div class="k-top"><span>在读学员</span><span class="k-ic">${ICONS.users}</span></div><b>${activeStudents}</b><small class="up">本周课次 ${weekSessions.length} 节 · 6 个班级</small></div>
      <div class="kpi"><div class="k-top"><span>本月课消</span><span class="k-ic">${ICONS.clipboard}</span></div><b>${consumed} <span>课时</span></b><small>出勤率 ${rate}% · 请假 ${attAll.请假} 人次</small></div>
      <div class="kpi"><div class="k-top"><span>本月营收</span><span class="k-ic">${ICONS.coin}</span></div><b class="amber">${fmtY(revenue)}</b><small>新报 / 续费 ${pays.length} 笔 · 续费 ${renewCnt} 笔</small></div>
      <div class="kpi"><div class="k-top"><span>待续费学员</span><span class="k-ic">${ICONS.bell}</span></div><b>${lows.length}</b><small class="${lows.length ? 'warn' : ''}">${lows.map(s => s.name).join('、') || '课时余额充足'}</small></div>
    </div>

    <div class="grid2">
      <div class="panel">
        <div class="panel-hd"><h3>近 7 日收费</h3><span class="muted">单位：元（按缴费时间）</span></div>
        <div class="bars">
          ${days.map((d, i) => `<div class="bar ${i === days.length - 1 ? 'hot' : ''}" title="${d} ${fmtY(vals[i])}">
            <em>${vals[i] >= 1000 ? (vals[i] / 1000).toFixed(1) + 'k' : vals[i]}</em>
            <i style="height:${Math.max(4, Math.round(Math.abs(vals[i]) / maxV * 100))}%"></i><span>${d.slice(3)}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>本月课程课消</h3><span class="muted">单位：课时</span></div>
        ${courseRank.map((r, i) => `<div class="rank-row">
          <span class="rk">${i + 1}</span><span class="nm">${esc(r.c.name)}</span>
          <div class="progress ${i === 0 ? '' : 'sun'}"><i style="width:${Math.round(r.n / maxC * 100)}%"></i></div>
          <span class="val">${r.n} 课时</span>
        </div>`).join('')}
      </div>
    </div>

    <div class="grid2even mt12">
      <div class="panel">
        <div class="panel-hd"><h3>今日课表</h3><button class="link" onclick="Admin.menu('schedule')">查看本周排课 →</button></div>
        ${todaySessions.length ? todaySessions.map(s => {
          const cls = classById(s.classId);
          return `<div class="today-row">
            <div class="tt">${s.startTime}<small>${s.endTime}</small></div>
            <div class="tm"><b>${esc(cls.name)}</b><span>${esc(courseById(cls.courseId).name)} · ${teacherById(s.teacherId).name} · ${esc(s.room)}</span></div>
            ${sessionBadge(s)}
            <span class="op" onclick="Admin.sessionModal('${s.id}')">查看</span>
          </div>`;
        }).join('') : `<div class="empty">${ICONS.empty}今日暂无课程安排</div>`}
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>待办事项</h3><span class="muted">需要跟进的事项</span></div>
        <div class="todo-row" onclick="Admin.menu('leads')"><span class="ti">${ICONS.megaphone}</span><span class="tn">线索待跟进</span><span class="tc">${pendingLeads.length}</span></div>
        <div class="todo-row" onclick="Admin.menu('leads')"><span class="ti">${ICONS.user}</span><span class="tn">试听完成待转化</span><span class="tc">${trialReady.length}</span></div>
        <div class="todo-row" onclick="Admin.menu('schedule')"><span class="ti">${ICONS.clipboard}</span><span class="tn">待点名课次</span><span class="tc">${pendingCheck.length}</span></div>
        <div class="todo-row" onclick="Admin.setStuFilter('课时不足');Admin.menu('students')"><span class="ti">${ICONS.bell}</span><span class="tn">待续费学员</span><span class="tc">${lows.length}</span></div>
      </div>
    </div>

    <div class="panel mt12">
      <div class="panel-hd"><h3>最近缴费</h3><button class="link" onclick="Admin.menu('finance')">进入财务收费 →</button></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>缴费单号</th><th>缴费时间</th><th>学员</th><th>类型</th><th>课程 / 课时包</th><th>金额</th><th>支付方式</th></tr></thead>
        <tbody>${recentPays.map(p => {
          const s = studentById(p.studentId), c = courseById(p.courseId);
          return `<tr>
            <td class="mono">${p.id}</td>
            <td class="mono">${p.time}</td>
            <td>${esc(s.name)}<span class="sub">${esc(s.parent)}</span></td>
            <td>${badge(p.type)}</td>
            <td>${esc(c.name)}<span class="sub">${esc(p.packageName)} · ${p.hours} 课时</span></td>
            <td class="mono" style="color:${p.type === '退费' ? 'var(--red)' : 'var(--brand-2)'};font-weight:700">${p.type === '退费' ? '-' : ''}${fmtY(p.amount)}</td>
            <td>${p.payMethod}</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>`;
}

function adminLeads() {
  const filters = ['全部', '待跟进', '已预约试听', '已试听', '已报名', '已流失'];
  const count = st => DB.leads.filter(l => l.stage === st).length;
  const list = DB.leads.filter(l => UI.admin.leadFilter === '全部' || l.stage === UI.admin.leadFilter);
  const stats = `<div class="lead-stats">
    <div class="ls-item ${UI.admin.leadFilter === '全部' ? 'on' : ''}"><b>${DB.leads.length}</b>线索总数</div>
    <div class="ls-item ${UI.admin.leadFilter === '待跟进' ? 'on' : ''}"><b>${count('待跟进')}</b>待跟进</div>
    <div class="ls-item ${UI.admin.leadFilter === '已预约试听' ? 'on' : ''}"><b>${count('已预约试听')}</b>已预约试听</div>
    <div class="ls-item ${UI.admin.leadFilter === '已试听' ? 'on' : ''}"><b>${count('已试听')}</b>已试听待转化</div>
    <div class="ls-item ${UI.admin.leadFilter === '已报名' ? 'on' : ''}"><b>${count('已报名')}</b>已报名</div>
    <div class="ls-item ${UI.admin.leadFilter === '已流失' ? 'on' : ''}"><b>${count('已流失')}</b>已流失</div>
  </div>`;
  return `${stats}
  <div class="panel">
    <div class="panel-hd"><h3>线索列表</h3><button class="btn primary sm" onclick="Admin.addLeadModal()">+ 新增线索</button></div>
    <div class="toolbar">
      <div class="chips">${filters.map(f => `<button class="chip ${UI.admin.leadFilter === f ? 'on' : ''}" onclick="Admin.setLeadFilter('${f}')">${f} ${f === '全部' ? DB.leads.length : count(f)}</button>`).join('')}</div>
      <span class="tip">线索 → 预约试听 → 试听完成 → 转报名</span>
    </div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>学员 / 家长</th><th>联系方式</th><th>意向课程</th><th>来源</th><th>阶段</th><th>试听安排</th><th>最近跟进</th><th>负责人</th><th>操作</th></tr></thead>
      <tbody>${list.map(l => {
        const c = courseById(l.intentCourseId);
        const tr = l.trial;
        let ops = `<span class="op" onclick="Admin.followModal('${l.id}')">跟进</span>`;
        if (l.stage === '待跟进') ops += `<span class="op sun" onclick="Admin.trialModal('${l.id}')">预约试听</span>`;
        if (l.stage === '已预约试听') ops += `<span class="op" onclick="Admin.trialModal('${l.id}')">改约</span><span class="op sun" onclick="Admin.trialDone('${l.id}')">试听完成</span>`;
        if (l.stage === '已试听') ops += `<span class="op sun" onclick="Admin.enrollModal('${l.id}')">转报名</span>`;
        if (l.stage === '已报名' && l.studentId) ops += `<span class="op" onclick="Admin.menu('students')">查看学员</span>`;
        return `<tr>
          <td><div class="av-cell"><span class="av">${esc(l.child.slice(0, 1))}</span><div><b>${esc(l.child)}</b><small>${esc(l.parent)}</small></div></div></td>
          <td class="mono">${l.phone}</td>
          <td><span class="badge ${BADGE_CLS[c.name] || 'b-brand'}">${esc(c.name)}</span></td>
          <td>${esc(l.source)}</td>
          <td>${badge(l.stage)}</td>
          <td>${tr ? `<span class="mono">${tr.date.slice(5)} ${tr.time}</span><span class="sub">${teacherById(tr.teacherId).name} · ${esc(courseById(tr.courseId).name)} · ${tr.status}</span>` : '<span class="muted">—</span>'}</td>
          <td style="max-width:190px;white-space:normal;line-height:1.5"><span class="xs" style="color:var(--text-2)">${esc(l.note || '—')}</span><span class="sub">${l.createdAt}</span></td>
          <td>${esc(l.owner)}</td>
          <td>${ops}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>
  </div>`;
}

function adminStudents() {
  const total = DB.students.length;
  const lowCnt = lowStudents().length;
  return `<div class="panel">
    <div class="panel-hd"><h3>学员档案</h3><span class="muted">在读 ${DB.students.filter(s => s.status === '在读').length} 人 · 课时不足 ${lowCnt} 人</span></div>
    <div class="toolbar">
      <input id="stuKw" value="${esc(UI.admin.stuKw)}" placeholder="搜索学员 / 家长 / 手机号" oninput="Admin.setStuKw(this.value)">
      <div class="chips">
        <button class="chip ${UI.admin.stuFilter === '全部' ? 'on' : ''}" onclick="Admin.setStuFilter('全部')">全部 ${total}</button>
        <button class="chip ${UI.admin.stuFilter === '课时不足' ? 'on' : ''}" onclick="Admin.setStuFilter('课时不足')">课时不足 ${lowCnt}</button>
      </div>
      <span class="tip">剩余课时 ≤ ${LOW_THRESHOLD} 自动标记待续费</span>
    </div>
    <div id="stuTableBox">${stuTableHtml()}</div>
  </div>`;
}

function adminSchedule() {
  const classes = DB.classes.map(c => {
    const course = courseById(c.courseId);
    return `<tr>
      <td><b style="font-weight:600">${esc(c.name)}</b><span class="sub">${c.studentIds.length}/${c.capacity} 人 · ${c.status}</span></td>
      <td><span class="badge ${BADGE_CLS[course.name] || 'b-brand'}">${esc(course.name)}</span></td>
      <td>${teacherById(c.teacherId).name}<span class="sub">${esc(teacherById(c.teacherId).title)}</span></td>
      <td class="mono">${weekdayText(c.weekday)} ${c.startTime}-${c.endTime}</td>
      <td>${esc(c.room)}</td>
      <td class="mono">${c.studentIds.length} / ${c.capacity}</td>
      <td>${badge(c.status)}</td>
      <td><span class="op" onclick="Admin.addSessionModal('${c.id}')">为该班排课</span></td>
    </tr>`;
  }).join('');

  const cols = WEEK_DATES.map(w => {
    const list = DB.sessions.filter(s => s.date === w.date && s.status !== '已取消').sort((a, b) => a.startTime > b.startTime ? 1 : -1);
    const isToday = w.date === APP_TODAY;
    return `<div class="wcol ${isToday ? 'today' : ''}">
      <div class="wcol-hd"><b>${w.date.slice(5)}</b>${w.label}${isToday ? ' · 今天' : ''}</div>
      ${list.length ? list.map(s => {
        const cls = classById(s.classId);
        return `<div class="wcard" onclick="Admin.sessionModal('${s.id}')" title="${esc(cls.name)} ${s.startTime}-${s.endTime}">
          <div class="wt">${s.startTime}-${s.endTime}</div>
          <div class="wn">${esc(cls.name)}</div>
          <div class="wm">${teacherById(s.teacherId).name} · ${esc(s.room)}</div>
          <div class="wb">${sessionBadge(s)}</div>
        </div>`;
      }).join('') : `<div class="wcol-empty">无排课</div>`}
    </div>`;
  }).join('');

  const later = DB.sessions.filter(s => s.date > WEEK_DATES[6].date && s.status !== '已取消')
    .slice().sort((a, b) => ((a.date + a.startTime) > (b.date + b.startTime) ? 1 : -1));
  const laterPanel = later.length ? `<div class="panel mt12">
    <div class="panel-hd"><h3>后续排课</h3><span class="muted">下周及以后 · 共 ${later.length} 节 · 已同步教师端与家长端</span></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>上课日期</th><th>时间</th><th>班级</th><th>课程主题</th><th>授课教师</th><th>教室</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${later.map(s => {
        const cls = classById(s.classId);
        return `<tr>
          <td class="mono">${s.date} ${weekdayLabel(s.date)}</td>
          <td class="mono">${s.startTime}-${s.endTime}</td>
          <td><b style="font-weight:600">${esc(cls.name)}</b><span class="sub">${esc(courseById(cls.courseId).name)} · ${s.attendance.length} 名学员</span></td>
          <td>${esc(s.topic)}</td>
          <td>${teacherById(s.teacherId).name}</td>
          <td>${esc(s.room)}</td>
          <td>${sessionBadge(s)}</td>
          <td><span class="op" onclick="Admin.sessionModal('${s.id}')">查看</span></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>
  </div>` : '';

  return `<div class="panel">
    <div class="panel-hd"><h3>班级列表</h3><button class="btn primary sm" onclick="Admin.addSessionModal()">+ 新增排课</button></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>班级</th><th>课程</th><th>授课教师</th><th>固定时间</th><th>教室</th><th>在读 / 容量</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${classes}</tbody>
    </table></div>
  </div>
  <div class="panel mt12">
    <div class="panel-hd"><h3>本周课表</h3><span class="muted">2026-12-21 ~ 2026-12-27 · 点击课次查看点名情况 / 取消未点名排课</span></div>
    <div class="week-board">${cols}</div>
  </div>
  ${laterPanel}`;
}

function adminTeachers() {
  const rows = DB.teachers.map(t => {
    const myClasses = DB.classes.filter(c => c.teacherId === t.id);
    const students = new Set();
    myClasses.forEach(c => c.studentIds.forEach(sid => students.add(sid)));
    const done = DB.sessions.filter(s => s.teacherId === t.id && s.status === '已完成' && s.date.startsWith('2026-12')).length;
    const pending = DB.sessions.filter(s => s.teacherId === t.id && s.status === '未点名').length;
    return `<tr>
      <td><div class="av-cell"><span class="av sun">${esc(t.name.slice(0, 1))}</span><div><b>${t.name}</b><small>${esc(t.title)} · 教龄 ${t.years} 年</small></div></div></td>
      <td>${t.skills.map(sk => `<span class="badge b-brand" style="margin-right:4px">${esc(skillName(sk))}</span>`).join('')}</td>
      <td>${badge(t.level)}</td>
      <td>${myClasses.length} 个班<span class="sub">${myClasses.map(c => c.name).join('、') || '—'}</span></td>
      <td class="mono">${students.size} 人</td>
      <td class="mono">${done} 节<span class="sub">待点名 ${pending} 节</span></td>
      <td class="mono">${t.rating}</td>
      <td>${badge(t.status)}</td>
      <td><span class="op" onclick="Admin.teacherModal('${t.id}')">详情</span></td>
    </tr>`;
  }).join('');
  return `<div class="panel">
    <div class="panel-hd"><h3>教师列表</h3><span class="muted">共 ${DB.teachers.length} 位 · 按专长匹配课程，排课时自动校验时间冲突</span></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>教师</th><th>教学专长</th><th>级别</th><th>带班</th><th>在读学员</th><th>本月课次</th><th>评分</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </div>`;
}

function adminFinance() {
  const pays = monthPayments(), refunds = monthRefunds();
  const income = sum(pays.map(p => p.amount)), refundAmt = sum(refunds.map(p => p.amount)), net = income - refundAmt;
  const filters = ['全部', '新报', '续费', '退费'];
  const list = paymentList().filter(p => UI.admin.payFilter === '全部' || p.type === UI.admin.payFilter);
  return `<div class="kpis">
      <div class="kpi"><div class="k-top"><span>本月收费</span><span class="k-ic">${ICONS.coin}</span></div><b class="amber">${fmtY(income)}</b><small class="up">新报 / 续费 ${pays.length} 笔</small></div>
      <div class="kpi"><div class="k-top"><span>本月退费</span><span class="k-ic">${ICONS.doc}</span></div><b>${fmtY(refundAmt)}</b><small>${refunds.length} 笔退费</small></div>
      <div class="kpi"><div class="k-top"><span>本月净收入</span><span class="k-ic">${ICONS.chart}</span></div><b>${fmtY(net)}</b><small>收费 - 退费</small></div>
      <div class="kpi"><div class="k-top"><span>本月收费笔数</span><span class="k-ic">${ICONS.card}</span></div><b>${pays.length} <span>笔</span></b><small>客单价 ${pays.length ? fmtY(income / pays.length) : '¥0'}</small></div>
    </div>
    <div class="panel">
      <div class="panel-hd"><h3>缴费流水</h3><span class="muted">共 ${DB.payments.length} 笔 · 按时间倒序</span></div>
      <div class="toolbar">
        <div class="chips">${filters.map(f => {
          const n = f === '全部' ? DB.payments.length : DB.payments.filter(p => p.type === f).length;
          return `<button class="chip ${UI.admin.payFilter === f ? 'on' : ''}" onclick="Admin.setPayFilter('${f}')">${f} ${n}</button>`;
        }).join('')}</div>
        <span class="tip">退费按剩余课时比例原路退回</span>
      </div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>缴费单号</th><th>时间</th><th>学员</th><th>类型</th><th>课程 / 课时包</th><th>课时</th><th>金额</th><th>支付方式</th><th>操作</th></tr></thead>
        <tbody>${list.map(p => {
          const s = studentById(p.studentId), c = courseById(p.courseId);
          return `<tr>
            <td class="mono">${p.id}</td>
            <td class="mono">${p.time}</td>
            <td><div class="av-cell"><span class="av">${esc(s.avatar)}</span><div><b>${esc(s.name)}</b><small>${esc(s.parent)}</small></div></div></td>
            <td>${badge(p.type)}</td>
            <td>${esc(c.name)}<span class="sub">${esc(p.packageName)}</span></td>
            <td class="mono">${p.hours} 课时</td>
            <td class="mono" style="color:${p.type === '退费' ? 'var(--red)' : 'var(--brand-2)'};font-weight:700">${p.type === '退费' ? '-' : ''}${fmtY(p.amount)}</td>
            <td>${esc(p.payMethod)}</td>
            <td><span class="op" onclick="Admin.menu('students');setTimeout(()=>Admin.studentModal('${p.studentId}'),60)">查看学员</span></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>`;
}

function adminShell() {
  const [title, sub] = ADMIN_TITLES[UI.admin.menu];
  const pendingFollow = DB.leads.filter(l => l.stage === '待跟进').length;
  const lowCnt = lowStudents().length;
  const todayPending = DB.sessions.filter(s => s.date === APP_TODAY && s.status === '未点名').length;
  const badgeMap = { leads: pendingFollow, students: lowCnt, schedule: todayPending };
  const contentMap = { dashboard: adminDashboard, leads: adminLeads, students: adminStudents, schedule: adminSchedule, teachers: adminTeachers, finance: adminFinance };
  const content = (contentMap[UI.admin.menu] || adminDashboard)();
  return `<div class="pc">
    <div class="pc-top">
      <span class="dots"><i></i><i></i><i></i></span>
      <span class="url">edu.zhiya.local</span>
      <span class="tag">教务工作台</span>
    </div>
    <div class="pc-body">
      <aside class="pc-side">
        <div class="pc-brand">
          <span class="logo">芽</span>
          <div><b>知芽成长中心</b><small>${esc(DB.campus.short)} · 教务工作台</small></div>
        </div>
        <div class="pc-menu">
          ${ADMIN_MENU.map(([k, label, icon]) => `<div class="s-item ${UI.admin.menu === k ? 'on' : ''}" onclick="Admin.menu('${k}')">${icon}<span>${label}</span>${badgeMap[k] ? `<em class="s-badge">${badgeMap[k]}</em>` : ''}</div>`).join('')}
        </div>
        <div class="pc-foot">知芽成长中心 · ${esc(DB.campus.short)}<br>教务工作台 · v1.0.0</div>
      </aside>
      <div class="pc-main">
        <div class="pc-head">
          <div><h2>${title}</h2><p>${sub}</p></div>
          <div class="pc-user"><span>教务老师</span><div class="pc-avatar">教</div></div>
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
  <div class="device-hint">教务工作台 PC · 点击左侧菜单与操作按钮体验完整流程</div>`;
  if (keep) { const nm = wrap.querySelector('.pc-main'); if (nm) nm.scrollTop = oldScroll; }
}
