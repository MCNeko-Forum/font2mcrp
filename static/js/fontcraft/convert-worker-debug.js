// 调试用 worker：分阶段报告 parse / serialize 结果
importScripts('https://cdn.jsdmirror.com/npm/opentype.js@1.3.4/dist/opentype.min.js');

self.onmessage = e => {
  const { buf, mode } = e.data;
  try {
    const font = self.opentype.parse(buf);
    const numGlyphs = font.numGlyphs;
    if (mode === 'probe') {
      // 逐 glyph 检查：glyph.path.commands 数量 & toBuffer 单 glyph
      let maxCmds = 0, maxIdx = 0;
      for (let i = 0; i < Math.min(numGlyphs, 1000); i++) {
        const c = font.glyphs.get(i).path.commands.length;
        if (c > maxCmds) { maxCmds = c; maxIdx = i; }
      }
      // 尝试单 glyph 序列化
      let singleOk = false, singleErr = null;
      try {
        font.glyphs.get(1).path.toFunction; // noop probe
        singleOk = true;
      } catch (err) { singleErr = String(err); }
      self.postMessage({ numGlyphs, maxCmds, maxIdx, singleOk });
      return;
    }
    const t1 = performance.now();
    let outLen = 0, serErr = null;
    try {
      const out = font.toArrayBuffer();
      outLen = out.byteLength;
    } catch (err) { serErr = String(err); }
    self.postMessage({ numGlyphs, parseMs: Math.round(t1), outLen, serErr });
  } catch (err) {
    self.postMessage({ parseErr: String(err) });
  }
};
