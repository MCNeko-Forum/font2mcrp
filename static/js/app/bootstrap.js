import { languageReady } from '../i18n/i18n.js';
import { initFontcraft } from '../fontcraft/generator.js';
import { initClassic } from '../classic/generator.js';
import { initFontUpload } from '../upload/font-upload.js';
import { isFontFile } from '../fontcraft/convert.js';
import { initModeTabs } from './mode-tabs.js';
import { initLayoutWatch } from './layout-watch.js';
import { initClassicVersionSelect } from './classic-version.js';
import { initDescFormatDefaults } from './desc-defaults.js';

// 启动：语言就绪后初始化 tab 切换、布局兜底、共用上传区、两种模式的生成器、版本下拉与描述默认值
export async function boot() {
  await languageReady;
  initModeTabs();
  initLayoutWatch();
  initFontUpload(isFontFile);
  initFontcraft();
  initClassic();
  initClassicVersionSelect();
  initDescFormatDefaults();
}

boot();
