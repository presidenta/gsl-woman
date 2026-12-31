/* ОТПРАВКА ОТВЕТОВ ГОСТЯ ПО МЕРЕ ЗАПОЛНЕНИЯ (владелец 28.12.2026; public.js). Одна отправка за раз и не чаще паузы delay после
   ответа — сервер не засыпаем; уходит вся анкета, поэтому повтор ничего не задваивает. Связи нет — повтор через 3, 6, 12… до
   60 секунд и сразу, как сеть вернулась; ответы всё это время на устройстве. post() — отправить нынешнее состояние. */
export function createSender({ post, onState = () => {}, delay = 1200, timers = globalThis }) {
  let edits = 0;
  let sent = 0;
  let timer = null;
  let wait = 0;
  let flying = null;
  let stopped = false;
  const plan = (ms) => { timers.clearTimeout(timer); timer = timers.setTimeout(run, ms); };
  const final = (e) => e?.status >= 400 && e.status < 500 && ![408, 429].includes(e.status);

  function run() {
    timers.clearTimeout(timer);
    if (flying || stopped || sent === edits) return flying || Promise.resolve();
    const mine = edits;
    flying = post().then(() => { sent = mine; wait = 0; onState(sent === edits ? 'saved' : 'dirty'); }, (e) => {
      if (final(e)) { stopped = true; onState('stopped', e); return; }
      wait = Math.min(wait ? wait * 2 : 3000, 60_000);
      onState('waiting');
    }).finally(() => { flying = null; if (!stopped && sent !== edits) plan(wait || delay); });
    return flying;
  }
  return {
    touch() { edits += 1; onState('dirty'); if (!flying) plan(delay); },
    /** Связь вернулась — отправить сейчас. */
    now() { wait = 0; return run(); },
    /** Дождаться отправки всего; false — не вышло. */
    async flush() {
      for (let i = 0; i < 3 && sent !== edits && !stopped; i += 1) { if (flying) await flying; await run(); if (wait) return false; }
      return sent === edits;
    },
    get dirty() { return sent !== edits; },
  };
}
