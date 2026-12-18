# Minecraft Font Resource Pack Generator

**English** | [简体中文](readme/README_ZH_HANS.md) | [梗体中文](readme/README_ZH_MEME.md) | [繁體中文](readme/README_ZH_HANT.md) | [粵語](readme/README_YUE.md) | [日本語](readme/README_JA.md) | [한국어](readme/README_KO.md) | [Русский](readme/README_RU.md) | [Bahasa Indonesia](readme/README_ID.md) | [Deutsch](readme/README_DE.md)

**Online demo**: <https://www.mcneko.com/tools/fontpack>

A pure frontend Minecraft font resource pack generator: upload a font file in your browser, fill in the parameters, and export a font resource pack (`.zip` / `.mcpack`) ready to use in Java Edition or Bedrock Edition with one click. Nothing needs to be installed, and your fonts are never uploaded to a server.

## Features

- **Two modes** — Switch between "Java Edition 1.13+" (ttf provider) and "Java Edition 1.13- / Bedrock Edition" (bitmap font) with the tabs at the top — all in a single page.
- **Multiple font formats** — Supports ttf, otf, woff, and woff2; woff/woff2 are automatically converted to ttf, and otf fonts for Java 1.20.5+ are also automatically converted to ttf.
- **Full version coverage** — Game versions from 1.13 to 26.3 are available, writing the corresponding `pack.mcmeta` (1.21.9+ uses the new `min_format`/`max_format` format, older versions use `pack_format` + `supported_formats`), so no "broken / incompatible" warnings appear.
- **Automatic pack icon** — If no icon is uploaded, an icon is drawn with the uploaded font as black text on a white background following "pack name → font name" (first line: name, second line: "Font Pack"), and refreshes in real time as parameters change. You can also click or drag and drop any image to customize it (automatically converted to PNG).
- **Custom pack name and description** — Customize the download file name (also used as the in-game pack name for Bedrock Edition) and the resource pack description.
- **Bitmap mode export** — Draws 256 pages of characters: Java Edition before 1.13 generates `unicode_page_*.png` + `glyph_sizes.bin`, while Bedrock Edition generates `glyph_XX.png` + `manifest.json` (`.mcpack`).
- **12 UI languages** — Simplified Chinese, Chinese (meme), Traditional Chinese, Cantonese, Literary Chinese, Japanese, Korean, English, Russian, Bahasa Indonesia, German, etc., with instant switching.
- **Generation progress and cancellation** — Conversion and packaging show progress and code point/page numbers on the button, and can be cancelled after a confirmation.

## Usage

1. Open the page in a browser (requires https or localhost).
2. Choose the output mode:
   - "Java Edition 1.13+": for Java Edition 1.13 and later;
   - "Java Edition 1.13- / Bedrock Edition": for Java Edition before 1.13; select "Bedrock Edition" in the panel to export `.mcpack`.
3. Drag and drop a font file onto the upload area, or click the upload area to select a file.
4. Fill in parameters as needed (game version, offset, size, resolution, etc.), and optionally customize the pack name, description, and pack icon.
5. Click "Generate!" and wait for the progress to finish; the resource pack downloads automatically.
6. Install in the game:
   - Java Edition: put the `.zip` into `.minecraft/resourcepacks` and enable it in "Options → Resource Packs";
   - Bedrock Edition: double-click the `.mcpack` to import it, or enable it in the in-game "Settings → Global Resources".

## Local Development

```powershell
npm install
npm run dev   # Starts https://localhost:9665 and http://localhost:9664 (HTTP redirects to HTTPS by hostname)
```

Local HTTPS requires certificates, read by default from:

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

Open `https://localhost:9665/` in a browser (you need to trust the local certificate on first visit). If the certificates do not exist, the server automatically falls back to HTTP-only; use <http://localhost:9664/> instead. The project can also be deployed directly to any static server without a Node runtime.

## Tech Stack

- [MDUI 2](https://www.mdui.org/) — Material Design 3 component library (CDN)
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — self-hosted locally for packaging and downloading
- wawoff2 (WASM) + fonteditor-core — decompress woff/woff2 and convert otf→ttf in a Web Worker (loaded from CDN)
- Native HTML + CSS + ES Modules, no build step; browser baseline Chrome 85+ / Firefox 79+ / Safari 14.1+

## Related Links

- Reference project: FontCraft (by devbobcorn) <https://codepen.io/devbobcorn/full/YzZMZvV>

## License

This project is licensed under the [MIT License](./LICENSE).
