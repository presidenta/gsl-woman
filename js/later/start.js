/* МОДУЛИ ПЕРВОГО ЭКРАНА — СРАЗУ ВСЕ (README.md). Без списка браузер узнаёт о них по цепочке: загрузил файл, увидел его
   импорты, загрузил их, увидел следующие… — на телефоне каждая ступень стоит похода по сети. Обычный скрипт, не модуль:
   нужен до boot.js. Детскому кабинету взрослый список ни к чему (то же правило — boot.js). */
(() => {
  let kid = /(?:^|[#&/])kid=/.test(location.hash);
  try { kid ||= Boolean(localStorage.getItem('gsl-woman:kid')); } catch { /* хранилище закрыто — взрослый вход */ }
  if (kid) return;
  document.head.append(...self.GSL_START.map((href) => Object.assign(document.createElement('link'), { rel: 'modulepreload', href })));
})();
