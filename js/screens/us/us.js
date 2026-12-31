import { h, svg, add } from '../../core/dom.js';
import { t } from '../../core/i18n.js';
import { icons } from '../../ui/icons.js';
import { segmented } from '../../ui/controls.js';
import { toast } from '../../ui/toast.js';
import { ApiError } from '../../account/session.js';
import * as circles from '../../circles/circles.js';
import { chatView } from '../../circles/chat-view.js';
import { live } from '../../ui/live.js';
import { wishesView } from '../../circles/wishes-view.js';
import { childrenBlock, dreamsView } from '../../circles/family-view.js';
// Детский кабинет глазами родителя — вкладка «Дети» (kids/, 14.11.2026)
import { kidsView } from '../../kids/parent-view.js';
import { kt } from '../../kids/texts.js';
import { familyDreamCard } from '../../kids/family-dream.js';
import { teamCard } from '../../team/team-view.js';
import { familyApi } from '../../kids/family-api.js';
import { kidAlerts } from '../../kids/alerts.js';
import { photoOf } from '../../photos/photos.js';
import { questMark } from '../../quest/quest.js';
// «Общие анкеты» пары — вкладка «Анкеты» и подсказка на «Семье» (js/together/, владелец 04.12.2026)
import { togetherView, tabLabel as togetherTab, familyHint } from '../../together/view.js';
// Ссылка-приглашение: «Отправить ссылку» и вход по ней (js/join-link/, владелец 04.12.2026)
import { linkOf, pendingJoin, clearJoin } from '../../join-link/join-link.js';

/* ЭКРАН «МЫ» (#/us) — «Пара» и «Семья» (владелец 13.11.2026; ТЗ — docs/TZ-para-semya.md). Вверху переключатель
   «Пара · Семья». Нет контура — что это и «Создать» / «У меня есть код». Создан, но второго ещё нет — код для
   второго. Готов — участники, вкладки (пара: чат, желания; семья: чат, мечты детей), ссылка на общие цели,
   «Выйти». «Разговор пары» — карточка седьмого дня на «Сегодня» (circles/talk.js). */

let kind = 'pair';
let pairTab = 'chat';
let familyTab = 'chat';
let code = {}; // { [circleId]: { code, expiresAt } } — показанный код приглашения
const asking = new Set(); // для каких пар и семей код уже спрашиваем
let joining = false;
let linkBusy = false; // идёт вход по ссылке

function errorText(err) {
  if (err instanceof ApiError) {
    if (err.code === 'network') return t('us.errors.network');
    const known = ['invite_invalid', 'same_gender', 'already_in_pair', 'already_in_family', 'pair_full', 'family_full', 'own_circle', 'no_gender'];
    if (known.includes(err.code)) return t(`us.errors.${err.code}`);
  }
  return t('us.errors.other');
}

const fail = (err) => toast({ title: errorText(err) });

/* Пришли по ссылке-приглашению (#join=КОД, js/join-link/): войти по коду сразу, без поля. Вышло — открыть ту вкладку,
   куда вошли (пара или семья); не вышло — сказать почему. Код в любом случае забыть: второй раз он не подойдёт. */
function joinByLink(ctx) {
  const linkCode = pendingJoin();
  if (!linkCode || linkBusy) return;
  linkBusy = true;
  const before = new Set([circles.pair()?.id, circles.family()?.id]);
  toast({ title: t('us.join.byLink') });
  circles.join(linkCode)
    .then(() => {
      const p = circles.pair();
      const f = circles.family();
      kind = p && !before.has(p.id) ? 'pair' : f && !before.has(f.id) ? 'family' : kind;
      joining = false;
      toast({ title: t('us.join.done') });
    })
    .catch(fail)
    .finally(() => { clearJoin(); linkBusy = false; ctx.rerender(); });
}

function memberList(circle) {
  return h('ul', { class: 'us-members' }, ...circle.members.filter((m) => m.role !== 'child').map((m) => h('li', {
    class: `us-member ${m.side === 'man' ? 'is-man' : 'is-woman'}${m.id === circle.me ? ' is-me' : ''}`,
  }, h('span', { class: 'us-member__dot' }), m.id === circle.me ? `${m.name} · ${t('us.chat.you')}` : m.name)));
}

function joinForm(view, ctx) {
  const input = h('input', { class: 'input us-code__input', maxlength: '8', autocomplete: 'off', autocapitalize: 'characters', placeholder: t('us.join.ph'), 'aria-label': t('us.join.title') });
  const form = h('form', { class: 'us-join' },
    h('p', { class: 'field__label' }, t('us.join.title')),
    h('p', { class: 'faint' }, t('us.join.sees')), // что увидит второй (владелец 28.12.2026)
    h('div', { class: 'steps__row' }, input, h('button', { type: 'submit', class: 'btn btn--gold' }, t('us.join.btn'))),
  );
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      // Код вставляют как придётся (с пробелом, строчными) — приводим к виду кода
      await circles.join(input.value.replace(/\s+/g, '').toUpperCase());
      joining = false;
      toast({ title: t('us.join.done') });
      ctx.rerender();
    } catch (err) {
      fail(err);
    }
  });
  return form;
}

function emptyState(view, ctx, which) {
  const base = which === 'pair' ? 'us.pairEmpty' : 'us.familyEmpty';
  return h('section', { class: 'card card--hero us-empty' },
    h('div', { class: 'goals__emblem' }, svg(icons.hearts)),
    h('h2', { class: 'card__title' }, t(`${base}.title`)),
    h('p', { class: 'card__text' }, t(`${base}.text`)),
    which === 'family' ? familyHint() : null,
    h('div', { class: 'card__actions us-empty__actions' },
      h('button', {
        type: 'button', class: 'btn btn--gold btn--block',
        onclick: async () => {
          try {
            // Код для второго попросит сама карточка кода (codeCard), когда экран покажет новую пару или семью
            await circles.create(which);
            ctx.rerender();
          } catch (err) {
            fail(err);
          }
        },
      }, t(`${base}.create`)),
      h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: () => { joining = !joining; ctx.rerender(); } }, t(`${base}.join`)),
    ),
    joining ? joinForm(view, ctx) : null,
  );
}

function codeCard(ctx, circle) {
  const c = code[circle.id];
  const label = circle.kind === 'pair' ? t('us.code.pair') : t('us.code.family');
  // Копирование (владелец 18.11.2026: код — нажатием, целиком; 04.12.2026: «чтобы была физическая ссылка, которую можно
  // скопировать… и чтобы она выделялась… окошко „Поделиться“ не подходит»). Ссылка видна в поле — выделить пальцем или
  // кнопкой; код — кнопкой или нажатием. Буфер недоступен (старый WebView) — копируем выделенным полем.
  const link = c ? linkOf(c.code) : '';
  const field = h('textarea', {
    class: 'input us-link', readonly: '', rows: '2', 'aria-label': t('us.code.linkLabel'),
    onfocus: (e) => e.target.select(), onclick: (e) => e.target.select(),
  });
  field.value = link;
  const copyText = async (text, title) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const tmp = h('textarea', { class: 'us-copy-tmp', readonly: '' });
      tmp.value = text;
      document.body.append(tmp);
      tmp.select();
      try { document.execCommand('copy'); } finally { tmp.remove(); }
    }
    toast({ title });
  };
  const copy = () => copyText(c?.code, t('us.code.copied'));
  const copyLink = () => copyText(link, t('us.code.linkCopied'));
  const show = h('button', { type: 'button', class: 'us-code gold-text', 'aria-label': t('us.code.copy'), onclick: copy }, c ? c.code : '······');
  const ask = async (opts) => {
    if (asking.has(circle.id)) return; // экран перерисовался, а ответ ещё в пути
    asking.add(circle.id);
    try {
      code[circle.id] = await circles.invite(circle.id, opts);
      ctx.rerender();
    } catch (err) {
      fail(err);
    } finally {
      asking.delete(circle.id);
    }
  };
  // Открыли экран заново — сервер отдаст тот же код: отправленная ссылка остаётся в силе
  if (!c) queueMicrotask(() => ask());
  const fresh = () => ask({ fresh: true });
  return h('section', { class: 'card card--hero us-invite' },
    // «Приглашение в квест «Я⁺ • Любовь»» (владелец 18.11.2026) — у пары; у семьи — код для второго родителя
    h('p', { class: 'caps' }, label, circle.kind === 'pair' ? [' ', questMark({ quoted: true })] : null),
    show,
    h('p', { class: 'card__text faint' }, t('us.code.text')),
    // Сама ссылка — на виду (её же вставляют в Telegram, Viber, куда угодно)
    h('p', { class: 'field__label us-link__label' }, t('us.code.linkLabel')),
    field,
    h('div', { class: 'card__actions us-empty__actions' },
      h('button', { type: 'button', class: 'btn btn--gold btn--block', onclick: copyLink }, t('us.code.send')),
      h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: copy }, t('us.code.copy')),
      h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: fresh }, t('us.code.fresh')),
      // Код прислали тебе, а ты уже нажал «Создать» (владелец 04.12.2026: «окна, куда вставить код, нету») — поле здесь же;
      // сервер отдаст твою пустую пару место той, куда зовут
      h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: () => { joining = !joining; ctx.rerender(); } }, t('us.code.haveCode')),
    ),
    joining ? joinForm(null, ctx) : null,
    circle.kind === 'pair' ? h('p', { class: 'faint us-waiting' }, t('us.code.waiting')) : null,
  );
}

function leaveButton(ctx, circle) {
  const pair = circle.kind === 'pair';
  return h('button', {
    type: 'button', class: 'btn btn--danger btn--block us-leave',
    onclick: async () => {
      if (!confirm(pair ? t('us.leavePairAsk') : t('us.leaveFamilyAsk'))) return;
      try {
        await circles.leave(circle.id);
        delete code[circle.id];
        ctx.rerender();
      } catch (err) {
        fail(err);
      }
    },
  }, pair ? t('us.leavePair') : t('us.leaveFamily'));
}

function pairView(view, ctx, circle) {
  // Ждём второго человека: сверху — фото влюблённой пары (js/photos/: us.invite), как у «Семьи» (владелец 18.11.2026)
  if (!circles.isComplete(circle)) return [h('section', { class: 'card us-head has-photo' }, photoOf('us.invite'), memberList(circle)), codeCard(ctx, circle), leaveButton(ctx, circle)];
  const tabs = ['chat', 'wishes', 'together'];
  const tabText = (k) => (k === 'together' ? togetherTab() : t(`us.tabs.${k}`));
  const tabBody = { wishes: () => wishesView(circle), together: () => togetherView(ctx) }[pairTab] || (() => chatView(circle));
  return [
    // Фото пары (js/photos/: us.pair) — меняется по дням
    h('section', { class: 'card us-head has-photo' }, photoOf('us.pair'), memberList(circle)),
    segmented({ label: t('us.pair'), options: tabs.map((k) => ({ value: k, label: tabText(k) })), value: pairTab, onChange: (v) => { pairTab = v; ctx.rerender(); } }),
    // Вкладка — живой блок: желания, общие анкеты и чат обновляются на месте, когда меняются данные пары (ui/live.js)
    live(tabBody),
    h('a', { class: 'love-card__link us-goals-link', href: '#/goals' }, t('us.goalsLink'), svg(icons.chevronRight, 'love-card__chevron')),
    leaveButton(ctx, circle),
  ];
}

function familyView(view, ctx, circle) {
  const parents = circle.members.filter((m) => m.role === 'parent');
  const tabs = ['chat', 'kids', 'dreams'];
  const tabLabel = (k, alerts) => (k === 'kids' ? `${kt('parent.tab')}${alerts ? ` · ${alerts} 🔴` : ''}` : t(`us.tabs.${k}`));
  // Каждый кусок семьи — живой блок: дети, звёзды, мечта и сообщения приходят сами, экран вокруг не трогается (ui/live.js)
  return [
    h('section', { class: 'card us-head has-photo' }, photoOf('us.family'), memberList(circle)),
    // Командная цель семьи — 10 звёзд за день, доля каждого ребёнка, неделя (team/, владелец 21.11.2026)
    live(() => teamCard(familyApi(circle), { rerender: ctx.rerender })),
    // Мечта нашей семьи — общий котёл звёзд (kids/family-dream.js)
    live(() => familyDreamCard(familyApi(circle), { rerender: ctx.rerender })),
    live(() => childrenBlock(circle, fail)),
    parents.length < 2 && circle.role === 'parent' ? codeCard(ctx, circle) : null,
    live(() => {
      const alerts = kidAlerts(circle).total;
      return segmented({ label: t('us.family'), options: tabs.map((k) => ({ value: k, label: tabLabel(k, alerts) })), value: familyTab, onChange: (v) => { familyTab = v; ctx.rerender(); } });
    }),
    live(() => (familyTab === 'dreams' ? dreamsView(circle) : familyTab === 'kids' ? kidsView(ctx, circle) : chatView(circle))),
    h('a', { class: 'love-card__link us-goals-link', href: '#/goals' }, t('us.goalsLink'), svg(icons.chevronRight, 'love-card__chevron')),
    leaveButton(ctx, circle),
  ];
}

export function render(view, ctx) {
  joinByLink(ctx);
  add(view,
    // «Совместные квесты «Я⁺ • Любовь»» (владелец 18.11.2026: «чтобы понимали — совместные квесты чего»)
    // Пара — «Совместные квесты», семья — «Командные квесты» (владелец 19.11.2026: заголовок по выбранной вкладке)
    h('h1', { class: 'screen-title quest-title' }, t(kind === 'family' ? 'us.titleFamily' : 'us.title'), questMark({ quoted: true })),
    segmented({
      label: t('us.title'),
      options: [{ value: 'pair', label: t('us.pair') }, { value: 'family', label: t('us.family') }],
      value: kind,
      onChange: (v) => { kind = v; joining = false; ctx.rerender(); },
    }),
  );
  const circle = kind === 'pair' ? circles.pair() : circles.family();
  if (!circle) {
    add(view, ...(kind === 'pair' ? [h('section', { class: 'card us-head has-photo' }, photoOf('us.invite'))] : []), emptyState(view, ctx, kind));
    return;
  }
  add(view, ...(kind === 'pair' ? pairView(view, ctx, circle) : familyView(view, ctx, circle)));
}

/** Пришли на экран — сразу сверить с сервером. */
export function onEnter() {
  joining = false;
  // Пришли с «Моей кнопки» (239–240): #/us?pair — чат пары, ?pair=wishes — желания, ?pair=together — общие анкеты,
  // ?family — семейный чат, ?family=dreams — мечты детей
  const [want, sub] = (location.hash.split('?')[1] || '').split('=');
  if (want === 'pair') { kind = 'pair'; pairTab = ['wishes', 'together'].includes(sub) ? sub : 'chat'; }
  if (want === 'family') { kind = 'family'; familyTab = ['kids', 'dreams'].includes(sub) ? sub : 'chat'; }
  circles.refresh().catch(() => {});
}
