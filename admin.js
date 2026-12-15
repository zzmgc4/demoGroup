/* ============================================================
   管理端 PC
   ============================================================ */

const Admin = {

  menu(m) {
    UI.admin.menu = m;
    renderAdmin();
  },

  leadModal(id) {
    const lead = DB.leads.find(l => l.id === id);
    if (!lead) return;
    openModal('分配线索', `
      <p class="muted" style="margin:0 0 12px">${esc(lead.name)} · ${esc(lead.type)} · 来源 ${esc(lead.source)}</p>
      <label class="field"><span>分配负责人</span>
        <select id="ld-owner"><option>运营一组</option><option>运营二组</option><option>运营三组</option></select>
      </label>
      <label class="field"><span>跟进备注</span>
        <textarea id="ld-note" placeholder="如：客户希望 3 天内出方案"></textarea>
      </label>`,
      `<button class="btn" onclick="closeModal()">取消</button>
       <button class="btn primary" onclick="Admin.doAssignLead('${id}')">确认分配</button>`);
  },

  doAssignLead(id) {
    const l = DB.leads.find(x => x.id === id);
    if (!l) return;
    l.owner = $('#ld-owner').value;
    l.status = '跟进中';
    closeModal();
    renderAdmin();
    toast(`线索已分配给 ${l.owner}`);
  },

  follow(id) {
    const l = DB.leads.find(x => x.id === id);
    if (!l) return;
    if (l.status === '待分配') { toast('请先分配负责人'); return; }
    openModal('线索跟进', `
      <p class="muted" style="margin:0 0 12px">${esc(l.name)} · 负责人 ${esc(l.owner)}</p>
      <label class="field"><span>跟进记录</span>
        <textarea placeholder="记录本次沟通结果">已电话沟通，客户确认需求范围，等待报价。</textarea></label>
      <label class="field"><span>更新状态</span>
        <select id="fl-status"><option>跟进中</option><option>已成交</option></select></label>`,
      `<button class="btn" onclick="closeModal()">取消</button>
       <button class="btn primary" onclick="Admin.doFollow('${id}')">保存</button>`);
  },

  doFollow(id) {
    const l = DB.leads.find(x => x.id === id);
    if (!l) return;
    l.status = $('#fl-status').value;
    closeModal();
    renderAdmin();
    toast('跟进记录已保存');
  },

  orderModal(id) {
    const o = DB.clientOrders.find(x => x.id === id);
    if (!o) return;
    const list = DB.designers.filter(d => d.status === '接单中');
    openModal('人工指派订单', `
      <p class="muted" style="margin:0 0 4px">${esc(o.title)}</p>
      <p class="xs muted" style="margin:0 0 12px">${o.id} · 客户 ${esc(o.customer)} · 预算 ${money(o.budget)}</p>
      <label class="field"><span>选择设计师</span>
        <select id="as-designer">${list.map(d => `<option value="${esc(d.name)}">${esc(d.name)} · ${esc(d.level)} · 负荷 ${d.load}</option>`).join('')}</select>
      </label>
      <label class="field"><span>派单备注</span>
        <textarea placeholder="可选：说明交付节点与注意事项"></textarea></label>
      <p class="muted xs" style="margin:0">派单后订单状态更新为“派单中”，等待设计师接单。也支持设计师在接单大厅抢单。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button>
       <button class="btn primary" onclick="Admin.doAssignOrder('${id}')">确认指派</button>`);
  },

  doAssignOrder(id) {
    const o = DB.clientOrders.find(x => x.id === id);
    if (!o) return;
    const name = $('#as-designer').value;
    o.designer = name;
    o.status = '派单中';
    DB.notifications.unshift({ type: '派单', title: `订单「${o.title}」已派单给设计师 ${name}`, time: '刚刚', read: false });
    closeModal();
    renderAdmin();
    toast(`已指派给设计师 ${name}`);
  },

  settle(id) {
    const s = DB.settlements.find(x => x.id === id);
    if (!s) return;
    openModal('统一对账', `
      <p class="muted" style="margin:0 0 4px">对账单 ${s.id}</p>
      <p class="xs muted" style="margin:0 0 12px">关联订单 ${s.orderId} · ${s.type} · ${s.method}</p>
      <div class="pay-amt">${money(s.amount)}</div>
      <p class="xs" style="color:var(--t2);margin:10px 0 0">预付款、尾款、月结统一在此对账。确认后状态更新为“已对账”。</p>`,
      `<button class="btn" onclick="closeModal()">取消</button>
       <button class="btn primary" onclick="Admin.doSettle('${id}')">确认已核对</button>`);
  },

  doSettle(id) {
    const s = DB.settlements.find(x => x.id === id);
    if (!s) return;
    s.status = '已对账';
    closeModal();
    renderAdmin();
    toast('对账完成');
  },

  orderView(id) {
    const o = DB.clientOrders.find(x => x.id === id);
    if (!o) return;
    openModal('订单详情', `
      <div class="row between" style="margin-bottom:12px">
        <b style="font-size:14px">${esc(o.title)}</b>${badge(o.status)}
      </div>
      ${[
        ['订单号', o.id], ['客户', o.customer], ['设计类型', o.type],
        ['预算金额', money(o.budget)], ['负责设计师', o.designer], ['创建时间', o.createdAt]
      ].map(([k, v]) => `<div class="row between" style="font-size:12px;padding:6px 0;border-bottom:1px solid var(--line-soft)">
        <span class="muted">${k}</span><span>${esc(v)}</span></div>`).join('')}
      <div class="xs muted" style="margin:12px 0 4px">需求描述</div>
      <div class="xs" style="line-height:1.75">${esc(o.desc)}</div>
      <div class="xs muted" style="margin:12px 0 4px">里程碑进度</div>
      <div class="tl">
        ${o.milestones.map(m => `<div class="tl-item ${m.done ? 'done' : ''}">
          <div class="tl-dot"></div>
          <div><div class="tl-title">${esc(m.name)}</div><div class="tl-desc">${esc(m.desc)}</div></div>
        </div>`).join('')}
      </div>`,
      `<button class="btn primary" onclick="closeModal()">关闭</button>`);
  },

  viewDesigner(name) {
    const d = DB.designers.find(x => x.name === name);
    if (!d) return;
    openModal('设计师详情', `
      <div class="row" style="gap:12px;margin-bottom:14px">
        <div class="avatar lg">${esc(d.name.slice(0, 1))}</div>
        <div><div class="profile-name" style="font-size:14px">${esc(d.name)}</div>
          <div class="profile-sub">${esc(d.level)} · ${esc(d.cert)}</div></div>
      </div>
      <div class="row between" style="font-size:12px;padding:6px 0"><span class="muted">当前负荷</span><span>${d.load}（${d.loadPct}%）</span></div>
      <div class="row between" style="font-size:12px;padding:6px 0"><span class="muted">绩效评分</span><span>${d.rating}</span></div>
      <div class="row between" style="font-size:12px;padding:6px 0"><span class="muted">接单状态</span><span>${d.status}</span></div>
      <p class="muted xs" style="margin:14px 0 0">近 30 天完成 12 单，客户好评率 98%。</p>`,
      `<button class="btn primary" onclick="closeModal()">关闭</button>`);
  }
};

/* ---------------- 渲染 ---------------- */
const ADMIN_MENU = [
  ['dashboard', '数据看板', ICONS.chart],
  ['leads', '线索池 · 下单客户', ICONS.users],
  ['orders', '订单与派单', ICONS.list],
  ['designers', '设计师管理', ICONS.user],
  ['settlement', '结算中心', ICONS.wallet]
];

const ADMIN_TITLES = {
  dashboard: ['数据看板', '销售数据与经营数据统计分析'],
  leads: ['线索池 · 下单客户', '客户线索归集、分配与跟进'],
  orders: ['订单与派单', '订单管理、抢单与人工指派调度'],
  designers: ['设计师管理', '资质、等级、负荷与绩效管理'],
  settlement: ['结算中心', '预付款、尾款、月结统一对账']
};

function adminShell(content) {
  const [title, sub] = ADMIN_TITLES[UI.admin.menu];
  return `<div class="pc">
    <div class="pc-top">
      <span class="dots"><i></i><i></i><i></i></span>
      <span class="url">admin.designer-workbench.local</span>
      <span class="tag">管理端</span>
    </div>
    <div class="pc-body">
      <aside class="pc-side">
        <div class="pc-brand">
          <span class="logo">DW</span>
          <div><b>设计师工作台</b><small>管理端 PC · 一期</small></div>
        </div>
        <div class="pc-menu">
          ${ADMIN_MENU.map(([k, label, icon]) => `<div class="s-item ${UI.admin.menu === k ? 'on' : ''}" onclick="Admin.menu('${k}')">${icon}<span>${label}</span></div>`).join('')}
        </div>
        <div class="pc-foot">一期建设 · 管理端 PC<br>v1.0.0</div>
      </aside>
      <div class="pc-main">
        <div class="pc-head">
          <div><h2>${title}</h2><p>${sub}</p></div>
          <div class="pc-user"><span>运营管理员</span><div class="avatar">运</div></div>
        </div>
        ${content}
      </div>
    </div>
  </div>`;
}

function adminDashboard() {
  const max = Math.max(...DB.chart.map(c => c.value));
  const pending = DB.clientOrders.filter(o => o.status === '待派单').length;
  return `<div class="kpis">
    <div class="kpi"><span>本月订单</span><b>42</b><small>较上月 +12%</small></div>
    <div class="kpi"><span>成交额</span><b>¥186,400</b><small>较上月 +8.6%</small></div>
    <div class="kpi"><span>待派单</span><b>${pending}</b><small class="down">需人工指派</small></div>
    <div class="kpi"><span>在途设计师</span><b>18</b><small>接单中 15 人</small></div>
  </div>
  <div class="grid2">
    <div class="panel">
      <div class="panel-hd"><h3>近 7 日订单量</h3><span class="muted xs">单位：单</span></div>
      <div class="bars">
        ${DB.chart.map((c, i) => `<div class="bar ${i === DB.chart.length - 2 ? 'hot' : ''}">
          <em>${c.value}</em><i style="height:${Math.max(6, Math.round(c.value / max * 100))}%"></i><span>${c.label.slice(3)}</span>
        </div>`).join('')}
      </div>
    </div>
    <div class="panel">
      <div class="panel-hd"><h3>设计师负荷</h3><span class="muted xs">进行中 / 上限</span></div>
      ${DB.designers.map(d => `<div class="load-row">
        <span class="nm">${esc(d.name)}</span>
        <div class="progress ${d.loadPct >= 80 ? 'amber' : ''}"><i style="width:${d.loadPct}%"></i></div>
        <span class="val">${d.load}</span>
      </div>`).join('')}
      <div class="row between mt12"><span class="xs muted">绩效评分</span>
        <span class="xs" style="color:var(--t2)">${DB.designers.slice(0, 2).map(d => `${esc(d.name)} ${d.rating}`).join(' · ')}</span></div>
    </div>
  </div>
  <div class="panel mt12">
    <div class="panel-hd"><h3>最近订单</h3><button class="link" onclick="Admin.menu('orders')">进入订单与派单 →</button></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>订单号</th><th>客户</th><th>需求</th><th>预算</th><th>设计师</th><th>状态</th></tr></thead>
        <tbody>${DB.clientOrders.slice(0, 5).map(o => `<tr>
          <td class="mono">${o.id}</td><td>${esc(o.customer)}</td><td>${esc(o.title)}</td>
          <td class="mono">${money(o.budget)}</td><td>${esc(o.designer)}</td><td>${badge(o.status)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
}

function adminLeads() {
  return `<div class="panel">
    <div class="panel-hd"><h3>客户线索</h3><span class="muted xs">共 ${DB.leads.length} 条 · 待分配 ${DB.leads.filter(l => l.status === '待分配').length} 条</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>客户</th><th>联系方式</th><th>需求类型</th><th>来源</th><th>状态</th><th>负责人</th><th>操作</th></tr></thead>
        <tbody>${DB.leads.map(l => `<tr>
          <td>${esc(l.name)}<div class="mono" style="margin-top:2px">${l.id}</div></td>
          <td class="mono">${esc(l.phone)}</td>
          <td>${esc(l.type)}</td>
          <td>${esc(l.source)}</td>
          <td>${badge(l.status)}</td>
          <td>${esc(l.owner)}</td>
          <td>
            ${l.status === '待分配'
              ? `<span class="op" onclick="Admin.leadModal('${l.id}')">分配</span>`
              : `<span class="op" onclick="Admin.follow('${l.id}')">跟进</span>`}
          </td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
  <p class="muted xs" style="margin:12px 2px 0">线索来源：官网表单 / 公众号 / 信息流广告 / 老客转介绍</p>`;
}

function adminOrders() {
  return `<div class="panel">
    <div class="panel-hd"><h3>订单列表</h3><span class="muted xs">抢单 + 人工指派两种派单方式</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>订单号</th><th>客户</th><th>需求</th><th>类型</th><th>预算</th><th>设计师</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>${DB.clientOrders.map(o => `<tr>
          <td class="mono">${o.id}</td>
          <td>${esc(o.customer)}</td>
          <td>${esc(o.title)}</td>
          <td>${esc(o.type)}</td>
          <td class="mono">${money(o.budget)}</td>
          <td>${esc(o.designer)}</td>
          <td>${badge(o.status)}</td>
          <td>
            ${o.status === '待派单'
              ? `<span class="op" onclick="Admin.orderModal('${o.id}')">指派设计师</span>`
              : `<span class="op dim">指派</span>`}
            <span class="op" onclick="Admin.orderView('${o.id}')">查看</span>
          </td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
  <p class="muted xs" style="margin:12px 2px 0">客户在客户端提交需求后进入派单队列；平台可人工指派，也可由设计师在接单大厅抢单。</p>`;
}

function adminDesigners() {
  return `<div class="panel">
    <div class="panel-hd"><h3>设计师档案</h3><span class="muted xs">资质 · 等级 · 负荷 · 绩效</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>设计师</th><th>等级</th><th>资质</th><th>当前负荷</th><th>绩效评分</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>${DB.designers.map(d => `<tr>
          <td>${esc(d.name)}</td>
          <td>${esc(d.level)}</td>
          <td>${d.cert === '已认证' ? '<span class="badge b-green">已认证</span>' : `<span class="badge b-amber">${esc(d.cert)}</span>`}</td>
          <td style="min-width:130px">
            <div class="row" style="gap:8px"><div class="progress" style="flex:1;margin:0"><i style="width:${d.loadPct}%"></i></div><span class="mono">${d.load}</span></div>
          </td>
          <td>${d.rating}</td>
          <td>${badge(d.status)}</td>
          <td><span class="op" onclick="Admin.viewDesigner('${esc(d.name)}')">查看</span></td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
}

function adminSettlement() {
  const pendingAmount = DB.settlements.filter(s => s.status === '待对账').reduce((a, b) => a + b.amount, 0);
  return `<div class="kpis">
    <div class="kpi"><span>待对账金额</span><b>${money(pendingAmount)}</b><small class="down">${DB.settlements.filter(s => s.status === '待对账').length} 笔待处理</small></div>
    <div class="kpi"><span>本月已对账</span><b>${money(DB.settlements.filter(s => s.status === '已对账').reduce((a, b) => a + b.amount, 0))}</b><small>统一对账完成</small></div>
    <div class="kpi"><span>结算方式</span><b style="font-size:13px;line-height:2">预付款 / 尾款 / 月结</b><small>多种方式</small></div>
    <div class="kpi"><span>已对账笔数</span><b>${DB.settlements.filter(s => s.status === '已对账').length}</b><small>预付款 / 尾款 / 月结</small></div>
  </div>
  <div class="panel">
    <div class="panel-hd"><h3>对账明细</h3><span class="muted xs">预付款、尾款、月结统一对账</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>对账单号</th><th>关联订单</th><th>类型</th><th>金额</th><th>支付方式</th><th>时间</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>${DB.settlements.map(s => `<tr>
          <td class="mono">${s.id}</td>
          <td class="mono">${s.orderId}</td>
          <td>${esc(s.type)}</td>
          <td class="mono">${money(s.amount)}</td>
          <td>${esc(s.method)}</td>
          <td class="mono">${s.time}</td>
          <td>${badge(s.status)}</td>
          <td>${s.status === '待对账'
            ? `<span class="op" onclick="Admin.settle('${s.id}')">对账</span>`
            : `<span class="op dim">已完成</span>`}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
}

function renderAdmin() {
  const views = { dashboard: adminDashboard, leads: adminLeads, orders: adminOrders, designers: adminDesigners, settlement: adminSettlement };
  const content = (views[UI.admin.menu] || adminDashboard)();
  $('#page-admin').innerHTML = `<div class="device-wrap"><div style="width:100%;display:flex;justify-content:center">
    ${adminShell(content)}
  </div></div>
  <div class="device-hint">管理端 PC · 点击左侧菜单与操作按钮体验功能</div>`;
}
