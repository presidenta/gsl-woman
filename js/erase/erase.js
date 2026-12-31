import { et } from './texts.js';
import { clearAll } from '../core/store.js';
import * as account from '../account/session.js';
import * as side from '../side/side.js';
import * as sync from '../sync/sync.js';
import * as media from '../media/photos.js';
import * as program from '../program/source.js';
import * as library from '../library/library.js';
import * as voiceCheck from '../voice-check/voice-check.js';
import { clearGoalAudio } from '../goals/audio.js';
import { ask } from '../ui/ask.js';
import { toast } from '../ui/toast.js';

/* «СТЕРЕТЬ ВСЕ МОИ ДАННЫЕ» (владелец 30.12.2026: «стирает только на телефоне, на сервере всё остаётся»).

   Своё окно говорит, что сотрётся и что останется, и ждёт «Стереть навсегда». Порядок — сначала сервер (planner:
   gsl/erase.js), потом телефон: нет связи — не стёрто нигде, и об этом сказано. Наоборот нельзя: телефон был бы пуст, а
   после входа всё вернулось бы.
   На телефоне остаётся только отложенное других людей, которые входили здесь раньше (sync.js → PARKED). */
export async function eraseAll() {
  if (!await ask({ title: et('title'), text: et('text'), yes: et('yes') })) return false;
  try {
    await sync.hush(); // начатый обмен дослал бы запись уже после
    await account.request(`${side.api()}/erase`, { body: { confirm: 'erase-all' } });
  } catch (err) {
    toast({ title: et(err?.code === 'network' ? 'offline' : 'fail'), ms: 8000 });
    return false;
  }
  const me = account.current()?.userId;
  const others = Object.fromEntries(Object.entries(sync.parked()).filter(([who]) => who.split(':')[0] !== me));
  await account.logout(); // вход закрывается и на сервере
  await media.prune(sync.parkedPhotoIds(others), { avatar: false });
  await Promise.all([clearGoalAudio(), voiceCheck.clear()]);
  clearAll();
  if (Object.keys(others).length) sync.keepParked(others);
  await library.forget();
  await program.forget(); // копия программы — в своей базе (program/disk.js)
  toast({ title: et('done'), ms: 3000 });
  setTimeout(() => { location.hash = '#/today'; location.reload(); }, 2200);
  return true;
}
