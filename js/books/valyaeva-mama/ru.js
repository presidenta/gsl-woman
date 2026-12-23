/* «ПРЕДНАЗНАЧЕНИЕ БЫТЬ МАМОЙ» ОЛЬГИ ВАЛЯЕВОЙ — ПЕРЕСКАЗ (владелец 23.12.2026: следующая книга — «Предназначение быть
   мамой»; «не давай мне по одной части… выложи всю книжку»). Источник — Word в D:\Файлы\книги\Валяева — тексты для
   чтения. Вся книга: вступление, предисловие, восемь частей (в части VI — «Мальчики и девочки» и «Образование детей»),
   послесловие и список литературы; части — parts/p1…p25. Обойдено по правилам владельца: всё о прививках; задания-
   расстановки (в историях упоминания оставлены). Украинский — ua.js, глава в главу. */

import { FRONT, PREFACE, P1C1, P1C2, P1C3, P1C4, P1C5 } from './parts/p1.js';
import { P2C1, P2C2, P2C3, P2C4, P2C5, P2C6, P2C7, P2C8 } from './parts/p2.js';
import { P2C9, P2C10, P2C11 } from './parts/p3.js';
import { P2C12, P2C13, P2C14, P2C15 } from './parts/p4.js';
import { P3C1, P3C2, P3C3, P3C4 } from './parts/p5.js';
import { P3C5, P3C6, P3C7, P3C8, P3C9 } from './parts/p6.js';
import { P4C1, P4C2, P4C3 } from './parts/p7.js';
import { P4C4, P4C5, P4C6 } from './parts/p8.js';
import { P4C7, P4C8, P4C9, P4C10, P4C11 } from './parts/p9.js';
import { P5C1, P5C2, P5C3, P5C4, P5C5, P5C6 } from './parts/p10.js';
import { P5C7, P5C8 } from './parts/p11.js';
import { P5C9, P5C10, P5C11 } from './parts/p12.js';
import { P6C1, P6C2, P6C3, P6C4 } from './parts/p13.js';
import { P6E1, P6E2, P6E3 } from './parts/p14.js';
import { P6E4, P6E5 } from './parts/p15.js';
import { P6E6, P6E7 } from './parts/p16.js';
import { P7C1, P7C2 } from './parts/p17.js';
import { P7C3, P7C4 } from './parts/p18.js';
import { P7C5, P7C6, P7C7 } from './parts/p19.js';
import { P7C8, P7C9 } from './parts/p20.js';
import { P7C10, P7C11 } from './parts/p21.js';
import { P7C12 } from './parts/p22.js';
import { P8C1, P8C2, P8C3 } from './parts/p23.js';
import { P8C4, P8C5, P8C6, P8C7 } from './parts/p24.js';
import { P8C8, P8C9, P8C10, AFTER, LIT } from './parts/p25.js';

export const VALYAEVA_MAMA = {
  key: 'valyaevamama',
  author: 'Ольга Валяева',
  title: '«Предназначение быть мамой» — пересказ',
  byline: 'Пересказ книги Ольги Валяевой «Предназначение быть мамой». Это пересказ, а не сама книга: её слова, истории и письма — дословно в кавычках, остальное — близко к её тексту',
  lead: '{Как стать мамой не по учебнику, а сердцем: беременность и роды, первые годы, мальчики и девочки, образование, любовь и строгость — и как при этом остаться собой, женой и счастливой женщиной.|Книга для женщин о материнстве — от беременности до взрослых детей. Прочитай, чтобы понять, через что проходит мама твоих детей и как ей помочь.} По книге Ольги Валяевой «Предназначение быть мамой».',
  groups: [
    FRONT, PREFACE, P1C1, P1C2, P1C3, P1C4, P1C5,
    P2C1, P2C2, P2C3, P2C4, P2C5, P2C6, P2C7, P2C8, P2C9, P2C10, P2C11, P2C12, P2C13, P2C14, P2C15,
    P3C1, P3C2, P3C3, P3C4, P3C5, P3C6, P3C7, P3C8, P3C9,
    P4C1, P4C2, P4C3, P4C4, P4C5, P4C6, P4C7, P4C8, P4C9, P4C10, P4C11,
    P5C1, P5C2, P5C3, P5C4, P5C5, P5C6, P5C7, P5C8, P5C9, P5C10, P5C11,
    P6C1, P6C2, P6C3, P6C4, P6E1, P6E2, P6E3, P6E4, P6E5, P6E6, P6E7,
    P7C1, P7C2, P7C3, P7C4, P7C5, P7C6, P7C7, P7C8, P7C9, P7C10, P7C11, P7C12,
    P8C1, P8C2, P8C3, P8C4, P8C5, P8C6, P8C7, P8C8, P8C9, P8C10,
    AFTER, LIT,
  ],
};
