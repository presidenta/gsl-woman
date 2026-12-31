/* ГОЛОС: кто читает вслух.
   - Компьютер, iPhone, браузер на Android — голос самого браузера (speechSynthesis): ничего ставить не нужно.
   - Приложение GSL для Android — родной голос Android (плагин GslNative: speak / stopSpeaking, события ttsProgress,
     ttsEnd, ttsError; android-app/plugin/…/GslNativePlugin.java). Окно приложения само читать не умеет, а родной
     голос получает весь текст очередью и читает дальше, даже когда экран погас.
   Оба голоса устроены одинаково: play(куски, с какого, { lang, rate, onIndex, onEnd, onError }) и stop(). */

const LANG = { ru: 'ru-RU', ua: 'uk-UA', en: 'en-US' };
export const langTag = (lang) => LANG[lang] || LANG.ua;

const nativePlugin = () => {
  const p = globalThis.Capacitor?.Plugins?.GslNative;
  return globalThis.Capacitor?.isNativePlatform?.() && p && typeof p.speak === 'function' ? p : null;
};
/** Приложение для Android прежней версии — родного голоса в нём ещё нет: нужно поставить новое. */
export const oldApp = () => !!(globalThis.Capacitor?.isNativePlatform?.() && !nativePlugin());
export const isNative = () => !!nativePlugin();

/* ЗАПАСНОЙ ГОЛОС (04.12.2026, владелец: «чтобы везде воспроизводилось — и телефон, и компьютер»): украинского голоса нет
   по умолчанию ни в Windows, ни во многих телефонах — браузер тогда молчит или читает английским, а Android отказывает.
   Нет своего голоса — читаем русским (его украинский текст понятен) и пишем об этом; украинский можно скачать. */
export const FALLBACK = { 'uk-UA': 'ru-RU' };

/** Голос браузера для языка: свой, если он есть в телефоне; нет — браузер возьмёт какой может (по lang). */
function voiceFor(tag) {
  const voices = globalThis.speechSynthesis?.getVoices?.() || [];
  const base = tag.slice(0, 2).toLowerCase();
  const own = voices.filter((v) => (v.lang || '').toLowerCase().replace('_', '-').startsWith(base));
  return own.find((v) => v.lang === tag && v.localService) || own.find((v) => v.lang === tag) || own[0] || null;
}

/** Есть ли в телефоне голос этого языка (браузер; список голосов приезжает не сразу — пустой список = «не знаем»). */
export function hasVoice(tag) {
  const voices = globalThis.speechSynthesis?.getVoices?.() || [];
  return !voices.length || !!voiceFor(tag);
}

/** Каким языком читать в браузере: свой, а нет его голоса — запасной (если он есть). { tag, fallback }. */
export function speakTag(tag) {
  const alt = FALLBACK[tag];
  if (hasVoice(tag) || !alt || !voiceFor(alt)) return { tag, fallback: false };
  return { tag: alt, fallback: true };
}

export function browserEngine() {
  const synth = globalThis.speechSynthesis;
  let token = 0;
  let current = null; // держим ссылку: Safari иначе теряет фразу и не сообщает её конец
  return {
    ok: !!synth,
    play(items, from, { lang: want, rate, onIndex, onEnd, onError, onFallback }) {
      const my = ++token;
      // Останавливаем только то, что звучит: Chrome на Android теряет фразу, сказанную сразу после cancel() в пустоте
      const busy = synth.speaking || synth.pending;
      if (busy) synth.cancel();
      const { tag: lang, fallback } = speakTag(want);
      if (fallback) onFallback?.();
      const voice = voiceFor(lang);
      const next = (i) => {
        if (my !== token) return;
        if (i >= items.length) { onEnd(); return; }
        const u = new SpeechSynthesisUtterance(items[i]);
        u.lang = lang;
        if (voice) u.voice = voice;
        u.rate = rate;
        u.onend = () => next(i + 1);
        u.onerror = (e) => {
          if (my !== token || e.error === 'interrupted' || e.error === 'canceled') return; // это мы сами остановили
          onError(e.error || 'error');
        };
        current = u;
        onIndex(i);
        synth.speak(u); // первая фраза — прямо в нажатии кнопки: iPhone иначе молчит
      };
      // Звучало — новая фраза чуть позже (Chrome на Android иначе её глотает); было тихо — сразу, в самом нажатии
      if (busy) setTimeout(() => next(from), 80); else next(from);
    },
    stop() {
      token++;
      current = null;
      synth?.cancel();
    },
  };
}

export function nativeEngine(p) {
  let token = 0;
  let subs = [];
  const drop = () => { subs.forEach((s) => s.remove?.()); subs = []; };
  return {
    ok: true,
    async play(items, from, { lang, rate, onIndex, onEnd, onError, onFallback }) {
      const my = ++token;
      drop();
      const mine = (fn) => (d) => { if (my === token) fn(d || {}); };
      subs = await Promise.all([
        p.addListener('ttsProgress', mine((d) => onIndex(d.index))),
        p.addListener('ttsEnd', mine(() => onEnd())),
        p.addListener('ttsError', mine((d) => onError(d.code || 'error'))),
      ]);
      if (my !== token) { drop(); return; }
      onIndex(from); // подсветить сразу, не дожидаясь, пока голос проснётся
      const noVoice = (e) => /no-voice/.test(String(e?.message || e?.code || ''));
      try {
        await p.speak({ items, start: from, lang, rate });
      } catch (e) {
        if (my !== token) return;
        // Голоса языка в телефоне нет — читаем запасным (украинский → русский), а не молчим
        const alt = FALLBACK[lang];
        if (noVoice(e) && alt) {
          try {
            await p.speak({ items, start: from, lang: alt, rate });
            if (my === token) onFallback?.();
            return;
          } catch (e2) {
            if (my === token) onError(noVoice(e2) ? 'no-voice' : 'error');
            return;
          }
        }
        onError(noVoice(e) ? 'no-voice' : 'error');
      }
    },
    stop() {
      token++;
      drop();
      p.stopSpeaking?.().catch?.(() => {});
    },
  };
}

let engine = null;
/** Голос для этого устройства (один на всё приложение). */
export function voice() {
  if (!engine) { const p = nativePlugin(); engine = p ? nativeEngine(p) : browserEngine(); }
  return engine;
}

/** Открыть в Android «Синтез речи», чтобы скачать голос (только в приложении). */
export function openVoiceSettings() {
  nativePlugin()?.openSettings?.({ what: 'tts' });
}
