/* ============================================================
   设计师端 H5
   ============================================================ */

const Designer = {

  tab(t) {
    UI.designer.tab = t;
    UI.designer.view = t;
    renderDesigner();
  },

  go(view, id) {
    UI.designer.view = view;
    if (id !== undefined) UI.designer.taskId = id;
    renderDesigner();
  },

  mode(m) {
    UI.designer.mode = m;
    renderDesigner();
  },

  grab(id) {
    const i = DB.hall.findIndex(x => x.id === id);
    if (i < 0) return;
    const job = DB.hall.splice(i, 1)[0];
    DB.tasks.unshift({
      id: 'T' + Date.now().toString().slice(-9),
      orderId: '新承接',
      title: job.title,
      client: job.client,
      budgetText: job.budgetText.split(' - ')[0] + ' 起',
      status: '进行中',
      milestones: [
        { name: '需求确认', desc: '与客户确认需求范围与交付物', done: true },
        { name: '初稿提交', desc: '按需求提交初稿', done: false },
        { name: '修改完稿', desc: '按约定轮次修改并交付', done: false }
      ],
      feedbacks: []
    });
    renderDesigner();
    toast(job.mode === '指派' ? '已承接指派任务，加入我的任务' : '抢单成功，已加入我的任务');
  },

  deliverModal() {
    const t = DB.tasks.find(x => x.id === UI.designer.taskId);
    if (!t) return;
    openModal('提交成果', `
      <p class="muted" style="margin:0 0 12px">任务：${esc(t.title)}</p>
      <label class="field"><span>设计稿文件</span>
        <input type="file" id="df-file">
      </label>
      <label class="field"><span>提交说明</span>
        <textarea id="df-note" placeholder="简要说明本版交付内容与修改点"></textarea>
      </label>
      <p class="muted xs" style="margin:0">支持 AI / PSD / PDF / PNG 等格式，单个文件不超过 200MB。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button>
       <button class="btn primary" onclick="Designer.doDeliver()">确认提交</button>`);
  },

  doDeliver() {
    const t = DB.tasks.find(x => x.id === UI.designer.taskId);
    if (!t) return;
    const next = t.milestones.find(m => !m.done);
    if (next) next.done = true;

    const allDone = t.milestones.every(m => m.done);
    if (allDone) t.status = '待验收';

    const order = DB.clientOrders.find(o => o.id === t.orderId);
    if (order) {
      order.milestones.forEach((m, i) => { if (t.milestones[i]) m.done = t.milestones[i].done; });
      DB.notifications.unshift({
        type: '交付',
        title: `设计师 ${DB.designerProfile.name} 提交了「${t.title}」的成果`,
        time: '刚刚', read: false
      });
    }

    closeModal();
    renderDesigner();
    toast(allDone ? '成果已提交，等待客户验收' : '成果已提交，里程碑进度已更新');
  },

  handleFeedback(idx) {
    const t = DB.tasks.find(x => x.id === UI.designer.taskId);
    if (!t || !t.feedbacks[idx]) return;
    t.feedbacks[idx].handled = true;
    renderDesigner();
    toast('修改反馈已处理');
  },

  withdraw() {
    openModal('提现', `
      <p class="muted" style="margin:0 0 4px">可提现余额</p>
      <div class="pay-amt">¥4,200.00</div>
      <label class="field"><span>提现金额</span><input id="wd-amount" type="number" value="4200"></label>
      <label class="field"><span>到账方式</span>
        <select><option>微信零钱</option><option>银行卡（尾号 6621）</option></select></label>`,
      `<button class="btn" onclick="closeModal()">取消</button>
       <button class="btn primary" onclick="closeModal();toast('提现申请已提交，预计 T+1 到账')">确认提现</button>`);
  },

  certModal() {
    openModal('认证入驻', `
      <div class="tl">
        <div class="tl-item done"><div class="tl-dot"></div><div><div class="tl-title">资料提交</div><div class="tl-desc">身份信息、作品集、资质证明</div></div></div>
        <div class="tl-item done"><div class="tl-dot"></div><div><div class="tl-title">资质审核</div><div class="tl-desc">平台审核通过</div></div></div>
        <div class="tl-item done"><div class="tl-dot"></div><div><div class="tl-title">入驻开通</div><div class="tl-desc">开通接单权限，可进入接单大厅</div></div></div>
      </div>
      <p class="muted xs" style="margin:12px 0 0">资料如有更新，请联系平台运营重新审核。</p>`,
      `<button class="btn primary" onclick="closeModal()">知道了</button>`);
  }
};

/* ---------------- 渲染 ---------------- */
function designerTabbar() {
  const items = [
    ['hall', '接单', ICONS.grid],
    ['tasks', '任务', ICONS.check],
    ['income', '收入', ICONS.wallet],
    ['me', '我的', ICONS.user]
  ];
  return `<div class="tabbar">${items.map(([k, label, icon]) => `
    <button class="tab ${UI.designer.tab === k ? 'on' : ''}" onclick="Designer.tab('${k}')">
      ${icon}<span>${label}</span>
      ${k === 'tasks' ? `<i class="dot" style="background:#4fd1ff;color:#04101f">${DB.tasks.length}</i>` : ''}
    </button>`).join('')}</div>`;
}

function hallCard(j) {
  return `<div class="item plain">
    <div class="item-top">
      <div>
        <div class="item-title">${esc(j.title)}</div>
        <div class="item-sub">${esc(j.client)} · ${esc(j.type)}</div>
      </div>
      <span class="badge ${j.mode === '抢单' ? 'b-cyan' : 'b-purple'}">${j.mode}</span>
    </div>
    <p class="xs muted" style="margin:9px 0;line-height:1.7">${esc(j.desc)}</p>
    <div class="row wrap" style="gap:5px">
      ${j.tags.map(t => `<span class="badge b-gray">${esc(t)}</span>`).join('')}
      <span class="badge b-gray">工期 ${esc(j.deadline)}</span>
    </div>
    <div class="row between mt12">
      <span class="money">${esc(j.budgetText)}</span>
      <button class="btn ${j.mode === '抢单' ? 'primary' : ''} sm" onclick="Designer.grab('${j.id}')">
        ${j.mode === '抢单' ? '抢单' : '承接'}
      </button>
    </div>
  </div>`;
}

function designerHall() {
  const list = DB.hall.filter(j => UI.designer.mode === '全部' || j.mode === UI.designer.mode);
  const modes = ['全部', '抢单', '指派'];
  return `${mHeader('接单大厅', '抢单与指派任务浏览、承接', null, '设计师端 H5')}
  <div class="m-body">
    <div class="card" style="padding:11px 13px;margin-bottom:12px">
      <div class="row between">
        <div>
          <div class="xs muted">本期可承接</div>
          <div style="font-size:16px;font-weight:700;margin-top:2px">${DB.hall.length} 个任务</div>
        </div>
        <div class="tabs-mini">${modes.map(m => `<button class="${UI.designer.mode === m ? 'on' : ''}" onclick="Designer.mode('${m}')">${m}</button>`).join('')}</div>
      </div>
    </div>
    ${list.length ? list.map(hallCard).join('') : `<div class="empty">${ICONS.empty}暂无该类型任务</div>`}
  </div>`;
}

function taskCard(t) {
  const done = t.milestones.filter(m => m.done).length;
  return `<div class="item" onclick="Designer.go('taskDetail','${t.id}')">
    <div class="item-top">
      <div>
        <div class="item-title">${esc(t.title)}</div>
        <div class="item-sub">${esc(t.client)} · 订单 ${t.orderId}</div>
      </div>
      ${badge(t.status)}
    </div>
    <div class="progress ${t.status === '待验收' ? 'purple' : ''}"><i style="width:${Math.round(done / t.milestones.length * 100)}%"></i></div>
    <div class="item-ft"><span>里程碑 ${done}/${t.milestones.length}</span><span class="money">${esc(t.budgetText)}</span></div>
  </div>`;
}

function designerTasks() {
  return `${mHeader('我的任务', '任务列表 · 里程碑进度管理', null, '设计师端 H5')}
  <div class="m-body">
    <div class="row between" style="margin:2px 0 10px">
      <span class="xs muted">进行中 ${DB.tasks.filter(t => t.status === '进行中').length} 个 · 待验收 ${DB.tasks.filter(t => t.status === '待验收').length} 个</span>
      <button class="link" onclick="Designer.tab('hall')">去接单 →</button>
    </div>
    ${DB.tasks.length ? DB.tasks.map(taskCard).join('') : `<div class="empty">${ICONS.empty}还没有任务，去接单大厅看看</div>`}
  </div>`;
}

function designerTaskDetail() {
  const t = DB.tasks.find(x => x.id === UI.designer.taskId);
  if (!t) return `${mHeader('任务详情', '', "Designer.tab('tasks')")}<div class="m-body"><div class="empty">任务不存在</div></div>`;
  const allDone = t.milestones.every(m => m.done);

  return `${mHeader('任务详情', t.orderId, "Designer.tab('tasks')", '设计师端 H5')}
  <div class="m-body">
    <div class="card">
      <div class="row between">
        <div class="item-title" style="font-size:13.5px">${esc(t.title)}</div>
        ${badge(t.status)}
      </div>
      <div class="item-sub" style="margin-top:5px">客户 ${esc(t.client)} · 任务 ${t.id}</div>
      <div class="row between mt12">
        <span class="xs muted">任务金额</span>
        <span class="money">${esc(t.budgetText)}</span>
      </div>
    </div>

    <div class="sec-hd"><h3><em>◆</em>里程碑进度</h3><span class="xs muted">交付验收 · 约定修改轮次</span></div>
    <div class="card">
      <div class="tl">
        ${t.milestones.map((m, i) => `<div class="tl-item ${m.done ? 'done' : ''} ${!m.done && (i === 0 || t.milestones[i - 1].done) ? 'cur' : ''}">
          <div class="tl-dot"></div>
          <div><div class="tl-title">${esc(m.name)}</div><div class="tl-desc">${esc(m.desc)}</div></div>
        </div>`).join('')}
      </div>
    </div>

    ${t.feedbacks.length ? `<div class="sec-hd"><h3><em>◆</em>修改反馈</h3><span class="xs muted">${t.feedbacks.filter(f => !f.handled).length} 条待处理</span></div>
    <div class="card">
      ${t.feedbacks.map((f, i) => `<div class="row between" style="align-items:flex-start;padding:7px 0;border-bottom:1px solid var(--line-soft)">
        <div>
          <div class="xs" style="color:var(--t1);line-height:1.7">${esc(f.text)}</div>
          <div class="xs muted" style="margin-top:4px">${f.time} · ${f.handled ? '已处理' : '待处理'}</div>
        </div>
        ${f.handled ? `<span class="badge b-green">已处理</span>` : `<button class="btn sm" onclick="Designer.handleFeedback(${i})">处理</button>`}
      </div>`).join('')}
    </div>` : ''}

    <div class="sec-hd"><h3><em>◆</em>成果提交</h3><span class="xs muted">设计稿上传</span></div>
    <div class="card">
      <div class="upload" onclick="Designer.deliverModal()">
        ${ICONS.upload}
        上传设计稿 / 交付文件<br>
        <span class="xs">支持 AI / PSD / PDF / PNG，单个文件 ≤ 200MB</span>
      </div>
      ${allDone
        ? `<button class="btn block mt12" disabled>全部里程碑已完成，等待客户验收</button>`
        : `<button class="btn primary block mt12" onclick="Designer.deliverModal()">提交成果</button>`}
    </div>
  </div>`;
}

function designerIncome() {
  return `${mHeader('收入结算', '收入明细 · 提现 · 账单查询', null, '设计师端 H5')}
  <div class="m-body">
    <div class="card income-hero">
      <div class="xs muted">累计收入（元）</div>
      <div class="money big" style="font-size:24px;margin:6px 0 10px">¥12,800.00</div>
      <div class="row between">
        <div><div class="xs muted">可提现</div><div style="font-size:14px;color:var(--t1);margin-top:3px">¥4,200.00</div></div>
        <div><div class="xs muted">本月收入</div><div style="font-size:14px;color:var(--t1);margin-top:3px">¥5,960.00</div></div>
        <button class="btn primary sm" onclick="Designer.withdraw()">提现</button>
      </div>
    </div>

    <div class="sec-hd"><h3><em>◆</em>收入明细</h3>
      <button class="link" onclick="toast('已按时间倒序展示近 3 个月账单')">账单查询</button></div>
    <div class="card" style="padding:4px 13px">
      ${DB.income.map(x => `<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--line-soft)">
        <div>
          <div class="xs" style="color:var(--t1);line-height:1.5">${esc(x.title)}</div>
          <div class="xs muted" style="margin-top:3px">${x.time} · ${x.status}</div>
        </div>
        <span class="money" style="font-size:11.5px;color:${x.amount < 0 ? 'var(--t3)' : 'var(--amber)'}">
          ${x.amount < 0 ? '-' : '+'}${money(Math.abs(x.amount))}
        </span>
      </div>`).join('')}
    </div>
    <p class="muted xs" style="text-align:center;margin-top:14px">预付款 / 尾款 / 月结统一结算</p>
  </div>`;
}

function designerMe() {
  const p = DB.designerProfile;
  return `${mHeader('我的', '认证 · 资质 · 接单设置', null, '设计师端 H5')}
  <div class="m-body">
    <div class="profile">
      <div class="row">
        <div class="avatar lg" style="background:linear-gradient(135deg,#c8a8ff,#6f8cff)">${esc(p.name.slice(0, 1))}</div>
        <div class="grow">
          <div class="profile-name">${p.name}</div>
          <div class="profile-sub">${p.level}</div>
        </div>
        <span class="badge b-green">${p.cert}</span>
      </div>
      <div class="row between mt16" style="font-size:10.5px;color:var(--t2)">
        <div>评分 <b style="color:var(--t1)">${p.rating}</b></div>
        <div>完成 <b style="color:var(--t1)">${p.orders}</b> 单</div>
        <div>准时率 <b style="color:var(--t1)">${p.onTime}</b></div>
      </div>
    </div>

    <div class="sec-hd"><h3><em>◆</em>认证入驻</h3><span class="xs muted">资料提交 · 资质审核 · 入驻开通</span></div>
    <div class="card">
      <div class="row between">
        <div class="xs" style="color:var(--t2)">认证状态</div>
        <span class="badge b-green">已开通接单</span>
      </div>
      <div class="row between" style="margin-top:10px">
        <span class="xs muted">资质材料</span>
        <button class="link" onclick="Designer.certModal()">查看认证流程 →</button>
      </div>
    </div>

    <div class="sec-hd"><h3><em>◆</em>服务</h3></div>
    <div class="menu-list">
      <div class="menu-row" onclick="Designer.tab('income')">${ICONS.wallet}收入结算<span class="arrow">›</span></div>
      <div class="menu-row" onclick="Designer.tab('tasks')">${ICONS.check}我的任务<span class="arrow">›</span></div>
      <div class="menu-row" onclick="toast('当前接单偏好：品牌设计、包装设计、电商视觉')">${ICONS.grid}接单偏好<span class="arrow">›</span></div>
      <div class="menu-row" onclick="Designer.certModal()">${ICONS.shield}资质与等级<span class="arrow">›</span></div>
    </div>

    <div class="sec-hd"><h3><em>◆</em>技能标签</h3></div>
    <div class="row wrap" style="gap:6px">
      ${p.skills.map(s => `<span class="badge b-gray">${s}</span>`).join('')}
    </div>
    <p class="muted xs" style="text-align:center;margin-top:20px">设计师工作台 · 一期建设 · v1.0.0</p>
  </div>`;
}

function renderDesigner() {
  const st = UI.designer;
  const views = { hall: designerHall, tasks: designerTasks, taskDetail: designerTaskDetail, income: designerIncome, me: designerMe };
  const inner = (views[st.view] || designerHall)();
  const tabbar = ['hall', 'tasks', 'income', 'me'].includes(st.view) ? designerTabbar() : '';
  $('#page-designer').innerHTML = `<div class="device-wrap"><div>
    ${phoneShell(inner, tabbar)}
    <div class="device-hint">设计师端 H5 · 点击页面元素体验功能</div>
  </div></div>`;
}
