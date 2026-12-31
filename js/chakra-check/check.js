import { h, svg } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { segmented, switchRow } from '../ui/controls.js';
import { read, writeQuiet } from '../core/store.js';
import { get as settings } from '../settings/settings.js';
import { ct } from './texts.js';
import { points, leanOf, compare, progress, enough, alarmed, WHO, SKIP } from './score.js';
import * as circles from '../circles/circles.js';

/* АНКЕТА «ЧЕК-ЛИСТ: 7 ЧАКР В ПАРЕ» (владелец 22.11.2026: вопросы «ближе к самой книжке», «и для тех, кто в
   отношениях, и кто нет»). Одна анкета — два опросника, разделены цветом: золотой блок «У вас дома» (про пару сейчас) и
   голубой «У родителей» (про семью, где человек вырос). Наверху — «Живём вместе» / «Встречаемся или пока одна»: во
   втором случае золотые блоки прячутся. Итог раздельно: «Как сейчас», «Как было у родителей», «Что повторяется» и
   «Как должно быть» из книги. Тексты и коды подсчёта — с сервера (planner/server/src/gsl/chakra-test/), расчёт —
   score.js. Ответы хранятся на этом устройстве (ключ chakra-test), чтобы анкету можно было проходить по частям.
   С 28.12.2026: сначала — только «У вас дома», «У родителей» открывается кнопкой под чакрами (уже отвечал(а) — сразу);
   кого растил один человек, отмечает это — и у строк «У родителей» есть «Рядом не было». Вывод по чакре — с половины
   ответов; тревожный знак (запугивание, контроль трат, давление деньгами, ревность) никогда не «в балансе».
   Стыковка — одна строка в screens/help/help.js (questionPlates: g.check). */

const KEY = 'chakra-test';
const SIDES = ['now', 'par'];
const ANS = ['M', 'W', 'B', 'N'];

const short = (title) => title.split(' — ')[0]; // «1-я чакра (Муладхара)»
const fill = (s, vars) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const sumOf = (p) => p.man + p.woman + p.pair;

/* В связанной паре блок «У вас дома» виден всегда (владелец 04.12.2026: «как только люди объединились в пару, его сразу
   видно — неважно, живём вместе или встречаемся»): переключателя нет, его ответы сверяются в «Мы» → «Анкеты» (js/together/). */
export function paired() {
  const p = circles.pair();
  return !!p && circles.isComplete(p);
}

function load(n) {
  const st = read(KEY, null);
  const blank = () => Array.from({ length: n }, () => ({ p1: [], place: [], p2: [] }));
  const ok = st && typeof st === 'object' && SIDES.every((k) => Array.isArray(st[k]) && st[k].length === n);
  // Режим впервые — по профилю отношений из настроек: встречаются или пока одна — только про родителей
  const mode = st?.mode || (['dating', 'single'].includes(settings().profile) ? 'apart' : 'together');
  const out = ok ? st : { mode, now: blank(), par: blank() };
  return paired() ? { ...out, mode: 'together' } : out;
}

export function chakraCheck(g) {
  const L = g.labels;
  const R = L.result;
  const st = load(g.sections.length);
  const save = () => writeQuiet(KEY, st);
  // «У родителей» — вторым шагом; кто уже отвечал про родителей или пока один — видит сразу
  const parOpen = () => st.mode === 'apart' || st.par2 === true || st.par.some((c) => [...(c?.p1 || []), ...(c?.place || []), ...(c?.p2 || [])].some((v) => v != null));
  const root = h('div', { class: 'chakra-test' });
  const classes = () => {
    root.classList.toggle('is-apart', st.mode === 'apart');
    root.classList.toggle('is-first', !parOpen());
    root.classList.toggle('is-solo', st.solo === true);
  };
  classes();
  const total = h('div', { class: 'flags-total chakra-total' });

  /** Строка одного опросника: подпись блока, вопрос, ответы (и продолжение — у жилья). */
  function row(side, label, text, options, value, onChange, extra) {
    return h('div', { class: `ct-row ct-row--${side}` },
      h('span', { class: 'ct-row__label' }, label),
      h('p', { class: 'help__text ct-row__text' }, text),
      segmented({ options, value, onChange, label: text }),
      extra || null);
  }

  /* «Рядом не было» — отдельной кнопкой под ответами строки «У родителей» (видна, когда отмечено «папы или мамы рядом не
     было»): ответ X, ещё раз — снять. */
  function away(line, value, onChange) {
    if (!L.ans.away) return line;
    let on = value === SKIP;
    const btn = h('button', { type: 'button', class: 'ct-away', role: 'checkbox' }, L.ans.away);
    const paintBtn = () => { btn.setAttribute('aria-checked', String(on)); line.classList.toggle('is-away', on); };
    btn.addEventListener('click', () => { on = !on; paintBtn(); onChange(on ? SKIP : null); });
    line.querySelector('.segmented')?.addEventListener('click', () => { on = false; paintBtn(); });
    paintBtn();
    line.append(btn);
    return line;
  }

  // Номер на экране — без вопросов, которые больше не задаются (score.off); ответы лежат по прежним номерам
  const numberOf = (ci, j) => g.sections[ci].p1.slice(0, j + 1).filter((q) => !q.score.off).length;

  /** Вопрос части 1 («Кто…»): у жилья — сначала чья территория, потом кто решал / оплачивал. */
  function whoQuestion(ci, q, j) {
    const opts = (side) => [...ANS.filter((k) => k in q.score).map((k) => ({ value: k, label: k === 'N' && q.score.never ? L.ans[side].never : L.ans[side][k] })),
      ...(side === 'now' && q.score.kids && L.ans.kids ? [{ value: SKIP, label: L.ans.kids }] : [])];
    const done = (side, line) => (side === 'par' ? away(line, st.par[ci].p1[j], (v) => { st.par[ci].p1[j] = v; save(); paint(); }) : line);
    const rows = SIDES.map((side) => {
      const got = st[side][ci];
      const set = (k) => (v) => { got[k][j] = v; save(); paint(); };
      if (!q.score.home) return done(side, row(side, L[side], q[side], opts(side), got.p1[j], set('p1')));
      const follow = h('div', { class: 'ct-follow' });
      const drawFollow = () => {
        const place = got.place[j];
        const text = place ? (place === 'rent' ? q.rent : q.own)[side] : '';
        follow.replaceChildren(...(place && place !== 'apart' ? [ // живут отдельно — кто платит, не спрашиваем
          h('p', { class: 'help__text ct-row__text' }, text), segmented({ options: opts(side), value: got.p1[j], onChange: set('p1'), label: text })] : []));
      };
      drawFollow();
      const places = g.places.map((p, i) => ({ value: p, label: L.place[side][i] }));
      return done(side, row(side, L[side], q[side], places, got.place[j], (v) => { got.place[j] = v; save(); drawFollow(); paint(); }, follow));
    });
    return h('div', { class: 'ct-q' }, h('p', { class: 'ct-q__title' }, `${numberOf(ci, j)}. ${q.t}`), ...rows);
  }

  /** Вопрос части 2 («Да · Нет»): подписи блоков — «О тебе» / «О маме» и т. п. */
  function yesQuestion(ci, s, q, k) {
    const yn = [{ value: 'yes', label: L.ans.yes }, { value: 'no', label: L.ans.no }];
    const rows = SIDES.map((side) => {
      const got = st[side][ci];
      const v = got.p2[k] === true ? 'yes' : got.p2[k] === false ? 'no' : null;
      const line = row(side, L.about[side][s.p2.who], q[side], yn, v, (x) => { got.p2[k] = x === 'yes'; save(); paint(); });
      return side === 'par' ? away(line, got.p2[k], (x) => { got.p2[k] = x; save(); paint(); }) : line;
    });
    return h('div', { class: 'ct-q' }, h('p', { class: 'ct-q__title' }, `${numberOf(ci, s.p1.length) + k + 1}.`), ...rows);
  }

  // «5 из 9» у каждой чакры (владелец 18.12.2026: как в других анкетах — видно, что заполнено); считает paint()
  const counts = g.sections.map(() => h('span', { class: 'help__count anketa-count' }));
  const folders = g.sections.map((s, ci) => h('details', { class: 'help__folder' },
    h('summary', { class: 'help__folder-summary' }, svg(icons.chevronRight, 'help__chevron'), h('span', { class: 'help__folder-title' }, s.title), counts[ci]),
    h('div', { class: 'help__folder-body' },
      h('p', { class: 'caps ct-part' }, L.part1),
      ...s.p1.map((q, j) => (q.score.off ? null : whoQuestion(ci, q, j))).filter(Boolean),
      h('p', { class: 'caps ct-part' }, L.part2, h('span', { class: 'ct-part__now' }, `. ${L.about.now[s.p2.who]}`), h('span', { class: 'ct-part__par' }, ` · ${L.about.par[s.p2.who]}`)),
      ...s.p2.items.map((q, k) => yesQuestion(ci, s, q, k)))));

  const mode = segmented({
    options: [{ value: 'together', label: L.together }, { value: 'apart', label: L.apart }],
    value: st.mode,
    label: L.mode,
    onChange: (v) => { st.mode = v; save(); classes(); paint(); },
  });

  // «У родителей» — вторым шагом, своей кнопкой; рядом — кого растил один человек
  const parBtn = h('div', { class: 'ct-second' }, h('p', { class: 'help__text' }, ct('parLead')),
    h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: () => { st.par2 = true; save(); classes(); paint(); root.scrollIntoView?.({ block: 'start' }); } }, ct('parOpen')));
  const solo = L.ans.away ? h('div', { class: 'ct-solo' }, switchRow({ title: ct('solo'), hint: ct('soloHint'), checked: st.solo === true, onChange: (on) => { st.solo = on; save(); classes(); } })) : null;

  /** Блок итога одного опросника: где больше всего напряжения, у кого перекос, что в балансе, по чакрам. */
  function block(side, leans, pts) {
    const who = (k) => R.who[side][k];
    const seen = g.sections.map((s, i) => ({ s, i, lean: leans[i], p: pts[i], n: progress(s, st[side][i]), alarm: side === 'now' && alarmed(s, st.now[i]) }))
      .filter((x) => x.n.done);
    if (side === 'now' && st.mode === 'apart') return null;
    const done = seen.filter((x) => x.lean);
    if (!seen.length) return null;
    const leaning = done.filter((x) => x.lean.length); // «больше всего напряжения» — только среди тех, где есть перекос
    const heads = leaning.length ? [fill(R.most, { chakra: leaning.reduce((a, b) => (sumOf(b.p) > sumOf(a.p) ? b : a)).s.title })] : [];
    for (const k of WHO) {
      const list = done.filter((x) => x.lean.includes(k)).map((x) => x.i + 1);
      if (list.length) heads.push(fill(R.count, { who: who(k), list: list.join(', ') }));
    }
    const calm = done.filter((x) => !x.lean.length && !x.alarm).map((x) => x.i + 1);
    if (calm.length) heads.push(fill(R.calm, { list: calm.join(', ') }));
    return h('div', { class: `ct-block ct-block--${side}` },
      h('p', { class: 'caps ct-block__title' }, R[side]),
      ...heads.map((t) => h('p', { class: 'flags-total__verdict ct-block__head' }, t)),
      h('ul', { class: 'chakra-total__list' }, ...seen.map((x) => h('li', {},
        h('b', {}, short(x.s.title)), ': ',
        x.lean?.length ? h('span', { class: 'chakra-total__lean' }, fill(R.lean, { who: x.lean.map(who).join(', ') }))
          : !x.lean ? fill(ct('few'), { n: x.n.done, m: x.n.all }) : x.alarm ? null : R.balance,
        x.alarm ? h('p', { class: 'chakra-total__alarm' }, ct('alarm'), ' ', h('a', { class: 'chakra-total__open', href: '#/archive?open=notfit' }, ct('memo'))) : null))));
  }

  /** «Что повторяется» — по чакрам, где отвечены обе строки. */
  function repeats(now, par) {
    const lines = g.sections.map((s, i) => {
      const c = compare(now[i], par[i]);
      if (!c || (!now[i].length && alarmed(s, st.now[i]))) return null; // тревожный знак — не «живёте по-своему»
      const text = c.kind === 'repeat' ? c.who.map((k) => (k === 'pair' ? R.repeatPair : k === 'woman' ? R.repeatWoman : R.repeatMan)).join('. ')
        : c.kind === 'swap' ? fill(R.swap, { par: c.par.map((k) => R.who.par[k]).join(', '), now: c.now.map((k) => R.who.now[k]).join(', ') })
          : R[c.kind];
      return h('li', {}, h('b', {}, short(s.title)), ': ', text);
    }).filter(Boolean);
    return lines.length ? h('div', { class: 'ct-block ct-block--repeat' }, h('p', { class: 'caps ct-block__title' }, R.repeat), h('ul', { class: 'chakra-total__list' }, ...lines)) : null;
  }

  function paintCounts(apart) {
    const sides = apart ? ['par'] : parOpen() ? SIDES : ['now'];
    g.sections.forEach((s, i) => {
      const [done, all] = sides.map((side) => progress(s, st[side][i])).reduce((n, x) => [n[0] + x.done, n[1] + x.all], [0, 0]);
      const [before, after] = fill(ct('of'), { n: '\u0001', m: all }).split('\u0001');
      counts[i].replaceChildren(before, h('b', { class: `anketa-count__n${done > 0 ? ' is-some' : ''}` }, String(done)), after);
      counts[i].classList.toggle('is-done', done >= all);
    });
  }

  function paint() {
    const apart = st.mode === 'apart';
    paintCounts(apart);
    const pts = Object.fromEntries(SIDES.map((side) => [side, g.sections.map((s, i) => points(s, st[side][i]))]));
    const leans = Object.fromEntries(SIDES.map((side) => [side, pts[side].map((p, i) => ((apart && side === 'now') || !enough(progress(g.sections[i], st[side][i])) ? null : leanOf(p, g.threshold)))]));
    const blocks = [block('now', leans.now, pts.now), block('par', leans.par, pts.par), repeats(leans.now, leans.par)].filter(Boolean);
    const off = g.sections.filter((s, i) => leans.now[i]?.length || leans.par[i]?.length);
    const should = off.length ? h('div', { class: 'ct-block ct-block--should' },
      h('p', { class: 'caps ct-block__title' }, R.should),
      h('ul', { class: 'chakra-total__list' }, ...off.map((s) => h('li', {}, h('b', {}, short(s.title)), ': ', s.should)))) : null;
    total.replaceChildren(
      h('p', { class: 'caps flags-total__title' }, ct('total')),
      blocks.length
        ? h('div', {}, ...blocks, should, h('p', { class: 'card__text' }, ct('fix')), h('a', { class: 'chakra-total__open', href: '#/archive?open=energy' }, ct('open')), h('p', { class: 'faint' }, ct('note')))
        : h('p', { class: 'faint' }, ct('empty')));
  }
  paint();

  root.append(
    ...(g.lead ? [h('p', { class: 'help__section-lead' }, g.lead)] : []),
    ...(paired() ? [] : [h('div', { class: 'ct-mode' }, h('p', { class: 'help__text ct-mode__label' }, L.mode), mode)]),
    solo,
    ...folders,
    parBtn,
    total);
  return [root];
}
