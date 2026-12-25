/* ============================================================
   主题切换：浅色（默认，米纸暖色） / 深色
   ============================================================ */

function isDarkTheme() { return document.documentElement.classList.contains('theme-dark'); }

function applyTheme(mode) {
  const dark = mode === 'dark';
  document.documentElement.classList.toggle('theme-dark', dark);
  const btn = $('#themeBtn');
  if (btn) {
    btn.textContent = dark ? '浅色' : '深色';
    btn.title = dark ? '切换为浅色主题' : '切换为深色主题';
  }
  try { localStorage.setItem('zsx-theme', dark ? 'dark' : 'light'); } catch (e) { /* 忽略 */ }
}

function toggleTheme() {
  const dark = isDarkTheme();
  applyTheme(dark ? 'light' : 'dark');
  toast(dark ? '已切换为浅色主题' : '已切换为深色主题');
}

(function initTheme() {
  const btn = $('#themeBtn');
  const dark = isDarkTheme();
  if (btn) {
    btn.textContent = dark ? '浅色' : '深色';
    btn.title = dark ? '切换为浅色主题' : '切换为深色主题';
  }
})();
