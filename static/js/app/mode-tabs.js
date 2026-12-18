const MODES = ['modern', 'classic'];

export function initModeTabs() {
  const tabs = document.getElementById('mode-tabs');
  if (!tabs) return;

  // 右栏生成卡随 tab 切换显示对应模式的按钮与提示
  const syncExport = mode => {
    const modern = document.getElementById('export-modern');
    const classic = document.getElementById('export-classic');
    if (!modern || !classic) return;
    modern.hidden = mode !== 'modern';
    classic.hidden = mode !== 'classic';
  };

  tabs.addEventListener('change', () => {
    syncExport(tabs.value);
    try { localStorage.setItem('mcnekoMode', tabs.value); } catch (e) { /* 忽略 */ }
  });

  // 恢复上次选择的模式（无记录默认 1.13+）
  let saved = null;
  try { saved = localStorage.getItem('mcnekoMode'); } catch (e) { /* 忽略 */ }
  if (MODES.includes(saved)) tabs.value = saved;
  syncExport(tabs.value);
}
