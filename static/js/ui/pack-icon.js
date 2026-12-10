// 包图标预览与上传（两个模式共用）：
// 未上传自定义图标时，按 getMeta() 当前参数实时生成预览；上传后展示并使用自定义图片。
// 上传不限制图片格式（image/*），统一重编码为 PNG 后写入资源包。

import { buildPackIcon } from '../pack/icon.js';

const DEFAULT_ICON = new URL('../../img/pack-default.png', import.meta.url).href;

// 解码任意图片文件（Image + blob URL，兼容 Safari 14.1）
function decodeImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image decode failed')); };
    img.src = url;
  });
}

// 任意图片 → PNG（canvas 原尺寸，保留透明通道）；已是 PNG 则原样使用
async function toPngBlob(file) {
  if (file.type === 'image/png') return file;
  const img = await decodeImage(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  canvas.getContext('2d').drawImage(img, 0, 0);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('png encode failed');
  return blob;
}

export function createIconPicker({ preview, image, input, getMeta }) {
  let customBlob = null;
  let customUrl = null;
  let shownUrl = null; // 当前预览的 blob URL，切换时释放
  let seq = 0;
  let timer = 0;

  const setPreview = url => {
    if (shownUrl && shownUrl !== url && shownUrl.startsWith('blob:')) URL.revokeObjectURL(shownUrl);
    shownUrl = url;
    image.src = url;
  };

  const renderNow = async () => {
    if (customUrl) { setPreview(customUrl); return; }
    const mine = ++seq;
    let blob = null;
    try { blob = await buildPackIcon(getMeta()); } catch (e) { /* 用默认图 */ }
    if (mine !== seq) return;
    setPreview(blob ? URL.createObjectURL(blob) : DEFAULT_ICON);
  };

  // delay > 0 用于输入框实时输入时的防抖
  const refresh = (delay = 0) => {
    clearTimeout(timer);
    if (delay > 0) timer = setTimeout(renderNow, delay);
    else renderNow();
  };

  const applyFile = async file => {
    if (!file || !/^image\//.test(file.type)) return false;
    let png = null;
    try { png = await toPngBlob(file); } catch (e) { return false; }
    if (customUrl) URL.revokeObjectURL(customUrl);
    customBlob = png;
    customUrl = URL.createObjectURL(png);
    renderNow();
    return true;
  };

  input.addEventListener('change', () => {
    if (input.files && input.files[0]) applyFile(input.files[0]);
    input.value = '';
  });

  const openPicker = () => input.click();
  preview.addEventListener('click', openPicker);
  preview.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPicker(); }
  });

  preview.addEventListener('dragover', e => { e.preventDefault(); preview.classList.add('dragging'); });
  preview.addEventListener('dragleave', () => preview.classList.remove('dragging'));
  preview.addEventListener('drop', e => {
    e.preventDefault();
    preview.classList.remove('dragging');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) applyFile(e.dataTransfer.files[0]);
  });

  return {
    refresh,
    // 生成时取图标：自定义优先，否则按当前参数生成（失败回退默认图）
    async getIcon() {
      if (customBlob) return customBlob;
      try { return await buildPackIcon(getMeta()); } catch (e) { return null; }
    }
  };
}
