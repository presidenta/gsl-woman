import { current } from '../account/session.js';
import * as circles from '../circles/circles.js';
import { createChannel } from './channel.js';
import * as inbox from '../anketa/inbox.js';

/* ЖИВОЙ КАНАЛ (владелец 05.12.2026: «уровень Telegram… как в Facebook, Telegram, WhatsApp… десятки тысяч одновременно»).
   Как у больших мессенджеров: пока приложение открыто, у него одно постоянное соединение с сервером, и сервер сам
   говорит «в паре новое» — телефон не спрашивает по таймеру. Сообщения по каналу не ходят: только «где новое и до
   какого номера»; приложение дочитывает обменом с номера, на котором остановилось (circles.pullOne), поэтому
   пропущенный сигнал ничего не теряет. Сервер: planner/server/src/live/ (GET /api/gsl/live, Server-Sent Events).

   Батарея и сервер: приложение свёрнуто — канал закрыт (новое тогда приносит пуш); открыли — канал снова, и одна
   сверка догоняет пропущенное. Обрыв — переподключение с растущей паузой и случайным разбросом (1 с … 60 с), чтобы
   после сбоя сервера десятки тысяч телефонов не постучались в одну секунду. Канал открыт — опрос только запасной,
   раз в 5 минут (circles.setLive); канала нет — обычный опрос, как раньше. */

const channel = createChannel({
  path: '/api/gsl/live',
  token: () => current()?.token,
  onState: (on) => circles.setLive(on),
  onEvent(name, data) {
    if (name === 'circle' && data?.c) circles.pullOne(data.c, data.v).catch(() => {});
    else if (name === 'ready' || name === 'circles' || name === 'resync') circles.refresh().catch(() => {});
    if (name === 'anketa' || name === 'ready' || name === 'resync') inbox.refresh(); // прислали анкету или на неё ответили
  },
});

/** Включить: при входе и старте приложения (main.js). */
export const start = () => channel.start();
/** Сессия сменилась (вход, выход) — переоткрыть канал своим входом. */
export const restart = () => channel.restart();
/** Для проверок: открыт ли канал. */
export const isOpen = () => channel.isOpen();
