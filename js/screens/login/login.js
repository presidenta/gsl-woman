import { h, svg, add } from '../../core/dom.js';
import { t } from '../../core/i18n.js';
import { field } from '../../ui/controls.js';
import { icons } from '../../ui/icons.js';
import { brand } from '../../ui/brand.js';
import { ticketLink } from '../../main-menu/main-menu.js';
import { questBanner, questLang } from '../../quest/quest.js';

/* ВХОД: до него приложение ничего не показывает — программа приходит только вошедшей (program/source.js).
   Языка здесь нет — он в настройках (владелец 12.11.2026); до входа — язык телефона.
   Шапка — та же, что у первого входа (классы onboarding__*), чтобы два первых экрана были одним целым.

   Три состояния, их выбирает main.js:
   - form    — логин и пароль «Кванта»; message — почему снова просим войти (вход истёк);
   - loading — вошла, программа загружается;
   - failed  — программа не пришла (нет сети при первом входе): «Попробовать ещё раз». */

let typedLogin = '';     // язык сменили посреди ввода — экран перерисуется, логин не пропадёт

export function render(view, { mode = 'form', message = '', onLogin, onRetry, lang = '', onLang }) {

  // Название общее на две части — GSL (W+M)⁺: до входа ещё неизвестно, кто входит (владелец 13.11.2026)
  // Приветствие квеста «Я⁺ • Любовь» (js/quest/): картинка на языке приложения; слоган — только на ней (19.11.2026)
  const hero = [
    questBanner(),
    h('h1', { class: 'onboarding__brand gold-text' }, brand('', t('app.shared'))),
    h('p', { class: 'onboarding__tagline' }, t('app.sharedTagline')),
  ];

  if (mode !== 'form') {
    const failed = mode === 'failed';
    add(view, h('div', { class: 'onboarding login quest-scene' },
      ...hero,
      h('p', { class: `login__status${failed ? ' login__status--error' : ''}`, role: 'status' },
        failed ? t('login.programFail') : t('login.loading')),
      failed
        ? h('button', { type: 'button', class: 'btn btn--gold btn--block onboarding__begin', onclick: onRetry }, t('login.retry'))
        : h('div', { class: 'login__dots', 'aria-hidden': 'true' }, h('span'), h('span'), h('span')),
    ));
    return;
  }

  const loginField = field({
    label: t('login.login'), value: typedLogin, autocomplete: 'username',
    autocapitalize: 'none', spellcheck: 'false', maxlength: 120, required: true,
  });
  const passField = field({
    label: t('login.password'), type: 'password', autocomplete: 'current-password', maxlength: 200, required: true,
  });
  loginField.control.addEventListener('input', () => { typedLogin = loginField.control.value; });

  const error = h('p', { class: 'login__error', role: 'alert', hidden: !message }, message);
  const submit = h('button', { type: 'submit', class: 'btn btn--gold btn--block onboarding__begin' }, t('login.submit'), svg(icons.chevronRight));

  const ticket = h('div', { class: 'login__ticket', hidden: true }, ticketLink());

  const form = h('form', { class: 'card onboarding__form login__form', novalidate: true },
    loginField.node,
    passField.node,
    error,
    ticket,
  );

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const loginName = loginField.control.value.trim();
    const password = passField.control.value;
    if (!loginName || !password) {
      (loginName ? passField : loginField).control.focus();
      return;
    }
    submit.disabled = true;
    submit.firstChild.textContent = t('login.busy');
    error.hidden = true;
    ticket.hidden = true;
    try {
      await onLogin(loginName, password);
      typedLogin = '';
    } catch (err) {
      const key = `login.err.${err?.code}`;
      const text = t(key);
      error.textContent = text === key ? t('login.err.other') : text;
      error.hidden = false;
      ticket.hidden = err?.code !== 'access_expired';
      submit.disabled = false;
      submit.firstChild.textContent = t('login.submit');
      passField.control.select();
    }
  });
  // Кнопка — вне карточки, как у первого входа, но в той же форме: Enter в поле пароля тоже входит
  submit.setAttribute('form', 'login-form');
  form.id = 'login-form';

  add(view, h('div', { class: 'onboarding login quest-scene' },
    ...hero,
    h('p', { class: 'onboarding__lead' }, t('login.lead')),
    form,
    submit,
    // Внизу одной строкой, без рамок: слева — кто выдаёт аккаунт, справа — язык (владелец 19.11.2026: «маленькую…
    // без обводки, просто буквы и галочка вниз»). Список — родной, телефона.
    h('div', { class: 'quest-foot' },
      h('p', { class: 'login__hint quest-foot__hint' }, t('login.hint'), ' ',
        // Регистрация одна на все проекты — в кабинете игры (владелец 18.12.2026: «разные окна регистрации приводят
        // к одному главному экрану… один логин, один пароль»); входят здесь тем же логином и паролем
        h('a', { href: 'https://game.coreviaflow.com/', target: '_blank', rel: 'noopener', class: 'login__register' }, t('login.register'))),
      onLang ? questLang(lang, onLang) : null,
    ),
  ));
}
