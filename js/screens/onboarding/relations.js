import { h, svg, add } from '../../core/dom.js';
import { t } from '../../core/i18n.js';
import * as settings from '../../settings/settings.js';
import * as side from '../../side/side.js';
import { langData } from '../../program/source.js';
import { PROFILES } from '../../profile/profile.js';
import { choiceList } from '../../ui/controls.js';
import { icons } from '../../ui/icons.js';
import { flushToasts } from '../../ui/toast.js';

/* «МОИ ОТНОШЕНИЯ» — ВЫБОР ОБЯЗАТЕЛЕН (владелец 28.12.2026: «вначале всем ставится молча „Замужем“… раздел должен быть
   пустой, а женщина должна обязательно отметить»). Только женская часть. Два места: поле первого входа (onboarding.js) и
   отдельный экран — один раз тем, кому «Замужем» встало само (main.js). Ничего не отмечено заранее; без выбора кнопка
   дальше не ведёт, а показывает подсказку. Потом меняется в настройках. */

/** Спрашивать ли: женская часть и сама ещё не выбирала. */
export const needed = (s = settings.get()) => side.get() !== 'man' && !s.profileSet;

/** Поле выбора: { node, value(), check() }. check() — выбрано ли; нет — подсказка и прокрутка к полю. */
export function relationsField({ value = null, onChange = null, title = true } = {}) {
  let picked = value;
  const info = langData(settings.get().lang)?.profiles || {};
  const error = h('p', { class: 'login__error', role: 'alert', hidden: true }, t('onboarding.relNeed'));
  const list = choiceList({
    label: t('onboarding.relLabel'),
    value: picked,
    options: PROFILES.map((k) => ({ value: k, label: info[k]?.name || t(`profile.${k}`) })),
    onChange: (next) => { picked = next; error.hidden = true; onChange?.(next); },
  });
  const node = h('div', { class: 'field relations' }, title ? h('span', { class: 'field__label' }, t('onboarding.relLabel')) : null, list, error);
  return {
    node,
    value: () => picked,
    check() {
      if (picked) return true;
      error.hidden = false;
      node.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
      return false;
    },
  };
}

/** Экран «Какие у тебя сейчас отношения?» — один раз. */
let draft = null; // экран может перерисоваться — отмеченное остаётся
export function renderAsk(view, { onDone }) {
  const field = relationsField({ value: draft, title: false, onChange: (v) => { draft = v; } });
  const save = h('button', { type: 'button', class: 'btn btn--gold btn--block onboarding__begin' }, t('onboarding.relSave'), svg(icons.chevronRight));
  save.addEventListener('click', () => {
    if (!field.check()) return;
    draft = null;
    settings.update({ profile: field.value() });
    onDone();
    flushToasts();
  });
  add(view, h('div', { class: 'onboarding', dataset: { quiet: '' } },
    h('div', { class: 'onboarding__mark' }, svg(icons.sparkle)),
    h('h1', { class: 'onboarding__tagline' }, t('onboarding.relAsk')),
    h('p', { class: 'onboarding__lead' }, t('onboarding.relAskLead')),
    h('section', { class: 'card onboarding__form' }, field.node),
    save));
}
