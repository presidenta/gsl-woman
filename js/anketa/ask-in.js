import { h } from '../core/dom.js';
import { at } from './texts.js';
import { GAME, login, request } from './member.js';

/* «ТЫ УЖЕ В ПРОЕКТЕ?» — первый вопрос на странице по ссылке (владелец 02.01.2027). Да — вход здесь же (логин и пароль одни на все
   кабинеты) или «прислать в моё приложение», если входить в чужом браузере не хочется. Нет — обычная регистрация проекта, человек
   записывается за тем, кто прислал анкету, и возвращается сюда уже вошедшим (game web/shared/anketa-return.js). */

const ERR = { invalid_credentials: 'in.errWrong', too_many_tries: 'in.errTries', blocked: 'in.errBlocked', pending_approval: 'in.errPending', busy: 'in.errBusy' };
const LANG = { ua: 'uk', ru: 'ru', en: 'en' };

/** note — строка над вопросом (прежний гость: «ответы перейдут в кабинет»); onBack — вернуться к итогу гостя. */
export function askView({ token, lang, from, start = 'ask', note = null, onBack = null, onIn }) {
  const card = h('section', { class: 'card anketa-ask-in' });
  const games = (path, extra = '') => `${GAME}${path}?${extra}anketa=${token}&lang=${LANG[lang] || 'uk'}`;
  const err = h('p', { class: 'anketa-error', role: 'alert' });
  const show = (...nodes) => { err.textContent = ''; card.replaceChildren(h('h1', { class: 'card__title' }, at('invite.title', { name: from.name })), ...nodes.filter(Boolean)); };
  const back = (fn) => h('button', { type: 'button', class: 'link-btn', onclick: fn }, at('in.back'));

  function question() {
    const no = h('button', { type: 'button', class: 'btn btn--ghost btn--block', onclick: async () => {
      no.disabled = true;
      try {
        const { ref } = await request(`/api/anketa/${token}/join`, undefined, null);
        location.href = games('/love/', ref ? `ref=${encodeURIComponent(ref)}&` : '');
      } catch { no.disabled = false; err.textContent = at('guestError'); }
    } }, at('in.no'));
    show(h('p', { class: 'card__text' }, note || at('in.lead', { name: from.name })),
      h('h2', { class: 'card__title' }, at('in.question')),
      h('button', { type: 'button', class: 'btn btn--gold btn--block', onclick: signIn }, at('in.yes')), no, err,
      onBack ? back(onBack) : null);
  }

  function signIn() {
    const name = h('input', { class: 'input', type: 'text', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: '120', placeholder: at('in.login'), 'aria-label': at('in.login') });
    const pass = h('input', { class: 'input', type: 'password', autocomplete: 'current-password', maxlength: '200', placeholder: at('in.password'), 'aria-label': at('in.password') });
    const go = h('button', { type: 'submit', class: 'btn btn--gold btn--block' }, at('in.enter'));
    show(h('form', { class: 'anketa-ask-in', novalidate: true, onsubmit: async (e) => {
      e.preventDefault();
      if (!name.value.trim() || !pass.value) { (name.value.trim() ? pass : name).focus(); return; }
      go.disabled = true;
      err.textContent = '';
      try { await login(name.value.trim(), pass.value); onIn(); } catch (x) { go.disabled = false; err.textContent = at(ERR[x.message] || (x.status === 429 ? 'in.errBusy' : 'guestError')); }
    } }, name, pass, go, err),
    h('p', { class: 'faint' }, at('in.telegram'), ' ', h('a', { class: 'link-btn', href: games('/cabinet/') }, at('in.telegramLink'))),
    h('button', { type: 'button', class: 'link-btn', onclick: toApp }, at('in.toApp')), back(question));
    name.focus();
  }

  function toApp() {
    const who = h('input', { class: 'input', type: 'text', autocomplete: 'email', autocapitalize: 'none', maxlength: '120', placeholder: at('in.who'), 'aria-label': at('in.who') });
    const go = h('button', { type: 'submit', class: 'btn btn--gold btn--block' }, at('in.send'));
    show(h('p', { class: 'card__text' }, at('in.toAppLead')), h('form', { class: 'anketa-ask-in', novalidate: true, onsubmit: async (e) => {
      e.preventDefault();
      if (!who.value.trim()) { who.focus(); return; }
      go.disabled = true;
      try { await request(`/api/anketa/${token}/to`, { who: who.value.trim() }, null); show(h('p', { class: 'card__text' }, at('in.toAppDone')), back(signIn)); } catch (x) { go.disabled = false; err.textContent = at(x.status === 429 ? 'send.busy' : 'guestError'); }
    } }, who, go, err), back(signIn));
    who.focus();
  }

  if (start === 'in') signIn(); else question();
  return card;
}
