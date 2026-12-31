import { h } from '../../core/dom.js';
import { bodygraph } from './bodygraph.js'; // рисунок по образцу: силуэт, плавные каналы, планеты по бокам (226)
import { zonedToUtc, chart, composite, PAIR_KINDS, CENTERS, BODIES, CHANNELS } from './calc.js';
import { crossKey } from './crosses.js';
import { TX, HP, crossName } from './texts.js'; // тексты на языке приложения — с сервера (js/library/)
const fold = (title, ...body) => h('details', { class: 'help__folder' }, h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, title)), h('div', { class: 'help__folder-body' }, ...body));
const para = (b, t) => (t ? h('p', {}, h('b', {}, b), ' ', t) : null);
const item = (title, ...rows) => h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, title), ...rows);
const row = (n, v) => h('li', {}, h('span', {}, n), h('b', {}, v));
const gateText = (T, g) => (T.gates[g] ? `${T.gates[g][0]} — ${T.gates[g][1]}` : '');
const channelOf = (T, id) => { const [a, b] = id.split('–'); return T.channels[`${a}-${b}`] || T.channels[`${b}-${a}`]; };
const centerList = (T, list) => list.map((c) => T.centers[c].name).join(', ') || '—';

/** Расшифровка карты: тип, авторитет, профиль, определённость, крест (имя из 192), центры, каналы, все ворота. */
function decoding(r, T) {
  const U = T.ui;
  const Ty = T.types[r.type];
  const Au = T.authorities[r.authority];
  const [l1, l2] = r.profile.split('/').map(Number);
  const Pr = T.profiles[r.profile];
  const Df = T.definition[Math.min(r.definition, 4)];
  const An = T.angles[r.angle];
  const cross = crossName(T, crossKey(r.cross[0], r.angle), r.angle);
  // ворота → где стоят: «Солнце Л 8.2» (Личность), «Луна Д 43.4» (Дизайн)
  const at = {};
  for (const [src, mark] of [[r.personality, U.P], [r.design, U.D]]) {
    for (const b of BODIES) (at[src[b].gate] ||= []).push(`${T.bodies[b]} ${mark} ${src[b].gate}.${src[b].line}`);
  }
  return fold(U.decoding,
    h('p', { class: 'faint' }, T.source),
    item(`${U.type}: ${Ty.name}`, para(U.role, Ty.role), para(U.energy, Ty.howEnergyWorks), para(U.strategy, Ty.strategy),
      para(U.signature, Ty.signature), para(U.notSelf, Ty.notSelfTheme), para(U.aura, Ty.aura),
      para(U.withThem, Ty.withThem), para(U.practice, Ty.practicalGuidance)),
    item(`${U.authority}: ${Au.name}`, para(U.feel, Au.feel), para(U.howToDecide, Au.howToDecide), para(U.pitfall, Au.pitfalls)),
    item(`${U.profile} ${r.profile}${Pr ? ` — ${Pr[0]}` : ''}`, Pr ? h('p', {}, Pr[1]) : null,
      para(U.linePersonality, T.lines[l1]), para(U.lineDesign, T.lines[l2])),
    Df ? item(`${U.definition}: ${Df[0]}`, h('p', {}, Df[1])) : null,
    item(`${U.cross}: ${cross || (An ? An[0] : '')}`, h('p', { class: 'faint' }, T.crossNote), An ? para(`${An[0]}.`, An[1]) : null,
      ...[[U.sunP, r.cross[0]], [U.earthP, r.cross[1]], [U.sunD, r.cross[2]], [U.earthD, r.cross[3]]]
        .map(([n, g]) => para(`${n} — ${g}:`, gateText(T, g)))),
    item(U.centers, ...Object.keys(CENTERS).map((c) => {
      const on = r.defined.includes(c);
      const x = T.centers[c];
      return h('div', {}, para(`${x.name} — ${on ? U.isDefined : U.isOpen}:`, `${x.theme} ${on ? x.definedMeaning : x.undefinedMeaning}`),
        on ? null : para(U.question, `«${x.question}»`));
    })),
    r.channels.length ? item(U.channels, h('p', { class: 'faint' }, T.circuitNote),
      ...r.channels.map((id) => { const c = channelOf(T, id); return c ? para(`${id} — ${U.channel} ${c[0]} (${T.circuits[c[1]]}):`, c[2]) : null; })) : null,
    item(U.gates, h('p', { class: 'faint' }, U.gatesNote),
      ...Object.keys(at).map(Number).sort((a, b) => a - b).map((g) => para(`${g} (${at[g].join(', ')}):`, gateText(T, g)))));
}

/* МОМЕНТ РОЖДЕНИЯ (владелец 04.12.2026: «даже если нет времени — расшифровывать как есть, показывать, что это неточно;
   время за основу — 00 часов ночи»). Нет времени — 00:00, нет города (часового пояса) — пояс этого телефона; что взято
   условно — помечено, под картой пишется, что расчёт приблизительный. Без даты — посчитать нечего. */
const deviceTz = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Kyiv';
export function birthOf(p) {
  if (!p?.date) return null;
  const tz = p.city && typeof p.city === 'object' && p.city.tz ? p.city.tz : null;
  return { date: p.date, time: p.time || '00:00', tz: tz || deviceTz(), noTime: !p.time, noCity: !tz };
}
const utcOf = (b) => zonedToUtc(b.date, b.time, b.tz);
/** Карта дорисована после загрузки — сказать экрану: кнопки «Слушать» встанут и у неё (js/listen/, событие gsl:content). */
const contentReady = () => globalThis.document?.dispatchEvent(new CustomEvent('gsl:content'));
/** Пометки «приблизительно» под картой; name — чья (у пары). */
function approx(b, name = '') {
  const P = HP().ui;
  const who = name ? `${name}: ` : '';
  return [b.noTime ? h('p', { class: 'hd__approx' }, who + P.approxTime) : null, b.noCity ? h('p', { class: 'hd__approx' }, who + P.approxCity) : null].filter(Boolean);
}

/* Астрономия (~400 КБ) — при первом разборе; дальше карта рисуется сразу. Иначе каждая перерисовка на миг оставляла вместо
   карты «Считаю…», страница становилась короче, и прокрутка прыгала вверх (27.12.2026). */
let astronomy = null;
function drawInto(body, paint, failText) {
  const run = () => {
    try {
      paint(astronomy);
    } catch (err) {
      console.error(err);
      body.replaceChildren(h('p', { class: 'faint' }, failText));
    }
  };
  if (astronomy) return run();
  return import('./astronomy.js').then((A) => { astronomy = A; run(); contentReady(); })
    .catch(() => body.replaceChildren(h('p', { class: 'faint' }, failText)));
}

/* Карточка «Human Design»: тип, авторитет, профиль, крест, центры, каналы, активации Личности и Дизайна. Нужна дата;
   время и город — для точности (без них — 00:00 и пояс телефона, с пометкой). Библиотека астрономии (astronomy.js,
   ~400 КБ) грузится только здесь, когда карточку открыли, — запуск приложения не тяжелеет. */
export function hdCard({ date, time, city, caption = null }) {
  const T = TX();
  const U = T.ui;
  const b = birthOf({ date, time, city });
  const head = [h('h2', { class: 'card__title' }, U.title), caption ? h('p', { class: 'chart__src' }, caption) : null];
  if (!b) return h('section', { class: 'card hd' }, ...head, h('p', { class: 'faint' }, U.needData));
  const body = h('div', {}, h('p', { class: 'faint' }, U.counting));
  drawInto(body, (A) => {
    const r = chart(A, utcOf(b));
    const acts = (src) => h('ul', { class: 'pyth__lines hd__acts' }, ...BODIES.map((x) => row(T.bodies[x], `${src[x].gate}.${src[x].line}`)));
    const cross = crossName(T, crossKey(r.cross[0], r.angle), r.angle);
    body.replaceChildren(
      ...approx(b),
      bodygraph(r, CHANNELS, T),
      h('ul', { class: 'pyth__lines' },
        row(U.type, T.types[r.type].name), row(U.authority, T.authorities[r.authority].name), row(U.profile, T.profiles[r.profile] ? `${r.profile} ${T.profiles[r.profile][0]}` : r.profile), // сразу с названием (владелец 28.11.2026: «1/3 — и название»)
        row(U.cross, `${r.cross[0]}/${r.cross[1]} | ${r.cross[2]}/${r.cross[3]}`)),
      cross ? h('p', { class: 'faint' }, cross) : null,
      h('h3', { class: 'caps mx__cap' }, U.centers),
      h('p', {}, h('b', {}, U.defined), centerList(T, r.defined)),
      h('p', {}, h('b', {}, U.open), centerList(T, r.open)),
      h('h3', { class: 'caps mx__cap' }, U.channels),
      h('p', {}, r.channels.join(' · ') || '—'),
      h('details', { class: 'help__folder' }, h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, U.activations)),
        h('div', { class: 'help__folder-body hd__cols' },
          h('div', {}, h('p', { class: 'caps' }, U.personality), acts(r.personality)),
          h('div', {}, h('p', { class: 'caps' }, U.design), acts(r.design)))),
      decoding(r, T));
  }, U.loadError);
  return h('section', { class: 'card hd' }, ...head, body);
}

/** Расшифровка пары (тексты — ./pair/): тип пары, как общаться с каждым, общие центры, открытые центры пары, каналы
    (кто что приносит, кто ведёт), уроки пары по видам каналов. */
function pairDecoding(T, P, ra, rb, c, names) {
  const U = T.ui;
  const kinds = [...new Set(c.channels.map((x) => x.kind))];
  const open = Object.keys(CENTERS).filter((k) => !c.defined.includes(k));
  const fa = (ch) => { const set = new Set([...Object.values(ra.personality), ...Object.values(ra.design)].map((x) => x.gate)); return set.has(ch[0]) && set.has(ch[1]); };
  return fold(P.ui.decoding,
    item(`${P.ui.typeCap}: ${T.types[c.type].name}`, h('p', {}, P.typeInPair[c.type])),
    item(P.ui.eachType, ...[[names[0], ra], [names[1], rb]].map(([n, r]) => para(`${n} — ${T.types[r.type].name}.`, T.types[r.type].withThem))),
    c.defined.length ? item(P.ui.definedCap, ...c.defined.map((k) => para(`${T.centers[k].name}:`, P.centers[k].defined))) : null,
    item(P.ui.openCap, ...(open.length ? open.map((k) => para(`${T.centers[k].name}:`, P.centers[k].open)) : [h('p', {}, P.ui.openNone)])),
    c.channels.length ? item(P.ui.channelsCap, ...c.channels.map((x) => {
      const ch = channelOf(T, x.id);
      const who = x.kind === 'lead' || x.kind === 'compromise' ? ` — ${P.ui.leads} ${fa(x.ch) ? names[0] : names[1]}` : '';
      return para(`${x.id}${ch ? ` «${ch[0]}»` : ''} · ${T.pairKinds[x.kind][0]}${who}.`, ch ? ch[2] : '');
    })) : null,
    item(P.ui.lessonsCap, h('p', { class: 'faint' }, P.ui.lessonsLead), ...kinds.map((k) => h('p', {}, P.lessons[k]))),
    h('p', { class: 'faint' }, U.pairLegend));
}

/** Human Design пары (владелец 04.12.2026: «мужская и женская карты маленькие, общая — большая»): две карты рядом, под
    ними общий бодиграф (светлое — первый, красное — второй, полоса — оба), тип пары, виды каналов и расшифровка пары.
    a, b — { date, time, city }; names — подписи над малыми картами. */
export function pairHdCard(a, b, caption, names = null) {
  const T = TX();
  const U = T.ui;
  const P = HP();
  const who = names || [U.you, U.partner];
  const ba = birthOf(a);
  const bb = birthOf(b);
  const head = [h('h2', { class: 'card__title' }, U.pairTitle), h('p', { class: 'chart__src' }, caption)];
  if (!ba || !bb) return h('section', { class: 'card hd' }, ...head, h('p', { class: 'faint' }, U.needBoth));
  const body = h('div', {}, h('p', { class: 'faint' }, U.counting));
  drawInto(body, (A) => {
    const ra = chart(A, utcOf(ba));
    const rb = chart(A, utcOf(bb));
    const c = composite(ra, rb);
    const all = (r) => Object.fromEntries([...Object.values(r.personality), ...Object.values(r.design)].map((x, i) => [i, x]));
    const view = { personality: all(ra), design: all(rb), defined: c.defined, channels: c.channels.map((x) => x.id) };
    const small = (name, r) => h('div', { class: 'hd__one' }, h('p', { class: 'caps hd__one-name' }, name),
      bodygraph(r, CHANNELS, T, { cols: false }), h('p', { class: 'hd__one-type' }, T.types[r.type].name));
    body.replaceChildren(
      ...approx(ba, who[0]), ...approx(bb, who[1]),
      h('h3', { class: 'caps mx__cap' }, P.ui.eachTitle),
      h('div', { class: 'hd__duo' }, small(who[0], ra), small(who[1], rb)),
      h('h3', { class: 'caps mx__cap' }, P.ui.bigTitle),
      bodygraph(view, CHANNELS, T, { cols: false }),
      h('p', { class: 'faint' }, U.pairLegend),
      h('ul', { class: 'pyth__lines' }, row(U.pairType, T.types[c.type].name), row(who[0], T.types[ra.type].name), row(who[1], T.types[rb.type].name)),
      h('p', {}, h('b', {}, U.commonCenters), centerList(T, c.defined)),
      ...Object.keys(PAIR_KINDS).map((k) => {
        const ids = c.channels.filter((x) => x.kind === k).map((x) => x.id);
        return ids.length ? h('div', {}, h('p', {}, h('b', {}, `${T.pairKinds[k][0]}: `), ids.join(' · ')), h('p', { class: 'faint' }, T.pairKinds[k][1])) : null;
      }).filter(Boolean), // replaceChildren(null) печатает «null» — пустые виды убираем
      pairDecoding(T, P, ra, rb, c, who));
  }, U.loadError);
  return h('section', { class: 'card hd' }, ...head, body);
}
