import { h, svg } from '../core/dom.js';
import { icons } from '../ui/icons.js';
import { at } from './texts.js';

/* КНОПКА «СОХРАНИТЬ» у данных рождения (владелец 27.12.2026: «нажимаешь — непонятно, что сохранено; чтобы на кнопке было
   написано „Збережено“»). Одна на все места: «Про меня» в настройках, «Моя анкета», страница гостя.

   Нажали — на кнопке «✓ Сохранено», сама она тёмная с зелёной кромкой. Поменяли что-то в полях — снова «Сохранить».
   «Сохранено» пишется, только когда это правда: дата введена не до конца или поля пустые — под кнопкой подсказка, что
   сделать. Сервер не ответил — ответы сохранены на телефоне, под кнопкой об этом строка.

   saveButton({ save, body, isEmpty }):
     save()    — отправить; вернёт false, если до сервера не дошло;
     body()    — блок с полями (в нём ищется недописанная дата);
     isEmpty() — в блоке ничего не введено.
   Вернёт { nodes, reset, typing }: reset() форма зовёт, когда ответ сменился, typing() — на любую набранную букву
   (дата, вписанная наполовину, ответом ещё не стала, а «Сохранено» уже неправда). */
export function saveButton({ save, body, isEmpty }) {
  const btn = h('button', { type: 'button', class: 'btn btn--gold btn--block anketa-save' }, at('saveBtn'));
  const note = h('p', { class: 'anketa-save__note', role: 'status', hidden: true });
  let turn = 0; // правка или новое нажатие отменяет ответ сервера на прошлое нажатие
  let edited = false; // стёрли то, что было, — это тоже изменение, его сохраняем

  const say = (text) => { note.textContent = text; note.hidden = !text; };
  const paint = (saved) => {
    btn.classList.toggle('is-saved', saved);
    btn.replaceChildren(...(saved ? [svg(icons.check), at('saved')] : [at('saveBtn')]));
  };

  btn.addEventListener('click', async () => {
    const mine = ++turn;
    const date = body().querySelector('.date-field');
    const typed = date?.querySelector('.date-field__input');
    if (typed?.value && !date.value) {
      typed.classList.add('is-bad');
      typed.focus();
      paint(false);
      say(at('saveBadDate'));
      return;
    }
    if (isEmpty() && !edited) {
      typed?.focus();
      say(at('saveEmpty'));
      return;
    }
    paint(true); // на телефоне ответы уже записаны — по вводу
    say('');
    const reached = await save();
    if (mine === turn && reached === false) say(at('savedLocal'));
  });

  const typing = () => { turn += 1; paint(false); say(''); };
  return { nodes: [btn, note], typing, reset() { edited = true; typing(); } };
}
