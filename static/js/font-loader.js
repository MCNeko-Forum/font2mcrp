// 界面像素字体加载：不用 CSS @font-face 直连，改为手动 fetch + FontFace。
// 请求失败自动重试，最多 10 次；加载成功后不再重复请求；data-font-lang 变化时加载对应区域字形。
(function () {
  var FONT_URLS = {
    FusionPixelJA: 'https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/fusion-pixel-12px-proportional-ja.ttf.woff2',
    FusionPixelHans: 'https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/fusion-pixel-12px-proportional-zh_hans.otf.woff2',
    FusionPixelHant: 'https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/fusion-pixel-12px-proportional-zh_hant.otf.woff2',
    FusionFallbackJA: 'https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/Unifont-JP.woff2',
    FusionFallbackHans: 'https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/Unifont.woff2',
    FusionFallbackHant: 'https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/Unifont-T.woff2'
  };
  var MAX_ATTEMPTS = 10;
  var TIMEOUT = 15000;
  var RETRY_DELAY = 1000;
  var states = {};

  async function attemptLoad(family) {
    for (var attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        var controller = new AbortController();
        var timer = setTimeout(function () { controller.abort(); }, TIMEOUT);
        var buffer;
        try {
          var res = await fetch(FONT_URLS[family], { signal: controller.signal });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          buffer = await res.arrayBuffer();
        } finally {
          clearTimeout(timer);
        }
        var face = new FontFace(family, buffer, { display: 'swap' });
        await face.load();
        document.fonts.add(face);
        states[family] = 'loaded';
        return;
      } catch (err) {
        if (attempt === MAX_ATTEMPTS) {
          states[family] = 'failed';
          console.warn('字体加载失败（已请求 ' + MAX_ATTEMPTS + ' 次）：' + family, err);
          return;
        }
        await new Promise(function (r) { setTimeout(r, RETRY_DELAY); });
      }
    }
  }

  function loadFont(family) {
    if (states[family]) return;
    states[family] = 'loading';
    attemptLoad(family);
  }

  // 与 style.css 中 --fusion-pixel-font 的按语言字形规则保持一致
  function fontsForLang(lang) {
    if (lang === 'ja' || lang === 'ja_cn') return ['FusionPixelJA', 'FusionFallbackJA'];
    if (lang === 'zh_hant' || lang === 'yue' || lang === 'lzh') return ['FusionPixelHant', 'FusionFallbackHant'];
    return ['FusionPixelHans', 'FusionFallbackHans'];
  }
  function loadCurrentFonts() {
    fontsForLang(document.documentElement.dataset.fontLang || '').forEach(loadFont);
  }
  loadCurrentFonts();
  new MutationObserver(loadCurrentFonts).observe(document.documentElement, { attributes: true, attributeFilter: ['data-font-lang'] });
})();
