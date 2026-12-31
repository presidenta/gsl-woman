/* ПРЕЖНИЕ ОТВЕТЫ — НА НОВУЮ АНКЕТУ (владелец 28.12.2026: «если где-то они склеены, их надо расклеить», «сократи»). Что стало
   с каждым прежним вопросом — правила сервера, они приезжают вместе с анкетой (form.splits, form.covers, form.two, form.one; planner:
   gsl/anketa/split.js — там же и объяснение, функция та же). Неясное не додумываем: человек ответит заново, а прежний ответ
   остаётся рядом, в old. */

const code = (v) => (v === 'need' ? 'n' : v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Что из прежнего ответа ясно для новой строки: отметка, вариант, { give, want } или undefined. */
function carry(v, rule) {
  if (typeof rule === 'string') {
    if (typeof v === 'string') return v && rule.includes(code(v)) ? v : undefined;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
    const sides = Object.entries(v).filter(([, m]) => typeof m === 'string' && m && rule.includes(code(m)));
    return sides.length ? Object.fromEntries(sides) : undefined;
  }
  if (Array.isArray(v)) {
    const list = v.map((k) => rule[k]).filter(Boolean);
    return list.length ? list : undefined;
  }
  return typeof v === 'string' ? rule[v] : undefined;
}

/** Ответы по новой анкете: { answers, old } — old — прежние ответы. Есть новый ответ — он главнее перенесённого.
    form — { splits, covers, two, one }. */
export function upgrade(answers, { splits, covers, two, one } = {}) {
  const out = { ...answers };
  const old = {};
  const unclear = new Set();
  for (const [key, to] of Object.entries(splits || {})) {
    if (!(key in out)) continue;
    old[key] = out[key];
    delete out[key];
    for (const [part, rule] of Object.entries(to)) {
      if (part in answers) continue;
      const v = carry(old[key], rule);
      if (v === undefined) continue;
      if (part in out && !same(out[part], v)) {
        const wide = covers?.[part] || {};
        if (wide[out[part]] === v) continue;
        if (wide[v] !== out[part]) unclear.add(part);
      }
      out[part] = v;
    }
  }
  for (const k of unclear) delete out[k];
  for (const k of two || []) {
    if (out[k] !== '?') continue;
    old[k] = '?';
    delete out[k];
  }
  for (const k of one || []) {
    if (!(k in out) || out[k] === '+') continue; // интерес: выбрано или пусто
    old[k] = out[k];
    delete out[k];
  }
  return { answers: out, old };
}

/** Лишний вопрос: все условия hideIf сошлись («Мои дети: Нет» — вопросы о моих детях). Не виден, но ответ на нём цел. */
export const isHidden = (item, get) => Boolean(item.hideIf?.every(([key, ...values]) => [].concat(get(key) ?? []).some((v) => values.includes(v))));
