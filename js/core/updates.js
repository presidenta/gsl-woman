import { isOpen } from '../ui/sheet.js';

/* РАБОТНИК И ОБНОВЛЕНИЯ.

   Работник (sw.js) кладёт всё приложение в кэш — так оно открывается без интернета. Новая выкладка
   меняет номер в version.js; при открытии и при каждом возвращении в приложение браузер сверяет sw.js,
   и новая версия ставится сама, в фоне.

   Открытая страница переходит на неё только в двух случаях (третий, 28.12.2026, — открыли раздел, которого на странице
   ещё нет: renewFor) (владелец 27.12.2026: «должна быть открыта одна страница,
   я читаю что-то, оно спрыгивает»): человек сам пришёл на «Сегодня» (atHome) или сам нажал «Обновить» (checkNow).
   Раньше страница перезагружалась в ту же секунду, когда новая версия встала, — посреди чтения. При следующем открытии
   приложения новая версия и так уже стоит. */

const UPDATED_FLAG = 'gsl-woman:just-updated';

let ready = false; // новая версия встала, а страница ещё прежняя
let asked = false; // человек нажал «Обновить» и ждёт новую версию сейчас

function restart() {
  try {
    sessionStorage.setItem(UPDATED_FLAG, '1');
  } catch {
    // без отметки: обновится молча
  }
  location.reload();
}

/** Человек пришёл на «Сегодня» — здесь новая версия и встаёт: читать на полуслове нечего. Открыт лист записи — в другой раз. */
export function atHome() {
  if (ready && !isOpen()) restart();
}

/** Человек открыл раздел, которого на странице ещё нет (js/later/), а новая версия уже встала: переходим на неё сейчас —
    иначе раздел загрузился бы новый, а страница осталась прежней. Читать на полуслове нечего: раздел только открывают. */
export function renewFor() {
  if (!ready || isOpen()) return false;
  restart();
  return true;
}

export function register({ onUpdated }) {
  if (!('serviceWorker' in navigator)) return;
  // Работник живёт только на https и на localhost — на file:// и голом http браузер его не пустит
  if (!isSecureContext) return;

  try {
    if (sessionStorage.getItem(UPDATED_FLAG)) {
      sessionStorage.removeItem(UPDATED_FLAG);
      onUpdated?.();
    }
  } catch {
    // нет sessionStorage — просто без сообщения «обновлено»
  }

  let controlled = !!navigator.serviceWorker.controller;
  // updateViaCache: 'none' — номер версии (version.js, его читает работник) проверяется мимо HTTP-кэша
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch((err) => console.warn('Работник не встал:', err));

  // Работник окликает окна после обновления (sw.js, reviveDead): живая страница отвечает, и её не трогают
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.type === 'gsl-ping') e.source?.postMessage({ type: 'gsl-alive' });
  });

  // Первая установка тоже меняет controller — это не обновление, перезагружать незачем
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!controlled) {
      controlled = true;
      return;
    }
    ready = true;
    if (asked) restart();
  });
}

/* «Обновить» в настройках (владелец 12.11.2026: «одно действие — чтобы подтягивало новую версию»; 13.11.2026: «пиши,
   какая именно у меня версия»). Номер версии спрашиваем у сайта напрямую (version.js?fresh — мимо офлайн-копии,
   sw.js его не кэширует) и сравниваем с тем, что работает сейчас. Затем просим браузер проверить работника:
   новый есть — он встаёт сам (skipWaiting), срабатывает controllerchange выше, страница перезагружается (asked).
   Новая версия уже встала раньше, пока человек читал, — перезагружаемся сразу.
   Вернёт { result, mine, site }: result — 'updating' (ставится), 'latest' (уже последняя), 'newer' (на сайте
   новее, но раздача сайта ещё отдаёт прежние файлы — через пару минут), 'offline' (сайт недоступен). */
export async function checkNow() {
  const mine = String(globalThis.GSL_VERSION || '');
  if (ready) {
    restart();
    return { result: 'updating', mine, site: null };
  }
  let site = null;
  try {
    const res = await fetch(`./version.js?fresh=${Date.now()}`, { cache: 'no-store' });
    site = ((await res.text()).match(/GSL_VERSION\s*=\s*'([^']+)'/) || [])[1] || null;
  } catch {
    return { result: 'offline', mine, site };
  }
  if (!('serviceWorker' in navigator) || !isSecureContext) return { result: site && site !== mine ? 'newer' : 'latest', mine, site };
  const reg = await navigator.serviceWorker.getRegistration();
  asked = true;
  try {
    await reg?.update();
  } catch {
    // работник не проверился — решаем по номеру ниже
  }
  if (reg && (reg.installing || reg.waiting)) return { result: 'updating', mine, site };
  asked = false; // ставить нечего: выйдет новая позже — не перезагружаем посреди чтения
  return { result: site && site !== mine ? 'newer' : 'latest', mine, site };
}
