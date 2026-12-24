import { h } from '../../core/dom.js';
import { matrix, pairMatrix } from './calc.js';
import { TX } from './texts/index.js';
import { openZoom } from '../../zoom/zoom.js'; // рисунок на весь экран с увеличением (235)
import { PL } from './places/index.js'; // тексты по местам матрицы: хвост, работа… (229) // тексты на языке приложения (218)
import { MP } from './pair/index.js'; // пара: что значит каждое место для союза (04.12.2026)
import { PPL, PLOVE } from './pair-places/index.js'; // тексты мест для пары: «пары с энергией…», не «люди» (24.12.2026)
const fold = (title, ...body) => h('details', { class: 'help__folder' }, h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, title)), h('div', { class: 'help__folder-body' }, ...body));
const para = (b, t) => (t ? h('p', {}, h('b', {}, b), ' ', t) : null);
/* Раздел под рисунком — свёрнут (владелец 27.11.2026: «экран короткий, не видно, откуда цифры»); открыт только один,
   поэтому числа всегда рядом с рисунком. */
const sec = (title, ...body) => h('details', { class: 'help__folder', name: 'mx-sec' }, h('summary', { class: 'help__folder-summary' }, h('span', { class: 'help__folder-title' }, title)), h('div', { class: 'help__folder-body' }, ...body));
const row = (n, v, keys = null) => h('li', keys ? { 'data-keys': keys, tabindex: '0' } : {}, h('span', {}, n), h('b', {}, String(v)));
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/* Карточка «Матрица судьбы (Ладини)»: схема точек (SVG), род, любовь и деньги, предназначения, карта здоровья,
   расшифровка. Тексты — texts/<язык>.js. */

/** Аркан в позиции: что значит позиция (about), затем энергия — суть, плюс, минус, любовь, деньги, тело, как вывести в плюс. */
function arcanaBlock(T, label, n, about = null) {
  const x = T.arcana[n];
  const U = T.ui;
  return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${label}: ${n} — ${x.name}`), about ? h('p', { class: 'faint' }, about) : null,
    para(U.essence, x.essence), para(U.plus, x.plus), para(U.minus, x.minus), para(U.loveL, x.love),
    para(U.moneyL, x.money), para(U.healthL, x.health), para(U.howTo, x.howTo));
}
const short = (T, n) => `${n} — ${T.arcana[n].name}`;

/* Блоки мест берут тексты из L: у человека — PL (places/), у пары — PPL (pair-places/, тот же текст «про пару»). */

/** Кармический хвост «Г2-Г1-Г»: вступление, классическая программа (если есть) и у каждого числа — только текст хвоста
   (ячейка places/tail, 229): что принесено из прошлого и как проработать. */
function tailBlock(T, tail, L = PL) {
  const U = T.ui;
  const X = L('tail');
  const prog = T.tails[tail.join('-')];
  return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${X.ui.title}: ${tail.join(' · ')}`),
    ...X.intro.map((t) => h('p', { class: 'faint' }, t)),
    prog ? h('div', {}, h('p', {}, h('b', {}, `${U.program} «${prog[0]}»`)), para(U.was, prog[1]), para(U.task, prog[2])) : h('p', { class: 'faint' }, U.noProgram),
    ...tail.map((n) => h('div', {}, h('p', {}, h('b', {}, short(T, n))), para(X.ui.past, X.text[n].past), para(X.ui.how, X.text[n].how))));
}

/** Центр (Д) — главная цифра матрицы (владелец 27.11.2026: «то, что там есть, и ещё полное описание аркана»): где черпает
   силы (ячейка center) + полное описание аркана (ячейка codes: описание, рекомендации, над чем работать) + занятия (work). */
function centerBlock(T, n, L = PL) {
  const C = L('center');
  const X = L('codes');
  const W = L('work');
  const A = X.text[n];
  return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${C.ui.title}: ${short(T, n)}`), h('p', { class: 'faint' }, C.ui.lead),
    para(C.ui.power, C.text[n]),
    h('p', {}, h('b', {}, `${X.ui.title}: ${A.title}`)),
    h('p', {}, h('b', {}, X.ui.about)), ...A.about.map((t) => h('p', {}, t)),
    para(X.ui.recs, A.recs), para(X.ui.minus, A.minus), para(C.ui.work, W.text[n]));
}

/** Предназначения (личное, Небо, Земля, социальное, духовное, планетарное): что значит предназначение (texts) + духовное
   послание его числа (ячейка places/purpose, 233). Число уже было выше — послание не повторяется. */
function purposeBlocks(T, P) {
  const X = PL('purpose');
  const seen = new Set();
  return ['personal', 'sky', 'earth', 'social', 'spiritual', 'planetary'].map((k) => {
    const n = P[k];
    const first = !seen.has(n);
    seen.add(n);
    return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${T.purposes[k][0]}: ${short(T, n)}`), h('p', { class: 'faint' }, T.purposes[k][1]),
      ...(first ? [h('p', {}, h('b', {}, X.ui.title)), ...X.text[n].about.map((t) => h('p', {}, t))] : [h('p', { class: 'faint' }, X.ui.same)]));
  });
}

/** Верх матрицы — Б и Б1 (таланты, ангелы: что даётся сейчас): только текст верха (ячейка places/top, 232).
   Третья сверху (Б2) — отдельный блок «работа» сразу после. */
function topBlock(T, b, b1, L = PL) {
  const X = L('top');
  const one = (label, n) => h('div', {}, h('p', {}, h('b', {}, `${label}: ${short(T, n)}`)), ...X.text[n].about.map((t) => h('p', {}, t)));
  return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${X.ui.title}: ${b} · ${b1}`), h('p', { class: 'faint' }, X.ui.lead),
    ...(b1 === b ? [one(`${X.ui.b} · ${X.ui.b1}`, b)] : [one(X.ui.b, b), one(X.ui.b1, b1)])); // одно число на обоих местах — текст один раз
}

/** Работа — третья цифра сверху (Б2): только текст о работе (ячейка places/work, 229). */
function workBlock(n, L = PL) {
  const X = L('work');
  return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${X.ui.title}: ${n}`), h('p', { class: 'faint' }, X.ui.lead), h('p', {}, X.text[n]));
}

/** Вход в денежный канал (В2): только текст о деньгах (ячейка places/money, 231). Пол человека матрица не знает,
   поэтому у 3 и 4 — оба текста: для женщины и для мужчины. */
function moneyBlock(T, n, L = PL) {
  const X = L('money');
  const M = X.text[n];
  return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${X.ui.title}: ${short(T, n)}`), h('p', { class: 'faint' }, X.ui.lead),
    M.intro ? h('p', {}, M.intro) : null, para(X.ui.prof, M.prof), para(X.ui.woman, M.woman), para(X.ui.man, M.man), para(X.ui.block, M.block));
}

/** Минус главных точек (А, Б, В, Г): текст «над чем работать» (ячейка places/minus, 234) + «как проработать» —
   рекомендации из полного описания аркана (ячейка codes). Одно число на нескольких точках — текст один раз. */
function minusBlocks(T, p, L = PL) {
  const X = L('minus');
  const C = L('codes');
  const keys = ['A', 'B', 'C', 'D'];
  const nums = [...new Set(keys.map((k) => p[k]))];
  return [h('p', { class: 'faint' }, X.ui.lead), ...nums.map((n) => {
    const where = keys.filter((k) => p[k] === n).map((k) => T.points[k][0]).join(', ');
    return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${where}: ${short(T, n)}`),
      ...X.text[n].about.map((t) => h('p', {}, t)), para(X.ui.how, C.text[n].recs));
  })];
}

/** Расшифровка личной матрицы: центр, главные точки, минус, ангелы сверху, работа, деньги, предназначения, хвост, род,
   любовь и деньги, возрасты, чакры — каждое место своей папкой. */
function decoding(r, T) {
  const p = r.points;
  const P = r.purposes;
  const U = T.ui;
  const tail = [r.rays.d.x2, r.rays.d.x1, p.D]; // классическая запись Г2-Г1-Г
  const ageKeys = ['A', 'F', 'B', 'G', 'C', 'Y', 'D', 'K']; // круг Ладини: от А по часовой, каждые 10 лет
  const pur = (k) => arcanaBlock(T, T.purposes[k][0], P[k], T.purposes[k][1]);
  const PLc = (k) => PL(k).ui.cap;
  /* Каждое место — своя папка (владелец 27.11.2026: «чтобы каждый раздел был отдельно и было видно»). */
  return fold(U.decoding,
    h('p', { class: 'faint' }, T.source),
    fold(PLc('center'), centerBlock(T, p.E)), // центр — первым и полностью (230)
    fold(U.mainPoints, ...['A', 'B', 'C', 'D'].map((k) => arcanaBlock(T, T.points[k][0], p[k], T.points[k][1]))),
    fold(PLc('minus'), ...minusBlocks(T, p)), // минус главных точек (234)
    fold(PLc('top'), topBlock(T, p.B, r.rays.b.x1)), // ангелы сверху: Б · Б1 (232)
    fold(PLc('work'), workBlock(r.rays.b.x2)), // работа: Б2 (229)
    fold(PLc('money'), moneyBlock(T, r.rays.c.x2)), // деньги: вход в денежный канал В2 (231)
    fold(PLc('purpose'), ...purposeBlocks(T, P)), // предназначения — духовные послания (233)
    fold(PLc('tail'), tailBlock(T, tail)), // кармический хвост (229)
    fold(U.rodCap, pur('male'), pur('female')),
    fold(U.loveMoney,
      arcanaBlock(T, U.love, r.loveMoney.love, T.special.love), arcanaBlock(T, U.money, r.loveMoney.money, T.special.money),
      arcanaBlock(T, U.balance, r.loveMoney.balance, T.special.balance)),
    fold(U.ages, h('p', { class: 'faint' }, U.agesNote),
      h('ul', { class: 'pyth__lines' }, ...ageKeys.map((k, i) => row(T.ages[i], short(T, p[k]))))),
    fold(U.health, h('p', { class: 'faint' }, T.healthNote),
      ...r.health.rows.map((x) => para(`${T.chakras[x.id][0]} (${U.agesTotal} ${short(T, x.total)}):`, T.chakras[x.id][1]))));
}

// Карта здоровья: из каких точек рисунка строка (тело | энергия)
const CHAKRA_KEYS = { sahasrara: 'A B', ajna: 'a1 b1', vishuddha: 'a2 b2', anahata: 'a3 b3', manipura: 'E', svadhisthana: 'c2 d2', muladhara: 'C D' };
const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
}

/* Цвета чакр (владелец 28.11.2026: «цветные кружочки, как тут»; «считаться должно везде одинаково, по правилу Ладини,
   и выделять те точки»): цвет — по точкам карты здоровья (CHAKRA_KEYS ниже), сверху и слева от края к центру —
   фиолетовый, синий, голубой, зелёный; центр — жёлтый; справа и снизу — красный на краю (Муладхара В·Г) и оранжевый
   на В+Д · Г+Д (Свадхистана = вход в денежный канал и в канал отношений, у автора метода — ближе к центру). На образце
   владельца оранжевыми были соседние с краем (В+(В+Д)) — это другая школа (matrica-sudby.ru), у Ладини — В+Д (236). */
const CHAKRA_COLOR = { sahasrara: 'violet', ajna: 'blue', vishuddha: 'sky', anahata: 'green', manipura: 'yellow', svadhisthana: 'orange', muladhara: 'red' };
// точка → цвет, прямо из CHAKRA_KEYS: цвет и счёт карты здоровья не могут разойтись
const DOT_COLOR = Object.fromEntries(Object.entries(CHAKRA_KEYS).flatMap(([id, keys]) => keys.split(' ').map((k) => [k, CHAKRA_COLOR[id]])));
// Возраст на круге: семь чисел между точками, подписи как на образце (1–2,5 … 8,5–9), к ним прибавляется десяток
const AGE_STEPS = [[1, 2.5], [2.5, 3.5], [3.5, 4], [5], [6, 7.5], [7.5, 8.5], [8.5, 9]];

/** Круг возрастов вокруг матрицы (владелец 28.11.2026: «обязательно внешний круг с годами жизни»): у восьми наружных
    точек — «0 лет», «10 лет»…; между ними — семь чисел (calc.js → ages) и их возраст, подписанный вдоль радиуса. */
function ageRing(svg, r, T, O) {
  const RL = 159; // линия круга — сразу за наружными кружками (их край — 155)
  const at = (deg, rad) => [O + rad * Math.cos(deg * Math.PI / 180), O + rad * Math.sin(deg * Math.PI / 180)];
  const fmt = (v) => String(v).replace('.', T.ui.dec);
  svg.append(el('circle', { cx: O, cy: O, r: RL, class: 'mx__line mx__age-ring' }));
  r.ages.forEach((nums, i) => {
    const base = 180 + 45 * i; // А слева (0 лет), дальше по часовой — каждые 45° десять лет
    const [lx, ly] = at(base, 186);
    svg.append(el('text', { x: lx, y: ly + 3, class: 'mx__age-main' }, T.ages[i]));
    nums.forEach((v, j) => {
      const deg = base + 45 * (j + 1) / 8;
      const [nx, ny] = at(deg, 167);
      svg.append(el('text', { x: nx, y: ny + 2.5, class: 'mx__age-num' }, String(v)));
      const label = AGE_STEPS[j].map((a) => fmt(a + 10 * i)).join('–');
      const flip = Math.cos(deg * Math.PI / 180) < 0; // левая половина — текст не вверх ногами
      const [ax, ay] = at(deg, 174);
      svg.append(el('text', { x: ax, y: ay, class: 'mx__age-yr', 'text-anchor': flip ? 'end' : 'start', 'dominant-baseline': 'middle',
        transform: `rotate(${flip ? deg + 180 : deg} ${ax} ${ay})` }, label));
    });
  });
}

function drawing(r, T, { ring = false } = {}) {
  const p = r.points;
  const R = r.rays;
  // с кругом возрастов поле шире: подписи лет выходят за наружные точки
  const svg = el('svg', { viewBox: ring ? '-50 -50 400 400' : '-8 -8 316 316', class: 'mx__svg', role: 'img', 'aria-label': T.ui.aria });
  /* Геометрия по образцу владельца (27.11.2026: «как на рисунке — линии диагональные, цифры на своих уровнях, круг,
     наружные круги соединить»; 28.11.2026: «круг больше, промежутки больше; три первые цифры в каждом направлении — на
     одном уровне, у линий рода тоже»): восемь наружных точек на радиусе 140 (А, Б, В, Г — по сторонам света, род — по
     углам); во всех восьми направлениях второе число — на стороне квадрата или ромба (99), третье — посередине (72);
     у А, Б, В, Г четвёртое — на внутреннем круге (42). */
  const O = 150;
  const DIR = { a: [-1, 0], b: [0, -1], c: [1, 0], d: [0, 1], f: [-1, -1], g: [1, -1], y: [1, 1], k: [-1, 1] };
  const pos = (k, rad) => { const [dx, dy] = DIR[k]; const n = Math.hypot(dx, dy); return [O + (dx / n) * rad, O + (dy / n) * rad]; };
  const RING = [140, 99, 72, 42];
  const outer = ['a', 'f', 'b', 'g', 'c', 'y', 'd', 'k'].map((k) => pos(k, RING[0]).join(',')).join(' ');
  svg.append(
    el('polygon', { points: outer, class: 'mx__line' }), // наружный восьмиугольник через все внешние кружки
    el('polygon', { points: ['f', 'g', 'y', 'k'].map((k) => pos(k, RING[0]).join(',')).join(' '), class: 'mx__line' }), // квадрат рода
    el('polygon', { points: ['b', 'c', 'd', 'a'].map((k) => pos(k, RING[0]).join(',')).join(' '), class: 'mx__line' }), // ромб А–Б–В–Г
    ...Object.keys(DIR).map((k) => { const [x, y] = pos(k, RING[0]); return el('line', { x1: x, y1: y, x2: O, y2: O, class: 'mx__line' }); }), // лучи
    el('circle', { cx: O, cy: O, r: RING[3], class: 'mx__line mx__ring' })); // внутренний круг
  if (ring) ageRing(svg, r, T, O);
  const at = {}; // ключ точки → [x, y, кружок]
  let id = '';
  // size: true — наружная/центр (15), false — обычная (11), 'sm' — точка канала любви и денег (8)
  const dot = (x, y, v, size) => {
    const col = DOT_COLOR[id];
    const sm = size === 'sm';
    const c = el('circle', { cx: x, cy: y, r: sm ? 8 : size ? 15 : 11, class: `mx__dot${size === true ? ' mx__dot--big' : ''}${col ? ` mx__dot--${col}` : ''}` });
    at[id] = [x, y, c];
    svg.append(c, el('text', { x, y: y + (sm ? 3 : 4), class: `mx__num${sm ? ' mx__num--sm' : ''}${col ? ` mx__num--${col === 'yellow' ? 'dark' : 'light'}` : ''}` }, String(v)));
  };
  const named = (key, ...a) => { id = key; dot(...a); };
  // А слева, Б сверху, В справа, Г снизу, Д в центре; род — углы квадрата
  [['A', 'a'], ['B', 'b'], ['C', 'c'], ['D', 'd'], ['F', 'f'], ['G', 'g'], ['Y', 'y'], ['K', 'k']].forEach(([K, k]) => named(K, ...pos(k, RING[0]), p[K], true));
  named('E', O, O, p.E, true);
  // род (диагонали): на тех же уровнях, что и у сторон — на стороне ромба и посередине
  ['f', 'g', 'y', 'k'].forEach((k) => [R[k].x1, R[k].x2].forEach((v, i) => named(`${k}${i + 1}`, ...pos(k, RING[i + 1]), v, false)));
  /* Канал любви и денег — как у Ладини, пунктир от входа в денежный канал (В+Д, справа посередине) к входу в канал
     отношений (Г+Д, снизу посередине); точка баланса — где он пересекает диагональ, $ — ближе к В, ♥ — ближе к Г.
     Точки канала мелкие (как на образце), чтобы не налегали на соседние. */
  const lm = r.loveMoney;
  const [cx2, cy2] = pos('c', RING[2]);
  const [dx2, dy2] = pos('d', RING[2]);
  const on = (t) => [cx2 + (dx2 - cx2) * t, cy2 + (dy2 - cy2) * t]; // точка на пунктире: 0 — у В+Д, 1 — у Г+Д
  svg.append(el('line', { x1: cx2, y1: cy2, x2: dx2, y2: dy2, class: 'mx__line mx__line--dash' }));
  [['money', 0.25, lm.money], ['bal', 0.5, lm.balance], ['love', 0.75, lm.love]].forEach(([k, t, v]) => named(k, ...on(t), v, 'sm'));
  const [mx, my] = on(0.25);
  const [lx, ly] = on(0.75);
  svg.append(el('text', { x: mx + 11, y: my + 15, class: 'mx__sign' }, '$'), el('text', { x: lx + 15, y: ly + 11, class: 'mx__sign' }, '♥'));
  // стороны: второе число — на стороне квадрата рода, третье — посередине, четвёртое — на внутреннем круге
  ['a', 'b', 'c', 'd'].forEach((k) => [R[k].x1, R[k].x2, R[k].x3].forEach((v, i) => named(`${k}${i + 1}`, ...pos(k, RING[i + 1]), v, false)));
  // Подсветка (владелец 27.11.2026: «нажимаешь на цифры — подсвечивается, откуда они берутся, в самой матрице»)
  const path = el('polyline', { class: 'mx__path' });
  svg.insertBefore(path, svg.querySelector('circle')); // линия под кружками — числа видны
  svg.light = (keys) => {
    Object.values(at).forEach(([, , c]) => c.classList.remove('is-lit'));
    svg.classList.toggle('is-tracing', Boolean(keys));
    const pts = (keys || []).map((k) => at[k]).filter(Boolean);
    pts.forEach(([, , c]) => c.classList.add('is-lit'));
    path.setAttribute('points', pts.map(([x, y]) => `${x},${y}`).join(' '));
  };
  return svg;
}

/** Строки с data-keys (и строки таблицы) подсвечивают на рисунке точки, из которых сложено число: мышь — наведение,
   палец — касание (второе касание гасит). */
function wire(card, svg) {
  let active = null;
  const show = (node) => {
    active?.classList.remove('is-on');
    active = node;
    node?.classList.add('is-on');
    svg.light(node ? node.dataset.keys.split(' ') : null);
  };
  // Раздел свернули (или открыли другой — прежний закрывается сам) — рисунок возвращается к начальному виду
  // (владелец 28.11.2026: «выделение цифр, чтобы забиралось после того, как закрывается раздел»)
  card.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { if (!d.open && active && d.contains(active)) show(null); }));
  card.querySelectorAll('[data-keys]').forEach((n) => {
    n.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(n); });
    n.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && active === n) show(null); });
    n.addEventListener('click', () => show(active === n ? null : n));
  });
  return card;
}

/** Рисунок + кнопка «Увеличить рисунок»: касание рисунка или кнопки — на весь экран, там растянуть пальцами
    (владелец 28.11.2026: «возможность увеличивать картинку, если не видит, какая цифра в круге»). */
function zoomable(pic, T) {
  const open = () => openZoom(pic.cloneNode(true));
  pic.classList.add('mx__svg--zoom');
  pic.addEventListener('click', open);
  return h('div', { class: 'mx__pic' }, pic, h('button', { type: 'button', class: 'mx__zoom', onclick: open }, T.ui.zoom));
}

export function matrixCard(iso, caption = null) {
  const r = matrix(iso);
  if (!r) return null;
  const T = TX();
  const U = T.ui;
  const P = r.purposes;
  const t = r.health.total;
  const pic = drawing(r, T, { ring: true });
  return wire(h('section', { class: 'card mx' },
    h('h2', { class: 'card__title' }, U.title),
    caption ? h('p', { class: 'chart__src' }, caption) : null,
    zoomable(pic, T),
    sec(U.rod, h('ul', { class: 'pyth__lines' },
      row(`${U.father}: ${r.lines.father.join(' – ')}`, r.lines.fatherSum, 'F f1 f2 E y2 y1 Y'),
      row(`${U.mother}: ${r.lines.mother.join(' – ')}`, r.lines.motherSum, 'G g1 g2 E k2 k1 K'))),
    sec(U.loveMoney, h('ul', { class: 'pyth__lines' }, row(U.love, r.loveMoney.love, 'd2 love bal'), row(U.money, r.loveMoney.money, 'c2 money bal'), row(U.balance, r.loveMoney.balance, 'c2 bal d2'))),
    sec(U.purposes, h('ul', { class: 'pyth__lines' }, row(T.purposes.sky[0], P.sky, 'B D'), row(T.purposes.earth[0], P.earth, 'A C'), row(T.purposes.personal[0], P.personal, 'B A D C'),
      row(U.male, P.male, 'F Y'), row(U.female, P.female, 'G K'), row(U.social, P.social, 'F G Y K'), row(U.spiritual, P.spiritual, 'A B C D F G Y K'), row(T.purposes.planetary[0], P.planetary, 'A B C D F G Y K'))),
    sec(U.health, h('table', { class: 'mx__table' },
      h('tr', {}, h('th', {}, U.chakra), h('th', {}, U.body), h('th', {}, U.energy), h('th', {}, U.total)),
      ...r.health.rows.map((x) => h('tr', { 'data-keys': CHAKRA_KEYS[x.id] }, h('td', {}, T.chakras[x.id][0]), h('td', {}, String(x.body)), h('td', {}, String(x.energy)), h('td', {}, String(x.total)))),
      h('tr', { class: 'mx__sum' }, h('td', {}, U.sum), h('td', {}, String(t.body)), h('td', {}, String(t.energy)), h('td', {}, String(t.total))))),
    decoding(r, T)), pic);
}

/** Карточка «Матрица пары»: рисунок союза (точки двоих сложены), точки ромба, любовь и деньги, предназначения с формулой
   (владелец 27.11.2026: «Небо пары 5» рядом с «17» наверху путало — Небо пары = верх + низ, подписано), полная расшифровка
   каждой точки по всем сферам. */
export function pairCard(isoA, isoB, caption) {
  const r = pairMatrix(isoA, isoB);
  if (!r) return null;
  const T = TX();
  const U = T.ui;
  const p = r.points;
  const P = r.purposes;
  const lm = r.loveMoney;
  const pp = T.pair;
  const f = (label, formula) => `${label} (${formula})`;
  const items = [
    ['center', U.center, p.E, 'E'], ['a', pp.a[0], p.A, 'A'], ['b', pp.b[0], p.B, 'B'], ['c', pp.c[0], p.C, 'C'], ['d', pp.d[0], p.D, 'D'],
    ['love', pp.love[0], lm.love, 'd2 love bal'], ['money', pp.money[0], lm.money, 'c2 money bal'],
    ['sky', f(pp.sky[0], `${pp.skyF}: ${p.B} + ${p.D}`), P.sky, 'B D'], ['earth', f(pp.earth[0], `${pp.earthF}: ${p.A} + ${p.C}`), P.earth, 'A C'],
    ['personal', f(pp.personal[0], pp.personalF), P.personal, 'B A D C'], ['social', f(pp.social[0], pp.socialF), P.social, 'F G Y K'],
    ['spiritual', f(pp.spiritual[0], pp.spiritualF), P.spiritual, 'A B C D F G Y K'],
  ];
  const pic = drawing(r, T);
  return wire(h('section', { class: 'card mx' },
    h('h2', { class: 'card__title' }, U.pairTitle),
    h('p', { class: 'chart__src' }, caption),
    h('p', { class: 'faint' }, pp.lead),
    zoomable(pic, T),
    ...[[U.mainPoints, 0, 5], [U.loveMoney, 5, 7], [U.purposes, 7, 12]].map(([title, from, to]) =>
      sec(title, h('ul', { class: 'pyth__lines' }, ...items.slice(from, to).map(([, label, n, keys]) => row(label, n, keys))))),
    pairDecoding(r, T)), pic);
}

/* РАСШИФРОВКА ПАРЫ ПО МЕСТАМ (владелец 04.12.2026: «по каждому разделу для пары — хвост, работа, любовь… что им
   проходить, какие уроки, с чем пара пришла в этот мир — как в полномасштабной расшифровке»). Каждое место — своя папка,
   как у одного человека, и тексты чисел те же — из материалов владельца по местам (places/); сверху у места — что оно
   значит для пары и как проходить его вдвоём (pair/). */
function frame(M, key) {
  const [what, how] = M.places[key];
  return [h('p', { class: 'mx__pair-for' }, h('b', {}, M.ui.forPair), ' ', what), h('p', { class: 'mx__pair-for' }, h('b', {}, M.ui.together), ' ', how)];
}

/** Полное описание аркана для пары (PDF «22 кода», ячейка codes — текст «про пару»): описание, рекомендации, над чем работать. */
function fullArcana(T, label, n, about = null) {
  const X = PPL('codes');
  const A = X.text[n];
  return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${label}: ${short(T, n)}`), about ? h('p', { class: 'faint' }, about) : null,
    h('p', {}, h('b', {}, `${X.ui.title}: ${A.title}`)), ...A.about.map((t) => h('p', {}, t)), para(X.ui.recs, A.recs), para(X.ui.minus, A.minus));
}

/** Предназначения союза: подпись пары, формула и духовное послание числа (places/purpose); повтор числа — один раз. */
function pairPurposes(T, P, pp) {
  const X = PPL('purpose');
  const seen = new Set();
  return ['personal', 'sky', 'earth', 'social', 'spiritual'].map((k) => {
    const n = P[k];
    const first = !seen.has(n);
    seen.add(n);
    return h('div', { class: 'chart__item' }, h('p', { class: 'caps' }, `${pp[k][0]}: ${short(T, n)}`), h('p', { class: 'faint' }, pp[k][1]),
      ...(first ? [h('p', {}, h('b', {}, X.ui.title)), ...X.text[n].about.map((t) => h('p', {}, t))] : [h('p', { class: 'faint' }, X.ui.same)]));
  });
}

function pairDecoding(r, T) {
  const M = MP();
  const p = r.points;
  const pp = T.pair;
  const U = T.ui;
  const lm = r.loveMoney;
  const tail = [r.rays.d.x2, r.rays.d.x1, p.D]; // хвост пары — та же запись Г2-Г1-Г
  const PLc = (k) => PPL(k).ui.cap;
  return fold(U.pairDecoding,
    h('p', { class: 'faint' }, M.ui.lead),
    fold(pp.center[0], ...frame(M, 'center'), centerBlock(T, p.E, PPL)),
    fold(M.ui.main, ...['a', 'b', 'c', 'd'].map((k) => h('div', {}, ...frame(M, k), fullArcana(T, pp[k][0], p[k.toUpperCase()], pp[k][1])))),
    fold(PLc('tail'), ...frame(M, 'tail'), tailBlock(T, tail, PPL)),
    fold(PLc('minus'), ...frame(M, 'minus'), ...minusBlocks(T, p, PPL)),
    fold(M.ui.love, ...frame(M, 'love'), fullArcana(T, pp.love[0], lm.love, pp.love[1]), para(U.loveL, PLOVE()[lm.love])),
    fold(PLc('money'), ...frame(M, 'money'), moneyBlock(T, r.rays.c.x2, PPL), fullArcana(T, pp.money[0], lm.money, pp.money[1])),
    fold(PLc('work'), ...frame(M, 'work'), workBlock(r.rays.b.x2, PPL)),
    fold(PLc('top'), ...frame(M, 'top'), topBlock(T, p.B, r.rays.b.x1, PPL)),
    fold(PLc('purpose'), ...frame(M, 'purpose'), ...pairPurposes(T, r.purposes, pp)));
}
