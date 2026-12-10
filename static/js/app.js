// 应用编排：初始化语言、tab 切换、页脚互跳、版本下拉占位。
// 功能实现阶段在此注册各模式模块。

import { languageReady, currentLanguage, onLanguageChange, t } from './i18n/i18n.js';
import { initFontcraft } from './fontcraft/generator.js';
import { initClassic } from './classic/generator.js';
import { VERSIONS } from './pack/pack.js';

const MODES = ['modern', 'classic'];

function initModeTabs() {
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

// 兜底：部分环境（拉伸窗口 / 旋屏）不重排，把 tab 面板与列宽显式拉回 100%
function initLayoutWatch() {
  const sync = () => {
    document.querySelectorAll('mdui-tab-panel').forEach(p => { p.style.width = '100%'; });
    const col = document.querySelector('.preview-column');
    if (col) col.style.width = '100%';
  };
  sync();
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', () => setTimeout(sync, 150));
}

function initClassicVersionSelect() {
  const select = document.getElementById('classicVersion');
  if (!select) return;
  // JE 1.13 前：格式号 1 起；最新版本在前
  const oldVersions = [
    { label: '1.12.2 ~ 1.11', format: 3 },
    { label: '1.10.2 ~ 1.7.10', format: 1 }
  ];
  select.innerHTML = oldVersions.map(v => `<mdui-menu-item value="${v.format}">${v.label}</mdui-menu-item>`).join('');
  select.value = '3';
}

function initDescFormatDefaults() {
  const desc = document.getElementById('packDesc');
  const fmt = document.getElementById('desc_format');
  const apply = () => {
    if (desc && !desc.value) desc.value = t('defaultDesc');
    if (fmt && !fmt.value) fmt.value = t('descFormat');
  };
  apply();
  onLanguageChange(apply);
}

async function boot() {
  await languageReady;
  initModeTabs();
  initLayoutWatch();
  initFontcraft();
  initClassic();
  initClassicVersionSelect();
  initDescFormatDefaults();
}

boot();
