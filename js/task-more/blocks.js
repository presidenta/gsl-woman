import { h } from '../core/dom.js';
import { current as currentProfile } from '../profile/profile.js';
import { tm } from './texts.js';

/* БЛОКИ ЗАДАНИЯ (владелец 23.12.2026, «Раков в квесте»): к заданию только ДОБАВЛЯЕМ — его текст, шаги, уровни и фразы
   остаются, как были. Поля с сервера, все необязательные:
     more   — [{ title, lead?, steps?, items?, after?, say?, only?, gift? }] — «И ещё — …» (золотая рамка);
              gift: true — «подарок дня» (задание Ракова): значок 🎁, двойная рамка, строка «Ты дошла до этого дня…»;
     life   — [абзацы] — «Как это бывает в жизни»: история целиком, с образом и с тем, как можно иначе;
     notice — { lead?, say: [{ label, text }] } — «Заметь и скажи» (у мужчин: что она сделала для него);
     compl  — { items: [...], solo?: [...], link? } — комплименты из сборника слово в слово; solo — на «Вы», для «в поиске»;
     why    — [абзацы] — «Зачем она это делает» (у женщин — «Зачем это нужно»);
     role   — [абзацы] — строка роли в конце задания, золотым курсивом.
   Абзац, пункт и шаг — строка или { b?, text, extra?, only? }: b — жирное начало, extra — [{ text, only }] —
   предложения в конце, видные не всем (например, «играй свою роль, даже если смешно» — только паре).
   only — кому видно: список профилей (married, together, dating, single) или 'pair' (married и together). */

export const PAIR = ['married', 'together'];

/** Видно ли этому профилю. */
export function shown(x, profile = currentProfile()) {
  const only = x && typeof x === 'object' && !Array.isArray(x) ? x.only : null;
  if (!only) return true;
  return (Array.isArray(only) ? only : [only]).flatMap((p) => (p === 'pair' ? PAIR : [p])).includes(profile);
}

const visible = (list, profile) => (Array.isArray(list) ? list : list ? [list] : []).filter((x) => shown(x, profile));

/** Текст абзаца или пункта: жирное начало, сам текст и добавки, видные этому профилю. */
function inline(x, profile) {
  if (typeof x === 'string') return [x];
  const extra = visible(x?.extra, profile).map((e) => ` ${typeof e === 'string' ? e : e.text}`);
  return [x?.b ? h('b', {}, `${x.b} `) : null, x?.text || '', ...extra];
}

const para = (x, profile) => h('p', { class: 'card__text' }, ...inline(x, profile));
const listOf = (tag, cls, list, profile) => {
  const shownList = visible(list, profile);
  return shownList.length ? h(tag, { class: cls }, ...shownList.map((x) => h('li', {}, ...inline(x, profile)))) : null;
};

/** «Как делать»: шаг — строка или { b, text, only } (жирное начало, кому видно). Одно место для задания дня и
    второго задания: шаги-объекты раньше печатались как «[object Object]» (проверка 24.12.2026). */
export const howList = (list, profile = currentProfile()) => listOf('ol', 'task__how', list, profile);

export const sayLine = (s) => h('li', { class: 'say' },
  s.label ? h('span', { class: 'say__label' }, s.label) : null,
  h('q', { class: 'say__text' }, s.text || (s.kpk || []).join(' ')));

const sayList = (list, profile) => {
  const shownList = visible(list, profile);
  return shownList.length ? h('ul', { class: 'task__say' }, ...shownList.map(sayLine)) : null;
};

/** «И ещё — …»: то, что добавлено к заданию. gift — «подарок дня» (задания Ракова, владелец 25.12.2026: «это бонус,
    плюшка: дошла до этого дня — и сегодня у тебя ещё одно задание»): значок, своя рамка и строка-подарок. */
export function moreBlocks(task, profile = currentProfile()) {
  return visible(task?.more, profile).map((m) => h('div', { class: m.gift ? 'tm-more tm-gift' : 'tm-more' },
    m.title ? h('p', { class: 'caps tm-more__title' }, m.gift ? `🎁 ${m.title}` : m.title) : null,
    m.gift ? h('p', { class: 'tm-gift__lead' }, tm('giftLead')) : null,
    ...visible(m.lead, profile).map((x) => para(x, profile)),
    listOf('ol', 'tm-steps', m.steps, profile),
    listOf('ul', 'tm-items', m.items, profile),
    ...visible(m.after, profile).map((x) => para(x, profile)),
    sayList(m.say, profile)));
}

/** «Как это бывает в жизни» — история абзацами. */
export function lifeBlock(task, profile = currentProfile()) {
  const text = visible(task?.life, profile);
  if (!text.length) return null;
  return h('div', { class: 'tm-life' },
    h('p', { class: 'caps tm-life__title' }, tm('life')),
    ...text.map((x) => para(x, profile)));
}

/** «Заметь и скажи». */
export function noticeBlock(task, profile = currentProfile()) {
  const n = task?.notice;
  if (!n || !shown(n, profile)) return null;
  const say = sayList(n.say, profile);
  if (!say && !n.lead) return null;
  return h('div', { class: 'tm-more' },
    h('p', { class: 'caps tm-more__title' }, tm('notice')),
    n.lead ? para(n.lead, profile) : null,
    say);
}

/* Комплименты из сборника (planner/server/src/gsl/compliments/collection/) — слово в слово; «в поиске» — на «Вы».
   Ссылка ведёт в «Комплименты» на «Целях» (screens/help: openFolder). */
export const COMPL_LINK = '#/goals?open=compliments';
export function complBlock(task, profile = currentProfile()) {
  const c = task?.compl;
  if (!c || !shown(c, profile)) return null;
  const items = profile === 'single' && c.solo?.length ? c.solo : c.items || [];
  if (!items.length) return null;
  return h('div', { class: 'tm-more tm-compl' },
    h('p', { class: 'caps tm-more__title' }, tm('compl')),
    h('ul', { class: 'tm-items tm-compl__list' }, ...items.map((s) => h('li', {}, s))),
    h('a', { class: 'tm-compl__more', href: c.link || COMPL_LINK }, `${tm('complMore')} ›`));
}

/** «Зачем она это делает» — абзацы. */
export function whyBlock(task, profile = currentProfile()) {
  const text = visible(task?.why, profile);
  if (!text.length) return null;
  return h('div', { class: 'tm-why' },
    h('p', { class: 'caps tm-why__title' }, tm('why')),
    ...text.map((x) => para(x, profile)));
}

/** Строка роли в конце задания (поле role; у мужчин — «она старается для тебя, ответь своей ролью», 23.12.2026). */
export function roleBlock(task, profile = currentProfile()) {
  const text = visible(task?.role, profile);
  if (!text.length) return null;
  return h('div', { class: 'tm-role' }, ...text.map((x) => para(x, profile)));
}

/** Строка в конце задания (владелец 23.12.2026: «повтор не раз в месяц, а повторяй как можно чаще»). */
export const oftenLine = () => h('p', { class: 'tm-often' }, tm('often'));

/** Невидимое название для «Слушать»: кнопка берёт его подписью панели. */
export const listenTitle = (title) => h('h3', { class: 'visually-hidden' }, title);

/* Задание целиком — для повтора (стрелочка «Открыть задание полностью») и второго задания дня: всё, кроме отметок. */
export function fullTask(task, profile = currentProfile()) {
  const levels = tm('levels');
  return [
    h('p', { class: 'task__text' }, task.text),
    task.how?.length ? h('div', { class: 'task__block' },
      h('p', { class: 'caps task__block-title' }, tm('how')),
      howList(task.how, profile)) : null,
    ...moreBlocks(task, profile),
    lifeBlock(task, profile),
    task.levels ? h('ul', { class: 'task__levels' }, ...['min', 'full', 'max'].map((k, i) => (task.levels[k] ? h('li', {},
      h('span', { class: 'level-dots', 'aria-hidden': 'true' }, ...[0, 1, 2].map((d) => h('i', { class: d <= i ? 'on' : '' }))),
      h('strong', {}, levels[i]),
      h('span', { class: 'dim' }, task.levels[k])) : null))) : null,
    task.say?.length ? h('div', { class: 'task__block' },
      h('p', { class: 'caps task__block-title' }, tm('say')),
      h('ul', { class: 'task__say' }, ...task.say.map(sayLine))) : null,
    noticeBlock(task, profile),
    complBlock(task, profile),
    whyBlock(task, profile),
    roleBlock(task, profile),
  ];
}

/* КОРОТКО НА ВИДУ (владелец 28.12.2026, день 1: «оставить три шага и одну фразу, остальное убрать под „Хочу подробнее“»).
   Поле задания brief с сервера: { how: [номера шагов], say: номер фразы }. Нет поля — null, задание целиком на виду, как
   раньше. Ничего не теряется: под «Хочу подробнее» — всё задание полностью (screens/today). */
export function briefBlock(task, profile = currentProfile()) {
  const steps = (task?.brief?.how || []).map((i) => task.how?.[i]).filter(Boolean);
  if (!steps.length) return null;
  const phrase = task.say?.[task.brief.say ?? 0];
  return h('div', { class: 'tm-brief' },
    howList(steps, profile),
    phrase ? h('ul', { class: 'task__say' }, sayLine(phrase)) : null);
}

/** «Хочу подробнее» — раскрывашка с заданием целиком; раскрытое переживает перерисовку (js/keep-open/). */
export const detailFold = (content) => h('details', { class: 'tm-detail' },
  h('summary', { class: 'tm-detail__head' }, tm('detail')),
  content);
