# Minecraft 字體資源包生成器

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | **粵語** | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**線上使用**：<https://www.mcneko.com/tools/fontpack>

一個純前端嘅《Minecraft》字體資源包生成工具：喺瀏覽器上傳字體檔案，填好參數，一鍵匯出 Java 版或者基岩版可以直接用嘅字體資源包（`.zip` / `.mcpack`），唔使裝任何程式，亦都唔會將字體上傳去伺服器。

## 功能

- **兩種模式** — 頂部標籤頁切換「Java 版 1.13+」（ttf 提供器）同「Java 版 1.13- / 基岩版」（點陣字體），喺同一頁面搞掂。
- **多格式字體** — 支援 ttf、otf、woff、woff2；woff/woff2 自動轉做 ttf，Java 1.20.5+ 嘅 otf 都會自動轉做 ttf。
- **全版本覆蓋** — 遊戲版本可以揀 1.13 ～ 26.3，自動寫入對應版本嘅 `pack.mcmeta`（1.21.9+ 用新格式 `min_format`/`max_format`，舊版本用 `pack_format` + `supported_formats`），唔會彈「損壞 / 唔相容」提示。
- **自動包圖示** — 冇上傳圖示就按「包名 → 字體名」用上傳嘅字體畫白底黑字圖示（第一行名稱，第二行「字體包」），參數一改即刻更新；亦都可以撳一下或者拖張圖入嚟自訂（自動轉 PNG）。
- **包名同描述自訂** — 可以自訂下載檔名（基岩版同時當遊戲內包名）同資源包描述。
- **點陣模式匯出** — 逐頁畫 256 頁字元：Java 版 1.13 前生成 `unicode_page_*.png` + `glyph_sizes.bin`，基岩版生成 `glyph_XX.png` + `manifest.json`（`.mcpack`）。
- **12 種介面語言** — 簡體中文、梗體中文、繁體中文、粵語、文言、日本語、한국어、English、Русский、Bahasa Indonesia、Deutsch 等等，切換即時生效。
- **生成進度同取消** — 轉換同打包嗰陣按鈕上會顯示進度同碼位頁碼，確認之後可以取消。

## 使用方法

1. 用瀏覽器打開頁面（要 https 或者 localhost 環境）。
2. 揀輸出模式：
   - 「Java 版 1.13+」：適合 1.13 及以上嘅 Java 版；
   - 「Java 版 1.13- / 基岩版」：適合 1.13 以前嘅 Java 版，喺面板入面再揀「基岩版」就匯出 `.mcpack`。
3. 將字體檔案拖去上傳區，或者撳上傳區揀檔案。
4. 按需要填參數（遊戲版本、偏移、大細、解像度等等），可以自訂包名、描述同包圖示。
5. 撳「撳呢度生成！」，等進度跑完就會自動下載資源包。
6. 安裝去遊戲：
   - Java 版：將 `.zip` 放入 `.minecraft/resourcepacks`，喺「選項 → 資源包」入面啟用；
   - 基岩版：雙擊 `.mcpack` 匯入，或者喺遊戲內「設定 → 全域資源」入面啟用。

## 本地開發

```powershell
npm install
npm run dev   # 啟動 https://localhost:9665 同 http://localhost:9664（HTTP 按主機名跳轉 HTTPS）
```

本地 HTTPS 要證書，預設讀取：

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

用瀏覽器打開 `https://localhost:9665/` 就得（第一次要去信任本地證書）。如果證書唔存在，伺服器會自動退化做只有 HTTP，改用 <http://localhost:9664/> 訪問。個專案亦都可以直接部署去任何靜態伺服器，唔使 Node 運行時。

## 技術棧

- [MDUI 2](https://www.mdui.org/) — Material Design 3 組件庫（CDN）
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — 本地自託管，負責打包同下載
- wawoff2（WASM）+ fonteditor-core — 喺 Web Worker 入面完成 woff/woff2 解壓同 otf→ttf 轉換（CDN 載入）
- 原生 HTML + CSS + ES Module，唔使構建；瀏覽器基線 Chrome 85+ / Firefox 79+ / Safari 14.1+

## 相關連結

- 參考專案：FontCraft（作者 devbobcorn）<https://codepen.io/devbobcorn/full/YzZMZvV>

## 授權條款

呢個專案基於 [MIT License](../LICENSE) 開源。
