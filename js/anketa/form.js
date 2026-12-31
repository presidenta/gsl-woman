import { add, h } from '../core/dom.js';
import { dateField } from '../date-field/date-field.js';
import { switchRow } from '../ui/controls.js';
import { at } from './texts.js';
import { saveButton } from './save-button.js';
import { isHidden } from './upgrade.js';

/* ФОРМА «ЕДИНОЙ АНКЕТЫ ПАРТНЁРА» — одна на приложение (screens/anketa/) и страницу гостя (anketa.html, public.js).
   Вопросы — с сервера (planner: gsl/anketa/form-ru.js), здесь только вид. Ответ — { «блок.пункт»: значение }.

   formView(form, opts):
     get(key) / set(key, value) — ответы (value undefined — снять);
     intim: { inline: true, marks(), setMark(key, mark), own?(section), addOwn?(section, text), removeOwn?(w),
            share?: { get(), set(on) } } — карта
            прямо в анкете (в приложении — те же отметки, что в «Интим 18⁺»; own/addOwn — свои пункты, есть только там) или
            { inline: false, count, href } — ссылка на карту;
     second: true — вторая анкета, «Честный тест»; next — кнопка в конце главной (переход к ней);
     save() — отправить личные данные (кнопка «Сохранить», save-button.js); false — до сервера не дошло;
     open:  Set ключей раскрытых блоков (переживает перерисовку). */

/** Разделы второй анкеты (владелец 28.12.2026: «сделай отдельной анкетой… вторая сразу после главной»). */
export const SECOND = ['exchange'];

const TRI = [['+', '+'], ['-', '−'], ['?', '?']];
const COUNTED = new Set(['tri', 'chores', 'give', 'deal', 'pick', 'multi', 'date', 'time', 'place']);

/* ЗНАК — ВНУТРИ КВАДРАТИКА (владелец 28.12.2026: «плюс-минус в квадратике ставь… квадратик больше, чтобы знак вопроса поместился»):
   [+] [−] [?] одного размера, нажатый закрашен; ещё раз — снять. Так во всей анкете. */
function toggles(options, value, onChange, name = null) {
  let current = value;
  const group = h('div', { class: 'anketa-sq', role: 'radiogroup', ...(name ? { 'aria-label': name } : {}) });
  const buttons = options.map(([v, label]) => h('button', {
    type: 'button', class: `anketa-sq__b${label.length > 1 ? ' anketa-sq__b--text' : ''}`, role: 'radio', dataset: { v },
    onclick: () => { current = current === v ? undefined : v; paint(); onChange(current); },
  }, label));
  const paint = () => buttons.forEach((b, i) => b.setAttribute('aria-checked', String(options[i][0] === current)));
  paint();
  group.append(...buttons);
  return group;
}

/* СЛОВА-КНОПКИ (владелец 28.12.2026: «возле каждого слова поставь квадратик», «можно прям в списке»): в кнопке — пустой квадратик
   и слово, нажато — галочка. Идут в строку с переносом. Один вариант: новое слово снимает прежнее; несколько (many): none —
   вариант, который снимает остальные («Не курю»). Ещё раз по отмеченному — снять. */
function checks(options, value, onChange, { many = false, none = null, name } = {}) {
  let current = many ? [...(Array.isArray(value) ? value : [])] : value === undefined ? [] : [value];
  const pick = (v) => {
    if (current.includes(v)) current = current.filter((x) => x !== v);
    else if (!many || v === none || (none && current.includes(none))) current = [v];
    else current = [...current, v];
    paint();
    onChange(many ? (current.length ? current : undefined) : current[0]);
  };
  const buttons = options.map(([v, text]) => h('button', {
    type: 'button', class: 'anketa-check', role: many ? 'checkbox' : 'radio', dataset: { v }, onclick: () => pick(v),
  }, h('span', { class: 'anketa-check__box', 'aria-hidden': 'true' }), h('span', { class: 'anketa-check__text' }, text)));
  const paint = () => buttons.forEach((b, i) => b.setAttribute('aria-checked', String(current.includes(options[i][0]))));
  paint();
  return h('div', { class: 'anketa-checks', role: many ? 'group' : 'radiogroup', 'aria-label': name }, ...buttons);
}

function input(type, value, onChange, { max = 200, ph = '' } = {}) {
  const el = h('input', { class: 'input anketa-input', type, value: value || '', maxlength: String(max), placeholder: ph });
  // Сразу по вводу, а не только при уходе с поля: ввела город и закрыла приложение — запись была бы потеряна (26.11.2026)
  const save = () => onChange(el.value.trim() || undefined);
  el.addEventListener('input', save);
  el.addEventListener('change', save);
  return el;
}

/** Название страны на языке приложения ('ua' → украинский); браузер не умеет — код страны. */
function countryName(cc, lang) {
  try {
    return new Intl.DisplayNames([lang === 'ua' ? 'uk' : lang || 'ru'], { type: 'region' }).of(cc) || cc;
  } catch {
    return cc;
  }
}

/* ГОРОД РОЖДЕНИЯ (владелец 26.11.2026: «база с готовыми городами, автоподбор при вводе — город, посёлок; для правильного
   расчёта карт»). Подсказки — с сервера (planner src/geo/, GeoNames: СНГ и Балтия — все пункты с сёлами, Европа — от
   500 жителей, мир — от 15 000). Выбрала из списка — в ответе подпись, координаты и часовой пояс; ввела своё — текст.
   geo(q) — подсказки [{ id, name, region, cc, lat, lon, tz }]; нет сети — поле просто принимает текст.
   placeInput — само поле со списком, без подписи: им же пользуется «Добавить человека» в разборе по дате (js/screens/charts/). */
export function placeInput({ value: v, set, geo, lang }) {
  const el = h('input', {
    class: 'input anketa-input', type: 'text', value: typeof v === 'string' ? v : v?.text || '',
    maxlength: '160', placeholder: at('placePh'), autocomplete: 'off',
  });
  const list = h('div', { class: 'anketa-geo', role: 'listbox', hidden: true });
  const where = h('p', { class: 'faint anketa-geo__where' });
  const showWhere = (val) => {
    if (val && typeof val === 'object') where.textContent = `📍 ${val.lat.toFixed(2)}, ${val.lon.toFixed(2)}${val.tz ? ` · ${val.tz}` : ''}`;
    else where.textContent = val && geo ? at('placePick') : '';
  };
  showWhere(v);
  let timer = null;
  let seq = 0;
  const pickPlace = (p, text) => {
    el.value = text;
    const val = { text, id: p.id, lat: p.lat, lon: p.lon, tz: p.tz, cc: p.cc };
    set(val);
    showWhere(val);
    list.hidden = true;
  };
  el.addEventListener('input', () => {
    const q = el.value.trim();
    set(q || undefined);
    showWhere(q || undefined);
    clearTimeout(timer);
    if (!geo || q.length < 2) { list.hidden = true; return; }
    timer = setTimeout(async () => {
      const mine = ++seq;
      let found = [];
      try { found = await geo(q); } catch { found = []; }
      if (mine !== seq) return; // пришёл ответ на старые буквы — уже не нужен
      list.replaceChildren(...found.map((p) => {
        const sub = [p.region, countryName(p.cc, lang)].filter(Boolean).join(', ');
        const text = [p.name, sub].filter(Boolean).join(', ');
        return h('button', { type: 'button', class: 'anketa-geo__item', role: 'option', onclick: () => pickPlace(p, text) },
          h('span', { class: 'anketa-geo__name' }, p.name), sub ? h('span', { class: 'anketa-geo__region' }, sub) : null);
      }));
      list.hidden = !found.length;
    }, 250);
  });
  return [el, list, where, geo ? h('p', { class: 'faint anketa-geo__credit' }, at('placeCredit')) : null];
}

function placeField(item, key, opts, set) {
  return h('div', { class: 'anketa-q' }, ...label(item.label), ...placeInput({ value: opts.get(key), set, geo: opts.geo, lang: opts.lang }));
}

const label = (text, hint) => [h('p', { class: 'anketa-q__label' }, text), hint ? h('p', { class: 'faint anketa-q__hint' }, hint) : null];

/** Один пункт. */
function itemView(item, key, opts, changed) {
  const set = (v) => { opts.set(key, v); changed(); };
  const v = opts.get(key);
  const title = item.short || item.label;
  switch (item.type) {
    case 'tri':
      return h('div', { class: 'anketa-q anketa-q--row' }, h('p', { class: 'anketa-q__label' }, title), toggles(item.two ? TRI.slice(0, 2) : TRI, v, set, item.label)); // two — только «+ / −»
    case 'chores':
      return h('div', { class: 'anketa-q anketa-q--row' }, h('p', { class: 'anketa-q__label' }, title), toggles([...TRI, ['need', at('need')]], v, set, item.label));
    case 'give': {
      const cur = { ...(v || {}) };
      const part = (k, name) => h('div', { class: 'anketa-duo__side' }, h('span', { class: 'anketa-duo__who' }, name),
        toggles(TRI, cur[k], (x) => { if (x) cur[k] = x; else delete cur[k]; set(Object.keys(cur).length ? { ...cur } : undefined); }, `${item.label}: ${name}`));
      return h('div', { class: 'anketa-q' }, ...label(title), h('div', { class: 'anketa-duo' }, part('give', at('give', { part: opts.part })), part('want', at('want'))));
    }
    case 'deal': {
      const cur = { ...(v || {}) };
      const follow = h('div', { class: 'anketa-deal__follow' });
      const status = h('p', { class: 'anketa-deal__status' });
      // «Дам взамен» по отдельным обещаниям (владелец 22.12.2026): у каждого своя отметка, ответ — массив. Старый ответ
      // (одна отметка на весь абзац) показывается на каждом обещании, пока человек не поменяет.
      const parts = Array.isArray(item.giveParts) && item.giveParts.length > 1 ? item.giveParts : null;
      if (parts && !Array.isArray(cur.give)) cur.give = parts.map(() => (TRI.some(([k]) => k === cur.give) ? cur.give : null));
      const paint = () => {
        follow.hidden = !cur.want || cur.want === '-';
        const g = parts ? cur.give : [cur.give];
        const s = cur.want === '+' ? (g.includes('-') ? 'skew' : g.every((x) => x === '+') ? 'balance' : g.some(Boolean) ? 'attention' : null) : null;
        // «Хочу» есть, а вклад весь пуст — подсказка, а не «зона внимания» (28.12.2026)
        const state = s || (cur.want === '+' ? 'dealOpen' : '');
        status.textContent = state ? at(state, { part: opts.part }) : '';
        status.dataset.status = state;
      };
      const save = () => {
        const out = { ...cur };
        if (parts && !out.give.some(Boolean)) delete out.give;
        set(Object.keys(out).length ? out : undefined);
        paint();
      };
      const part = (k) => toggles(TRI, cur[k], (x) => { if (x) cur[k] = x; else delete cur[k]; save(); }, item[k]);
      const promise = (i) => toggles(TRI, cur.give[i] || undefined, (x) => { cur.give = cur.give.map((m, j) => (j === i ? x || null : m)); save(); }, parts[i]);
      const give = parts
        ? [item.giveTitle ? h('p', { class: 'anketa-deal__text anketa-deal__title' }, item.giveTitle) : null,
          ...parts.flatMap((t, i) => [h('p', { class: 'anketa-deal__text anketa-deal__promise' }, `${i + 1}. ${t}`), promise(i)])]
        : [h('p', { class: 'anketa-deal__text' }, item.give), part('give')];
      add(follow, // не follow.append: тот печатает пустой заголовок обещаний словом «null» (6.2, 29.12.2026)
        h('p', { class: 'anketa-deal__cap' }, at('dealGive', { part: opts.part })), ...give,
        h('p', { class: 'anketa-deal__cap' }, at('dealResult')), h('p', { class: 'anketa-deal__text' }, item.result));
      paint();
      return h('div', { class: 'anketa-q anketa-deal' },
        // Номер вопроса: 1…5, у тела — 6.1 и 6.2 (владелец 01.12.2026)
        h('p', { class: 'anketa-q__label' }, item.num ? `${item.num}${item.num.includes('.') ? '' : '.'} ${item.label}` : item.label),
        h('p', { class: 'anketa-deal__cap' }, at('dealWant')), h('p', { class: 'anketa-deal__text' }, item.want), part('want'),
        follow, status);
    }
    // cap — строка над словами («Я», «В партнёре приемлемо»); joined — продолжение вопроса выше, без своего заголовка
    case 'pick':
    case 'multi': {
      const many = item.type === 'multi';
      const cap = [item.cap, many ? at('pickMany') : null].filter(Boolean);
      return h('div', { class: `anketa-q${item.joined ? ' anketa-q--joined' : ''}` },
        item.joined ? null : h('p', { class: 'anketa-q__label' }, title),
        cap.length ? h('p', { class: 'anketa-q__cap' }, h('span', {}, cap[0]), cap[1] ? h('span', { class: 'faint' }, ` · ${cap[1].toLowerCase()}`) : null) : null,
        checks(item.options, v, set, { many, none: item.none, name: item.label }));
    }
    case 'list3': {
      const cur = Array.isArray(v) ? [...v] : ['', '', ''];
      return h('div', { class: 'anketa-q' }, ...label(item.label),
        ...[0, 1, 2].map((i) => input('text', cur[i], (x) => { cur[i] = x || ''; set(cur.some(Boolean) ? [...cur] : undefined); }, { ph: at('list3')[i] })));
    }
    case 'text':
      return h('div', { class: 'anketa-q' }, ...label(item.label), input('text', v, set, { max: item.max || 200 }));
    case 'place':
      return placeField(item, key, opts, set);
    case 'date': // руками «ДД.ММ.РРРР» или календарём число → месяц → год (js/date-field/, 18.12.2026)
      return h('div', { class: 'anketa-q anketa-q--row' }, h('p', { class: 'anketa-q__label' }, item.label), dateField(v, set));
    case 'time':
      return h('div', { class: 'anketa-q anketa-q--row' }, h('p', { class: 'anketa-q__label' }, item.label), input(item.type, v, set));
    default:
      return null;
  }
}

/* РАЗДЕЛ ПО СТРОКАМ. Над группой — одна строка, что значат знаки: своя (how) или по виду вопросов; у «О себе» (words) её
   заменяет подсказка шага. Подряд идущие интересы (one) — одной россыпью слов; пара «Ему / Мне» (duo) — одной строкой.
   opts.track — учёт скрытого: leaf — вопрос (лишний прячется), group — подзаголовок, подсказка или строка на несколько
   вопросов: видны, пока виден хоть один. */
const HOW = { tri: 'howTri', chores: 'howTri', give: 'howTri', deal: 'howTri', pick: 'howPick', multi: 'howPick' };
function blockItems(block, opts, changed) {
  const out = [];
  let head = null; // группа подзаголовка
  let sub = null; // подзаголовок внутри группы
  let how = null; // строка-подсказка и её вид
  let words = null; // россыпь слов
  let duo = null; // строка «Ему / Мне»
  const put = (node, item, key) => { for (const g of [head, sub, how]) g?.members.push(node); if (item.hideIf) opts.track.leaf(node, item); if (node && key) node.dataset.q = key; return node; }; // data-q — для отметок «совпало» (live.js)
  for (const item of block.items) {
    const key = `${block.key}.${item.key}`;
    if (!item.one) words = null;
    if (item.type === 'head') {
      const node = h(item.sub ? 'h4' : 'h3', { class: item.sub ? 'anketa-sub' : 'caps anketa-head' }, item.label);
      out.push(node);
      const g = opts.track.group(node);
      if (item.sub) { sub = g; continue; }
      [head, sub, how] = [g, null, null];
      if (item.how) { const p = h('p', { class: 'faint anketa-how' }, item.how); out.push(p); how = { ...opts.track.group(p), own: true }; }
      continue;
    }
    if (item.one) {
      if (!words) { words = h('div', { class: 'anketa-checks' }); out.push(words); }
      const btn = checks([['+', item.label]], opts.get(key), (x) => { opts.set(key, x); changed(); }, { name: item.label }).firstChild;
      btn.setAttribute('role', 'checkbox');
      btn.dataset.q = key;
      words.append(btn);
      continue;
    }
    const kind = block.words ? null : HOW[item.type];
    if (kind && !how?.own && how?.kind !== kind) {
      const p = h('p', { class: 'faint anketa-how' }, at(kind));
      out.push(p);
      how = { ...opts.track.group(p), kind };
    }
    if (item.duo) {
      if (duo?.stem !== item.duo) {
        const sides = h('div', { class: 'anketa-duo' });
        const node = h('div', { class: 'anketa-q' }, h('p', { class: 'anketa-q__label' }, item.topic), sides);
        out.push(node);
        duo = { stem: item.duo, sides, ...opts.track.group(node) };
      }
      const side = h('div', { class: 'anketa-duo__side' }, h('span', { class: 'anketa-duo__who' }, item.who), toggles(TRI, opts.get(key), (x) => { opts.set(key, x); changed(); }, item.label));
      duo.members.push(put(side, item, key));
      duo.sides.append(side);
      continue;
    }
    const node = itemView(item, key, opts, changed);
    // except — что уже выбрано в том вопросе, здесь не показывать («Я: Веганство» — «Интересно перейти на» без него)
    if (item.except) for (const b of node.querySelectorAll('.anketa-check')) opts.track.leaf(b, { hideIf: [[item.except, b.dataset.v]] });
    if (node) out.push(put(node, item, key));
  }
  return out;
}

/* ИНТИМ 18⁺ В АНКЕТЕ — как все блоки: «+ / − / ?» (владелец 08.12.2026: «анкета в одном стиле — плюс, минус и знак
   вопроса»). Отметки те же, что в «Карте желаний»: «+» — да, «?» — может быть (обсудить), «−» — не моё (видно только
   себе). Внизу раздела — свои пункты и поле «Своё желание…», где есть карта (в приложении). */
const TRI_MARK = { '+': 'yes', '?': 'maybe', '-': 'no' };
const MARK_TRI = { yes: '+', maybe: '?', no: '-' };

function intimRow(key, text, intim, changed, extra = null) {
  return h('div', { class: 'anketa-q anketa-q--row', dataset: { q: `intim.${key}` } },
    h('p', { class: 'anketa-q__label' }, text, extra),
    toggles(TRI, MARK_TRI[intim.marks()[key]], (x) => { intim.setMark(key, x ? TRI_MARK[x] : undefined); changed(); }, text));
}

function intimAdd(section, intim) {
  const field = h('input', { class: 'input anketa-input', maxlength: '120', placeholder: at('intimAddPh'), 'aria-label': at('intimAdd') });
  const form = h('form', { class: 'anketa-intim__add' }, field, h('button', { type: 'submit', class: 'btn btn--ghost btn--small' }, at('intimAdd')));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (intim.addOwn(section, field.value)) field.value = '';
  });
  return form;
}

function intimInline(block, intim, changed) {
  // Согласие показывать интим гостям — только у участника (в приложении); паре видно всегда
  const share = intim.share ? h('div', { class: 'anketa-intim__share' }, switchRow({
    title: at('shareIntim'), hint: at('shareIntimHint'), checked: intim.share.get(), onChange: (on) => intim.share.set(on),
  })) : null;
  // note — у гостя: кто увидит эти отметки (public.js)
  return [intim.note ? h('p', { class: 'anketa-consent' }, h('b', {}, intim.note)) : null, share, ...block.sections.map((s) => {
    const own = intim.own ? intim.own(s.key) : [];
    return h('div', { class: 'anketa-intim' },
      h('p', { class: 'caps anketa-intim__title' }, s.title),
      ...s.items.map(([k, text]) => intimRow(`${s.key}.${k}`, text, intim, changed)),
      ...own.map((w) => intimRow(`${s.key}.${w.id}`, w.text, intim, changed, w.mine && intim.removeOwn
        ? h('button', { type: 'button', class: 'anketa-intim__x', 'aria-label': at('intimRemove'), title: at('intimRemove'), onclick: () => intim.removeOwn(w) }, '×')
        : null)),
      intim.addOwn ? intimAdd(s.key, intim) : null);
  })];
}

/** Сколько отвечено в блоке: [отвечено, всего]. */
function progress(block, opts) {
  if (block.intim) {
    const n = opts.intim.inline ? Object.keys(opts.intim.marks()).length : opts.intim.count || 0;
    const own = (x) => (opts.intim.own ? opts.intim.own(x.key).length : 0);
    return [n, block.sections.reduce((s, x) => s + x.items.length + own(x), 0)];
  }
  const items = block.items.filter((i) => COUNTED.has(i.type) && !i.optional && !isHidden(i, opts.get));
  const done = items.filter((i) => opts.get(`${block.key}.${i.key}`) !== undefined).length;
  return [done, items.length];
}

export function formView(form, opts) {
  opts = { part: form.part, ...opts }; // часть анкеты (woman / man) — для «Готова?» / «Готов?»
  const open = opts.open || new Set();
  /* ЛИШНЕЕ СКРЫТО (владелец 28.12.2026: «детей нету — эти вопросы лишние»): условия едут с вопросом (hideIf, planner:
     gsl/anketa/hide.js) и смотрят в другие разделы, поэтому учёт — один на всю форму. Ответ на скрытом не стирается. */
  const leaves = [];
  const groups = [];
  const counts = [];
  opts.track = {
    leaf: (node, item) => leaves.push([node, item]),
    group: (node) => { const g = { node, members: [] }; groups.push(g); return g; },
  };
  const refresh = () => {
    let moved = false;
    for (const [node, item] of leaves) {
      const off = isHidden(item, opts.get);
      if (node.hidden !== off) { node.hidden = off; moved = true; }
    }
    if (!moved) return;
    for (const g of groups) g.node.hidden = g.members.length > 0 && g.members.every((m) => m.hidden);
    counts.forEach((paint) => paint());
  };
  const blockView = (block, solo = false) => {
    const count = h('span', { class: 'help__count anketa-count' });
    /* «7 из 20»: выбранное — зелёным, всего — как было (владелец 26.11.2026: «чтобы человек понимал, сколько уже выбрал»);
       интересы — «выбрано 7»: там отмечают только то, что любят */
    const picks = !block.intim && block.items.some((i) => i.one);
    const paint = () => {
      const [a, b] = progress(block, opts);
      const [before, after] = at(picks ? 'picked' : 'of', { n: '\u0001', m: b }).split('\u0001');
      count.replaceChildren(before, h('b', { class: `anketa-count__n${a > 0 ? ' is-some' : ''}` }, String(a)), after);
      count.classList.toggle('is-done', !picks && a >= b && b > 0);
    };
    counts.push(paint);
    // Личные данные (рождение) — «Сохранить»: пишется и так, по вводу, но кнопка даёт уверенность, что запомнилось
    const saver = block.private && opts.save ? saveButton({
      save: opts.save, body: () => node, isEmpty: () => block.items.every((i) => opts.get(`${block.key}.${i.key}`) === undefined),
    }) : null;
    const changed = () => { paint(); refresh(); saver?.reset(); opts.onChange?.(); };
    let body;
    if (block.intim && !opts.intim.inline) {
      body = [h('p', { class: 'help__section-lead' }, at('intimApp', { n: opts.intim.count || 0 })),
        h('a', { class: 'btn btn--ghost btn--small anketa-link', href: opts.intim.href }, at('intimOpen'))];
    } else {
      body = [
        block.lead ? h('p', { class: 'help__section-lead' }, block.lead) : null,
        block.private ? h('p', { class: 'faint anketa-private' }, `🔒 ${at('privateNote')}`) : null,
        ...(block.intim ? intimInline(block, opts.intim, changed) : blockItems(block, opts, changed)),
        ...(saver ? saver.nodes : []),
      ];
    }
    paint();
    const node = h('details', { class: `help__folder anketa-block${block.intim ? ' anketa-block--adult' : ''}` },
      h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, opts.second ? at('dealQuestions') : block.title), count),
      h('div', { class: 'help__folder-body' }, ...body));
    if (saver) node.addEventListener('input', saver.typing);
    node.open = solo || open.has(block.key); // единственный раздел шага — сразу открыт
    node.addEventListener('toggle', () => (node.open ? open.add(block.key) : open.delete(block.key)));
    return node;
  };
  const done = (node) => { refresh(); return node; };
  // second — вторая анкета («Честный тест»): её раздел сразу раскрыт
  if (opts.second) return done(h('div', { class: 'anketa-form' }, ...form.blocks.filter((b) => SECOND.includes(b.key)).map((b) => blockView(b, true))));
  // only — только эти блоки, раскрытыми (данные рождения в настройках «Про меня»); skip — без них (анкета, 26.11.2026)
  if (opts.only) return done(h('div', { class: 'anketa-form anketa-form--only' }, ...form.blocks.filter((b) => opts.only.includes(b.key)).map((b) => { open.add(b.key); return blockView(b); })));
  const blocks = form.blocks.filter((b) => ![...(opts.skip || []), ...SECOND].includes(b.key)); // вторая анкета — отдельно
  // Анкета с сервера ещё прежняя, без шагов, — разделы одним списком
  if (!form.steps?.length) return done(h('div', { class: 'anketa-form' }, ...blocks.map((b) => blockView(b))));
  return done(stepsView(form, blocks, blockView, open, opts.next));
}

/* ТРИ ШАГА (владелец 28.12.2026, резюме одобрено): «О себе» → «Интересы» → «Мы вместе», вверху — «Шаг 1 из 3»; шаг выбирается и
   нажатием на название. По желанию (интим, данные рождения) — после третьего. Где остановились — в open, пока открыт экран. */
function stepsView(form, blocks, blockView, open, next) {
  const of = (keys) => keys.map((k) => blocks.find((b) => b.key === k)).filter(Boolean);
  const total = form.steps.length;
  let now = Math.max(0, form.steps.findIndex((s) => open.has(`step:${s.key}`)));
  const cap = h('p', { class: 'anketa-steps__now' });
  const tabs = form.steps.map((s, i) => h('button', { type: 'button', class: 'anketa-steps__tab', onclick: () => go(i) }, s.title));
  const panes = form.steps.map((s, i) => {
    const list = of(s.blocks);
    const last = i === total - 1;
    const extra = last ? of(form.extra?.blocks || []) : [];
    return h('div', { class: 'anketa-step' },
      h('p', { class: 'help__section-lead anketa-step__lead' }, s.lead),
      ...list.map((b) => blockView(b, list.length === 1)),
      ...(extra.length ? [h('h3', { class: 'caps anketa-head anketa-step__extra' }, form.extra.title), ...extra.map((b) => blockView(b))] : []),
      h('div', { class: 'anketa-steps__go' },
        i > 0 ? h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => go(i - 1, true) }, at('stepBack')) : null,
        last ? next || null : h('button', { type: 'button', class: 'btn btn--gold', onclick: () => go(i + 1, true) }, at('stepNext', { title: form.steps[i + 1].title }))));
  });
  const root = h('div', { class: 'anketa-form' },
    h('div', { class: 'anketa-steps' }, cap, h('div', { class: 'anketa-steps__tabs' }, ...tabs)), ...panes);
  const paint = () => {
    cap.textContent = at('stepNow', { n: now + 1, m: total });
    panes.forEach((p, i) => { p.hidden = i !== now; });
    tabs.forEach((b, i) => { b.classList.toggle('is-past', i < now); if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  };
  function go(i, top = false) {
    open.delete(`step:${form.steps[now].key}`);
    now = i;
    open.add(`step:${form.steps[now].key}`);
    paint();
    if (top) root.scrollIntoView?.({ block: 'start' });
  }
  paint();
  return root;
}
