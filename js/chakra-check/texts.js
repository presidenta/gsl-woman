import { getLang } from '../core/i18n.js';

/* Общие надписи анкеты «Чек-лист: 7 чакр в паре»; вопросы, ответы и фразы итога — с сервера (gsl/chakra-test). */
export const CT = {
  ru: {
    few: 'Пока мало ответов: {n} из {m}',
    alarm: 'Здесь есть тревожный знак. Если рядом бывает страшно, открой памятку',
    memo: '«Когда задание не подходит»',
    parLead: 'Дальше, если хочешь: те же вопросы о семье твоего детства. Тогда в итоге появится, что повторяется.',
    parOpen: 'Добавить «У родителей»',
    solo: 'Папы или мамы рядом не было',
    soloHint: 'У вопросов о родителях появится ответ «Рядом не было»',
    total: 'Итог', of: '{n} из {m}', empty: 'Отвечай на вопросы — и здесь появится итог: как сейчас, как было у родителей и что повторяется.',
    fix: 'Как выправить — «Практики балансировки чакр у мужчины и женщины» и «Какие „проработки“…» в книге «Секс, деньги и чакры».',
    open: 'Открыть книгу «Секс, деньги и чакры» в «Тайном архиве»', note: 'Решаешь ты — это только подсказка.',
  },
  ua: {
    few: 'Поки мало відповідей: {n} з {m}',
    alarm: 'Тут є тривожний знак. Якщо поруч буває страшно, відкрий пам’ятку',
    memo: '«Коли завдання не підходить»',
    parLead: 'Далі, якщо хочеш: ті самі запитання про родину твого дитинства. Тоді в підсумку з’явиться, що повторюється.',
    parOpen: 'Додати «У батьків»',
    solo: 'Тата чи мами поруч не було',
    soloHint: 'У запитань про батьків з’явиться відповідь «Поруч не було»',
    total: 'Підсумок', of: '{n} з {m}', empty: 'Відповідай на запитання — і тут з’явиться підсумок: як зараз, як було в батьків і що повторюється.',
    fix: 'Як виправити — «Практики балансування чакр у чоловіка й жінки» і «Які „опрацювання“…» у книзі «Секс, гроші й чакри».',
    open: 'Відкрити книгу «Секс, гроші й чакри» в «Таємному архіві»', note: 'Вирішуєш ти — це лише підказка.',
  },
  en: {
    few: 'Too few answers so far: {n} of {m}',
    alarm: 'There is a warning sign here. If you sometimes feel afraid, open the memo',
    memo: '“When a task is not right for you”',
    parLead: 'Next, if you like: the same questions about the family you grew up in. Then the result will show what repeats.',
    parOpen: 'Add “At your parents’”',
    solo: 'Dad or mum was not around',
    soloHint: 'Questions about your parents will get the answer “Was not around”',
    total: 'Result', of: '{n} of {m}', empty: 'Answer the questions — and the result appears here: how it is now, how it was with your parents and what repeats.',
    fix: 'How to set it right — “Practices for balancing the chakras” and “What inner work…” in the book “Sex, money and chakras”.',
    open: 'Open the book “Sex, money and chakras” in the “Secret archive”', note: 'You decide — this is only a hint.',
  },
};

/** Надпись на языке приложения. */
export function ct(key) {
  const pack = CT[getLang()] || CT.ru;
  return pack[key] ?? key;
}
