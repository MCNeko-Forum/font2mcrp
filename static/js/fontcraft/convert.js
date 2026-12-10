// 字体转换模块：woff/woff2/otf → ttf（sfnt），按游戏版本自动处理。
// 实际解码在 convert-worker.js（Web Worker）中进行，避免大字体阻塞主线程：
//   - woff/woff2 用 wawoff2（Google woff2 的 WASM 编译版），解压产物直接是 ttf
//   - otf（1.20.5+ 需转 ttf）用 opentype.js parse + serialize
// 主线程只负责起 Worker、传 ArrayBuffer、等待结果。

let seq = 0;
const pending = new Map();

function worker() {
  if (!worker._w) {
    const w = new Worker(new URL('./convert-worker.js', import.meta.url));
    w.onmessage = e => {
      const { id, ok, out, err } = e.data;
      const p = pending.get(id);
      if (!p) return;
      pending.delete(id);
      ok ? p.resolve(out) : p.reject(new Error(err));
    };
    w.onerror = () => {
      pending.forEach(p => p.reject(new Error('worker error')));
      pending.clear();
      worker._w = null;
    };
    worker._w = w;
  }
  return worker._w;
}

export const FONT_EXTS = ['ttf', 'otf', 'woff', 'woff2'];

export function fontExtOf(name) {
  const m = /\.([a-z0-9]+)$/i.exec(name || '');
  return m ? m[1].toLowerCase() : '';
}

export function isFontFile(name) {
  return FONT_EXTS.includes(fontExtOf(name));
}

// mode: 'ttf-only'（1.13~1.20.4，woff 转 ttf、otf 原样）| 'all-to-ttf'（1.20.5+，全部转 ttf）
// onProgress(optional): (frac: number) => void，0~1，目前粗粒度（开始/完成）
export async function convertFont(file, mode, onProgress) {
  const ext = fontExtOf(file.name);
  if (!ext) throw new Error('unsupported');

  if (ext === 'ttf') return file;
  if (mode === 'ttf-only' && ext === 'otf') return file; // 旧版支持 otf 原样打包
  if (ext === 'otf' || ext === 'woff' || ext === 'woff2') return toTtf(file, ext, mode, onProgress);
  throw new Error('unsupported');
}

async function toTtf(file, ext, mode, onProgress) {
  const buf = await file.arrayBuffer();
  onProgress?.(0.1);
  const id = ++seq;
  const w = worker();
  const out = await new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    w.postMessage({ id, ext, mode, buf }, [buf]);
  });
  onProgress?.(0.8);
  return new File([out], file.name.replace(/\.[a-z0-9]+$/i, '.ttf'), { type: 'font/ttf' });
}
