/* ============================================================
   后厨 KDS 大屏
   ============================================================ */

const Kds = {
  setCat(c) { UI.kds.cat = c; renderKds(); },
  start(orderId, round) {
    const o = orderById(orderId);
    if (!o) return;
    o.items.forEach(i => { if (i.kitchen && i.round === round && i.status === '待接单') i.status = '制作中'; });
    renderKds();
  },
  finish(orderId, round) {
    const o = orderById(orderId);
    if (!o) return;
    o.items.forEach(i => { if (i.kitchen && i.round === round && ['待接单', '制作中'].includes(i.status)) i.status = '已出餐'; });
    renderKds();
  }
};

function ticketHtml(t) {
  const urged = t.urged;
  return `<div class="tk ${urged ? 'urged' : ''}">
    <div class="tk-hd">
      <div class="tk-table"><b>${t.tableId}</b><span>${t.guests} 人 · 第 ${t.round} 轮</span></div>
      <div class="tk-tags">
        ${t.round > 1 ? '<span class="tk-tag add">加菜</span>' : ''}
        ${urged ? `<span class="tk-tag urge">催菜 ×${t.urgeCount}</span>` : ''}
        ${t.status === '已出餐' ? '<span class="tk-tag done">已出餐</span>' : ''}
      </div>
    </div>
    <div class="tk-meta"><span>${t.orderId}</span><span>下单 ${t.createdAt.slice(11)}</span></div>
    <div class="tk-items">
      ${t.items.map(i => `<div class="tk-item"><span class="q">×${i.qty}</span><span class="n">${esc(i.name)}</span>${i.spec ? `<span class="sp">${esc(i.spec)}</span>` : ''}</div>`).join('')}
    </div>
    <div class="tk-ft">
      ${t.status === '待接单' ? `<button class="tk-btn start" onclick="Kds.start('${t.orderId}',${t.round})">接单制作</button>`
        : t.status === '制作中' ? `<button class="tk-btn done" onclick="Kds.finish('${t.orderId}',${t.round})">出餐完成</button>`
        : `<div style="text-align:center;font-size:11px;color:#7f8c94">已出餐 · 等待传菜</div>`}
    </div>
  </div>`;
}

function renderKds() {
  const all = kitchenTickets();
  const wait = all.filter(t => t.status === '待接单');
  const cook = all.filter(t => t.status === '制作中');
  const done = all.filter(t => t.status === '已出餐' && t.isToday);

  const sortActive = arr => arr.slice().sort((a, b) => {
    if (a.urged !== b.urged) return a.urged ? -1 : 1;
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1;
    return a.round - b.round;
  });
  const sortDone = arr => arr.slice().sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1)).slice(0, 8);

  const cat = UI.kds.cat;
  const match = t => cat === '全部' || t.categories.includes(cat);
  const cats = ['全部', ...DB.categories];

  const lane = (cls, title, list, emptyText) => `<div class="lane ${cls}">
    <div class="lane-hd"><h3>${title}</h3><span class="cnt">${list.length} 单</span></div>
    <div class="lane-body">${list.length ? list.map(ticketHtml).join('') : `<div class="lane-empty">${emptyText}</div>`}</div>
  </div>`;

  $('#page-kds').innerHTML = `<div class="device-wrap kds-wrap"><div>
    <div class="kds-screen">
      <div class="kds-hd">
        <div class="kds-brand">
          <span class="kds-logo">${ICONS.fire}</span>
          <div><b>灶上鲜 · 后厨 KDS</b><small>${esc(DB.store.name)} · 午市 ${APP_TODAY}</small></div>
        </div>
        <div class="kds-stats">
          <div class="kds-stat wait"><span>待接单</span><b>${wait.length}</b></div>
          <div class="kds-stat cook"><span>制作中</span><b>${cook.length}</b></div>
          <div class="kds-stat done"><span>今日已出餐</span><b>${done.length}</b></div>
        </div>
      </div>
      <div class="kds-filters">
        <span class="fl">分类筛选</span>
        ${cats.map(c => `<button class="kds-chip ${cat === c ? 'on' : ''}" onclick="Kds.setCat('${c}')">${c}</button>`).join('')}
        <span style="margin-left:auto;font-size:10px;color:#7f8b93">催菜工单自动置顶并高亮 · 饮品下单即出餐不走后厨</span>
      </div>
      <div class="kds-lanes">
        ${lane('wait', '待接单', sortActive(wait.filter(match)), '暂无新订单<br>顾客下单后会立即出现在这里')}
        ${lane('cook', '制作中', sortActive(cook.filter(match)), '暂无制作中的工单')}
        ${lane('done', '已出餐', sortDone(done.filter(match)), '今日还没有出餐记录')}
      </div>
      <p class="kds-note">操作说明：新单点击「接单制作」进入制作中，完成后点击「出餐完成」，顾客端状态同步为「已上菜」；已退菜工单自动消失。</p>
    </div>
    <div class="device-hint">后厨 KDS 大屏 · 点击工单按钮体验接单与出餐</div>
  </div></div>`;
}
