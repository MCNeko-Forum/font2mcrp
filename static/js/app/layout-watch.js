// 兜底：部分环境（拉伸窗口 / 旋屏）不重排，把 tab 面板与列宽显式拉回 100%
export function initLayoutWatch() {
  const sync = () => {
    document.querySelectorAll('mdui-tab-panel').forEach(p => { p.style.width = '100%'; });
    const col = document.querySelector('.preview-column');
    if (col) col.style.width = '100%';
  };
  sync();
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', () => setTimeout(sync, 150));
}
