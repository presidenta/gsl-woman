/* ИСТОРИИ УЧАСТНИЦ — только настоящие, с источником (владелец 11.12.2026: «статьи участниц, которые носили юбки, как
   менялась жизнь — брать из источников»; выдуманных не писать). Восемь — по две на неделю месяца (month.js → storyIndex).
   Из книг Ольги Валяевой — дословно (письма читательниц подписаны в книге). Из блогов — пересказ своими словами и
   короткая цитата: чужой текст целиком не копируем, ссылка ведёт к оригиналу. ua и en — перевод как есть. */

const BOOK_MUSE = { ru: 'Письмо читательницы в книге Ольги Валяевой «Искусство быть женой и музой»', ua: 'Лист читачки в книжці Ольги Валяєвої «Мистецтво бути дружиною і музою»', en: 'A reader’s letter in Olga Valyaeva’s book “The Art of Being a Wife and a Muse”' };

export const STORIES = {
  ru: [
    {
      who: 'Ольга Валяева',
      source: 'Книга «Предназначение быть женщиной», глава «Юбки — мой опыт: год чудес и новых впечатлений»',
      link: 'https://valyaeva.ru/god-bez-bryuk-god-chudes-i-novyx-vpechatlenij/',
      text: '«Больше года назад я выбросила последние брюки… В общем, вместо джинсов я купила два платья. Потом — еще два. И еще.\nНадевая юбку и туфли, я сразу замечаю, как меняются моя осанка и походка. Казалось бы, не такая большая перемена снаружи — и такой огромный сдвиг внутри.\nМы стали гораздо меньше ссориться. И ссоры проходят легче, быстрее. Мне проще во время ссоры плакать, а не орать, как раньше.\nМне стали уступать место в транспорте. Не потому, что я беременна или с ребенком. А потому что выгляжу как женщина».',
    },
    {
      who: 'Ирина Евсеева, Салехард',
      source: BOOK_MUSE.ru,
      text: '«Заботы вытеснили из гардероба платья и юбки. В шкафу прописались трико, брюки, леггинсы, шорты и мужские футболки… Брюкам — категоричное “да”! Муж много раз говорил мне надеть платье или юбочку. Всякий раз увертывалась от таких просьб и все равно надевала штаны… Шли годы. Мы все больше отдалялись друг от друга… Сдалась. Муж стал покупать платья, я — их носить… 37 лет замужем — а я только сейчас открываю себя новую!»',
    },
    {
      who: 'Инна Казначеева, Краснодар',
      source: BOOK_MUSE.ru,
      text: '«Стала заботиться о себе. Представляете, теперь в моем домашнем гардеробе больше платьев, чем в том, что на выход! Последнее время особенно вдохновляют платья и юбки в пол. В них такое особенное ощущение — легкости, воздушности и полной защищенности».',
    },
    {
      who: 'Настя, Санкт-Петербург',
      source: 'Блог «all these moments will be lost in time», запись «Мой год без брюк», 25.02.2015 — рассказ своими словами',
      link: 'https://piskovatskova.wordpress.com/2015/02/25/%D0%BC%D0%BE%D0%B9-%D0%B3%D0%BE%D0%B4-%D0%B1%D0%B5%D0%B7-%D0%B1%D1%80%D1%8E%D0%BA/',
      text: '«Вот уже прошел год с того момента, когда я последний раз надевала джинсы».\nНастя перестала носить джинсы в самую холодную неделю петербургской зимы и вместо шапок стала носить платки. Раньше она одевалась в чёрное и пряталась от себя — теперь тянется к светлым и пастельным цветам. В юбке она учится, работает, ездит поездами и летает. Что изменилось за год: юбка заставляет замедлиться — меньше раздражения и суеты; больше внимания к здоровью и внешности; мужчины уступают место и помогают с тяжестями; меньше соревнования и сравнения с другими, больше рукоделия и уюта дома. Сама она считает юбку скорее следствием своих перемен, чем их причиной.',
    },
    {
      who: 'Беата, Санкт-Петербург',
      source: BOOK_MUSE.ru,
      text: '«Я стала чаще носить юбки, а затем и вовсе отказалась от брюк, даже дома, меньше стала спешить, активничать, больше наслаждаться прогулками, при движении нести себя, как драгоценность. И дома — не только в платьях ходить, но и причесываться, выглядеть для мужа красиво… После чего стала больше радоваться, и муж, как следствие, начал уделять мне больше времени, баловать, часто дарить цветы, приглашать на свидания».',
    },
    {
      who: 'Уля («Ваша У.»), Санкт-Петербург',
      source: 'Блог «Кружево жизни», запись «7 месяцев в платьях», 14.08.2015 — рассказ своими словами',
      link: 'https://ulianasergeeva.livejournal.com/13429.html',
      text: '«А потом привыкла, а сейчас совсем не хочу носить брюки, шорты, и прочую одежду».\nС 13 января 2015 года Уля совсем перестала носить брюки, джинсы и шорты, а дома ходила в платьях и юбках уже около трёх лет. Первые два месяца было тяжело, потом — намного легче. Петербургской зимой в джинсах ей было холодно, а тёплая юбка миди оказалась теплее. По её словам, изменилась атмосфера в семье: стало проще не спорить с мужем.',
    },
    {
      who: 'Алена, Омск',
      source: BOOK_MUSE.ru,
      text: '«Что изменилось во мне? Я становлюсь более женственной, ношу юбки и сарафаны, которые шью себе сама. Изучаю вкусы моей семьи и с удовольствием готовлю для них еду, которую они любят… становлюсь более мягкой и терпеливой, меньше изматываю себя. Я учусь доверять мужу…»',
    },
    {
      who: 'Участница марафона Ольги Валяевой (ya_rkaya)',
      source: 'Живой журнал, «марафон. Отчёт 4», 15.08.2013 — рассказ своими словами',
      link: 'https://ya-rkaya.livejournal.com/34512.html',
      text: '«ИТАК СЕГОДНЯ ПЛАТЬЕ! Тёмно-синее шёлковое, со светло коричневым горошком…»\nОбычно она одевалась «по-пацански», с элементами спорта. На четвёртый день марафона надела платье и пошла с ребёнком в поликлинику — чувствовала себя лёгкой, и трое мужчин по дороге заговаривали с её малышом и улыбались ей. Вечером дома снова оказалась в майке и штанах — и решила завтра найти платье или сарафан.',
    },
  ],
  ua: [
    {
      who: 'Ольга Валяєва',
      source: 'Книжка «Призначення бути жінкою», розділ «Спідниці — мій досвід: рік чудес і нових вражень»',
      link: 'https://valyaeva.ru/god-bez-bryuk-god-chudes-i-novyx-vpechatlenij/',
      text: '«Понад рік тому я викинула останні штани… Загалом, замість джинсів я купила дві сукні. Потім — ще дві. І ще.\nВдягаючи спідницю й туфлі, я одразу помічаю, як змінюються моя постава й хода. Здавалося б, не така велика зміна зовні — і такий величезний зсув усередині.\nМи стали набагато менше сваритися. І сварки минають легше, швидше. Мені простіше під час сварки плакати, а не кричати, як раніше.\nМені стали поступатися місцем у транспорті. Не тому, що я вагітна чи з дитиною. А тому що виглядаю як жінка».',
    },
    {
      who: 'Ірина Євсеєва, Салехард',
      source: BOOK_MUSE.ua,
      text: '«Турботи витіснили з гардероба сукні й спідниці. У шафі оселилися трико, штани, легінси, шорти й чоловічі футболки… Штанам — категоричне “так”! Чоловік багато разів казав мені вдягнути сукню чи спідничку. Щоразу я ухилялася від таких прохань і все одно вдягала штани… Минали роки. Ми дедалі більше віддалялися одне від одного… Здалася. Чоловік став купувати сукні, я — їх носити… 37 років у шлюбі — а я тільки зараз відкриваю себе нову!»',
    },
    {
      who: 'Інна Казначеєва, Краснодар',
      source: BOOK_MUSE.ua,
      text: '«Почала дбати про себе. Уявляєте, тепер у моєму домашньому гардеробі більше суконь, ніж у тому, що на вихід! Останнім часом особливо надихають сукні й спідниці в підлогу. У них таке особливе відчуття — легкості, повітряності й повної захищеності».',
    },
    {
      who: 'Настя, Санкт-Петербург',
      source: 'Блог «all these moments will be lost in time», запис «Мій рік без штанів», 25.02.2015 — розповідь своїми словами',
      link: 'https://piskovatskova.wordpress.com/2015/02/25/%D0%BC%D0%BE%D0%B9-%D0%B3%D0%BE%D0%B4-%D0%B1%D0%B5%D0%B7-%D0%B1%D1%80%D1%8E%D0%BA/',
      text: '«Ось уже минув рік відтоді, як я востаннє вдягала джинси».\nНастя перестала носити джинси в найхолодніший тиждень петербурзької зими й замість шапок стала носити хустки. Раніше вона вдягалася в чорне й ховалася від себе — тепер тягнеться до світлих і пастельних кольорів. У спідниці вона навчається, працює, їздить потягами й літає. Що змінилося за рік: спідниця змушує сповільнитися — менше роздратування й метушні; більше уваги до здоров’я й зовнішності; чоловіки поступаються місцем і допомагають із важким; менше змагання й порівняння з іншими, більше рукоділля й затишку вдома. Сама вона вважає спідницю радше наслідком своїх змін, ніж їхньою причиною.',
    },
    {
      who: 'Беата, Санкт-Петербург',
      source: BOOK_MUSE.ua,
      text: '«Я стала частіше носити спідниці, а потім і зовсім відмовилася від штанів, навіть удома, менше стала поспішати, метушитися, більше насолоджуватися прогулянками, у русі нести себе, як коштовність. І вдома — не лише в сукнях ходити, а й зачісуватися, виглядати для чоловіка гарно… Після чого стала більше радіти, і чоловік, як наслідок, почав приділяти мені більше часу, балувати, часто дарувати квіти, запрошувати на побачення».',
    },
    {
      who: 'Уля («Ваша У.»), Санкт-Петербург',
      source: 'Блог «Кружево жизни», запис «7 місяців у сукнях», 14.08.2015 — розповідь своїми словами',
      link: 'https://ulianasergeeva.livejournal.com/13429.html',
      text: '«А потім звикла, а зараз зовсім не хочу носити штани, шорти та інший одяг».\nЗ 13 січня 2015 року Уля зовсім перестала носити штани, джинси й шорти, а вдома ходила в сукнях і спідницях уже близько трьох років. Перші два місяці було важко, потім — набагато легше. Петербурзької зими в джинсах їй було холодно, а тепла спідниця міді виявилася теплішою. За її словами, змінилася атмосфера в родині: стало простіше не сперечатися з чоловіком.',
    },
    {
      who: 'Альона, Омськ',
      source: BOOK_MUSE.ua,
      text: '«Що змінилося в мені? Я стаю жіночнішою, ношу спідниці й сарафани, які шию собі сама. Вивчаю смаки моєї родини й залюбки готую для них їжу, яку вони люблять… стаю м’якшою й терплячішою, менше виснажую себе. Я вчуся довіряти чоловікові…»',
    },
    {
      who: 'Учасниця марафону Ольги Валяєвої (ya_rkaya)',
      source: 'Живий журнал, «марафон. Звіт 4», 15.08.2013 — розповідь своїми словами',
      link: 'https://ya-rkaya.livejournal.com/34512.html',
      text: '«ОТЖЕ, СЬОГОДНІ СУКНЯ! Темно-синя шовкова, у світло-коричневий горошок…»\nЗазвичай вона вдягалася «по-пацанськи», з елементами спорту. Четвертого дня марафону вдягла сукню й пішла з дитиною до поліклініки — почувалася легкою, і троє чоловіків дорогою заговорювали з її малюком і всміхалися їй. Увечері вдома знову опинилася в майці й штанах — і вирішила завтра знайти сукню чи сарафан.',
    },
  ],
  en: [
    {
      who: 'Olga Valyaeva',
      source: 'The book “The Purpose of Being a Woman”, chapter “Skirts — My Experience: a Year of Miracles and New Impressions”',
      link: 'https://valyaeva.ru/god-bez-bryuk-god-chudes-i-novyx-vpechatlenij/',
      text: '“More than a year ago I threw away my last pair of trousers… In the end, instead of jeans I bought two dresses. Then two more. And more.\nWhen I put on a skirt and shoes, I immediately notice how my posture and walk change. It would seem such a small change on the outside — and such a huge shift inside.\nWe began to quarrel much less. And quarrels pass more easily, more quickly. During a quarrel it’s easier for me to cry than to shout, as I used to.\nPeople began to give me their seat on public transport. Not because I’m pregnant or with a child. But because I look like a woman.”',
    },
    {
      who: 'Irina Evseeva, Salekhard',
      source: BOOK_MUSE.en,
      text: '“Everyday cares pushed dresses and skirts out of my wardrobe. Leggings, trousers, shorts and men’s T-shirts moved into the closet… Trousers — a categorical “yes”! My husband asked me many times to put on a dress or a skirt. Each time I dodged and wore trousers anyway… Years went by. We drifted further and further apart… I gave in. My husband began buying dresses, and I began wearing them… 37 years married — and only now am I discovering a new me!”',
    },
    {
      who: 'Inna Kaznacheeva, Krasnodar',
      source: BOOK_MUSE.en,
      text: '“I began to take care of myself. Imagine, now my home wardrobe has more dresses than my going-out one! Lately I’m especially inspired by floor-length dresses and skirts. They give such a special feeling — of lightness, airiness and complete protection.”',
    },
    {
      who: 'Nastya, Saint Petersburg',
      source: 'Blog “all these moments will be lost in time”, post “My Year Without Trousers”, 25.02.2015 — retold in our words',
      link: 'https://piskovatskova.wordpress.com/2015/02/25/%D0%BC%D0%BE%D0%B9-%D0%B3%D0%BE%D0%B4-%D0%B1%D0%B5%D0%B7-%D0%B1%D1%80%D1%8E%D0%BA/',
      text: '“A year has already passed since I last wore jeans.”\nNastya stopped wearing jeans in the coldest week of a Petersburg winter and swapped hats for headscarves. She used to dress in black and hide from herself — now she reaches for light, pastel colours. In a skirt she studies, works, travels by train and flies. What changed in a year: the skirt makes her slow down — less irritation and fuss; more care for her health and looks; men give up their seat and help with heavy things; less competing and comparing, more handicraft and coziness at home. She herself sees the skirt more as a result of her changes than their cause.',
    },
    {
      who: 'Beata, Saint Petersburg',
      source: BOOK_MUSE.en,
      text: '“I began to wear skirts more often, and then gave up trousers altogether, even at home; I rushed and bustled less, enjoyed walks more, carried myself like a treasure. And at home — not only wearing dresses, but also doing my hair, looking beautiful for my husband… After that I began to feel more joy, and my husband, as a result, began to give me more time, to spoil me, often to give me flowers, to invite me on dates.”',
    },
    {
      who: 'Ulya (“Yours, U.”), Saint Petersburg',
      source: 'Blog “Lace of Life”, post “7 Months in Dresses”, 14.08.2015 — retold in our words',
      link: 'https://ulianasergeeva.livejournal.com/13429.html',
      text: '“And then I got used to it, and now I don’t want to wear trousers, shorts and the like at all.”\nFrom 13 January 2015 Ulya stopped wearing trousers, jeans and shorts completely; at home she had been wearing dresses and skirts for about three years. The first two months were hard, then much easier. In a Petersburg winter she was cold in jeans, and a warm midi skirt turned out to be warmer. In her words, the atmosphere in the family changed: it became easier not to argue with her husband.',
    },
    {
      who: 'Alena, Omsk',
      source: BOOK_MUSE.en,
      text: '“What has changed in me? I’m becoming more feminine, I wear skirts and sundresses that I sew for myself. I study my family’s tastes and happily cook the food they love… I’m becoming softer and more patient, I wear myself out less. I’m learning to trust my husband…”',
    },
    {
      who: 'A participant of Olga Valyaeva’s marathon (ya_rkaya)',
      source: 'LiveJournal, “marathon. Report 4”, 15.08.2013 — retold in our words',
      link: 'https://ya-rkaya.livejournal.com/34512.html',
      text: '“SO TODAY — A DRESS! Dark blue silk, with light brown polka dots…”\nShe usually dressed “like a lad”, sporty. On the fourth day of the marathon she put on a dress and took her child to the clinic — she felt light, and three men on the way chatted with her little one and smiled at her. In the evening at home she was back in a tank top and trousers — and decided to find a dress or sundress tomorrow.',
    },
  ],
};

export const storiesOf = (lang) => STORIES[lang] || STORIES.ru;
