// i18n 主模块：12 语言、Cookie 跨标签页同步、?lang= 参数、lzh_hans 派生。
// 机制完全参照 minecraft-skin-pack-creator / cube-3d-text。

import { toSimplified } from './simplified.js';

export const LANGUAGE_ORDER = [
  'zh_hans', 'zh_meme', 'zh_hant', 'yue', 'lzh',
  'ja', 'ko', 'en_us', 'ru', 'id', 'de'
];

const derivedLanguages = { lzh_hans: 'lzh' };
export const sourceLanguage = code => derivedLanguages[code] || code;

let language = 'zh_hans';
const dictionaries = new Map();
const languageListeners = new Set();
let languageTicket = 0;

export const locales = {
  zh_hans: 'zh-CN', zh_meme: 'zh-CN', zh_hant: 'zh-TW',
  yue: 'yue-Hant-HK', lzh: 'lzh-Hant', lzh_hans: 'lzh-Hans',
  ja: 'ja-JP', ko: 'ko-KR',
  en_us: 'en-US', ru: 'ru-RU', id: 'id-ID', de: 'de-DE'
};

export function locale() { return locales[language] || 'zh-CN'; }
export function currentLanguage() { return language; }
export function isLanguage(code) {
  return code === 'lzh_hans' || LANGUAGE_ORDER.includes(code);
}

// 文言数字转汉字：仅 lzh / lzh_hans 使用
const DIGITS = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const UNITS = ['', '十', '百', '千'];
const GROUPS = ['', '萬', '億'];

function hanGroup(n) {
  let s = '';
  let zero = false;
  for (let u = 0; n > 0; u++, n = Math.floor(n / 10)) {
    const d = n % 10;
    if (d === 0) {
      zero = s !== '';
    } else {
      if (zero) { s = DIGITS[0] + s; zero = false; }
      s = DIGITS[d] + UNITS[u] + s;
    }
  }
  return s;
}

function hanNumber(num) {
  const groups = [];
  let n = Math.floor(num);
  while (n > 0) { groups.push(n % 10000); n = Math.floor(n / 10000); }
  let s = '';
  for (let i = groups.length - 1; i >= 0; i--) s += hanGroup(groups[i]) + GROUPS[i];
  return s || DIGITS[0];
}

export function displayNumber(value) {
  if (language !== 'lzh' && language !== 'lzh_hans') return String(value);
  const str = String(value);
  const m = str.match(/^(\d+)(\.\d+)?$/);
  if (!m) return str;
  const intPart = hanNumber(Number(m[1]));
  const decPart = m[2] ? '·' + m[2].slice(1).split('').map(c => DIGITS[Number(c)] || c).join('') : '';
  return intPart + decPart;
}

export function matchLanguage(tags) {
  for (const raw of tags) {
    const tag = String(raw).toLowerCase();
    if (tag === 'yue' || tag.startsWith('zh-yue')) return 'yue';
    if (tag === 'zh-meme') return 'zh_meme';
    if (tag === 'ja' || tag.startsWith('ja-')) return 'ja';
    if (tag === 'ko' || tag.startsWith('ko-')) return 'ko';
    if (tag === 'en' || tag.startsWith('en-')) return 'en_us';
    if (tag === 'ru' || tag.startsWith('ru-')) return 'ru';
    if (tag === 'de' || tag.startsWith('de-')) return 'de';
    if (tag === 'id' || tag === 'in' || tag.startsWith('id-')) return 'id';
    if (tag === 'zh' || tag.startsWith('zh-')) {
      if (/hant|tw|hk|mo/.test(tag)) return 'zh_hant';
      return 'zh_hans';
    }
  }
  return 'en_us';
}

const languageParamHeads = ['zh', 'yue', 'lzh', 'ja', 'ko', 'en', 'ru', 'id', 'in', 'de'];

export function matchLanguageParam(value) {
  if (!value) return '';
  const tag = String(value).toLowerCase().replace(/-/g, '_');
  if (tag === 'lzh_hant' || tag === 'lzh') return 'lzh';
  if (tag === 'lzh_hans' || tag === 'lzh_cn' || tag === 'lzh_sg') return 'lzh_hans';
  if (derivedLanguages[tag] || LANGUAGE_ORDER.includes(tag)) return tag;
  const head = tag.split('_')[0];
  if (!languageParamHeads.includes(head)) return '';
  const tags = [tag.replace(/_/g, '-')];
  const matched = matchLanguage(tags);
  return matched === 'en_us' ? '' : matched;
}

export function readLanguageParam() {
  return matchLanguageParam(new URL(window.location.href).searchParams.get('lang'));
}

export function syncLanguageParam(code) {
  const url = new URL(window.location.href);
  url.searchParams.set('lang', code);
  window.history.replaceState(null, '', url);
}

const LANGUAGE_COOKIE = 'mcnekoLanguage';
const LANGUAGE_COOKIE_SECONDS = 60 * 60 * 24 * 365;
const LEGACY_LANGUAGE_COOKIES = ['wallpaperLanguage', 'achievementLanguage', 'langKeyLanguage', 'skinpackLanguage'];
const LANGUAGE_SYNC_KEY = 'mcnekoLanguageSync';

function writeCookie(code) {
  document.cookie = `${LANGUAGE_COOKIE}=${encodeURIComponent(code)}; Max-Age=${LANGUAGE_COOKIE_SECONDS}; Path=/; SameSite=Lax; Secure`;
}

export function saveLanguageCookie(code) {
  writeCookie(code);
  try { localStorage.setItem(LANGUAGE_SYNC_KEY, `${code}:${Date.now()}`); } catch (e) { /* 隐私模式忽略 */ }
}

export function readLanguageCookie() {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LANGUAGE_COOKIE}=([^;]*)`));
  if (match && isLanguage(decodeURIComponent(match[1]))) return decodeURIComponent(match[1]);
  // legacy cookie 命中则提升为共享 cookie
  for (const name of LEGACY_LANGUAGE_COOKIES) {
    const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
    if (m && isLanguage(decodeURIComponent(m[1]))) {
      const code = decodeURIComponent(m[1]);
      writeCookie(code);
      return code;
    }
  }
  return '';
}

export function watchSharedLanguage(apply) {
  try {
    window.addEventListener('storage', event => {
      if (event.key === LANGUAGE_SYNC_KEY && event.newValue) apply(event.newValue.split(':')[0]);
    });
  } catch (e) { /* 忽略 */ }
  window.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      const match = readLanguageCookie();
      if (match && match !== language) apply(match);
    }
  });
  window.addEventListener('focus', () => {
    const match = readLanguageCookie();
    if (match && match !== language) apply(match);
  });
}

export function t(key, params = {}) {
  const dict = dictionaries.get(language) || {};
  let value = key in dict ? dict[key] : key in (dictionaries.get('zh_hans') || {}) ? dictionaries.get('zh_hans')[key] : key;
  if (typeof value !== 'string') return key;
  return value.replace(/\{(\w+)\}/g, (whole, name) => {
    if (!(name in params)) return whole;
    return params.name === 'number' ? displayNumber(params.number) : String(params[name]);
  });
}

export function installDictionary(code, dictionary) {
  dictionaries.set(code, dictionary || {});
}

async function loadDictionary(code) {
  const src = sourceLanguage(code);
  if (!dictionaries.has(src)) {
    const res = await fetch(new URL(`./${src}.json`, import.meta.url));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    installDictionary(src, await res.json());
  }
  if (code !== src && !dictionaries.has(code)) {
    const base = dictionaries.get(src);
    const converted = {};
    for (const k of Object.keys(base)) {
      const v = base[k];
      converted[k] = typeof v === 'string' ? toSimplified(v) : v;
    }
    installDictionary(code, converted);
  }
}

const languageNameKeys = {
  zh_hans: 'hans', zh_meme: 'meme', zh_hant: 'hant', yue: 'yue', lzh: 'lzh',
  ja: 'ja', ko: 'ko', en_us: 'en_us', ru: 'ru', id: 'id', de: 'de'
};

// 简体文言没有独立词条名，菜单里直接用固定名称，其余语言取当前词典的语言名。
const languageLabel = () => language === 'lzh_hans' ? '简体文言' : t(languageNameKeys[language] || 'hans');

// data-i18n-* 绑定的属性列表（与参考项目一致）
const I18N_ATTRS = ['aria-label', 'title', 'content', 'label', 'headline', 'helper', 'placeholder', 'description'];

function bind(element, property, value) {
  if (property.startsWith('aria-')) element.setAttribute(property, value);
  else if (property in element) element[property] = value;
  else element.setAttribute(property, value);
}

export function bindStaticText(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => {
    const params = {};
    for (const attr of el.attributes) {
      if (attr.name.startsWith('data-i18n-param-')) params[attr.name.slice(16)] = attr.value;
    }
    el.textContent = t(el.getAttribute('data-i18n'), params);
  });
  root.querySelectorAll('[data-i18n-aria-label]').forEach(el => bind(el, 'aria-label', t(el.getAttribute('data-i18n-aria-label'))));
  // 含标签的文案（例如页脚署名里的链接）按 HTML 写入，避免显示成纯文本
  root.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'));
  });
  for (const attr of I18N_ATTRS.slice(1)) {
    root.querySelectorAll(`[data-i18n-${attr}]`).forEach(el => {
      const params = {};
      for (const a of el.attributes) {
        if (a.name.startsWith('data-i18n-param-')) params[a.name.slice(16)] = a.value;
      }
      bind(el, attr, t(el.getAttribute(`data-i18n-${attr}`), params));
    });
  }
}

export function refreshTranslations() {
  bindStaticText(document);
}

export function updateLanguageMenu() {
  const label = languageLabel();
  const trigger = document.querySelector('.language-dropdown [slot="trigger"]');
  if (trigger) {
    const tooltip = trigger.querySelector('mdui-tooltip');
    if (tooltip) bind(tooltip, 'content', t('language', { name: label }));
    bind(trigger, 'aria-label', t('language', { name: label }));
  }
  const menu = document.querySelector('.language-menu');
  if (menu && menu.value !== language) menu.value = language;
  for (const item of document.querySelectorAll('.language-menu mdui-menu-item')) {
    item.selected = item.value === language;
  }
}

export function onLanguageChange(listener) {
  languageListeners.add(listener);
  return () => languageListeners.delete(listener);
}

// Open Graph 的 og:locale 取值，与壁纸生成器的 SEO 规则一致
const OG_LOCALES = {
  zh_hans: 'zh_CN', zh_meme: 'zh_CN', zh_hant: 'zh_TW', yue: 'yue_HK',
  lzh: 'lzh', lzh_hans: 'lzh_Hans', ja: 'ja_JP', ko: 'ko_KR',
  en_us: 'en_US', ru: 'ru_RU', id: 'id_ID', de: 'de_DE'
};

function setMetaContent(selector, value) {
  if (typeof value !== 'string' || value === '') return;
  const element = document.querySelector(selector);
  if (element) element.setAttribute('content', value);
}

export function updatePageMeta(titleKey, descriptionKey) {
  document.documentElement.lang = locales[language] || 'zh-CN';
  document.documentElement.dataset.fontLang = isLanguage(language) ? language : '';
  // 标题结尾与壁纸生成器保持一致，统一带上站点署名后缀。
  const title = titleKey ? `${t(titleKey)} - Minecraft(我的世界)MCNeko中文论坛` : '';
  const description = descriptionKey ? t(descriptionKey) : '';
  if (title) {
    document.title = title;
    setMetaContent('meta[property="og:title"]', title);
    setMetaContent('meta[name="twitter:title"]', title);
  }
  if (description) {
    setMetaContent('meta[name="description"]', description);
    setMetaContent('meta[property="og:description"]', description);
    setMetaContent('meta[name="twitter:description"]', description);
  }
  // 整组 SEO 元信息随语言同步，结构对齐壁纸生成器 / 成就生成器
  setMetaContent('meta[name="keywords"]', t('metaKeywords'));
  setMetaContent('meta[property="og:site_name"]', t('appTitle'));
  setMetaContent('meta[property="og:locale"]', OG_LOCALES[language]);
  const structured = document.getElementById('structuredData');
  if (structured) {
    try {
      const data = JSON.parse(structured.textContent);
      data.name = t('appTitle');
      if (description) data.description = description;
      structured.textContent = JSON.stringify(data);
    } catch { /* JSON-LD 解析失败时保留静态内容 */ }
  }
}

export async function setLanguage(code) {
  if (!isLanguage(code)) return false;
  const ticket = ++languageTicket;
  try {
    await loadDictionary(code);
  } catch (reason) {
    import('../core/dom.js').then(({ notify }) => notify(t('languageFailed', { reason: String(reason) })));
    return false;
  }
  if (ticket !== languageTicket) return false; // 旧请求不得覆盖较新选择
  language = code;
  updatePageMeta('appTitle', 'pageDescription');
  bindStaticText(document);
  updateLanguageMenu();
  for (const listener of languageListeners) listener(code);
  return true;
}

export function bindLanguageMenu() {
  const menu = document.querySelector('.language-menu');
  if (!menu) return;
  menu.addEventListener('change', () => {
    changeLanguage(menu.value).catch(reason => {
      import('../core/dom.js').then(({ notify }) => notify(t('languageFailed', { reason: String(reason) })));
    });
  });
}

async function changeLanguage(code) {
  if (!await setLanguage(code)) return;
  saveLanguageCookie(code);
  syncLanguageParam(code);
}

// 初始语言：?lang= → Cookie → navigator.languages 匹配 → 回退 zh_hans；自动选择不写 Cookie
export const languageReady = (async () => {
  const initial = readLanguageParam() || readLanguageCookie() || matchLanguage(navigator.languages || [navigator.language]);
  await setLanguage(isLanguage(initial) ? initial : 'zh_hans');
  syncLanguageParam(language);
  bindLanguageMenu();
  watchSharedLanguage(code => { if (isLanguage(code)) setLanguage(code); });
})();
