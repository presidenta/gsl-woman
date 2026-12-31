/* ФАЙЛ НЕ ДОЕХАЛ (28.12.2026, живая проверка: один из сотен запросов оборвался). Повторять сам импорт мало: браузер
   может помнить неудачу до перезагрузки. Поэтому страница открывается ещё раз — на том же месте и только один раз для
   каждого дела (what): 'boot' — запуск (js/boot.js), имя экрана — раздел (main.js). Получилось — fine(what), отметка
   снята. Отметка не записалась (хранилище вкладки закрыто) — не перезагружаем: вышел бы круг. */
const KEY = (what) => `gsl-woman:again:${what}`;

/** Открыть ещё раз; true — страница перезагружается. */
export function again(what) {
  try {
    if (!navigator.onLine || sessionStorage.getItem(KEY(what))) return false;
    sessionStorage.setItem(KEY(what), '1');
  } catch { return false; }
  location.reload();
  return true;
}

export function fine(what) {
  try { sessionStorage.removeItem(KEY(what)); } catch { /* отметки и не было */ }
}
