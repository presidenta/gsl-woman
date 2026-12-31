/* Тексты Квадрата Пифагора на языке приложения. Расшифровка приходит с сервера (js/library/): личная — 'pythagoras/texts',
   что делать каждому и как быть паре — 'pythagoras/texts/advice', пара — 'pythagoras/pair'. Здесь — подписи сравнения пары
   и пороги. */
import { chartText } from '../../library/charts.js';
import { chartLang } from '../lang.js';
import { level } from './calc.js';

const PAIR_UI = {
  ru: {
    act: 'Что делать:',
    pairLead: 'Пару не складывают в одну кучу (так «111111» и «1» выглядели бы как гармония). Два квадрата — рядом, и по каждой цифре видно: кто кого дополняет, где перекос, где вы похожи и чего нет у обоих.',
    compare: 'Сравнение по цифрам',
    pairLines: 'Линии',
    pairAdvice: 'Как быть паре:',
    resource: 'Общий ресурс пары',
    resourceNote: 'Сумма цифр двоих — только общий потенциал, «погода» пары. Это дополнительный слой, а не замена двух квадратов.',
    status: { void: 'нет у обоих', comp: 'один дополняет другого', tilt: 'перекос', both: 'много у обоих', even: 'примерно поровну' },
  },
  ua: {
    act: 'Що робити:',
    pairLead: 'Пару не складають в одну купу (так «111111» і «1» виглядали б як гармонія). Два квадрати — поруч, і за кожною цифрою видно: хто кого доповнює, де перекіс, де ви схожі й чого немає в обох.',
    compare: 'Порівняння за цифрами',
    pairLines: 'Лінії',
    pairAdvice: 'Як бути парі:',
    resource: 'Спільний ресурс пари',
    resourceNote: 'Сума цифр двох — лише спільний потенціал, «погода» пари. Це додатковий шар, а не заміна двох квадратів.',
    status: { void: 'немає в обох', comp: 'один доповнює іншого', tilt: 'перекіс', both: 'багато в обох', even: 'приблизно порівну' },
  },
  en: {
    act: 'What to do:',
    pairLead: 'A couple isn’t poured into one pile (then “111111” and “1” would look like harmony). The two squares stand side by side, and for every digit you see who complements whom, where it’s lopsided, where you’re alike and what both lack.',
    compare: 'Digit by digit',
    pairLines: 'Lines',
    pairAdvice: 'As a couple:',
    resource: 'The couple’s shared resource',
    resourceNote: 'The two people’s digits added up — only the shared potential, the couple’s “weather”. An extra layer, not a replacement for the two squares.',
    status: { void: 'both lack it', comp: 'one complements the other', tilt: 'lopsided', both: 'both have plenty', even: 'about equal' },
  },
};
/** Тексты текущего языка. */
export function TX() {
  const base = chartText('pythagoras/texts');
  return { ...base, advice: chartText('pythagoras/texts/advice'), ui: { ...base.ui, ...PAIR_UI[chartLang()] } };
}
/** Тексты пары. */
export const PP = () => chartText('pythagoras/pair');

/** Номер уровня линии (0…3) по сумме: 0–2, 3–4, 5–6, 7+. */
export const lineBand = (total) => (total >= 7 ? 3 : total >= 5 ? 2 : total >= 3 ? 1 : 0);
/** Текст по числу цифр: наибольший ключ, не больше n (у 4 → «4 и больше»). */
export function countText(T, digit, n) {
  const by = T.db[digit].byCount;
  const k = Math.max(...Object.keys(by).map(Number).filter((x) => x <= n));
  return by[k];
}

/** Линия у двоих: high — сильна у обоих (5+), low — слабая у обоих (0–2), split — у одного 5+, у другого 0–2, even — прочее. */
export function lineStatus(a, b) {
  const hi = (n) => n >= 5;
  const lo = (n) => n <= 2;
  if (hi(a) && hi(b)) return 'high';
  if (lo(a) && lo(b)) return 'low';
  if ((hi(a) && lo(b)) || (lo(a) && hi(b))) return 'split';
  return 'even';
}

/** Ресурс пары по цифре — по среднему на одного, теми же порогами, что у одного человека (calc.js → level). */
export const resourceDigit = (d, sum) => level(d, Math.round(sum / 2));

/** Ресурс пары по линии — по среднему на одного: 0–2 мало, 3–4 хватает, 5+ с запасом. */
export function resourceLine(sum) {
  const avg = sum / 2;
  return avg <= 2 ? 'low' : avg < 5 ? 'mid' : 'high';
}
