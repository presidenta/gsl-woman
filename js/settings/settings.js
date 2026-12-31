import { read, write } from '../core/store.js';
import { DEFAULT_TIMES, LANGS, SLOTS } from '../config.js';
import { isValidIso, isValidTime } from '../core/dates.js';
import { detectLang } from '../core/i18n.js';

/* НАСТРОЙКИ УЧАСТНИЦЫ: язык, имя для обращения, дата старта, время трёх напоминаний, показывать ли
   текст задания в уведомлении. Одна запись в хранилище; чтение всегда отдаёт полный набор полей —
   недостающее (старая версия, ручная правка) добивается значениями по умолчанию. */

const KEY = 'settings';

const DEFAULTS = {
  onboarded: false,
  lang: 'ua',
  name: '',
  startDate: null,
  times: { ...DEFAULT_TIMES },
  // Экран блокировки видят чужие: по умолчанию в уведомлении нейтральная фраза, без текста задания
  showTaskInNotice: false,
  // В приложении для Android: какое напоминание звонит будильником на весь экран (native/, 13.11.2026)
  alarms: { morning: true, noon: false, evening: false },
  // Что человек кладёт в утренний стакан тёплой воды (js/water/, 13.11.2026)
  water: [],
  // Стакан воды на ночь (сборка 43)
  waterNight: [],
  // Профиль отношений (js/profile/, владелец 14.11.2026): married · together · dating · single
  profile: 'married',
  // Выбрала сама (true) или встало молча. Женская часть (владелец 28.12.2026): поле пустое, выбрать обязательно — при первом
  // входе; кому «Замужем» встало само, спросим один раз (screens/onboarding/relations.js)
  profileSet: false,
  // Своя кнопка на панели (js/shortcut/, 239): ключ варианта; null — ещё не выбрана (знак вопроса)
  shortcut: null,
  // «Ранний сон» (js/early-sleep/): планка отбоя 'ЧЧ:ММ' и с какого дня она держится
  sleepAt: null,
  sleepSince: null,
};
const PROFILE_KEYS = ['married', 'together', 'dating', 'single'];

export function get() {
  const saved = read(KEY, {}) || {};
  const times = { ...DEFAULT_TIMES };
  for (const slot of SLOTS) if (isValidTime(saved.times?.[slot])) times[slot] = saved.times[slot];
  return {
    ...DEFAULTS,
    ...saved,
    // Язык ещё не выбран — язык телефона (uk → ua, ru, en; другой — украинский), владелец 19.11.2026: «телефон на
    // одном языке — и картинка на нём»
    lang: LANGS.includes(saved.lang) ? saved.lang : detectLang(),
    startDate: isValidIso(saved.startDate) ? saved.startDate : null,
    name: typeof saved.name === 'string' ? saved.name.slice(0, 40) : '',
    times,
    alarms: { ...DEFAULTS.alarms, ...(saved.alarms && typeof saved.alarms === 'object' ? saved.alarms : {}) },
    water: Array.isArray(saved.water) ? saved.water.filter((x) => typeof x === 'string').slice(0, 12) : [],
    waterNight: Array.isArray(saved.waterNight) ? saved.waterNight.filter((x) => typeof x === 'string').slice(0, 12) : [],
    profile: PROFILE_KEYS.includes(saved.profile) ? saved.profile : DEFAULTS.profile,
    // Другое, чем значение по умолчанию, само встать не могло — значит, выбрано
    profileSet: saved.profileSet === true || (PROFILE_KEYS.includes(saved.profile) && saved.profile !== DEFAULTS.profile),
    sleepAt: isValidTime(saved.sleepAt) ? saved.sleepAt : null,
    sleepSince: isValidIso(saved.sleepSince) ? saved.sleepSince : null,
    shortcut: typeof saved.shortcut === 'string' && saved.shortcut ? saved.shortcut.slice(0, 24) : null,
  };
}

export function update(patch) {
  const next = { ...get(), ...patch };
  if (PROFILE_KEYS.includes(patch.profile)) next.profileSet = true;
  if (patch.times) next.times = { ...get().times, ...patch.times };
  write(KEY, next);
  return next;
}

export const KEY_NAME = KEY;
