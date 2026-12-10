// Classic 模式：JE 1.13 前位图字体（unicode_page + glyph_sizes.bin）与基岩版（glyph_XX + manifest）。

import { t, onLanguageChange } from '../i18n/i18n.js';
import { notify } from '../core/dom.js';
import { setupUpload } from '../upload/upload.js';
import { buildMcmeta, buildManifest, packZip, withExt } from '../pack/pack.js';
import { createIconPicker } from '../ui/pack-icon.js';
import { isFontFile, fontExtOf } from '../fontcraft/convert.js';

const { confirm } = mdui; // 全局脚本提供

const PAGES = 256;
const lock = { init: false, stop: false, shouldAbort: false, isStarted: false };

let fontName = '';
let sourceFile = null; // 上传字体原始文件（生成包图标时使用）
let iconPicker = null; // 包图标预览（自定义上传优先，否则实时生成）

function $(id) { return document.getElementById(id); }

export function initClassic() {
  setupUpload($('classic-upload'), file => {
    if (!isFontFile(file.name)) { notify(t('invalidFont')); return; }
    loadFont(file);
  });

  // mdui-select 的 selected 属性不会初始化 value，需要显式赋值
  $('platform').value = 'je';
  // 包图标预览：自定义上传优先，未上传时按包名/字体实时生成
  iconPicker = createIconPicker({
    preview: $('classicIconPreview'),
    image: $('classicIconImg'),
    input: $('classicIconInput'),
    getMeta: () => ({
      name: ($('classicPackName').value || '').trim() || fontName || (sourceFile && sourceFile.name) || '',
      subLabel: t('zipSuffix'),
      fontFile: sourceFile
    })
  });
  iconPicker.refresh();
  $('classicPackName').addEventListener('input', () => iconPicker.refresh(200));
  onLanguageChange(() => iconPicker.refresh());
  // 基岩版没有 pack_format 概念：切到基岩版时整个「游戏版本」下拉隐藏（同行其余字段自动撑满）
  const versionSelect = $('classicVersion');
  const platformSelect = $('platform');
  const syncVersionVisible = () => {
    const hide = platformSelect.value === 'be';
    versionSelect.style.display = hide ? 'none' : '';
    versionSelect.disabled = hide;
  };
  platformSelect.addEventListener('change', syncVersionVisible);
  syncVersionVisible();
  $('classicGenerate').addEventListener('click', () => start());
  // 取消：与 modern 模式一致，二次确认后中断
  $('classicCancel').addEventListener('click', () => {
    if (!lock.isStarted) return;
    confirm({
      headline: t('cancelConfirmTitle'),
      description: t('cancelConfirmDesc'),
      confirmText: t('cancelYes'),
      cancelText: t('cancelNo')
    }).then(() => { lock.stop = true; lock.shouldAbort = true; }).catch(() => {});
  });
  reset();
}

function reset() {
  lock.stop = true;
  lock.shouldAbort = true;
  lock.isStarted = false;
  setTimeout(() => { lock.shouldAbort = false; }, 50);
  setStatus(null);
  const canvas = $('preview_canvas');
  delete canvas.dataset.fontFamily;
  fontName = '';
  sourceFile = null;
  const p = $('classic-upload').querySelector('p');
  p.textContent = t('dragTip1');
  drawPreview(0);
  if (iconPicker) iconPicker.refresh();
}

// 状态行：仅在生成过程中显示阶段性说明，空闲时隐藏
function setStatus(key) {
  const el = $('classic_status');
  if (key == null) { el.hidden = true; el.textContent = ''; }
  else { el.hidden = false; el.textContent = t(key); }
}

// 生成中状态与进度展示（与 fontcraft/generator.js 的 setProgress 同机制）
function setClassicProgress(frac, detail) {
  const btn = $('classicGenerate');
  const cancel = $('classicCancel');
  if (frac == null) {
    btn.disabled = false;
    btn.loading = false;
    btn.querySelector('[data-i18n="generate"]').textContent = t('generate');
    cancel.style.display = 'none';
  } else {
    btn.disabled = true;
    btn.loading = true;
    btn.querySelector('[data-i18n="generate"]').textContent =
      `${t('generating')} ${Math.round(frac * 100)}%${detail ? ' · ' + detail : ''}`;
    cancel.style.display = '';
  }
}

async function loadFont(file) {
  fontName = file.name.replace(/\.[a-z0-9]+$/i, '');
  const ext = fontExtOf(file.name);
  const url = URL.createObjectURL(file);
  const format = ext === 'woff2' ? 'woff2' : ext === 'woff' ? 'woff' : ext === 'otf' ? 'opentype' : 'truetype';
  const family = `mcfont_${Date.now()}`;
  const face = new FontFace(family, `url(${url})`, {});
  await face.load();
  document.fonts.add(face);
  sourceFile = file;
  $('classic-upload').querySelector('p').textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
  const canvas = $('preview_canvas');
  canvas.dataset.fontFamily = family;
  drawPreview();
  if (iconPicker) iconPicker.refresh();
}

function drawPreview(page = 0) {
  const canvas = $('preview_canvas');
  const gridSize = Number($('grid_size').value) || 64;
  canvas.width = gridSize * 16;
  canvas.height = gridSize * 16;
  drawPage(canvas, page);
  $('preview_info').textContent = `Page 0x${page.toString(16).toUpperCase().padStart(2, '0')}`;
}

function drawPage(canvas, page) {
  const ctx = canvas.getContext('2d');
  const gridSize = Number($('grid_size').value) || 64;
  const fontSize = Number($('font_size').value) || 60;
  const yOffset = Number($('y_offset').value) || 0;
  const family = canvas.dataset.fontFamily || 'sans-serif';

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  ctx.font = `${fontSize}px "${family}", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < 256; i++) {
    const code = page * 256 + i;
    const x = (i % 16) * gridSize + gridSize / 2;
    const y = Math.floor(i / 16) * gridSize + gridSize / 2 + yOffset;
    let ch;
    if (code === 0) ch = '\u0000';
    else ch = String.fromCharCode(code);
    // 每字符独立绘制，量宽用于 glyph_sizes
    const metrics = ctx.measureText(ch);
    const hasGlyph = metrics && metrics.width > 0 && code !== 0;
    if (hasGlyph && ch !== '\u0000') ctx.fillText(ch, x, y);
  }
}

// 字符像素宽度（1~16，0 表示无字形）；扫描 imageData 实现
function measureGlyphWidth(ctx, x0, y0, gridSize) {
  const img = ctx.getImageData(x0, y0, gridSize, gridSize);
  const { data } = img;
  let max = -1;
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (data[(y * gridSize + x) * 4 + 3] > 0 || data[(y * gridSize + x) * 4] < 128) {
        // 黑字白底：alpha>0 或像素偏暗都算字形
        if (x > max) max = x;
      }
    }
  }
  return max + 1;
}

async function start() {
  if (lock.isStarted) return;
  if (!$('preview_canvas').dataset.fontFamily) { notify(t('uploadFirst')); return; }
  lock.init = true;
  lock.stop = false;
  lock.shouldAbort = false;
  lock.isStarted = true;
  setClassicProgress(0);

  const platform = $('platform').value || 'je';
  const gridSize = Number($('grid_size').value) || 64;
  const fontSize = Number($('font_size').value) || 60;
  const yOffset = Number($('y_offset').value) || 0;
  // classicVersion select 的 value 直接存 pack_format（1.13 前旧版本）
  const version = { label: 'legacy', format: Number($('classicVersion')?.value) || 3 };
  const descFmt = $('desc_format') ? $('desc_format').value : t('descFormat');
  const packNameInput = $('classicPackName') ? $('classicPackName').value.trim() : '';

  const canvas = document.createElement('canvas');
  canvas.width = gridSize * 16;
  canvas.height = gridSize * 16;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const family = $('preview_canvas').dataset.fontFamily;

  const files = [];
  const glyphSizes = new Uint8Array(64 * 1024);

  setStatus('statusStart');
  await new Promise(r => setTimeout(r, 30));

  for (let page = 0; page < PAGES; page++) {
    if (lock.stop || lock.shouldAbort) { lock.isStarted = false; setClassicProgress(null); setStatus(null); return; }

    // 逐页绘制
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    ctx.font = `${fontSize}px "${family}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < 256; i++) {
      const code = page * 256 + i;
      const x = (i % 16) * gridSize + gridSize / 2;
      const y = Math.floor(i / 16) * gridSize + gridSize / 2 + yOffset;
      ctx.fillText(String.fromCharCode(code), x, y);
    }

    // 量宽 + 裁剪出每字符 PNG 数据
    const pageName = platform === 'be' ? `font/glyph_${page.toString(16).toUpperCase().padStart(2, '0')}.png`
      : `assets/minecraft/textures/font/unicode_page_${page.toString(16).padStart(2, '0')}.png`;

    if (platform === 'be' && (page === 0xE0 || page === 0xE1)) {
      // 基岩版跳过 0xE0/0xE1 页
      updateProgress(page, PAGES);
      await nextFrame();
      continue;
    }

    // 裁剪版：先把每字符内容合成到 page png（这里直接整页导出，与 Pen 行为一致：整页 256x256 或按 grid）
    const blob = await canvasToPngBlob(canvas);
    files.push([pageName, blob]);

    // glyph_sizes：JE 需要每字符宽度
    if (platform === 'je') {
      for (let i = 0; i < 256; i++) {
        const gx = (i % 16) * gridSize;
        const gy = Math.floor(i / 16) * gridSize;
        const w = measureGlyphWidth(ctx, gx, gy, gridSize);
        glyphSizes[page * 256 + i] = w > 15 ? 15 : w;
      }
    }

    updateProgress(page, PAGES);
    await nextFrame();
  }

  if (lock.stop || lock.shouldAbort) { lock.isStarted = false; setClassicProgress(null); setStatus(null); return; }

  if (platform === 'je') {
    setStatus('statusStoreSize');
    setClassicProgress(0.98);
    await new Promise(r => setTimeout(r, 30));
    files.push(['assets/minecraft/font/glyph_sizes.bin', new Blob([glyphSizes], { type: 'application/octet-stream' })]);
    setStatus('statusCreateMeta');
    await new Promise(r => setTimeout(r, 30));
    files.push(['pack.mcmeta', buildMcmeta(version, formatDesc(descFmt))]);
  } else {
    setStatus('statusCreateMeta');
    await new Promise(r => setTimeout(r, 30));
    files.push(['manifest.json', buildManifest(packNameInput || fontName, formatDesc(descFmt) || t('defaultDesc'))]);
  }

  // 包图标：自定义上传优先，否则按包名/字体规则生成（BE 用 pack_icon.png）
  const icon = await iconPicker.getIcon();
  if (icon) files.push([platform === 'be' ? 'pack_icon.png' : 'pack.png', icon]);

  setStatus('statusFinish');
  const ext = platform === 'be' ? '.mcpack' : '.zip';
  const fallbackName = `${fontName} x${gridSize}(${fontSize}) ${platform === 'be' ? 'be' : 'je'}`;
  const name = withExt(packNameInput || fallbackName, ext);
  await packZip(files, name);
  setClassicProgress(null);
  setStatus(null);
  lock.isStarted = false;
  notify(t('packGenerated', { name }));
}

function formatDesc(fmt) {
  const gridSize = Number($('grid_size').value) || 64;
  const fontSize = Number($('font_size').value) || 60;
  let i = 0;
  return fmt.replace(/%[sd%]/g, m => {
    if (m === '%%') return '%';
    const v = [fontName, gridSize, fontSize][i++];
    return m === '%s' ? String(v) : String(v);
  });
}

function updateProgress(page, total) {
  // 进度并进按钮文案（页码=码位区域），不再单独显示 Process 状态行
  setClassicProgress((page + 1) / total, `0x${page.toString(16).toUpperCase().padStart(2, '0')}`);
  if (page % 4 === 0) drawPreview(page);
}

function nextFrame() {
  return new Promise(r => setTimeout(r, 0));
}

function canvasToPngBlob(canvas) {
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

// 状态行：仅在生成过程中显示阶段性说明，空闲时隐藏
