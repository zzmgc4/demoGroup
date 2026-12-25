/* ============================================================
   管理端 PC
   ============================================================ */

const Admin = {
  menu(m) { UI.admin.menu = m; renderAdmin(); },
  setOrderFilter(f) { UI.admin.orderFilter = f; renderAdmin(); },
  gotoOrders(status) { UI.admin.orderFilter = status || '全部'; UI.admin.menu = 'orders'; renderAdmin(); },

  /* ---------- 订单调度 ---------- */
  assignModal(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o || !['待派单', '待接单'].includes(o.status)) return;
    const curW = o.workerId ? workerById(o.workerId) : null;
    const list = DB.workers.filter(w => w.cert === '已认证' && w.online && (w.id === o.workerId || workerLoad(w.id) < w.maxLoad));
    if (!list.length) {
      openModal('暂无可指派师傅', `
        <p style="margin:0 0 8px">当前没有处于「接单中」且负荷未满的师傅。</p>
        <p class="muted xs" style="margin:0">可以等待师傅在抢单大厅接单，或到「师傅管理」恢复师傅接单状态后再指派。</p>`,
        `<button class="btn primary" onclick="closeModal()">知道了</button>`);
      return;
    }
    const s = serviceById(o.serviceId), u = userById(o.userId);
    openModal(curW ? '改派师傅' : '人工指派师傅', `
      <p class="muted" style="margin:0 0 12px">${o.id} · ${esc(s.name)} × ${o.qty} · ${esc(u.name)} · 预约 ${o.appointment}</p>
      <label class="field"><span>选择师傅</span>
        <select id="asgWorker">${list.map(w => `<option value="${w.id}" ${o.workerId === w.id ? 'selected' : ''}>${w.name} · ${w.title} · ${w.level} · 负荷 ${workerLoad(w.id)}/${w.maxLoad} · 评分 ${w.rating}</option>`).join('')}</select>
      </label>
      <label class="field" style="margin-bottom:0"><span>指派备注</span>
        <input id="asgNote" placeholder="选填：请提前联系用户确认上门时间"></label>
      <p class="muted xs" style="margin:10px 0 0">${curW ? `当前师傅 ${curW.name}，改派后原师傅任务将取消。` : '指派后订单状态变为「待接单」，师傅确认接单后进入待上门。'}</p>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doAssign('${id}')">${curW ? '确认改派' : '确认指派'}</button>`);
  },
  doAssign(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    const wid = $('#asgWorker').value;
    const w = workerById(wid);
    if (!w) return;
    const prev = o.workerId;
    o.workerId = w.id; o.dispatchMode = '指派'; o.status = '待接单';
    o.assignedAt = nowDateTime(); o.acceptedAt = null; o.signedAt = null; o.finishedAt = null;
    const note = ($('#asgNote') && $('#asgNote').value || '').trim();
    notifyUser(o, '派单', `订单 ${o.id} 已${prev && prev !== w.id ? '改派' : '指派'}${w.name}，等待师傅接单`);
    closeModal();
    renderAdmin(true);
    toast(`${prev && prev !== w.id ? '已改派给' : '已指派给'} ${w.name}，等待接单`);
  },

  viewOrder(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    const s = serviceById(o.serviceId), u = userById(o.userId);
    const w = o.workerId ? workerById(o.workerId) : null;
    let footer = `<button class="btn" onclick="closeModal()">关闭</button>`;
    if (['待派单', '待接单'].includes(o.status)) footer += `<button class="btn primary" onclick="closeModal();Admin.assignModal('${id}')">${o.workerId ? '改派师傅' : '指派师傅'}</button>`;
    openModal('订单详情', `
      <div class="row between" style="margin-bottom:12px">
        <div><b style="font-size:14px">${o.id}</b><span class="muted xs" style="margin-left:8px">${o.createdAt}</span></div>
        ${badge(o.status)}
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>用户</span><b>${esc(u.name)}</b></div>
        <div class="detail-kv"><span>联系电话</span><b>${esc(u.phone)}</b></div>
        <div class="detail-kv"><span>服务地址</span><b style="max-width:230px">${esc(u.address)}</b></div>
        <div class="detail-kv"><span>预约时间</span><b>${o.appointment}</b></div>
        <div class="detail-kv"><span>服务师傅</span><b>${w ? w.name + '（' + w.level + '）' : '待派单'}</b></div>
        <div class="detail-kv"><span>派单方式</span><b>${o.dispatchMode || '—'}</b></div>
      </div>
      <div class="detail-kv" style="border-bottom:0"><span>需求描述</span><b style="max-width:400px">${o.desc ? esc(o.desc) : '—'}</b></div>
      <div class="detail-sec-title">费用明细</div>
      <div class="fee-box">
        <div class="addon-line"><span>${esc(s.name)} ${fmtY(s.price)} × ${o.qty}${s.unit}</span><b>${fmtY(orderBase(o))}</b></div>
        ${(o.addons || []).map(a => `<div class="addon-line"><span>现场加项 · ${esc(a.name)}${a.note ? `（${esc(a.note)}）` : ''}</span><b>+ ${fmtY(a.amount)}</b></div>`).join('')}
        <div class="fee-total"><span>${o.paid ? '实付金额' : '订单合计'}</span><b>${fmtY(o.paid || orderTotal(o))}</b></div>
      </div>
      ${o.finishNote ? `<div class="detail-sec-title">完工说明</div><div class="xs" style="line-height:1.7;color:var(--text-2)">${esc(o.finishNote)}</div>` : ''}
      ${o.rating ? `<div class="detail-sec-title">用户评价</div><div class="row" style="gap:8px">${starsHtml(o.rating)}<span class="xs muted">${esc(o.review || '用户未填写文字评价')}</span></div>` : ''}
      <div class="detail-sec-title">订单时间线</div>
      <div class="tl">${timelineOf(o).map(it => `<div class="tl-item ${it.done ? 'done' : ''}"><div class="tl-dot"></div><div><div class="tl-title">${it.title}</div><div class="tl-desc">${esc(it.desc)}</div></div></div>`).join('')}</div>`,
      footer, true);
  },

  /* ---------- 师傅管理 ---------- */
  workerModal(id) {
    const w = workerById(id);
    if (!w) return;
    const recent = DB.orders.filter(o => o.workerId === w.id).slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 5);
    openModal('师傅详情', `
      <div class="row between" style="margin-bottom:12px">
        <div class="av-cell"><span class="av orange" style="width:38px;height:38px;border-radius:11px;font-size:14px">${esc(w.name.slice(0, 1))}</span><div><b style="font-size:14px">${w.name}</b><small>${w.title} · ${w.joined} 入驻</small></div></div>
        <div>${badge(w.level)}　${badge(w.cert)}</div>
      </div>
      <div class="detail-grid">
        <div class="detail-kv"><span>服务评分</span><b>${w.rating || '—'}</b></div>
        <div class="detail-kv"><span>完成订单</span><b>${w.orders} 单</b></div>
        <div class="detail-kv"><span>准时率</span><b>${w.onTime}</b></div>
        <div class="detail-kv"><span>当前负荷</span><b>${workerLoad(w.id)} / ${w.maxLoad}</b></div>
        <div class="detail-kv"><span>接单状态</span><b>${w.online ? '接单中' : '休息中'}</b></div>
        <div class="detail-kv"><span>服务区域</span><b>${esc(w.area)}</b></div>
      </div>
      <div class="detail-kv" style="border-bottom:0"><span>技能</span><b>${w.skills.join(' / ')}</b></div>
      <div class="detail-kv" style="border-bottom:0;align-items:flex-start"><span>简介</span><b style="max-width:380px">${esc(w.intro)}</b></div>
      <div class="detail-sec-title">最近订单</div>
      <ul class="mini-items">
        ${recent.length ? recent.map(o => { const s = serviceById(o.serviceId); return `<li><div class="mi-n"><b>${esc(s.name)} · ${userById(o.userId).name}</b><span>${o.createdAt} · ${o.id}</span></div><span class="mi-a" style="width:auto">${fmtY(orderTotal(o))}</span><span class="mi-q">${o.status}</span></li>`; }).join('') : '<li class="muted xs">暂无订单</li>'}
      </ul>`,
      `<button class="btn" onclick="closeModal()">关闭</button>${w.cert === '已认证' ? `<button class="btn primary" onclick="closeModal();Admin.toggleWorker('${w.id}')">${w.online ? '暂停接单' : '恢复接单'}</button>` : ''}`, true);
  },
  toggleWorker(id) {
    const w = workerById(id);
    if (!w) return;
    if (w.cert !== '已认证') { toast('资质审核中，暂不能接单'); return; }
    w.online = !w.online;
    renderAdmin(true);
    toast(`${w.name} 已${w.online ? '恢复接单' : '暂停接单'}`);
  },

  /* ---------- 服务与定价 ---------- */
  setSvcKw(v) { UI.admin.svcKw = v; const box = $('#svcTableBox'); if (box) box.innerHTML = svcTableHtml(); },
  setSvcCat(v) { UI.admin.svcCat = v; const box = $('#svcTableBox'); if (box) box.innerHTML = svcTableHtml(); },
  serviceModal(id) {
    const s = id ? serviceById(id) : null;
    const cats = DB.categories.map(c => `<option ${s && s.category === c ? 'selected' : ''}>${c}</option>`).join('');
    const units = ['次', '台', '小时', '个'].map(u => `<option ${s && s.unit === u ? 'selected' : ''}>${u}</option>`).join('');
    openModal(s ? '编辑服务' : '新增服务', `
      <div class="form-grid">
        <label class="field"><span>服务名称<em>*</em></span><input id="svcName" value="${s ? esc(s.name) : ''}" placeholder="如：空调深度清洗"></label>
        <label class="field"><span>服务分类</span><select id="svcCatSel">${cats}</select></label>
      </div>
      <div class="form-grid">
        <label class="field"><span>价格（元）<em>*</em></span><input id="svcPrice" type="number" min="0" value="${s ? s.price : ''}"></label>
        <label class="field"><span>计价方式</span><select id="svcPriceType"><option ${!s || s.priceType === '起' ? 'selected' : ''}>起</option><option ${s && s.priceType === '固定' ? 'selected' : ''}>固定</option></select></label>
        <label class="field"><span>计价单位</span><select id="svcUnit">${units}</select></label>
        <label class="field"><span>服务时长</span><input id="svcDuration" value="${s ? esc(s.duration) : '约 60 分钟'}"></label>
        <label class="field"><span>质保承诺</span><input id="svcWarranty" value="${s ? esc(s.warranty) : '30 天质保'}"></label>
        <label class="field"><span>上架状态</span><select id="svcStatus"><option ${!s || s.status === '上架' ? 'selected' : ''}>上架</option><option ${s && s.status === '已下架' ? 'selected' : ''}>已下架</option></select></label>
      </div>
      <label class="field"><span>服务简介</span><textarea id="svcDesc" placeholder="一句话说明服务内容与适用场景">${s ? esc(s.desc) : ''}</textarea></label>
      <label class="field" style="margin-bottom:0"><span>服务内容<small>每行一项</small></span><textarea id="svcIncludes" style="min-height:84px">${s ? esc((s.includes || []).join('\n')) : '上门检测与故障判断\n现场处理并说明方案\n完工试机与验收'}</textarea></label>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.saveService('${id || ''}')">保存</button>`, true);
  },
  saveService(id) {
    const name = ($('#svcName').value || '').trim();
    const category = $('#svcCatSel').value;
    const price = Number($('#svcPrice').value);
    const priceType = $('#svcPriceType').value;
    const unit = $('#svcUnit').value;
    const duration = ($('#svcDuration').value || '').trim() || '约 60 分钟';
    const warranty = ($('#svcWarranty').value || '').trim() || '30 天质保';
    const status = $('#svcStatus').value;
    const desc = ($('#svcDesc').value || '').trim() || '专业师傅上门服务，先检查后报价，验收后再付款。';
    const includes = ($('#svcIncludes').value || '').split(/\n/).map(x => x.trim()).filter(Boolean);
    if (!name) { toast('请填写服务名称'); return; }
    if (!(price > 0)) { toast('请填写正确的价格'); return; }
    if (id) {
      const s = serviceById(id);
      if (!s) return;
      Object.assign(s, { name, category, price, priceType, unit, duration, warranty, status, desc, includes });
      toast('服务信息已更新');
    } else {
      const n = DB.services.length + 1;
      DB.services.push({ id: 's' + pad2(n), name, category, price, priceType, unit, duration, warranty, sold: 0, rating: 5.0, status, desc, includes });
      toast('服务已新增，用户端立即可见');
    }
    closeModal();
    renderAdmin(true);
  },
  toggleService(id) {
    const s = serviceById(id);
    if (!s) return;
    s.status = s.status === '上架' ? '已下架' : '上架';
    renderAdmin(true);
    toast(s.status === '上架' ? '服务已上架' : '服务已下架，用户端不再展示');
  },

  /* ---------- 结算 ---------- */
  settleModal(id) {
    const st = DB.settlements.find(x => x.id === id);
    if (!st || st.status !== '待结算') return;
    const w = workerById(st.workerId), o = DB.orders.find(x => x.id === st.orderId);
    openModal('确认结算', `
      <p style="margin:0 0 8px">确认将该笔师傅收入结算至 <b>${w ? w.name : ''}</b> 的可提现余额？</p>
      <div class="detail-kv"><span>结算单号</span><b>${st.id}</b></div>
      <div class="detail-kv"><span>关联订单</span><b>${st.orderId}${o ? ' · ' + esc(serviceById(o.serviceId).name) : ''}</b></div>
      <div class="detail-kv"><span>订单金额</span><b>${fmtY(st.amount)}</b></div>
      <div class="detail-kv"><span>平台佣金（20%）</span><b>${fmtY(st.commission)}</b></div>
      <div class="modal-tot"><span>师傅收入（80%）</span><b>${fmtY(st.income)}</b></div>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="Admin.doSettle('${id}')">确认结算</button>`);
  },
  doSettle(id) {
    const st = DB.settlements.find(x => x.id === id);
    if (!st || st.status !== '待结算') return;
    st.status = '已结算';
    st.settledAt = APP_TODAY;
    closeModal();
    renderAdmin(true);
    toast(`已结算 ${fmtY(st.income)} 至 ${workerById(st.workerId).name}，可提现余额已更新`);
  }
};

/* ============================================================
   渲染
   ============================================================ */
const ADMIN_MENU = [
  ['dashboard', '数据看板', ICONS.chart],
  ['orders', '订单调度', ICONS.list],
  ['workers', '师傅管理', ICONS.users],
  ['services', '服务与定价', ICONS.box],
  ['settlements', '结算管理', ICONS.wallet]
];
const ADMIN_TITLES = {
  dashboard: ['数据看板', '今日订单、成交额、待派单与在线师傅一屏掌握'],
  orders: ['订单调度', '订单筛选、人工指派 / 改派、查看订单全程时间线'],
  workers: ['师傅管理', '资质、等级、负荷、评分与接单状态'],
  services: ['服务与定价', '服务上下架、价格、时长与质保维护'],
  settlements: ['结算管理', '完工订单按 20% 抽佣结算，跟踪师傅收入与提现']
};

function svcTableHtml() {
  const kw = UI.admin.svcKw.trim().toLowerCase();
  const cat = UI.admin.svcCat;
  const list = DB.services.filter(s => (cat === '全部' || s.category === cat) && (!kw || s.name.toLowerCase().includes(kw) || s.category.toLowerCase().includes(kw)));
  if (!list.length) return `<div class="empty">${ICONS.empty}没有符合条件的服务</div>`;
  return `<div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>服务项目</th><th>分类</th><th>价格</th><th>服务时长</th><th>质保</th><th>30天销量</th><th>状态</th><th>操作</th></tr></thead>
    <tbody>${list.map(s => `<tr>
      <td><div class="prod-cell">${art(s)}<div><div class="pn">${esc(s.name)}</div><div class="ps">${esc(s.desc)}</div></div></div></td>
      <td>${s.category}</td>
      <td class="mono" style="color:var(--money);font-weight:700">${fmtY(s.price)}<span class="sub">${s.priceType === '起' ? '起 / ' + s.unit : ' / ' + s.unit}</span></td>
      <td>${s.duration}</td>
      <td>${s.warranty}</td>
      <td class="mono">${s.sold}</td>
      <td>${badge(s.status)}</td>
      <td><span class="op" onclick="Admin.serviceModal('${s.id}')">编辑</span><span class="op" onclick="Admin.toggleService('${s.id}')">${s.status === '上架' ? '下架' : '上架'}</span></td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}

function adminDashboard() {
  const active = DB.orders.filter(o => o.status !== '已取消');
  const todayOrders = active.filter(o => o.createdAt.startsWith(APP_TODAY));
  const monthPaid = DB.orders.filter(o => o.status === '已完成' && o.paidAt && o.paidAt.startsWith('2026-12'));
  const monthSales = monthPaid.reduce((s, o) => s + o.paid, 0);
  const pendingDispatch = DB.orders.filter(o => o.status === '待派单');
  const pendingAccept = DB.orders.filter(o => o.status === '待接单').length;
  const inService = DB.orders.filter(o => o.status === '服务中').length;
  const pendingCheck = DB.orders.filter(o => o.status === '待验收').length;
  const pendingSettle = DB.settlements.filter(s => s.status === '待结算');
  const onlineWorkers = DB.workers.filter(w => w.online && w.cert === '已认证');
  const certified = DB.workers.filter(w => w.cert === '已认证');

  const days = ['12-19', '12-20', '12-21', '12-22', '12-23', '12-24', '12-25'];
  const vals = days.map(d => active.filter(o => o.createdAt.slice(5, 10) === d).reduce((s, o) => s + orderTotal(o), 0));
  const maxV = Math.max(...vals, 1);

  const rank = DB.workers.map(w => {
    const done = DB.orders.filter(o => o.workerId === w.id && o.status === '已完成' && o.paidAt && o.paidAt.startsWith('2026-12'));
    return { w, cnt: done.length, amt: done.reduce((s, o) => s + o.paid, 0) };
  }).sort((a, b) => b.cnt - a.cnt || b.amt - a.amt);
  const rankMax = Math.max(...rank.map(r => r.cnt), 1);

  const recent = DB.orders.slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 5);

  return `
    <div class="kpis">
      <div class="kpi"><div class="k-top"><span>今日订单</span><span class="k-ic">${ICONS.list}</span></div><b>${todayOrders.length}</b><small class="up">今日预约金额 ${fmtY(todayOrders.reduce((s, o) => s + orderTotal(o), 0))}</small></div>
      <div class="kpi"><div class="k-top"><span>本月成交额</span><span class="k-ic">${ICONS.coin}</span></div><b class="amber">${fmtY(monthSales)}</b><small>已完成并支付 ${monthPaid.length} 单</small></div>
      <div class="kpi"><div class="k-top"><span>待派单</span><span class="k-ic">${ICONS.clock}</span></div><b>${pendingDispatch.length}</b><small class="${pendingDispatch.length ? 'warn' : ''}">待接单 ${pendingAccept} · 服务中 ${inService} · 待验收 ${pendingCheck}</small></div>
      <div class="kpi"><div class="k-top"><span>在线师傅</span><span class="k-ic">${ICONS.users}</span></div><b>${onlineWorkers.length}<span style="font-size:13px;color:var(--text-3);font-weight:400"> / ${certified.length}</span></b><small>${onlineWorkers.map(w => w.name).join('、') || '暂无师傅接单'}</small></div>
    </div>

    <div class="grid2">
      <div class="panel">
        <div class="panel-hd"><h3>近 7 日订单金额</h3><span class="muted">单位：元</span></div>
        <div class="bars">
          ${days.map((d, i) => `<div class="bar ${i === days.length - 1 ? 'hot' : ''}" title="${d} ${fmtY(vals[i])}">
            <em>${vals[i] >= 1000 ? (vals[i] / 1000).toFixed(1) + 'k' : vals[i]}</em>
            <i style="height:${Math.max(4, Math.round(vals[i] / maxV * 100))}%"></i><span>${d.slice(3)}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>师傅接单排行</h3><span class="muted">12 月完成单量</span></div>
        ${rank.map((r, i) => `<div class="rank-row">
          <span class="rk">${i + 1}</span><span class="nm">${r.w.name}</span>
          <div class="progress ${i === 0 ? '' : 'navy'}"><i style="width:${Math.round(r.cnt / rankMax * 100)}%"></i></div>
          <span class="val">${r.cnt} 单 · ${fmtY(r.amt)}</span>
        </div>`).join('')}
      </div>
    </div>

    <div class="grid2even mt12">
      <div class="panel">
        <div class="panel-hd"><h3>待派单池</h3><span class="muted">${pendingDispatch.length} 个订单等待指派或抢单</span></div>
        ${pendingDispatch.length ? pendingDispatch.map(o => {
          const s = serviceById(o.serviceId), u = userById(o.userId);
          return `<div class="dispatch-row">
            ${art(s)}
            <div class="dn"><b>${esc(s.name)} × ${o.qty} · ${fmtY(orderTotal(o))}</b><span>${esc(u.name)} · 预约 ${o.appointment}</span></div>
            <button class="btn primary sm" onclick="Admin.assignModal('${o.id}')">指派</button>
          </div>`;
        }).join('') : `<div class="empty">${ICONS.empty}派单池已清空</div>`}
      </div>
      <div class="panel">
        <div class="panel-hd"><h3>待办事项</h3><span class="muted">需要处理的订单与结算</span></div>
        <div class="todo-row" onclick="Admin.gotoOrders('待派单')"><span class="ti">${ICONS.clock}</span><span class="tn">待派单订单</span><span class="tc">${pendingDispatch.length}</span></div>
        <div class="todo-row" onclick="Admin.gotoOrders('待接单')"><span class="ti">${ICONS.users}</span><span class="tn">待师傅接单</span><span class="tc">${pendingAccept}</span></div>
        <div class="todo-row" onclick="Admin.gotoOrders('待验收')"><span class="ti">${ICONS.check}</span><span class="tn">待用户验收</span><span class="tc">${pendingCheck}</span></div>
        <div class="todo-row" onclick="Admin.menu('settlements')"><span class="ti">${ICONS.wallet}</span><span class="tn">待结算师傅收入</span><span class="tc">${pendingSettle.length}</span></div>
      </div>
    </div>

    <div class="panel mt12">
      <div class="panel-hd"><h3>最近订单</h3><button class="link" onclick="Admin.menu('orders')">进入订单调度 →</button></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>订单号</th><th>用户 / 地址</th><th>服务项目</th><th>师傅</th><th>预约时间</th><th>金额</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>${recent.map(o => {
          const s = serviceById(o.serviceId), u = userById(o.userId), w = o.workerId ? workerById(o.workerId) : null;
          return `<tr>
            <td class="mono">${o.id}</td>
            <td>${esc(u.name)}<span class="sub">${esc(u.phone)}</span></td>
            <td>${esc(s.name)}<span class="sub">${s.category} × ${o.qty}</span></td>
            <td>${w ? w.name : '—'}</td>
            <td class="mono">${o.appointment}</td>
            <td class="mono">${fmtY(orderTotal(o))}</td>
            <td>${badge(o.status)}</td>
            <td><span class="op" onclick="Admin.viewOrder('${o.id}')">查看</span></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>`;
}

function adminOrders() {
  const filters = ['全部', '待派单', '待接单', '待上门', '服务中', '待验收', '已完成', '已取消'];
  const list = DB.orders.filter(o => UI.admin.orderFilter === '全部' || o.status === UI.admin.orderFilter)
    .slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  return `<div class="panel">
    <div class="panel-hd"><h3>订单列表</h3><span class="muted">共 ${DB.orders.length} 笔 · 人工指派与师傅抢单并行</span></div>
    <div class="toolbar">
      <div class="chips">${filters.map(f => {
        const n = f === '全部' ? DB.orders.length : DB.orders.filter(o => o.status === f).length;
        return `<button class="chip ${UI.admin.orderFilter === f ? 'on' : ''}" onclick="Admin.setOrderFilter('${f}')">${f} ${n}</button>`;
      }).join('')}</div>
    </div>
    ${list.length ? `<div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>订单号</th><th>用户 / 地址</th><th>服务项目</th><th>预约时间</th><th>师傅</th><th>金额</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${list.map(o => {
        const s = serviceById(o.serviceId), u = userById(o.userId), w = o.workerId ? workerById(o.workerId) : null;
        let ops = `<span class="op" onclick="Admin.viewOrder('${o.id}')">查看</span>`;
        if (['待派单', '待接单'].includes(o.status)) ops += `<span class="op" onclick="Admin.assignModal('${o.id}')">${o.workerId ? '改派' : '指派师傅'}</span>`;
        return `<tr>
          <td class="mono">${o.id}<span class="sub">${o.createdAt}</span></td>
          <td>${esc(u.name)}<span class="sub">${esc(u.phone)}</span></td>
          <td>${esc(s.name)}<span class="sub">${s.category} × ${o.qty}${s.unit}</span></td>
          <td class="mono">${o.appointment}</td>
          <td>${w ? `${w.name}<span class="sub">${o.dispatchMode || ''} · ${workerById(w.id).level}</span>` : '<span class="muted">待派单</span>'}</td>
          <td class="mono">${fmtY(orderTotal(o))}</td>
          <td>${badge(o.status)}</td>
          <td>${ops}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>` : `<div class="empty">${ICONS.empty}该状态下暂无订单</div>`}
  </div>`;
}

function adminWorkers() {
  return `<div class="panel">
    <div class="panel-hd"><h3>师傅档案</h3><span class="muted">共 ${DB.workers.length} 位 · 仅「已认证 + 接单中 + 负荷未满」可被指派</span></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>师傅</th><th>等级</th><th>资质</th><th>当前负荷</th><th>评分</th><th>完成订单</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>${DB.workers.map(w => {
        const load = workerLoad(w.id);
        return `<tr>
          <td><div class="av-cell"><span class="av orange">${esc(w.name.slice(0, 1))}</span><div><b>${w.name}</b><small>${w.title} · ${esc(w.area)}</small></div></div></td>
          <td>${badge(w.level)}</td>
          <td>${badge(w.cert)}</td>
          <td style="min-width:120px"><div class="row" style="gap:7px"><div class="progress navy" style="flex:1"><i style="width:${Math.round(load / w.maxLoad * 100)}%"></i></div><span class="mono">${load}/${w.maxLoad}</span></div></td>
          <td class="mono">${w.rating || '—'}</td>
          <td class="mono">${w.orders} 单</td>
          <td>${w.cert === '审核中' ? badge('审核中') : badge(w.online ? '接单中' : '休息中')}</td>
          <td><span class="op" onclick="Admin.workerModal('${w.id}')">详情</span>${w.cert === '已认证' ? `<span class="op" onclick="Admin.toggleWorker('${w.id}')">${w.online ? '暂停接单' : '恢复接单'}</span>` : `<span class="op dim">审核中</span>`}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>
  </div>
  <p class="muted xs" style="margin:12px 2px 0">提示：师傅可在师傅端 H5「我的」自行切换接单 / 休息状态；暂停接单只影响新指派，不会取消进行中的服务。</p>`;
}

function adminServices() {
  const cats = ['全部', ...DB.categories];
  return `<div class="panel">
    <div class="panel-hd"><h3>服务项目</h3><button class="btn primary sm" onclick="Admin.serviceModal()">+ 新增服务</button></div>
    <div class="toolbar">
      <input id="svcKw" value="${esc(UI.admin.svcKw)}" placeholder="搜索服务名称 / 分类" oninput="Admin.setSvcKw(this.value)">
      <select id="svcCatSel2" onchange="Admin.setSvcCat(this.value)">${cats.map(c => `<option ${UI.admin.svcCat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
      <span class="tip">下架后用户端不再展示该服务</span>
    </div>
    <div id="svcTableBox">${svcTableHtml()}</div>
  </div>`;
}

function adminSettlements() {
  const list = DB.settlements.slice().sort((a, b) => {
    const pa = a.status === '待结算' ? 0 : 1, pb = b.status === '待结算' ? 0 : 1;
    if (pa !== pb) return pa - pb;
    return (b.settledAt || '') > (a.settledAt || '') ? 1 : -1;
  });
  const pending = DB.settlements.filter(s => s.status === '待结算');
  const pendingAmt = pending.reduce((s, x) => s + x.income, 0);
  const settledAmt = DB.settlements.filter(s => s.status === '已结算').reduce((s, x) => s + x.income, 0);
  const commission = DB.settlements.reduce((s, x) => s + x.commission, 0);
  const withdrawn = DB.withdrawals.reduce((s, x) => s + x.amount, 0);
  return `<div class="kpis">
      <div class="kpi"><div class="k-top"><span>待结算金额</span><span class="k-ic">${ICONS.wallet}</span></div><b class="amber">${fmtY(pendingAmt)}</b><small class="${pending.length ? 'warn' : ''}">${pending.length} 笔师傅收入待结算</small></div>
      <div class="kpi"><div class="k-top"><span>已结算金额</span><span class="k-ic">${ICONS.check}</span></div><b>${fmtY(settledAmt)}</b><small>${DB.settlements.filter(s => s.status === '已结算').length} 笔已入账</small></div>
      <div class="kpi"><div class="k-top"><span>平台佣金合计</span><span class="k-ic">${ICONS.coin}</span></div><b>${fmtY(commission)}</b><small>按订单金额 20% 抽佣</small></div>
      <div class="kpi"><div class="k-top"><span>师傅提现总额</span><span class="k-ic">${ICONS.cash}</span></div><b>${fmtY(withdrawn)}</b><small>${DB.withdrawals.length} 笔提现申请</small></div>
    </div>
    <div class="panel">
      <div class="panel-hd"><h3>结算明细</h3><span class="muted">用户验收支付后生成待结算，结算后计入师傅可提现余额</span></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>结算单号</th><th>订单号</th><th>师傅</th><th>服务项目</th><th>订单金额</th><th>平台佣金</th><th>师傅收入</th><th>状态</th><th>结算时间</th><th>操作</th></tr></thead>
        <tbody>${list.map(st => {
          const o = DB.orders.find(x => x.id === st.orderId);
          const w = workerById(st.workerId), s = o ? serviceById(o.serviceId) : null;
          return `<tr>
            <td class="mono">${st.id}</td>
            <td class="mono">${st.orderId}</td>
            <td>${w ? w.name : '—'}</td>
            <td>${s ? esc(s.name) : '—'}</td>
            <td class="mono">${fmtY(st.amount)}</td>
            <td class="mono">${fmtY(st.commission)}</td>
            <td class="mono" style="color:var(--money);font-weight:700">${fmtY(st.income)}</td>
            <td>${badge(st.status)}</td>
            <td class="mono">${st.settledAt || '—'}</td>
            <td><span class="op" onclick="Admin.viewOrder('${st.orderId}')">订单</span>${st.status === '待结算' ? `<span class="op" onclick="Admin.settleModal('${st.id}')">结算</span>` : ''}</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>
    </div>`;
}

function adminShell() {
  const [title, sub] = ADMIN_TITLES[UI.admin.menu];
  const pendingDispatch = DB.orders.filter(o => o.status === '待派单').length;
  const pendingSettle = DB.settlements.filter(s => s.status === '待结算').length;
  const pendingCert = DB.workers.filter(w => w.cert === '审核中').length;
  const badgeMap = { orders: pendingDispatch, workers: pendingCert, settlements: pendingSettle };
  const contentMap = { dashboard: adminDashboard, orders: adminOrders, workers: adminWorkers, services: adminServices, settlements: adminSettlements };
  const content = (contentMap[UI.admin.menu] || adminDashboard)();
  return `<div class="pc">
    <div class="pc-top">
      <span class="dots"><i></i><i></i><i></i></span>
      <span class="url">dispatch.baibang.local</span>
      <span class="tag">管理端</span>
    </div>
    <div class="pc-body">
      <aside class="pc-side">
        <div class="pc-brand">
          <span class="logo">百</span>
          <div><b>百帮到家</b><small>上门服务派单平台</small></div>
        </div>
        <div class="pc-menu">
          ${ADMIN_MENU.map(([k, label, icon]) => `<div class="s-item ${UI.admin.menu === k ? 'on' : ''}" onclick="Admin.menu('${k}')">${icon}<span>${label}</span>${badgeMap[k] ? `<em class="s-badge">${badgeMap[k]}</em>` : ''}</div>`).join('')}
        </div>
        <div class="pc-foot">百帮到家 · 一期建设<br>管理端 PC · v1.0.0</div>
      </aside>
      <div class="pc-main">
        <div class="pc-head">
          <div><h2>${title}</h2><p>${sub}</p></div>
          <div class="pc-user"><span>调度中心</span><div class="pc-avatar">调</div></div>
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
  <div class="device-hint">管理端 PC · 点击左侧菜单与操作按钮体验完整流程</div>`;
  if (keep) { const nm = wrap.querySelector('.pc-main'); if (nm) nm.scrollTop = oldScroll; }
}
