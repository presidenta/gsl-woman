/* «ИСКУССТВО БЫТЬ ЖЕНОЙ И МУЗОЙ» ОЛЬГИ ВАЛЯЕВОЙ — ПЕРЕСКАЗ (владелец 18.12 и 22.12.2026: «пересказать все 4 книги
   отдельными книгами, как Чепмена»; «не давай мне по одной части… выложи всю книжку»). Источник — Word в D:\Файлы\книги\
   Валяева — тексты для чтения. Вся книга: эпиграф, предисловие, шесть частей с заключениями и письмами, эпилог, благодарность
   и «Шкатулка подарков»; части — parts/p1…p12. Украинский — ua.js, глава в главу. */

import { PREFACE, CH1, CH2, CH3, CH4, CH5 } from './parts/p1.js';
import { CH6, CH7, CH8, CH9, CH10, END1 } from './parts/p2.js';
import { P2C1, P2C2, P2C3, P2C4, P2C5, P2C6, P2C7, END2 } from './parts/p3.js';
import { P3C1, P3C2, P3C3, P3C4, P3C5, END3 } from './parts/p4.js';
import { P4C1, P4C2, P4C3, P4C4, P4C5, P4C6, P4C7, P4C8 } from './parts/p5.js';
import { P4C9, P4C10, P4C11, P4C12, P4C13, P4C14, P4C15, P4C16, END4 } from './parts/p6.js';
import { P5C1, P5C2, P5C3, P5C4, P5C5, P5C6, P5C7, P5C8, P5C9 } from './parts/p7.js';
import { P5C10, P5C11, P5C12, P5C13, P5C14, P5C15, P5C16, P5C17 } from './parts/p8.js';
import { P5C18, P5C19, P5C20, P5C21, P5C22, P5C23, P5C24, P5C25, P5C26, END5 } from './parts/p9.js';
import { P6C1, P6C2, P6C3, P6C4, P6C5, P6C6 } from './parts/p10.js';
import { P6C7, P6C8, P6C9, P6C10, P6C11, P6C12, END6, EPILOGUE, THANKS } from './parts/p11.js';
import { EPIGRAPH, GIFT1, GIFT2, GIFT3, LITERATURE } from './parts/p12.js';

export const VALYAEVA_WIFE = {
  key: 'valyaevawife',
  author: 'Ольга Валяева',
  title: '«Искусство быть женой и музой» — пересказ',
  byline: 'Пересказ книги Ольги Валяевой «Искусство быть женой и музой». Это пересказ, а не сама книга: её слова, истории и письма — дословно в кавычках, остальное — близко к её тексту',
  lead: '{Как сохранить и согреть семью, стать мужу опорой и вдохновением — и самой стать счастливой рядом с ним.|Книга для женщин о том, как стать мужу опорой и вдохновением. Прочитай, чтобы понять, что она хочет для тебя сделать и как ей в этом помочь.} По книге Ольги Валяевой «Искусство быть женой и музой».',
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
