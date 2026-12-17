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
  ['items/bed', 'places/bedroom', 'objects/bed-sheet', 'items/pillow'],
  ['food/wine', 'food/red-wine', 'food/white-wine', 'food/port', 'food/vinho-verde', 'objects/wine-glass', 'places/wine-shop'],
  ['food/beer', 'food/draught-beer', 'places/pub', 'places/bar'],
  ['food/coffee', 'food/bica', 'food/galao', 'food/white-coffee', 'food/iced-coffee', 'places/cafe', 'places/coffee-shop', 'places/cafe-terrace', 'food/cafe-breakfast'],
  ['food/water', 'food/still-water', 'food/sparkling-water', 'objects/plastic-bottle', 'objects/glass-bottle'],
  ['food/fish', 'food/salt-cod', 'food/sardines', 'places/fishmongers'],
  ['food/ham', 'food/cured-ham', 'food/ham-sandwich', 'food/toastie', 'food/sandwich', 'food/pork-sandwich', 'food/steak-sandwich', 'food/egg-sandwich', 'food/tuna-sandwich'],
  ['items/the-bill', 'items/tip', 'items/receipt', 'items/change'],
  ['objects/money', 'objects/cash', 'objects/euros', 'objects/euro-cents', 'objects/wallet', 'life/salary'],
  ['events/christmas', 'events/christmas-eve-dinner', 'events/christmas-market', 'events/christmas-lights'],
  ['objects/plug', 'objects/socket', 'objects/adapter', 'objects/charger', 'objects/battery'],
  ['verbs/get-up', 'verbs/wake-up'],
  ['verbs/enter', 'verbs/open', 'objects/door', 'places/entrance'],
  ['verbs/buy', 'verbs/pay', 'verbs/sell', 'hobbies/shopping', 'places/checkout'],
  ['places/stairs', 'verbs/climb', 'verbs/come-down', 'places/escalator', 'places/lift'],
  ['objects/pills', 'objects/medicine', 'objects/cough-syrup', 'items/prescription', 'places/pharmacy'],
  ['places/bakery', 'places/pastry-shop', 'food/cake', 'food/custard-tart'],
  ['places/kiosk', 'places/newsagent', 'objects/newspaper', 'objects/magazine'],
  ['items/ticket', 'items/train-ticket', 'items/boarding-pass', 'places/ticket-office', 'places/ticket-machines'],
  ['places/butchers', 'food/meat', 'food/beef', 'food/pork', 'food/steak'],
  ['food/soup', 'food/kale-soup'],
  ['directions/on-the-left', 'directions/turn-left'],
  ['directions/on-the-right', 'directions/turn-right'],
  ['directions/opposite', 'directions/other-side'],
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
  const choices = shuffle([item, ...wrong]).map(i => ({ value: picKey(i), jp: i.jp, ro: i.romaji, en: i.en, pic: wordPictureName(i.jp, i.en) }));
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
    const meaning = o.ro ? `${escapeHtmlText(o.ro)} · ${escapeHtmlText(o.en)}` : escapeHtmlText(o.en);
    btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span class="opt-rd opt-kana" style="font-size:${size(o.jp)}px">${picWordHtml(o.jp)}</span><span class="opt-en picword-en" style="display:none">${meaning}</span>`;
    btn.dataset.value = o.value;
    btn.onclick = () => choose(btn, o.value, q.answer, q.char);
    container.appendChild(btn);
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
    reveal: () => document.querySelectorAll('.pic-opt .pic-opt-word').forEach(s => { s.style.display = ''; }),
    answerHtml: (q, a) => picWordHtml(q.char),
  },
  picword: {
    id: 'picword', scoreKey: q => q.scoreKey,
    speechText: q => q.speakAs || q.char,
    render: (q, ui) => renderPicWordQuestion(q, ui),
    reveal: () => document.querySelectorAll('.opt .picword-en').forEach(s => { s.style.display = ''; }),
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
    t.classList.toggle('dimmed', !!fits && !fits.includes(picPillScope) && !(isThingsScope(picPillScope) && fits.includes('things')));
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
  else if ((PIC().pillStart || {})[key]) PIC().pillStart[key](s);
}
