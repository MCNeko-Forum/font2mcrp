// 共享：包图标生成。128×128 白底黑字两行：第一行包名/字体名，第二行「字体包」（随语言）。
// 无可用字体或名称时回退 static/img/pack-default.png（MCNeko 字体生成器）。

const SIZE = 128;
const PAD = 10;

// 同一文件只注入一次 @font-face；预览会频繁重绘，WeakMap 避免重复加载
const iconFontCache = new WeakMap();

// 注入上传字体供 canvas 绘制；失败返回 null（改用默认字体绘制）
export async function loadIconFont(file) {
  if (!file) return null;
  if (iconFontCache.has(file)) return iconFontCache.get(file);
  const pending = (async () => {
    try {
      const url = URL.createObjectURL(file);
      const family = `mcfont_icon_${Date.now()}`;
      const face = new FontFace(family, `url(${url})`);
      await face.load();
      document.fonts.add(face);
      return family;
    } catch (e) {
      return null;
    }
  })();
  iconFontCache.set(file, pending);
  return pending;
}

// 按宽度贪心折行：优先在空格/连字符处断，中文按字符断；返回已排入的行与剩余字符
function wrapText(ctx, text, maxWidth, maxLines) {
  const lines = [];
  let line = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (line && ctx.measureText(line + ch).width > maxWidth) {
      // 优先在行内最近的空格/连字符后断开，避免英文单词被拦腰截断
      let cut = -1;
      for (let j = line.length - 1; j > 0; j--) {
        if (line[j] === ' ' || line[j] === '-') { cut = j + 1; break; }
      }
      if (cut > 0) {
        lines.push(line.slice(0, cut).trimEnd());
        line = line.slice(cut) + ch;
      } else {
        lines.push(line);
        line = ch;
      }
      if (lines.length === maxLines) return { lines, rest: line + text.slice(i + 1) };
    } else {
      line += ch;
    }
  }
  if (line) lines.push(line);
  return { lines, rest: '' };
}

export async function createPackIcon({ name, subLabel, fontFamily }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = '#000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const stack = fontFamily ? `"${fontFamily}", sans-serif` : 'sans-serif';

  // 第一行：字号由大到小试；两行时字号上限 32，避免与下方「字体包」太挤
  let chosen = null;
  for (let fs = 40; fs >= 12; fs -= 2) {
    ctx.font = `${fs}px ${stack}`;
    const r = wrapText(ctx, name, SIZE - PAD * 2, 2);
    if (!r.rest && (r.lines.length < 2 || fs <= 32)) { chosen = { fs, lines: r.lines }; break; }
  }
  if (!chosen) {
    ctx.font = `12px ${stack}`;
    const r = wrapText(ctx, name, SIZE - PAD * 2, 2);
    let last = r.lines[r.lines.length - 1];
    while (last && ctx.measureText(last + '…').width > SIZE - PAD * 2) last = last.slice(0, -1);
    r.lines[r.lines.length - 1] = last + '…';
    chosen = { fs: 12, lines: r.lines };
  }

  const lh = chosen.fs * 1.2;
  // 纯 CJK 名称被拆成 3+1 这类不平衡行时，改为对半拆（有空格/连字符的英文名不处理）
  if (chosen.lines.length === 2 && !/[ -]/.test(name)) {
    const n = name.length;
    for (let cut = Math.ceil(n / 2); cut < n; cut++) {
      const a = name.slice(0, cut);
      const b = name.slice(cut);
      if (ctx.measureText(a).width <= SIZE - PAD * 2 && ctx.measureText(b).width <= SIZE - PAD * 2) {
        chosen.lines = [a, b];
        break;
      }
    }
  }
  const startY = 48 - (chosen.lines.length - 1) * lh / 2;
  chosen.lines.forEach((l, i) => ctx.fillText(l, SIZE / 2, startY + i * lh));

  // 第二行：字体包（随语言）
  ctx.font = `18px ${stack}`;
  ctx.fillText(subLabel, SIZE / 2, 106);

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

export async function loadDefaultIcon() {
  const res = await fetch(new URL('../../img/pack-default.png', import.meta.url));
  return res.ok ? res.blob() : null;
}

// 统一入口：有名称即按上传字体绘制，异常或无名称回退默认图片；返回 Blob 或 null
export async function buildPackIcon({ name, subLabel, fontFile }) {
  if (String(name || '').trim()) {
    try {
      const family = await loadIconFont(fontFile);
      return await createPackIcon({ name: String(name).trim(), subLabel, fontFamily: family });
    } catch (e) { /* 落到默认图片 */ }
  }
  try { return await loadDefaultIcon(); } catch (e) { return null; }
}
