/* ПАЧКА ДЛЯ ОТПРАВКИ (27.12.2026). Перед сервером стоит предел 1 МБ на запрос, у самого сервера — число записей в одном
   обмене. Долго не было связи или данные вернули из файла — в очереди сотни записей; одним куском сервер их не
   принимал, и очередь не уходила уже никогда. */

const MAX_BYTES = 600 * 1024;
const encoder = new TextEncoder();

/** Начало списка, которое пройдёт одним запросом: не больше count записей и MAX_BYTES; хотя бы одна запись. */
export function takeBatch(list, count, bytes = MAX_BYTES) {
  let size = 0;
  let n = 0;
  while (n < list.length && n < count) {
    size += encoder.encode(JSON.stringify(list[n])).length + 1;
    if (n && size > bytes) break;
    n++;
  }
  return list.slice(0, n);
}
