/* НА ЭКРАНАХ С КНИГАМИ, КАРТАМИ И АНКЕТАМИ текст не выделяется, не копируется и не печатается (владелец 31.12.2026: «надо
   какие-то поставить или запреты, или защиты»). Главная защита — сервер (library.js): без входа и доступа текста нет вовсе.
   Это — добавка: снимок экрана и переписывание руками она не остановит. Поля, где человек пишет сам, — как обычно, и фразу «Я-сообщения» можно скопировать партнёру. */
const CLOSED = new Set(['today', 'path', 'archive', 'charts', 'check', 'goals', 'help', 'redflag', 'love', 'meet', 'intim', 'search']);
const OWN = 'input, textarea, select, [contenteditable], .imsg__example';

/** Экран сменился (main.js → noteRoute). */
export function guard(route) {
  document.documentElement.toggleAttribute('data-closed', CLOSED.has(route));
}

for (const type of ['copy', 'cut', 'dragstart', 'contextmenu']) {
  globalThis.document?.addEventListener?.(type, (e) => {
    if (document.documentElement.hasAttribute('data-closed') && !e.target.closest?.(OWN)) e.preventDefault();
  });
}
