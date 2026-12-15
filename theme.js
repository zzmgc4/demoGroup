/* ============================================================
   主题切换：深色（默认） / 浅色
   ============================================================ */

function isLightTheme() {
  return document.documentElement.classList.contains('theme-light');
}

function applyTheme(mode) {
  const light = mode === 'light';
  document.documentElement.classList.toggle('theme-light', light);
  const btn = $('#themeBtn');
  if (btn) {
    btn.textContent = light ? '深色' : '浅色';
    btn.title = light ? '切换为深色主题' : '切换为浅色主题';
  }
  try { localStorage.setItem('dw-theme', light ? 'light' : 'dark'); } catch (e) { /* 忽略 */ }
}

function toggleTheme() {
  const light = isLightTheme();
  applyTheme(light ? 'dark' : 'light');
  toast(light ? '已切换为深色主题' : '已切换为浅色主题');
}

(function initTheme() {
  const btn = $('#themeBtn');
  const light = isLightTheme();
  if (btn) {
    btn.textContent = light ? '深色' : '浅色';
    btn.title = light ? '切换为深色主题' : '切换为浅色主题';
  }
})();
