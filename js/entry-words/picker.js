import { h } from '../core/dom.js';
import { getLang } from '../core/i18n.js';
import * as side from '../side/side.js';
import { groups, HINT } from './words.js';

/* СЛОВА-ПЛАШКИ НАД ПОЛЕМ ЗАПИСИ — как «Дневник Наблюдателя» в «Квантовом». Нажала слово — оно подсвечено и само
   попадает в поле одной фразой по группам: «Его реакция: улыбнулся, обнял.» Нажала ещё раз — слово снято. Пустая
   группа в фразу не попадает вместе со своим названием.

   Своё человек дописывает руками где угодно: при каждом нажатии меняется только кусок, который собрали плашки
   (ищется дословно), остальной текст не трогается. Кусок стёрли руками — следующее нажатие допишет новый в конец.
   Правка старой записи: слова, уже собранные раньше, сразу отмечены. Сохраняется обычный текст — новых данных нет. */

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * field — reaction | worked; control — textarea поля. hint — показать подсказку над словами (у первого поля формы).
 * Вернёт узел со словами (кладётся между подписью поля и самим полем) или null, если слов для поля нет.
 */
export function wordPicker(field, control, { hint = false } = {}) {
  const lang = getLang();
  const list = groups(side.get() === 'man' ? 'man' : 'woman', lang, field);
  if (!list.length) return null;

  const picked = new Set();
  const keyOf = (gi, wi) => `${gi}:${wi}`;

  // Правка записи: «Его реакция: улыбнулся, обнял.» в старом тексте — эти слова уже отмечены
  list.forEach((g, gi) => {
    const m = control.value.match(new RegExp(`(?:^|\\s)${esc(g.label)}: ([^.\\n]*)\\.`));
    if (!m) return;
    const said = m[1].split(', ');
    g.words.forEach((w, wi) => { if (said.includes(w)) picked.add(keyOf(gi, wi)); });
  });

  const compose = () => list.map((g, gi) => {
    const words = g.words.filter((_, wi) => picked.has(keyOf(gi, wi)));
    return words.length ? `${g.label}: ${words.join(', ')}.` : '';
  }).filter(Boolean).join(' ');

  // Собранное раньше совпало с текстом дословно — дальше меняется оно; нет (дописали внутрь) — новое пойдёт в конец
  let last = compose();
  if (last && !control.value.includes(last)) last = '';

  function sync() {
    const next = compose();
    let value = control.value;
    if (last && value.includes(last)) value = value.replace(last, () => next); // функцией: «$» в тексте — не подстановка
    else if (next) value = value.trim() ? `${value.replace(/\s+$/, '')}\n${next}` : next;
    control.value = value.replace(/\n{3,}/g, '\n\n').replace(/^\s+/, '');
    last = next;
    control.closest('.field')?.classList.remove('is-invalid');
    control.dispatchEvent(new Event('input', { bubbles: true }));
  }

  return h('div', { class: 'ew' },
    hint ? h('p', { class: 'ew__hint' }, HINT[lang] || HINT.ua) : null,
    ...list.map((g, gi) => h('div', { class: 'ew__group', role: 'group', 'aria-label': g.label },
      h('span', { class: 'ew__label' }, g.label),
      ...g.words.map((w, wi) => {
        const key = keyOf(gi, wi);
        const b = h('button', { type: 'button', class: 'ew__word', 'aria-pressed': String(picked.has(key)) }, w);
        b.addEventListener('click', () => {
          if (picked.has(key)) picked.delete(key);
          else picked.add(key);
          b.setAttribute('aria-pressed', String(picked.has(key)));
          sync();
        });
        return b;
      }))),
  );
}
