/* РАСКРЫТОЕ ОСТАЁТСЯ РАСКРЫТЫМ (владелец 29.11.2026: «включил „Слушать“ — и меня выбило обратно в книжку; почему нельзя
   зафиксироваться и читать»).

   Почему выбивало: любая запись в хранилище (обмен с сервером, опрос семьи, новые данные) перерисовывает экран целиком
   (main.js → draw). Плашки «Помощи» помнят, что они раскрыты (screens/help/help.js → remember), а главы внутри них —
   нет: после перерисовки глава сворачивалась, страница становилась короче, и прокрутка прыгала наверх. Чтение вслух
   длится минутами — перерисовка за это время случается почти всегда.

   Теперь: перед перерисовкой того же экрана (тот же адрес) запоминаем, какие раскрывашки открыты и где прокрутка;
   после — открываем их снова и возвращаем прокрутку. Раскрывашку узнаём по пути названий: «Плашка › Глава › Раздел»
   (+ номер, если названия совпадают). Ушли на другой экран — ничего не восстанавливаем. */

const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

/** Название раскрывашки — из её заголовка (без счётчиков и кнопок). */
function titleOf(d) {
  const head = d.querySelector(':scope > summary');
  if (!head) return '';
  return clean((head.querySelector('.plate__title, .help__folder-title') || head).textContent);
}

/** Ключи по путям названий: одинаковые пути различаются номером по порядку. */
export function keysOf(paths) {
  const seen = new Map();
  return paths.map((p) => {
    const k = p.join(' › ');
    const n = (seen.get(k) || 0) + 1;
    seen.set(k, n);
    return `${k}#${n}`;
  });
}

function detailsWithKeys(view) {
  const list = [...view.querySelectorAll('details')];
  const paths = list.map((d) => {
    const path = [];
    for (let x = d; x; x = x.parentElement?.closest('details')) path.unshift(titleOf(x));
    return path;
  });
  return keysOf(paths).map((k, i) => [list[i], k]);
}

/** Перед перерисовкой: что раскрыто и где прокрутка. */
export function snapshot(view) {
  if (!view) return null;
  return {
    where: location.hash,
    open: new Set(detailsWithKeys(view).filter(([d]) => d.open).map(([, k]) => k)),
    y: scrollY,
  };
}

/** После перерисовки того же экрана: раскрыть то же и вернуть прокрутку. */
export function restore(view, snap) {
  if (!view || !snap || snap.where !== location.hash) return;
  if (snap.open.size) for (const [d, k] of detailsWithKeys(view)) if (snap.open.has(k) && !d.open) d.open = true;
  if (Math.abs(scrollY - snap.y) > 1) scrollTo({ top: snap.y });
}
