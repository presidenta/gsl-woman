/* «РАЗГОВОР ВЫХОДНОГО» — четыре вопроса на трёх языках (владелец 29.11.2026). Вопросы Чепмена — с подписью автора.
   «Дело» у женщины и у мужчины своё: ей — его дело и чем помочь, ему — её жизнь и её дела; главное — искренне. */

export const TEXTS = {
  ru: {
    title: 'Четыре вопроса выходного',
    single: { // «в поиске» (владелец 01.01.2027)
      woman: 'Пока ты без пары, задай эти вопросы близкому человеку или ответь на них письменно. Так ты заранее поймёшь, о чём важно говорить с любимым.',
      man: 'Пока ты без пары, задай эти вопросы близкому человеку или ответь на них письменно. Так ты заранее поймёшь, о чём важно говорить с любимой.',
    },
    lead: 'Каждые выходные — четыре вопроса: три главных и вопрос о деле. Легко, по очереди: один говорит, другой слушает до конца и благодарит.',
    how: 'Как мы',
    howAlt: [
      { text: 'По шкале от 0 до 10 — насколько полон сегодня твой сосуд любви?', note: 'Вопрос Гари Чепмена («Пять языков любви»). Это градусник, а не оценка: отвечай честно и без упрёка.' },
      { text: 'Что было хорошо у нас на этой неделе — и за что мы благодарим друг друга?', note: 'Каждый называет одно-два конкретных момента: поступок, слово, взгляд.' },
    ],
    theme: 'Тема недели',
    step: 'Мой шаг',
    stepQ: { text: 'Что я могу сделать на этой неделе, что для тебя важнее всего?', note: 'По Гари Чепмену. Каждый называет одно конкретное дело — и делает его до следующих выходных.' },
    or: 'Или так',
    // Вопрос из книги — дословно, у неё и у него (владелец 11.12.2026: вторая формулировка по Валяевой)
    deedOr: { text: '«Как ты живёшь? Чем ты дышишь? Что для тебя важно? Чего не хватает?»', author: 'Ольга Валяева, «Предназначение быть мамой»' },
    deed: {
      woman: {
        label: 'Его дело',
        text: 'Как идёт твоё дело? Что получилось на этой неделе, что было трудно? Чем я могу помочь — или просто побыть рядом?',
        note: 'Только искренне. Мужчина сразу чувствует, когда интерес — игра или «задание из приложения». Спроси о том, что тебе правда интересно в его деле. Слушай до конца, не советуй, если не просит. Можно просто сказать: «Я горжусь тем, что ты делаешь».',
      },
      man: {
        label: 'Её жизнь и её дела',
        text: 'Как прошла твоя неделя? Что было важного — в твоих делах, на работе, с подругами, с детьми? Чем я могу помочь?',
        note: 'Искренне и с вниманием: отложи телефон, смотри на неё, расспрашивай о подробностях. Ей важно, что тебе интересна её жизнь. Решения не навязывай, если не просит, — будь рядом.',
      },
    },
  },
  ua: {
    title: 'Чотири запитання вихідного',
    single: { // «в поиске» (владелец 01.01.2027)
      woman: 'Поки ти без пари, постав ці запитання близькій людині або дай на них відповідь письмово. Так ти заздалегідь зрозумієш, про що важливо говорити з коханим.',
      man: 'Поки ти без пари, постав ці запитання близькій людині або дай на них відповідь письмово. Так ти заздалегідь зрозумієш, про що важливо говорити з коханою.',
    },
    lead: 'Щовихідних — чотири запитання: три головні та запитання про справу. Легко, по черзі: один говорить, інший слухає до кінця й дякує.',
    how: 'Як ми',
    howAlt: [
      { text: 'За шкалою від 0 до 10 — наскільки сьогодні повна твоя посудина любові?', note: 'Запитання Гері Чепмена («П’ять мов любові»). Це градусник, а не оцінка: відповідай чесно й без докору.' },
      { text: 'Що було добре в нас цього тижня — і за що ми дякуємо одне одному?', note: 'Кожен називає одну-дві конкретні миті: вчинок, слово, погляд.' },
    ],
    theme: 'Тема тижня',
    step: 'Мій крок',
    stepQ: { text: 'Що я можу зробити цього тижня, що для тебе найважливіше?', note: 'За Гері Чепменом. Кожен називає одну конкретну справу — і робить її до наступних вихідних.' },
    or: 'Або так',
    // Вопрос из книги — дословно, у неё и у него (владелец 11.12.2026: вторая формулировка по Валяевой)
    deedOr: { text: '«Як ти живеш? Чим ти дихаєш? Що для тебе важливо? Чого бракує?»', author: 'Ольга Валяєва, «Призначення бути мамою»' },
    deed: {
      woman: {
        label: 'Його справа',
        text: 'Як іде твоя справа? Що вдалося цього тижня, що було важко? Чим я можу допомогти — або просто побути поруч?',
        note: 'Тільки щиро. Чоловік одразу відчуває, коли інтерес — гра чи «завдання із застосунку». Запитай про те, що тобі справді цікаво в його справі. Слухай до кінця, не радь, якщо не просить. Можна просто сказати: «Я пишаюся тим, що ти робиш».',
      },
      man: {
        label: 'Її життя та її справи',
        text: 'Як минув твій тиждень? Що було важливого — у твоїх справах, на роботі, з подругами, з дітьми? Чим я можу допомогти?',
        note: 'Щиро й уважно: відклади телефон, дивися на неї, розпитуй про подробиці. Їй важливо, що тобі цікаве її життя. Рішень не нав’язуй, якщо не просить, — будь поруч.',
      },
    },
  },
  en: {
    title: 'Four weekend questions',
    single: { // «в поиске» (владелец 01.01.2027)
      woman: 'While you’re single, ask someone close these questions or answer them in writing. That way you’ll know in advance what matters to talk about with the man you love.',
      man: 'While you’re single, ask someone close these questions or answer them in writing. That way you’ll know in advance what matters to talk about with the woman you love.',
    },
    lead: 'Every weekend — four questions: three main ones and one about each other’s work. Keep it light and take turns: one talks, the other listens to the end and says thank you.',
    how: 'How are we',
    howAlt: [
      { text: 'On a scale of 0 to 10, how full is your love tank today?', note: 'Gary Chapman’s question (“The 5 Love Languages”). It’s a thermometer, not a grade: answer honestly, without blame.' },
      { text: 'What was good between us this week — and what do we thank each other for?', note: 'Each of you names one or two specific moments: a deed, a word, a look.' },
    ],
    theme: 'Theme of the week',
    step: 'My step',
    stepQ: { text: 'What could I do this week that would matter most to you?', note: 'After Gary Chapman. Each of you names one specific thing — and does it before next weekend.' },
    or: 'Or like this',
    // Вопрос из книги — дословно, у неё и у него (владелец 11.12.2026: вторая формулировка по Валяевой)
    deedOr: { text: '“How are you living? What fills your breath? What matters to you? What are you missing?”', author: 'Olga Valyaeva, “The Purpose of Being a Mother”' },
    deed: {
      woman: {
        label: 'His work',
        text: 'How is your work going? What went well this week, what was hard? How can I help — or simply be there?',
        note: 'Only if you mean it. A man instantly feels when interest is a game or “an app task”. Ask about what genuinely interests you in his work. Listen to the end, and don’t give advice unless he asks. You can simply say: “I’m proud of what you do.”',
      },
      man: {
        label: 'Her life and her work',
        text: 'How was your week? What mattered — in your work, your projects, with friends, with the kids? How can I help?',
        note: 'Sincerely and attentively: put the phone away, look at her, ask about the details. It matters to her that her life interests you. Don’t push solutions unless she asks — just be there.',
      },
    },
  },
};
