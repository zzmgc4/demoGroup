#!/usr/bin/env node
/**
 * 前端 POC 估价脚本
 *   node pricing/quote.mjs                 输出 Markdown 报价总览（只读，不写文件）
 *   node pricing/quote.mjs --format=json    输出合并 JSON
 *   node pricing/quote.mjs --project=b2b-ordering
 *   node pricing/quote.mjs --write          回写每个项目 JSON 的 level / price / 合计，并生成 quotes.js / quotes.json / 报价总览.md
 *   node pricing/quote.mjs --check          校验数据与价格是否一致（不写文件）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const PROJECTS_DIR = path.join(ROOT, 'projects');
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'pricing-rules.json'), 'utf8'));

const argv = process.argv.slice(2);
const opt = {
  write: argv.includes('--write'),
  check: argv.includes('--check'),
  help: argv.includes('--help') || argv.includes('-h'),
  project: (argv.find(a => a.startsWith('--project=')) || '').split('=')[1] || '',
  format: (argv.find(a => a.startsWith('--format=')) || '').split('=')[1] || 'md',
  out: (argv.find(a => a.startsWith('--out=')) || '').split('=')[1] || ''
};

if (opt.help) {
  console.log(`用法:
  node pricing/quote.mjs [--project=<id>] [--format=md|json] [--out=<file>]
  node pricing/quote.mjs --write
  node pricing/quote.mjs --check`);
  process.exit(0);
}

const r2 = n => Math.round(n * 100) / 100;
const pad = s => String(s);
const esc = s => String(s == null ? '' : s);

function calcLevel(days) {
  const hit = RULES.levels.find(l => l.upToDays == null || days <= l.upToDays);
  return hit ? hit.name : '复杂';
}
function calcPrice(days) {
  const unit = Number(RULES.unitPrice);
  const step = Number(RULES.rounding);
  return Math.round(days * unit / step) * step;
}
function fmtMoney(n) {
  return '¥' + Number(n).toLocaleString('zh-CN');
}

/* ---------- 读取项目 ---------- */
const files = fs.existsSync(PROJECTS_DIR)
  ? fs.readdirSync(PROJECTS_DIR).filter(f => f.endsWith('.json')).sort()
  : [];

const errors = [];
const warnings = [];
const allIds = new Map();

function loadProjects() {
  const list = files.map(file => {
    const full = path.join(PROJECTS_DIR, file);
    let doc;
    try { doc = JSON.parse(fs.readFileSync(full, 'utf8')); }
    catch (e) { errors.push(`${file}: JSON 解析失败 - ${e.message}`); return null; }
    return { file, full, doc };
  }).filter(Boolean).filter(x => !opt.project || x.doc.project.id === opt.project);
  list.sort((a, b) => String(a.doc.project.no).localeCompare(String(b.doc.project.no)));
  return list;
}

function computeProject(doc) {
  const p = doc.project;
  const ends = Array.isArray(p.ends) ? p.ends : [];
  const modules = (doc.modules || []).map(m => {
    const d = Number(m.effortDays);
    if (!(d > 0) || Math.abs(d * 2 - Math.round(d * 2)) > 1e-9) {
      errors.push(`${p.id}/${m.id}: effortDays 需为大于 0 且为 0.5 的整数倍（当前 ${m.effortDays}）`);
    }
    if (!ends.includes(m.end)) errors.push(`${p.id}/${m.id}: end「${m.end}」不在 project.ends 中`);
    if (allIds.has(m.id)) errors.push(`模块编号重复：${m.id}（${allIds.get(m.id)} 与 ${p.id}）`);
    else allIds.set(m.id, p.id);
    if (!Array.isArray(m.pages) || !m.pages.length) errors.push(`${p.id}/${m.id}: pages 不能为空`);
    if (!Array.isArray(m.features) || !m.features.length) errors.push(`${p.id}/${m.id}: features 不能为空`);
    if (m.price != null && m.price !== calcPrice(d)) warnings.push(`${p.id}/${m.id}: 文件内 price=${m.price}，按规则应为 ${calcPrice(d)}`);
    if (m.level != null && m.level !== calcLevel(d)) warnings.push(`${p.id}/${m.id}: 文件内 level=${m.level}，按规则应为 ${calcLevel(d)}`);
    return {
      id: m.id, end: m.end, name: m.name, effortDays: d,
      level: calcLevel(d), price: calcPrice(d),
      pages: m.pages || [], features: m.features || []
    };
  });
  const effortDays = r2(modules.reduce((s, m) => s + m.effortDays, 0));
  const modulesPrice = modules.reduce((s, m) => s + m.price, 0);
  const packagePrice = Math.round(modulesPrice * Number(RULES.packageDiscount) / Number(RULES.rounding)) * Number(RULES.rounding);
  doc.modules = modules;
  doc.quote = {
    currency: RULES.currency, unit: RULES.unit, unitPrice: RULES.unitPrice,
    moduleCount: modules.length, effortDays, modulesPrice, packagePrice,
    note: '前端 POC 评估：按页面、交互与演示数据复杂度计，自动生成'
  };
  return doc;
}

const loaded = loadProjects();
const computed = loaded.map(x => ({ ...x, doc: computeProject(x.doc) }));

if (!computed.length && !errors.length) errors.push('未找到项目 JSON（pricing/projects/*.json）');

const grand = {
  projects: computed.length,
  modules: computed.reduce((s, x) => s + x.doc.quote.moduleCount, 0),
  effortDays: r2(computed.reduce((s, x) => s + x.doc.quote.effortDays, 0)),
  modulesPrice: computed.reduce((s, x) => s + x.doc.quote.modulesPrice, 0),
  packagePrice: computed.reduce((s, x) => s + x.doc.quote.packagePrice, 0)
};

/* ---------- 校验模式 ---------- */
if (opt.check) {
  computed.forEach(({ file, doc }) => {
    const raw = JSON.parse(fs.readFileSync(path.join(PROJECTS_DIR, file), 'utf8'));
    const q = raw.quote || {};
    if (q.moduleCount !== doc.quote.moduleCount || q.effortDays !== doc.quote.effortDays || q.modulesPrice !== doc.quote.modulesPrice || q.packagePrice !== doc.quote.packagePrice) {
      errors.push(`${file}: quote 合计与计算结果不一致，请运行 node pricing/quote.mjs --write`);
    }
  });
  const combinedPath = path.join(ROOT, 'quotes.json');
  if (!fs.existsSync(combinedPath)) errors.push('缺少 pricing/quotes.json，请运行 node pricing/quote.mjs --write');
  if (warnings.length) warnings.forEach(w => console.log('WARN  ' + w));
  if (errors.length) {
    errors.forEach(e => console.error('FAIL  ' + e));
    process.exit(1);
  }
  console.log(`OK  校验通过：${computed.length} 个项目 / ${grand.modules} 个模块 / ${grand.effortDays} 人天 / 模块合计 ${fmtMoney(grand.modulesPrice)} / 整包参考价 ${fmtMoney(grand.packagePrice)}`);
  process.exit(0);
}

if (errors.length) {
  errors.forEach(e => console.error('FAIL  ' + e));
  process.exit(1);
}
warnings.forEach(w => console.log('WARN  ' + w));

/* ---------- 写回 JSON ---------- */
if (opt.write) {
  computed.forEach(({ full, doc }) => fs.writeFileSync(full, JSON.stringify(doc, null, 2) + '\n', 'utf8'));

  const combined = {
    schemaVersion: '1.0',
    generatedBy: 'pricing/quote.mjs',
    rules: RULES,
    projects: computed.map(x => x.doc),
    totals: grand
  };

  if (!opt.project) {
    fs.writeFileSync(path.join(ROOT, 'quotes.json'), JSON.stringify(combined, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(ROOT, 'quotes.js'),
      '/* 由 pricing/quote.mjs 自动生成，请勿手工修改；执行 node pricing/quote.mjs --write 重新生成 */\n' +
      'window.QUOTE_DATA = ' + JSON.stringify(combined, null, 2) + ';\n', 'utf8');
    fs.writeFileSync(path.join(ROOT, '报价总览.md'), renderMarkdown(computed, grand), 'utf8');
  }
}

/* ---------- 输出 ---------- */
function renderMarkdown(list, total) {
  const L = [];
  L.push('# 前端 POC 项目报价总览');
  L.push('');
  L.push(`> 自动生成：\`node pricing/quote.mjs --write\` ｜ 币种：${RULES.currency} ｜ 评估单位：${RULES.unit} ｜ 参考单价：${fmtMoney(RULES.unitPrice)} / ${RULES.unit}`);
  L.push('>');
  L.push(`> 报价范围：${RULES.scopeLabel}`);
  L.push('>');
  L.push(`> 计价规则：模块价格 = 人天 × ${fmtMoney(RULES.unitPrice)}（四舍五入到百元）；整包参考价 = 模块合计 × ${RULES.packageDiscount}（${RULES.packageDiscountNote}）。`);
  L.push('');
  L.push('## 一、项目汇总');
  L.push('');
  L.push('| 编号 | 项目 | 端 | 模块数 | 人天 | 模块合计 | 整包参考价（9 折） |');
  L.push('| --- | --- | --- | ---: | ---: | ---: | ---: |');
  list.forEach(({ doc }) => {
    const p = doc.project, q = doc.quote;
    L.push(`| ${p.no} | ${p.name} · ${p.subtitle} | ${p.ends.join(' / ')} | ${q.moduleCount} | ${q.effortDays} | ${fmtMoney(q.modulesPrice)} | ${fmtMoney(q.packagePrice)} |`);
  });
  L.push(`| 合计 | ${total.projects} 个项目 | — | ${total.modules} | ${total.effortDays} | ${fmtMoney(total.modulesPrice)} | ${fmtMoney(total.packagePrice)} |`);
  L.push('');
  L.push(`**全部项目合计：${total.modules} 个模块 · ${total.effortDays} 人天 · 模块合计 ${fmtMoney(total.modulesPrice)} · 整包参考价 ${fmtMoney(total.packagePrice)}**`);
  L.push('');
  list.forEach(({ doc }) => {
    const p = doc.project, q = doc.quote;
    L.push(`## ${p.no} ${p.name} · ${p.subtitle}`);
    L.push('');
    L.push(`- 英文名：${p.englishName}`);
    L.push(`- 演示入口：\`${p.entry}\``);
    L.push(`- 端：${p.ends.join(' / ')}`);
    L.push(`- 项目说明：${p.summary}`);
    L.push(`- 小计：${q.moduleCount} 个模块 · ${q.effortDays} 人天 · 模块合计 **${fmtMoney(q.modulesPrice)}** · 整包参考价 **${fmtMoney(q.packagePrice)}**`);
    L.push('');
    p.ends.forEach(end => {
      const mods = doc.modules.filter(m => m.end === end);
      if (!mods.length) return;
      L.push(`### ${end}`);
      L.push('');
      L.push('| 编号 | 模块 | 级别 | 人天 | 评估价格 | 覆盖页面 | 功能点 |');
      L.push('| --- | --- | --- | ---: | ---: | --- | --- |');
      mods.forEach(m => {
        L.push(`| ${m.id} | ${m.name} | ${m.level} | ${m.effortDays} | ${fmtMoney(m.price)} | ${m.pages.map(esc).join('；')} | ${m.features.map(esc).join('；')} |`);
      });
      L.push('');
    });
  });
  L.push('---');
  L.push('');
  L.push('### 说明');
  L.push('');
  L.push(`1. 本报价仅面向 **前端 POC**：包含页面、交互、演示数据联动与截图导出；不含服务端接口、数据库、真实支付 / 短信 / 存储、部署运维与长期维护。`);
  L.push('2. 模块价格按“页面数量 + 交互复杂度 + 跨端联动”评估人天，再按统一单价折算，便于拆分增删和单独报价。');
  L.push(`3. 新增项目或模块：在 \`pricing/projects/\` 维护 JSON 后执行 \`node pricing/quote.mjs --write\`，本文件、\`quotes.json\`、\`quotes.js\` 与估价页自动更新；执行 \`node pricing/quote.mjs --check\` 校验一致性。`);
  L.push('');
  return L.join('\n');
}

if (!opt.write) {
  if (opt.format === 'json') {
    const out = JSON.stringify({
      schemaVersion: '1.0', generatedBy: 'pricing/quote.mjs', rules: RULES,
      projects: computed.map(x => x.doc), totals: grand
    }, null, 2) + '\n';
    if (opt.out) fs.writeFileSync(path.resolve(opt.out), out, 'utf8'); else process.stdout.write(out);
  } else {
    const md = renderMarkdown(computed, grand);
    if (opt.out) fs.writeFileSync(path.resolve(opt.out), md, 'utf8'); else process.stdout.write(md);
  }
}

if (opt.write) console.log(`已写入 ${computed.length} 个项目 JSON；已生成 quotes.json / quotes.js / 报价总览.md（${grand.modules} 模块 · ${grand.effortDays} 人天 · 模块合计 ${fmtMoney(grand.modulesPrice)} · 整包参考价 ${fmtMoney(grand.packagePrice)}）`);
