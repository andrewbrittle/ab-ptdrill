// The core: which of the device's voices says the words, and Settings >
// Voices, where each device can choose. Japanese's until 1 Jan 2027, when
// French turned out to be read by a Mac's robotic "Eddy".
//
// Browsers don't use the voice chosen in the computer's own settings: they
// offer a list, and the app picks. The language file says what to look for:
//   LANG.voices = {
//     want: /^fr[-_]fr/i,       the right country's voices
//     other: /^fr/i,            ones that will do, with a note under "Tap to
//                               hear" (APP.voiceNotes.fallback). Optional
//     prefer: /Thomas|Google/,  the good ones by name. Optional
//     sample: 'Voici la voix.', what Try says
//   }
// A language can bring its own LANG.pickVoice instead.

// A Mac lists these among its real voices, often first.
const NOVELTY_VOICES = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Jacques|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Ralph|Fred|Kathy)\b/;
// Best first: downloaded Premium, then Enhanced, then the preferred names,
// then the rest in the order the device gives them, and the novelty ones last.
function rankVoices(voices, langRe, prefer) {
  const score = v => (/Premium|プレミアム/.test(v.name) ? 0 : /Enhanced|拡張/.test(v.name) ? 1 : prefer && prefer.test(v.name) ? 2 : NOVELTY_VOICES.test(v.name) ? 9 : 5);
  return voices.filter(v => v.lang && langRe.test(v.lang)).map((v, i) => [score(v), i, v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
// The language's voices: the right country's, then any others that will do.
function targetVoices(voices) {
  const w = LANG.voices, right = rankVoices(voices, w.want, w.prefer);
  return right.concat(w.other ? rankVoices(voices, w.other, w.prefer).filter(v => !right.includes(v)) : []);
}

// The voices that can be chosen, one row each on the Voices page (the select
// is #voice-<row>). 'main' is the language being learnt; an app can add
// others (ja/guides.js: English, for reading its guides aloud).
// A choice is kept on this device only, by the voice's name.
const VOICE_ROWS = {
  main: { key: APP.storagePrefix + 'Voice' + LANG.id[0].toUpperCase() + LANG.id.slice(1), list: targetVoices, sample: () => LANG.voices.sample, lang: LANG.code, rate: LANG.rate || 0.9 },
};
function chosenVoiceName(row) {
  try { return localStorage.getItem(VOICE_ROWS[row].key) || ''; } catch (e) { return ''; }
}
// The voice a row uses: the one chosen, if the device still has it, or the
// best on offer.
function rowVoice(row, voices) {
  const want = chosenVoiceName(row);
  return (want && voices.find(v => v.name === want)) || VOICE_ROWS[row].list(voices)[0] || null;
}
// What the core asks for each time it speaks. fallback is true when it's had
// to settle for another country's (not when you've chosen one).
if (!LANG.pickVoice) LANG.pickVoice = voices => {
  const voice = rowVoice('main', voices);
  return { voice, fallback: !!voice && !LANG.voices.want.test(voice.lang) && voice.name !== chosenVoiceName('main') };
};

// ---------- Settings > Voices (core/screens/settings-voices.html) ----------
function voicesFill() {
  if (!SPEECH_SUPPORTED) { const c = document.getElementById('voices-card'); if (c) c.style.display = 'none'; return; }
  const voices = window.speechSynthesis.getVoices();
  Object.keys(VOICE_ROWS).forEach(row => {
    const sel = document.getElementById('voice-' + row);
    if (!sel) return;
    const list = VOICE_ROWS[row].list(voices), want = chosenVoiceName(row), seen = new Set();
    sel.innerHTML = '';
    sel.add(new Option(tx('voices.automatic') + (list[0] ? ' (' + list[0].name + ')' : ''), ''));
    list.filter(v => !seen.has(v.name) && seen.add(v.name)).forEach(v => sel.add(new Option(v.name + ' · ' + v.lang, v.name, false, v.name === want)));
  });
  // Downloaded voices reach web pages on a Mac (in Chrome), not on an iPad,
  // which calls itself a Mac but has a touch screen.
  const tip = document.getElementById('voices-tip');
  if (tip) tip.style.display = /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints < 2 ? '' : 'none';
}
function voiceSet(row) {
  const sel = document.getElementById('voice-' + row), key = VOICE_ROWS[row].key;
  try { if (sel.value) localStorage.setItem(key, sel.value); else localStorage.removeItem(key); } catch (e) { /* private mode */ }
  voiceTry(row);
}
function voiceTry(row) {
  const msg = document.getElementById('voices-msg'), r = VOICE_ROWS[row];
  if (!soundAllowed()) { if (msg) msg.textContent = tx('voices.soundOff'); return; }
  if (msg) msg.textContent = '';
  cancelSpeechIfBusy();
  const u = new SpeechSynthesisUtterance(r.sample()), v = rowVoice(row, window.speechSynthesis.getVoices());
  u.lang = r.lang || (v && v.lang) || 'en-GB';
  if (v) u.voice = v;
  u.rate = r.rate;
  setTimeout(() => window.speechSynthesis.speak(u), 60);
}
// A browser often hands over its list a moment after the page opens.
if (window.speechSynthesis && window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', () => {
  const sc = document.getElementById('screen-settings-voices');
  if (sc && sc.classList.contains('active')) voicesFill();
});
