// 共享组包模块：mcmeta/manifest 生成、zip/mcpack 打包与下载。

import { t } from '../i18n/i18n.js';

export const VERSIONS = [
  { label: '26.4 ~ 26.4.1', format: 104, split: [104, 0] },
  { label: '26.3', format: 97, split: [97, 1] },
  { label: '26.2', format: 88 },
  { label: '26.1 ~ 26.1.2', format: 84 },
  { label: '1.21.11', format: 75 },
  { label: '1.21.9 ~ 1.21.10', format: 69, split: [69, 0] },
  { label: '1.21.7 ~ 1.21.8', format: 64 },
  { label: '1.21.6', format: 63 },
  { label: '1.21.5', format: 55 },
  { label: '1.21.4', format: 46 },
  { label: '1.21.2 ~ 1.21.3', format: 42 },
  { label: '1.21 ~ 1.21.1', format: 34 },
  { label: '1.20.5 ~ 1.20.6', format: 32 },
  { label: '1.20.3 ~ 1.20.4', format: 22 },
  { label: '1.20.2', format: 18 },
  { label: '1.20 ~ 1.20.1', format: 15 },
  { label: '1.19.4', format: 13 },
  { label: '1.19.3', format: 12 },
  { label: '1.19 ~ 1.19.2', format: 9 },
  { label: '1.18 ~ 1.18.2', format: 8 },
  { label: '1.17 ~ 1.17.1', format: 7 },
  { label: '1.16.2 ~ 1.16.5', format: 6 },
  { label: '1.15 ~ 1.16.1', format: 5 },
  { label: '1.13 ~ 1.14.4', format: 4 }
];

// 1.20.5（格式 32）起 Java 版不再支持 otf
export function versionSupportsOtf(v) { return v.format < 32; }

// 1.21.9（格式 69）起 mcmeta 改用 min_format/max_format，supported_formats 已被移除
export function versionUsesModernFormat(v) { return v.format >= 69; }

export function buildMcmeta(version, description) {
  const latestMax = VERSIONS[0].split || [VERSIONS[0].format, 0];
  const pack = {};
  if (versionUsesModernFormat(version)) {
    // 1.21.9+：只写 min_format/max_format。写成 pack_format 单值或再带 supported_formats
    // 都会被游戏标记为「损坏」（虽仍能加载），因此这两个旧字段一律不写
    pack.min_format = [version.format, 0];
    pack.max_format = latestMax;
  } else {
    // 旧版本读 pack_format（1.13~1.20.1）与 supported_formats（1.20.2~1.21.8）；
    // 同时带上 min_format/max_format，否则同一个包在 1.21.9+ 会被判「损坏」
    pack.pack_format = version.format;
    pack.supported_formats = { min_inclusive: 4, max_inclusive: VERSIONS[0].format };
    pack.min_format = [version.format, 0];
    pack.max_format = latestMax;
  }
  pack.description = description;
  return JSON.stringify({ pack }, null, 2);
}

export function uuidv4() {
  // crypto.randomUUID 需 Chrome 92+；按基线要求用 getRandomValues 自实现
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// 基岩版 manifest：header 里的 description 会显示在游戏内资源包名称下方
export function buildManifest(fontName, description) {
  const header = { name: fontName || t('zipSuffix') };
  if (description) header.description = description;
  header.uuid = uuidv4();
  header.version = [1, 0, 0];
  header.min_engine_version = [0, 0, 1];
  return JSON.stringify({
    format_version: 1,
    header,
    modules: [
      { type: 'resources', uuid: uuidv4(), version: [1, 0, 0] }
    ]
  }, null, 2);
}

let jszipLoaded = null;
function loadJSZip() {
  if (!jszipLoaded) {
    jszipLoaded = new Promise((resolve, reject) => {
      if (typeof window.JSZip === 'function') { resolve(window.JSZip); return; }
      const s = document.createElement('script');
      s.src = new URL('../../vendor/jszip/jszip.min.js', import.meta.url).href;
      s.onload = () => resolve(window.JSZip);
      s.onerror = () => reject(new Error('JSZip load failed'));
      document.head.appendChild(s);
    });
  }
  return jszipLoaded;
}

export async function packZip(files, name) {
  const JSZip = await loadJSZip();
  const zip = new JSZip();
  for (const [path, data] of files) {
    // JSZip 不接受 Blob，统一转 ArrayBuffer；字符串/TypedArray 原样
    if (typeof Blob !== 'undefined' && data instanceof Blob) {
      zip.file(path, await data.arrayBuffer());
    } else {
      zip.file(path, data);
    }
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  saveBlob(blob, name);
}

export function saveBlob(blob, name) {
  // FileSaver 惯例；window.saveAs 由 filesaver 提供，缺失时退回 a[download]
  if (typeof window.saveAs === 'function') { window.saveAs(blob, name); return; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

// 生成下载文件名：用户自定义包名优先，已带同名扩展名时不重复添加
export function withExt(base, ext) {
  const name = String(base || '').trim() || 'font';
  return name.toLowerCase().endsWith(ext.toLowerCase()) ? name : name + ext;
}

export function dataURLtoBlob(dataURL) {
  const [head, body] = dataURL.split(',');
  const mime = head.match(/:(.*?);/)[1];
  const bin = atob(body);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

// 描述格式化（Classic descFormat：%s 字体名、%d 网格、%d 字号），不引 sprintf 库
export function formatDesc(fmt, args) {
  let i = 0;
  return fmt.replace(/%[sd%]/g, m => {
    if (m === '%%') return '%';
    const v = args[i++];
    return m === '%s' ? String(v) : String(Math.round(Number(v)));
  });
}
