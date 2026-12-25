/* ============================================================
   师傅端 H5
   ============================================================ */

function wHeader(title, sub, backJs) {
  return `<div class="m-top"><div class="m-header">
    ${backJs ? `<button class="back" onclick="${backJs}">${ICONS.back}</button>` : ''}
    <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    <span class="m-tag navy">师傅端 H5</span>
  </div></div>`;
}

function wTabbar(w) {
  const act = workerActiveOrders(w.id).length;
  const items = [['hall', '抢单', ICONS.grid], ['tasks', '任务', ICONS.list], ['income', '收入', ICONS.wallet], ['me', '我的', ICONS.user]];
  return `<div class="tabbar">${items.map(([k, label, icon]) => `
    <button class="tab ${UI.worker.tab === k ? 'on' : ''}" onclick="Worker.tab('${k}')">${icon}<span>${label}</span>
      ${k === 'tasks' && act ? `<i class="dot navy">${act}</i>` : ''}</button>`).join('')}</div>`;
}

const Worker = {
  tab(t) { UI.worker.tab = t; UI.worker.view = t; renderWorker(); },
  setHallCat(c) { UI.worker.hallCat = c; renderWorker(); },
  setTaskFilter(f) { UI.worker.taskFilter = f; renderWorker(); },
  openTask(id) { UI.worker.taskId = id; UI.worker.prevView = 'tasks'; UI.worker.view = 'taskDetail'; renderWorker(); },
  backToTasks() { UI.worker.tab = 'tasks'; UI.worker.view = 'tasks'; renderWorker(); },

  canTake(w) {
    if (w.cert !== '已认证') { toast('资质审核中，暂不能接单'); return false; }
    if (!w.online) { toast('当前为休息中，请先在「我的」开启接单'); return false; }
    if (workerLoad(w.id) >= w.maxLoad) { toast(`当前负荷已满（${w.maxLoad} 单），完成后再抢单`); return false; }
    return true;
  },

  grab(id) {
    const w = currentWorker();
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待派单' || !Worker.canTake(w)) return;
    o.workerId = w.id; o.dispatchMode = '抢单'; o.status = '待上门';
    o.assignedAt = nowDateTime(); o.acceptedAt = nowDateTime();
    notifyUser(o, '派单', `订单 ${o.id} 已由 ${w.name} 接单，师傅将按预约时间上门`);
    renderWorker(true);
    toast('抢单成功，已加入我的任务');
  },

  accept(id) {
    const w = currentWorker();
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待接单' || o.workerId !== w.id || !Worker.canTake(w)) return;
    o.status = '待上门'; o.acceptedAt = nowDateTime();
    notifyUser(o, '派单', `${w.name} 已接单，将按预约时间上门服务`);
    renderWorker(true);
    toast('已接单，请按时上门');
  },

  rejectModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待接单') return;
    openModal('拒绝接单', `
      <p style="margin:0 0 10px">拒单后订单将退回派单池，由平台重新指派或开放抢单。</p>
      <label class="field" style="margin-bottom:0"><span>拒单原因</span>
        <select id="rejectReason"><option>临时有事，无法按时上门</option><option>不擅长该服务类型</option><option>距离较远，无法及时到达</option></select></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn" onclick="Worker.doReject('${id}')">确认拒单</button>`);
  },
  doReject(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    o.workerId = null; o.dispatchMode = null; o.assignedAt = null; o.acceptedAt = null; o.status = '待派单';
    notifyUser(o, '派单', '师傅暂时无法接单，平台正在重新为你派单');
    closeModal();
    renderWorker(true);
    toast('已拒单，订单退回派单池');
  },

  signModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '待上门') return;
    const s = serviceById(o.serviceId), u = userById(o.userId);
    openModal('上门签到', `
      <p style="margin:0 0 10px">确认已到达服务地址并开始服务？</p>
      <div class="detail-kv"><span>服务地址</span><b>${esc(u.name)}</b></div>
      <div class="detail-kv"><span>服务项目</span><b>${esc(s.name)} × ${o.qty}</b></div>
      <div class="detail-kv"><span>预约时间</span><b>${o.appointment}</b></div>
      <p class="muted xs" style="margin:10px 0 0">签到后将记录上门时间，并通知用户服务已开始。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Worker.doSign('${id}')">确认签到</button>`);
  },
  doSign(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    o.signedAt = nowDateTime(); o.status = '服务中';
    notifyUser(o, '订单', `${currentWorker().name} 已到达并开始服务`);
    closeModal();
    renderWorker(true);
    toast('签到成功，开始服务');
  },

  addonModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '服务中') return;
    openModal('添加现场费用', `
      <p class="muted" style="margin:0 0 12px">订单 ${o.id} · ${esc(serviceById(o.serviceId).name)}</p>
      <div class="form-grid">
        <label class="field"><span>费用名称<em>*</em></span><input id="addonName" placeholder="如：更换配件、高空作业费"></label>
        <label class="field"><span>金额（元）<em>*</em></span><input id="addonAmount" type="number" min="1" step="1" placeholder="如 30"></label>
      </div>
      <label class="field" style="margin-bottom:0"><span>说明</span><input id="addonNote" placeholder="选填：使用的材料或收费原因"></label>
      <p class="muted xs" style="margin:10px 0 0">加项费用会在用户验收时展示并计入支付金额。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Worker.saveAddon('${id}')">确认添加</button>`);
  },
  saveAddon(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    const name = ($('#addonName').value || '').trim();
    const amount = Number($('#addonAmount').value);
    if (!name) { toast('请填写费用名称'); return; }
    if (!(amount > 0)) { toast('请填写正确的金额'); return; }
    o.addons.push({ name, amount: round2(amount), note: ($('#addonNote').value || '').trim() });
    closeModal();
    renderWorker(true);
    toast(`已添加现场费用 ${fmtY(amount)}`);
  },

  finishModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || o.status !== '服务中') return;
    openModal('完工提交', `
      <p class="muted" style="margin:0 0 12px">订单 ${o.id} · 合计 ${fmtY(orderTotal(o))}</p>
      <label class="field" style="margin-bottom:0"><span>完工说明</span>
        <textarea id="finishNote" placeholder="描述已完成的处理内容、更换的配件及注意事项">${esc(o.finishNote || '已按约定完成服务，现场已清理，请验收。')}</textarea></label>
      <p class="muted xs" style="margin:10px 0 0">提交后订单进入待验收，用户确认并支付后完成。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Worker.doFinish('${id}')">提交完工</button>`);
  },
  doFinish(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    o.finishNote = (($('#finishNote') && $('#finishNote').value) || '').trim() || '已按约定完成服务，请验收。';
    o.finishedAt = nowDateTime();
    o.status = '待验收';
    notifyUser(o, '验收', `${currentWorker().name} 已完成「${serviceById(o.serviceId).name}」服务，请验收`);
    closeModal();
    renderWorker(true);
    toast('已提交完工，等待用户验收');
  },

  withdrawModal() {
    const w = currentWorker();
    const st = workerStats(w.id);
    if (st.available <= 0) { toast('暂无可提现余额'); return; }
    openModal('提现', `
      <p class="muted" style="margin:0 0 4px">${w.name} · 可提现余额</p>
      <div style="text-align:center;font-size:26px;font-weight:800;color:var(--money);font-family:ui-monospace,monospace;margin:6px 0 14px">${fmtY(st.available)}</div>
      <label class="field"><span>提现金额（元）</span><input id="wdAmount" type="number" min="1" step="0.01" value="${st.available}"></label>
      <label class="field" style="margin-bottom:0"><span>到账方式</span>
        <select id="wdMethod"><option>微信零钱</option><option>银行卡（尾号 6621）</option></select></label>
      <p class="muted xs" style="margin:10px 0 0">提现申请提交后预计 2 小时内到账，单笔最低 ¥1。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Worker.doWithdraw()">确认提现</button>`);
  },
  doWithdraw() {
    const w = currentWorker();
    const st = workerStats(w.id);
    const amount = round2(Number($('#wdAmount').value));
    if (!(amount > 0)) { toast('请输入正确的提现金额'); return; }
    if (amount > st.available) { toast(`超出可提现余额 ${fmtY(st.available)}`); return; }
    DB.withdrawals.unshift({ id: nextDailyId('WD', DB.withdrawals), workerId: w.id, amount, time: nowDateTime(), method: $('#wdMethod').value });
    closeModal();
    renderWorker(true);
    toast(`提现 ${fmtY(amount)} 已提交，预计 2 小时内到账`);
  },

  toggleOnline() {
    const w = currentWorker();
    if (w.cert !== '已认证') { toast('资质审核中，暂不能开启接单'); return; }
    w.online = !w.online;
    renderWorker(true);
    toast(w.online ? '已开启接单' : '已切换为休息中，暂停接单');
  },
  skillsModal() {
    const w = currentWorker();
    openModal('我的技能', `
      <div class="chips">${w.skills.map(s => `<span class="chip on">${s}</span>`).join('')}</div>
      <p class="muted xs" style="margin:12px 0 0">技能范围用于平台派单匹配，如需增加请联系调度。</p>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  certModal() {
    const w = currentWorker();
    openModal('资质证书', `
      <div class="detail-kv"><span>认证状态</span><b>${w.cert}</b></div>
      <div class="detail-kv"><span>师傅等级</span><b>${w.level}</b></div>
      <div class="detail-kv"><span>身份证核验</span><b>已通过</b></div>
      <div class="detail-kv"><span>从业证书</span><b>低压电工证 · 在有效期内</b></div>
      <div class="detail-kv"><span>入驻时间</span><b>${w.joined}</b></div>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  },
  areaModal() {
    const w = currentWorker();
    openModal('服务区域', `
      <div class="detail-kv"><span>当前区域</span><b>${esc(w.area)}</b></div>
      <div class="detail-kv"><span>可接单时段</span><b>08:00 - 21:00</b></div>
      <div class="detail-kv"><span>上门装备</span><b>基础工具箱 · 电动工具 · 清洁设备</b></div>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  }
};

/* ---------------- 各页面 ---------------- */
function workerHall(w) {
  const load = workerLoad(w.id);
  const todayDone = DB.orders.filter(o => o.workerId === w.id && o.status === '已完成' && o.paidAt && o.paidAt.startsWith(APP_TODAY)).length;
  const cats = ['全部', ...DB.categories];
  const list = DB.orders.filter(o => o.status === '待派单' && (UI.worker.hallCat === '全部' || serviceById(o.serviceId).category === UI.worker.hallCat))
    .slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  const cards = list.map(o => {
    const s = serviceById(o.serviceId), u = userById(o.userId);
    return `<div class="jcard">
      <div class="jh"><div class="jname">${esc(s.name)}</div><span class="jcat">${s.category}</span></div>
      <div class="jmeta">
        <div>${ICONS.calendar}<span>预约 ${o.appointment}</span></div>
        <div>${ICONS.pin}<span>${esc(u.name)} · ${esc(u.address)}</span></div>
      </div>
      <div class="jdesc">${o.desc ? esc(o.desc) : '用户未填写补充描述'}</div>
      <div class="jf">
        <span class="jamt">${fmtY(orderTotal(o))}<small> ${s.priceType === '起' ? '起 · 现场报价' : '固定价'}</small></span>
        <span class="jact"><button class="btn primary sm" onclick="Worker.grab('${o.id}')">抢单</button></span>
      </div>
    </div>`;
  }).join('');

  return {
    top: wHeader('抢单大厅', `${w.name} · ${w.title}`),
    body: `
      <div class="w-summary">
        <div class="wav">${esc(w.name.slice(0, 1))}</div>
        <div class="ws-n">
          <div class="ws-line"><b>${w.name}</b>${badge(w.level)}</div>
          <div class="ws-sub">${w.title} · 评分 ${w.rating} · 负荷 ${load}/${w.maxLoad}</div>
        </div>
        <span class="w-online ${w.online ? 'on' : 'off'}">${w.online ? '接单中' : '休息中'}</span>
      </div>
      <div class="chips scroll">${cats.map(c => `<button class="chip ${UI.worker.hallCat === c ? 'on' : ''}" onclick="Worker.setHallCat('${c}')">${c}</button>`).join('')}</div>
      <div class="list-count">待抢订单 ${list.length} 个 · 今日已完成 ${todayDone} 单</div>
      ${list.length ? cards : `<div class="empty">${ICONS.empty}当前分类暂无待抢订单<br>稍后再来看看</div>`}`
  };
}

function taskCard(o) {
  const s = serviceById(o.serviceId), u = userById(o.userId);
  let acts = '';
  if (o.status === '待接单') acts = `<button class="btn sm" onclick="event.stopPropagation();Worker.rejectModal('${o.id}')">拒单</button><button class="btn primary sm" onclick="event.stopPropagation();Worker.accept('${o.id}')">接单</button>`;
  else if (o.status === '待上门') acts = `<button class="btn primary sm" onclick="event.stopPropagation();Worker.signModal('${o.id}')">上门签到</button>`;
  else if (o.status === '服务中') acts = `<button class="btn primary sm" onclick="event.stopPropagation();Worker.finishModal('${o.id}')">完工提交</button>`;
  else acts = `<button class="btn sm" onclick="event.stopPropagation();Worker.openTask('${o.id}')">查看</button>`;
  return `<div class="ocard tcard" onclick="Worker.openTask('${o.id}')">
    <div class="oh"><span class="oid">${o.id}</span>${badge(o.status)}</div>
    <div class="tmain">${art(s)}<div><div class="tname">${esc(s.name)} × ${o.qty}</div><div class="tsub">${esc(u.name)} · 预约 ${o.appointment}</div>${(o.addons || []).length ? `<div class="tsub">含现场加项 ${fmtY(orderAddons(o))}</div>` : ''}</div></div>
    <div class="tf"><span class="tamt">${fmtY(orderTotal(o))}</span><span class="tact">${acts}</span></div>
  </div>`;
}

function workerTasks(w) {
  const filters = ['全部', '待接单', '待上门', '服务中', '待验收', '已完成'];
  const list = DB.orders.filter(o => o.workerId === w.id && (UI.worker.taskFilter === '全部' || o.status === UI.worker.taskFilter))
    .slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  return {
    top: wHeader('我的任务', `${w.name} · 进行中 ${workerActiveOrders(w.id).length} 单`),
    body: `
      <div class="chips scroll">${filters.map(f => `<button class="chip ${UI.worker.taskFilter === f ? 'on' : ''}" onclick="Worker.setTaskFilter('${f}')">${f}</button>`).join('')}</div>
      ${list.length ? list.map(taskCard).join('') : `<div class="empty">${ICONS.empty}该状态下暂无任务<br><button class="btn primary sm mt8" onclick="Worker.tab('hall')">去抢单大厅</button></div>`}`
  };
}

function workerTaskDetail(w) {
  const o = DB.orders.find(x => x.id === UI.worker.taskId && x.workerId === w.id);
  if (!o) return { top: wHeader('任务详情', '', 'Worker.backToTasks()'), body: `<div class="empty">${ICONS.empty}任务不存在</div>` };
  const s = serviceById(o.serviceId), u = userById(o.userId);
  const banners = {
    '待接单': ['navy', '新指派订单，等待接单', '平台指派 · 请尽快确认是否接单'],
    '待上门': ['teal', '已接单，请按时上门', `预约 ${o.appointment} · 出发前可联系用户确认`],
    '服务中': ['purple', '服务进行中', `上门签到 ${o.signedAt || ''}`],
    '待验收': ['rose', '已完工，等待用户验收', `完工提交 ${o.finishedAt || ''}`],
    '已完成': ['green', '订单已完成', `用户已支付 ${fmtY(o.paid)}`],
    '已取消': ['gray', '订单已取消', o.cancelReason || '用户取消预约']
  };
  const [bcls, btitle, bsub] = banners[o.status] || banners['待接单'];

  let bottom = '';
  if (o.status === '待接单') bottom = `<div class="bottom-bar"><button class="btn" onclick="Worker.rejectModal('${o.id}')">拒单</button><button class="btn primary" style="flex:1" onclick="Worker.accept('${o.id}')">接单</button></div>`;
  if (o.status === '待上门') bottom = `<div class="bottom-bar"><button class="btn primary block" style="flex:1" onclick="Worker.signModal('${o.id}')">上门签到</button></div>`;
  if (o.status === '服务中') bottom = `<div class="bottom-bar"><button class="btn" onclick="Worker.addonModal('${o.id}')">现场加项</button><button class="btn primary" style="flex:1" onclick="Worker.finishModal('${o.id}')">完工提交</button></div>`;
  if (o.status === '待验收') bottom = `<div class="bottom-bar"><button class="btn block" style="flex:1" disabled>等待用户验收支付</button></div>`;
  if (o.status === '已完成') bottom = `<div class="bottom-bar"><button class="btn block" style="flex:1" disabled>订单已完成 · 收入见「收入」页</button></div>`;

  const body = `
    <div class="obanner ${bcls}"><b>${btitle}</b><small>${bsub}</small></div>
    <div class="wcard">
      <div class="wav" style="background:linear-gradient(140deg,#4a7196,#1b344d)">${esc(u.short.slice(0, 1))}</div>
      <div class="wn"><b>${esc(u.name)}</b><span>${esc(u.phone)} · ${esc(u.address)}</span></div>
      <button class="wcall" onclick="toast('已拨打用户电话（号码已脱敏）')">${ICONS.phone}联系</button>
    </div>
    <div class="detail-card fee-box">
      <div class="sec-hd" style="margin:0 0 6px"><h3>服务与费用</h3><span class="xs muted">${s.category}</span></div>
      <div class="addon-line"><span>${esc(s.name)} ${fmtY(s.price)} × ${o.qty}${s.unit}</span><b>${fmtY(orderBase(o))}</b></div>
      ${(o.addons || []).map(a => `<div class="addon-line"><span>现场加项 · ${esc(a.name)}${a.note ? `（${esc(a.note)}）` : ''}</span><b>+ ${fmtY(a.amount)}</b></div>`).join('')}
      <div class="fee-total"><span>订单合计</span><b>${fmtY(orderTotal(o))}</b></div>
      <div class="xs muted" style="margin-top:6px">预计本单收入 ${fmtY(round2(orderTotal(o) * (1 - COMMISSION_RATE)))}（平台抽佣 20%）</div>
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 4px"><h3>预约信息</h3></div>
      <div class="kv"><span>订单编号</span><span style="font-family:ui-monospace,monospace">${o.id}</span></div>
      <div class="kv"><span>预约时间</span><span>${o.appointment}</span></div>
      <div class="kv"><span>需求描述</span><span style="max-width:210px">${o.desc ? esc(o.desc) : '—'}</span></div>
      ${o.finishNote ? `<div class="kv"><span>完工说明</span><span style="max-width:210px;text-align:left">${esc(o.finishNote)}</span></div>` : ''}
      ${o.review ? `<div class="kv"><span>用户评价</span><span style="max-width:210px;text-align:left">${starsHtml(o.rating)} ${esc(o.review)}</span></div>` : ''}
    </div>
    <div class="detail-card">
      <div class="sec-hd" style="margin:0 0 8px"><h3>订单进度</h3></div>
      <div class="tl">${timelineOf(o).map(it => `<div class="tl-item ${it.done ? 'done' : ''}"><div class="tl-dot"></div><div><div class="tl-title">${it.title}</div><div class="tl-desc">${esc(it.desc)}</div></div></div>`).join('')}</div>
    </div>`;
  return { top: wHeader('任务详情', o.id, 'Worker.backToTasks()'), body, bottom };
}

function workerIncome(w) {
  const st = workerStats(w.id);
  const entries = DB.settlements.filter(s => s.workerId === w.id).map(s => ({ s, o: DB.orders.find(o => o.id === s.orderId) })).filter(x => x.o)
    .sort((a, b) => ((b.o.paidAt || '') > (a.o.paidAt || '') ? 1 : -1));
  const wds = DB.withdrawals.filter(x => x.workerId === w.id);
  const body = `
    <div class="w-wallet">
      <div class="wl-l">可提现余额</div>
      <div class="wl-amt">${fmtY(st.available)}</div>
      <div class="wl-row">
        <div>待结算<b>${fmtY(st.pending)}</b></div>
        <div>12 月收入<b>${fmtY(st.month)}</b></div>
        <button class="wl-btn" onclick="Worker.withdrawModal()">提现</button>
      </div>
    </div>
    <div class="sec-hd"><h3>收入明细</h3><span class="xs muted">平台抽佣 20%</span></div>
    <div class="detail-card" style="padding:4px 13px">
      ${entries.length ? entries.map(({ s, o }) => `<div class="income-row">
        <div class="ir-n"><b>${esc(serviceById(o.serviceId).name)}</b><span>${o.id} · ${o.paidAt || '—'}</span></div>
        <div class="ir-a pos">+${fmtY(s.income)}<small class="${s.status === '待结算' ? 'pending' : ''}">${s.status === '已结算' ? '已到账' : '待结算'}</small></div>
      </div>`).join('') : `<div class="empty">${ICONS.empty}暂无收入记录</div>`}
    </div>
    <div class="sec-hd"><h3>提现记录</h3><span class="xs muted">共 ${wds.length} 笔</span></div>
    <div class="detail-card" style="padding:4px 13px">
      ${wds.length ? wds.map(x => `<div class="income-row">
        <div class="ir-n"><b>提现至${esc(x.method)}</b><span>${x.time}</span></div>
        <div class="ir-a neg">-${fmtY(x.amount)}<small>已到账</small></div>
      </div>`).join('') : `<div class="empty">${ICONS.empty}暂无提现记录</div>`}
    </div>
    <p class="tip-note" style="text-align:center;margin-top:12px">订单在用户验收支付后生成待结算收入，平台每日统一结算</p>`;
  return { top: wHeader('收入', `${w.name} · ${w.title}`), body };
}

function workerMe(w) {
  const body = `
    <div class="w-prof">
      <div class="wp-top">
        <div class="wp-av">${esc(w.name.slice(0, 1))}</div>
        <div><div class="wp-nm">${w.name}</div><div class="wp-sub">${w.title} · ${w.cert}</div></div>
        <span class="wp-lv">${w.level}</span>
      </div>
      <div class="wp-stats">
        <div><b>${w.rating}</b><span>服务评分</span></div>
        <div><b>${w.orders}</b><span>完成订单</span></div>
        <div><b>${w.onTime}</b><span>准时率</span></div>
      </div>
    </div>
    <div class="switch-row" onclick="Worker.toggleOnline()">
      <div class="sw-t"><b>接单状态</b><span>${w.online ? '接单中，可接收平台指派与抢单' : '休息中，暂停接收新订单'}</span></div>
      <span class="switch ${w.online ? 'on' : ''}"></span>
    </div>
    <div class="menu-list">
      <div class="menu-row" onclick="Worker.skillsModal()">${ICONS.box}我的技能<span class="extra">${w.skills.join(' / ')}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Worker.certModal()">${ICONS.shield}资质证书<span class="extra">${w.cert}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="Worker.areaModal()">${ICONS.pin}服务区域<span class="extra">${esc(w.area)}</span><span class="arrow">›</span></div>
      <div class="menu-row" onclick="toast('已发送消息给调度中心，请保持电话畅通')">${ICONS.phone}联系调度<span class="arrow">›</span></div>
      <div class="menu-row" onclick="toast('百帮到家师傅端 · 版本 v1.0.0')">${ICONS.doc}关于师傅端<span class="extra">v1.0.0</span><span class="arrow">›</span></div>
    </div>
    <p class="foot-note">百帮到家 · 师傅端 H5 · v1.0.0</p>`;
  return { top: wHeader('我的', `${w.name} · ${w.title}`), body };
}

/* ---------------- 渲染入口 ---------------- */
function renderWorker(keepScroll) {
  const st = UI.worker;
  const w = currentWorker();
  const old = $('#wBody');
  const oldScroll = keepScroll && old ? old.scrollTop : 0;
  const views = { hall: workerHall, tasks: workerTasks, taskDetail: workerTaskDetail, income: workerIncome, me: workerMe };
  const page = (views[st.view] || workerHall)(w);
  const tabbar = ['hall', 'tasks', 'income', 'me'].includes(st.view) ? wTabbar(w) : '';
  $('#page-worker').innerHTML = `<div class="device-wrap"><div>
    <div class="phone"><div class="phone-screen">
      <div class="statusbar"><span>9:41</span><span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span></div>
      ${page.top || ''}
      <div class="m-body" id="wBody">${page.body || ''}</div>
      ${page.bottom || ''}
      ${tabbar}
    </div></div>
    <div class="device-hint">师傅端 H5 · 点击页面元素体验完整流程</div>
  </div></div>`;
  if (keepScroll) { const nb = $('#wBody'); if (nb) nb.scrollTop = oldScroll; }
}
