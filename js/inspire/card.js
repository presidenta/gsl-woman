import { h } from '../core/dom.js';
import { foldCard } from '../ui/fold.js';
import { icons } from '../ui/icons.js';
import { listenTitle } from '../task-more/blocks.js';
import { isSeen, markSeen } from './inspire.js';
import { ins } from './texts.js';

/** «Вдохновение дня» на «Сегодня» — низкая кнопка в одну строку (владелец 01.01.2027: «сделать меньше саму кнопку»):
 *  красная рамка и точка, пока не прочитано; открыли — прочитано, остаётся спокойной. */
export function inspireCard(ctx, plan) {
  const item = plan?.inspire;
  if (!item) return null;
  const fresh = !isSeen(plan.day);
  return foldCard({
    id: 'inspire',
    cls: `fold--slim inspire${fresh ? ' is-fresh' : ''}`,
    icon: icons.sparkle,
    title: ins('title'),
    status: fresh ? h('span', { class: 'inspire__dot', title: ins('fresh'), 'aria-hidden': 'true' }) : null,
    body: [h('div', { 'data-listen': '', class: 'inspire__text' },
      listenTitle(ins('title')),
      ...item.text.map((p) => h('p', { class: 'card__text' }, p)))],
    onToggle: (open) => { if (open) markSeen(plan.day); },
  }).node;
}
