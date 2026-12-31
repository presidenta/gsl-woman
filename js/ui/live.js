import { track, subscribe } from '../core/store.js';
import { busy } from '../core/busy.js';
import { snapshot, restore } from '../keep-open/keep-open.js';

/* ЖИВОЙ БЛОК — кусок экрана, который сам обновляется, когда меняются ДАННЫЕ, которые он показывает
   (владелец 06.12.2026: «экран дёргается и переписывается… сделай как в нормальном сайте, фундаментально, раз и
   навсегда, чтобы работало с нагрузками»).

   Как было: любая запись в хранилище (сообщение партнёра, сверка, своё нажатие) перерисовывала весь экран — разбирала и
   строила заново ~десять карточек ради одной цифры на одной из них. Всё, что живёт само по себе, сбрасывалось:
   раскрытое схлопывалось, картинки мигали, выделенный текст и играющее голосовое пропадали, шапка и поле ввода
   создавались заново.

   Как теперь (как делают нормальные сайты — обновляется только то, что изменилось):
     live(() => usCard())  — вернёт кусок экрана; блок строится как обычно, а хранилище запоминает, какие ключи он
     при этом прочитал (core/store.js: track). Запись в такой ключ — блок строится заново ТОЛЬКО сам; получилось то же
     самое (Node.isEqualNode) — на экране ничего не трогается вовсе; получилось другое — меняется только этот блок.
     Остальной экран не знает, что что-то случилось: его узлы те же, анимации идут, прокрутка на месте.

     liveList(ol, () => [{ key, sig, make }])  — то же для списка (лента чата): у каждой строки свой ключ и «подпись»
     (всё, от чего строка зависит, одной строкой). Подпись не изменилась — узел остаётся на месте со всем, что в нём
     живёт (играющее голосовое, загруженная картинка, правка сообщения); новая строка — добавляется; пропавшая — уходит.

   Общее правило для всех записей (main.js): экран целиком перерисовывается, только если он сам читал этот ключ вне
   живых блоков. Ключ читает живой блок (watching) — обновится блок. Ключ не читает никто — перерисовка, как раньше
   (вдруг запись служит сигналом, а читает её память): так ничто не устареет молча.

   Границы блока — два невидимых комментария, лишней обёртки в разметке нет: правила вида «.stack > .card» и порядок
   карточек остаются как были. Блок отписывается сам, когда его убрали с экрана (экран перерисован целиком).

   Чего блок НЕ делает: не обновляется, пока человек листает или выделяет текст (core/busy.js) — ждёт и обновляется один
   раз; не знает про украшения, которые main.js добавляет к экрану целиком после отрисовки (закладки, «Слушать»,
   «Свернуть» внизу раздела) — поэтому в блок кладут карточки и ленты, а не длинные разделы для чтения. */

const RETRY_MS = 400;
const GRACE_MS = 10_000; // блок мог быть построен, но ещё не вставлен в страницу — подождать, прежде чем отписаться

// Все живые блоки, что сейчас могут быть на экране: { anchor, keys, seen, born }
const blocks = new Set();

/** Читает ли ключ какой-нибудь живой блок на экране прямо сейчас. */
export function watching(key) {
  for (const b of blocks) {
    if (!b.anchor.isConnected) {
      if (b.seen || Date.now() - b.born > GRACE_MS) blocks.delete(b);
      continue;
    }
    b.seen = true;
    if (b.keys.has(key)) return true;
  }
  return false;
}

/* Общая часть: подписка на запись в ключи блока, отложенное и «тихое» обновление, отписка. refresh() — пересобрать. */
function follow(block, refresh) {
  blocks.add(block);
  let timer = null;
  const run = () => {
    timer = null;
    if (!block.anchor.isConnected) return; // экран перерисован целиком — блок уже не нужен
    if (busy()) { timer = setTimeout(run, RETRY_MS); return; }
    try {
      refresh();
    } catch (err) {
      console.error(err); // не смогли построить — оставляем то, что на экране
    }
  };
  const off = subscribe((key) => {
    if (!block.anchor.isConnected) {
      if (block.seen || Date.now() - block.born > GRACE_MS) { off(); blocks.delete(block); }
      return;
    }
    block.seen = true;
    if (!block.keys.has(key) && key !== '*') return;
    if (!timer) timer = setTimeout(run, 0);
  });
}

function toNodes(v) {
  if (v === null || v === undefined || v === false) return [];
  if (v instanceof DocumentFragment) return [...v.childNodes];
  return [v].flat(Infinity).filter((n) => n instanceof Node);
}

/** build() → узел, массив узлов или null (нет карточки). Вернёт фрагмент, который кладут в разметку как обычный узел. */
export function live(build) {
  const start = document.createComment('live');
  const end = document.createComment('/live');
  const run = () => {
    const out = track(build);
    return { next: toNodes(out.value), keys: out.keys };
  };
  const first = run();
  const block = { anchor: start, keys: first.keys, seen: false, born: Date.now() };
  let nodes = first.next;
  const frag = document.createDocumentFragment();
  frag.append(start, ...nodes, end);

  follow(block, () => {
    const out = run();
    block.keys = out.keys;
    const same = out.next.length === nodes.length && out.next.every((n, i) => n.isEqualNode(nodes[i]));
    if (same) return; // то же самое — экран не трогаем
    for (const n of nodes) n.remove();
    end.before(...out.next);
    nodes = out.next;
    globalThis.dispatchEvent?.(new Event('gsl:live-swapped')); // экран доукрашивает новое («Слушать», конец раздела) — main.js
  });
  return frag;
}

/** Длинный экран для чтения целиком: data() — всё, что он показывает (из хранилища), fill(box) — построить его.
    Пришла запись, а данные экрана те же — не трогается ничего. Сверяются именно данные, а не разметка: в разметку после
    отрисовки добавляются кнопки «Слушать», закладки, конец раздела, и она всегда «другая» — из-за этого «Разбор»
    пересобирался на каждое сообщение пары и сворачивал то, что человек читал (27.12.2026). Данные изменились — экран
    строится заново на том же месте: раскрытое остаётся раскрытым, прокрутка — где была (js/keep-open/). */
export function liveInto(view, data, fill) {
  const start = document.createComment('live');
  const end = document.createComment('/live');
  let nodes = [];
  const read = () => track(() => JSON.stringify(data()));
  const build = () => {
    const box = document.createDocumentFragment();
    const { keys } = track(() => fill(box)); // прочитанное внутри — дело блока, а не экрана вокруг него
    nodes = [...box.childNodes];
    end.before(box);
    return keys;
  };
  view.append(start, end);
  const first = read();
  const block = { anchor: start, keys: new Set([...first.keys, ...build()]), seen: false, born: Date.now() };
  let shown = first.value;

  follow(block, () => {
    const now = read();
    if (now.value === shown) return;
    const keep = snapshot(view);
    for (const n of nodes) n.remove();
    block.keys = new Set([...now.keys, ...build()]);
    shown = now.value;
    globalThis.dispatchEvent?.(new Event('gsl:live-swapped'));
    restore(view, keep);
  });
}

/**
 * Список, который обновляется построчно. list — уже созданный элемент (ol/ul/div), в который кладутся строки.
 * build() → [{ key, sig, make }]: key — кто это (id сообщения), sig — строка со всем, от чего строка зависит, make() —
 * построить узел (зовётся только для новых и изменившихся строк). around(apply) — необязательная обёртка вокруг
 * обновления: лента чата запоминает, была ли человек внизу, и после обновления остаётся внизу.
 */
export function liveList(list, build, around = null) {
  const rows = new Map(); // key → { sig, node }
  const block = { anchor: list, keys: new Set(), seen: false, born: Date.now() };

  function apply() {
    // Чтение при построении строк (make) — тоже чтение этого списка, а не экрана вокруг него
    const out = track(() => {
      const next = new Map();
      const order = [];
      for (const e of build()) {
        const old = rows.get(e.key);
        const node = old && old.sig === e.sig ? old.node : e.make();
        next.set(e.key, { sig: e.sig, node });
        order.push(node);
      }
      return { next, order };
    });
    block.keys = out.keys;
    const { next, order } = out.value;
    const keep = new Set(order);
    for (const { node } of rows.values()) if (!keep.has(node)) node.remove();
    rows.clear();
    for (const [k, v] of next) rows.set(k, v);
    // Порядок: ставим на место только то, что стоит не там (обычно — только новое в конце)
    order.forEach((node, i) => {
      if (list.childNodes[i] !== node) list.insertBefore(node, list.childNodes[i] || null);
    });
  }

  const update = () => (around ? around(apply) : apply());
  update();
  follow(block, update);
}
