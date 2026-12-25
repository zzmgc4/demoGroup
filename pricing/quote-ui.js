/* 项目估价 · 对外报价（含改价）—— pricing/index.html 的交互脚本，依赖 quotes.js 注入的 window.QUOTE_DATA */
(function () {
  const DATA = window.QUOTE_DATA;
  const PROJECTS = DATA ? DATA.projects : [];
  const RULES = DATA ? DATA.rules : {};
  const ROUND = Number(RULES.rounding) || 100;
  const DEFAULTS = {
    unitPrice: Number(RULES.unitPrice) || 1000,
    discount: Number(RULES.packageDiscount) || 0.9
  };
  const EDITS_KEY = 'pricing-quote-edits-v1';

  const moduleById = {};
  const projectById = {};
  PROJECTS.forEach(p => {
    projectById[p.project.id] = p;
    p.modules.forEach(m => { moduleById[m.id] = m; });
  });

  const state = new Set();
  PROJECTS.forEach(p => p.modules.forEach(m => state.add(m.id)));

  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '¥' + Math.round(Number(n) || 0).toLocaleString('zh-CN');
  const trimDays = n => String(Math.round(n * 100) / 100);
  const round2 = n => Math.round(n * 100) / 100;
  const zhe = d => String(Math.round(d * 100) / 10) + ' 折';

  let current = 'all';
  let editMode = false;
  let toastTimer;

  /* ---------- 改价数据（localStorage 持久化） ---------- */
  function freshEdits() {
    return { unitPrice: null, discount: null, modules: {}, packages: {} };
  }
  function loadEdits() {
    const e = freshEdits();
    try {
      const raw = localStorage.getItem(EDITS_KEY);
      if (!raw) return e;
      const d = JSON.parse(raw) || {};
      if (typeof d.unitPrice === 'number' && isFinite(d.unitPrice) && d.unitPrice >= 0) e.unitPrice = Math.round(d.unitPrice * 100) / 100;
      if (typeof d.discount === 'number' && isFinite(d.discount) && d.discount > 0 && d.discount <= 1) e.discount = d.discount;
      if (d.modules && typeof d.modules === 'object') {
        Object.keys(d.modules).forEach(k => {
          const v = Number(d.modules[k]);
          if (moduleById[k] && isFinite(v) && v >= 0) e.modules[k] = Math.round(v);
        });
      }
      if (d.packages && typeof d.packages === 'object') {
        Object.keys(d.packages).forEach(k => {
          const v = Number(d.packages[k]);
          if (projectById[k] && isFinite(v) && v >= 0) e.packages[k] = Math.round(v);
        });
      }
    } catch (err) { /* 本地存储不可用时按默认价运行 */ }
    return e;
  }
  let edits = loadEdits();

  function saveEdits() {
    try {
      const any = edits.unitPrice != null || edits.discount != null ||
        Object.keys(edits.modules).length || Object.keys(edits.packages).length;
      if (any) localStorage.setItem(EDITS_KEY, JSON.stringify(edits));
      else localStorage.removeItem(EDITS_KEY);
    } catch (err) { /* 忽略存储异常 */ }
  }
  function effectiveUnit() { return edits.unitPrice != null ? edits.unitPrice : DEFAULTS.unitPrice; }
  function effectiveDiscount() { return edits.discount != null ? edits.discount : DEFAULTS.discount; }
  function autoModulePrice(m) { return Math.round(m.effortDays * effectiveUnit() / ROUND) * ROUND; }
  function modulePrice(m) { return edits.modules[m.id] != null ? edits.modules[m.id] : autoModulePrice(m); }
  function moduleOverridden(m) { return edits.modules[m.id] != null; }
  function projectGross(p) { return p.modules.reduce((s, m) => s + modulePrice(m), 0); }
  function autoPackagePrice(p) { return Math.round(projectGross(p) * effectiveDiscount() / ROUND) * ROUND; }
  function packagePrice(p) { return edits.packages[p.project.id] != null ? edits.packages[p.project.id] : autoPackagePrice(p); }
  function packageOverridden(p) { return edits.packages[p.project.id] != null; }
  function projectTotals(p) {
    return { mods: p.modules.length, days: p.quote.effortDays, gross: projectGross(p), pkg: packagePrice(p) };
  }
  function hasAnyEdit() {
    return edits.unitPrice != null || edits.discount != null ||
      Object.keys(edits.modules).length > 0 || Object.keys(edits.packages).length > 0;
  }

  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 1900);
  }

  function projectStats(p) {
    const sel = p.modules.filter(m => state.has(m.id));
    const days = round2(sel.reduce((s, m) => s + m.effortDays, 0));
    const gross = sel.reduce((s, m) => s + modulePrice(m), 0);
    const full = sel.length > 0 && sel.length === p.modules.length;
    const net = full ? packagePrice(p) : gross;
    return { sel, days, gross, net, full, discount: gross - net };
  }

  /* ---------- 顶部规则与改价面板 ---------- */
  function updateRuleText() {
    const ru = $('#ruleUnit'); if (ru) ru.textContent = money(effectiveUnit()) + ' / ' + (RULES.unit || '人天');
    const rd = $('#ruleDisc'); if (rd) rd.textContent = zhe(effectiveDiscount());
  }
  function syncEditbar() {
    const ui = $('#unitInput'), di = $('#discountInput');
    if (ui) ui.value = trimDays(effectiveUnit());
    if (di) di.value = trimDays(effectiveDiscount() * 100);
    const dh = $('#discountHint'); if (dh) dh.textContent = '= ' + zhe(effectiveDiscount());
    const eh = $('#editHint');
    if (eh) {
      const nMod = Object.keys(edits.modules).length;
      const nPkg = Object.keys(edits.packages).length;
      if (hasAnyEdit()) {
        const parts = [];
        if (edits.unitPrice != null) parts.push(`单价 <b>${money(effectiveUnit())}</b>`);
        if (edits.discount != null) parts.push(`整包 <b>${zhe(effectiveDiscount())}</b>`);
        if (nMod) parts.push(`${nMod} 个模块价`);
        if (nPkg) parts.push(`${nPkg} 个项目整包价`);
        eh.innerHTML = `已调整：${parts.join(' · ')}；实时生效并自动保存在本机浏览器`;
      } else {
        eh.innerHTML = '可改参考单价、整包折扣，或在项目/模块上直接改价；调整实时生效并自动保存在本机浏览器';
      }
    }
    const eb = $('#editBtn');
    if (eb) {
      eb.classList.toggle('on', editMode);
      eb.textContent = editMode ? '完成改价' : (hasAnyEdit() ? '改价 · 已调整' : '改价');
      eb.title = editMode ? '退出改价模式（保留已改价格）' : '开启改价模式：调整单价、折扣、模块价、整包价';
    }
  }

  /* ---------- 项目选择下拉 ---------- */
  function initSelect() {
    const sel = $('#projSelect');
    sel.innerHTML = `<option value="all">全部项目（${PROJECTS.length} 个项目汇总分析）</option>` +
      PROJECTS.map(p => `<option value="${esc(p.project.id)}">${esc(p.project.no)} ${esc(p.project.name)} · ${esc(p.project.subtitle)}</option>`).join('');
    sel.value = current;
  }
  function updateHint() {
    const el = $('#pkHint');
    const z = zhe(effectiveDiscount());
    if (current === 'all') {
      const tot = PROJECTS.reduce((a, p) => {
        const t = projectTotals(p);
        return { mods: a.mods + t.mods, days: a.days + t.days, gross: a.gross + t.gross, pkg: a.pkg + t.pkg };
      }, { mods: 0, days: 0, gross: 0, pkg: 0 });
      el.innerHTML = `按项目查看汇总；选择下方任意项目可查看<strong>端分布、级别构成与模块明细</strong>。全部项目：<b>${tot.mods}</b> 模块 · <b>${trimDays(tot.days)}</b> 人天 · 模块合计 <b>${money(tot.gross)}</b> · 整包参考价 <b>${money(tot.pkg)}</b>${editMode ? ' · <b>改价中</b>' : ''}`;
    } else {
      const p = projectById[current];
      if (!p) return;
      const t = projectTotals(p);
      el.innerHTML = `当前项目：<b>${esc(p.project.name)}</b> · ${t.mods} 个模块 · ${trimDays(t.days)} 人天 · 模块合计 ${money(t.gross)} · 整包 ${z} <b>${money(t.pkg)}</b>${editMode ? ' · <b>改价中</b>' : ''}`;
    }
    const selAll = $('#selAll'), clearAll = $('#clearAll');
    if (selAll) selAll.textContent = current === 'all' ? '全选全部' : '全选本项目';
    if (clearAll) clearAll.textContent = current === 'all' ? '清空全部' : '清空本项目';
  }

  /* ---------- 渲染左侧：全部项目汇总 ---------- */
  function renderAll() {
    const z = zhe(effectiveDiscount());
    $('#left').innerHTML = `
      <div class="sec-title">项目汇总（按项目分析）<small>勾选项目可计入/不计入报价，点击卡片查看该项目模块分析${editMode ? '；可在卡片上直接改整包价' : ''}</small></div>
      ${PROJECTS.map((p, idx) => {
        const q = p.quote, t = projectTotals(p), ov = packageOverridden(p);
        const pkgCell = editMode
          ? `<span class="pk-edit no-open"><input class="price-input" type="number" min="0" step="100" data-pprice="${esc(p.project.id)}" value="${t.pkg}" title="修改本项目整包价">${ov ? `<button class="reset-mini" data-preset="${esc(p.project.id)}">恢复</button>` : ''}</span>`
          : `<b class="pk">${money(t.pkg)}</b>`;
        return `<div class="proj-sum p${idx}" data-open="${esc(p.project.id)}">
          <label class="chk no-open" title="选择 / 取消整个项目"><input type="checkbox" data-pid="${esc(p.project.id)}"></label>
          <div class="no">${esc(p.project.no)}</div>
          <div class="ps-main">
            <h3>${esc(p.project.name)}<span>${esc(p.project.subtitle)}</span><small>${esc(p.project.englishName)}</small></h3>
            <p>${esc(p.project.summary)}</p>
            <div class="ends">${p.project.ends.map(e => `<span>${esc(e)}</span>`).join('')}${ov ? '<span>整包价已调整</span>' : ''}</div>
            <div class="ps-stats">
              <div><span>模块数</span><b>${q.moduleCount} 个</b></div>
              <div><span>评估人天</span><b>${trimDays(q.effortDays)}</b></div>
              <div><span>模块合计</span><b>${money(t.gross)}</b></div>
              <div><span>${editMode ? '整包价' : '整包参考价'}（${z}）</span>${pkgCell}</div>
            </div>
          </div>
          <div class="ps-side">
            <span class="cur">当前计入报价</span>
            <div class="amt" data-cnet="${esc(p.project.id)}"></div>
            <span class="meta" data-cmeta="${esc(p.project.id)}"></span>
            <button class="go no-open" onclick="event.stopPropagation();document.getElementById('projSelect').value='${esc(p.project.id)}';document.getElementById('projSelect').dispatchEvent(new Event('change'))">查看分析 →</button>
          </div>
        </div>`;
      }).join('')}`;
  }

  /* ---------- 渲染左侧：单项目分析 ---------- */
  function renderProject(p) {
    const gross = projectGross(p);
    const pkg = packagePrice(p);
    const pkgOv = packageOverridden(p);
    const z = zhe(effectiveDiscount());
    const autoPkg = autoPackagePrice(p);
    const diff = gross - pkg;

    const ends = p.project.ends.map(end => {
      const ms = p.modules.filter(m => m.end === end);
      return { end, n: ms.length, days: round2(ms.reduce((s, m) => s + m.effortDays, 0)), price: ms.reduce((s, m) => s + modulePrice(m), 0) };
    });
    const maxEnd = Math.max(...ends.map(e => e.days), 1);
    const lvNames = ['基础', '标准', '复杂'];
    const lvs = lvNames.map(lv => {
      const ms = p.modules.filter(m => m.level === lv);
      return { lv, n: ms.length, days: round2(ms.reduce((s, m) => s + m.effortDays, 0)), price: ms.reduce((s, m) => s + modulePrice(m), 0) };
    });
    const maxLv = Math.max(...lvs.map(e => e.days), 1);
    const analysis = `<div class="analysis">
      <div class="an-col">
        <h4>按端分析（模块数 / 人天 / 金额）</h4>
        ${ends.map((e, i) => `<div class="an-row ${i === 1 ? 'gold' : i === 2 ? 'ink' : ''}">
          <span class="nm">${esc(e.end)}</span>
          <div class="bar"><i style="width:${Math.round(e.days / maxEnd * 100)}%"></i></div>
          <span class="val">${e.n} 模块 · ${trimDays(e.days)} 人天 · ${money(e.price)}</span>
        </div>`).join('')}
        <p class="an-note">模块合计 ${money(gross)}，全选本项目全部模块按整包 ${z} 为 ${money(pkg)}（${diff >= 0 ? '优惠' : '加价'} ${money(Math.abs(diff))}）${pkgOv ? '，整包价已自定义' : ''}。</p>
      </div>
      <div class="an-col">
        <h4>按复杂度分析（基础 ≤1 / 标准 ≤2 / 复杂 >2 人天）</h4>
        ${lvs.map((e, i) => `<div class="an-row ${i === 1 ? 'gold' : i === 2 ? 'ink' : ''}">
          <span class="nm">${e.lv}</span>
          <div class="bar"><i style="width:${e.n ? Math.round(e.days / maxLv * 100) : 0}%"></i></div>
          <span class="val">${e.n} 模块 · ${trimDays(e.days)} 人天 · ${money(e.price)}</span>
        </div>`).join('')}
        <p class="an-note">评估口径：按页面数量、交互复杂度与跨端联动程度估算人天；可单独勾选/取消模块，右侧实时重算${editMode ? '；当前可修改各模块价格' : ''}。</p>
      </div>
    </div>`;

    const groups = p.project.ends.map(end => {
      const ms = p.modules.filter(m => m.end === end);
      if (!ms.length) return '';
      const subDays = round2(ms.reduce((s, m) => s + m.effortDays, 0));
      const subPrice = ms.reduce((s, m) => s + modulePrice(m), 0);
      return `<div class="end-group">
        <div class="end-hd"><b>${esc(end)}</b><span>${ms.length} 个模块</span><span class="sub">${trimDays(subDays)} 人天 · ${money(subPrice)}</span></div>
        <div class="mods">
          ${ms.map(m => {
            const price = modulePrice(m), ov = moduleOverridden(m);
            const priceCell = editMode
              ? `<input class="price-input" type="number" min="0" step="100" data-mprice="${esc(m.id)}" value="${price}" title="修改模块价格"><span>${trimDays(m.effortDays)} 人天${ov ? ` · <button class="reset-mini" data-mreset="${esc(m.id)}">恢复 ${money(autoModulePrice(m))}</button>` : ''}</span>`
              : `<b>${money(price)}</b><span>${trimDays(m.effortDays)} 人天${ov ? ' · 已改价' : ''}</span>`;
            return `<div class="mod" title="${esc(m.features.join('；'))}">
              <label class="chk"><input type="checkbox" data-mid="${esc(m.id)}"></label>
              <div class="mod-main">
                <div class="mod-top"><code>${esc(m.id)}</code><b>${esc(m.name)}</b><span class="lv lv-${esc(m.level)}">${esc(m.level)}</span>${ov ? '<span class="tag-edited">已改价</span>' : ''}</div>
                <div class="pages">${esc(m.pages.join(' / '))}</div>
                <div class="feats">${esc(m.features.join('；'))}</div>
              </div>
              <div class="mod-price">${priceCell}</div>
            </div>`;
          }).join('')}
        </div>
        <div class="mods-foot">按端小计：${ms.length} 个模块 · ${trimDays(subDays)} 人天 · ${money(subPrice)}；勾选后计入右侧本项目报价。</div>
      </div>`;
    }).join('');

    const headRight = editMode
      ? `<span class="pk-edit"><input class="price-input big" type="number" min="0" step="100" data-pprice="${esc(p.project.id)}" value="${pkg}" title="修改本项目整包价">${pkgOv ? `<button class="reset-mini" data-preset="${esc(p.project.id)}">恢复 ${money(autoPkg)}</button>` : ''}</span>
         <span>整包价（${z}，可改）${pkgOv ? ' · 已调整' : ''}<br>模块合计 ${money(gross)}</span>`
      : `<b>${money(pkg)}</b><span>整包参考价（${z}）${pkgOv ? ' · 已调整' : ''}<br>模块合计 ${money(gross)}</span>`;

    $('#left').innerHTML = `
      <div class="proj-head">
        <label class="chk" title="全选 / 取消本项目全部模块"><input type="checkbox" data-pid="${esc(p.project.id)}"></label>
        <div class="no">${esc(p.project.no)}</div>
        <div class="ph-main">
          <h2>${esc(p.project.name)}<span>${esc(p.project.subtitle)}</span><small>${esc(p.project.englishName)}</small></h2>
          <p>${esc(p.project.summary)}</p>
          <div class="ends">${p.project.ends.map(e => `<span>${esc(e)}</span>`).join('')}<span>${p.modules.length} 个模块</span><span>${trimDays(p.quote.effortDays)} 人天</span>${pkgOv ? '<span>整包价已调整</span>' : ''}</div>
        </div>
        <div class="ph-right">${headRight}</div>
      </div>
      ${analysis}
      ${groups}
      <p class="an-note" style="text-align:center;margin-top:2px">切换项目请使用上方「项目选择」下拉；全部项目视图下可勾选整个项目。${editMode ? '改价模式下可直接修改模块价与整包价，改完点「完成改价」。' : ''}</p>`;
  }

  function renderLeft() {
    if (current === 'all') renderAll();
    else {
      const p = projectById[current];
      if (p) renderProject(p); else renderAll();
    }
  }

  /* ---------- 同步勾选与卡片金额 ---------- */
  function syncChecks() {
    document.querySelectorAll('input[data-mid]').forEach(cb => {
      const on = state.has(cb.dataset.mid);
      cb.checked = on;
      const row = cb.closest('.mod'); if (row) row.classList.toggle('unsel', !on);
    });
    document.querySelectorAll('input[data-pid]').forEach(cb => {
      const p = projectById[cb.dataset.pid];
      if (!p) return;
      const n = p.modules.filter(m => state.has(m.id)).length;
      cb.checked = n === p.modules.length;
      cb.indeterminate = n > 0 && n < p.modules.length;
    });
    const z = zhe(effectiveDiscount());
    PROJECTS.forEach(p => {
      const st = projectStats(p);
      const netEl = document.querySelector(`[data-cnet="${p.project.id}"]`);
      const metaEl = document.querySelector(`[data-cmeta="${p.project.id}"]`);
      if (netEl) netEl.textContent = st.sel.length ? money(st.net) : '未计入';
      if (metaEl) metaEl.textContent = st.sel.length
        ? (st.full ? `整包 ${p.modules.length} 模块 · ${z}` : `已选 ${st.sel.length}/${p.modules.length} 模块 · 按模块计`)
        : `未选（整包 ${money(packagePrice(p))}）`;
    });
  }

  /* ---------- 右侧汇总 ---------- */
  function scopeProjects() {
    return current === 'all' ? PROJECTS : PROJECTS.filter(p => p.project.id === current);
  }
  function renderSummary() {
    const scopes = scopeProjects();
    const rows = scopes.map(p => ({ p, st: projectStats(p) })).filter(x => x.st.sel.length);
    const grand = {
      modules: rows.reduce((s, x) => s + x.st.sel.length, 0),
      scopeModules: scopes.reduce((s, p) => s + p.modules.length, 0),
      days: round2(rows.reduce((s, x) => s + x.st.days, 0)),
      gross: rows.reduce((s, x) => s + x.st.gross, 0),
      net: rows.reduce((s, x) => s + x.st.net, 0)
    };
    const disc = grand.gross - grand.net;
    const z = zhe(effectiveDiscount());
    const scopeName = current === 'all' ? `全部项目 · ${rows.length}/${PROJECTS.length}` : (projectById[current] || {}).project.name || '';
    const discLabel = disc < 0 ? `整包加价（${z}）` : `整包优惠（${z}）`;
    const discVal = disc < 0 ? '+' + money(-disc) : '-' + money(disc);
    $('#summary').innerHTML = `
      <div class="sm-head"><h3>报价汇总</h3><span class="scope-tag" title="${esc(scopeName)}">${esc(scopeName)}</span></div>
      <div class="kpis">
        <div><span>已选模块</span><b>${grand.modules}<small> / ${grand.scopeModules}</small></b></div>
        <div><span>评估人天</span><b>${trimDays(grand.days)}</b></div>
      </div>
      <div class="sum-lines">
        ${rows.length ? rows.map(({ p, st }) => {
          const modEdited = st.sel.some(m => moduleOverridden(m));
          const tags = (st.full ? `<span class="tag-pk">整包 ${z}</span>` : '') + (modEdited ? '<span class="tag-pk">含改价</span>' : '');
          return `<div class="sline">
            <div class="nm"><b>${esc(p.project.no)} ${esc(p.project.name)}${tags}</b><span>${st.sel.length}/${p.modules.length} 模块 · ${trimDays(st.days)} 人天</span></div>
            <div class="amt">${money(st.net)}</div>
          </div>`;
        }).join('') : `<div class="sum-empty">${current === 'all' ? '还没有勾选任何项目' : '当前项目还没有勾选模块'}</div>`}
      </div>
      <div class="sum-total">
        <div class="tline"><span>模块合计</span><b>${money(grand.gross)}</b></div>
        <div class="tline disc${disc < 0 ? ' up' : ''}"><span>${discLabel}</span><b>${discVal}</b></div>
        <div class="tline grand"><span>报价合计</span><b>${money(grand.net)}</b></div>
      </div>
      <div class="sum-acts"><button class="btn primary" id="copyBtn">${current === 'all' ? '复制所选项目报价' : '复制本项目报价'}</button></div>
      <p class="sum-note">${esc(RULES.scopeLabel || '')}<br>整包 ${z} 仅在全选某个项目全部模块时生效；报价为前端 POC 参考价，最终以商务确认为准。</p>`;
    $('#copyBtn').addEventListener('click', copyQuote);
  }

  /* ---------- 复制报价 ---------- */
  function buildQuoteText() {
    const rows = scopeProjects().map(p => ({ p, st: projectStats(p) })).filter(x => x.st.sel.length);
    const grand = {
      modules: rows.reduce((s, x) => s + x.st.sel.length, 0),
      days: round2(rows.reduce((s, x) => s + x.st.days, 0)),
      gross: rows.reduce((s, x) => s + x.st.gross, 0),
      net: rows.reduce((s, x) => s + x.st.net, 0)
    };
    const diff = grand.gross - grand.net;
    const z = zhe(effectiveDiscount());
    const L = [];
    L.push(current === 'all' ? '【前端 POC 项目报价单 · 全部项目】' : `【前端 POC 项目报价单 · ${rows[0] ? rows[0].p.project.name + ' · ' + rows[0].p.project.subtitle : ''}】`);
    L.push(`计价：参考单价 ${money(effectiveUnit())}/人天；全选项目全部模块按整包 ${z}，部分模块按单价累加。`);
    L.push(`范围：${RULES.scopeLabel || '前端 POC 页面与交互演示'}`);
    L.push('');
    rows.forEach(({ p, st }) => {
      const editedMods = st.sel.filter(m => moduleOverridden(m));
      L.push(`- ${p.project.no} ${p.project.name} · ${p.project.subtitle}：${st.sel.length}/${p.modules.length} 模块，${trimDays(st.days)} 人天，${money(st.gross)}${st.full ? ` → 整包价 ${money(st.net)}${packageOverridden(p) ? '（已调整）' : ''}` : '（按模块计）'}`);
      if (!st.full) L.push(`  已选模块：${st.sel.map(m => m.id + ' ' + m.name).join('、')}`);
      if (editedMods.length) L.push(`  已调模块价：${editedMods.map(m => `${m.id} ${m.name} ${money(modulePrice(m))}`).join('、')}`);
    });
    L.push('');
    L.push(`模块合计：${money(grand.gross)}`);
    L.push(diff < 0 ? `整包加价：+${money(-diff)}` : `整包优惠：-${money(diff)}`);
    L.push(`报价合计：${money(grand.net)}（${grand.modules} 个模块 / ${trimDays(grand.days)} 人天）`);
    L.push('');
    L.push('说明：以上为前端 POC 页面与交互演示报价，不含服务端接口、真实支付/短信/存储、部署运维与长期维护；最终以商务确认为准。');
    return { text: L.join('\n'), empty: !rows.length };
  }
  async function copyQuote() {
    const q = buildQuoteText();
    if (q.empty) { toast(current === 'all' ? '请先勾选至少一个项目' : '请先勾选至少一个模块'); return; }
    try {
      await navigator.clipboard.writeText(q.text);
      toast('已复制报价清单，可直接粘贴发送');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = q.text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('已复制报价清单，可直接粘贴发送'); }
      catch (e2) { toast('复制失败，请手动选择复制'); }
      ta.remove();
    }
    const b = $('#copyBtn'); if (b) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 300); }
  }

  function refresh() { syncChecks(); renderSummary(); }
  function rerender() { renderLeft(); updateHint(); updateRuleText(); refresh(); syncEditbar(); }
  function setCurrent(pid) {
    current = pid && projectById[pid] ? pid : 'all';
    const sel = $('#projSelect'); if (sel && sel.value !== current) sel.value = current;
    renderLeft(); updateHint(); refresh();
  }

  /* ---------- 改价操作 ---------- */
  function setEditMode(on) {
    editMode = !!on;
    const bar = $('#editbar'); if (bar) bar.classList.toggle('on', editMode);
    rerender();
    if (editMode) toast('改价模式：可直接修改单价、折扣、模块价与整包价');
  }
  function parseNum(el) {
    const s = String(el.value).trim();
    if (s === '') return NaN;
    return Number(s);
  }
  function onUnitChange(el) {
    const v = parseNum(el);
    if (!isFinite(v) || v < 0 || v > 1000000) { toast('请输入有效的参考单价（0 ~ 1000000）'); syncEditbar(); return; }
    const nv = Math.round(v * 100) / 100;
    edits.unitPrice = nv === DEFAULTS.unitPrice ? null : nv;
    saveEdits(); rerender();
    toast(edits.unitPrice == null ? `已恢复默认参考单价 ${money(DEFAULTS.unitPrice)}/人天` : `参考单价已改为 ${money(nv)}/人天，报价已重算`);
  }
  function onDiscountChange(el) {
    const v = parseNum(el);
    if (!isFinite(v) || v <= 0 || v > 100) { toast('整包折扣请输入 1 ~ 100 之间的百分比（如 90 = 9 折）'); syncEditbar(); return; }
    const d = Math.round(v * 100) / 10000;
    edits.discount = Math.abs(d - DEFAULTS.discount) < 1e-6 ? null : d;
    saveEdits(); rerender();
    toast(edits.discount == null ? `已恢复默认整包折扣 ${zhe(DEFAULTS.discount)}` : `整包折扣已改为 ${zhe(d)}，整包价已重算`);
  }
  function onModulePriceChange(el) {
    const id = el.dataset.mprice, m = moduleById[id];
    if (!m) return;
    const v = parseNum(el);
    if (!isFinite(v) || v < 0) { toast('请输入有效的模块价格（≥ 0）'); rerender(); return; }
    const nv = Math.round(v), auto = autoModulePrice(m);
    if (nv === auto) delete edits.modules[id]; else edits.modules[id] = nv;
    saveEdits(); rerender();
    toast(nv === auto ? `已恢复 ${id} 默认价 ${money(auto)}` : `已改 ${id} 价格为 ${money(nv)}（原 ${money(auto)}）`);
  }
  function onPackagePriceChange(el) {
    const pid = el.dataset.pprice, p = projectById[pid];
    if (!p) return;
    const v = parseNum(el);
    if (!isFinite(v) || v < 0) { toast('请输入有效的整包价（≥ 0）'); rerender(); return; }
    const nv = Math.round(v), auto = autoPackagePrice(p);
    if (nv === auto) delete edits.packages[pid]; else edits.packages[pid] = nv;
    saveEdits(); rerender();
    toast(nv === auto ? `已恢复 ${p.project.name} 自动整包价 ${money(auto)}` : `已改 ${p.project.name} 整包价为 ${money(nv)}（原 ${money(auto)}）`);
  }

  /* ---------- 事件 ---------- */
  $('#projSelect').addEventListener('change', e => setCurrent(e.target.value));
  $('#editBtn').addEventListener('click', () => setEditMode(!editMode));
  $('#resetPrices').addEventListener('click', () => {
    if (!hasAnyEdit()) { toast('当前已经是默认价'); return; }
    edits = freshEdits();
    saveEdits(); rerender();
    toast(`已恢复默认价：${money(DEFAULTS.unitPrice)}/人天 · 整包 ${zhe(DEFAULTS.discount)}`);
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('input[data-mid]')) {
      if (t.checked) state.add(t.dataset.mid); else state.delete(t.dataset.mid);
      refresh();
    } else if (t.matches('input[data-pid]')) {
      const p = projectById[t.dataset.pid];
      if (!p) return;
      if (t.checked) p.modules.forEach(m => state.add(m.id));
      else p.modules.forEach(m => state.delete(m.id));
      refresh();
    } else if (t.id === 'unitInput') {
      onUnitChange(t);
    } else if (t.id === 'discountInput') {
      onDiscountChange(t);
    } else if (t.matches('input[data-mprice]')) {
      onModulePriceChange(t);
    } else if (t.matches('input[data-pprice]')) {
      onPackagePriceChange(t);
    }
  });
  document.addEventListener('click', e => {
    const mr = e.target.closest('[data-mreset]');
    if (mr) {
      const id = mr.dataset.mreset;
      if (edits.modules[id] != null) {
        delete edits.modules[id]; saveEdits(); rerender();
        toast(`已恢复 ${id} 默认价`);
      }
      return;
    }
    const pr = e.target.closest('[data-preset]');
    if (pr) {
      const pid = pr.dataset.preset;
      if (edits.packages[pid] != null) {
        delete edits.packages[pid]; saveEdits(); rerender();
        toast('已恢复自动整包价');
      }
      return;
    }
  });
  $('#left').addEventListener('click', e => {
    if (e.target.closest('.no-open')) return;
    const card = e.target.closest('.proj-sum,.proj-head');
    if (card && card.dataset.open) setCurrent(card.dataset.open);
  });
  $('#selAll').addEventListener('click', () => {
    scopeProjects().forEach(p => p.modules.forEach(m => state.add(m.id)));
    refresh();
  });
  $('#clearAll').addEventListener('click', () => {
    scopeProjects().forEach(p => p.modules.forEach(m => state.delete(m.id)));
    refresh();
  });

  initSelect();
  if (editMode) { const bar = $('#editbar'); if (bar) bar.classList.add('on'); }
  setCurrent('all');
  updateRuleText();
  syncEditbar();
})();
