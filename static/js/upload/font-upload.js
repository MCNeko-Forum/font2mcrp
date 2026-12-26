// 共用字体上传区：两个模式共用同一个拖放/点击上传区，切换 tab 不需要重新上传。
// 文件选中后统一通知所有注册的模式（modern / classic），由各模式自行处理。

import { setupUpload } from './upload.js';
import { notify } from '../core/dom.js';
import { t } from '../i18n/i18n.js';

const listeners = [];

// 各模式在初始化时注册自己的字体处理函数
export function onFontFile(fn) {
  listeners.push(fn);
}

export function initFontUpload(isFontFileName) {
  const area = document.getElementById('font-upload');
  if (!area) return;
  setupUpload(area, file => {
    if (!isFontFileName(file.name)) { notify(t('invalidFont')); return; }
    // 上传成功反馈：把上传区文字换成文件名
    area.querySelector('p').textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    listeners.forEach(fn => fn(file));
  });
}
