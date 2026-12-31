import { read } from './core/store.js';
import { again, fine } from './later/again.js';

/* ТОЧКА ВХОДА: взрослое приложение (main.js) или детский кабинет (kids/kid-app.js, владелец 14.11.2026).

   Детский — когда на телефоне уже вошёл ребёнок (ключ kid) или пришла ссылка от родителя #kid=КОД. Иначе — всё как
   было: main.js. Взрослый вход и детский хранятся в разных ключах и друг друга не трогают. */

/** Второй раз подряд не открылось. Без других модулей: доехали ли они — неизвестно. */
function offerAgain() {
  const words = {
    ua: ['Зв’язок перервався — застосунок відкрився не повністю.', 'Відкрити ще раз'],
    ru: ['Связь прервалась — приложение открылось не полностью.', 'Открыть ещё раз'],
    en: ['The connection dropped — the app has not opened fully.', 'Open again'],
  };
  const [text, label] = words[read('settings', null)?.lang] || words.ua;
  const p = Object.assign(document.createElement('p'), { className: 'onboarding__lead', textContent: text });
  const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn--gold btn--block', textContent: label, onclick: () => location.reload() });
  const box = Object.assign(document.createElement('main'), { className: 'onboarding' });
  box.append(p, btn);
  document.getElementById('app').replaceChildren(box);
}

const linked = /(?:^|[#&/])kid=/.test(location.hash);

if (linked || read('kid', null)) {
  const [{ start }, store] = await Promise.all([import('./kids/kid-app.js'), import('./kids/kid-store.js')]);
  const code = store.takeLink() || store.session()?.code || '';
  start(document.getElementById('app'), code);
} else {
  // Программа лежит в IndexedDB и читается с ожиданием — до приложения: экраны спрашивают её сразу
  try {
    await (await import('./program/source.js')).restore();
    await (await import('./library/library.js')).restore();
    await import('./main.js');
    fine('boot');
  } catch (err) {
    console.error(err);
    // Один из файлов не доехал — страница осталась бы пустой: открыть ещё раз, а не вышло и это — кнопка
    if (!again('boot')) offerAgain();
  }
}
