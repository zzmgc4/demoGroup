/* ============================================================
   门店工作台 PC
   ============================================================ */

const Admin = {
  _pay: '',
  _settleId: '',

  menu(m) { UI.admin.menu = m; renderAdmin(); },
  setApptFilter(f) { UI.admin.apptFilter = f; renderAdmin(); },

  /* ---------- 预约：确认 / 签到 / 取消 ---------- */
  confirmAppt(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o || o.status !== '待确认') return;
    const s = serviceById(o.serviceId);
    if (o.staffId) {
      const t = staffById(o.staffId);
      if (t.status !== '在岗') { toast(`${t.name} 当前休息，请改派其他技师`); return; }
      Admin.doConfirm(id, o.staffId);
      return;
    }
    const list = staffForService(s).filter(t => t.status === '在岗');
    if (!list.length) { toast('该项目暂无在岗技师，无法确认预约'); return; }
    openModal('确认预约并安排技师', `
      <p class="muted" style="margin:0 0 12px">${o.id} · ${esc(s.name)} · ${o.date} ${o.time} · 会员 ${esc(memberById(o.memberId).name)}（未指定技师）</p>
      <label class="field" style="margin-bottom:0"><span>安排技师</span>
        <select id="cfStaff">${list.map(t => `<option value="${t.id}">${t.name} · ${t.role} · 评分 ${t.rating} · 今日已约 ${todayStaffCount(t.id)} 位</option>`).join('')}</select>
      </label>
      <p class="muted xs" style="margin:10px 0 0">确认后预约状态变为「已确认」，并通知会员按时到店。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doConfirm('${id}')">确认预约</button>`);
  },
  doConfirm(id, staffId) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o || o.status !== '待确认') return;
    const s = serviceById(o.serviceId);
    if (staffId) o.staffId = staffId;
    if (!staffId && $('#cfStaff')) o.staffId = $('#cfStaff').value;
    const t = o.staffId ? staffById(o.staffId) : null;
    if (!t) { toast('请先安排技师'); return; }
    if (t.status !== '在岗') { toast(`${t.name} 当前休息，无法确认`); return; }
    if (isSlotTaken(t.id, o.date, o.time, o.id)) { toast(`${t.name} 在该时段已有预约，请改派其他技师`); return; }
    o.status = '已确认';
    o.confirmedAt = nowDateTime();
    notifyMember(o, '预约', `门店已确认你 ${o.date} ${o.time} 的「${s.name}」，技师 ${t.name}，请按时到店`);
    closeModal();
    renderAdmin(true);
    toast(`预约已确认，由 ${t.name} 服务`);
  },
  cancelApptModal(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o || !['待确认', '已确认'].includes(o.status)) return;
    openModal('取消预约', `
      <p style="margin:0 0 10px">确定取消 ${esc(memberById(o.memberId).name)} 的「${esc(serviceById(o.serviceId).name)}」（${o.date} ${o.time}）吗？</p>
      <label class="field" style="margin-bottom:0"><span>取消原因</span>
        <select id="adminCancelReason"><option>会员时间冲突，改期</option><option>技师临时排班调整</option><option>门店营业调整</option><option>其他原因</option></select></label>`,
      `<button class="btn" onclick="closeModal()">再想想</button><button class="btn primary" onclick="Admin.doCancelAppt('${id}')">确认取消</button>`);
  },
  doCancelAppt(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o) return;
    const reason = ($('#adminCancelReason') && $('#adminCancelReason').value) || '门店取消';
    o.status = '已取消';
    o.cancelReason = '门店取消：' + reason;
    notifyMember(o, '预约', `很抱歉，${o.date} ${o.time} 的预约已取消（${reason}），可重新预约其他时间`);
    closeModal();
    renderAdmin(true);
    toast('预约已取消，已通知会员');
  },
  checkInAppt(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o || o.status !== '已确认') return;
    const s = serviceById(o.serviceId), m = memberById(o.memberId), t = o.staffId ? staffById(o.staffId) : null;
    openModal('到店签到', `
      <p style="margin:0 0 10px">确认会员 <b>${esc(m.name)}</b> 已到店并开始服务？</p>
      <div class="detail-kv"><span>预约项目</span><b>${esc(s.name)} · 约 ${s.duration} 分钟</b></div>
      <div class="detail-kv"><span>服务技师</span><b>${t ? t.name : '—'}</b></div>
      <div class="detail-kv"><span>预约时间</span><b>${o.date} ${o.time}</b></div>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doCheckIn('${id}')">确认到店</button>`);
  },
  doCheckIn(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o) return;
    const t = o.staffId ? staffById(o.staffId) : null;
    o.status = '服务中';
    o.checkedInAt = nowDateTime();
    notifyMember(o, '到店', `欢迎光临，${t ? t.name : '技师'} 已开始为你服务`);
    closeModal();
    renderAdmin(true);
    toast('已签到，预约进入服务中');
  },

  /* ---------- 开单结算 ---------- */
  settleModal(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o || o.status !== '服务中') return;
    const s = serviceById(o.serviceId), m = memberById(o.memberId);
    const price = priceFor(m, s);
    const card = availCard(m.id, s.id);
    const balanceOk = m.balance >= price;
    Admin._settleId = id;
    Admin._pay = card ? '次卡' : (balanceOk ? '会员余额' : '微信支付');
    const opt = (val, title, sub, disabled) => `<div class="pay-opt ${Admin._pay === val ? 'on' : ''} ${disabled ? 'off' : ''}" data-pay="${val}" ${disabled ? '' : `onclick="Admin.choosePay('${val}')"`} style="${disabled ? 'opacity:.5;cursor:not-allowed' : ''}">
      <input type="radio" name="settlePay" ${Admin._pay === val ? 'checked' : ''} ${disabled ? 'disabled' : ''}><div><b>${title}</b><small>${sub}</small></div></div>`;
    openModal('开单结算', `
      <div class="detail-grid">
        <div class="detail-kv"><span>会员</span><b>${esc(m.name)}（${m.level}）</b></div>
        <div class="detail-kv"><span>服务技师</span><b>${o.staffId ? staffById(o.staffId).name : '—'}</b></div>
        <div class="detail-kv"><span>会员余额</span><b style="color:var(--money)">${fmt2(m.balance)}</b></div>
        <div class="detail-kv"><span>可用次卡</span><b>${card ? card.name + '（剩 ' + (card.total - card.used) + ' 次）' : '无'}</b></div>
      </div>
      <div class="fee-lines">
        <div class="detail-kv"><span>${esc(s.name)} · 门市价</span><b>${fmtY(s.price)}</b></div>
        ${isMemberPrice(m) ? `<div class="detail-kv"><span>${m.level}优惠</span><b style="color:var(--brand)">- ${fmtY(s.price - s.memberPrice)}</b></div>` : ''}
        <div class="detail-kv" style="border-bottom:0"><span>本单应收</span><b style="color:var(--money);font-size:15px;font-family:ui-monospace,monospace">${fmtY(price)}</b></div>
      </div>
      <div class="detail-sec-title">选择收款方式</div>
      ${opt('会员余额', '会员余额', balanceOk ? `余额 ${fmt2(m.balance)}，扣款后剩余 ${fmt2(m.balance - price)}` : `余额不足（当前 ${fmt2(m.balance)}）`, !balanceOk)}
      ${card ? opt('次卡', '核销次卡', `${card.name} · 剩余 ${card.total - card.used} 次`, false) : ''}
      ${opt('微信支付', '微信支付', '门店收款码收款，不扣减储值余额', false)}
      ${opt('现金', '现金', '前台现金收款，不扣减储值余额', false)}
      <p class="muted xs" style="margin:10px 0 0">确认收款后订单完成，自动生成会员消费明细并推送评价提醒。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doSettleAppt('${id}')">确认收款 ${fmtY(price)}</button>`);
  },
  choosePay(val) {
    Admin._pay = val;
    $$('.pay-opt[data-pay]').forEach(el => el.classList.toggle('on', el.dataset.pay === val));
  },
  doSettleAppt(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o || o.status !== '服务中') return;
    const s = serviceById(o.serviceId), m = memberById(o.memberId);
    const price = priceFor(m, s);
    const pay = Admin._pay || '微信支付';
    const now = nowDateTime();
    let descText = '';
    if (pay === '会员余额') {
      if (m.balance < price) { toast('会员余额不足，请选择其他收款方式'); return; }
      m.balance = round2(m.balance - price);
      DB.transactions.unshift({ id: nextTxId(), memberId: m.id, type: '消费', title: s.name, amount: price, payMethod: '会员余额', time: now });
      descText = `已从会员余额扣款 ${fmtY(price)}`;
    } else if (pay === '次卡') {
      const card = availCard(m.id, s.id);
      if (!card) { toast('该会员没有可用次卡'); return; }
      card.used += 1;
      DB.transactions.unshift({ id: nextTxId(), memberId: m.id, type: '次卡', title: s.name, amount: 0, cardName: card.name, time: now });
      descText = `已核销次卡 1 次（${card.name}）`;
    } else {
      DB.transactions.unshift({ id: nextTxId(), memberId: m.id, type: '消费', title: s.name, amount: price, payMethod: pay, time: now });
      descText = `已通过${pay}收款 ${fmtY(price)}`;
    }
    o.amount = price;
    o.payMethod = pay;
    o.paidAt = now;
    o.finishedAt = now;
    o.status = '已完成';
    notifyMember(o, '到店', `「${s.name}」服务已完成，${descText}，欢迎为本次服务评价`);
    closeModal();
    renderAdmin(true);
    toast(pay === '次卡' ? '收款成功，已核销次卡 1 次' : `收款成功 ${fmtY(price)}（${pay}）`);
  },

  viewAppt(id) {
    const o = DB.appointments.find(x => x.id === id);
    if (!o) return;
    const s = serviceById(o.serviceId), m = memberById(o.memberId), t = o.staffId ? staffById(o.staffId) : null;
    let footer = `<button class="btn" onclick="closeModal()">关闭</button>`;
    if (o.status === '待确认') footer = `<button class="btn" onclick="closeModal()">关闭</button><button class="btn" onclick="closeModal();Admin.cancelApptModal('${id}')">取消预约</button><button class="btn primary" onclick="closeModal();Admin.confirmAppt('${id}')">确认预约</button>`;
    else if (o.status === '已确认') footer = `<button class="btn" onclick="closeModal()">关闭</button><button class="btn" onclick="closeModal();Admin.cancelApptModal('${id}')">取消预约</button><button class="btn primary" onclick="closeModal();Admin.checkInAppt('${id}')">到店签到</button>`;
    else if (o.status === '服务中') footer = `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();Admin.settleModal('${id}')">开单结算</button>`;
    const price = o.status === '已完成' ? o.amount : priceFor(m, s);
    openModal('预约详情', `
      <div class="row between" style="margin-bottom:12px">
        <div><b style="font-size:14px">${o.id}</b><span class="muted xs" style="margin-left:8px">${o.createdAt}</span></div>
        ${badge(o.status)}
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>会员</span><b>${esc(m.name)}（${m.level}）</b></div>
        <div class="detail-kv"><span>联系电话</span><b>${m.phone}</b></div>
        <div class="detail-kv"><span>预约项目</span><b>${esc(s.name)}</b></div>
        <div class="detail-kv"><span>服务技师</span><b>${t ? t.name + '（' + t.role + '）' : '未指定，确认时安排'}</b></div>
        <div class="detail-kv"><span>预约时间</span><b>${o.date} ${o.time}</b></div>
        <div class="detail-kv"><span>${o.status === '已完成' ? '实付金额' : '预计金额'}</span><b style="color:var(--money)">${fmtY(price)}</b></div>
      </div>
      <div class="detail-kv" style="border-bottom:0"><span>会员备注</span><b style="max-width:360px">${o.remark ? esc(o.remark) : '—'}</b></div>
      ${o.status === '已完成' ? `<div class="detail-kv" style="border-bottom:0"><span>支付方式</span><b>${o.payMethod} · ${o.paidAt || ''}</b></div>` : ''}
      ${o.status === '已取消' ? `<div class="detail-kv" style="border-bottom:0"><span>取消原因</span><b>${esc(o.cancelReason || '—')}</b></div>` : ''}
      ${o.rating ? `<div class="detail-sec-title">会员评价</div><div class="row" style="gap:8px">${starsHtml(o.rating)}<span class="xs muted">${esc(o.review || '会员未填写文字评价')}</span></div>` : ''}
      <div class="detail-sec-title">预约时间线</div>
      <div class="tl">${apptTimeline(o).map(it => `<div class="tl-item ${it.done ? 'done' : ''}"><div class="tl-dot"></div><div><div class="tl-title">${it.title}</div><div class="tl-desc">${esc(it.desc)}</div></div></div>`).join('')}</div>`,
      footer, true);
  },

  /* ---------- 会员管理 ---------- */
  memberModal(id) {
    const m = memberById(id);
    if (!m) return;
    const cards = memberCards(m.id);
    const appts = memberAppts(m.id).slice(0, 4);
    const txs = memberTx(m.id).slice(0, 4);
    openModal('会员详情', `
      <div class="row between" style="margin-bottom:12px">
        <div class="av-cell"><span class="av">${esc(m.avatar)}</span><div><b style="font-size:14px">${esc(m.name)}</b><small>${m.phone} · ${m.joined} 加入 · 生日 ${m.birthday}</small></div></div>
        ${badge(m.level)}
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>储值余额</span><b style="color:var(--money)">${fmt2(m.balance)}</b></div>
        <div class="detail-kv"><span>累计充值</span><b>${fmtY(m.totalRecharge)}</b></div>
        <div class="detail-kv"><span>积分</span><b>${m.points}</b></div>
        <div class="detail-kv"><span>优惠券</span><b>${m.coupons.length} 张</b></div>
      </div>
      <div class="detail-kv" style="border-bottom:0"><span>会员标签</span><b>${esc(m.tag)}</b></div>
      <div class="detail-sec-title">持有的次卡（${cards.length}）</div>
      ${cards.length ? `<ul class="mini-items">${cards.map(c => `<li><div class="mi-n"><b>${esc(c.name)}</b><span>有效期至 ${c.expire} · ${c.boughtAt} 购买</span></div><span class="mi-a" style="width:auto">剩 ${c.total - c.used}/${c.total} 次</span></li>`).join('')}</ul>` : `<div class="muted xs">暂无次卡</div>`}
      <div class="detail-sec-title">最近预约</div>
      <ul class="mini-items">
        ${appts.length ? appts.map(a => { const s = serviceById(a.serviceId); return `<li><div class="mi-n"><b>${esc(s.name)}</b><span>${a.date} ${a.time} · ${a.staffId ? staffById(a.staffId).name : '—'} · ${a.id}</span></div><span class="mi-q">${fmtY(a.status === '已完成' ? a.amount : priceFor(m, s))}</span><span class="mi-a" style="width:auto">${a.status}</span></li>`; }).join('') : '<li class="muted xs">暂无预约</li>'}
      </ul>
      <div class="detail-sec-title">最近消费 / 充值</div>
      <ul class="mini-items">
        ${txs.length ? txs.map(t => `<li><div class="mi-n"><b>${esc(t.title)}</b><span>${t.time}${t.type === '充值' ? ' · ' + t.payMethod + '（含赠 ¥' + t.bonus + '）' : t.type === '次卡' ? ' · 次卡扣次' : ' · ' + t.payMethod}</span></div><span class="mi-a" style="width:auto;color:${t.type === '充值' ? 'var(--green)' : 'var(--money)'}">${t.type === '充值' ? '+' : '-'}${fmtY(t.amount)}</span></li>`).join('') : '<li class="muted xs">暂无记录</li>'}
      </ul>`,
      `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();Admin.rechargeModal('${m.id}')">会员充值</button>`, true);
  },
  rechargeModal(id) {
    const m = memberById(id);
    if (!m) return;
    openModal('会员充值', `
      <p class="muted" style="margin:0 0 4px">${esc(m.name)} · ${m.level} · 当前余额 <b style="color:var(--money)">${fmt2(m.balance)}</b></p>
      <p class="muted xs" style="margin:0 0 12px">累计充值 ${fmtY(m.totalRecharge)}，满 ¥1,000 银卡 / 满 ¥2,000 金卡</p>
      <label class="field"><span>充值套餐</span>
        <select id="rcPkg">${RECHARGE_PACKAGES.map(p => `<option value="${p.principal}" data-bonus="${p.bonus}" ${p.principal === 2000 ? 'selected' : ''}>充 ¥${p.principal.toLocaleString()} 送 ¥${p.bonus.toLocaleString()}（到账 ¥${(p.principal + p.bonus).toLocaleString()}）</option>`).join('')}</select>
      </label>
      <label class="field" style="margin-bottom:0"><span>收款方式</span>
        <select id="rcPay"><option>微信支付</option><option>支付宝</option><option>现金</option><option>银行卡</option></select>
      </label>
      <p class="muted xs" style="margin:10px 0 0">确认后储值金额与赠送金额即时到账，并写入会员消费明细。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doRecharge('${m.id}')">确认收款并充值</button>`);
  },
  doRecharge(id) {
    const sel = $('#rcPkg');
    const principal = Number(sel.value);
    const bonus = Number(sel.options[sel.selectedIndex].dataset.bonus);
    const pay = $('#rcPay').value;
    const res = rechargeMember(id, principal, bonus, pay);
    closeModal();
    renderAdmin(true);
    toast(res.upgraded ? `充值成功，会员已升级为${res.level}` : `充值成功，到账 ${fmtY(principal + bonus)}`);
  },

  /* ---------- 技师排班 ---------- */
  staffModal(id) {
    const t = staffById(id);
    if (!t) return;
    const todays = DB.appointments.filter(a => a.staffId === t.id && a.date === APP_TODAY && a.status !== '已取消').sort((a, b) => a.time > b.time ? 1 : -1);
    openModal('技师详情', `
      <div class="row between" style="margin-bottom:12px">
        <div class="av-cell"><span class="av" style="width:38px;height:38px;font-size:14px">${esc(t.name.slice(0, 1))}</span><div><b style="font-size:14px">${t.name}</b><small>${esc(t.role)} · ${t.years} 年经验</small></div></div>
        <div>${badge(t.level)}　${badge(t.status)}</div>
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>服务评分</span><b>${t.rating}</b></div>
        <div class="detail-kv"><span>累计服务</span><b>${t.served} 单</b></div>
        <div class="detail-kv"><span>擅长项目</span><b>${t.skills.join(' / ')}</b></div>
        <div class="detail-kv"><span>今日预约</span><b>${todays.length} 位</b></div>
      </div>
      <div class="detail-kv" style="border-bottom:0;align-items:flex-start"><span>简介</span><b style="max-width:380px">${esc(t.intro)}</b></div>
      <div class="detail-sec-title">今日排班</div>
      ${todays.length ? `<ul class="mini-items">${todays.map(a => { const s = serviceById(a.serviceId); return `<li><div class="mi-n"><b>${a.time} · ${esc(s.name)}</b><span>${memberById(a.memberId).name} · ${a.status}</span></div><span class="mi-q">约 ${s.duration} 分钟</span></li>`; }).join('')}</ul>` : `<div class="muted xs">今日暂无预约</div>`}`,
      `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();Admin.toggleStaff('${t.id}')">${t.status === '在岗' ? '设为休息' : '恢复在岗'}</button>`, true);
  },
  toggleStaff(id) {
    const t = staffById(id);
    if (!t) return;
    t.status = t.status === '在岗' ? '休息' : '在岗';
    renderAdmin(true);
    toast(`${t.name} 已${t.status === '在岗' ? '恢复在岗，可接受新预约' : '设为休息，用户端暂不可预约'}`);
  },

  /* ---------- 项目与价格 ---------- */
  setSvcKw(v) { UI.admin.svcKw = v; const box = $('#svcTableBox'); if (box) box.innerHTML = svcTableHtml(); },
  setSvcCat(v) { UI.admin.svcCat = v; const box = $('#svcTableBox'); if (box) box.innerHTML = svcTableHtml(); },
  serviceModal(id) {
    const s = id ? serviceById(id) : null;
    const cats = DB.categories.map(c => `<option ${s && s.category === c ? 'selected' : ''}>${c}</option>`).join('');
    openModal(s ? '编辑项目' : '新增项目', `
      <div class="form-grid">
        <label class="field"><span>项目名称<em>*</em></span><input id="svName" value="${s ? esc(s.name) : ''}" placeholder="如：猫眼美甲"></label>
        <label class="field"><span>项目分类</span><select id="svCat">${cats}</select></label>
        <label class="field"><span>门市价（元）<em>*</em></span><input id="svPrice" type="number" min="0" value="${s ? s.price : ''}"></label>
        <label class="field"><span>会员价（元）<em>*</em></span><input id="svMember" type="number" min="0" value="${s ? s.memberPrice : ''}"></label>
        <label class="field"><span>服务时长（分钟）</span><input id="svDuration" type="number" min="10" value="${s ? s.duration : 60}"></label>
        <label class="field"><span>上架状态</span><select id="svStatus"><option ${!s || s.status === '上架' ? 'selected' : ''}>上架</option><option ${s && s.status === '已下架' ? 'selected' : ''}>已下架</option></select></label>
      </div>
      <label class="field"><span>项目简介</span><textarea id="svDesc" placeholder="一句话说明项目效果与适合人群">${s ? esc(s.desc) : ''}</textarea></label>
      <label class="field" style="margin-bottom:0"><span>服务内容<small>每行一项</small></span><textarea id="svIncludes" style="min-height:84px">${s ? esc((s.includes || []).join('\n')) : '皮肤状态评估与沟通\n基础清洁\n核心护理步骤\n居家护理建议'}</textarea></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveService('${id || ''}')">保存</button>`, true);
  },
  saveService(id) {
    const name = ($('#svName').value || '').trim();
    const category = $('#svCat').value;
    const price = Number($('#svPrice').value), memberPrice = Number($('#svMember').value);
    const duration = Math.max(10, Number($('#svDuration').value) || 60);
    const status = $('#svStatus').value;
    const desc = ($('#svDesc').value || '').trim() || '到店由专业技师一对一服务，具体方案以到店沟通为准。';
    const includes = ($('#svIncludes').value || '').split(/\n/).map(x => x.trim()).filter(Boolean);
    if (!name) { toast('请填写项目名称'); return; }
    if (!(price > 0) || !(memberPrice > 0)) { toast('请填写正确的门市价与会员价'); return; }
    if (memberPrice > price) { toast('会员价不能高于门市价'); return; }
    if (id) {
      const s = serviceById(id);
      if (!s) return;
      Object.assign(s, { name, category, price, memberPrice, duration, status, desc, includes });
      toast('项目信息已更新');
    } else {
      const n = DB.services.length + 1;
      DB.services.push({ id: 's' + pad2(n), name, category, price, memberPrice, duration, sold: 0, rating: 5.0, status, desc, includes });
      toast('项目已新增，用户端立即可见');
    }
    closeModal();
    renderAdmin(true);
  },
  toggleService(id) {
    const s = serviceById(id);
    if (!s) return;
    s.status = s.status === '上架' ? '已下架' : '上架';
    renderAdmin(true);
    toast(s.status === '上架' ? '项目已上架' : '项目已下架，用户端不再展示');
  }
};

/* ============================================================
   渲染
   ============================================================ */
const ADMIN_MENU = [
  ['dashboard', '数据看板', ICONS.chart],
  ['appointments', '预约与收银', ICONS.calendar],
  ['members', '会员管理', ICONS.users],
  ['staff', '技师排班', ICONS.spark],
  ['services', '项目与价格', ICONS.heart]
];
const ADMIN_TITLES = {
  dashboard: ['数据看板', '今日预约、营业额、会员储值与项目排行一屏掌握'],
  appointments: ['预约与收银', '确认预约、到店签到、开单结算与取消管理'],
  members: ['会员管理', '会员等级、储值余额、次卡、优惠券与消费明细'],
  staff: ['技师排班', '技师擅长项目、评分、今日排班与在岗 / 休息切换'],
  services: ['项目与价格', '项目上下架、门市价 / 会员价与时长维护']
};

function todayStaffCount(staffId) {
  return DB.appointments.filter(a => a.staffId === staffId && a.date === APP_TODAY && !['已取消', '已完成'].includes(a.status)).length;
}

function svcTableHtml() {
  const kw = UI.admin.svcKw.trim().toLowerCase();
  const cat = UI.admin.svcCat;
  const list = DB.services.filter(s => (cat === '全部' || s.category === cat) && (!kw || s.name.toLowerCase().includes(kw) || s.category.toLowerCase().includes(kw)));
  if (!list.length) return `<div class="empty">${ICONS.empty}没有符合条件的项目</div>`;
  return `<div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>项目</th><th>分类</th><th>门市价</th><th>会员价</th><th>时长</th><th>30天销量</th><th>状态</th><th>操作</th></tr></thead>
    <tbody>${list.map(s => `<tr>
      <td><div class="prod-cell">${art(s)}<div><div class="pn">${esc(s.name)}</div><div class="ps">${esc(s.desc)}</div></div></div></td>
      <td>${s.category}</td>
      <td class="mono">${fmtY(s.price)}</td>
      <td class="mono money-strong">${fmtY(s.memberPrice)}</td>
      <td class="mono">${s.duration} 分钟</td>
      <td class="mono">${s.sold}</td>
      <td>${badge(s.status)}</td>
      <td><span class="op" onclick="Admin.serviceModal('${s.id}')">编辑</span><span class="op" onclick="Admin.toggleService('${s.id}')">${s.status === '上架' ? '下架' : '上架'}</span></td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function adminDashboard() {
  const nonCancel = DB.appointments.filter(a => a.status !== '已取消');
  const today = nonCancel.filter(a => a.date === APP_TODAY);
  const todayPending = today.filter(a => a.status === '待确认').length;
  const todayConfirmed = today.filter(a => a.status === '已确认').length;
  const todayInService = today.filter(a => a.status === '服务中').length;
  const monthDone = DB.appointments.filter(a => a.status === '已完成' && a.finishedAt && a.finishedAt.startsWith('2026-12'));
  const monthRevenue = sum(monthDone.map(a => a.amount));
  const totalBalance = sum(DB.members.map(m => m.balance));
  const activeCards = DB.cards.filter(c => c.total - c.used > 0).length;
  const pendingAll = DB.appointments.filter(a => a.status === '待确认');

  const days = ['12-19', '12-20', '12-21', '12-22', '12-23', '12-24', '12-25'];
  const vals = days.map(d => sum(DB.appointments.filter(a => a.status === '已完成' && a.finishedAt && a.finishedAt.slice(5, 10) === d).map(a => a.amount)));
  const maxV = Math.max(...vals, 1);

  const rankMap = {};
  monthDone.forEach(a => { const s = serviceById(a.serviceId); if (!rankMap[s.id]) rankMap[s.id] = { s, amt: 0, cnt: 0 }; rankMap[s.id].amt += a.amount; rankMap[s.id].cnt += 1; });
  const rank = Object.values(rankMap).sort((a, b) => b.amt - a.amt).slice(0, 5);
  const rankMax = Math.max(...rank.map(r => r.amt), 1);

  const recent = DB.appointments.slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 5);

  return `
    <div class="kpis">
      <div class="kpi"><div class="k-top"><span>今日预约</span><span class="k-ic">${ICONS.calendar}</span></div><b>${today.length}</b><small class="warn">待确认 ${todayPending} · 已确认 ${todayConfirmed} · 服务中 ${todayInService}</small></div>
      <div class="kpi"><div class="k-top"><span>本月营业额</span><span class="k-ic">${ICONS.coin}</span></div><b class="amber">${fmtY(monthRevenue)}</b><small>已完成并结算 ${monthDone.length} 单</small></div>
      <div class="kpi"><div class="k-top"><span>会员储值余额</span><span class="k-ic">${ICONS.wallet}</span></div><b>${fmtY(totalBalance)}</b><small>${DB.members.length} 位会员 · ${activeCards} 张次卡可用</small></div>
      <div class="kpi"><div class="k-top"><span>待确认预约</span><span class="k-ic">${ICONS.clock}</span></div><b>${pendingAll.length}</b><small class="${pendingAll.length ? 'warn' : ''}">${pendingAll.length ? '请尽快联系会员确认' : '全部已处理'}</small></div>
    </div>

    <div class="grid2">
      <div class="panel">
        <div class="panel-hd"><h3>近 7 日营业额</h3><span class="muted">单位：元（按服务完成日期）</span></div>
        <div class="bars">
          ${days.map((d, i) => `<div class="bar ${i === days.length - 1 ? 'hot' : ''}" title="${d} ${fmtY(vals[i])}">
            <em>${vals[i] >= 1000 ? (vals[i] / 1000).toFixed(1) + 'k' : vals[i]}</em>
            <i style="height:${Math.max(4, Math.round(vals[i] / maxV * 100))}%"></i><span>${d.slice(3)}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>本月项目排行</h3><span class="muted">按营业额</span></div>
        ${rank.length ? rank.map((r, i) => `<div class="rank-row">
          <span class="rk">${i + 1}</span><span class="nm">${esc(r.s.name)}</span>
          <div class="progress ${i === 0 ? '' : 'gold'}"><i style="width:${Math.round(r.amt / rankMax * 100)}%"></i></div>
          <span class="val">${r.cnt} 单 · ${fmtY(r.amt)}</span>
        </div>`).join('') : `<div class="empty">${ICONS.empty}本月暂无已完成订单</div>`}
      </div>
    </div>

    <div class="grid2even mt12">
      <div class="panel">
        <div class="panel-hd"><h3>今日预约</h3><button class="link" onclick="Admin.menu('appointments')">全部预约 →</button></div>
        ${today.filter(a => a.status !== '已取消').length ? today.filter(a => a.status !== '已取消').sort((a, b) => a.time > b.time ? 1 : -1).map(a => {
          const s = serviceById(a.serviceId), m = memberById(a.memberId), t = a.staffId ? staffById(a.staffId) : null;
          let act = '';
          if (a.status === '待确认') act = `<button class="btn primary sm" onclick="Admin.confirmAppt('${a.id}')">确认</button>`;
          else if (a.status === '已确认') act = `<button class="btn primary sm" onclick="Admin.checkInAppt('${a.id}')">签到</button>`;
          else if (a.status === '服务中') act = `<button class="btn gold sm" onclick="Admin.settleModal('${a.id}')">结算</button>`;
          else act = badge(a.status);
          return `<div class="appt-row">
            <div class="appt-time">${a.time}<small>约 ${s.duration} 分钟</small></div>
            <div class="appt-main"><b>${esc(s.name)} · ${esc(m.name)}</b><div class="appt-sub"><span>${t ? t.name : '待安排技师'}</span>${badge(a.status)}</div></div>
            <div class="appt-act">${act}<span class="op" style="margin:0 0 0 4px;color:var(--brand);cursor:pointer;font-size:10.5px" onclick="Admin.viewAppt('${a.id}')">详情</span></div>
          </div>`;
        }).join('') : `<div class="empty">${ICONS.empty}今日暂无预约</div>`}
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>待办事项</h3><span class="muted">需要处理的事项</span></div>
        <div class="todo-row" onclick="Admin.setApptFilter('待确认');Admin.menu('appointments')"><span class="ti">${ICONS.clock}</span><span class="tn">待确认预约</span><span class="tc">${pendingAll.length}</span></div>
        <div class="todo-row" onclick="Admin.setApptFilter('已确认');Admin.menu('appointments')"><span class="ti">${ICONS.calendar}</span><span class="tn">今日待到店</span><span class="tc">${todayConfirmed}</span></div>
        <div class="todo-row" onclick="Admin.setApptFilter('服务中');Admin.menu('appointments')"><span class="ti">${ICONS.coin}</span><span class="tn">服务中待结算</span><span class="tc">${todayInService}</span></div>
        <div class="todo-row" onclick="Admin.menu('members')"><span class="ti">${ICONS.wallet}</span><span class="tn">可用次卡（会员）</span><span class="tc">${activeCards}</span></div>
      </div>
    </div>

    <div class="panel mt12">
      <div class="panel-hd"><h3>最近预约</h3><button class="link" onclick="Admin.menu('appointments')">进入预约与收银 →</button></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>预约号</th><th>会员</th><th>项目</th><th>技师</th><th>预约时间</th><th>金额</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>${recent.map(a => {
          const s = serviceById(a.serviceId), m = memberById(a.memberId), t = a.staffId ? staffById(a.staffId) : null;
          return `<tr>
            <td class="mono">${a.id}<span class="sub">${a.createdAt}</span></td>
            <td>${esc(m.name)}<span class="sub">${m.level} · ${m.phone}</span></td>
            <td>${esc(s.name)}<span class="sub">${s.category} · ${s.duration} 分钟</span></td>
            <td>${t ? t.name : '<span class="muted">待安排</span>'}</td>
            <td class="mono">${a.date} ${a.time}</td>
            <td class="mono">${fmtY(a.status === '已完成' ? a.amount : priceFor(m, s))}</td>
            <td>${badge(a.status)}</td>
            <td><span class="op" onclick="Admin.viewAppt('${a.id}')">查看</span></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>`;
}

function adminAppointments() {
  const filters = ['全部', '待确认', '已确认', '服务中', '已完成', '已取消'];
  const list = DB.appointments.filter(a => UI.admin.apptFilter === '全部' || a.status === UI.admin.apptFilter)
    .slice().sort((a, b) => ((b.date + b.time) > (a.date + a.time) ? 1 : -1));
  return `<div class="panel">
    <div class="panel-hd"><h3>预约列表</h3><span class="muted">共 ${DB.appointments.length} 笔 · 用户端提交后进入「待确认」</span></div>
    <div class="toolbar">
      <div class="chips">${filters.map(f => {
        const n = f === '全部' ? DB.appointments.length : DB.appointments.filter(a => a.status === f).length;
        return `<button class="chip ${UI.admin.apptFilter === f ? 'on' : ''}" onclick="Admin.setApptFilter('${f}')">${f} ${n}</button>`;
      }).join('')}</div>
    </div>
    ${list.length ? `<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>预约号</th><th>会员</th><th>项目</th><th>技师</th><th>预约时间</th><th>金额</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${list.map(a => {
        const s = serviceById(a.serviceId), m = memberById(a.memberId), t = a.staffId ? staffById(a.staffId) : null;
        let ops = `<span class="op" onclick="Admin.viewAppt('${a.id}')">查看</span>`;
        if (a.status === '待确认') ops += `<span class="op gold" onclick="Admin.confirmAppt('${a.id}')">确认预约</span><span class="op" onclick="Admin.cancelApptModal('${a.id}')">取消</span>`;
        else if (a.status === '已确认') ops += `<span class="op gold" onclick="Admin.checkInAppt('${a.id}')">到店签到</span><span class="op" onclick="Admin.cancelApptModal('${a.id}')">取消</span>`;
        else if (a.status === '服务中') ops += `<span class="op gold" onclick="Admin.settleModal('${a.id}')">开单结算</span>`;
        return `<tr>
          <td class="mono">${a.id}<span class="sub">${a.createdAt}</span></td>
          <td><div class="av-cell"><span class="av">${esc(m.avatar)}</span><div><b>${esc(m.name)}</b><small>${m.level} · ${m.phone}</small></div></div></td>
          <td>${esc(s.name)}<span class="sub">${s.category} · ${s.duration} 分钟</span></td>
          <td>${t ? `${t.name}<span class="sub">${t.role}</span>` : '<span class="muted">待安排</span>'}</td>
          <td class="mono">${a.date} ${a.time}</td>
          <td class="mono">${fmtY(a.status === '已完成' ? a.amount : priceFor(m, s))}</td>
          <td>${badge(a.status)}</td>
          <td>${ops}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>` : `<div class="empty">${ICONS.empty}该状态下暂无预约</div>`}
  </div>
  <p class="muted xs" style="margin:12px 2px 0">提示：会员未指定技师时，点击「确认预约」可为会员安排当日当岗技师；结算时支持会员余额、次卡核销、微信或现金。</p>`;
}

function adminMembers() {
  return `<div class="panel">
    <div class="panel-hd"><h3>会员档案</h3><span class="muted">共 ${DB.members.length} 位 · 累计充值满 ¥1,000 银卡 / 满 ¥2,000 金卡</span></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>会员</th><th>等级</th><th>储值余额</th><th>积分</th><th>次卡</th><th>累计充值</th><th>加入时间</th><th>操作</th></tr></thead>
      <tbody>${DB.members.map(m => {
        const cards = memberCards(m.id).filter(c => c.total - c.used > 0).length;
        return `<tr>
          <td><div class="av-cell"><span class="av">${esc(m.avatar)}</span><div><b>${esc(m.name)}</b><small>${m.phone} · ${esc(m.tag)}</small></div></div></td>
          <td>${badge(m.level)}</td>
          <td class="mono money-strong">${fmt2(m.balance)}</td>
          <td class="mono">${m.points}</td>
          <td>${cards ? `${cards} 张可用` : '<span class="muted">—</span>'}</td>
          <td class="mono">${fmtY(m.totalRecharge)}</td>
          <td class="mono">${m.joined}</td>
          <td><span class="op" onclick="Admin.memberModal('${m.id}')">详情</span><span class="op gold" onclick="Admin.rechargeModal('${m.id}')">充值</span></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>
  </div>`;
}

function adminStaff() {
  return `<div class="panel">
    <div class="panel-hd"><h3>技师列表</h3><span class="muted">共 ${DB.staff.length} 位 · 设置为休息后用户端暂不可预约该技师</span></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>技师</th><th>擅长项目</th><th>等级</th><th>评分</th><th>累计服务</th><th>今日预约</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${DB.staff.map(t => `<tr>
        <td><div class="av-cell"><span class="av gold">${esc(t.name.slice(0, 1))}</span><div><b>${t.name}</b><small>${esc(t.role)} · ${t.years} 年经验</small></div></div></td>
        <td>${t.skills.map(s => `<span class="badge b-rose" style="margin-right:4px">${s}</span>`).join('')}</td>
        <td>${badge(t.level)}</td>
        <td class="mono">${t.rating}</td>
        <td class="mono">${t.served} 单</td>
        <td class="mono">${todayStaffCount(t.id)} 位</td>
        <td>${badge(t.status)}</td>
        <td><span class="op" onclick="Admin.staffModal('${t.id}')">详情</span><span class="op ${t.status === '在岗' ? '' : 'gold'}" onclick="Admin.toggleStaff('${t.id}')">${t.status === '在岗' ? '设为休息' : '恢复在岗'}</span></td>
      </tr>`).join('')}</tbody>
    </table></div>
  </div>
  <p class="muted xs" style="margin:12px 2px 0">提示：技师等级为 ${'首席 / 高级 / 资深'}，用户预约时只会展示擅长该项目的在岗技师。</p>`;
}

function adminServices() {
  const cats = ['全部', ...DB.categories];
  return `<div class="panel">
    <div class="panel-hd"><h3>项目列表</h3><button class="btn primary sm" onclick="Admin.serviceModal()">+ 新增项目</button></div>
    <div class="toolbar">
      <input id="svcKw" value="${esc(UI.admin.svcKw)}" placeholder="搜索项目名称 / 分类" oninput="Admin.setSvcKw(this.value)">
      <select id="svcCatSel2" onchange="Admin.setSvcCat(this.value)">${cats.map(c => `<option ${UI.admin.svcCat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
      <span class="tip">会员价对银卡 / 金卡会员自动生效</span>
    </div>
    <div id="svcTableBox">${svcTableHtml()}</div>
  </div>`;
}

function adminShell() {
  const [title, sub] = ADMIN_TITLES[UI.admin.menu];
  const pending = DB.appointments.filter(a => a.status === '待确认').length;
  const badgeMap = { appointments: pending };
  const contentMap = { dashboard: adminDashboard, appointments: adminAppointments, members: adminMembers, staff: adminStaff, services: adminServices };
  const content = (contentMap[UI.admin.menu] || adminDashboard)();
  return `<div class="pc">
    <div class="pc-top">
      <span class="dots"><i></i><i></i><i></i></span>
      <span class="url">salon.yueyan.local</span>
      <span class="tag">门店工作台</span>
    </div>
    <div class="pc-body">
      <aside class="pc-side">
        <div class="pc-brand">
          <span class="logo">悦</span>
          <div><b>悦颜美业</b><small>万象城店 · 门店工作台</small></div>
        </div>
        <div class="pc-menu">
          ${ADMIN_MENU.map(([k, label, icon]) => `<div class="s-item ${UI.admin.menu === k ? 'on' : ''}" onclick="Admin.menu('${k}')">${icon}<span>${label}</span>${badgeMap[k] ? `<em class="s-badge">${badgeMap[k]}</em>` : ''}</div>`).join('')}
        </div>
        <div class="pc-foot">悦颜美业 · 万象城店<br>门店工作台 · v1.0.0</div>
      </aside>
      <div class="pc-main">
        <div class="pc-head">
          <div><h2>${title}</h2><p>${sub}</p></div>
          <div class="pc-user"><span>门店运营</span><div class="pc-avatar">运</div></div>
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
  <div class="device-hint">门店工作台 PC · 点击左侧菜单与操作按钮体验完整流程</div>`;
  if (keep) { const nm = wrap.querySelector('.pc-main'); if (nm) nm.scrollTop = oldScroll; }
}
