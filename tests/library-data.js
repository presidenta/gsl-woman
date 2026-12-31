// Тексты книг, карт и анкет лежат на сервере (js/library/README.md), в закрытом репозитории planner. Стоит он рядом с этим
// (или путь — в GSL_LIBRARY) — проверки содержания идут по нему; нет его — пропускаются.
import { existsSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import * as library from '../js/library/library.js';

const PACKS = process.env.GSL_LIBRARY || fileURLToPath(new URL('../../../planner/server/src/gsl/library/packs.js', import.meta.url));
export const HAVE = existsSync(PACKS);
const server = HAVE ? await import(pathToFileURL(PACKS)) : null;

/** Данные пакета как есть: data('charts', 'ru'). */
export const data = (pack, lang) => (HAVE ? server.PACKS[pack].load(lang) : null);

/** Все пакеты — в приложение, как после загрузки; { skip } — для test(…, SKIP, …). */
export async function fillLibrary() {
  if (HAVE) library._use(Object.fromEntries(await Promise.all(server.ALL.map(async ([p, l]) => [`${p}.${l}`, await data(p, l)]))));
}
export const SKIP = { skip: HAVE ? false : 'нет репозитория planner рядом' };
