# 我的世界字体资源包生成器

[English](../README.md) | **简体中文** | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**在线使用**：<https://www.mcneko.com/tools/fontpack>

一个纯前端的《我的世界》字体资源包生成工具：在浏览器里上传字体文件，填好参数，一键导出 Java 版或基岩版可直接使用的字体资源包（`.zip` / `.mcpack`），无需安装任何程序，也不会把字体上传到服务器。

## 功能特性

- **两种模式** — 顶部 tab 切换「Java版 1.13+」（ttf 提供器）与「Java版 1.13- / 基岩版」（位图字体），单页面内完成。
- **多格式字体** — 支持 ttf、otf、woff、woff2；woff/woff2 自动转换为 ttf，Java 1.20.5+ 的 otf 也会自动转成 ttf。
- **全版本覆盖** — 游戏版本可选 1.13 ~ 26.4，自动写入对应版本的 `pack.mcmeta`（1.21.9+ 使用 `min_format`/`max_format` 新格式，旧版本使用 `pack_format` + `supported_formats`），不弹「损坏 / 不兼容」提示。
- **自动包图标** — 未上传图标时按「包名 → 字体名」用上传字体绘制白底黑字图标（第一行名称，第二行「字体包」），并随参数实时刷新；也可点击或拖放任意图片自定义（自动转 PNG）。
- **包名与描述自定义** — 可自定义下载文件名（基岩版同时作为游戏内包名）与资源包描述。
- **位图模式导出** — 逐页绘制 256 页字符：Java 版 1.13 前生成 `unicode_page_*.png` + `glyph_sizes.bin`，基岩版生成 `glyph_XX.png` + `manifest.json`（`.mcpack`）。
- **12 种界面语言** — 简体中文、梗体中文、繁體中文、粵語、文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch 等，切换即时生效。
- **生成进度与取消** — 转换与打包过程在按钮上显示进度和码位页码，可二次确认后取消。

## 使用方法

1. 用浏览器打开页面（需 https 或 localhost 环境）。
2. 选择输出模式：
   - 「Java版 1.13+」：适合 1.13 及以上的 Java 版；
   - 「Java版 1.13- / 基岩版」：适合 1.13 以前的 Java 版，面板内再选「基岩版」即导出 `.mcpack`。
3. 把字体文件拖放到上传区，或点击上传区选择文件。
4. 按需填写参数（游戏版本、偏移、大小、分辨率等），可自定义包名、描述与包图标。
5. 点击「点此生成！」，等待进度完成后自动下载资源包。
6. 安装到游戏：
   - Java 版：把 `.zip` 放进 `.minecraft/resourcepacks`，在「选项 → 资源包」中启用；
   - 基岩版：双击 `.mcpack` 导入，或在游戏内「设置 → 全局资源」中启用。

## 本地开发

```powershell
npm install
npm run dev   # 启动 https://localhost:9665 与 http://localhost:9664（HTTP 按主机名跳转 HTTPS）
```

本地 HTTPS 需要 证书，默认读取：

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

浏览器打开 `https://localhost:9665/` 即可（首次访问需信任本地证书）。如果证书不存在，服务器会自动退化为仅 HTTP，改用 <http://localhost:9664/> 访问即可。项目也可直接部署到任意静态服务器，无需 Node 运行时。

## 技术栈

- [MDUI 2](https://www.mdui.org/) — Material Design 3 组件库（CDN）
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — 本地自托管，负责打包与下载
- wawoff2（WASM）+ fonteditor-core — 在 Web Worker 中完成 woff/woff2 解压与 otf→ttf 转换（CDN 加载）
- 原生 HTML + CSS + ES Module，无构建步骤；浏览器基线 Chrome 85+ / Firefox 79+ / Safari 14.1+

## 相关链接

- 参考项目：FontCraft（作者 devbobcorn）<https://codepen.io/devbobcorn/full/YzZMZvV>

## 许可证

本项目基于 [MIT License](../LICENSE) 开源。
