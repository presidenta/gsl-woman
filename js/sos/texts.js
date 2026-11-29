/* Надписи раздела «Скорая помощь для пары» на трёх языках. Само содержание — content-ru.js и content-ua.js (украинский,
   29.11.2026); на английском — пока русский с пометкой (долг в docs/PLAN.md). Партнёр — по части приложения. */

const T = {
  ru: {
    title: 'Скорая помощь для пары',
    plate: ['Скорая помощь', 'для пары'],
    lead: { woman: '«Я сейчас не в себе» · «Нужно выговориться — как не поссориться» · «Как остаться в мире» · «Всё раздражает» · «Он ничего не хочет делать» · «Паническая атака»', man: '«Я сейчас не в себе» · «Нужно выговориться — как не поссориться» · «Как остаться в мире» · «Всё раздражает» · «Она ничего не хочет делать» · «Паническая атака»' },
    intro: 'Открой раздел, который сейчас про тебя. Если накрыло сильно — первым делом позвони живому человеку: разделы, отмеченные красным, — про это.',
    langNote: '',
  },
  ua: {
    title: 'Швидка допомога для пари',
    plate: ['Швидка допомога', 'для пари'],
    lead: { woman: '«Я зараз сама не своя» · «Треба виговоритися — як не посваритися» · «Як залишитися в мирі» · «Усе дратує» · «Він нічого не хоче робити» · «Панічна атака»', man: '«Я зараз сам не свій» · «Треба виговоритися — як не посваритися» · «Як залишитися в мирі» · «Усе дратує» · «Вона нічого не хоче робити» · «Панічна атака»' },
    intro: 'Відкрий розділ, який зараз про тебе. Якщо накрило сильно — насамперед зателефонуй живій людині: розділи, позначені червоним, — про це.',
    langNote: '',
  },
  en: {
    title: 'First aid for couples',
    plate: ['First aid', 'for couples'],
    lead: { woman: '“I’m not myself right now” · “I need to talk it out without a fight” · “How to keep the peace” · “Everything annoys me” · “He won’t do anything” · “Panic attack”', man: '“I’m not myself right now” · “I need to talk it out without a fight” · “How to keep the peace” · “Everything annoys me” · “She won’t do anything” · “Panic attack”' },
    intro: 'Open the part that fits you right now. If it hits hard, first call a living person — the parts marked in red are about that.',
    langNote: 'English version in development — for now this section is in Russian.',
  },
};

export const sosText = (lang) => T[lang] || T.ru;
