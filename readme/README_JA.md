# Minecraft フォントリソースパック作成ツール

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | **日本語** | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**オンラインデモ**：<https://www.mcneko.com/tools/fontpack>

純フロントエンドの Minecraft フォントリソースパック作成ツール：ブラウザでフォントファイルをアップロードし、パラメータを入力するだけで、Java 版または統合版でそのまま使えるフォントリソースパック（`.zip` / `.mcpack`）をワンクリックでエクスポートできます。インストールは不要で、フォントがサーバーにアップロードされることもありません。

## 機能

- **2 つのモード** — 画面上部のタブで「Java 版 1.13+」（ttf プロバイダー）と「Java 版 1.13- / 統合版」（ビットマップフォント）を切り替え、1 ページ内で完結。
- **多様なフォント形式** — ttf、otf、woff、woff2 に対応。woff/woff2 は自動的に ttf に変換され、Java 1.20.5+ 向けの otf も自動的に ttf に変換されます。
- **全バージョン対応** — ゲームバージョンは 1.13 ～ 26.4 から選択可能。対応バージョンの `pack.mcmeta` を自動生成します（1.21.9+ は新しい `min_format`/`max_format` 形式、旧バージョンは `pack_format` + `supported_formats` を使用）。「破損 / 非互換」の警告は表示されません。
- **自動パックアイコン** — アイコン未アップロード時は「パック名 → フォント名」に従って、アップロードしたフォントで白背景・黒文字のアイコンを描画（1 行目に名前、2 行目に「フォントパック」）。パラメータ変更に合わせてリアルタイム更新されます。任意の画像をクリックまたはドラッグ＆ドロップしてカスタマイズすることも可能（自動で PNG に変換）。
- **パック名と説明のカスタマイズ** — ダウンロードファイル名（統合版ではゲーム内のパック名も兼用）とリソースパックの説明を自由に設定可能。
- **ビットマップモードのエクスポート** — 256 ページ分の文字を描画：Java 版 1.13 以前は `unicode_page_*.png` + `glyph_sizes.bin`、統合版は `glyph_XX.png` + `manifest.json`（`.mcpack`）を生成。
- **12 種類の UI 言語** — 簡体字中国語、ミーム中国語、繁体字中国語、広東語、漢文、日本語、韓国語、English、Русский、Bahasa Indonesia、Deutsch など。切り替えは即時反映。
- **生成の進捗とキャンセル** — 変換・パッケージ処理の進捗とコードポイント／ページ番号をボタン上に表示し、確認後にキャンセル可能。

## 使い方

1. ブラウザでページを開きます（https または localhost 環境が必要）。
2. 出力モードを選択：
   - 「Java 版 1.13+」：Java 版 1.13 以降向け；
   - 「Java 版 1.13- / 統合版」：Java 版 1.13 以前向け。パネル内で「統合版」を選ぶと `.mcpack` をエクスポート。
3. フォントファイルをアップロードエリアにドラッグ＆ドロップ、またはクリックしてファイルを選択。
4. 必要に応じてパラメータ（ゲームバージョン、オフセット、サイズ、解像度など）を入力し、パック名・説明・パックアイコンもカスタマイズ可能。
5. 「生成する！」をクリックし、進捗が完了するとリソースパックが自動的にダウンロードされます。
6. ゲームへのインストール：
   - Java 版：`.zip` を `.minecraft/resourcepacks` に入れ、「オプション → リソースパック」で有効化；
   - 統合版：`.mcpack` をダブルクリックしてインポート、またはゲーム内の「設定 → グローバルリソース」で有効化。

## ローカル開発

```powershell
npm install
npm run dev   # https://localhost:9665 と http://localhost:9664 を起動（HTTP はホスト名に応じて HTTPS へリダイレクト）
```

ローカル HTTPS には証明書が必要です。既定では次の場所から読み込みます：

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

ブラウザで `https://localhost:9665/` を開きます（初回はローカル証明書を信頼する必要があります）。証明書が存在しない場合、サーバーは自動的に HTTP のみにフォールバックするため、<http://localhost:9664/> を使用してください。任意の静的サーバーに直接デプロイすることもでき、Node ランタイムは不要です。

## 技術スタック

- [MDUI 2](https://www.mdui.org/) — Material Design 3 コンポーネントライブラリ（CDN）
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — ローカルにホストし、パッケージ化とダウンロードを担当
- wawoff2（WASM）+ fonteditor-core — Web Worker 内で woff/woff2 の展開と otf→ttf 変換を実行（CDN から読み込み）
- ネイティブ HTML + CSS + ES Module、ビルド手順なし；対応ブラウザのベースライン Chrome 85+ / Firefox 79+ / Safari 14.1+

## 関連リンク

- 参考プロジェクト：FontCraft（作者 devbobcorn）<https://codepen.io/devbobcorn/full/YzZMZvV>

## ライセンス

本プロジェクトは [MIT License](../LICENSE) で公開されています。
