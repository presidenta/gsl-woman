import { h } from '../../core/dom.js';
import { t } from '../../core/i18n.js';
import { LEVELS } from '../../config.js';
import * as journal from '../../journal/journal.js';
import { segmented, field, choiceList } from '../../ui/controls.js';
import { openSheet, closeSheet } from '../../ui/sheet.js';
import { toast } from '../../ui/toast.js';
import { photoField } from '../../media/photo-field.js';
import * as media from '../../media/photos.js';
import { usedPhotoIds } from '../../media/used.js';
import { wordPicker } from '../../entry-words/picker.js';

/* ФОРМА ЗАПИСИ — нижний лист. Одна форма на все случаи:
   - задание дня: уровень + ДВА вопроса (владелец 06.12.2026: «пять разделов пугают, оставь максимум два, один — со
     звёздочкой»): «Реакция» — обязательный, красная звёздочка; «Что у меня вышло» — свободный, в нём всё остальное
     (что сделала, как было, что почувствовала). Кто он — в подсказке к реакции, отдельного поля нет. Над обоими —
     слова-плашки: нажала — слово само в поле (js/entry-words/, 318);
   - задание с полем feel (день 30, владелец 28.12.2026: «выполнила, нажимает кнопку и нажимает, что она чувствовала, —
     это зачёт»): вместо реакции мужчины обязательно одно — «Что я чувствовала», хватает одного слова-плашки;
   - свободный поток: то же плюс выбор, какое из упражнений недели делала;
   - седьмой день: «главное за неделю» и «что обсудить на созвоне», без уровня.
   Во всех — фото (до шести, камера или галерея: js/media/).
   Новая запись и правка старой — одна и та же форма (entry передан — правка). */

/** Слова-плашки между подписью и полем: нажала — слово в записи (js/entry-words/, владелец 08.12.2026). Подсказка — одна,
    над первым полем. У созвона слов нет. */
function attachWords(key, control, hint) {
  const words = wordPicker(key, control, { hint });
  if (words) control.before(words);
}

/**
 * @param {object} p
 * @param {number} p.day — день программы
 * @param {'task'|'flow'|'call'} p.kind
 * @param {Array<{title:string}>} [p.exercises] — упражнения недели для свободного потока
 * @param {object} [p.levels] — свои подписи уровней задания
 * @param {object} [p.entry] — запись для правки
 * @param {boolean} [p.feel] — зачёт по чувствам, без реакции мужчины (поле feel задания)
 */
export function openEntry({ day, kind, exercises = [], levels = null, entry = null, feel = false }) {
  // Уровень уже отмечен в карточке дня, а слов ещё нет: дописываем ту же запись, а не заводим вторую за день (27.12.2026)
  const bare = entry ? null : journal.bareMark(day, kind);
  const draft = {
    level: (entry || bare)?.level || 'full',
    exercise: entry ? entry.exercise : exercises.length ? 0 : null,
    photos: entry?.photos || [],
  };

  const parts = [];

  if (kind !== 'call') {
    const hints = {};
    for (const l of LEVELS) hints[l] = levels?.[l] || t(`levels.hint.${l}`);
    parts.push(h('div', { class: 'field' },
      h('span', { class: 'field__label' }, t('entry.level')),
      segmented({
        label: t('entry.level'),
        options: LEVELS.map((l) => ({ value: l, label: t(`levels.${l}`) })),
        value: draft.level,
        hints,
        onChange: (v) => { draft.level = v; },
      }),
    ));
  }

  if (kind === 'flow' && exercises.length) {
    parts.push(h('div', { class: 'field' },
      h('span', { class: 'field__label' }, t('entry.exercise')),
      choiceList({
        label: t('entry.exercise'),
        options: exercises.map((ex, i) => ({ value: i, label: ex.title })),
        value: draft.exercise,
        onChange: (v) => { draft.exercise = v; },
      }),
    ));
  }

  const isCall = kind === 'call';
  const questions = isCall
    ? [['worked', 'callWorked', 'callWorkedPh'], ['happened', 'callHappened', 'callHappenedPh']]
    : feel
      // Реакция, записанная раньше, не прячется — её можно поправить
      ? [['worked', 'feel', 'feelPh'], ...(entry?.reaction ? [['reaction', 'reaction', 'reactionPh']] : [])]
      : [['reaction', 'reaction', 'reactionPh'], ['worked', 'worked', 'workedPh']];
  const must = isCall ? null : feel ? 'worked' : 'reaction'; // без этого поля запись не сохраняется

  /* Старые записи были из пяти полей: «что произошло» и «как именно» переезжают в «Что у меня вышло» (одним текстом),
     старые поля при сохранении очищаются. «С кем» (man) в форме больше нет — у старых записей остаётся как было. */
  const oldText = (key) => {
    if (!entry || isCall || key !== 'worked') return entry?.[key] || '';
    return ['worked', 'happened', 'how'].map((k) => (entry[k] || '').trim()).filter(Boolean).join('\n\n');
  };

  const controls = {};
  const nodes = {};
  for (const [key, label, ph] of questions) {
    const f = field({
      label: key === must ? [t(`entry.${label}`), h('span', { class: 'field__req', 'aria-hidden': 'true' }, ' *')] : t(`entry.${label}`),
      required: key === must || undefined,
      placeholder: t(`entry.${ph}`),
      multiline: true,
      rows: 3,
      maxlength: 2000,
      value: oldText(key),
    });
    controls[key] = f.control;
    nodes[key] = f.node;
    if (key === must) f.node.classList.add('field--key');
    if (!isCall) attachWords(key, f.control, key === must);
    parts.push(f.node);
  }

  parts.push(photoField({ ids: draft.photos, onChange: (ids) => { draft.photos = ids; } }));

  // Снимки, которые больше никому не нужны (убрали, не сохранили, удалили запись), — стереть
  const tidy = () => media.prune(usedPhotoIds()).catch(() => {});

  const save = h('button', { type: 'button', class: 'btn btn--gold btn--block' }, t('common.save'));
  save.addEventListener('click', () => {
    // Реакция мужчины — главное в записи задания и практики (в день 30 — что чувствовала): без неё не сохраняем, мягко
    // подсказываем
    if (must && !controls[must].value.trim()) {
      nodes[must].classList.add('is-invalid');
      controls[must].focus();
      toast({ title: t(feel ? 'entry.feelNeeded' : 'entry.reactionNeeded') });
      return;
    }
    const fields = {};
    for (const key of Object.keys(controls)) fields[key] = controls[key].value;
    if (!isCall) { fields.happened = ''; fields.how = ''; } // уехали в «Что у меня вышло» (см. oldText)
    const level = isCall ? 'full' : draft.level;
    if (entry || bare) journal.update((entry || bare).id, { ...fields, level, exercise: draft.exercise, photos: draft.photos });
    else journal.add({ day, kind, exercise: kind === 'flow' ? draft.exercise : null, level, photos: draft.photos, ...fields });
    closeSheet();
    tidy();
    toast({ title: t('entry.saved') });
  });

  const actions = h('div', { class: 'stack', style: { marginTop: 'var(--sp-5)' } }, save);
  if (entry) {
    const del = h('button', { type: 'button', class: 'btn btn--danger btn--block' }, t('common.delete'));
    del.addEventListener('click', () => {
      if (!confirm(t('entry.deleteConfirm'))) return;
      journal.remove(entry.id);
      closeSheet();
      tidy();
      toast({ title: t('entry.deleted') });
    });
    actions.append(del);
  }

  const content = h('div', {},
    h('p', { class: 'caps', style: { marginBottom: 'var(--sp-4)' } }, t('entry.forDay', { day })),
    ...parts,
    actions,
    h('p', { class: 'field__hint', style: { marginTop: 'var(--sp-4)', textAlign: 'center' } }, t('entry.private')),
  );

  openSheet({ title: entry ? t('entry.titleEdit') : t('entry.titleNew'), content });
}
