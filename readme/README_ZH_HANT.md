# Minecraft 字型資源包產生器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | **繁體中文** | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**線上使用**：<https://www.mcneko.com/tools/fontpack>

一個純前端的《Minecraft》字型資源包產生工具：在瀏覽器上傳字型檔案，填好參數，一鍵匯出 Java 版或基岩版可直接使用的字型資源包（`.zip` / `.mcpack`），無需安裝任何程式，也不會把字型上傳到伺服器。

## 功能特色

- **兩種模式** — 頂部分頁切換「Java 版 1.13+」（ttf 提供者）與「Java 版 1.13- / 基岩版」（點陣字型），在單一頁面內完成。
- **多格式字型** — 支援 ttf、otf、woff、woff2；woff/woff2 自動轉換為 ttf，Java 1.20.5+ 的 otf 也會自動轉成 ttf。
- **全版本涵蓋** — 遊戲版本可選 1.13 ～ 26.3，自動寫入對應版本的 `pack.mcmeta`（1.21.9+ 使用 `min_format`/`max_format` 新格式，舊版本使用 `pack_format` + `supported_formats`），不會跳出「損壞 / 不相容」提示。
- **自動包圖示** — 未上傳圖示時依「包名 → 字型名」用上傳的字型繪製白底黑字圖示（第一行名稱，第二行「字型包」），並隨參數即時更新；也可點擊或拖放任意圖片自訂（自動轉 PNG）。
- **包名與描述自訂** — 可自訂下載檔名（基岩版同時作為遊戲內包名）與資源包描述。
- **點陣模式匯出** — 逐頁繪製 256 頁字元：Java 版 1.13 前產生 `unicode_page_*.png` + `glyph_sizes.bin`，基岩版產生 `glyph_XX.png` + `manifest.json`（`.mcpack`）。
- **12 種介面語言** — 簡體中文、梗體中文、繁體中文、粵語、文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch 等，切換即時生效。
- **產生進度與取消** — 轉換與封裝過程會在按鈕上顯示進度與碼位頁碼，可二次確認後取消。

## 使用方法

1. 用瀏覽器開啟頁面（需 https 或 localhost 環境）。
2. 選擇輸出模式：
   - 「Java 版 1.13+」：適合 1.13 及以上的 Java 版；
   - 「Java 版 1.13- / 基岩版」：適合 1.13 以前的 Java 版，面板內再選「基岩版」即匯出 `.mcpack`。
3. 把字型檔案拖放到上傳區，或點擊上傳區選擇檔案。
4. 依需求填寫參數（遊戲版本、偏移、大小、解析度等），可自訂包名、描述與包圖示。
5. 點擊「點此產生！」，等待進度完成後自動下載資源包。
6. 安裝到遊戲：
   - Java 版：把 `.zip` 放進 `.minecraft/resourcepacks`，在「選項 → 資源包」中啟用；
   - 基岩版：雙擊 `.mcpack` 匯入，或在遊戲內「設定 → 全域資源」中啟用。

## 本地開發

```powershell
npm install
npm run dev   # 啟動 https://localhost:9665 與 http://localhost:9664（HTTP 按主機名稱跳轉 HTTPS）
```

本地 HTTPS 需要憑證，預設讀取：

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

瀏覽器開啟 `https://localhost:9665/` 即可（首次造訪需信任本地憑證）。如果憑證不存在，伺服器會自動退化為僅 HTTP，改用 <http://localhost:9664/> 存取即可。專案也可直接部署到任意靜態伺服器，無需 Node 執行環境。

## 技術棧

- [MDUI 2](https://www.mdui.org/) — Material Design 3 元件庫（CDN）
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — 本地自託管，負責封裝與下載
- wawoff2（WASM）+ fonteditor-core — 在 Web Worker 中完成 woff/woff2 解壓縮與 otf→ttf 轉換（CDN 載入）
- 原生 HTML + CSS + ES Module，無建置步驟；瀏覽器基線 Chrome 85+ / Firefox 79+ / Safari 14.1+

## 相關連結

- 參考專案：FontCraft（作者 devbobcorn）<https://codepen.io/devbobcorn/full/YzZMZvV>

## 授權條款

本專案基於 [MIT License](../LICENSE) 開源。
