# 我的世界字体资源包整活器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | **梗体中文** | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**在线使用**：<https://www.mcneko.com/tools/fontpack>

一个纯前端的《我的世界》字体资源包生成工具：在浏览器里把字体文件拖进来，参数填一填，一键导出 Java 版或者基岩版能直接用的字体资源包（`.zip` / `.mcpack`），啥都不用装，字体也不会传到服务器上去。

## 功能特性

- **两种模式** — 顶部 tab 切「Java版 1.13+」（ttf 提供器）和「Java版 1.13- / 基岩版」（位图字体），一个页面全搞定。
- **啥格式字体都吃** — ttf、otf、woff、woff2 都支持；woff/woff2 自动转 ttf，Java 1.20.5+ 的 otf 也会自动转成 ttf。
- **版本全覆盖** — 游戏版本从 1.13 到 26.3 随便选，自动写对应版本的 `pack.mcmeta`（1.21.9+ 用新格式 `min_format`/`max_format`，老版本用 `pack_format` + `supported_formats`），绝不会弹「损坏 / 不兼容」的提示。
- **自动整包图标** — 没传图标就按「包名 → 字体名」用上传的字体画个白底黑字图标（第一行名称，第二行「字体包」），参数一改立马刷新；也可以点一下或者拖张图进来自定义（自动转 PNG）。
- **包名和描述随便改** — 下载文件名（基岩版同时当游戏内包名）和资源包描述都能自定义。
- **位图模式导出** — 逐页画 256 页字符：Java 版 1.13 前生成 `unicode_page_*.png` + `glyph_sizes.bin`，基岩版生成 `glyph_XX.png` + `manifest.json`（`.mcpack`）。
- **12 种界面语言** — 简体中文、梗体中文、繁體中文、粵語、文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch 等等，切一下立马生效。
- **生成进度能取消** — 转换和打包的时候按钮上会显示进度和码位页码，确认之后还能取消。

## 使用方法

1. 用浏览器打开页面（得是 https 或者 localhost 环境）。
2. 选输出模式：
   - 「Java版 1.13+」：适合 1.13 及以上的 Java 版；
   - 「Java版 1.13- / 基岩版」：适合 1.13 以前的 Java 版，面板里再选「基岩版」就导出 `.mcpack`。
3. 把字体文件拖到上传区，或者点上传区选文件。
4. 按需填参数（游戏版本、偏移、大小、分辨率等等），还能自定义包名、描述和包图标。
5. 点「点此生成！」，等进度条跑完就自动下载资源包。
6. 装进游戏：
   - Java 版：把 `.zip` 丢进 `.minecraft/resourcepacks`，在「选项 → 资源包」里启用；
   - 基岩版：双击 `.mcpack` 导入，或者在游戏内「设置 → 全局资源」里启用。

## 本地开发

```powershell
npm install
npm run dev   # 启动 https://localhost:9665 和 http://localhost:9664（HTTP 按主机名跳转 HTTPS）
```

本地 HTTPS 要证书，默认读取：

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

浏览器打开 `https://localhost:9665/` 就行（第一次访问得信任本地证书）。如果证书不存在，服务器会自动退化成只有 HTTP，改用 <http://localhost:9664/> 访问即可。项目也能直接部署到任意静态服务器，不需要 Node 运行时。

## 技术栈

- [MDUI 2](https://www.mdui.org/) — Material Design 3 组件库（CDN）
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — 本地自托管，负责打包和下载
- wawoff2（WASM）+ fonteditor-core — 在 Web Worker 里完成 woff/woff2 解压和 otf→ttf 转换（CDN 加载）
- 原生 HTML + CSS + ES Module，不用构建；浏览器基线 Chrome 85+ / Firefox 79+ / Safari 14.1+

## 相关链接

- 参考项目：FontCraft（作者 devbobcorn）<https://codepen.io/devbobcorn/full/YzZMZvV>

## 许可证

本项目基于 [MIT License](../LICENSE) 开源。
