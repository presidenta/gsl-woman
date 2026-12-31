/* Тексты Матрицы судьбы на языке приложения — с сервера (js/library/). Места матрицы: tail — кармический хвост, work —
   работа, center — центр, minus — минус главных точек, purpose — предназначения, top — верх, money — вход в денежный
   канал, codes — полное описание аркана; у пары свои тексты тех же мест и love — «Любовь и семья». */
import { chartText } from '../../library/charts.js';

export const TX = () => chartText('matrix/texts');
/** Рамка «для пары» у каждого места. */
export const MP = () => chartText('matrix/pair');
/** Тексты места: PL('tail').text[n]; для пары — PPL('tail').text[n]. */
export const PL = (place) => chartText(`matrix/places/${place}`);
export const PPL = (place) => chartText(`matrix/pair-places/${place}`);
/** Строка «Любовь и семья» для пары: PLOVE()[n]. */
export const PLOVE = () => chartText('matrix/pair-places/love');
