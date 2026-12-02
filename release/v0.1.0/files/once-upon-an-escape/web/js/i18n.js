// 6개 언어 문자열
export const LANGS = [
  ["ko", "한국어"], ["en", "English"], ["ja", "日本語"],
  ["zh-CN", "简体中文"], ["es", "Español"], ["fr", "Français"],
];

let dict = {};
let current = "en";

export async function setLang(lang) {
  current = lang;
  const res = await fetch(`i18n/${lang}.json`);
  dict = await res.json();
  document.documentElement.lang = lang;
  applyDom();
}

export function getLang() { return current; }

export function t(key, vars = {}) {
  let s = dict[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

export function applyDom(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
}
