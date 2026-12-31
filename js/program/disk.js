/* КОПИЯ ПРОГРАММЫ НА ТЕЛЕФОНЕ — в IndexedDB (27.12.2026).

   Раньше она лежала в localStorage вместе с записями человека. Там на весь адрес presidenta.github.io («Квант»,
   GoldenFit и GSL вместе) около 5 миллионов знаков в Chrome и вдвое меньше на iPhone, а программа на трёх языках — 2,9
   миллиона у женщин и 2,4 у мужчин. Место кончалось, и не помещались уже сами записи. Здесь пределы — сотни мегабайт. */

/** Хранилище «имя → значение» в своей базе: { get, put, clear }. */
export function box(DB_NAME, STORE) {
  let opening = null;

  function db() {
    opening ??= new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch((err) => { opening = null; throw err; });
    return opening;
  }

  async function run(mode, fn) {
    const d = await db();
    return new Promise((resolve, reject) => {
      const tx = d.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }

  return {
    get: (key) => run('readonly', (s) => s.get(key)),
    put: (key, value) => run('readwrite', (s) => s.put(value, key)),
    clear: () => run('readwrite', (s) => s.clear()),
  };
}

export const { get, put, clear } = box('gsl-woman-program', 'program');
