/* ============================================================
   移动端外壳 + 客户端 H5
   ============================================================ */

function phoneShell(inner, tabbar) {
  return `<div class="phone"><div class="phone-screen">
    <div class="statusbar">
      <span>9:41</span>
      <span class="sb-right"><i></i><i></i><i></i><span class="batt"></span></span>
    </div>
    ${inner}
    ${tabbar || ''}
  </div></div>`;
}

function mHeader(title, sub, back, tag) {
  return `<div class="m-header">
    ${back ? `<button class="iconbtn" onclick="${back}">${ICONS.back}</button>` : ''}
    <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    ${tag ? `<span class="end-tag">${tag}</span>` : ''}
  </div>`;
}

const FLOW_LABELS = ['发布需求', '平台派单', '接单', '交付验收', '结算', '看板'];
const STATUS_STEP = { '待支付': 0, '待派单': 1, '派单中': 1, '进行中': 2, '待验收': 3, '已完成': 5 };

function flowMini(step) {
  return `<div class="flow-mini">${FLOW_LABELS.map((l, i) => `
    <div class="fl ${i < step ? 'done' : i === step ? 'on' : ''}"><b>${i < step ? '✓' : i + 1}</b><span>${l}</span></div>`).join('')}</div>`;
}

function pct(o) {
  const t = o.milestones.length || 1;
  return Math.round(o.milestones.filter(m => m.done).length / t * 100);
}

/* ============================================================
   Client
   ============================================================ */
const Client = {

  go(view, id) {
    UI.client.view = view;
    if (id !== undefined) UI.client.orderId = id;
    if (['home', 'orders', 'messages', 'me'].includes(view)) UI.client.tab = view;
    renderClient();
  },

  tab(t) {
    UI.client.tab = t;
    UI.client.view = t;
    renderClient();
  },

  filter(f) {
    UI.client.filter = f;
    renderClient();
  },

  logout() {
    UI.client.loggedIn = false;
    toast('已退出登录');
    renderClient();
  },

  login() {
    UI.client.loggedIn = true;
    toast('微信授权成功，已建立用户身份');
    renderClient();
  },

  read(i) {
    DB.notifications[i].read = true;
    renderClient();
  },

  pickFile(input) {
    const name = input.files && input.files[0] ? input.files[0].name : '';
    const box = $('#pf-filepill');
    if (!box) return;
    box.style.display = name ? 'inline-flex' : 'none';
    box.innerHTML = name ? `<span>${esc(name)}</span>` : '';
  },

  publish() {
    const name = $('#pf-name').value.trim();
    const type = $('#pf-type').value;
    const budget = Number($('#pf-budget').value) || 0;
    const desc = $('#pf-desc').value.trim();
    const fileEl = $('#pf-file');
    const files = fileEl && fileEl.files[0] ? [fileEl.files[0].name] : [];

    if (!name) { toast('请填写需求名称'); return; }
    if (!desc) { toast('请填写需求描述'); return; }

    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    const id = 'DD2026' + p(d.getMonth() + 1) + p(d.getDate()) + String(Math.floor(Math.random() * 900) + 100);

    DB.clientOrders.unshift({
      id, customer: '青禾服饰', title: name, type, budget,
      deposit: 0, status: '待派单', designer: '待平台派单',
      createdAt: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`,
      desc, files,
      milestones: [
        { name: '需求确认', desc: '确认设计范围与交付物', done: false },
        { name: '初稿提交', desc: '按需求提交初稿', done: false },
        { name: '修改完稿', desc: '按约定轮次修改并交付', done: false }
      ]
    });

    DB.notifications.unshift({
      type: '派单', title: `需求「${name}」已提交，等待平台派单`, time: '刚刚', read: false
    });

    UI.client.filter = '全部';
    Client.tab('orders');
    toast('需求已发布，进入平台派单队列');
  },

  payModal(billId) {
    const b = DB.bills.find(x => x.id === billId);
    const o = DB.clientOrders.find(x => x.id === b.orderId);
    openModal('支付订单', `
      <p class="muted" style="margin:0 0 2px">${o ? o.title : b.orderId} · ${b.type}</p>
      <div class="pay-amt">${money(b.amount)}</div>
      <div class="pay-methods">
        <label class="pay-m"><input type="radio" name="pm" value="微信支付" checked> 微信支付</label>
        <label class="pay-m"><input type="radio" name="pm" value="支付宝"> 支付宝</label>
        <label class="pay-m"><input type="radio" name="pm" value="对公转账"> 对公转账</label>
      </div>
      <p class="muted xs" style="margin:10px 0 0">支付即表示同意《平台服务协议》</p>`,
      `<button class="btn" onclick="closeModal()">取消</button>
       <button class="btn primary" onclick="Client.doPay('${billId}')">确认支付</button>`);
  },

  doPay(billId) {
    const b = DB.bills.find(x => x.id === billId);
    const methodEl = document.querySelector('input[name="pm"]:checked');
    b.status = '已支付';
    b.method = methodEl ? methodEl.value : '微信支付';
    b.time = nowText();
    const o = DB.clientOrders.find(x => x.id === b.orderId);
    if (o && o.status === '待支付') o.status = '待派单';
    if (o) {
      DB.notifications.unshift({ type: '结算', title: `订单「${o.title}」${b.type} ${money(b.amount)} 支付成功`, time: '刚刚', read: false });
    }
    closeModal();
    UI.client.view = 'bills';
    renderClient();
    toast('支付成功，账单已更新');
  },

  accept() {
    const o = DB.clientOrders.find(x => x.id === UI.client.orderId);
    if (!o) return;
    openModal('确认验收', `
      <p style="margin:0 0 8px">确认验收订单「${esc(o.title)}」？</p>
      <p class="muted xs" style="margin:0">验收通过后订单完成，进入结算流程。</p>`,
      `<button class="btn" onclick="closeModal()">再看看</button>
       <button class="btn primary" onclick="Client.doAccept()">确认验收</button>`);
  },

  doAccept() {
    const o = DB.clientOrders.find(x => x.id === UI.client.orderId);
    if (!o) return;
    o.status = '已完成';
    o.milestones.forEach(m => m.done = true);
    DB.notifications.unshift({ type: '验收', title: `订单「${o.title}」验收通过，已完成`, time: '刚刚', read: false });
    closeModal();
    renderClient();
    toast('验收通过，订单已完成');
  }
};

/* ---------------- 客户端渲染 ---------------- */
function clientTabbar() {
  const unread = DB.notifications.filter(n => !n.read).length;
  const items = [
    ['home', '首页', ICONS.home],
    ['orders', '订单', ICONS.list],
    ['messages', '消息', ICONS.bell],
    ['me', '我的', ICONS.user]
  ];
  return `<div class="tabbar">${items.map(([k, label, icon]) => `
    <button class="tab ${UI.client.tab === k ? 'on' : ''}" onclick="Client.tab('${k}')">
      ${icon}<span>${label}</span>
      ${k === 'messages' && unread ? `<i class="dot">${unread}</i>` : ''}
    </button>`).join('')}</div>`;
}

function orderItem(o) {
  const done = o.milestones.filter(m => m.done).length;
  return `<div class="item" onclick="Client.go('orderDetail','${o.id}')">
    <div class="item-top">
      <div><div class="item-title">${esc(o.title)}</div><div class="item-sub">${esc(o.type)} · ${o.id}</div></div>
      ${badge(o.status)}
    </div>
    <div class="row between mt8">
      <span class="xs muted">设计师：${esc(o.designer)}</span>
      <span class="money">${money(o.budget)}</span>
    </div>
    <div class="progress ${o.status === '待验收' ? 'purple' : ''}"><i style="width:${pct(o)}%"></i></div>
    <div class="item-ft"><span>里程碑 ${done}/${o.milestones.length}</span><span>${o.createdAt.slice(5, 16)}</span></div>
  </div>`;
}

function clientHome() {
  const active = DB.clientOrders.find(o => o.status === '进行中' || o.status === '待验收')
    || DB.clientOrders.find(o => o.status === '待派单');
  const latest = DB.notifications.slice(0, 2);

  return `<div class="m-body">
    <div class="home-top">
      <div>
        <p class="muted sm" style="margin:0;letter-spacing:2px">CLIENT H5</p>
        <h1 class="m-title">设计师工作台</h1>
        <p class="muted sm" style="margin:5px 0 0">一期建设 · 三端协同</p>
      </div>
      <div class="avatar" onclick="Client.tab('me')">${UI.client.loggedIn ? '张' : '?'}</div>
    </div>

    <div class="quick-grid">
      <button class="quick" onclick="Client.go('publish')">
        <span class="qi">${ICONS.plus}</span><span><b>发布需求</b><span>需求单 / 图纸</span></span>
      </button>
      <button class="quick" onclick="Client.tab('orders')">
        <span class="qi">${ICONS.list}</span><span><b>我的订单</b><span>进度与状态</span></span>
      </button>
      <button class="quick" onclick="Client.go('bills')">
        <span class="qi">${ICONS.wallet}</span><span><b>支付与账单</b><span>支付 / 开票</span></span>
      </button>
      <button class="quick" onclick="Client.tab('messages')">
        <span class="qi">${ICONS.bell}</span><span><b>消息通知</b><span>派单 / 交付 / 验收</span></span>
      </button>
    </div>

    <div class="sec-hd"><h3><em>◆</em>当前订单</h3><button class="link" onclick="Client.tab('orders')">全部订单 →</button></div>
    ${active ? `<div class="card">
      <div class="row between">
        <div>
          <div class="item-title">${esc(active.title)}</div>
          <div class="item-sub">${active.id} · 设计师 ${esc(active.designer)}</div>
        </div>
        ${badge(active.status)}
      </div>
      <div class="progress mt12"><i style="width:${pct(active)}%"></i></div>
      <div class="item-ft"><span>里程碑 ${active.milestones.filter(m => m.done).length}/${active.milestones.length}</span>
        <button class="link" onclick="Client.go('orderDetail','${active.id}')">查看详情 →</button></div>
      <div class="mt12">${flowMini(STATUS_STEP[active.status] || 0)}</div>
    </div>` : `<div class="empty">${ICONS.empty}暂无进行中的订单</div>`}

    <div class="sec-hd"><h3><em>◆</em>最新通知</h3><button class="link" onclick="Client.tab('messages')">全部 →</button></div>
    <div class="card" style="padding:4px 13px">
      ${latest.map(n => `<div class="row between" style="padding:9px 0;border-bottom:1px solid var(--line-soft)">
        <div class="row" style="gap:8px;align-items:flex-start">
          <span class="badge b-cyan" style="margin-top:1px">${n.type}</span>
          <div class="xs" style="color:var(--t2);line-height:1.5">${esc(n.title)}</div>
        </div>
        <span class="xs muted" style="flex:none;margin-left:6px">${n.time}</span>
      </div>`).join('')}
    </div>
  </div>`;
}

function clientPublish() {
  return `${mHeader('发布需求', '需求单填写 · 设计图纸上传', "Client.tab('home')", '客户端 H5')}
  <div class="m-body">
    <div class="card">
      <label class="field"><span>需求名称<em>*</em></span>
        <input id="pf-name" placeholder="如：电商详情页视觉设计" maxlength="30"></label>
      <label class="field"><span>设计类型</span>
        <select id="pf-type">
          <option>电商设计</option><option>品牌设计</option><option>包装设计</option>
          <option>平面设计</option><option>UI 设计</option><option>插画设计</option>
        </select></label>
      <div class="row" style="gap:9px">
        <label class="field grow"><span>预算（元）</span>
          <input id="pf-budget" type="number" min="0" placeholder="如 3800"></label>
        <label class="field grow"><span>期望工期</span>
          <select id="pf-duration"><option>7 天内</option><option>15 天内</option><option>30 天内</option><option>都可接受</option></select></label>
      </div>
      <label class="field"><span>需求描述<em>*</em></span>
        <textarea id="pf-desc" placeholder="交付物、风格参考、尺寸要求等"></textarea></label>
      <div class="field">
        <span>设计图纸 / 参考文件</span>
        <input type="file" id="pf-file" onchange="Client.pickFile(this)">
        <div class="filepill" id="pf-filepill" style="display:none"><span></span></div>
      </div>
      <button class="btn primary block mt8" onclick="Client.publish()">提交需求</button>
      <p class="muted xs" style="text-align:center;margin:11px 0 0">提交后进入平台派单队列，设计师抢单或平台人工指派</p>
    </div>
  </div>`;
}

function clientOrders() {
  const filters = ['全部', '待支付', '待派单', '派单中', '进行中', '待验收', '已完成'];
  const list = DB.clientOrders.filter(o => UI.client.filter === '全部' || o.status === UI.client.filter);
  return `${mHeader('我的订单', '订单列表 · 状态跟踪 · 进度查看', null, '客户端 H5')}
  <div class="m-body">
    <div class="chips">${filters.map(f => `<button class="chip ${UI.client.filter === f ? 'on' : ''}" onclick="Client.filter('${f}')">${f}</button>`).join('')}</div>
    ${list.length ? list.map(orderItem).join('') : `<div class="empty">${ICONS.empty}该状态下暂无订单</div>`}
  </div>`;
}

function clientOrderDetail() {
  const o = DB.clientOrders.find(x => x.id === UI.client.orderId);
  if (!o) return `${mHeader('订单详情', '', "Client.tab('orders')")}<div class="m-body"><div class="empty">订单不存在</div></div>`;

  let action = '';
  if (o.status === '待支付') {
    action = `<button class="btn primary block" onclick="Client.go('bills')">去支付预付款</button>`;
  } else if (o.status === '待派单' || o.status === '派单中') {
    action = `<button class="btn block" disabled>${o.status === '派单中' ? '等待设计师接单' : '等待平台派单'}</button>`;
  } else if (o.status === '进行中') {
    action = `<button class="btn block" onclick="toast('设计师进度：里程碑 ${o.milestones.filter(m => m.done).length}/${o.milestones.length}')">查看进度</button>`;
  } else if (o.status === '待验收') {
    action = `<button class="btn primary block" onclick="Client.accept()">确认验收</button>`;
  } else if (o.status === '已完成') {
    action = `<button class="btn block" onclick="Client.go('bills')">查看账单</button>`;
  }

  return `${mHeader('订单详情', o.id, "Client.tab('orders')", '客户端 H5')}
  <div class="m-body">
    <div class="card">
      <div class="row between">
        <div class="item-title" style="font-size:13.5px">${esc(o.title)}</div>
        ${badge(o.status)}
      </div>
      <div class="mt12">${flowMini(STATUS_STEP[o.status] || 0)}</div>
    </div>

    <div class="sec-hd"><h3><em>◆</em>订单信息</h3></div>
    <div class="card">
      ${[
        ['设计类型', o.type], ['预算金额', money(o.budget)],
        ['负责设计师', o.designer], ['创建时间', o.createdAt]
      ].map(([k, v]) => `<div class="row between" style="font-size:11.5px;padding:5px 0">
        <span class="muted">${k}</span><span>${esc(v)}</span></div>`).join('')}
      <div class="divider" style="height:1px;background:var(--line-soft);margin:10px 0"></div>
      <div class="xs muted" style="margin-bottom:3px">需求描述</div>
      <div class="xs" style="line-height:1.75;color:var(--t2)">${esc(o.desc)}</div>
      ${o.files.length ? `<div style="margin-top:9px">${o.files.map(f => `<span class="filepill"><span>${esc(f)}</span></span>`).join(' ')}</div>` : ''}
    </div>

    <div class="sec-hd"><h3><em>◆</em>里程碑进度</h3><span class="xs muted">交付验收 · 约定修改轮次</span></div>
    <div class="card">
      <div class="tl">
        ${o.milestones.map((m, i) => `<div class="tl-item ${m.done ? 'done' : ''} ${!m.done && (i === 0 || o.milestones[i - 1].done) ? 'cur' : ''}">
          <div class="tl-dot"></div>
          <div><div class="tl-title">${esc(m.name)}</div><div class="tl-desc">${esc(m.desc)}</div></div>
        </div>`).join('')}
      </div>
    </div>

    <div class="mt16">${action}</div>
  </div>`;
}

function clientBills() {
  const pending = DB.bills.filter(b => b.status === '待支付');
  const all = DB.bills;
  return `${mHeader('支付与账单', '在线支付 · 账单明细 · 开票', "Client.tab('home')", '客户端 H5')}
  <div class="m-body">
    <div class="sec-hd" style="margin-top:2px"><h3><em>◆</em>待支付</h3><span class="xs muted">${pending.length} 笔</span></div>
    ${pending.length ? pending.map(b => {
      const o = DB.clientOrders.find(x => x.id === b.orderId);
      return `<div class="item plain">
        <div class="item-top">
          <div><div class="item-title">${o ? esc(o.title) : b.orderId}</div>
            <div class="item-sub">${b.type} · 账单 ${b.id}</div></div>
          <span class="money">${money(b.amount)}</span>
        </div>
        <div class="row between mt8">
          <span class="xs muted">订单 ${b.orderId}</span>
          <button class="btn primary sm" onclick="Client.payModal('${b.id}')">去支付</button>
        </div>
      </div>`;
    }).join('') : `<div class="empty">${ICONS.empty}暂无待支付账单</div>`}

    <div class="sec-hd"><h3><em>◆</em>账单明细</h3>
      <button class="link" onclick="toast('开票申请已提交，电子发票将发送至预留邮箱')">申请开票</button></div>
    <div class="card" style="padding:4px 13px">
      ${all.map(b => {
        const o = DB.clientOrders.find(x => x.id === b.orderId);
        return `<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--line-soft)">
          <div>
            <div class="xs" style="color:var(--t1)">${o ? esc(o.title) : b.orderId}</div>
            <div class="xs muted" style="margin-top:3px">${b.type} · ${b.method} · ${b.time}</div>
          </div>
          <div style="text-align:right">
            <div class="money" style="font-size:11.5px">${money(b.amount)}</div>
            <div style="margin-top:3px">${badge(b.status)}</div>
          </div>
        </div>`;
      }).join('')}
    </div>
    <p class="muted xs" style="text-align:center;margin-top:14px">支持微信支付 / 支付宝 / 对公转账</p>
  </div>`;
}

function clientMessages() {
  const unread = DB.notifications.filter(n => !n.read).length;
  return `${mHeader('消息通知', '派单 · 交付 · 验收节点推送', null, '客户端 H5')}
  <div class="m-body">
    <div class="row between" style="margin:2px 0 10px">
      <span class="xs muted">共 ${DB.notifications.length} 条，未读 ${unread} 条</span>
      <button class="link" onclick="DB.notifications.forEach(n=>n.read=true);renderClient();toast('已全部标记为已读')">全部已读</button>
    </div>
    ${DB.notifications.map((n, i) => `<div class="item" onclick="Client.read(${i})">
      <div class="item-top">
        <div class="row" style="gap:7px;align-items:flex-start">
          ${!n.read ? `<span style="width:6px;height:6px;border-radius:50%;background:#4fd1ff;margin-top:5px;flex:none"></span>` : ''}
          <div>
            <div class="item-title" style="font-size:12px;font-weight:500">${esc(n.title)}</div>
            <div class="item-sub">${n.type}节点 · ${n.time}</div>
          </div>
        </div>
        <span class="badge b-cyan">${n.type}</span>
      </div>
    </div>`).join('')}
  </div>`;
}

function clientMe() {
  const logged = UI.client.loggedIn;
  return `${mHeader('我的', '账号与常用入口', null, '客户端 H5')}
  <div class="m-body">
    <div class="profile">
      <div class="row">
        <div class="avatar lg">${logged ? '青' : '?'}</div>
        <div class="grow">
          <div class="profile-name">${logged ? '青禾服饰' : '未登录'}</div>
          <div class="profile-sub">${logged ? '企业客户 · 已绑定微信' : '微信授权登录后可下单与追踪进度'}</div>
        </div>
        ${logged ? `<button class="btn sm ghost" onclick="Client.logout()">退出</button>` : ''}
      </div>
      ${logged ? '' : `<button class="btn primary block mt12" onclick="Client.login()">微信授权登录</button>`}
    </div>

    <div class="sec-hd"><h3><em>◆</em>我的服务</h3></div>
    <div class="menu-list">
      <div class="menu-row" onclick="Client.tab('orders')">${ICONS.list}我的订单<span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.go('bills')">${ICONS.wallet}支付与账单<span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.tab('messages')">${ICONS.bell}消息通知<span class="arrow">›</span></div>
      <div class="menu-row" onclick="Client.go('publish')">${ICONS.plus}发布需求<span class="arrow">›</span></div>
    </div>

    <div class="sec-hd"><h3><em>◆</em>关于</h3></div>
    <div class="menu-list">
      <div class="menu-row">${ICONS.shield}用户协议与隐私<span class="arrow">›</span></div>
      <div class="menu-row">${ICONS.doc}版本信息<span class="arrow" style="font-size:10px">v1.0.0</span></div>
    </div>
    <p class="muted xs" style="text-align:center;margin-top:18px">设计师工作台 · 一期建设 · v1.0.0</p>
  </div>`;
}

function renderClient() {
  const st = UI.client;
  const views = { home: clientHome, publish: clientPublish, orders: clientOrders, orderDetail: clientOrderDetail, bills: clientBills, messages: clientMessages, me: clientMe };
  const inner = (views[st.view] || clientHome)();
  const tabbar = ['home', 'orders', 'messages', 'me'].includes(st.view) ? clientTabbar() : '';
  $('#page-client').innerHTML = `<div class="device-wrap"><div>
    ${phoneShell(inner, tabbar)}
    <div class="device-hint">客户端 H5 · 点击页面元素体验功能</div>
  </div></div>`;
}
