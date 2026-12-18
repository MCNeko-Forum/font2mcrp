# Minecraft Font-Ressourcenpaket-Generator

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | **Deutsch**

Ein reines Frontend-Tool zum Erstellen von Font-Ressourcenpaketen für Minecraft: Lade eine Schriftdatei im Browser hoch, fülle die Parameter aus und exportiere mit einem Klick ein Font-Ressourcenpaket (`.zip` / `.mcpack`), das direkt in Java Edition oder Bedrock Edition verwendet werden kann. Es muss nichts installiert werden, und deine Schriften werden nie auf einen Server hochgeladen.

## Funktionen

- **Zwei Modi** — Wechsle oben über die Tabs zwischen „Java Edition 1.13+“ (ttf-Anbieter) und „Java Edition 1.13- / Bedrock Edition“ (Bitmap-Schriftart) – alles auf einer Seite.
- **Verschiedene Schriftformate** — Unterstützt ttf, otf, woff und woff2; woff/woff2 werden automatisch in ttf umgewandelt, ebenso otf für Java 1.20.5+.
- **Alle Versionen abgedeckt** — Spielversionen von 1.13 bis 26.3 verfügbar, die passende `pack.mcmeta` wird automatisch geschrieben (1.21.9+ nutzt das neue Format `min_format`/`max_format`, ältere Versionen `pack_format` + `supported_formats`), sodass keine „Beschädigt / Inkompatibel“-Warnungen erscheinen.
- **Automatisches Paket-Icon** — Ohne hochgeladenes Icon wird nach „Paketname → Schriftname“ mit der hochgeladenen Schrift ein schwarzer Text auf weißem Hintergrund gezeichnet (erste Zeile: Name, zweite Zeile: „Font Pack“) und bei Parameteränderungen sofort aktualisiert. Du kannst auch ein beliebiges Bild anklicken oder hineinziehen (wird automatisch in PNG umgewandelt).
- **Benutzerdefinierter Paketname und Beschreibung** — Dateiname für den Download (in Bedrock Edition auch der Paketname im Spiel) und Beschreibung des Ressourcenpakets anpassbar.
- **Export im Bitmap-Modus** — Zeichnet 256 Seiten mit Zeichen: Java Edition vor 1.13 erzeugt `unicode_page_*.png` + `glyph_sizes.bin`, Bedrock Edition erzeugt `glyph_XX.png` + `manifest.json` (`.mcpack`).
- **12 UI-Sprachen** — Vereinfachtes Chinesisch, Meme-Chinesisch, Traditionelles Chinesisch, Kantonesisch, Klassisches Chinesisch, Japanisch, Koreanisch, English, Русский, Bahasa Indonesia, Deutsch usw., sofort umschaltbar.
- **Fortschritt und Abbruch der Erstellung** — Während Konvertierung und Packen werden Fortschritt sowie Codepunkt-/Seitennummern auf der Schaltfläche angezeigt; nach Bestätigung kann abgebrochen werden.

## Verwendung

1. Öffne die Seite in einem Browser (https- oder localhost-Umgebung erforderlich).
2. Wähle den Ausgabemodus:
   - „Java Edition 1.13+“: für Java Edition 1.13 und neuer;
   - „Java Edition 1.13- / Bedrock Edition“: für Java Edition vor 1.13; wähle im Panel „Bedrock Edition“, um `.mcpack` zu exportieren.
3. Ziehe die Schriftdatei in den Upload-Bereich oder klicke darauf, um eine Datei auszuwählen.
4. Fülle bei Bedarf Parameter aus (Spielversion, Versatz, Größe, Auflösung usw.) und passe Paketname, Beschreibung und Paket-Icon an.
5. Klicke auf „Jetzt erstellen!“ und warte, bis der Fortschritt abgeschlossen ist; das Ressourcenpaket wird automatisch heruntergeladen.
6. Installation im Spiel:
   - Java Edition: Lege die `.zip` in `.minecraft/resourcepacks` und aktiviere sie unter „Optionen → Ressourcenpakete“;
   - Bedrock Edition: Doppelklicke auf `.mcpack`, um es zu importieren, oder aktiviere es im Spiel unter „Einstellungen → Globale Ressourcen“.

## Lokale Entwicklung

```powershell
npm install
npm run dev   # Startet https://localhost:9665 und http://localhost:9664 (HTTP leitet anhand des Hostnamens auf HTTPS um)
```

Für lokales HTTPS werden Zertifikate benötigt, standardmäßig gelesen aus:

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

Öffne `https://localhost:9665/` im Browser (beim ersten Besuch muss dem lokalen Zertifikat vertraut werden). Wenn die Zertifikate nicht existieren, wechselt der Server automatisch auf reines HTTP – verwende dann <http://localhost:9664/>. Das Projekt kann auch direkt auf einem beliebigen statischen Server bereitgestellt werden, ohne Node-Laufzeit.

## Technologie-Stack

- [MDUI 2](https://www.mdui.org/) — Material Design 3-Komponentenbibliothek (CDN)
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — lokal gehostet, zuständig für Packen und Herunterladen
- wawoff2 (WASM) + fonteditor-core — entpackt woff/woff2 und konvertiert otf→ttf in einem Web Worker (Laden über CDN)
- Natives HTML + CSS + ES Modules, kein Build-Schritt; Browser-Baseline Chrome 85+ / Firefox 79+ / Safari 14.1+

## Verwandte Links

- Referenzprojekt: FontCraft (von devbobcorn) <https://codepen.io/devbobcorn/full/YzZMZvV>
- Online verwenden: <https://www.mcneko.com/tools/fontpack>

## Lizenz

Dieses Projekt steht unter der [MIT License](../LICENSE).
