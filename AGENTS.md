# 字体转 Minecraft 资源包生成器（f2mcjavarp）设计文档

每次开始工作必须先读取本文件。界面与沟通使用简体中文。

## 一、项目定位

纯静态网页工具：用户上传字体文件（.ttf/.otf），在线生成 Minecraft 字体资源包（zip / mcpack）并下载。
不使用 Vite、Vue、React、TypeScript 等任何需要构建的技术栈；原生 HTML + CSS + ES Module JavaScript。
浏览器基线：Chrome/Edge 85+、Firefox 79+、Safari 14.1+（尽力兼容 IE 11，非必须）；不做单独承诺更低的版本。

- 功能参考（两个 CodePen，作者 devbobcorn）：
  - FontCraft（Java 1.13+ ttf 资源包）：https://codepen.io/devbobcorn/full/YzZMZvV
  - FontCraft Classic（JE 1.13 前位图字体 + 基岩版 mcpack）：https://codepen.io/devbobcorn/full/oNEgvNv
- 界面 / 配色 / 布局 / 语言数量 / 各语言文案 / 各语言字体 / 语言机制 / 图标，完全参考：
  - mc-achievement-generator、cube-3d-text、3d-totem-generator、minecraft-skin-pack-creator、minecraft-resource-lang-key-translator、cdpack-generator、Bluearchive-logo
- 项目结构参考：mc-skin-wallpapers-creator

## 二、功能规格（来自两个 CodePen 的实测源码）

### 2.1 FontCraft 模式（Java 版 1.13+，ttf 提供器）

流程：拖放/点击上传 .ttf 或 .otf → 填参数 → 生成 zip 下载。

参数（均为 CodePen 原有项，必须保留；表单顺序：游戏版本 → 左侧偏移/下侧偏移 → 大小/分辨率 → 包名 → 描述）：

| 参数 | 默认值 | 说明 |
|---|---|---|
| 左侧偏移 shift[0] | 0 | 字符水平分隔距离 |
| 下侧偏移 shift[1] | 0 | 字符竖直分隔距离 |
| 大小 size | 9 | 字号 |
| 分辨率 oversample | 4 | 字体清晰度 |
| 图标 | 内置 base64 PNG（128×128） | 描述下方的图标预览区可点击/拖放任意图片替换（自动转 PNG），作为 pack.png；未替换时按「2.4 包图标自动生成」处理并实时预览 |
| 描述 | 各语言默认文案「字体包，由 www.mcneko.com/tools/fontpack 生成」 | pack.mcmeta 的 description；字段位于包名之后 |
| 包名 | 空（自动） | 自定义下载文件名；空 = `<字体名><zipSuffix>`，已带 `.zip` 后缀不重复添加；Classic 空 = `<字体名> x<网格>(<字号>) <je\|be>`，BE 版同时作为 manifest.header.name |
| 资源包 ID（内部变量 id，如 test_font） | — | 建议保留为可选输入 |

生成内容（JSZip）：

- `pack.mcmeta`（按所选版本分两套字段，**不能混用**）：
  - **1.21.8 及更早（格式 < 69）**：旧版本读 `pack_format`（1.13~1.20.1）与 `supported_formats`（1.20.2~1.21.8），同时补上 `min_format`/`max_format`，否则同一个包在 1.21.9+ 会被判「损坏」
    ```json
    {
      "pack": {
        "pack_format": <按版本选择>,
        "supported_formats": { "min_inclusive": 4, "max_inclusive": 97 },
        "min_format": [<所选格式>, 0],
        "max_format": [97, 1],
        "description": "<描述>"
      }
    }
    ```
    1.13~1.20.1 只认 `pack_format` 精确匹配（这些版本没有范围机制）；1.20.2 起用 `supported_formats` 判定，能覆盖到最新版
  - **1.21.9 及以上（格式 ≥ 69，含 26.x）**：`supported_formats` 已被移除，只写 `min_format`/`max_format`（必填，不写 `pack_format`）
    ```json
    {
      "pack": {
        "min_format": [<所选格式>, 0],
        "max_format": [97, 1],
        "description": "<描述>"
      }
    }
    ```
    在 1.21.9+ 里写 `pack_format` 单值或再带 `supported_formats` 都会被游戏标记为「损坏」（实际仍能加载），必须避免；`min_format` 取所选版本，`max_format` 取最新 26.3 的 97.1
  - 26.3 的格式号为 97.1，`max_format` 用 `[97, 1]`（纯整数 97 也覆盖 97.x）
- `pack.png`：图标（base64 转 File）
- `assets/minecraft/font/default.json`：
  ```json
  {
    "providers": [
      { "type": "ttf", "file": "minecraft:custom.<ext>", "shift": [shiftL, shiftD], "size": <size>, "oversample": <oversample> }
    ]
  }
  ```
- `assets/minecraft/font/custom.<ext>`：字体文件本体

文件名：包名输入非空时用包名，空则 `<字体名><zipSuffix>`；已带 `.zip` 后缀不重复添加（`withExt`）。

版本 → pack_format 映射（**必须包含全部旧版本与最新版本**；来源 texturepackmaker / punchy wiki，2026-12 更新）：

| 版本 | pack_format |
|---|---|
| 1.13 ~ 1.14.4 | 4 |
| 1.15 ~ 1.16.1 | 5 |
| 1.16.2 ~ 1.16.5 | 6 |
| 1.17 ~ 1.17.1 | 7 |
| 1.18 ~ 1.18.2 | 8 |
| 1.19 ~ 1.19.2 | 9 |
| 1.19.3 | 12 |
| 1.19.4 | 13 |
| 1.20 ~ 1.20.1 | 15 |
| 1.20.2 | 18 |
| 1.20.3 ~ 1.20.4 | 22 |
| 1.20.5 ~ 1.20.6 | 32 |
| 1.21 ~ 1.21.1 | 34 |
| 1.21.2 ~ 1.21.3 | 42 |
| 1.21.4 | 46 |
| 1.21.5 | 55 |
| 1.21.6 | 63 |
| 1.21.7 ~ 1.21.8 | 64 |
| 1.21.9 ~ 1.21.10 | 69 |
| 1.21.11 | 75 |
| 26.1 ~ 26.1.2 | 84 |
| 26.2 | 88 |
| 26.3（当前最新，97.1） | 97 |

- 版本下拉按时间倒序排列，最新版本排最前并默认选中
- `supported_formats.max_inclusive` 与 `min_format`/`max_format` 写上表最大值（97），保证生成的包在最新版游戏中不弹「不兼容」警告

.otf 提示（tip5，必须保留并随语言切换）：我的世界 Java 版从 1.20.5 起取消了对 .otf 字体的支持，含 .otf 的字体包会导致游戏资源加载失败，所以我们会对该字体进行格式转换。

交叉跳转链接：删除（页脚互跳已改为站内 tab 切换，见 2.3，页面内不再出现此链接）。

### 2.1.1 字体格式转换（按游戏版本自动处理）

FontCraft（ttf provider）模式中，上传的字体格式按所选游戏版本转换：

- **1.13 ~ 1.20.4**：woff / woff2 → 转换为 ttf 后打包（otf 不转换，维持 tip5 提示：1.20.5 起 Java 版不再支持 otf，但 1.13~1.20.4 也不走 woff 转 ttf 之外的处理）
- **1.20.5 以上**：woff / woff2 / otf → 全部转换为 ttf 后打包（新版本游戏已不支持 otf，必须转 ttf）
- 转换实现：浏览器端解析字体（如 opentype.js，cube-3d-text 已依赖 ^2.0.0，可复用），把字形/轮廓重新导出为 ttf（TrueType）；转换失败时明确报错（snackbar）并允许用户直接上传 ttf
- **字体回退功能**（新需求，先按以下方案实现并实测）：
  - 原理：生成多个 ttf provider，按 `assets/minecraft/font/default.json` 的 providers 数组顺序依次回退——主字体缺字形的字符落到回退字体（如 unifont / fusion pixel）
  - UI：可选添加若干回退字体（上传或选择内置字体），每个可排序、可删除
  - 待实测项：ttf provider 缺字符时的实际回退行为（是跳过 provider 还是渲染空白）、多 provider 对性能/渲染的影响、字符映射（cmap）不完整时的表现
  - 文档先记方案，实现时验证实际行为并回填本节
- ttf/otf/woff/woff2 均可直接上传；非字体文件报错拒绝

### 2.2 FontCraft Classic 模式（JE 1.13 前位图字体 / 基岩版）

上传字体（ttf/otf/woff/woff2，用 `@font-face` + `URL.createObjectURL` 注入页面以供 canvas 绘制），canvas 逐页（0x00–0xFF 共 256 页，每页 16×16 字符）绘制导出 PNG：

- 平台选择：Java版（1.13前）/ 基岩版
  - JE：`assets/minecraft/textures/font/unicode_page_%02x.png` + `assets/minecraft/font/glyph_sizes.bin`（Uint8Array(64×1024)，每字符低 4 位存宽度 0~F）+ `pack.mcmeta`（pack_format 按版本选择，1~若干）
  - BE：`font/glyph_%02X.png`（跳过 0xE0、0xE1 页）+ `manifest.json`（format_version 1；header 含 `name`、`description`（取描述格式格式化结果，空则回退 `defaultDesc`）、`uuid`、`version`、`min_engine_version [0,0,1]`；modules 数组单项 `type "resources"` 带独立 `uuid`）
- 参数：字体文件、字体尺寸 font_size（默认 60）、网格尺寸 grid_size（默认 64）、垂直偏移 y_offset（默认 0）、平台（「游戏版本」下拉紧跟平台右侧、同行排列；选基岩版时整个下拉隐藏不显示）、包名（可选，规则见 2.1 参数表）、字体包描述格式（sprintf 风格 `字体包，由 www.mcneko.com/tools/fontpack 生成 %s %dx(%d)`，%s=字体名、%d=网格、%d=字号；字段位于包名之后）
- 生成过程为异步循环（setTimeout 逐页），带开始/停止/重置锁（lock：init/stop/shouldAbort/isStarted），状态文案：已就绪 / 开始中... / 正在保存glyph_sizes.bin... / 正在创建元文件... / 打包中... / Process %02x (%5.2f%%) 进度
- 画布预览（preview_canvas，grid_size×16 见方），旁边状态行 preview_info
- 下载文件名：包名输入非空时用包名（自动补 `.zip`/`.mcpack` 后缀），空则 `<字体名> x<grid>(<size>) <je|be>.<zip|mcpack>`

实现注意：不引入 sprintf 库，用简单自写格式化；JSZip 与 FileSaver 沿用 Pen 方案（本地 vendor 目录自托管，带 LICENSE，参照 mc-skin-wallpapers-creator 的 lens/vendor 惯例）。

### 2.3 单页面合并方案（不分页面）

全站只有 `index.html` 一个页面，三种输出目标全部在同一页面内切换，**不拆分任何子页面**：

- 页面顶部用 `mdui-tabs variant="secondary" full-width` 放两个 tab：「Java版 1.13+」（默认）与「Java版 1.13- / 基岩版」；tab 切换仅隐藏/显示对应面板（`hidden` 或 tab-panel），不导航
- 「Java版 1.13- / 基岩版」面板内部再用 `mdui-select`（平台：Java版 (1.13前) / 基岩版）切换输出格式，对应 Pen 的 `meta_mode`；两者共用同一套上传、canvas 逐页绘制与进度 UI，仅导出路径与元文件不同
- 页脚互跳链接已删除：页脚固定内容为「声明」独立一行 + 「QQ群组 | 更多工具」；模式切换只靠页内 tab（历史键 `redirectClassic/redirectModern` 保留在词典中但无引用）
- 共享：语言机制、界面字体、图标、上传组件、JSZip

### 2.4 包图标（已定方案，已实现）

未手动替换图标时，按上传字体生成 128×128 白底黑字两行图标：`pack.png`（modern / JE）、`pack_icon.png`（BE）。

生成规则：

- **第一行文字**：包名输入（非空）→ 上传字体的名称（文件名去扩展名）→ 原始文件名
- **第二行文字**：「字体包」= `t('zipSuffix')`，随当前语言切换
- **字体**：用实际上传的字体绘制（FontFace 注入后 canvas 使用；缺字形时浏览器按系统字体回退）
- **排版**：白底 `#fff`、黑字 `#000`、居中；第一行字号 40px 起逐步降到 12px，按宽度折行最多 2 行，12px 仍排不下则截断加「…」；第二行固定 20px
- **回退**：无名称或绘制异常 → `static/img/pack-default.png`（白底黑字，两行「MCNeko」/「字体生成器」）
- **UI**：两个模式的「描述 / 描述格式」下方都有图标预览区（`.pack-icon-row`：72×72 预览 + 提示 `iconHint` + 隐藏 file input，`accept="image/*"`）；点击或拖放**任意图片**上传自定义图标（参考 3d-totem-generator：不写死格式），统一用 `<img>` 解码 + canvas 原尺寸重编码为 PNG（保留透明通道，已是 PNG 则原样使用）后预览/打包；未上传时展示自动生成图标，并在「字体上传 / 包名输入（200ms 防抖）/ 语言切换 / 重置」时实时重新生成预览
- **手动图标优先**：自定义图标存在时生成包直接使用它（不再绘制），两模式各自独立
- **生成时机**：点「生成」时通过预览控制器 `getIcon()` 取图（自定义 Blob 优先，否则重新生成；失败回退默认图）

实现：
- `static/js/pack/icon.js` 导出 `loadIconFont(file)`（WeakMap 缓存 FontFace）、`createPackIcon({name, subLabel, fontFamily})`、`loadDefaultIcon()`、统一入口 `buildPackIcon({name, subLabel, fontFile})`（返回 Blob 或 null）
- `static/js/ui/pack-icon.js` 导出 `createIconPicker({preview, image, input, getMeta})` → `{refresh(delay), getIcon()}`，负责预览、上传、拖放与防抖刷新（预览用的 blob URL 会先 revoke）

## 三、界面 / 配色 / 布局（参考项目共性，作为唯一 UI 基准）

- MDUI 2.1.4：CSS `https://cdn.jsdmirror.com/npm/mdui@2.1.4/mdui.css`，全局脚本 `https://cdn.jsdmirror.com/npm/mdui@2.1.4/mdui.global.js`（head 同步加载，必须先于业务脚本）
- `<html lang="zh-CN" class="mdui-theme-dark">` 深色主题；业务脚本启动时 `mdui.setColorScheme('#ff9800')` 橙色主色；`<meta name="theme-color" content="#ff9800">`
- 颜色全部消费 MDUI 令牌（带 fallback）：`rgb(var(--mdui-color-background,28,27,31))`、`--mdui-color-on-background`、`--mdui-color-surface`、`--mdui-color-surface-container-high`、`--mdui-color-primary`、`--mdui-color-on-surface`、`--mdui-color-on-surface-variant`、`--mdui-color-outline`、`--mdui-color-outline-variant`、`--mdui-shape-corner-large(16px)/medium(12px)`、`--mdui-elevation-level1/2`；`:root{color-scheme:dark}`
- 组件：`mdui-top-app-bar`（variant="small" scroll-behavior="elevate"）、`mdui-card variant="outlined"`（`--shape-corner:var(--mdui-shape-corner-large)`）、`mdui-button`（variant filled/tonal/text/outlined）、`mdui-text-field variant="outlined"`、`mdui-select`、`mdui-switch`、`mdui-tabs variant="secondary" full-width`、`mdui-collapse accordion`、`mdui-dialog`、`mdui-snackbar`、`mdui-tooltip`、`mdui-chip`、`mdui-divider`、`mdui-dropdown` + `mdui-menu selects="single"`
- 布局骨架（cube-3d-text / mc-achievement-generator 式）：
  - 顶栏 sticky：`min-height:72px; padding:16px 34px; gap:16px; background:rgb(var(--mdui-color-surface))`；品牌标题 `.brand{display:block;min-width:0;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:23px;font-weight:800;color:rgb(var(--mdui-color-primary))}`（文字过长时省略，避免把语言按钮挤出顶栏）；弹性 `.bar-spacer{flex:1 1 0;min-width:0}` 占位；右侧 `.topbar-actions{flex:0 0 auto}` 放语言下拉等图标按钮（40px 圆形，小屏 36px）
  - `main.page{padding:36px 34px}`；`.intro`（`.eyebrow{font-size:12px;letter-spacing:2px;font-weight:700;color:primary}` + `h1{font-size:38px;line-height:1.2}` + 描述 `color:on-surface-variant;line-height:1.7`）
  - `.workspace` 双栏：`grid-template-columns:minmax(0,1fr) 360px; gap:22px`（左预览/参数列不做 sticky，右栏生成卡 sticky top:88px）；1050px 断点收窄右栏，720px 断点 `.workspace{display:block}` 单列堆叠；**布局与参考项目保持一致**：全局 `*{box-sizing:border-box}`、`.page{width:100%;padding:36px 34px;flex:1 1 auto}`、`.workspace > *{min-width:0}`、`#mode-tabs/mdui-tab-panel{width:100%;min-width:0}`、720px 下 `html,body{overflow-x:clip}`；缺任一项都会导致窗口拉宽后卡片不跟随/横向溢出
  - `footer.site-footer`：`text-align:center; padding:20px 34px; font-size:13px; border-top:1px solid outline-variant; color:on-surface-variant`，`.footer-sep{margin:0 .55em}`（「|」分隔）
  - **页脚固定内容（顺序如下）**：
    1. 声明（文案键 `footerFirst`，独立一行，`<span>…</span><br>`）：声明：本站与微软公司和 Mojang 无任何从属关系，所用的字体权利归各自的权利人所有
    2. QQ群组（文案键 `qqGroup`，链接 `https://qm.qq.com/q/ToZtPXNRGS`，新标签页打开）
    3. `.footer-sep`「|」
    4. 更多工具（文案键 `moreTools`，链接 `https://www.mcneko.com/tools/`，新标签页打开）
    5. `.footer-sep`「|」
    6. GitHub（文案键 `githubRepo`，链接 `https://github.com/MCNeko-Forum/font2mcrp`，新标签页打开，作为备用仓库入口）
  - 全部走 i18n（`data-i18n`）随语言即时切换；链接为普通 `<a>`/`.footer-link`，无下划线由样式控制
  - 断点：1050px / 720px（720px 时 topbar 56px/10px 12px、h1 26px、card padding 12px；**不用 `html{zoom:.94}`**——Chrome 移动端 zoom 会让布局按放大后宽度排版，卡片不随屏幕自适应、左右被裁）
- 预览舞台 `.stage`：`padding:28px; background-color:surface-container-high; background-image:四条 45deg 灰色 linear-gradient 棋盘格; background-size:16px 16px`（Classic 模式画布放这里）
- 表单行 `.row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}`、`.grow{flex:1 1 180px;min-width:min(180px,100%)}`（字段最窄 180px，空间不够时自动 1 行 1 个）、`.dim{font-size:12px;color:on-surface-variant;line-height:1.7}`
- 上传区：拖放高亮态（「松开鼠标」文案切换）；点击触发隐藏 `input[type=file]`
- CSS 文件写法：单行压缩式规则 + 独立行中文注释解释「为什么」；自定义 CSS 变量只有字体相关，其余一律用 MDUI 令牌

## 四、图标体系

Google Material Symbols Outlined（连字图标字体），与参考项目完全一致：

- 加载：`<link rel="stylesheet" href="https://gstatic.aby.pub/css2?family=Material+Symbols+Outlined:FILL@0..1&display=swap" media="print" onload="this.media='all'" data-icon-font>` + 本地 `static/js/icon-font.js`（IIFE：`document.fonts.load('24px "Material Symbols Outlined"','search')` 验证，最多重试 10 次，成功后给 `<html>` 加 `icons-ready` 类；CSS 里图标默认隐藏、`html.icons-ready` 后显示）
- 用法：`<span class="material-symbols-outlined">translate</span>`；CSS：`font-family:'Material Symbols Outlined',sans-serif !important; font-feature-settings:'liga'`
- 需要的图标：translate（语言）、upload_file、download、image、info、delete、settings、expand_more 等

## 五、字体体系（界面字体，各语言不同字体）

`static/js/font-loader.js`（IIFE，head 里同步引入，不写进 index.html 内联脚本）：

- 手动 `fetch` + `new FontFace(family, buffer)` 加载（不用 CSS @font-face 直连），URL 前缀 `https://cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/`，`display: 'swap'`：
  - `FusionPixelHans` ← fusion-pixel-12px-proportional-zh_hans.otf.woff2
  - `FusionPixelHant` ← fusion-pixel-12px-proportional-zh_hant.otf.woff2
  - `FusionPixelJA` ← fusion-pixel-12px-proportional-ja.ttf.woff2
  - `FusionFallbackHans` ← Unifont.woff2
  - `FusionFallbackHant` ← Unifont-T.woff2
  - `FusionFallbackJA` ← Unifont-JP.woff2
- 失败重试：超时 15s、间隔 1s、最多 10 次；成功后不再重复请求
- 启动即按 `data-font-lang` 加载当前语言所需字体，并用 MutationObserver 监听 `data-font-lang` 变化追加加载：
  - `ja` / `ja_cn` → JA + FallbackJA
  - `zh_hant` / `yue` / `lzh` → Hant + FallbackHant
  - 其余（含 `zh_hans` / `zh_meme` / `lzh_hans` / `ko`）→ Hans + FallbackHans

`static/css/style.css` 只声明字体族映射（不写 @font-face）：

- `:root{--fusion-pixel-font:'FusionPixelHans','FusionFallbackHans',"Microsoft YaHei",sans-serif}`，按 `html[data-font-lang]` 切换区域字形：
  - `ja` / `ja_cn` → `'FusionPixelJA','FusionFallbackJA'` + 日文字形
  - `zh_hant` / `yue` / `lzh` → Hant 字形
  - `zh_hans` / `zh_meme` / `lzh_hans` → Hans 字形
  - `ko` → Hans 字形 + `'Malgun Gothic'`
- `body{font-family:var(--fusion-pixel-font);font-weight:normal}`——像素字体无多级字重，固定 normal 防合成加粗发虚；同样覆盖 `mdui-text-field::part(input)`、`mdui-select::part(text-field__input)` 及 `h1–h6,p,span,a,li,button,input,select,textarea` 等
- `--mdui-typescale-label-large/medium/small-weight:400`
- `data-font-lang` 由 i18n 在语言初始化与切换时写入 `<html>` 的 `dataset.fontLang`

## 六、语言机制（i18n）——必须与参考项目完全一致

### 6.1 语言清单（13 种，顺序与菜单一致）

`zh_hans`（简体中文）、`zh_meme`（ abstract 抽象 meme 话）、`zh_hant`（繁體中文）、`yue`（粵語）、`lzh`（文言）、`lzh_hans`（简体文言，由 lzh 派生，不维护独立文件）、`ja`（日本語）、`ja_cn`（日本語（偽中国語））、`ko`（한국어）、`en_us`（English (US)）、`ru`（Русский）、`id`（Bahasa Indonesia）、`de`（Deutsch）

### 6.2 文件组织

- `static/js/i18n/i18n.js`（主模块，参照 minecraft-skin-pack-creator 的 ES module 版 359 行实现）+ `static/js/i18n/simplified.js`（繁→简逐字转换）
- 词典 `static/js/i18n/<code>.json`，维护 zh_hans/zh_meme/zh_hant/yue/lzh/ja/ja_cn/ko/en_us/ru/id/de 共 12 份；`lzh_hans` 经 `derivedLanguages = { lzh_hans: 'lzh' }` 加载后逐值 `toSimplified()`
- locale 映射：zh_hans→zh-CN、zh_meme→zh-CN、zh_hant→zh-TW、yue→yue-Hant-HK、lzh→lzh-Hant、lzh_hans→lzh-Hans、ja→ja-JP、ja_cn→ja-CN、ko→ko-KR、en_us→en-US、ru→ru-RU、id→id-ID、de→de-DE

### 6.3 机制要点（照抄参考项目）

- 扁平 JSON 词典；`t(key, params)` 回退链：当前语言 → zh_hans → key 本身；`{name}` 占位符替换
- 绑定：`data-i18n`（textContent）；属性 `data-i18n-aria-label / -title / -content / -label / -headline / -helper / -placeholder / -description`
- `bindStaticText(root)`、`refreshTranslations()`、`onLanguageChange(listener)`（返回取消函数）、`setLanguage(code)`（ticket 计数防竞态：旧请求不得覆盖较新选择；失败保留旧语言）
- 初始语言优先级：`?lang=` URL 参数 → 共享 Cookie → `navigator.languages` 匹配 → 失败回退 `zh_hans`。自动选择不写 Cookie
- Cookie：`mcnekoLanguage`（Max-Age 一年，Path=/，SameSite=Lax，Secure）+ localStorage `mcnekoLanguageSync`（值 `code:timestamp`，storage/visibilitychange/focus 跨标签页同步）；legacy cookies `wallpaperLanguage/achievementLanguage/langKeyLanguage/skinpackLanguage` 读到即迁移提升
- `matchLanguage(tags)`：yue/zh-yue→yue；zh-meme→zh_meme；zh（Hant/TW/HK/MO→zh_hant，否则 zh_hans）；ja→ja；ko→ko；en→en_us；ru→ru；de→de；id|in→id；文言 `lzh` 不在自动识别范围，只能菜单手动选
- `matchLanguageParam(value)`：`-`→`_` 归一、`lzh_hant`→lzh、BCP47 标签匹配、`ja-cn`→ja_cn
- `syncLanguageParam(code)`：`history.replaceState` 始终同步 `?lang=`
- 语言菜单：顶栏 `mdui-dropdown.language-dropdown`（trigger 为 icon-only text 按钮内嵌 `mdui-tooltip` + translate 图标）+ `mdui-menu.language-menu selects="single"`，13 个 `mdui-menu-item`；`.language-menu{max-height:min(60vh,360px);overflow-y:auto;overscroll-behavior:contain}`；失败时 `mdui.snackbar({message: t('languageFailed',{reason})})`
- `updatePageMeta(titleKey, descriptionKey)`：写 `<html lang>`、`dataset.fontLang`、title = `${t(titleKey)} - Minecraft(我的世界)MCNeko中文论坛`、meta description
- 文言数字：`displayNumber(value)` 仅对 lzh/lzh_hans 把阿拉伯数字转汉字（〇…九、十百千、萬億，小数用 `·`）

### 6.4 本项目各语言文案（默认全集，翻译其余 11 语言时逐键对应）

键（沿用 FontCraft 命名，扁平 camelCase）：

| key | zh_hans |
|---|---|
| appTitle | 字体资源包生成器 |
| seoDescription | 在线把字体文件转换为 Minecraft 字体资源包，支持 Java 版 1.13+ 与基岩版。 |
| dragTip1 | 把字体文件拖放到这里!\n （或点击上传） |
| dragTip2 | 松开鼠标 |
| tipTtfOnly | 仅支持 ttf、otf、woff、woff2 格式的字体 |
| uploadFirst | 请先上传字体文件（点生成但尚未上传时的提示） |
| generate | 点此生成! |
| otfHint | （见 2.1 tip5 全文） |
| redirectClassic | 本工具适用于Java版1.13+，Java版1.13以下及基岩版请点这里 |
| redirectModern | 本工具适用于Java版1.13-及基岩版，Java版1.13+请点这里 |
| paramShiftL / paramShiftD / paramSize / paramOversample / paramIcon / paramDesc | 左侧偏移 / 下侧偏移 / 大小 / 分辨率 / 图标 / 描述 |
| paramPackName | 包名（下方「包之名」为 lzh 用词） |
| iconHint | 点击或拖放图片自定义图标；未上传时按包名与字体自动生成 |
| paramtips[0..5] | 字体的水平分隔距离 / 字体的竖直分隔距离 / 字号 / 字体的清晰度 / 资源包图标 / 资源包描述 |
| defaultDesc | 字体包，由 www.mcneko.com/tools/fontpack 生成 |
| zipSuffix | 字体包 |
| modeClassic 参数项 | 字体文件 / 字体尺寸 / 网格尺寸 / 垂直偏移 / 平台 / 游戏版本 (Java版) / 字体包描述格式 |
| descFormat | 字体包，由 www.mcneko.com/tools/fontpack 生成 %s %dx(%d) |
| editionJe | Java版 (1.13前) |
| editionBe | 基岩版 |
| generate / stop / reset | 生成！ / 停止！ / 重置 |
| statusReady / statusStart / statusStoreSize / statusCreateMeta / statusFinish / statusLang | 已就绪. / 开始中... / 正在保存glyph_sizes.bin... / 正在创建元文件... / 打包中... / 界面已切换为简体中文 |
| language | 语言：{name} |
| qqGroup | QQ群组 |
| moreTools | 更多工具 |
| githubRepo | GitHub |
| footerFirst | 声明：本站与微软公司和 Mojang 无任何从属关系，所用的字体权利归各自的权利人所有 |
| languageFailed | 加载语言资源失败：{reason}，请检查网络连接后重试。 |

英文版（en_us）以上键均有官方 Pen 文案（Drag & Drop a Font File! … Interface switched to English 等），其余语言参考 cube-3d-text / 3d-totem-generator 同名项目的译文风格补齐。

## 七、项目结构（参照 mc-skin-wallpapers-creator）

```
f2mcjavarp/
├── AGENTS.md                     # 本文件
├── index.html                    # 唯一页面（唯一入口，tab 切换 1.13+ / 1.13-及基岩版，无子页面）
├── 404.html                      # 独立 404 文档（部署到 mcneko.com/tools/ 下时使用）
├── package.json                  # 仅 name/private/type/scripts.dev=node server.js/express
├── package-lock.json
├── server.js                     # 本地开发服务器（见第八节端口与 SSL）
├── static/
│   ├── css/
│   │   └── style.css             # 主样式（顶栏/布局/组件/字体族映射，模式页选择器不外溢）
│   ├── img/pack-default.png      # 默认包图标（白底黑字 MCNeko / 字体生成器）
│   ├── js/
│   │   ├── app.js                # 唯一入口 module：只 import 编排，顶部注释写目录分工
│   │   ├── font-loader.js        # IIFE：界面像素字体 fetch + FontFace（重试 ≤10，随 data-font-lang 切换）
│   │   ├── icon-font.js          # IIFE：图标字体加载重试
│   │   ├── boot-watchdog.js      # IIFE：模块启动失败自愈
│   │   ├── clarity.js            # 统计（照搬）
│   │   ├── core/                 # dom.js($,text,notify) state.js util.js
│   │   ├── i18n/
│   │   │   ├── i18n.js           # 主 i18n 模块（第六节全部机制）
│   │   │   ├── simplified.js     # 繁→简
│   │   │   └── {12 语言}.json
│   │   ├── fontcraft/            # FontCraft（1.13+ ttf 模式）
│   │   │   └── generator.js
│   │   ├── classic/              # Classic（1.13 前 / 基岩版位图模式）
│   │   │   ├── generator.js      # 逐页绘制、锁、进度
│   │   │   └── export.js
│   │   ├── pack/                 # 共享：JSZip 组包、mcmeta/manifest、下载、包图标（icon.js）
│   │   ├── upload/               # 拖放/选择文件、字体 @font-face 注入预览
│   │   └── ui/                   # tab 切换、参数表单、包图标预览（pack-icon.js）
│   └── vendor/
│       ├── jszip/jszip.min.js + LICENSE      # 本地自托管（3d-totem libarries 惯例）
│       └── filesaver/FileSaver.min.js + LICENSE
└── scripts/                      # Node 自检脚本（.mjs，可选：语法/SEO 检查）
```

- ES Module 依赖方向单向：core ← i18n ← ui/upload/pack ← fontcraft/classic ← app.js；不用顶层 await（Chromium 89+/FF 89+ 才支持）
- 文件名全小写 + 连字符；页面专属选择器不进 style.css 之外乱堆；浏览器模块用 `.js`，Node 自检脚本用 `.mjs`
- 临时脚本、截图、测试产物不留在项目目录

## 八、本地服务、端口与 SSL（硬性规则）

- server.js：Express 4，`"type": "module"`
- HTTPS 证书：`D:/mkcert/localhost.pem` 与 `D:/mkcert/localhost-key.pem`
- 证书不存在时自动退化为**仅 HTTP**：HTTP 端口直接提供页面（不做跳转），阻止启动失败
- 端口：禁用 80、443、8080、8443、8888 及附近数字。本项目使用 **HTTPS 9667 / HTTP 9666**（两端口接近，且不与已启用服务冲突）
- HTTP → HTTPS 跳转必须**按请求主机名**重定向（`https://${req.hostname}:${httpsPort}${req.url}`），不得硬编码 localhost；不支持 HTTPS 的场景不跳转、保留 HTTP
- 启动守卫 `if (process.argv[1] === fileURLToPath(import.meta.url))` 便于被检查脚本 import
- 静态目录挂载与 404 回退 404.html，参照 mc-skin-wallpapers-creator server.js

## 九、依赖与外部资源清单

| 资源 | 来源 | 用途 |
|---|---|---|
| mdui 2.1.4 css/global.js | cdn.jsdmirror.com | UI 框架 |
| Material Symbols Outlined | gstatic.aby.pub | 图标 |
| fusion-pixel / Unifont 六字体 | cdn.jsdmirror.com/gh/nkqa/homepage@main/static/fonts/ | 界面字体 |
| JSZip、FileSaver | static/vendor 本地自托管 | 打包与下载 |
| express ^4.21.2 | npm（仅本地 server） | 开发服务器 |

统计（clarity.js）照搬参考项目；Google gtag 仅在 cube-3d-text 有，本项目如需再加。

## 十、验收清单

- [ ] 13 语言全部翻译到位，切换即时生效且跨标签页同步；lzh_hans 由 lzh 派生
- [ ] 界面字体随语言切换区域字形；像素字体固定 normal 字重
- [ ] FontCraft：拖放/点击上传、6 参数 + 图标替换 + 描述、全部版本（1.13 ~ 26.3，含最新 97.1 min/max_format 字段）、zip 下载、otf 提示；woff/woff2（及 1.20.5+ 的 otf）自动转 ttf；字体回退 provider 实测并回填文档
- [ ] Classic：ttf/otf/woff/woff2 全格式、逐页绘制可停止/重置、JE（unicode_page + glyph_sizes.bin + pack.mcmeta）与 BE（glyph_XX + manifest.json + mcpack）两种输出、进度文案
- [ ] 两模式互跳链接与 Pen 行为一致（站内 tab 切换）
- [ ] 包名自定义：modern 下载 `<包名>.zip`；classic `<包名>.zip/.mcpack` 且 BE `manifest.header.name` = 包名；留空时回退默认命名
- [ ] 平台选基岩版时「游戏版本」整行隐藏（display:none），同行描述格式撑满
- [ ] 表单字段最窄 180px：窄屏（320/360）下每字段独占一行、无横向溢出
- [ ] 包图标未手动替换时按 2.4 规则由字体生成（白底黑字两行，包名 > 字体名 > 文件名；第二行「字体包」随语言）；无名称/异常回退 `static/img/pack-default.png`
- [ ] 本地 https://localhost:9667 可用，http://<任意主机名>:9666 按主机名跳 HTTPS
- [ ] Chrome 85 / Firefox 79 / Safari 14.1 基线：不用顶层 await、OffscreenCanvas、createImageBitmap；WeakRef/Object.hasOwn 有降级
