// WORD PICTURES, SHARED (8 Dec 2026). Moved out of ja/pictures.js so any
// language can use the shared pictures (pictures/<category>/<concept>.webp,
// named in English by what they show). What stays with each language:
// its word -> picture list and the drills built on its own grammar
// (Japanese: Picture sentences, Opposites in pictures).
//
// A language turns this on with APP.pictures (set in its app.js):
//   map()          its list: { word: 'verbs/eat', 'word|meaning': ..., word: [two pictures] }
//   kind(item)     'verb', 'adj' or 'thing' (the Pictures pill's row, and
//                  Hear it, pick's wrong pictures: same kind first)
//   taught(item)   whether a word is in play
//   groupKey(scope) the word list See it, say it's questions belong to
//   wordHtml(word) how a word is shown (Japanese: small kana marked)
//   wordSize(word) its font size in a choice, px
//   scopeKey       where the Pictures pill's row is remembered
//   pillFits       { drill: [scopes it works for] } - a tile fades otherwise
//   pillStart      { drill: scope => start it } - the language's own drills
//
// Here: finding a word's picture; the words of each kind; See it, say it
// (flashcards with the picture as the front); Hear it, pick the picture;
// See it, pick the word; the Pictures pill's row. The picture after an
// answer (APP.answerPicture) for any language with a list. The question
// types themselves (badges, feedback) are registered by each language from
// PICTURE_TYPES below.

const PIC = () => APP.pictures || {};

function wordPictureName(jp, en) {
  const map = PIC().map ? PIC().map() : {};
  const v = map[jp + '|' + en] || map[jp];
  if (!v) return null;
  return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
}
function wordPictureHtml(jp, en, cls) {
  const n = wordPictureName(jp, en);
  return n ? `<span class="word-pic${cls ? ' ' + cls : ''}"><img src="images/${n}.webp" alt="" loading="lazy"></span>` : '';
}

// The picture in a held word's bubble: the one named (item.pic), or the
// word's own.
function peekPictureHtml(item) {
  const pic = item.pic ? `<span class="word-pic peek"><img src="images/${item.pic}.webp" alt=""></span>` : wordPictureHtml(item.jp, item.en, 'peek');
  return pic ? `<div class="peek-pic">${pic}</div>` : '';
}

// The picture after an answer: word questions only (not a picture card,
// whose front already was it). A language can set its own.
if (APP.pictures && !APP.answerPicture) {
  APP.answerPicture = q => (q && (q.disp === 'word' || !q.disp) && !q.picFront) ? wordPictureHtml(q.char, q.answerEn || q.hint || '') : '';
}

// SEE IT, SAY IT - flashcards whose front is the picture: say the word out
// loud, Show answer, rate yourself (the core's Flashcards: scored as they
// are). scope: 'all', 'verbs', 'adjectives' or 'things'.
function pictureKind(i) { return PIC().kind ? PIC().kind(i) : 'thing'; }
// THINGS IN SMALLER GROUPS (13 Dec 2026, Andrew: 552 things in one pool was
// too many to focus on). A thing's group comes from its picture's folder.
const THINGS_SUBS = {
  food: ['food'],
  places: ['places', 'transport', 'cities'],
  people: ['people', 'body', 'family', 'jobs'],
  objects: ['objects', 'items'],
  life: ['hobbies', 'leisure', 'life', 'events', 'films', 'seasons', 'nature', 'animals', 'adjectives', 'verbs'],
  world: ['flags', 'directions'],
};
const thingsSubOf = (() => { const m = {}; Object.entries(THINGS_SUBS).forEach(([k, fs]) => fs.forEach(f => { m[f] = k; })); return m; })();
function thingsSub(i) { const n = String(wordPictureName(i.jp, i.en) || ''); return thingsSubOf[n.split('/')[0]] || 'life'; }
const isThingsScope = s => s === 'things' || String(s).startsWith('things-');
function pictureCardItems(scope) {
  const seen = new Set(), out = [];
  const taught = PIC().taught || (() => true);
  Object.values(VOCAB).forEach(cat => (cat.items || []).forEach(i => {
    const key = i.jp + '|' + i.en;
    if (seen.has(key) || !taught(i)) return;
    const kind = pictureKind(i), verb = kind === 'verb', adj = kind === 'adj';
    if (scope === 'verbs' && !verb) return;
    if (scope === 'adjectives' && !adj) return;
    // Things (nouns) only in the mixed drills ('all') or on their own
    // ('things'); Picture sentences and the opposites stay verbs and adjectives.
    const sub = scope.startsWith('things-') ? scope.slice(7) : null;
    if ((scope === 'things' || sub) && (verb || adj)) return;
    if (!verb && !adj && scope !== 'all' && scope !== 'things' && !sub) return;
    if (!wordPictureName(i.jp, i.en)) return;
    if (sub && thingsSub(i) !== sub) return;
    seen.add(key); out.push(i);
  }));
  return out;
}
// Words that share a picture (おちゃ and にほんちゃ, いえ and うち, スマホ and
// けいたい...) count as one picture: never two of them among one question's
// choices, nor in one drill (5 Dec 2026 - Andrew got green tea, house, green
// tea).
function picGroup(i) { const map = PIC().map ? PIC().map() : {}; return String(map[i.jp + '|' + i.en] || map[i.jp]); }
// LOOK-ALIKES (option 3, 12 Dec 2026, Andrew): pictures close enough to be
// mistaken for each other never meet in one question - a bed is never a
// wrong answer to bedroom, nor a bica to coffee. Shared picture names, so
// one list serves every language; a picture can be in one set only.
const PIC_LOOKALIKES = [
  // Noodles in a bowl look alike (14 Dec 2026, Andrew: ramen, tonkotsu and soba together was unfair).
  ['food/ramen', 'food/tonkotsu', 'food/soba', 'food/udon'],
  ['food/sushi', 'food/norimaki'],
  ['food/pasta', 'food/spaghetti'],
  ['items/bed', 'places/bedroom', 'objects/bed-sheet', 'items/pillow', 'objects/blanket'],
  ['food/wine', 'food/red-wine', 'food/white-wine', 'food/port', 'food/vinho-verde', 'objects/wine-glass', 'places/wine-shop'],
  ['food/beer', 'food/draught-beer', 'places/pub', 'places/bar'],
  ['food/coffee', 'food/bica', 'food/galao', 'food/white-coffee', 'food/iced-coffee', 'places/cafe', 'places/coffee-shop', 'places/cafe-terrace', 'food/cafe-breakfast'],
  ['food/water', 'food/still-water', 'food/sparkling-water', 'objects/plastic-bottle', 'objects/glass-bottle', 'food/sports-drink'],
  ['food/fish', 'food/salt-cod', 'food/sardines', 'places/fishmongers'],
  ['food/ham', 'food/cured-ham', 'food/ham-sandwich', 'food/toastie', 'food/sandwich', 'food/pork-sandwich', 'food/steak-sandwich', 'food/egg-sandwich', 'food/tuna-sandwich'],
  ['items/the-bill', 'items/tip', 'items/receipt', 'items/change'],
  ['objects/money', 'objects/cash', 'objects/euros', 'objects/euro-cents', 'objects/wallet', 'life/salary'],
  ['events/christmas', 'events/christmas-eve-dinner', 'events/christmas-market', 'events/christmas-lights'],
  ['objects/plug', 'objects/socket', 'objects/adapter', 'objects/charger', 'objects/battery'],
  ['verbs/get-up', 'verbs/wake-up'],
  // Giving and taking are drawn as the same two people and an arrow (18 Dec 2026, Andrew: borrow and receive side by side were unfair).
  ['verbs/give', 'verbs/receive', 'verbs/lend', 'verbs/borrow', 'verbs/give-back'],
  ['verbs/enter', 'verbs/open', 'objects/door', 'places/entrance'],
  ['verbs/buy', 'verbs/pay', 'verbs/sell', 'hobbies/shopping', 'places/checkout', 'life/window-shopping', 'places/shopfront'],
  ['places/stairs', 'verbs/climb', 'verbs/come-down', 'places/escalator', 'places/lift'],
  ['objects/pills', 'objects/medicine', 'objects/cough-syrup', 'items/prescription', 'places/pharmacy'],
  ['places/bakery', 'places/pastry-shop', 'food/cake', 'food/strawberry-shortcake', 'food/custard-tart'],
  ['places/kiosk', 'places/newsagent', 'objects/newspaper', 'objects/magazine'],
  ['items/ticket', 'items/train-ticket', 'items/boarding-pass', 'places/ticket-office', 'places/ticket-machines'],
  ['places/butchers', 'food/meat', 'food/beef', 'food/pork', 'food/steak'],
  ['food/soup', 'food/kale-soup'],
  ['directions/on-the-left', 'directions/turn-left'],
  ['directions/on-the-right', 'directions/turn-right'],
  ['directions/opposite', 'directions/other-side'],
  // From the first batch of new Portuguese words (25 Dec 2026).
  ['objects/pen', 'objects/ballpoint-pen', 'objects/mechanical-pencil'],
  ['objects/book', 'objects/dictionary', 'objects/pocket-diary'],
  ['objects/knife', 'objects/kitchen-knife'],
  ['objects/jumper', 'objects/hoodie'],
  ['objects/desk', 'objects/table'],
  ['objects/cup', 'objects/mug', 'food/black-tea', 'food/green-tea', 'food/herbal-tea'],
  ['animals/animals-group', 'animals/pet', 'animals/dog', 'animals/cat'],
  ['animals/bird', 'animals/crow', 'animals/chicken'],
  ['food/seafood', 'food/shellfish', 'food/prawn'],
  // Hobbies, places and verbs (25 Dec 2026): a hobby and its verb, or a place and what you do there.
  ['leisure/walk', 'hobbies/walking', 'hobbies/hiking'],
  ['hobbies/jogging', 'verbs/exercise', 'life/race'],
  ['hobbies/swimming', 'verbs/swim', 'places/swimming-pool'],
  ['places/museum', 'places/art-museum'],
  ['hobbies/concert', 'hobbies/pop-music', 'events/rock-concert', 'leisure/music', 'events/open-air-festival'],
  ['hobbies/karaoke', 'verbs/sing'],
  ['hobbies/reading', 'verbs/read'],
  ['hobbies/drive', 'verbs/drive'],
  ['verbs/study', 'verbs/learn'],
  ['verbs/teach', 'places/classroom', 'jobs/teacher'],
  ['verbs/phone', 'objects/mobile-phone', 'objects/telephone'],
  ['places/lobby', 'places/reception'],
  ['hobbies/cycling', 'transport/bicycle'],
  ['hobbies/dancing', 'places/nightclub'],
  ['verbs/go-home', 'places/house'],
  ['hobbies/tv-drama', 'objects/television', 'verbs/watch', 'life/tv-programme', 'life/news', 'items/weather-forecast'],
  ['places/canteen', 'places/restaurant'],
  ['verbs/cut', 'verbs/use', 'objects/scissors'],
  ['verbs/erase', 'objects/eraser'],
  ['hobbies/mountain-climbing', 'places/mountain'],
  ['hobbies/date', 'verbs/meet'],
  // The rest of the new Portuguese words, and Portugal batch 3 (25 Dec 2026).
  ['events/ballet', 'events/opera', 'events/musical', 'events/play'],
  ['jobs/pastor', 'jobs/priest'],
  ['jobs/accountant', 'jobs/banker', 'jobs/civil-servant', 'jobs/secretary', 'life/remote-work'],
  ['jobs/pharmacist', 'jobs/researcher'],
  ['jobs/nurse', 'life/vaccine'],
  ['life/exam', 'items/homework'],
  ['life/seminar', 'life/interview', 'places/meeting-room'],
  ['items/email', 'items/letter', 'objects/envelope'],
  ['items/questionnaire', 'items/report'],
  ['items/stationery', 'objects/pouch'],
  ['events/mothers-day', 'events/fathers-day', 'events/wedding-gift', 'objects/present'],
  ['nature/flower', 'nature/rose', 'nature/lily', 'nature/violet', 'nature/sunflower'],
  ['nature/snow', 'seasons/winter'],
  ['nature/cherry-blossom', 'seasons/spring'],
  ['transport/train', 'transport/european-train', 'transport/bullet-train', 'transport/high-speed-train'],
  ['transport/vehicles', 'transport/car', 'transport/bus'],
  ['leisure/selfie', 'verbs/take-photo', 'items/photograph'],
  ['flags/indonesia', 'flags/poland', 'flags/singapore'],
  ['flags/china', 'flags/vietnam'],
  ['directions/crossroads', 'directions/pedestrian-crossing', 'objects/traffic-lights'],
  ['adjectives/energetic', 'adjectives/happy'],
  ['adjectives/fun', 'adjectives/lively', 'leisure/party'],
  ['adjectives/convenient', 'adjectives/near'],
  ['adjectives/inconvenient', 'adjectives/far'],
  ['objects/doll', 'objects/rag-doll'],
  ['people/woman', 'people/girl', 'people/elegant-lady'],
  // Portugal batch 4 (26 Dec 2026).
  ['people/man', 'people/gentleman'],
  ['people/couple', 'people/friends'],
  ['people/crowd', 'people/family'],
  ['nature/stormy-weather', 'nature/storm', 'nature/rain', 'nature/wind'],
  ['nature/blue-sky', 'nature/cloud'],
  ['transport/plane', 'transport/plane-taking-off', 'signs/departures', 'places/airport'],
  ['events/beach-holiday', 'nature/sea'],
  ['places/hardware-shop', 'jobs/shop-assistant', 'places/sales-counter'],
  ['objects/t-shirt', 'objects/shirt'],
  ['life/feeling-cold', 'adjectives/cold-weather'],
  ['life/feeling-hot', 'adjectives/hot-weather'],
  ['life/sleepy', 'adjectives/tired', 'verbs/sleep'],
  ['objects/memo', 'items/phone-message'], // o recado and a mensagem are both a message
  ['cities/nagoya', 'cities/osaka'],
  ['cities/new-york', 'cities/sao-paulo', 'cities/toronto'],
];
const picLookIndex = (() => { const m = {}; PIC_LOOKALIKES.forEach((set, n) => set.forEach(p => { m[p] = n; })); return m; })();
function picLook(i) { const g = picGroup(i); return g in picLookIndex ? 'look' + picLookIndex[g] : 'pic:' + g; }
function pickPictureDeck(items, keyOf) {
  // Weighted order (as weightedSampleWithoutReplacement), then the first 20
  // with a picture not yet used.
  const all = items.map(it => ({ it, k: Math.pow(Math.random(), 1 / Math.max(selectionWeight(decayedScore(kanaScores[keyOf(it)])), 0.0001)) }))
    .sort((a, b) => b.k - a.k).map(x => x.it);
  const used = new Set();
  return shuffle(all.filter(it => { const g = picGroup(it); if (used.has(g)) return false; used.add(g); return true; }).slice(0, 20));
}
function buildPictureCards(scope) {
  const items = pictureCardItems(scope);
  const picks = pickPictureDeck(items, it => it.jp + '|' + it.en);
  const groupKey = PIC().groupKey ? PIC().groupKey(scope) : 'pictures';
  return picks.map(item => {
    const q = buildWordQuestion(item, items, groupKey);
    q.cardMode = 'cards'; q.picFront = true; q.picKind = pictureKind(item);
    q.frontHtml = wordPictureHtml(item.jp, item.en, 'big');
    q.cardPrompt = tx('pics.prompt');
    return q;
  });
}
function startPictureCards(scope, back) {
  if (pictureCardItems(scope).length < 4) return;
  sayMode = false; typeAnswerMode = false; listenMode = false; vocabReversed = false;
  lastSettingsScreen = back || 'match-settings';
  startDrill(buildPictureCards(scope), () => buildPictureCards(scope));
}
// scope: the Pictures pill's row (8 Dec 2026, Andrew: so the bars show
// where to focus - verbs, adjectives or things - not just everything).
function pictureCardScoreItems(scope = 'all') {
  return pictureCardItems(scope).map(i => ({ jp: i.jp, en: i.en }));
}

// HEAR IT, PICK THE PICTURE (3 Dec 2026) - the word is said (or, with
// sound off, shown) and four pictures are the choices: listening with no
// English. The wrong pictures are other words of the same kind, its
// opposite more often than not (the hardest to tell apart). Scored on the
// word, like its other drills. Type 'picpick'.
const picKey = i => i.jp + '|' + i.en;
function buildPicPickQuestion(item, pool) {
  const others = pool.filter(i => i.jp !== item.jp && picLook(i) !== picLook(item));
  const opp = item.opp ? others.find(i => i.jp === item.opp) : null;
  const wrong = [];
  if (opp && Math.random() < 0.6) wrong.push(opp);
  // Same kind as the answer (verb, adjective or thing) first, so the odd
  // one out never gives it away; other kinds only if a group runs short.
  const same = others.filter(i => pictureKind(i) === pictureKind(item)), rest = others.filter(i => pictureKind(i) !== pictureKind(item));
  shuffle([...same]).concat(shuffle([...rest])).forEach(i => { if (wrong.length < 3 && !wrong.includes(i) && !wrong.some(w => picLook(w) === picLook(i))) wrong.push(i); });
  const choices = shuffle([item, ...wrong]).map(i => ({ value: picKey(i), jp: i.jp, ro: i.romaji, en: i.en, speakAs: i.speakAs, pic: wordPictureName(i.jp, i.en) }));
  return { disp: 'picpick', char: item.jp, answer: picKey(item), answerEn: item.en, answerRomaji: item.romaji, speakAs: item.speakAs,
    options: choices, groupKey: 'pictures', scoreKey: picKey(item), picKind: pictureKind(item) };
}
function buildPicPickDeck(scope) {
  const items = pictureCardItems(scope);
  return pickPictureDeck(items, picKey).map(item => buildPicPickQuestion(item, items));
}
function startPicPick(scope, back) {
  if (pictureCardItems(scope).length < 4) return;
  sayMode = false; typeAnswerMode = false; listenMode = false; vocabReversed = false;
  lastSettingsScreen = back || 'match-settings';
  startDrill(buildPicPickDeck(scope), () => buildPicPickDeck(scope));
}
// READ IT, PICK THE PICTURE (14 Dec 2026, Andrew) - Hear it, pick the
// picture with the word written instead of said, whatever the sound setting:
// reading the kana, no romaji and no English. The word is said once answered.
// Same questions and scores as Hear it ('picpick', q.read).
function buildPicReadDeck(scope) {
  return buildPicPickDeck(scope).map(q => Object.assign(q, { read: true }));
}
function startPicRead(scope, back) {
  if (pictureCardItems(scope).length < 4) return;
  sayMode = false; typeAnswerMode = false; listenMode = false; vocabReversed = false;
  lastSettingsScreen = back || 'match-settings';
  startDrill(buildPicReadDeck(scope), () => buildPicReadDeck(scope));
}
const picWordHtml = w => PIC().wordHtml ? PIC().wordHtml(w) : escapeHtmlText(w);
function renderPicPickQuestion(q, ui) {
  const { charDisplay, container } = ui;
  const sound = soundAllowed() && !q.read;
  const say = () => speakTarget(q.speakAs || q.char);
  if (sound) {
    charDisplay.innerHTML = `<button type="button" class="listen-play pic-listen" aria-label="Play again">${LISTEN_ICON}</button>`;
    charDisplay.querySelector('.listen-play').onclick = say;
    setTimeout(() => { if (deck[current] === q && !answered) say(); }, 120);
  } else {
    charDisplay.style.fontSize = promptFontSize(q.char);
    charDisplay.innerHTML = picWordHtml(q.char);
  }
  document.getElementById('q-prompt').textContent = sound ? tx('pics.hearPrompt') : tx('pics.readPrompt');
  const speakBtn = document.getElementById('speak-btn'); if (speakBtn) speakBtn.style.display = 'none';
  const romajiBtn = document.getElementById('romaji-btn'); if (romajiBtn) romajiBtn.style.display = 'none';
  container.classList.add('pic-options');
  q.options.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt pic-opt';
    btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span class="word-pic"><img src="images/${o.pic}.webp" alt=""></span><span class="pic-opt-word" style="display:none">${picWordHtml(o.jp)}<small>${escapeHtmlText(o.en)}</small></span>`;
    btn.dataset.value = o.value;
    btn.onclick = () => choose(btn, o.value, q.answer, q.char);
    container.appendChild(btn);
  });
}

// SEE IT, PICK THE WORD (3 Dec 2026) - Hear it, pick the picture turned
// round: the picture is the question, four words the choices (reading and
// meaning shown once answered). Type 'picword'.
function buildPicWordDeck(scope) {
  return buildPicPickDeck(scope).map(q => Object.assign(q, { disp: 'picword', frontHtml: wordPictureHtml(q.char, q.answerEn, 'big') }));
}
function startPicWord(scope, back) {
  if (pictureCardItems(scope).length < 4) return;
  sayMode = false; typeAnswerMode = false; listenMode = false; vocabReversed = false;
  lastSettingsScreen = back || 'match-settings';
  startDrill(buildPicWordDeck(scope), () => buildPicWordDeck(scope));
}
function renderPicWordQuestion(q, ui) {
  const { charDisplay, container } = ui;
  charDisplay.style.fontSize = '';
  charDisplay.innerHTML = q.frontHtml;
  document.getElementById('q-prompt').textContent = tx('pics.wordPrompt');
  const speakBtn = document.getElementById('speak-btn'); if (speakBtn) speakBtn.style.display = 'none';
  const romajiBtn = document.getElementById('romaji-btn'); if (romajiBtn) romajiBtn.style.display = 'none';
  const size = w => PIC().wordSize ? PIC().wordSize(w) : 20;
  q.options.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    const meaning = escapeHtmlText(o.en);
    btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span class="opt-rd opt-kana" style="font-size:${size(o.jp)}px">${picWordHtml(o.jp)}</span><span class="opt-en picword-en" style="visibility:hidden">${meaning}</span>`;
    btn.dataset.value = o.value;
    btn.onclick = () => choose(btn, o.value, q.answer, q.char);
    container.appendChild(btn);
  });
}

// SEE IT, HEAR THE WORDS (17 Dec 2026, Andrew) - the picture is the
// question and the four choices are spoken, not written. Nothing plays until
// Play; then each choice lights up while its word is said, in order, the way
// Play through lights the words of a list. A choice answers only once all
// four have been heard (so the first that sounds right can't be grabbed);
// Play again says all four again. Once answered, every choice shows its word
// and says it again when tapped. Needs sound: with sound off it isn't
// offered, and a question that finds sound off shows the words instead.
// Same questions and scores as Hear it, pick the picture. Type 'pichear'.
function buildPicHearDeck(scope) {
  return buildPicPickDeck(scope).map(q => Object.assign(q, { disp: 'pichear', frontHtml: wordPictureHtml(q.char, q.answerEn, 'big pichear-pic') }));
}
function startPicHear(scope, back) {
  if (pictureCardItems(scope).length < 4 || !soundAllowed()) return;
  sayMode = false; typeAnswerMode = false; listenMode = false; vocabReversed = false;
  lastSettingsScreen = back || 'match-settings';
  startDrill(buildPicHearDeck(scope), () => buildPicHearDeck(scope));
}
const PICHEAR_CSS = `
  .pichear-opt { min-height: 66px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; transition: background .15s, border-color .15s, box-shadow .15s; }
  .pichear-opt .pichear-icon { opacity: .25; transition: opacity .15s, transform .15s; line-height: 0; }
  .pichear-opt.pichear-now { border-color: var(--accent) !important; background: var(--accent-dim) !important; box-shadow: 0 0 0 2px var(--accent); }
  .pichear-opt.pichear-now .pichear-icon { opacity: 1; color: var(--accent); transform: scale(1.25); }
  .pichear-opt.pichear-heard .pichear-icon { opacity: .55; }
  .pichear-opt .pichear-word small { display: block; font-size: 12px; font-weight: 500; opacity: .75; margin-top: 2px; }
  .pichear-play { display: block; margin: 8px auto 0; width: auto; padding: 8px 26px; }
  /* A phone held upright: a smaller picture, so the four boxes are in view while they play (19 Dec 2026). */
  html:not(.wide-layout) #q-char .pichear-pic img { width: min(160px, 42vw); height: min(160px, 42vw); }
  .pichear-note { text-align: center; font-size: 13px; color: var(--text-muted); min-height: 18px; margin-top: 6px; }`;
let picHearGen = 0;
function picHearOpts() { return [...document.querySelectorAll('#q-options .pichear-opt')]; }
function picHearPlay(q) {
  if (!soundAllowed()) return;
  const gen = ++picHearGen, btns = picHearOpts();
  const play = document.getElementById('pichear-play');
  if (play) play.textContent = '▶ ' + tx('pics.playAgain');
  const note = document.getElementById('pichear-note'); if (note) note.textContent = '';
  const step = i => {
    if (gen !== picHearGen || deck[current] !== q) return;
    btns.forEach(b => b.classList.remove('pichear-now'));
    if (i >= btns.length) { q.heardAll = true; return; }
    const b = btns[i], o = q.options[i];
    b.classList.add('pichear-now', 'pichear-heard');
    let fin = false;
    const next = () => { if (fin) return; fin = true; clearTimeout(cap); setTimeout(() => step(i + 1), 450); };
    const cap = setTimeout(next, 4500);   // never wait forever on a lost end event
    const u = speakTarget(o.speakAs || o.jp);
    if (u) { u.addEventListener('end', next); u.addEventListener('error', next); } else next();
  };
  step(0);
}
function renderPicHearQuestion(q, ui) {
  const { charDisplay, container } = ui;
  if (!document.getElementById('pichear-css')) { const st = document.createElement('style'); st.id = 'pichear-css'; st.textContent = PICHEAR_CSS; document.head.appendChild(st); }
  picHearGen++;   // anything still playing from the last question stops lighting up
  const sound = soundAllowed();
  q.heardAll = !sound;
  charDisplay.style.fontSize = '';
  charDisplay.innerHTML = q.frontHtml + (sound ? `<button type="button" id="pichear-play" class="start-btn pichear-play">▶ ${escapeHtmlText(tx('pics.play'))}</button><div class="pichear-note" id="pichear-note"></div>` : '');
  if (sound) document.getElementById('pichear-play').onclick = () => picHearPlay(q);
  document.getElementById('q-prompt').textContent = sound ? tx('pics.hearWordsPrompt') : tx('pics.wordPrompt');
  const speakBtn = document.getElementById('speak-btn'); if (speakBtn) speakBtn.style.display = 'none';
  const romajiBtn = document.getElementById('romaji-btn'); if (romajiBtn) romajiBtn.style.display = 'none';
  const size = w => PIC().wordSize ? PIC().wordSize(w) : 20;
  q.options.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt pichear-opt';
    const meaning = escapeHtmlText(o.en);
    btn.innerHTML = `<span class="opt-num">${idx + 1}</span>`
      + `<span class="pichear-icon"${sound ? '' : ' style="display:none"'}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 9 8 9 12 5 12 19 8 15 3 15" fill="currentColor"></polygon><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 5.5a9 9 0 0 1 0 13"></path></svg></span>`
      + `<span class="pichear-word opt-kana" style="font-size:${size(o.jp)}px;${sound ? 'display:none' : ''}">${picWordHtml(o.jp)}<small class="pichear-meaning" style="display:none">${meaning}</small></span>`;
    btn.dataset.value = o.value;
    btn.onclick = () => {
      if (!q.heardAll) { const n = document.getElementById('pichear-note'); if (n) n.textContent = tx(document.querySelector('.pichear-heard') ? 'pics.hearAllFirst' : 'pics.tapPlayFirst'); return; }
      choose(btn, o.value, q.answer, q.char);
    };
    container.appendChild(btn);
  });
}

// After an answer, in every picture drill (19 Dec 2026, Andrew): the
// choices show the word and its meaning, not the romaji - it was the first
// thing the eye went to. The romaji is still there, a hold away: tap a choice
// to hear it, hold it for its bubble (reading, romaji, meaning), as on the
// word lists. The bubble shows the romaji even with Hide romaji on - it's
// asked for. (choose() has just disabled the buttons.)
function picChoicesAfterAnswer(q, sel) {
  [...document.querySelectorAll(sel)].forEach((b, i) => {
    const o = q.options[i];
    if (!o) return;
    wakeAnswerCard(b, { jp: o.jp, romaji: o.ro || '', en: o.en, speakAs: o.speakAs });
  });
}

// The parts of the picture question types every language shares; each
// language registers them with its own badge and feedback, e.g.
//   registerQuestionType(Object.assign({}, PICTURE_TYPES.picpick, { feedbackExtra: ... }))
const PICTURE_TYPES = {
  picpick: {
    id: 'picpick', scoreKey: q => q.scoreKey,
    speechText: q => q.speakAs || q.char,
    render: (q, ui) => renderPicPickQuestion(q, ui),
    reveal: q => { document.querySelectorAll('.pic-opt .pic-opt-word').forEach(s => { s.style.display = ''; }); picChoicesAfterAnswer(q, '#q-options .pic-opt'); },
    answerHtml: (q, a) => picWordHtml(q.char),
  },
  picword: {
    id: 'picword', scoreKey: q => q.scoreKey,
    speechText: q => q.speakAs || q.char,
    render: (q, ui) => renderPicWordQuestion(q, ui),
    reveal: q => { document.querySelectorAll('.opt .picword-en').forEach(s => { s.style.visibility = ''; }); picChoicesAfterAnswer(q, '#q-options .opt'); },
    answerHtml: (q, a) => picWordHtml(q.char),
  },
  pichear: {
    id: 'pichear', scoreKey: q => q.scoreKey,
    speechText: q => q.speakAs || q.char,
    render: (q, ui) => renderPicHearQuestion(q, ui),
    // Every choice shows its word and meaning, and can be tapped to hear it
    // again (choose() has just disabled them).
    reveal: q => {
      picHearGen++;
      picHearOpts().forEach(b => b.classList.remove('pichear-now'));
      picChoicesAfterAnswer(q, '#q-options .pichear-opt');
      document.querySelectorAll('.pichear-word, .pichear-meaning').forEach(s => { s.style.display = ''; });
      document.querySelectorAll('.pichear-icon').forEach(s => { s.style.display = 'none'; });
      const play = document.getElementById('pichear-play'); if (play) play.style.display = 'none';
      const n = document.getElementById('pichear-note'); if (n) n.textContent = tx('pics.tapToHear');
    },
    answerHtml: (q, a) => picWordHtml(q.char),
  },
};

// The Pictures pill's tiles (5 Dec 2026): tap to start, no switches. The
// row above them picks the words: All, or one kind (Andrew: "I can focus on
// my specific weaknesses"). A language's own drill that can't use the
// chosen kind fades (APP.pictures.pillFits - Japanese's Picture sentences
// take verbs and adjectives only, Opposites in pictures adjectives only).
let picPillScope = 'all';
try { picPillScope = localStorage.getItem(PIC().scopeKey || 'picScope') || 'all'; } catch (e) {}
const picPillFits = key => (PIC().pillFits || {})[key];
function setPicPillScope(scope) {
  picPillScope = scope;
  try { localStorage.setItem(PIC().scopeKey || 'picScope', scope); } catch (e) {}
  refreshPicPillScope();
  refreshRandomView(); // the tiles' bars follow the row
}
function refreshPicPillScope() {
  document.querySelectorAll('#pic-scope-row [data-pic-scope]').forEach(b => b.classList.toggle('active', b.dataset.picScope === picPillScope || (b.dataset.picScope === 'things' && isThingsScope(picPillScope))));
  const subRow = document.getElementById('pic-things-row');
  if (subRow) {
    subRow.style.display = isThingsScope(picPillScope) ? '' : 'none';
    subRow.querySelectorAll('[data-pic-scope]').forEach(b => b.classList.toggle('active', b.dataset.picScope === picPillScope));
  }
  document.querySelectorAll('#match-pictures-view [data-pic-key]').forEach(t => {
    const fits = picPillFits(t.dataset.picKey);
    t.classList.toggle('dimmed', (!!fits && !fits.includes(picPillScope) && !(isThingsScope(picPillScope) && fits.includes('things')))
      || (t.dataset.picKey === 'pichear' && !soundAllowed()));   // it needs sound
  });
}
function startPicturePill(key) {
  const fits = picPillFits(key);
  if (fits && !fits.includes(picPillScope) && !(isThingsScope(picPillScope) && fits.includes('things'))) return;
  const s = picPillScope;
  if (key === 'pics') startPictureCards(s);
  else if (key === 'picpick') startPicPick(s);
  else if (key === 'picword') startPicWord(s);
  else if (key === 'picread') startPicRead(s);
  else if (key === 'pichear') startPicHear(s);
  else if ((PIC().pillStart || {})[key]) PIC().pillStart[key](s);
}
