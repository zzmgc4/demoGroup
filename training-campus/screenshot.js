/* ============================================================
   页面截图（导出 PNG，便于发给客户）
   依赖：vendor/html-to-image.js（本地文件，无需联网）
   ============================================================ */

const SNAP_LABEL = {
  overview: '方案总览',
  parent: '家长端 H5',
  teacher: '教师端 H5',
  admin: '教务工作台 PC'
};

let SNAP = null;

function snapFileName() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `知芽成长中心_${SNAP_LABEL[CURRENT].replace(/\s/g, '')}_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}.png`;
}

function snapTarget() {
  if (CURRENT === 'overview') return $('#page-overview');
  return $(`#page-${CURRENT} .device-wrap > div`);
}

async function snapCurrent() {
  if (typeof htmlToImage === 'undefined') { toast('截图组件未加载，请检查 vendor 目录'); return; }
  const target = snapTarget();
  if (!target) { toast('当前页面没有可截图内容'); return; }

  const btn = $('#snapBtn');
  btn.disabled = true;
  btn.textContent = '生成中…';

  const prevPad = target.style.padding;
  const prevBg = target.style.background;
  const prevDisplay = target.style.display;
  const dark = typeof isDarkTheme === 'function' && isDarkTheme();

  const cap = document.createElement('div');
  cap.className = 'snap-caption';
  cap.innerHTML = `<span>知芽成长中心 · 教务管理系统</span><span>${SNAP_LABEL[CURRENT]} · 三端协同</span>`;

  try {
    target.style.padding = '26px';
    target.style.background = dark
      ? 'radial-gradient(720px 360px at 50% -8%,rgba(79,209,184,.15),rgba(13,23,21,0) 62%),linear-gradient(170deg,#13221f,#0d1715 60%)'
      : 'radial-gradient(720px 360px at 50% -8%,rgba(22,156,136,.14),rgba(243,250,247,0) 62%),linear-gradient(170deg,#ffffff,#eef8f4 60%)';
    if (CURRENT === 'admin') target.style.display = 'block';
    target.prepend(cap);

    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    const url = await htmlToImage.toPng(target, {
      pixelRatio: 2,
      backgroundColor: dark ? '#0d1715' : '#f3faf7',
      skipFonts: true,
      filter: n => !(n instanceof Element && (n.classList.contains('device-hint') || n.classList.contains('no-snap')))
    });
    showSnap(url);
  } catch (e) {
    console.error(e);
    toast('截图生成失败：' + (e && e.message ? e.message : e));
  } finally {
    cap.remove();
    target.style.padding = prevPad;
    target.style.background = prevBg;
    target.style.display = prevDisplay;
    btn.disabled = false;
    btn.textContent = '截图';
  }
}

function showSnap(url) {
  const name = snapFileName();
  SNAP = { url, name };
  $('#snapImg').src = url;
  const kb = Math.round((url.length * 0.75) / 1024);
  $('#snapMeta').textContent = `${name} · 约 ${kb} KB · 2x 高清`;
  $('#snap').classList.add('on');
}

function closeSnap() { $('#snap').classList.remove('on'); }

function downloadSnap() {
  if (!SNAP) return;
  const a = document.createElement('a');
  a.href = SNAP.url;
  a.download = SNAP.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('图片已开始下载');
}

async function copySnap() {
  if (!SNAP) return;
  try {
    const blob = await (await fetch(SNAP.url)).blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    toast('已复制图片，可直接粘贴发送给客户');
  } catch (e) {
    toast('当前环境不支持复制，请点击“下载 PNG”');
  }
}
