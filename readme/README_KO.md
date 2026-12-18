# Minecraft 폰트 리소스 팩 생성기

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | **한국어** | [Русский](README_RU.md) | [Bahasa Indonesia](README_ID.md) | [Deutsch](README_DE.md)

**온라인 데모**: <https://www.mcneko.com/tools/fontpack>

순수 프론트엔드 Minecraft 폰트 리소스 팩 생성 도구: 브라우저에서 폰트 파일을 업로드하고 매개변수를 입력하면 Java 에디션 또는 베드락 에디션에서 바로 사용할 수 있는 폰트 리소스 팩(`.zip` / `.mcpack`)을 원클릭으로 내보냅니다. 설치할 프로그램은 없으며, 폰트는 서버에 업로드되지 않습니다.

## 기능

- **두 가지 모드** — 상단 탭에서 "Java 에디션 1.13+"(ttf 공급자)와 "Java 에디션 1.13- / 베드락 에디션"(비트맵 폰트)을 전환하며 한 페이지에서 완료합니다.
- **다양한 폰트 형식** — ttf, otf, woff, woff2 지원; woff/woff2는 자동으로 ttf로 변환되며, Java 1.20.5+용 otf도 자동으로 ttf로 변환됩니다.
- **모든 버전 지원** — 게임 버전은 1.13 ~ 26.3 중 선택 가능하며 해당 버전의 `pack.mcmeta`를 자동으로 작성합니다(1.21.9+는 새로운 `min_format`/`max_format` 형식, 이전 버전은 `pack_format` + `supported_formats` 사용). "손상됨 / 호환되지 않음" 경고가 표시되지 않습니다.
- **자동 팩 아이콘** — 아이콘을 업로드하지 않으면 "팩 이름 → 폰트 이름"에 따라 업로드한 폰트로 흰 바탕 검은 글씨 아이콘을 그림(첫 줄 이름, 둘째 줄 "폰트 팩")이며 매개변수에 따라 실시간으로 갱신됩니다. 클릭하거나 이미지를 드래그 앤 드롭하여 사용자 지정할 수도 있습니다(자동으로 PNG로 변환).
- **팩 이름 및 설명 사용자 지정** — 다운로드 파일 이름(베드락 에디션에서는 게임 내 팩 이름으로도 사용)과 리소스 팩 설명을 사용자 지정할 수 있습니다.
- **비트맵 모드 내보내기** — 256페이지 분량의 문자를 그립니다: Java 에디션 1.13 이전은 `unicode_page_*.png` + `glyph_sizes.bin`, 베드락 에디션은 `glyph_XX.png` + `manifest.json`(`.mcpack`)을 생성합니다.
- **12가지 UI 언어** — 간체 중국어, 밈 중국어, 번체 중국어, 광둥어, 문어, 일본어, 한국어, English, Русский, Bahasa Indonesia, Deutsch 등 즉시 전환 가능.
- **생성 진행률 및 취소** — 변환과 패키징 과정에서 버튼에 진행률과 코드 포인트/페이지 번호가 표시되며, 확인 후 취소할 수 있습니다.

## 사용 방법

1. 브라우저에서 페이지를 엽니다(https 또는 localhost 환경 필요).
2. 출력 모드를 선택합니다:
   - "Java 에디션 1.13+": 1.13 이상의 Java 에디션용;
   - "Java 에디션 1.13- / 베드락 에디션": 1.13 이전의 Java 에디션용, 패널에서 "베드락 에디션"을 선택하면 `.mcpack`을 내보냅니다.
3. 폰트 파일을 업로드 영역에 드래그 앤 드롭하거나 업로드 영역을 클릭하여 파일을 선택합니다.
4. 필요에 따라 매개변수(게임 버전, 오프셋, 크기, 해상도 등)를 입력하고 팩 이름, 설명, 팩 아이콘을 사용자 지정할 수 있습니다.
5. "지금 생성!"을 클릭하고 진행률이 완료되면 리소스 팩이 자동으로 다운로드됩니다.
6. 게임에 설치:
   - Java 에디션: `.zip`을 `.minecraft/resourcepacks`에 넣고 "설정 → 리소스 팩"에서 활성화;
   - 베드락 에디션: `.mcpack`을 더블 클릭하여 가져오거나 게임 내 "설정 → 글로벌 리소스"에서 활성화.

## 로컬 개발

```powershell
npm install
npm run dev   # https://localhost:9665 와 http://localhost:9664 시작 (HTTP는 호스트 이름에 따라 HTTPS로 리디렉션)
```

로컬 HTTPS에는 인증서가 필요하며 기본적으로 다음 경로에서 읽습니다:

```text
D:/mkcert/localhost.pem
D:/mkcert/localhost-key.pem
```

브라우저에서 `https://localhost:9665/`를 열면 됩니다(첫 방문 시 로컬 인증서를 신뢰해야 함). 인증서가 없으면 서버가 자동으로 HTTP 전용으로 전환되므로 <http://localhost:9664/>를 사용하세요. 프로젝트를 임의의 정적 서버에 바로 배포할 수도 있으며 Node 런타임은 필요 없습니다.

## 기술 스택

- [MDUI 2](https://www.mdui.org/) — Material Design 3 컴포넌트 라이브러리(CDN)
- [JSZip](https://stuk.github.io/jszip/) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — 로컬 호스팅, 패키징 및 다운로드 담당
- wawoff2(WASM) + fonteditor-core — Web Worker에서 woff/woff2 압축 해제 및 otf→ttf 변환(CDN 로드)
- 네이티브 HTML + CSS + ES Module, 빌드 단계 없음; 브라우저 기준 Chrome 85+ / Firefox 79+ / Safari 14.1+

## 관련 링크

- 참고 프로젝트: FontCraft(개발 devbobcorn) <https://codepen.io/devbobcorn/full/YzZMZvV>

## 라이선스

이 프로젝트는 [MIT License](../LICENSE)에 따라 오픈 소스입니다.
