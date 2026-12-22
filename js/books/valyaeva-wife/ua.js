/* «МИСТЕЦТВО БУТИ ДРУЖИНОЮ І МУЗОЮ» ОЛЬГИ ВАЛЯЄВОЇ — УКРАЇНСЬКИЙ ПЕРЕКЛАД ПЕРЕКАЗУ. Та сама книга, що ru.js, розділ у
   розділ; частини — ua/p1…p12, помічники — ua/h.js. Слова Ольги, історії й листи — у перекладі з російської; Святе
   Письмо — за перекладом Огієнка; звірено словником D:\Словари\uk_UA. */

import { PREFACE, CH1, CH2, CH3, CH4, CH5 } from './ua/p1.js';
import { CH6, CH7, CH8, CH9, CH10, END1 } from './ua/p2.js';
import { P2C1, P2C2, P2C3, P2C4, P2C5, P2C6, P2C7, END2 } from './ua/p3.js';
import { P3C1, P3C2, P3C3, P3C4, P3C5, END3 } from './ua/p4.js';
import { P4C1, P4C2, P4C3, P4C4, P4C5, P4C6, P4C7, P4C8 } from './ua/p5.js';
import { P4C9, P4C10, P4C11, P4C12, P4C13, P4C14, P4C15, P4C16, END4 } from './ua/p6.js';
import { P5C1, P5C2, P5C3, P5C4, P5C5, P5C6, P5C7, P5C8, P5C9 } from './ua/p7.js';
import { P5C10, P5C11, P5C12, P5C13, P5C14, P5C15, P5C16, P5C17 } from './ua/p8.js';
import { P5C18, P5C19, P5C20, P5C21, P5C22, P5C23, P5C24, P5C25, P5C26, END5 } from './ua/p9.js';
import { P6C1, P6C2, P6C3, P6C4, P6C5, P6C6 } from './ua/p10.js';
import { P6C7, P6C8, P6C9, P6C10, P6C11, P6C12, END6, EPILOGUE, THANKS } from './ua/p11.js';
import { EPIGRAPH, GIFT1, GIFT2, GIFT3, LITERATURE } from './ua/p12.js';

export const VALYAEVA_WIFE_UA = {
  key: 'valyaevawife',
  author: 'Ольга Валяєва',
  title: '«Мистецтво бути дружиною і музою» — переказ',
  byline: 'Переказ книжки Ольги Валяєвої «Мистецтво бути дружиною і музою». Це переказ, а не сама книжка: її слова, історії й листи — у лапках, у перекладі з російської, решта — близько до її тексту',
  lead: '{Як зберегти й зігріти сім’ю, стати чоловікові опорою й натхненням — і самій стати щасливою поруч із ним.|Книжка для жінок про те, як стати чоловікові опорою й натхненням. Прочитай, щоб зрозуміти, що вона хоче для тебе зробити і як їй у цьому допомогти.} За книжкою Ольги Валяєвої «Мистецтво бути дружиною і музою».',
  groups: [
    EPIGRAPH, PREFACE, CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8, CH9, CH10, END1,
    P2C1, P2C2, P2C3, P2C4, P2C5, P2C6, P2C7, END2,
    P3C1, P3C2, P3C3, P3C4, P3C5, END3,
    P4C1, P4C2, P4C3, P4C4, P4C5, P4C6, P4C7, P4C8, P4C9, P4C10, P4C11, P4C12, P4C13, P4C14, P4C15, P4C16, END4,
    P5C1, P5C2, P5C3, P5C4, P5C5, P5C6, P5C7, P5C8, P5C9, P5C10, P5C11, P5C12, P5C13, P5C14, P5C15, P5C16, P5C17,
    P5C18, P5C19, P5C20, P5C21, P5C22, P5C23, P5C24, P5C25, P5C26, END5,
    P6C1, P6C2, P6C3, P6C4, P6C5, P6C6, P6C7, P6C8, P6C9, P6C10, P6C11, P6C12, END6,
    EPILOGUE, THANKS, GIFT1, GIFT2, GIFT3, LITERATURE,
  ],
};
