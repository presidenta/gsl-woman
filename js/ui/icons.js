/* ЗНАЧКИ — тонкая линия 1.6, скруглённые концы, рисуются цветом текста (currentColor).
   Новый значок — строка здесь; экраны берут их через svg() из core/dom.js. */

const wrap = (body) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const icons = {
  today: wrap('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  week: wrap('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v8.5l5.5 3.2"/>'),
  journal: wrap('<path d="M6 3.5h10.5a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6z"/><path d="M6 3.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2M9.5 8h5M9.5 11.5h5"/>'),
  path: wrap('<path d="M5 20c0-5 4-6 7-8s5-4 5-8"/><circle cx="17" cy="4" r="1.6"/><circle cx="5" cy="20" r="1.6"/><path d="M9 14.5l.01 0M14 9.5l.01 0"/>'),
  gear: wrap('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>'),
  back: wrap('<path d="M15 5l-7 7 7 7"/>'),
  // Стакан тёплой воды (утренняя минута): стакан, вода и пар над ним
  cup: wrap('<path d="M6 8h12l-1.3 11.2a1.6 1.6 0 0 1-1.6 1.4H8.9a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M6.8 12.5h10.4"/><path d="M10 2.8c-.8 1 .8 1.6 0 2.7M14 2.8c-.8 1 .8 1.6 0 2.7"/>'),
  // Градусник — температура воды в стакане (37–40 °C)
  thermo: wrap('<path d="M10 14.6V5.2a2 2 0 0 1 4 0v9.4a4 4 0 1 1-4 0z"/><path d="M12 9.5v7"/><circle cx="12" cy="17.6" r="1.4" fill="currentColor" stroke="none"/>'),
  // Кегель — круги от центра (сжатие и расслабление); шаги — два следа (сборка 42)
  pulse: wrap('<circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="9.4" stroke-dasharray="2 2.4"/>'),
  footprints: wrap('<path d="M8 3.5c1.6 0 2.6 1.6 2.6 3.6S9.8 11 8.4 11 5.8 9.6 5.8 7.4 6.4 3.5 8 3.5z"/><path d="M6.2 13.2h4l-.3 2a2 2 0 0 1-3.4 0z"/><path d="M16 9.5c1.6 0 2.4 1.8 2.4 3.8s-.8 3.9-2.2 3.9-2.6-1.4-2.6-3.6.8-4.1 2.4-4.1z"/><path d="M14.2 19.2h4l-.3 1.5a2 2 0 0 1-3.4 0z"/>'),
  // «Мы» — два кольца, связанные вместе (пара и семья)
  rings: wrap('<circle cx="9" cy="12.5" r="5.5"/><circle cx="15" cy="12.5" r="5.5"/>'),
  send: wrap('<path d="M4 12l16-7-6.5 16-2.8-6.6z"/><path d="M10.7 14.4L20 5"/>'),
  // Стакан воды на ночь (сборка 43)
  moon: wrap('<path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.3 6.3 0 0 0 10.1 10.1z"/><path d="M16.5 4.5v2M15.5 5.5h2"/>'),
  chevronLeft: wrap('<path d="M14.5 6l-6 6 6 6"/>'),
  chevronRight: wrap('<path d="M9.5 6l6 6-6 6"/>'),
  close: wrap('<path d="M6 6l12 12M18 6L6 18"/>'),
  // Выйти: дверь с ручкой и стрелка наружу (владелец 12.11.2026: «чтобы было понятно, что дверь»)
  logout: wrap('<rect x="4" y="3" width="9.5" height="18" rx="1.4"/><circle cx="11" cy="12.2" r="1" fill="currentColor" stroke="none"/><path d="M15.5 12h5.5M18.5 9.2L21.2 12l-2.7 2.8"/>'),
  refresh: wrap('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>'),
  // Голосовые в чате (circles/chat-view.js, 14.11.2026)
  play: wrap('<path d="M8.5 5.5v13l10-6.5z" fill="currentColor"/>'),
  pause: wrap('<path d="M8.5 5.5v13M15.5 5.5v13"/>'),
  headphones: wrap('<path d="M4 15.5V12a8 8 0 0 1 16 0v3.5"/><rect x="3.5" y="13.5" width="4.5" height="7" rx="1.6"/><rect x="16" y="13.5" width="4.5" height="7" rx="1.6"/>'), // «Слушать» (js/listen/)
  skipBack: wrap('<path d="M6.5 5.5v13"/><path d="M18 5.5v13l-9-6.5z" fill="currentColor"/>'),
  skipFwd: wrap('<path d="M17.5 5.5v13"/><path d="M6 5.5v13l9-6.5z" fill="currentColor"/>'),
  check: wrap('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  plus: wrap('<path d="M12 5v14M5 12h14"/>'),
  // Плашки «Помощи» и «Целей» (15.11.2026): разговор, дом, календарь, конверт
  chat: wrap('<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6.5L6 19.5V16H7a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M8.5 9h7M8.5 12h4.5"/>'),
  home: wrap('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>'),
  calendar: wrap('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
  mail: wrap('<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="M4 7l8 6 8-6"/>'),
  /* Значки плиток «Артефактов» — у каждой свой (владелец 27.11.2026: «чтобы у каждого раздела были свои, по смыслу»).
     wink — смайлик «Комплиментов»: без своего кружка (кружок — у плитки), крупно глаза и улыбка; правый глаз
     подмигивает (анимация — .icon-wink в styles/base.css). natal — «Разбор по дате рождения»: звёзды (владелец: «чтобы было
     понятно, что это звёзды») */
  wink: wrap('<circle cx="7.2" cy="8.2" r="2.1" fill="currentColor" stroke="none"/><circle class="icon-wink" cx="16.8" cy="8.2" r="2.1" fill="currentColor" stroke="none"/><path d="M3.6 13.4c2 3.7 5 5.6 8.4 5.6s6.4-1.9 8.4-5.6" stroke-width="2"/>'),
  chatAsk: wrap('<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6.5L6 19.5V16H7a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M10.2 8.3a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.3"/><path d="M12 13.4v.01"/>'),
  chats: wrap('<path d="M3.5 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9.2l-3.4 2.8V13h-.3a2 2 0 0 1-2-2z"/><path d="M15.5 8.5h3a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-.3v2.8l-3.4-2.8H11a2 2 0 0 1-2-2V15"/>'),
  // Шестерёнка для маленьких значков (кнопка «Моя кнопка», 242): сплошная, шесть чётких зубцов — тонкая линейная
  // на 11 точках слипается в кружок (владелец 28.11.2026: «это не шестерёнка, это кружочек»). Дырка — цветом фона.
  gearSolid: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="9.6" y="1.2" width="4.8" height="5.6" rx="1.1" transform="rotate(0 12 12)"/><rect x="9.6" y="1.2" width="4.8" height="5.6" rx="1.1" transform="rotate(60 12 12)"/><rect x="9.6" y="1.2" width="4.8" height="5.6" rx="1.1" transform="rotate(120 12 12)"/><rect x="9.6" y="1.2" width="4.8" height="5.6" rx="1.1" transform="rotate(180 12 12)"/><rect x="9.6" y="1.2" width="4.8" height="5.6" rx="1.1" transform="rotate(240 12 12)"/><rect x="9.6" y="1.2" width="4.8" height="5.6" rx="1.1" transform="rotate(300 12 12)"/><circle cx="12" cy="12" r="7.4"/><circle class="icon-hole" cx="12" cy="12" r="3"/></svg>',
  bookmark: wrap('<path d="M7 3.5h10a1 1 0 0 1 1 1v16l-6-4-6 4v-16a1 1 0 0 1 1-1z"/>'), // закладка (js/shortcut/bookmarks.js)
  archive: wrap('<rect x="3.5" y="4" width="17" height="4.5" rx="1"/><path d="M5 8.5v10A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-10"/><path d="M10 12.5h4"/>'),
  natal: wrap('<path d="M9.5 3.2l1.9 4.5 4.8.4-3.7 3.2 1.1 4.7-4.1-2.5-4.1 2.5 1.1-4.7-3.7-3.2 4.8-.4z"/><path d="M18.6 13.4l.75 1.9 1.9.75-1.9.75-.75 1.9-.75-1.9-1.9-.75 1.9-.75z"/><path d="M18.4 3.6l.45 1.15 1.15.45-1.15.45-.45 1.15-.45-1.15-1.15-.45 1.15-.45z"/><path d="M6.5 20.2v.01M3.4 17.6v.01"/>'),
  sealed: wrap('<path d="M6 3.5h8l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M14 3.5v4h4"/><rect x="8.8" y="13" width="6.4" height="4.6" rx="1"/><path d="M10.2 13v-1.1a1.8 1.8 0 0 1 3.6 0V13"/>'),
  sparkle: wrap('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>'),
  heart: wrap('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>'),
  // «18⁺» — крупные цифры, плюс в степени (владелец 22.11.2026: «рамка уродливая — просто 18+ большими красными
  // цифрами, плюс вверху»): раздел «Если постучишь в мою тайную дверь» (js/intim/); красным — в .plate--adult
  adult: wrap('<text x="12" y="16.4" text-anchor="middle" font-size="12" font-weight="800" letter-spacing="-.4" fill="currentColor" stroke="none">18<tspan dy="-5" font-size="9" font-weight="900">+</tspan></text>'),
  phone: wrap('<path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>'),
  mic: wrap('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
  sun: wrap('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v1.8M12 19.4v1.8M2.8 12h1.8M19.4 12h1.8"/>'),
  bell: wrap('<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  cloud: wrap('<path d="M7 18.5h10.5a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.4A4.5 4.5 0 0 0 7 18.5z"/><path d="M9.5 13.5l2 2 3.5-3.5"/>'),
  eye: wrap('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: wrap('<path d="M2.5 12S6 5.5 12 5.5c2 0 3.7.7 5.1 1.7M21.5 12s-3.5 6.5-9.5 6.5c-2 0-3.7-.7-5.1-1.7"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M4 20 20 4"/>'),
  // Красный флаг: древко и залитое полотнище («Красный флаг: оценка» в «Помощи»)
  // «Скорая помощь для пары» (js/sos/): толстый крест — красным в кружке
  medic: wrap('<path d="M12 6v12M6 12h12" stroke-width="3.6" stroke-linecap="butt"/>'),
  flag: wrap('<path d="M6 21V3.5"/><path d="M6 4h11.5l-2.6 4.2 2.6 4.3H6z" fill="currentColor"/>'),
  lock: wrap('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  crown: wrap('<path d="M4 8l4 4 4-7 4 7 4-4-1.5 10h-13z"/><path d="M5.5 21h13"/>'),
  camera: wrap('<path d="M4 8.5a2 2 0 0 1 2-2h1.8l1.4-2h5.6l1.4 2H18a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.6" r="3.4"/>'),
  goals: wrap('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2"/>'),
  phoneIcon: wrap('<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M10.5 18h3"/><path d="M12 6.5v6M9.6 10.2L12 12.6l2.4-2.4"/>'),
  trash: wrap('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),
};
