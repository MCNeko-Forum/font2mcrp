// FontCraft 模式：Java 1.13+ ttf 资源包生成。

import { t, onLanguageChange } from '../i18n/i18n.js';
import { notify, readAsDataURL } from '../core/dom.js';
import { setupUpload } from '../upload/upload.js';
import { buildMcmeta, packZip, withExt, VERSIONS, versionSupportsOtf } from '../pack/pack.js';
import { createIconPicker } from '../ui/pack-icon.js';
import { convertFont, isFontFile, fontExtOf } from './convert.js';

const state = {
  fontFile: null,      // 原始上传文件
  fontData: null,      // 转换后的 ttf File
  fontName: '',
  fallbacks: [],       // [{ file, name }] 回退字体（已转 ttf）
  generating: false
};

// 包图标预览：自定义上传优先，未上传时按包名/字体实时生成
let iconPicker = null;

export function initFontcraft() {
  const uploadArea = document.getElementById('modern-upload');
  const versionSelect = document.getElementById('mcVersion');
  const genBtn = document.getElementById('modernGenerate');
  const cancelBtn = document.getElementById('modernCancel');
  const packNameField = document.getElementById('modernPackName');

  // 版本下拉：倒序、最新默认
  versionSelect.innerHTML = VERSIONS.map((v, i) =>
    `<mdui-menu-item value="${i}">${v.label}</mdui-menu-item>`
  ).join('');
  versionSelect.value = '0';

  iconPicker = createIconPicker({
    preview: document.getElementById('modernIconPreview'),
    image: document.getElementById('modernIconImg'),
    input: document.getElementById('modernIconInput'),
    getMeta: () => ({
      name: (packNameField.value || '').trim() || state.fontName || (state.fontFile && state.fontFile.name) || '',
      subLabel: t('zipSuffix'),
      fontFile: state.fontFile
    })
  });
  iconPicker.refresh();
  packNameField.addEventListener('input', () => iconPicker.refresh(200));
  onLanguageChange(() => iconPicker.refresh());

  setupUpload(uploadArea, file => {
    if (!isFontFile(file.name)) { notify(t('invalidFont')); return; }
    state.fontFile = file;
    state.fontName = file.name.replace(/\.[a-z0-9]+$/i, '');
    // 上传成功反馈：把上传区文字换成文件名
    uploadArea.querySelector('p').textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    iconPicker.refresh();
  });

  genBtn.addEventListener('click', () => generate().catch(reason => notify(String(reason.message || reason))));

  // 取消：二次确认后中断当前生成（Worker 无法强杀解码，改为丢弃结果并复位 UI）。
  // mdui.confirm：确认 resolve、其他方式关闭 reject，需 catch 避免未处理 rejection
  cancelBtn.addEventListener('click', () => {
    if (!state.generating) return;
    mdui.confirm({
      headline: t('cancelConfirmTitle'),
      description: t('cancelConfirmDesc'),
      confirmText: t('cancelYes'),
      cancelText: t('cancelNo')
    }).then(() => abortGeneration()).catch(() => {});
  });
}

// 生成中状态与进度展示；detail 为可选的阶段/页码说明，拼在百分比后
function setProgress(frac, detail) {
  const btn = document.getElementById('modernGenerate');
  const cancel = document.getElementById('modernCancel');
  if (frac == null) {
    // 复位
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

let abortFlag = false;
function abortGeneration() {
  abortFlag = true;
  state.generating = false;
  setProgress(null);
  notify(t('cancelled'));
}

export async function generate() {
  const { fontFile } = state;
  if (!fontFile) { notify(t('uploadFirst')); return; }
  if (state.generating) return;

  const version = VERSIONS[Number(document.getElementById('mcVersion').value) || 0];
  const shiftL = Number(document.getElementById('shiftL').value) || 0;
  const shiftD = Number(document.getElementById('shiftD').value) || 0;
  const size = Number(document.getElementById('fontSize').value) || 9;
  const oversample = Number(document.getElementById('oversample').value) || 4;
  const desc = document.getElementById('packDesc')?.value || t('defaultDesc');

  state.generating = true;
  abortFlag = false;
  setProgress(0.05);
  try {
    // 按版本决定转换模式
    const mode = versionSupportsOtf(version) ? 'ttf-only' : 'all-to-ttf';
    const fontData = await convertFont(fontFile, mode, frac => {
      if (abortFlag) throw new Error('cancelled');
      setProgress(0.05 + frac * 0.65, t('progressConvert'));
    });
    if (abortFlag) return;

    setProgress(0.75, t('progressMeta'));
    const packNameInput = document.getElementById('modernPackName')?.value.trim() || '';
    const files = [];
    files.push(['pack.mcmeta', buildMcmeta(version, desc)]);
    // 包图标：自定义上传优先，否则按包名/字体规则生成
    const icon = await iconPicker.getIcon();
    if (icon) files.push(['pack.png', icon]);

  const ext = fontExtOf(fontData.name); // 转换后恒为 ttf（或旧版 otf 原样）
  const fileExt = ext === 'ttf' || ext === 'otf' ? ext : 'ttf';
  files.push(['assets/minecraft/font/default.json', JSON.stringify({
    providers: [
      {
        type: 'ttf',
        file: `minecraft:custom.${fileExt}`,
        shift: [shiftL, shiftD],
        size,
        oversample
      },
      // 回退字体 providers：主字体之后依次排列
      ...state.fallbacks.map((f, i) => ({
        type: 'ttf',
        file: `minecraft:fallback${i}.ttf`,
        shift: [0, 0],
        size,
        oversample
      }))
    ]
  }, null, 2)]);
    files.push([`assets/minecraft/font/custom.${fileExt}`, fontData]);
    state.fallbacks.forEach((f, i) => files.push([`assets/minecraft/font/fallback${i}.ttf`, f.file]));

    setProgress(0.85, t('progressZip'));
    const name = withExt(packNameInput || `${state.fontName}${t('zipSuffix')}`, '.zip');
    await packZip(files, name);
    if (!abortFlag) {
      setProgress(null);
      notify(t('packGenerated', { name }));
    }
  } catch (e) {
    if (!abortFlag) notify(String(e.message || e));
  } finally {
    state.generating = false;
    if (!abortFlag) setProgress(null);
  }
}

export function addFallback(file) {
  if (!isFontFile(file.name)) { notify(t('invalidFont')); return; }
  state.fallbacks.push({ file, name: file.name });
}

export function getState() { return state; }
