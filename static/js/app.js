// 字体包生成器入口：只负责引用各功能模块，具体实现按功能分目录存放。
// 目录约定：
//   app/       启动流程（tab 切换、布局兜底、版本下拉、描述默认值、boot）
//   classic/   1.13 前的旧版资源包生成流程
//   core/      DOM 查询等通用工具
//   fontcraft/ 1.13+ 字体生成流程
//   i18n/      界面词典与翻译
//   pack/      包内容与版本定义
//   ui/        界面组件
//   upload/    上传处理

import './app/mode-tabs.js';
import './i18n/meme-credit.js';
import './app/layout-watch.js';
import './app/classic-version.js';
import './app/desc-defaults.js';
import './app/bootstrap.js';
