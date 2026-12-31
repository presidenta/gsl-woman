/* ДЕРЖИМСЯ В ПРИЛОЖЕНИИ (владелец 29.12.2026). Движение пальцем от края — «назад» браузера, с первого экрана оно
   выкидывало из квеста. Под первым экраном лежит «пол» — та же страница: дошли до него — встаём обратно. README.md. */

const FLOOR = 'floor';

/** iPhone и iPad (iPad называет себя Macintosh, но с касаниями). */
export function isApple({ userAgent = '', maxTouchPoints = 0 } = navigator) {
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
}

const isAndroid = () => /Android/.test(navigator.userAgent);

/** Звать один раз при запуске, когда адрес уже очищен от пропусков и приглашений. */
export function start() {
  const apple = isApple();
  if (!apple && !isAndroid()) return;
  const stand = () => history.pushState({ stay: 'top' }, '');
  if (apple) addEventListener('popstate', (e) => { if (e.state?.stay === FLOOR) stand(); });
  else {
    const touched = () => { if (history.state?.stay === FLOOR && navigator.userActivation?.isActive !== false) stand(); };
    for (const type of ['touchend', 'click']) addEventListener(type, touched, { capture: true, passive: true });
  }
  if (history.state?.stay === 'top') return; // страницу перезагрузили — пол уже есть
  history.replaceState({ stay: FLOOR }, '');
  if (apple) stand();
}
