import { h, svg } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { foldCard } from '../ui/fold.js';
import { toast } from '../ui/toast.js';
import { showsOn } from './notice.js';
import { addDays } from '../core/dates.js';
import { textsOf } from './texts.js';
import { sheet } from '../library/library.js'; // истории участниц — с сервера
import { isAskDay, dayOfMonth, storyIndex, MONTH_DAYS } from './month.js';
import { wore, setWore, noteOf, setNote, woreCount } from './log.js';

/* КАРТОЧКА МЕСЯЦА «ЮБКА И ПЛАТЬЕ» на «Сегодня» (владелец 11.12.2026: «отдельно, обязательно; месяц квеста; раз в
   3 месяца повторять; в выходные, в свободные дни напоминать и спрашивать — как получается ходить в юбке, какие
   инсайты, что ощущают; статьи участниц… добавлять в этот день». Только женщинам).
   Каждый день месяца — отметка «Сегодня я в юбке или платье» (+1 балл, score/) и счёт дней. В свободные дни и
   выходные — вопросы, поле «Мои ощущения и инсайты» (запись дня, log.js) и история участницы (stories.js).
   Вступление — цитата Ольги Валяевой, каждую неделю своя. */

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

export function skirtCard(ctx, plan) {
  if (!showsOn(plan)) return null;
  const T = textsOf(ctx.lang);
  const iso = ctx.todayIso;
  const n = dayOfMonth(plan.day);
  const done = wore(iso);
  const isos = Array.from({ length: n }, (_, i) => addDays(iso, i - (n - 1)));
  const quote = T.quotes[Math.floor((n - 1) / 7) % T.quotes.length];

  const mark = h('button', {
    type: 'button',
    class: `btn btn--block water__drink${done ? ' is-done' : ' btn--gold'}`,
    'aria-pressed': String(done),
    onclick: () => setWore(iso, !done),
  }, svg(icons.check, 'water__drink-icon'), done ? T.marked : T.mark);

  let ask = null;
  if (isAskDay(plan)) {
    const stories = sheet('stories', ctx.lang) || [];
    const story = stories[storyIndex(plan.day) % (stories.length || 1)];
    const area = h('textarea', { class: 'textarea', rows: '4', maxlength: '2000', placeholder: T.notePh, 'aria-label': T.notePh });
    area.value = noteOf(iso);
    // Запись — когда поле отпустили: не на каждую букву, чтобы экран не перерисовывался под пальцами
    area.addEventListener('change', () => { setNote(iso, area.value); toast({ title: T.noteSaved }); });
    ask = [
      h('h3', { class: 'skirt__sub' }, T.askTitle),
      h('ul', { class: 'skirt__ask' }, ...T.ask.map((q) => h('li', {}, q))),
      area,
      ...(story ? [h('h3', { class: 'skirt__sub' }, T.storyTitle),
      h('div', { class: 'skirt__story' },
        h('p', { class: 'skirt__who' }, story.who),
        ...story.text.split('\n').map((p) => h('p', { class: 'skirt__text' }, p)),
        h('p', { class: 'skirt__source faint' }, story.source),
        story.link ? h('p', {}, h('a', { class: 'skirt__link', href: story.link, target: '_blank', rel: 'noopener' }, T.readAll)) : null)] : []),
    ];
  }

  return foldCard({
    id: 'skirt',
    cls: 'skirt',
    icon: icons.dress,
    title: T.title,
    lead: `${fill(T.day, { n, total: MONTH_DAYS })} · ${done ? T.doneShort : T.short}`,
    // Отметка — +1 балл, как стакан воды (score/score.js → parts.skirt)
    points: done ? 1 : 0,
    body: [
      h('p', { class: 'card__text' }, T.lead),
      h('blockquote', { class: 'skirt__quote' }, h('span', {}, quote), h('span', { class: 'skirt__source faint' }, T.author)),
      h('div', { class: 'card__actions' }, mark),
      h('p', { class: 'skirt__count faint' }, fill(T.count, { n: woreCount(isos), days: n })),
      ...(ask || []),
    ],
  }).node;
}
