import { getLang } from '../core/i18n.js';

/* Надписи «Вдохновения дня» (js/inspire/). Сами тексты — с сервера (поле inspire у недели), у каждой части свои. */
export const INS = {
  ru: { title: 'Вдохновение дня', fresh: 'Новое — открой и прочитай', notice: '✨ Вдохновение дня: {text}' },
  ua: { title: 'Натхнення дня', fresh: 'Нове — відкрий і прочитай', notice: '✨ Натхнення дня: {text}' },
  en: { title: 'Inspiration of the day', fresh: 'New — open and read', notice: '✨ Inspiration of the day: {text}' },
};

/** Надпись на языке приложения; vars — подстановки {name}. */
export function ins(key, vars = {}) {
  const s = (INS[getLang()] || INS.ru)[key] ?? INS.ru[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
