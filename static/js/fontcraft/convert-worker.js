// 字体转换 Worker：otf/woff/woff2 → ttf。
// otf 的 CFF 解析 / TrueType 序列化与 woff2 的 WASM 解码都可能耗时数秒，
// 放主线程会卡死 UI，因此全部移入 Worker（importScripts 加载 CDN 脚本）。
//
// OTTO（CFF outline）→ TrueType（glyf）复用现成库 fonteditor-core：
//   Font.read(buf, {type:'otf'}) 内置 CFF→ttf object（含三次→二次曲线转换），
//   Font.write({type:'ttf'}) 内置 TrueType sfnt 序列化（逐 glyph 循环，无爆栈问题）。
// 其 lib/ 是 CommonJS，classic Worker 用不了；改用 jsDelivr /+esm 打包版，
// fetch 后剥掉 export 语句再用 blob URL importScripts（FF 79 不支持 module worker）。
// woff/woff2 仍用 wawoff2（解压产物本身就是合法 ttf，无需二次处理）。

const FONTEDITOR_URL = 'https://cdn.jsdmirror.com/npm/fonteditor-core@2.4.1/+esm';
const WAWOFF2_URL = 'https://cdn.jsdmirror.com/npm/wawoff2@2.0.0/build/decompress_binding.js';

let feFont = null;
let woff2Mod = null;

async function loadFonteditor() {
  if (feFont) return feFont;
  const res = await fetch(FONTEDITOR_URL);
  if (!res.ok) throw new Error('fonteditor load failed: ' + res.status);
  let src = await res.text();
  // 从 export{Ut as Font,oo as default,ft as woff2} 里取出 Font 的内部变量名，
  // 剥掉 export 后把类挂到 self 上（classic worker 无法感知 ESM 导出）
  const m = src.match(/export\{([^}]*)\}/);
  if (!m) throw new Error('fonteditor export not found');
  const fontVar = m[1].split(',').map(s => s.trim())
    .find(s => /as\s+Font$/.test(s)).split(/\s+as\s+/)[0];
  src = src
    .replace(m[0], '')
    .replace(/typeof exports<"u"&&\(module\.exports=[^)]*\)\);?/, '')
    // SVG 解析兜底 require("@xmldom/xmldom")，worker 里用不到，替换掉避免报错
    .replace(/require\("@xmldom\/xmldom"\)/g, '{ DOMParser: null }');
  src += `\nself.__FEFont = ${fontVar};`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  try { importScripts(url); } finally { URL.revokeObjectURL(url); }
  feFont = self.__FEFont;
  return feFont;
}

function loadWawoff2() {
  if (woff2Mod) return Promise.resolve(woff2Mod);
  return new Promise((resolve, reject) => {
    try {
      importScripts(WAWOFF2_URL);
      Module.onRuntimeInitialized = () => { woff2Mod = Module; resolve(Module); };
    } catch (e) { reject(e); }
  });
}

self.onmessage = async e => {
  const { id, ext, buf, mode } = e.data;
  try {
    let out;
    if (ext === 'woff' || ext === 'woff2') {
      const mod = await loadWawoff2();
      out = mod.decompress(new Uint8Array(buf));
      if (!out || !out.length) throw new Error('woff decode failed');
      out = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
    } else if (ext === 'otf' && mode === 'all-to-ttf') {
      const sig = new Uint8Array(buf.slice(0, 4));
      const isTrue = sig[0] === 0 && sig[1] === 1 && sig[2] === 0 && sig[3] === 0;
      if (isTrue) {
        out = buf; // 已是 TrueType outline，原样
      } else {
        const Font = await loadFonteditor();
        const font = new Font().read(buf, { type: 'otf' });
        out = font.write({ type: 'ttf' });
      }
    } else {
      out = buf; // ttf / 旧版 otf 原样
    }
    const transfer = out instanceof ArrayBuffer ? [out] : [];
    self.postMessage({ id, ok: true, out }, transfer);
  } catch (err) {
    self.postMessage({ id, ok: false, err: String(err.message || err) });
  }
};
