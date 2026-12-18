import { h, svg } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { getLang } from '../core/i18n.js';

/* ПОЛЕ ДАТЫ «ДД.ММ.РРРР» (владелец 18.12.2026: «чтобы человек мог просто ввести руками дату рождения… сначала число,
   потом месяц, потом год»). Два способа в одном поле:
   — пальцами: только цифры, точки встают сами (26 → «26.», 10 → «26.10.», 1981 → «26.10.1981»);
   — кнопкой-календарём: по шагам число → месяц → год. Месяцы, где нет выбранного числа (31 → февраль, апрель…),
     и годы без 29 февраля — неактивны.
   Хранится как раньше — ISO «РРРР-ММ-ДД» (анкета, карты, сервер ничего не замечают). Пустое или неполное — undefined. */

const TX = {
  ua: { ph: 'ДД.ММ.РРРР', pick: 'Обрати дату', day: 'Число', month: 'Місяць', year: 'Рік', back: '← Назад',
    months: ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'] },
  ru: { ph: 'ДД.ММ.ГГГГ', pick: 'Выбрать дату', day: 'Число', month: 'Месяц', year: 'Год', back: '← Назад',
    months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'] },
  en: { ph: 'DD.MM.YYYY', pick: 'Pick a date', day: 'Day', month: 'Month', year: 'Year', back: '← Back',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] },
};
const tx = () => TX[getLang()] || TX.ru;

const FIRST_YEAR = 1920;
const daysIn = (m, y) => new Date(y || 2000, m, 0).getDate(); // без года — високосный 2000: 29 февраля допустимо

/** «26101981» → «26.10.1981»; лишние цифры отбрасываются. */
export function mask(text) {
  const d = String(text || '').replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('.');
}

/** «26.10.1981» → «1981-10-26»; неполная или несуществующая дата → ''. */
export function toIso(text) {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text || '');
  if (!m) return '';
  const [d, mo, y] = [+m[1], +m[2], +m[3]];
  if (mo < 1 || mo > 12 || d < 1 || d > daysIn(mo, y) || y < 1900 || y > new Date().getFullYear() + 1) return '';
  return `${m[3]}-${m[2]}-${m[1]}`;
}

/** «1981-10-26» → «26.10.1981». */
export function fromIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
}

/** Поле даты. onChange(iso | undefined). У обёртки есть .value (ISO) и .focus() — как у обычного поля. */
export function dateField(value, onChange = () => {}) {
  const T = tx();
  const field = h('input', { class: 'input date-field__input', type: 'text', inputmode: 'numeric', autocomplete: 'off',
    placeholder: T.ph, maxlength: '10', value: fromIso(value), 'aria-label': T.ph });
  const panel = h('div', { class: 'date-field__panel', hidden: true });
  const btn = h('button', { type: 'button', class: 'date-field__btn', 'aria-label': T.pick, title: T.pick }, svg(icons.calendar));
  const wrap = h('div', { class: 'date-field' }, h('div', { class: 'date-field__row' }, field, btn), panel);

  let last = toIso(field.value);
  const emit = () => {
    const iso = toIso(field.value);
    field.classList.toggle('is-bad', field.value.length === 10 && !iso);
    if (iso === last) return;
    last = iso;
    onChange(iso || undefined);
  };
  field.addEventListener('input', () => {
    // Стёрли точку — стираем и цифру перед ней, иначе маска вернёт точку обратно
    const erasing = field.value.length < (field.dataset.len || 0);
    let v = mask(field.value);
    if (!erasing && /^\d{2}$|^\d{2}\.\d{2}$/.test(v)) v += '.';
    field.value = v;
    field.dataset.len = v.length;
    emit();
  });
  field.addEventListener('change', emit);

  // Календарь по шагам: число → месяц → год
  let pick = {};
  const cell = (text, on, off = false, cls = '') => h('button', { type: 'button', class: `date-field__cell ${cls}`, disabled: off, onclick: on }, text);
  const step = (title, cells, cls) => {
    panel.replaceChildren(
      h('div', { class: 'date-field__head' },
        pick.day ? h('button', { type: 'button', class: 'date-field__back', onclick: back }, T.back) : h('span'),
        h('b', {}, title)),
      h('div', { class: `date-field__grid ${cls}` }, ...cells));
  };
  const showDays = () => step(T.day, Array.from({ length: 31 }, (_, i) => cell(String(i + 1), () => { pick.day = i + 1; showMonths(); })), 'date-field__grid--days');
  const showMonths = () => step(T.month, T.months.map((name, i) =>
    cell(name, () => { pick.month = i + 1; showYears(); }, pick.day > daysIn(i + 1))), 'date-field__grid--months');
  const showYears = () => {
    const now = new Date().getFullYear();
    const years = [];
    for (let y = now; y >= FIRST_YEAR; y -= 1) years.push(cell(String(y), () => done(y), pick.day > daysIn(pick.month, y)));
    step(T.year, years, 'date-field__grid--years');
    // Сразу к середине списка: чаще всего вводят взрослых
    const mid = panel.querySelector('.date-field__grid--years');
    if (mid) mid.scrollTop = mid.scrollHeight * 0.25;
  };
  function back() {
    if (pick.month) { delete pick.month; showMonths(); } else { pick = {}; showDays(); }
  }
  function done(y) {
    const p2 = (n) => String(n).padStart(2, '0');
    field.value = `${p2(pick.day)}.${p2(pick.month)}.${y}`;
    field.dataset.len = 10;
    close();
    emit();
  }
  const close = () => { panel.hidden = true; pick = {}; };
  btn.addEventListener('click', () => {
    if (!panel.hidden) { close(); return; }
    pick = {};
    showDays();
    panel.hidden = false;
  });

  Object.defineProperty(wrap, 'value', { get: () => toIso(field.value) });
  wrap.focus = () => field.focus();
  return wrap;
}
