import { h } from '../core/dom.js';
import { foldCard } from '../ui/fold.js';
import { icons } from '../ui/icons.js';
import { listenTitle } from '../task-more/blocks.js';
import { isSeen, markSeen } from './inspire.js';
import { ins } from './texts.js';

/** Карточка «Вдохновение дня» на «Сегодня»: красная, пока не прочитана; открыли — прочитано, остаётся спокойной. */
export function inspireCard(ctx, plan) {
  const item = plan?.inspire;
  if (!item) return null;
  const fresh = !isSeen(plan.day);
  return foldCard({
    id: 'inspire',
    cls: `inspire${fresh ? ' is-fresh' : ''}`,
    icon: icons.sparkle,
    title: ins('title'),
    lead: fresh ? ins('fresh') : '',
    status: fresh ? h('span', { class: 'inspire__dot', 'aria-hidden': 'true' }) : null,
    body: [h('div', { 'data-listen': '', class: 'inspire__text' },
      listenTitle(ins('title')),
      ...item.text.map((p) => h('p', { class: 'card__text' }, p)))],
    onToggle: (open) => { if (open) markSeen(plan.day); },
  }).node;
}
