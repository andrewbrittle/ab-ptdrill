// The core: verbs (endings drilled tense by tense, the Verbs screen) and the
// joined-up words drill ("contractions": de + o = do). Portuguese's until
// 1 Jan 2027, when it came into the core for any language with verb endings.
//
// The data is the app's own (window.DRILL_GRAMMAR, its grammar.js):
//   persons      [{ word: 'je', en: 'I' }, ...] in order
//   tenses       [{ key, label, hint, means, compound }]. means says how its
//                English is made: 'now', 'past', 'usedTo', 'rightNow',
//                'goingTo', 'will' or 'would'. compound: a helper verb and
//                the verb ("vou falar"), so its forms are never offered as
//                wrong answers for a one-word tense.
//   verbs        [{ inf, group, en: ['speak','speaks','spoke','speaking'],
//                forms: { tense: ['form', ...] }, skip: ['tense'],
//                notes: { tense: '...' }, enImp, enFut }]. Only irregular
//                forms need listing; null means regular. 'ouço|oiço' accepts
//                either.
//   contractions [{ word: 'Vou ___ mercado.', parts: 'a + o', answer: 'ao',
//                en: '...' }]
// The rules are the app's too, in APP.verbs:
//   form(v, tense, p)        a form that isn't listed: the regular endings,
//                            and the compound tenses
//   groups()                 [[group, 'heading'], ...] on the Verbs screen
//   note(v, tense, p, form)  a note for one answer, if any (optional)
//   say(person, form)        how a form is said with its person, if it isn't
//                            just "je parle" (optional: "j'ai")
const GRAMMAR = window.DRILL_GRAMMAR || window.PT_DRILL_GRAMMAR || {};
['persons', 'tenses', 'verbs', 'contractions', 'notes'].forEach(k => { GRAMMAR[k] = GRAMMAR[k] || []; });
// Each list writes its word as `word`, or `pt` in Portuguese's.
GRAMMAR.persons.concat(GRAMMAR.contractions).forEach(x => { if (x.pt === undefined) x.pt = x.word; });
const VERB_BY_INF = {};
GRAMMAR.verbs.forEach(v => { VERB_BY_INF[v.inf] = v; });
const TENSE_BY_KEY = {};
GRAMMAR.tenses.forEach(t => { TENSE_BY_KEY[t.key] = t; });
const PERSON_IDX = GRAMMAR.persons.map((_, i) => i);

// One cell: the shown form plus any other accepted spellings ("ouço|oiço").
function conjugate(v, tense, p) {
  const listed = v.forms && v.forms[tense] && v.forms[tense][p];
  const [form, ...alt] = (listed || APP.verbs.form(v, tense, p)).split('|');
  return { form, alt };
}
function verbSaid(p, form) {
  const person = GRAMMAR.persons[p];
  return APP.verbs.say ? APP.verbs.say(person, form) : person.pt.split('/')[0] + ' ' + form;
}
function verbTenses(v) {
  return GRAMMAR.tenses.map(t => t.key).filter(k => !(v.skip || []).includes(k));
}

// English for the prompt: "we spoke", "she is eating", "they are going to pay".
const TENSE_MEANS = { pres: 'now', pret: 'past', imp: 'usedTo', prog: 'rightNow', fut: 'goingTo' };
function verbEnglish(v, tense, p) {
  const who = GRAMMAR.persons[p].en, i = /^I$/i.test(who), one = /^(he|she|it|one)\b/i.test(who);
  const am = i ? 'am' : one ? 'is' : 'are', was = i || one ? 'was' : 'were';
  const [base, s3, past, ing] = v.en;
  const isBe = base === 'be';
  const means = (TENSE_BY_KEY[tense] || {}).means || TENSE_MEANS[tense] || 'goingTo';
  const rest = means === 'now' ? (isBe ? am : one ? s3 : base)
    : means === 'past' ? (isBe ? was : past)
    : means === 'usedTo' ? v.enImp || ('used to ' + base)
    : means === 'rightNow' ? am + ' ' + ing
    : means === 'will' || means === 'would' ? means + ' ' + (v.enFut || base)
    : am + ' going to ' + (v.enFut || base);
  return who + ' ' + rest;
}

// Score items - same {jp, en} shape the vocab scores use, so the shared
// band/average/weighting functions work on them unchanged.
function verbCell(v, tense, p) {
  return { jp: v.inf + '·' + tense + '·' + p, en: 'verb', v, tense, p };
}
function verbCells(verbs, tenses) {
  const cells = [];
  verbs.forEach(v => verbTenses(v).filter(t => tenses.includes(t)).forEach(t => {
    PERSON_IDX.forEach(p => cells.push(verbCell(v, t, p)));
  }));
  return cells;
}
function buildVerbQuestion(cell) {
  const { v, tense, p } = cell;
  const { form, alt } = conjugate(v, tense, p);
  // Distractors: the same person in other tenses first (falamos / falámos /
  // falávamos), then other persons in the same tense.
  const seen = new Set([form]);
  const pick = [];
  const add = f => { if (f && !seen.has(f)) { seen.add(f); pick.push(f); } };
  shuffle(verbTenses(v).filter(t => t !== tense && !TENSE_BY_KEY[t].compound)).forEach(t => add(conjugate(v, t, p).form));
  const sameTense = shuffle(PERSON_IDX.filter(x => x !== p)).map(x => conjugate(v, tense, x).form);
  const opts = pick.slice(0, 2);
  sameTense.forEach(f => { if (opts.length < 3 && !opts.includes(f) && f !== form) opts.push(f); });
  pick.slice(2).forEach(f => { if (opts.length < 3) opts.push(f); });
  const t = TENSE_BY_KEY[tense];
  return {
    disp: 'verb',
    char: GRAMMAR.persons[p].pt + ' · ' + v.inf,
    expect: form,
    alt,
    answer: form,
    answerEn: verbEnglish(v, tense, p),
    tenseLabel: t ? t.label : tense,
    options: shuffle([form, ...opts]).map(f => ({ jp: f })),
    scoreKey: cell.jp + '|' + cell.en,
    groupKey: 'verbs',
    speakAs: verbSaid(p, form),
    note: (v.notes && v.notes[tense]) ||
      (APP.verbs.note && APP.verbs.note(v, tense, p, form)) || '',
  };
}
function startVerbDrill(verbs, tenses, origin) {
  const cells = verbCells(verbs, tenses);
  if (!cells.length) return;
  const build = () => weightedSampleWithoutReplacement([...cells], 20, c => selectionWeight(decayedScore(kanaScores[c.jp + '|' + c.en]))).map(buildVerbQuestion);
  grammarTypeModeActive = !!appSettings.grammarType;
  grammarSayModeActive = !!appSettings.grammarSay;
  lastSettingsScreen = origin || 'verbs';
  startDrill(build(), build);
}

// ---------- Contractions ----------
function contractionItem(c) { return { jp: 'contr·' + c.parts, en: c.answer }; }
function buildContractionQuestion(c) {
  const prep = c.parts.split(' + ')[0];
  const family = shuffle(GRAMMAR.contractions.filter(x => x.answer !== c.answer && x.parts.split(' + ')[0] === prep).map(x => x.answer));
  const others = shuffle(GRAMMAR.contractions.filter(x => x.answer !== c.answer && x.parts.split(' + ')[0] !== prep).map(x => x.answer));
  const opts = [...new Set([...family.slice(0, 2), ...others])].slice(0, 3);
  const item = contractionItem(c);
  return {
    disp: 'contraction',
    char: c.pt,
    expect: c.answer,
    alt: [],
    answer: c.answer,
    answerEn: c.en,
    parts: c.parts,
    options: shuffle([c.answer, ...opts]).map(f => ({ jp: f })),
    scoreKey: item.jp + '|' + item.en,
    groupKey: 'contractions',
    speakAs: c.pt.replace('___', c.answer),
    // A gap at the start of the sentence fills with a capital: Nesse dia…
    blankText: c.pt.startsWith('___') ? c.answer.charAt(0).toUpperCase() + c.answer.slice(1) : c.answer,
    note: '',
  };
}
function startContractionDrill(origin) {
  const pool = GRAMMAR.contractions;
  if (!pool.length) return;
  const build = () => weightedSampleWithoutReplacement([...pool], 20, c => { const it = contractionItem(c); return selectionWeight(decayedScore(kanaScores[it.jp + '|' + it.en])); }).map(buildContractionQuestion);
  grammarTypeModeActive = !!appSettings.grammarType;
  grammarSayModeActive = !!appSettings.grammarSay;
  lastSettingsScreen = origin || 'grammar';
  startDrill(build(), build);
}

// After answering a contraction question, fill the gap in the sentence.
function fillContractionBlank(q) {
  if (!q) return;
  const blank = document.querySelector('#q-char .pt-blank');
  if (blank) { blank.textContent = q.blankText || q.answer; blank.classList.add('filled'); }
}

// ---------- Verbs screen ----------
const verbSelected = new Set();
// Hold a verb tile to open its table (2026-10-11) - replaced a "Tap a verb to
// see its table" switch, which meant a trip to a toggle every time. A tap
// still selects; only a deliberate hold opens the table.
let verbPressSuppressClickUntil = 0;
function attachVerbLongPress(tile, inf) {
  let timer = null, startX = 0, startY = 0;
  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
  tile.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startX = e.clientX; startY = e.clientY;
    cancel();
    timer = setTimeout(() => {
      timer = null;
      verbPressSuppressClickUntil = Date.now() + 800;
      showVerbTable(inf);
    }, TILE_PEEK_HOLD_MS);
  });
  tile.addEventListener('pointermove', e => {
    if (timer && (Math.abs(e.clientX - startX) > TILE_PEEK_MOVE_TOLERANCE || Math.abs(e.clientY - startY) > TILE_PEEK_MOVE_TOLERANCE)) cancel();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => tile.addEventListener(t, cancel));
  tile.addEventListener('contextmenu', e => e.preventDefault());
}
function currentVerbTenses() {
  const t = (appSettings.verbTenses || [GRAMMAR.tenses[0].key]).filter(k => TENSE_BY_KEY[k]);
  return t.length ? t : [GRAMMAR.tenses[0].key];
}
function showVerbsScreen() {
  renderVerbTensePills();
  buildVerbTileGrid();
  syncVerbControls();
  showScreen('verbs');
}
function renderVerbTensePills() {
  const row = document.getElementById('verb-tense-row');
  if (!row) return;
  const on = currentVerbTenses();
  row.innerHTML = '';
  GRAMMAR.tenses.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'level-pill' + (on.includes(t.key) ? ' active' : '');
    btn.textContent = t.label;
    btn.title = t.hint;
    btn.onclick = () => toggleVerbTense(t.key);
    row.appendChild(btn);
  });
}
function toggleVerbTense(key) {
  let on = currentVerbTenses();
  on = on.includes(key) ? on.filter(k => k !== key) : on.concat(key);
  if (!on.length) return; // always at least one
  appSettings.verbTenses = GRAMMAR.tenses.map(t => t.key).filter(k => on.includes(k));
  saveSettings();
  renderVerbTensePills();
  buildVerbTileGrid();
  syncVerbControls();
}
function verbAverageClass(v) {
  const avg = getItemsAverageScore(verbCells([v], currentVerbTenses()));
  if (avg === null) return '';
  const band = confidenceBand(avg);
  return band ? 'score-' + band : '';
}
function buildVerbTileGrid() {
  const container = document.getElementById('verb-tile-grid');
  if (!container) return;
  container.innerHTML = '';
  APP.verbs.groups().forEach(([group, heading]) => {
    const verbs = GRAMMAR.verbs.filter(v => v.group === group);
    if (!verbs.length) return;
    const label = document.createElement('div');
    label.className = 'verb-group-label';
    const picked = verbsPicked(verbs);
    if (picked === verbs.length) label.classList.add('all'); else if (picked) label.classList.add('some');
    label.innerHTML = `<span class="vg-tick">✓</span>${escapeHtmlText(heading)} · ${verbs.length}`;
    label.title = tx('verbs.groupToggle');
    label.dataset.group = group;
    label.onclick = () => toggleVerbGroup(group);
    container.appendChild(label);
    // Confidence bar for the group, in the chosen tenses.
    const bar = document.createElement('div');
    bar.className = 'cat-bar verb-group-bar';
    container.appendChild(bar);
    setupCatBar(bar, getCategoryBandCounts(verbCells(verbs, currentVerbTenses())));
    const grid = document.createElement('div');
    grid.className = 'kanji-tile-grid';
    verbs.forEach(v => {
      const tile = document.createElement('div');
      tile.className = 'kana-ref-card';
      const cls = verbAverageClass(v);
      if (cls) tile.classList.add(cls);
      if (verbRandomActive || verbSelected.has(v.inf)) tile.classList.add('selected');
      tile.innerHTML = `<span class="kana-ref-char" style="font-size:${tileWordFontSize(v.inf)};">${escapeHtmlText(v.inf)}</span><span class="kana-ref-rom">${escapeHtmlText(v.en[0])}</span>`;
      tile.onclick = () => {
        if (Date.now() < verbPressSuppressClickUntil) return; // the long press already opened the table
        if (verbRandomActive) return;
        if (verbSelected.has(v.inf)) verbSelected.delete(v.inf); else verbSelected.add(v.inf);
        tile.classList.toggle('selected', verbSelected.has(v.inf));
        syncVerbGroupHeadings();
        syncVerbControls();
      };
      attachVerbLongPress(tile, v.inf);
      grid.appendChild(tile);
    });
    container.appendChild(grid);
  });
}
// Same rule as the word lists (see syncVocabDrillBtn): Select all always,
// plus Random 10 / Random 20 by size. A drill is always up to 20 forms,
// weakest first, from the verbs and tenses picked - the button says so.
// While Random is on every verb is lit, as in the word lists, so the picks
// aren't given away, and taps do nothing until it's turned off.
let verbRandomActive = false;
function verbsPicked(verbs) { return verbRandomActive ? verbs.length : verbs.filter(v => verbSelected.has(v.inf)).length; }
// Tap a group heading: select the whole group, or clear it if it's all
// selected already. Groups combine - -er then -ir gives both.
function syncVerbGroupHeadings() {
  document.querySelectorAll('#verb-tile-grid .verb-group-label').forEach(label => {
    const group = label.dataset.group;
    const verbs = GRAMMAR.verbs.filter(v => v.group === group);
    const picked = verbsPicked(verbs);
    label.classList.toggle('all', picked === verbs.length);
    label.classList.toggle('some', picked > 0 && picked < verbs.length);
  });
}
function toggleVerbGroup(group) {
  if (verbRandomActive) return;
  const verbs = GRAMMAR.verbs.filter(v => v.group === group);
  const allOn = verbs.every(v => verbSelected.has(v.inf));
  verbs.forEach(v => { if (allOn) verbSelected.delete(v.inf); else verbSelected.add(v.inf); });
  buildVerbTileGrid();
  syncVerbControls();
}
function toggleRandomVerbs() {
  if (verbRandomActive) { verbSelected.clear(); verbRandomActive = false; }
  else {
    verbSelected.clear();
    shuffle(GRAMMAR.verbs).slice(0, getRandomPickSize(GRAMMAR.verbs.length)).forEach(v => verbSelected.add(v.inf));
    verbRandomActive = true;
  }
  buildVerbTileGrid();
  syncVerbControls();
}
function syncVerbControls() {
  const total = GRAMMAR.verbs.length, n = verbSelected.size;
  const tenses = currentVerbTenses();
  const btn = document.getElementById('verb-drill-btn');
  if (btn) {
    btn.disabled = !n;
    const forms = Math.min(20, verbCells(GRAMMAR.verbs.filter(v => verbSelected.has(v.inf)), tenses).length);
    btn.textContent = n ? tx('verbs.drillN', { forms, n }) : tx('verbs.pickSome');
  }
  const allSelected = n === total && !verbRandomActive;
  const all = document.getElementById('verb-select-all-label');
  if (all) all.textContent = allSelected ? tx('tiles.deselectAll') : tx('tiles.selectAll');
  const allCard = document.getElementById('verb-select-all-card');
  if (allCard) allCard.classList.toggle('selected', allSelected);
  const pick = getRandomPickSize(total);
  const rCard = document.getElementById('verb-random-card');
  if (rCard) { rCard.style.display = pick ? 'flex' : 'none'; rCard.classList.toggle('selected', verbRandomActive); }
  const rLabel = document.getElementById('verb-random-label');
  if (rLabel) rLabel.textContent = verbRandomActive ? tx('tiles.deselectAll') : tx('tiles.randomN', { n: pick });
  const cells = verbCells(GRAMMAR.verbs, tenses);
  setupCatBar(document.getElementById('verb-all-swatch'), getCategoryBandCounts(cells));
  const cnt = document.getElementById('verb-all-count');
  if (cnt) cnt.textContent = tx('verbs.count', { n: total, forms: cells.length.toLocaleString(tx('dates.locale')) });
  const typeCard = document.getElementById('verb-type-card');
  if (typeCard) {
    typeCard.classList.toggle('selected', !!appSettings.grammarType);
    typeCard.classList.toggle('disabled', !!appSettings.grammarSay);
  }
  const sayCard = document.getElementById('verb-say-card');
  if (sayCard) sayCard.classList.toggle('selected', !!appSettings.grammarSay);
  const sub = document.getElementById('verb-selection-sub');
  if (sub) sub.textContent = tx('verbs.help');
}
function toggleSelectAllVerbs() {
  if (verbSelected.size === GRAMMAR.verbs.length && !verbRandomActive) verbSelected.clear();
  else GRAMMAR.verbs.forEach(v => verbSelected.add(v.inf));
  verbRandomActive = false;
  buildVerbTileGrid();
  syncVerbControls();
}
function toggleGrammarSay() {
  appSettings.grammarSay = !appSettings.grammarSay;
  saveSettings();
  syncVerbControls();
  syncGrammarControls();
}
function toggleGrammarType() {
  appSettings.grammarType = !appSettings.grammarType;
  saveSettings();
  syncVerbControls();
  syncGrammarControls();
}
function drillSelectedVerbs() {
  // Once it starts there's nothing to hide: as in the word lists, coming back
  // shows the verbs just drilled, and Random offers new ones.
  verbRandomActive = false;
  const verbs = GRAMMAR.verbs.filter(v => verbSelected.has(v.inf));
  startVerbDrill(verbs, currentVerbTenses(), 'verbs');
}


// The verb and contraction question types (registered with the core,
// see core/questions.js).
registerQuestionType({
  id: 'verb', badge: tx('verbs.title'), scoring: 'item',
  render: (q, ui) => renderGrammarQuestion(q, ui.charDisplay, ui.container, ui.promptEl),
  prompt: (q, charDisplay, promptEl) => {
    charDisplay.style.fontSize = promptFontSize(q.char);
    charDisplay.textContent = q.char;
    promptEl.innerHTML = `<b>${escapeHtmlText(q.tenseLabel)}</b> — “${escapeHtmlText(q.answerEn)}”`;
  },
});
registerQuestionType({
  id: 'contraction', badge: tx('contractions.title'), scoring: 'item',
  render: (q, ui) => renderGrammarQuestion(q, ui.charDisplay, ui.container, ui.promptEl),
  prompt: (q, charDisplay, promptEl) => {
    charDisplay.style.fontSize = q.char.length <= 22 ? '30px' : '24px';
    charDisplay.innerHTML = escapeHtmlText(q.char).replace('___', '<span class="pt-blank">___</span>');
    promptEl.innerHTML = `<b>${escapeHtmlText(q.parts)}</b> — “${escapeHtmlText(q.answerEn)}”`;
  },
  reveal: q => fillContractionBlank(q),
  card: (q, value) => { const c = GRAMMAR.contractions.find(x => x.answer === value); return c ? { later: c.parts, item: { jp: value, en: c.parts } } : null; },
});
