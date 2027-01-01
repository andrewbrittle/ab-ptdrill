// Português Drill - The core: the drill screen and its question types - the registry, drawing a
// question, choice / typed / listening / say-it answers, marking and scoring.
// Each kind of question registers itself (word, number and time here; the
// Portuguese-only kinds in pt/).
// Split out of app.js on 2026-11-07 (refactor step 6); code unchanged.

function getSpeechText(q) {
  // A type can say what's spoken (speechText - Japanese: a kanji's reading,
  // a counter's kana).
  const t = questionType(q);
  if (t && t.speechText) return t.speechText(q);
  return q.speakAs || q.char;
}

// The drill's speaker button. Counts as a hint before answering, as before.
function speakCurrent() {
  if (!soundAllowed()) return;
  const q = deck[current];
  if (!q) return;
  if (!answered && !hintUsedThisQuestion) {
    hintUsedThisQuestion = true;
    hints++;
    document.getElementById('stat-hints').textContent = hints;
  }
  speakTarget(getSpeechText(q));
}

// target: typing in the language's own script (marked with its language, so
// a phone can offer that keyboard) rather than in Latin letters (Japanese
// romaji) - and an app can style it (APP.targetInputClass).
function renderTypeAnswerInput(container, placeholder, submitFn, target = true) {
  const cls = target && APP.targetInputClass ? ' ' + APP.targetInputClass : '';
  container.innerHTML = '<div class="type-answer-row">' +
    `<input type="text" id="type-answer-input" class="type-answer-input${cls}" ${target ? `lang="${LANG.code}"` : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${placeholder}">` +
    `<button type="button" class="type-answer-submit" id="type-answer-submit">${tx('drill.check')}</button>` +
    '</div>';
  const input = document.getElementById('type-answer-input');
  const submitBtn = document.getElementById('type-answer-submit');
  const submit = () => submitFn(input.value);
  submitBtn.onclick = submit;
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      e.stopPropagation();
      submit();
    }
  };
  setTimeout(() => input.focus(), 30);
}

const LISTEN_ICON = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 9 8 9 12 5 12 19 8 15 3 15" fill="currentColor"></polygon><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 5.5a9 9 0 0 1 0 13"></path></svg>';

function renderListenPrompt(q, charDisplay, promptText) {
  const say = () => speakTarget(getSpeechText(q));
  charDisplay.innerHTML = `<button type="button" class="listen-play" aria-label="Play again">${LISTEN_ICON}</button>`;
  charDisplay.querySelector('.listen-play').onclick = say;
  document.getElementById('q-prompt').textContent = promptText;
  const speakBtn = document.getElementById('speak-btn');
  if (speakBtn) speakBtn.style.display = 'none';
  // Japanese's romaji button would give the word away.
  const romajiBtn = document.getElementById('romaji-btn');
  if (romajiBtn) romajiBtn.style.display = 'none';
  setTimeout(() => { if (deck[current] === q && !answered) say(); }, 120);
}

// After answering a listening question, show the word that was played
// (tap it to hear it again).
function revealListenWord(q) {
  // A type can show its own (revealListen - Japanese: small っ shows the word).
  const t = questionType(q);
  if (t && t.revealListen) { t.revealListen(q); return; }
  const charDisplay = document.getElementById('q-char');
  if (!charDisplay || !charDisplay.querySelector('.listen-play')) return;
  charDisplay.textContent = q.char;
  charDisplay.style.fontSize = promptFontSize(q.char);
  charDisplay.style.cursor = 'pointer';
  charDisplay.onclick = () => speakTarget(getSpeechText(q));
}

function promptFontSize(text) {
  const len = String(text).length;
  return len <= 8 ? '52px' : len <= 14 ? '40px' : len <= 22 ? '30px' : '24px';
}

// Shown under the verdict once a question is answered: the Brazilian form
// where it differs, and any usage note.
function answerNotesHtml(q) {
  let html = '';
  if (q.disp === 'word' && LANG.reading) html += `<div class="feedback-standard-note">${escapeHtmlText(LANG.reading(q.char))}</div>`;
  if (q.br) html += `<div class="feedback-standard-note">${tx('drill.inBrazil', { w: escapeHtmlText(q.br) })}</div>`;
  if (q.note) html += `<div class="feedback-standard-note">${escapeHtmlText(q.note)}</div>`;
  if (q.wordNote) html += `<div class="feedback-standard-note">${escapeHtmlText(q.wordNote)}</div>`;
  if (q.opp) html += `<div class="feedback-standard-note">${escapeHtmlText(oppositeNote(q))}</div>`;
  return html;
}

// ---------- Question types (2026-11-06) ------------------------------------
// Each kind of question is one object, registered here; the drill screen
// asks the question's type what to do and never checks which kind it has.
// Adding a kind of question means adding one object.
//   id           the question's disp value ('word', 'verb', ...)
//   badge        label above the question (words show their category instead)
//   scoring      'item': its own score, steps up 0.5, down 0.75
//                'consistency': many answers share one score (numbers,
//                times), so small even steps of 0.1
//   render(q, ui)  draw the prompt and the ways to answer;
//                ui = { charDisplay, container, promptEl, mode }
//   prompt(q, charDisplay, promptEl)  for the grammar-style types: just the
//                prompt (renderGrammarQuestion draws the answers)
//   reveal(q)    after any answer: fill the gap, show both sounds...
//   namesWord    a forward answer also names the Portuguese word
//   longOptions  answers are long, so the options take the full width
const QUESTION_TYPES = {};
function registerQuestionType(t) { QUESTION_TYPES[t.id] = t; }
function questionType(q) { return (q && QUESTION_TYPES[q.disp]) || null; }
function revealQuestion(q) { const t = questionType(q); if (t && t.reveal) t.reveal(q); }

registerQuestionType({
  id: 'word', scoring: 'item', namesWord: true,
  render: (q, ui) => renderWordQuestion(q, ui),
  card: (q, value, i) => {
    const o = q.options[i], fromEnglish = value === o.jp && q.answer === q.char;
    return { later: fromEnglish ? o.en : o.jp, target: !fromEnglish, item: wordForCard(o.jp, o.en) };
  },
});
// Its cards: the figure each choice stands for (options: { jp, fig }).
const figureCard = o => ({ later: o.fig || '', item: { jp: o.jp, en: o.fig || '' } });
// Numbers and times: the prompt is the figure, with the question's own line.
const promptFigure = (q, charDisplay, promptEl) => {
  charDisplay.style.fontSize = promptFontSize(q.char);
  charDisplay.textContent = q.char;
  promptEl.innerHTML = q.promptHtml;
};
registerQuestionType({
  id: 'number', badge: tx('types.numbers'), scoring: 'consistency', longOptions: true,
  card: (q, value, i) => figureCard(q.options[i]),
  render: (q, ui) => renderGrammarQuestion(q, ui.charDisplay, ui.container, ui.promptEl),
  prompt: promptFigure,
});
registerQuestionType({
  id: 'time', badge: tx('types.times'), scoring: 'consistency', longOptions: true,
  card: (q, value, i) => figureCard(q.options[i]),
  render: (q, ui) => renderGrammarQuestion(q, ui.charDisplay, ui.container, ui.promptEl),
  prompt: promptFigure,
});

function renderQuestion() {
  if (current >= deck.length) { showResults(); return; }
  saveDrillSession();
  const q = deck[current];
  const pct = Math.round((current / deck.length) * 100);
  document.getElementById('prog-fill').style.width = pct + '%';
  document.getElementById('prog-label').textContent = (current + 1) + ' / ' + deck.length;
  document.getElementById('stat-correct').textContent = score;
  document.getElementById('stat-wrong').textContent = wrong;
  document.getElementById('stat-hints').textContent = hints;
  document.getElementById('stat-left').textContent = deck.length - current;

  const badge = document.getElementById('q-badge');
  const cat = VOCAB[q.cat] || VOCAB[q.groupKey] || THEMES[q.groupKey];
  badge.textContent = cat ? cat.label : 'vocab';
  badge.className = 'type-badge type-base';

  const altEl = document.getElementById('q-alt-form');
  if (altEl) altEl.style.display = 'none';

  const contextCard = document.getElementById('q-context-card');
  const contextCardBody = document.getElementById('q-context-card-body');
  if (contextCard && contextCardBody) {
    if (q.seenAs || q.source) {
      let html = '';
      if (q.seenAs) html += `<div class="seen-as-text">${renderSeenAsHtml(q.char, q.seenAs)}</div>`;
      if (q.source) {
        html += `<div class="context-card-meta">${q.source.location}${q.source.date ? ' · ' + q.source.date : ''}</div>`;
        if (q.source.file) html += `<div class="context-card-file">${q.source.file}</div>`;
      }
      contextCardBody.innerHTML = html;
      contextCard.style.display = typeAnswerMode ? 'none' : 'block';
    } else {
      contextCard.style.display = 'none';
    }
  }

  document.getElementById('q-feedback').textContent = '';
  document.getElementById('q-feedback').className = 'feedback';
  { const pic = document.getElementById('q-picture'); if (pic) pic.innerHTML = ''; }
  document.getElementById('next-btn').style.visibility = 'hidden';
  answered = false;
  hintUsedThisQuestion = false;

  const mode = wordQuestionMode();
  const speakBtn = document.getElementById('speak-btn');
  if (speakBtn) {
    speakBtn.style.display = SPEECH_SUPPORTED ? 'inline-flex' : 'none';
    speakBtn.disabled = !soundAllowed();
  }
  if (SPEECH_SUPPORTED) { speechEpoch++; window.speechSynthesis.cancel(); }

  const charDisplay = document.getElementById('q-char');
  charDisplay.onclick = null; charDisplay.style.cursor = '';
  charDisplay.style.fontFamily = '';
  const container = document.getElementById('q-options');
  container.innerHTML = '';
  container.classList.remove('long-options', 'pic-options', 'told');
  const promptEl = document.getElementById('q-prompt');

  // Anything without a registered type is drawn as a word, as before.
  // A type's badge can depend on the question (badge, badgeClass as
  // functions); a badged type hides the "where it was seen" card unless it
  // keeps it (keepsContext - Japanese's words have badges).
  const type = questionType(q) || QUESTION_TYPES.word;
  const badgeText = typeof type.badge === 'function' ? type.badge(q) : type.badge;
  if (badgeText) {
    badge.textContent = badgeText;
    if (contextCard && !type.keepsContext) contextCard.style.display = 'none';
  }
  if (type.badgeClass) badge.className = 'type-badge type-' + (typeof type.badgeClass === 'function' ? type.badgeClass(q) : type.badgeClass);
  // Picture drills say what kind of word the picture is (12 Dec 2026, Andrew:
  // a man going up steps could be "steps" - "verb" settles it). Gives nothing
  // away: the choices in Hear it, pick and See it, pick are all one kind.
  // A language can name the kind more closely (Japanese: な-adjective).
  if (q.picKind) badge.textContent = tx('page.pictures') + ' · ' + ((APP.picKindLabel && APP.picKindLabel(q, badge.textContent)) || tx('pics.kind.' + q.picKind));
  // Anything an app shows with every question (Japanese: "also written",
  // the romaji button, the counter-quiz reminder) - APP.beforeQuestion.
  if (APP.beforeQuestion) APP.beforeQuestion(q, { charDisplay, container, promptEl, mode });
  // Flashcards or Study, when the question carries one (q.cardMode).
  if (q.cardMode && type.cards !== false) { renderCardQuestion(q, type, { charDisplay, container, promptEl, mode }); return; }
  type.render(q, { charDisplay, container, promptEl, mode });
  dressAnswerCards(q, type);
}

// ---------- The answer cards, once answered (1 Jan 2027, Andrew) ----------
// As the picture drills have done since 19 Dec: when a question has been
// answered, every card - the right one and the wrong ones - says what it was.
//   - a line under the word fills in with the other side of it. It's there
//     from the start, invisible, so the cards don't change size when tapped;
//   - tap a card to hear it;
//   - hold a card for its bubble (the picture, the word, its reading and
//     meaning - showTilePeekBubble in core.js), as on the word lists.
// A question type says what each card was: card(q, value, idx) -> { later,
// target, item }. later: the line that fills in (target: it's in the
// language being learnt, so in its font). item: the word for the bubble and
// the voice. Either can be left out. value is what the card answers with.
function answerCards(q, type) {
  if (!type || !type.card) return [];
  return [...document.querySelectorAll('#q-options .opt')].map((btn, idx) => ({ btn, card: btn.dataset.value === undefined ? null : type.card(q, btn.dataset.value, idx) })).filter(x => x.card);
}
function dressAnswerCards(q, type) {
  answerCards(q, type).forEach(({ btn, card }) => {
    if (!card.later) return;
    const line = document.createElement('span');
    line.className = 'opt-later' + (card.target ? ' opt-later-word' : '');
    line.textContent = card.later;
    btn.appendChild(line);
  });
}
function wakeAnswerCards(q, type) {
  document.getElementById('q-options').classList.add('told');
  answerCards(q, type).forEach(({ btn, card }) => { if (card.item) wakeAnswerCard(btn, card.item); });
}
function wakeAnswerCard(btn, item) {
  btn.disabled = false;
  btn.style.cursor = 'pointer';
  btn.onclick = () => { if (Date.now() < tilePeekSuppressClickUntil) return; speakTarget(item.speakAs || item.jp); };
  attachTilePeek(btn, Object.assign({ keepRomaji: true }, item));
}
// A word on a card, for the bubble: looked up in the lists for what the card
// doesn't carry (how to say it, the Brazilian form, notes, opposites).
function wordForCard(jp, en, romaji) {
  const w = findVocabWord(jp + '|' + en) || {};
  return { jp, en, romaji: romaji || w.romaji || '', speakAs: w.speakAs, br: w.br, note: w.note, opp: w.opp, altForm: w.altForm, altIsStandard: w.altIsStandard, altAfterAnswer: w.altAfterAnswer };
}

// ---------- Flashcards and Study (14 Nov 2026) ----------
// From Kanji Cards, for every app (Andrew: Cards' functions into Japanese and
// the core, so the other languages can use them too). A question can carry
// a card mode, set when the deck is built (q.cardMode):
//   'cards' - see the front, recall it, Show answer (Space), then rate
//             yourself: Didn't know it (1), Almost (2), Knew it (3). Scored
//             as Kanji Cards scored them, which is how the core scores a
//             wrong answer, a half-credit right one and a right one
//             (-0.75, +0.25, +0.5). Didn't know it goes to Drill missed only.
//   'study'   - front and back together, Next, nothing scored: a first look.
// The front is the question's prompt side; the back is its answer, plus
// whatever the type adds (type.cardBack(q) - Japanese's kanji: readings and
// example words; else its feedbackExtra notes). A type can draw its own
// front (type.cardFront) or opt out (cards: false).
function cardFrontText(q) {
  const word = (questionType(q) || QUESTION_TYPES.word) === QUESTION_TYPES.word || q.disp === 'word';
  // Words follow the direction switch: the target word, or its meaning.
  if (word) { q.answer = vocabReversed ? q.char : (q.answerEn || q.answer); return vocabReversed ? { text: q.answerEn || q.answer, target: false } : { text: q.char, target: true }; }
  return { text: q.char, target: true };
}
function cardBackHtml(q, type) {
  if (type.cardBack) return type.cardBack(q);
  const word = type === QUESTION_TYPES.word || q.disp === 'word';
  const back = word && vocabReversed ? displayWordHtml(q.char) : escapeHtmlText(word ? (q.answerEn || q.answer) : q.answer);
  return `<div class="say-answer">${back}</div>` + answerNotesHtml(q) + (type.feedbackExtra ? type.feedbackExtra(q) : '');
}
function renderCardQuestion(q, type, ui) {
  const { charDisplay, container, promptEl } = ui;
  q.cardRated = null;
  // A question may bring its own front (q.frontHtml - Japanese's See it,
  // say it: the word's picture) and prompt (q.cardPrompt).
  if (q.frontHtml) { charDisplay.style.fontSize = ''; charDisplay.innerHTML = q.frontHtml; }
  else if (type.cardFront) type.cardFront(q, ui);
  else {
    const f = cardFrontText(q);
    charDisplay.style.fontSize = promptFontSize(f.text);
    if (f.target) charDisplay.innerHTML = displayWordHtml(f.text); else charDisplay.textContent = f.text;
  }
  promptEl.textContent = q.cardMode === 'study' ? '' : (q.cardPrompt != null ? q.cardPrompt : tx('cards.prompt'));
  const speakBtn = document.getElementById('speak-btn');
  const showBack = () => {
    revealQuestion(q);
    if (speakBtn) speakBtn.style.display = SPEECH_SUPPORTED ? 'inline-flex' : 'none';
    return `<div class="say-answer-box card-back">${cardBackHtml(q, type)}</div>`;
  };
  if (q.cardMode === 'study') {
    container.innerHTML = showBack();
    answered = true;
    finishAnswer();
    return;
  }
  // Hidden until revealed unless the front is the word itself, read forward:
  // hearing a kanji's reading, or the target word for an English front,
  // would give the answer away.
  const frontIsWord = !q.frontHtml && !type.cardFront && (type === QUESTION_TYPES.word || q.disp === 'word') && !vocabReversed;
  if (speakBtn && !frontIsWord) speakBtn.style.display = 'none';
  container.innerHTML = `<button type="button" class="start-btn say-reveal-btn" id="say-reveal-btn">${tx('say.showAnswer')}<span class="kbd-hint">${tx('drill.keySpace')}</span></button>`;
  document.getElementById('say-reveal-btn').onclick = () => {
    container.innerHTML = showBack() + '<div class="card-rate-row"></div>';
    const row = container.querySelector('.card-rate-row');
    if (soundAllowed()) speakTarget(getSpeechText(q));
    [['miss', tx('cards.miss')], ['almost', tx('cards.almost')], ['know', tx('cards.know')]].forEach(([outcome, label], idx) => {
      const btn = document.createElement('button');
      btn.className = 'opt card-rate card-' + outcome;
      btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${label}</span>`;
      btn.onclick = () => rateCard(q, type, outcome, btn);
      row.appendChild(btn);
    });
  };
}
function rateCard(q, type, outcome, btn) {
  if (answered) return;
  answered = true;
  document.querySelectorAll('#q-options .opt').forEach(b => { b.disabled = true; });
  btn.classList.add(outcome === 'miss' ? 'wrong' : 'correct');
  recordKanaResult(q, outcome !== 'miss', outcome === 'almost', false);
  q.cardRated = outcome;
  if (outcome === 'know') score++;
  // Almost (14 Nov, Andrew): half a point, not a mistake, but listed on the
  // results and back in Drill missed only.
  else if (outcome === 'almost') { score += 0.5; noteMissed(q, null, type.missedItem !== false); }
  else { wrong++; noteMissed(q, null, type.missedItem !== false); }
  finishAnswer();
}

// A word question: meaning, reversed, typed, listening, dictation or say it.
function renderWordQuestion(q, ui) {
  const { charDisplay, container, promptEl, mode } = ui;
  if (mode === 'say') {
    charDisplay.style.fontSize = promptFontSize(q.answerEn);
    charDisplay.textContent = q.answerEn;
    promptEl.textContent = tx('drill.sayIt');
    q.answer = q.char;
    renderSayQuestion(q, container, q.char);
    return;
  }

  // Which side is shown, and which side the options/answer are on.
  const askTarget = mode === 'reversed' || mode === 'type' || mode === 'dictation';
  q.answer = askTarget ? q.char : q.answerEn;

  if (mode === 'listen' || mode === 'dictation') {
    charDisplay.style.fontSize = '52px';
    renderListenPrompt(q, charDisplay, mode === 'dictation' ? tx('drill.typeWhatYouHear') : tx('drill.whatDoesItMeanHeard'));
  } else {
    const shown = askTarget ? q.answerEn : q.char;
    charDisplay.style.fontSize = promptFontSize(shown);
    charDisplay.textContent = shown;
    promptEl.textContent = mode === 'type' ? tx('drill.typeThis') : mode === 'reversed' ? tx('drill.whichIsTarget') : tx('drill.whatDoesItMean');
  }

  if (mode === 'type' || mode === 'dictation') {
    renderTypeAnswerInput(container, tx('drill.typeTargetPlaceholder'), raw => chooseTypedAnswer(raw, q));
    return;
  }
  const field = askTarget ? 'jp' : 'en';
  q.options.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = field === 'jp' ? optPtHtml(idx, o.jp) : `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${escapeHtmlText(o[field])}</span>`;
    btn.dataset.value = o[field];
    btn.onclick = () => choose(btn, o[field], q.answer, q.char);
    container.appendChild(btn);
  });
}

function finishAnswer() {
  // The word's picture once answered, if the app has one (APP.answerPicture
  // - Japanese's word pictures, 3 Dec 2026) and the page a place for it.
  { const pic = document.getElementById('q-picture'); if (pic && APP.answerPicture) pic.innerHTML = APP.answerPicture(deck[current]) || ''; }
  document.getElementById('stat-correct').textContent = score;
  document.getElementById('stat-wrong').textContent = wrong;
  const nextBtn = document.getElementById('next-btn');
  nextBtn.style.visibility = 'visible';
  nextBtn.innerHTML = (current + 1 < deck.length ? tx('drill.next') : tx('drill.seeResults')) + `<span class="kbd-hint">${tx('drill.keySpace')}</span>`;
}

// key: what Drill missed only looks the question up by (default its char
// and answer); keepItem false for questions an app rebuilds itself instead
// (Japanese's kana and kanji - see the type's missedItem).
function noteMissed(q, key, keepItem = true) {
  const missedKey = key || q.char + '|' + q.answer;
  if (!missed.includes(missedKey)) { missed.push(missedKey); if (keepItem) missedItems.push(q); }
}

function choose(btn, selectedVal, answer, char) {
  if (answered) return;
  answered = true;
  document.querySelectorAll('.opt').forEach(b => {
    b.disabled = true;
    if (b.dataset.value === answer) b.classList.add('correct');
  });
  const q = deck[current];
  const type = questionType(q) || QUESTION_TYPES.word;
  const fb = document.getElementById('q-feedback');
  const isCorrect = selectedVal === answer;
  recordKanaResult(q, isCorrect);
  revealListenWord(q);
  revealQuestion(q);
  wakeAnswerCards(q, type);
  // What follows "Correct!": the type can say (feedbackExtra - Japanese: the
  // hint, a kanji's example word, "Normally shown as"). Otherwise forward
  // questions name the word alongside the meaning, so a listening answer
  // still shows what was said, then the word's notes.
  const extra = type.feedbackExtra ? type.feedbackExtra(q)
    : ((!type.namesWord || answer === q.char) ? '' : ` — ${escapeHtmlText(q.char)}`) + answerNotesHtml(q);
  // How the right answer is shown (answerHtml - Japanese: hiragana for a
  // katakana question, small kana in Japanese answers).
  const shown = type.answerHtml ? type.answerHtml(q, answer) : escapeHtmlText(answer);
  if (isCorrect) {
    score++;
    btn.classList.add('correct');
    fb.innerHTML = tx('drill.correct') + extra;
    fb.className = 'feedback good';
  } else {
    btn.classList.add('wrong');
    fb.innerHTML = tx('drill.notQuite', { a: shown }) + extra;
    fb.className = 'feedback bad';
    wrong++;
    // Noted by the question's own char|answer, whichever way it was asked
    // (12 Nov 2026: a reversed question - romaji → かな, English → Portuguese
    // - passed its char as the answer, so it was noted as あ|あ, which Drill
    // missed only couldn't find: an empty drill, 0 of 0, NaN%).
    noteMissed(q, null, type.missedItem !== false);
  }
  finishAnswer();
}

// ---------- Typed answers ----------------------------------------------------
// How a typed answer is compared is the language's business (LANG.normalise,
// LANG.compareTyped - for Portuguese: case, punctuation, accents, the article,
// the Brazilian form; see lang/pt.js). What the learner then sees, and how
// the score moves, is the same for every language and stays here.
// The forms a question accepts: the answer, any "a / b" part, alternatives,
// and the Brazilian form (which counts, with a note).
function acceptedForms(q) {
  const forms = [];
  const add = (s, kind) => {
    if (!s) return;
    String(s).split(/\s*\/\s*/).forEach(part => {
      const n = LANG.normalise(part);
      if (n) forms.push({ form: n, kind });
    });
  };
  add(q.expect || q.char, 'main');
  (q.alt || []).forEach(a => add(a, 'main'));
  add(q.br, 'brazil');
  return forms;
}
function chooseTypedAnswer(rawInput, q) {
  if (answered) return;
  answered = true;
  const input = document.getElementById('type-answer-input');
  const submitBtn = document.getElementById('type-answer-submit');
  if (input) input.disabled = true;
  if (submitBtn) submitBtn.disabled = true;
  // match: { kind, accentSlip, noArticle, form } or null; wrongArticle: the
  // form with the right article, when only the article was wrong.
  let { match, wrongArticle } = LANG.compareTyped(acceptedForms(q), rawInput);
  // An accent "slip" that spells another word or form isn't a slip (23 Dec
  // 2026, the review: falamos for falámos is "we speak" for "we spoke"; avó
  // for avô a grandmother). APP.realForms: every word and form the app knows,
  // normalised - a language with no accents leaves it out.
  let otherWord = '';
  if (match && match.accentSlip && APP.realForms && APP.realForms().has(LANG.normalise(rawInput))) { otherWord = LANG.normalise(rawInput); match = null; }
  const strict = !!appSettings.strictAccents;
  const isCorrect = !!match && !(match.accentSlip && strict);
  if (input) input.classList.add(isCorrect ? 'correct' : 'wrong');
  const contextCard = document.getElementById('q-context-card');
  const contextCardBody = document.getElementById('q-context-card-body');
  if (contextCard && contextCardBody && contextCardBody.innerHTML.trim()) contextCard.style.display = 'block';

  const notes = [];
  if (match && match.accentSlip) notes.push(tx('typed.watchAccents', { w: escapeHtmlText(match.form) }));
  if (match && match.kind === 'brazil') notes.push(tx('typed.brazilianForm', { w: escapeHtmlText(q.expect || q.char) }));
  if (match && match.noArticle && !match.accentSlip) notes.push(tx('typed.rememberArticle', { w: escapeHtmlText(match.form) }));
  if (wrongArticle) notes.push(tx('typed.checkArticle', { w: escapeHtmlText(wrongArticle) }));
  if (otherWord) notes.push(tx('typed.otherWord', { w: escapeHtmlText(otherWord) }));
  const noteHtml = notes.map(n => `<div class="feedback-standard-note">${n}</div>`).join('');

  recordKanaResult(q, isCorrect, !!(match && match.accentSlip), true);
  revealListenWord(q);
  revealQuestion(q);
  const fb = document.getElementById('q-feedback');
  if (isCorrect) {
    score++;
    fb.innerHTML = tx('drill.correct') + (q.answerEn ? ` (${escapeHtmlText(q.answerEn)})` : '') + noteHtml + (match.kind === 'brazil' ? '' : answerNotesHtml(q));
    fb.className = 'feedback good';
  } else {
    wrong++;
    fb.innerHTML = tx('drill.notQuite', { a: escapeHtmlText(q.expect || q.char) }) + ` (${escapeHtmlText(q.answerEn)})` + noteHtml + answerNotesHtml(q);
    fb.className = 'feedback bad';
    noteMissed(q);
  }
  finishAnswer();
}

function nextQuestion() { current++; renderQuestion(); }

function showResults() {
  clearDrillSession();
  // Study scores nothing, so there's nothing to show: back where it began.
  if (deck.length && deck.every(q => q.cardMode === 'study')) { navBack(); return; }
  showScreen('results');
  const total = deck.length;
  const pct = Math.round((score / total) * 100);
  const msg = pct === 100 ? tx('results.perfect') : pct >= 80 ? tx('results.great') : pct >= 60 ? tx('results.gettingThere') : tx('results.keepDrilling');
  document.getElementById('res-score').textContent = score + '/' + total;
  document.getElementById('res-msg').textContent = msg + ' (' + pct + '%)' + (hints > 0 ? ' · ' + tx('results.hintsUsed', { n: hints }) : '');
  const missedEl = document.getElementById('res-missed');
  const missedBtn = document.getElementById('res-missed-btn');
  const missedLabel = document.getElementById('res-missed-label');
  const almostN = deck.filter(q => q.cardRated === 'almost').length;
  if (missed.length > 0) {
    // Only Almosts (flashcards): still no mistakes, said with the count.
    missedLabel.innerHTML = wrong === 0 && almostN ? `<div class="no-missed">${tx('results.noMistakes')}</div>` + tx('results.almostN', { n: almostN }) : tx('results.focusOn');
    // missed entries are "char|answer" composites (see choose()) - display
    // only the char portion, same visual as before.
    const missedChars = missed.map(k => k.split('|')[0]);
    // 18 Dec 2026: each missed word as a small card, word over meaning, tap
    // to hear it (was one long line of large letters, broken mid-word).
    const byChar = {};
    missedItems.forEach(q => { if (q && q.char !== undefined && !byChar[q.char]) byChar[q.char] = q; });
    missedEl.innerHTML = '<div class="missed-list">' + missedChars.map((c, i) => {
      const q = byChar[c], m = q && (q.answerEn || q.en);
      return `<button type="button" class="missed-chip" data-i="${i}"><span class="missed-chip-w">${displayWordHtml(c)}</span>${m && m !== c ? `<span class="missed-chip-m">${escapeHtmlText(m)}</span>` : ''}</button>`;
    }).join('') + '</div>';
    missedEl.querySelectorAll('.missed-chip').forEach(b => { b.onclick = () => { const c = missedChars[+b.dataset.i], q = byChar[c]; speakTarget(q ? getSpeechText(q) : c); }; });
    // 2026-11-08 (Andrew): one results screen for every app - Japanese's
    // "Drill missed only", with the missed items separated by dots.
    missedBtn.textContent = tx('results.drillMissed');
    missedBtn.style.display = 'block';
  } else {
    missedLabel.textContent = '';
    missedEl.innerHTML = `<div class="no-missed">${tx('results.noMistakes')}</div>`;
    missedBtn.style.display = 'none';
  }
}

// Collections is the default landing view for Vocab now that Read has
// retired - see setMatchLevel/showMatchSettings.
let currentMatchLevel = 'theme';



// An app with level pills of its own (APP.matchLevel - Japanese's L1/L2,
// L3, L4, Untaught, Tourist): pick turns a tap into the level to show (or
// null: nothing to show - a switched-off page, or Grammar, its own tab);
// pills lights them; lists are the levels shown as a list of word lists.
function setMatchLevel(level) {
  const ML = APP.matchLevel;
  if (ML) { level = ML.pick(level); if (level === null) return; }
  currentMatchLevel = level;
  document.querySelectorAll('#vocab-level-filter-row [data-section]').forEach(p => p.classList.toggle('active', p.dataset.section === level));
  document.getElementById('level-pill-theme').classList.toggle('active', level === 'theme');
  const randomPill = document.getElementById('level-pill-random');
  if (randomPill) randomPill.classList.toggle('active', level === 'random');
  if (ML && ML.pills) ML.pills(level);
  document.getElementById('vocab-level-filter-row').classList.toggle('showing-theme-colours', level === 'theme');
  const optRow = document.getElementById('vocab-optional-filter-row');
  if (optRow) optRow.classList.toggle('showing-theme-colours', level === 'theme');
    // Extra tiers of vocabulary (the Japanese app's Untaught and Andrew lists)
    // reuse this same generic list view: a category with the right level in
    // VOCAB shows up automatically, no hand-built card needed.
  document.getElementById('match-vocab-view').style.display = (SECTION_KEYS.includes(level) || (ML && ML.lists.includes(level))) ? 'flex' : 'none';
  document.getElementById('match-theme-view').style.display = level === 'theme' ? 'flex' : 'none';
  document.getElementById('match-random-view').style.display = level === 'random' ? 'flex' : 'none';
  // An app's own views beside the lists (APP.matchViews - Japanese's
  // Pictures pill): its view and pill shown when it's the level.
  const views = APP.matchViews || {};
  Object.entries(views).forEach(([k, v]) => {
    const el = document.getElementById(v.view); if (el) el.style.display = level === k ? 'flex' : 'none';
    const pill = document.getElementById(v.pill); if (pill) pill.classList.toggle('active', level === k);
  });
  if (views[level]) { if (views[level].onShow) views[level].onShow(); return; }
  if (level === 'theme') refreshThemeCategorySwatches();
  if (level === 'theme') return;
  if (level === 'random') { refreshRandomView(); return; }
  buildMatchCategoryList();
}

// Builds one real, permanent category tile - the ".match-card-select"
// white-text style Materials cards have always used (group name, chars,
// word count, confidence swatch), as opposed to the plain gold-link
// ".vocab-ref-card" style used for reference/notes/TEST links. Shared by
// both real VOCAB categories and promoted THEMES keys (2026-08-31) - this
// used to be inline inside the Object.keys(VOCAB).forEach below, only ever
// called for VOCAB keys; extracted so promoted theme cards (Stations,
// Accommodation, Emergency, Food & drink, Shopping, Signage, Service &
// shop ops) render identically instead of keeping their old gold-link
// TEST styling. resolveVocabCategory/getCategoryAverageScore already work
// generically for a THEMES key (see resolveVocabCategory's THEME_CACHE
// branch), so this needed zero special-casing beyond checking THEMES[key]
// to decide the label/chars source and the click handler.
function buildCategoryTile(key) {
  const isTheme = !!THEMES[key];
  const v = isTheme ? THEMES[key] : VOCAB[key];
  const card = document.createElement('div');
  card.className = 'match-card-select cat-tile';
  card.dataset.key = key;
  // resolveVocabCategory here too (not raw v.items) - so a category using
  // includeItems, or a theme pooling several categories, shows an accurate
  // total count and an accurate spread. Read once and reused for both the
  // count text and the bar, rather than resolving twice.
  const resolvedItems = resolveVocabCategory(key).items;
  const resolvedCount = resolvedItems.length;
  const countText = v.note ? `${v.note} — ${tx('groups.nWordsAlways', { n: resolvedCount })}` : tx('groups.nWordsAlways', { n: resolvedCount });
  const counts = getCategoryBandCounts(resolvedItems);
  card.innerHTML = `
    <div class="cat-tile-top">
      <div class="group-name">${v.label}</div>
      <div class="group-count">${countText}</div>
    </div>
    <div class="cat-bar" title="Tap to include words you haven't drilled yet"></div>
  `;
  // TRIAL (2026-09-22): per-tile confidence spread bar, replacing the old
  // single-colour .cat-swatch average blob on this screen. showUntested is
  // local to this one tile's closure, not appSettings/localStorage - a
  // deliberate choice while trying the design out: each tile starts
  // tested-only and forgets its state the moment the list is rebuilt
  // (leaving the screen and coming back), rather than adding a persisted
  // setting for something that might not stick around. Per-tile rather
  // than one global switch (see getCategoryBandCounts comment above) -
  // tapping one category's bar only ever redraws that bar, never the rest
  // of the list.
  const barEl = card.querySelector('.cat-bar');
  let showUntested = false;
  renderCategoryBar(barEl, counts, showUntested);
  barEl.onclick = (e) => {
    e.stopPropagation(); // don't also trigger the card's own onclick below
    showUntested = !showUntested;
    renderCategoryBar(barEl, counts, showUntested);
  };
  // Every THEMES key routes through showVocabTileSelection (resolved via
  // getThemePool, always hasReference:true in the THEME_CACHE wrapper) -
  // raw THEMES entries don't carry their own hasReference flag, so check
  // isTheme first rather than reading v.hasReference for them.
  if (isTheme || v.hasReference) {
    card.onclick = () => showVocabTileSelection(key);
  } else {
    card.onclick = () => startVocabReadingDeck(v.items, key);
  }
  return card;
}

function buildMatchCategoryList() {
  const container = document.getElementById('match-category-list');
  container.innerHTML = '';
  // An app's own levels list themselves (APP.matchLevel.list).
  if (APP.matchLevel && APP.matchLevel.lists.includes(currentMatchLevel)) { APP.matchLevel.list(container, currentMatchLevel); return; }
  if (!SECTION_KEYS.includes(currentMatchLevel)) return;
  // Topic pills (Portuguese build): the categories whose section matches the
  // pill, in vocab.js order, then any private word lists for that section
  // (a private list with no section goes under the last pill).
  const sectionOf = key => VOCAB[key].section && SECTION_KEYS.includes(VOCAB[key].section) ? VOCAB[key].section : SECTION_KEYS[SECTION_KEYS.length - 1];
  Object.keys(VOCAB).forEach(key => {
    if (VOCAB[key].privatePack || VOCAB[key].standaloneCard === false) return;
    if (sectionOf(key) !== currentMatchLevel) return;
    container.appendChild(buildCategoryTile(key));
  });
  const privateHere = PRIVATE_VOCAB_KEYS.filter(key => sectionOf(key) === currentMatchLevel);
  if (privateHere.length) {
    container.appendChild(document.createElement('div')).className = 'section-divider';
    privateHere.forEach(key => container.appendChild(buildCategoryTile(key)));
  }
}


// Where the vocab-reference screen's Back button returns to - reference
// screens can be opened from more than one place, so this can't be hardcoded.
let vocabRefBackTarget = 'match-settings';
function closeVocabReference() {
  // An app can send a reference page back somewhere special (APP.refBack, Japanese: the grammar notes).
  const back = APP.refBack ? APP.refBack(vocabRefBackTarget) : null;
  if (back) { back(); return; }
  showScreen(vocabRefBackTarget);
}




















































































































function showMatchSettings() {
  showScreen('match-settings');
}

// The word-list tab goes back to whichever of the word lists or an extra
// pill's screen (Verbs, for Portuguese) was last open.
var lastVocabRoot = 'match-settings';
function tryResumeMatch() {
  const sc = APP.screens[lastVocabRoot];
  if (lastVocabRoot !== 'match-settings' && sc && sc.open) sc.open(); else showMatchSettings();
}


function buildVocabReadingDeck(items, groupKey, distractorPool) {
  // See the WEIGHTED RANDOM SELECTION and DECAY entries above kanaScoreClass -
  // weaker, never-drilled, and stale items come up more often than
  // well-known, recently-practiced ones, rather than every item in the pool
  // having identical odds.
  const pool = weightedSampleWithoutReplacement([...items], 20, item => selectionWeight(decayedScore(kanaScores[item.jp + '|' + item.en])));
  // distractorPool (2026-09-22) - defaults to items (unchanged behaviour
  // for every existing caller), but Weakest 20/Untested 20 pass the WHOLE
  // vocab pool here instead: items itself is deliberately narrowed to just
  // the weakest/untested words, and drawing wrong-answer options from that
  // same narrow set would be the "1 search match, no wrong options" bug
  // from earlier this session all over again, just triggered by a small
  // filtered pool instead of a small search result.
  const pickFrom = distractorPool || items;
  return pool.map(item => buildWordQuestion(item, pickFrom, groupKey));
}

// One word question - used by tile selection and the random decks alike.
// Options carry both sides; renderQuestion decides which side is asked.
// A language's words can make their own questions (the word type's build -
// Japanese: the answer is the reading, with "also written" and the kanji
// reading breakdown).
function buildWordQuestion(item, pool, groupKey) {
  if (QUESTION_TYPES.word.build) return QUESTION_TYPES.word.build(item, pool, groupKey);
  const distractorItems = pickDistractorItems(pool, item, 3);
  const allItems = shuffle([item, ...distractorItems]);
  return {
    char: item.jp,
    answer: item.en,
    answerEn: item.en,
    disp: 'word',
    groupKey: groupKey,
    cat: item.cat,
    options: allItems.map(w => ({ en: w.en, jp: w.jp })),
    hint: item.en,
    br: item.br,
    alt: item.alt,
    note: item.note,
    seenAs: item.seenAs,
    source: item.source,
    speakAs: item.speakAs,
    opp: item.opp,
    // An app's own note on the word, shown once answered (APP.wordNote -
    // Portuguese: an adjective's forms, 16 Nov 2026).
    ...(APP.wordNote && APP.wordNote(item) ? { wordNote: APP.wordNote(item) } : {}),
  };
}

function startVocabReadingDeck(items, groupKey, distractorPool) {
  lastSettingsScreen = 'match-settings';
  lastDeckBuilder = () => buildVocabReadingDeck(items, groupKey, distractorPool);
  deck = buildVocabReadingDeck(items, groupKey, distractorPool);
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}

// Pulled out of startRandomMatchEverything so the "All vocabulary" card on
// the Themes screen can compute its confidence swatch from the exact same
// pool the drill itself draws its 20 from, rather than a second copy of
// "every category" that could quietly drift out of sync with it.
function getAllVocabPool() {
  // Now routed through scanVocabByTag too (2026-08-27), same as
  // startRandomMatch above - keeps exactly one implementation of "walk
  // every category, respect itemTierVisible" instead of two near-
  // identical copies. The empty array `[]` as the query is deliberate:
  // tagQueryMatches's AND check is `required.every(...)`, and .every() on
  // an empty array is vacuously true, so every item with any tags at all
  // matches - which is every item, since 100% of words carry at least one
  // tag (see the full-coverage pass above VOCAB). No special "match
  // everything" case needed in tagQueryMatches itself.
  return scanVocabByTag([]);
}

// Mirrors the optional-tier tag checks in itemTierVisible, but as a fixed
// rule rather than one that moves with Settings - kept in step with
// itemTierVisible by hand if a new tier is ever added there.
function isOptionalTierItem(item) {
  const tags = item.tags || [];
  return (APP.tiers || []).some(t => t.when(tags));
}

// "All vocabulary" on the Themes screen is meant to be exactly that - the
// standard content - regardless of whatever optional tiers happen to be
// switched on in Settings. (Not applied to getWeakestVocabItems /
// getUntestedVocabItems below - those are about YOUR weak and untested words,
// which should include anything you've genuinely been drilling.)
function getCoreVocabPool() {
  return quickDrillPool().filter(item => !isOptionalTierItem(item));
}
// What the quick drills draw on: every word, or an app with lessons' taught
// ones (core/lessons.js).
function quickDrillPool() {
  const all = getAllVocabPool();
  return typeof lessonInPlay === 'function' ? all.filter(lessonInPlay) : all;
}

function startRandomMatchEverything() {
  // Wrong answers come from every word, so two taught words still make a question.
  startVocabReadingDeck(getCoreVocabPool(), 'random-everything', typeof lessonInPlay === 'function' ? getAllVocabPool() : undefined);
}

// The 20 lowest-scoring words that have actually been drilled at least
// once - untested words are deliberately excluded here (they're their own
// separate card, getUntestedVocabItems below) rather than folded in as
// "worse than the worst tested score", so the two cards never overlap.
// A harder, deterministic version of the same soft weighting
// startRandomMatchEverything's own draw already applies via selectionWeight
// - sorted-and-sliced instead of randomly biased, so "weakest" is a
// guarantee, not just a likelihood.
function getWeakestVocabItems(n) {
  const scored = quickDrillPool()
    .map(item => {
      const entry = kanaScores[item.jp + '|' + item.en];
      return entry ? { item, score: displayScore(entry) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score);
  return scored.slice(0, n).map(x => x.item);
}

// Every word with no kanaScores entry at all - not "worst score", genuinely
// never answered once. Handed to buildVocabReadingDeck's own weighted
// sampler unsliced: every item here gets the identical undrilled weight
// (see selectionWeight's undefined-score floor), so its weighted draw is
// already an unbiased random 20 among them - no separate sampling needed.
function getUntestedVocabItems() {
  return quickDrillPool().filter(item => !(item.jp + '|' + item.en in kanaScores));
}

// Both guard against an empty pool (everything drilled at least once, for
// Untested - or, in principle, nothing drilled yet at all, for Weakest) by
// simply not starting a drill with nothing in it, rather than launching a
// broken empty deck. Not expected to come up for a while on a real course,
// but cheap to guard against either way.
function startWeakestVocab() {
  const items = getWeakestVocabItems(20);
  if (!items.length) return;
  startVocabReadingDeck(items, 'weakest-vocab', getAllVocabPool());
}
function startUntestedVocab() {
  // An app can choose its own untested words (Japanese: twenty, taught words
  // first) - APP.pickUntested - and then Drill again picks a fresh set.
  const pick = APP.pickUntested || getUntestedVocabItems;
  const items = pick();
  if (!items.length) return;
  startVocabReadingDeck(items, 'untested-vocab', getAllVocabPool());
  if (APP.pickUntested) lastDeckBuilder = () => buildVocabReadingDeck(pick(), 'untested-vocab', getAllVocabPool());
}



































// Typing / saying in verb and contraction drills follow their own switches
// (Verbs and Grammar screens share them), captured when the drill starts.
let grammarTypeModeActive = false;
let grammarSayModeActive = false;

// ---------- Say it out loud (2026-10-11) ----------
// No options and nothing to type: the prompt is shown, you say the answer
// out loud, tap "Show answer" (or Space) to see and hear it, then mark
// yourself - 1 / "Got it" or 2 / "Not this time". The point is speaking-
// speed recall without spelling getting in the way; the mark you give is
// scored exactly like a right or wrong answer.
function renderSayQuestion(q, container, expectText) {
  const speakBtn = document.getElementById('speak-btn');
  if (speakBtn) speakBtn.style.display = 'none'; // it would say the answer
  container.innerHTML = `<button type="button" class="start-btn say-reveal-btn" id="say-reveal-btn">${tx('say.showAnswer')}<span class="kbd-hint">${tx('drill.keySpace')}</span></button>`;
  document.getElementById('say-reveal-btn').onclick = () => revealSayAnswer(q, container, expectText);
}
function revealSayAnswer(q, container, expectText) {
  revealQuestion(q);
  // The answer goes above the two marking buttons (inside the options grid),
  // so your eye lands on it before you mark yourself.
  container.innerHTML = `<div class="say-answer-box"><div class="say-answer">${escapeHtmlText(expectText)}</div>` +
    (q.alt && q.alt.length ? `<div class="feedback-standard-note">${tx('say.also', { w: escapeHtmlText(q.alt.join(' / ')) })}</div>` : '') +
    answerNotesHtml(q) + '</div>';
  if (soundAllowed()) speakTarget(getSpeechText(q));
  [[tx('say.gotIt'), true], [tx('say.notThisTime'), false]].forEach(([label, ok], idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt say-mark ' + (ok ? 'say-yes' : 'say-no');
    btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${label}</span>`;
    btn.onclick = () => markSayAnswer(q, ok, btn);
    container.appendChild(btn);
  });
}
function markSayAnswer(q, ok, btn) {
  if (answered) return;
  answered = true;
  document.querySelectorAll('#q-options .opt').forEach(b => { b.disabled = true; });
  btn.classList.add(ok ? 'correct' : 'wrong');
  recordKanaResult(q, ok, false, true);
  if (ok) score++;
  else { wrong++; noteMissed(q); }
  finishAnswer();
}

// The verb, contraction, number and time types draw here: their own prompt,
// then choice, type it or say it.
function renderGrammarQuestion(q, charDisplay, container, promptEl) {
  const type = questionType(q);
  type.prompt(q, charDisplay, promptEl);
  // answerMode is fixed on the question when the deck is built (numbers and
  // times); verb / contraction decks follow the switches captured at start.
  const answerMode = q.answerMode || (grammarSayModeActive ? 'say' : grammarTypeModeActive ? 'type' : 'choice');
  if (answerMode === 'say') {
    renderSayQuestion(q, container, q.expect);
    return;
  }
  if (answerMode === 'type') {
    renderTypeAnswerInput(container, tx('drill.typeFormPlaceholder'), raw => chooseTypedAnswer(raw, q));
    return;
  }
  container.classList.toggle('long-options', !!type.longOptions);
  q.options.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = optPtHtml(idx, o.jp);
    btn.dataset.value = o.jp;
    btn.onclick = () => choose(btn, o.jp, q.answer, q.char);
    container.appendChild(btn);
  });
}
