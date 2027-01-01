// Português Drill - Portuguese: the Números screen - number and time challenges and look-ups
// (the words themselves come from LANG).
// Split out of app.js on 2026-11-07 (refactor step 6); code unchanged.

// =============================================================================
// NUMBERS & TIMES (Portuguese build, 2026-10-11)
// The Japanese build's Numbers section, rebuilt for Portuguese: random numbers
// and times to read (generated fresh every round, so never the same twice),
// plus look-up tools for any number or time. No currency converter.
// =============================================================================
// The Portuguese for numbers (numberToWords, belowThousand, the Brazilian
// teens, Portugal's 10 000 grouping) is in lang/pt.js (2026-11-06).
function pickChallengeNumber() {
  const r = Math.random();
  if (r < 0.25) return Math.floor(Math.random() * 100);           // 0-99: the building blocks
  if (r < 0.55) return Math.floor(Math.random() * 900) + 100;     // 100-999
  if (r < 0.92) return Math.floor(Math.random() * 9000) + 1000;   // years, prices, addresses
  return Math.floor(Math.random() * 90000) + 10000;
}
// Wrong options as a square (23 Dec 2026, from the review: each wrong option
// was the answer with one digit changed, so the answer was the one most like
// the others, and a script picking that alone scored 93%). Two changes are
// made, each alone and both together - n, A, B, AB - so every option is one
// change from two others and none stands out.
function numberDistractors(n) {
  const s = String(n);
  const digitChange = i => {
    const d = +s[i], ds = shuffle([1, -1, 2, -2]).map(x => d + x).filter(nd => nd >= 0 && nd <= 9 && !(i === 0 && nd === 0 && s.length > 1));
    return ds.length ? (x => { const t = String(x).padStart(s.length, '0'); return +(t.slice(0, i) + ds[0] + t.slice(i + 1)); }) : null;
  };
  const changes = [];
  for (let i = 0; i < s.length; i++) { const f = digitChange(i); if (f) changes.push(f); }
  if (n < 100) changes.push(x => x + 10);   // treze / vinte e três, nove / dezanove
  for (let tries = 0; tries < 20 && changes.length >= 2; tries++) {
    const [fa, fb] = shuffle(changes.slice()).slice(0, 2);
    const A = fa(n), B = fb(n), AB = fb(A);
    if (new Set([n, A, B, AB]).size === 4 && [A, B, AB].every(x => x >= 0 && x < 100000)) return shuffle([A, B, AB]);
  }
  const out = new Set();
  while (out.size < 3) { const c = Math.floor(Math.random() * 100); if (c !== n) out.add(c); }
  return [...out];
}

// ---------- Times ----------
// Everyday style (12-hour, as you'd say it): São duas e dez, É uma menos um
// quarto, ao meio-dia, por volta das três e meia da tarde.
// Timetable style (24-hour, stations and opening hours): às quinze e quarenta.
const TIME_FRAMES = {
  none: { en: '', label: 'it is' },
  at: { en: 'at ', label: 'at' },
  until: { en: 'until ', label: 'until' },
  from: { en: 'from ', label: 'from' },
  around: { en: 'around ', label: 'around' },
};
// The Portuguese for times (timeToWords and its helpers) is in lang/pt.js.
function formatTimeShown(h24, m, frame, style) {
  const mm = String(m).padStart(2, '0');
  let t;
  if (style === 'timetable') t = String(h24).padStart(2, '0') + ':' + mm;
  else {
    const h12 = h24 % 12 || 12;
    t = h12 + ':' + mm + (h24 === 12 && m === 0 ? ' (midday)' : h24 === 0 && m === 0 ? ' (midnight)' : h24 < 12 ? ' am' : ' pm');
  }
  return (TIME_FRAMES[frame].en ? TIME_FRAMES[frame].en : '') + t;
}
function pickTimeMinute() {
  return Math.random() < 0.75 ? [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][Math.floor(Math.random() * 12)] : Math.floor(Math.random() * 60);
}
function pickTimeFrame() {
  const r = Math.random();
  return r < 0.35 ? 'none' : r < 0.6 ? 'at' : r < 0.75 ? 'around' : r < 0.88 ? 'until' : 'from';
}
// A square, as the numbers (23 Dec 2026): two of hour, minutes, morning /
// afternoon and the join (at / until / from / around), alone and together.
function timeDistractors(t) {
  const words = d => LANG.timeToWords((d.h + 24) % 24, (d.m + 60) % 60, d.frame, t.style);
  const both = d => ({ jp: words(d), fig: formatTimeShown((d.h + 24) % 24, (d.m + 60) % 60, d.frame, t.style) });
  const dims = [
    d => ({ ...d, h: d.h + (Math.random() < 0.5 ? 1 : -1) }),
    d => ({ ...d, m: d.m + [5, -5, 10, 30][Math.floor(Math.random() * 4)] }),
    d => ({ ...d, h: d.h + 12 }),
    d => ({ ...d, frame: shuffle(Object.keys(TIME_FRAMES).filter(f => f !== d.frame))[0] }),
  ];
  const ans = words(t);
  for (let tries = 0; tries < 30; tries++) {
    const [fa, fb] = shuffle(dims.slice()).slice(0, 2);
    const A = fa(t), B = fb(t), AB = { ...A };
    ['h', 'm', 'frame'].forEach(k => { if (B[k] !== t[k]) AB[k] = B[k]; });
    const out = [A, B, AB].map(words);
    if (new Set(out.concat(ans)).size === 4) return [A, B, AB].map(both);
  }
  return [dims[0](t), dims[1](t), dims[3](t)].map(both);
}

// ---------- Questions ----------
function numbersAnswerMode() {
  return appSettings.numbersSay ? 'say' : 'choice';
}
function numberQuestion(n) {
  const words = LANG.numberToWords(n);
  const br = LANG.numberToBrazilian(words);
  return {
    disp: 'number',
    char: LANG.formatNumber(n),
    expect: words,
    alt: [],
    br: br !== words ? br : '',
    answer: words,
    answerEn: String(n),
    promptHtml: tx('numbers.howNumber'),
    options: shuffle([n, ...numberDistractors(n)]).map(x => ({ jp: LANG.numberToWords(x), fig: LANG.formatNumber(x) })),
    scoreKey: 'numbers-consistency',
    groupKey: 'numbers',
    speakAs: words,
    note: '',
    answerMode: numbersAnswerMode(),
  };
}
function timeQuestion(t) {
  const words = LANG.timeToWords(t.h, t.m, t.frame, t.style);
  return {
    disp: 'time',
    char: formatTimeShown(t.h, t.m, t.frame, t.style),
    expect: words,
    alt: [],
    answer: words,
    answerEn: formatTimeShown(t.h, t.m, t.frame, t.style),
    promptHtml: t.style === 'timetable' ? tx('numbers.howTimetable') : tx('numbers.howTime'),
    options: shuffle([{ jp: words, fig: formatTimeShown(t.h, t.m, t.frame, t.style) }, ...timeDistractors(t)]),
    scoreKey: 'times-consistency',
    groupKey: 'times',
    speakAs: words,
    note: t.style === 'everyday' && t.m > 30 && t.m % 5 === 0 ? tx('numbers.menosNote') : '',
    answerMode: numbersAnswerMode(),
  };
}
function buildNumberDeck() {
  const nums = new Set();
  while (nums.size < 10) nums.add(pickChallengeNumber());
  return [...nums].map(numberQuestion);
}
function buildTimeDeck() {
  const seen = new Set(), out = [];
  while (out.length < 10) {
    const style = Math.random() < 0.7 ? 'everyday' : 'timetable';
    const t = { h: Math.floor(Math.random() * 24), m: pickTimeMinute(), frame: pickTimeFrame(), style };
    const key = LANG.timeToWords(t.h, t.m, t.frame, t.style);
    if (seen.has(key)) continue;
    seen.add(key); out.push(timeQuestion(t));
  }
  return out;
}
// ---------- The other way (17 Dec 2026, Andrew) ----------
// The Portuguese, read (listen = false) or heard (listen = true), and the
// figure to pick. Scored apart from Reading numbers / times. The wrong
// figures are the reading drills' near misses (a digit, an hour, five
// minutes, até / a partir de / por volta de); one whose Portuguese is the
// same as the answer's (2:10 am and pm, said everyday) is never offered.
function numberBackQuestion(n, listen) {
  const words = LANG.numberToWords(n), says = {};
  const fig = x => { const f = LANG.formatNumber(x); says[f] = LANG.numberToWords(x); return f; };
  return {
    disp: 'numback', groupKey: 'numbers', listen, char: words, words,
    answer: LANG.formatNumber(n),
    options: shuffle([n, ...numberDistractors(n)]).map(fig), says,
    scoreKey: listen ? 'numbers-listen-consistency' : 'numbers-pt-consistency',
  };
}
function timeBackQuestion(t, listen) {
  const words = LANG.timeToWords(t.h, t.m, t.frame, t.style);
  const fig = (h, m, f) => formatTimeShown((h + 24) % 24, (m + 60) % 60, f, t.style);
  const says = { [fig(t.h, t.m, t.frame)]: words };
  const seen = new Set([words]), fs = new Set([fig(t.h, t.m, t.frame)]), wrong = [];
  const add = (h, m, f) => {
    const w = LANG.timeToWords((h + 24) % 24, (m + 60) % 60, f, t.style), x = fig(h, m, f);
    if (seen.has(w) || fs.has(x)) return;
    seen.add(w); fs.add(x); wrong.push(x); says[x] = w;
  };
  const otherFrames = shuffle(Object.keys(TIME_FRAMES).filter(f => f !== t.frame));
  const tries = shuffle([[t.h + 1, t.m, t.frame], [t.h - 1, t.m, t.frame], [t.h, t.m + 5, t.frame], [t.h, t.m - 5, t.frame],
    [t.h, t.m + 10, t.frame], [t.h + 12, t.m, t.frame], [t.h, t.m, otherFrames[0]]]);
  tries.sort((a, b) => (b[2] !== t.frame) - (a[2] !== t.frame));   // keep one "other join" in
  tries.forEach(([h, m, f]) => { if (wrong.length < 3) add(h, m, f); });
  otherFrames.slice(1).forEach(f => { if (wrong.length < 3) add(t.h, t.m, f); });
  return {
    disp: 'timeback', groupKey: 'times', listen, char: words, words,
    answer: fig(t.h, t.m, t.frame),
    options: shuffle([fig(t.h, t.m, t.frame), ...wrong.slice(0, 3)]), says,
    scoreKey: listen ? 'times-listen-consistency' : 'times-pt-consistency',
  };
}
function buildBackDeck(kind, listen) {
  if (kind === 'number') {
    const nums = new Set();
    while (nums.size < 10) nums.add(pickChallengeNumber());
    return [...nums].map(n => numberBackQuestion(n, listen));
  }
  const seen = new Set(), out = [];
  while (out.length < 10) {
    const style = Math.random() < 0.7 ? 'everyday' : 'timetable';
    const t = { h: Math.floor(Math.random() * 24), m: pickTimeMinute(), frame: pickTimeFrame(), style };
    const key = LANG.timeToWords(t.h, t.m, t.frame, t.style);
    if (seen.has(key)) continue;
    seen.add(key); out.push(timeBackQuestion(t, listen));
  }
  return out;
}
function startBackChallenge(kind, listen) {
  lastSettingsScreen = 'numbers';
  startDrill(buildBackDeck(kind, listen), () => buildBackDeck(kind, listen));
}
['numback', 'timeback'].forEach(id => registerQuestionType({
  id, scoring: 'consistency', longOptions: true,
  badge: q => (id === 'numback' ? tx('numbers.badgeNumbers') : tx('numbers.badgeTimes')) + ' · ' + (q.listen ? tx('numbers.badgeListen') : tx('numbers.badgeRead')),
  speechText: q => q.words,
  card: (q, value) => q.says && q.says[value] ? { later: q.says[value], target: true, item: { jp: q.says[value], en: value } } : null,
  render: (q, { charDisplay, container, promptEl }) => {
    const num = id === 'numback';
    if (q.listen && soundAllowed()) renderListenPrompt(q, charDisplay, num ? tx('numbers.hearNumber') : tx('numbers.hearTime'));
    else {
      charDisplay.style.fontSize = promptFontSize(q.words);
      charDisplay.textContent = q.words;
      promptEl.textContent = num ? tx('numbers.whichNumber') : tx('numbers.whichTime');
    }
    q.options.forEach((o, idx) => {
      const btn = document.createElement('button');
      btn.className = 'opt';
      btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span class="opt-rd" style="font-size:20px;">${escapeHtmlText(o)}</span>`;
      btn.dataset.value = o;
      btn.onclick = () => choose(btn, o, q.answer, q.char);
      container.appendChild(btn);
    });
  },
}));

function startNumberChallenge() { lastSettingsScreen = 'numbers'; startDrill(buildNumberDeck(), buildNumberDeck); }
function startTimeChallenge() { lastSettingsScreen = 'numbers'; startDrill(buildTimeDeck(), buildTimeDeck); }

// ---------- Numbers screen ----------
let currentNumbersSection = 'times';
let timeToolFrame = 'none', timeToolStyle = 'everyday';
function showNumbersScreen() {
  setNumbersSection(currentNumbersSection);
  populateTimeToolSelects();
  updateTimeTool();
  updateNumberTool();
  syncNumbersControls();
  showScreen('numbers');
}
function setNumbersSection(section) {
  currentNumbersSection = section;
  ['numbers', 'times'].forEach(key => {
    const el = document.getElementById('numbers-section-' + key);
    if (el) el.style.display = key === section ? 'flex' : 'none';
    const pill = document.getElementById('numbers-section-pill-' + key);
    if (pill) pill.classList.toggle('active', key === section);
  });
}
function setSingleScoreBar(id, entry) {
  const bar = document.getElementById(id);
  if (!bar) return;
  const band = confidenceBand(displayScore(entry));
  const counts = { untested: band ? 0 : 1, neg3: 0, neg2: 0, neg1: 0, neutral: 0, pos1: 0, pos2: 0, pos3: 0, pos4: 0 };
  if (band) counts[band] = 1;
  renderCategoryBar(bar, counts, true);
}
function updateNumberTimeSwatches() {
  setSingleScoreBar('numbers-score-swatch', kanaScores['numbers-consistency']);
  setSingleScoreBar('times-score-swatch', kanaScores['times-consistency']);
  ['numbers-pt', 'numbers-listen', 'times-pt', 'times-listen'].forEach(k => setSingleScoreBar(k + '-score-swatch', kanaScores[k + '-consistency']));
}
function syncNumbersControls() {
  updateNumberTimeSwatches();
  ['numbers-say-card', 'numbers-say-card-2'].forEach(id => {
    const say = document.getElementById(id);
    if (say) say.classList.toggle('selected', !!appSettings.numbersSay);
  });
}
function toggleNumbersSay() {
  appSettings.numbersSay = !appSettings.numbersSay;
  saveSettings();
  syncNumbersControls();
}
function updateNumberTool() {
  const input = document.getElementById('number-tool-input');
  const output = document.getElementById('number-tool-output');
  if (!input || !output) return;
  const raw = input.value;
  if (raw === '') { output.innerHTML = ''; return; }
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 0 || n > 999999) { output.innerHTML = `<span class="tool-sub">${tx('numbers.enterRange')}</span>`; return; }
  const words = LANG.numberToWords(n), br = LANG.numberToBrazilian(words);
  output.innerHTML = `<span class="tool-pt" data-say="${escapeHtmlText(words)}">${escapeHtmlText(words)}</span>` +
    (br !== words ? `<span class="tool-sub">${tx('tiles.brazil', { w: escapeHtmlText(br) })}</span>` : '');
  output.querySelector('.tool-pt').onclick = e => speakTarget(e.currentTarget.dataset.say);
}
function populateTimeToolSelects() {
  const hourSel = document.getElementById('time-tool-hour');
  const minSel = document.getElementById('time-tool-minute');
  if (!hourSel || !minSel || hourSel.options.length) return;
  for (let h = 0; h < 24; h++) hourSel.add(new Option(String(h).padStart(2, '0'), String(h)));
  for (let m = 0; m < 60; m++) minSel.add(new Option(String(m).padStart(2, '0'), String(m)));
  resetTimeToolToNow();
}
function resetTimeToolToNow() {
  const now = new Date();
  const hourSel = document.getElementById('time-tool-hour');
  const minSel = document.getElementById('time-tool-minute');
  if (!hourSel || !minSel) return;
  hourSel.value = String(now.getHours());
  minSel.value = String(now.getMinutes());
  timeToolFrame = 'none';
  updateTimeTool();
}
function setTimeToolFrame(f) { timeToolFrame = timeToolFrame === f ? 'none' : f; updateTimeTool(); }
function setTimeToolStyle(s) { timeToolStyle = s; updateTimeTool(); }
function updateTimeTool() {
  const hourSel = document.getElementById('time-tool-hour');
  const minSel = document.getElementById('time-tool-minute');
  const output = document.getElementById('time-tool-output');
  if (!hourSel || !minSel || !output || !hourSel.options.length) return;
  Object.keys(TIME_FRAMES).forEach(f => {
    const b = document.getElementById('time-tool-frame-' + f);
    if (b) b.classList.toggle('active', timeToolFrame === f);
  });
  ['everyday', 'timetable'].forEach(s => {
    const b = document.getElementById('time-tool-style-' + s);
    if (b) b.classList.toggle('active', timeToolStyle === s);
  });
  const h = +hourSel.value, m = +minSel.value;
  const words = LANG.timeToWords(h, m, timeToolFrame, timeToolStyle);
  output.innerHTML = `<span class="tool-pt" data-say="${escapeHtmlText(words)}">${escapeHtmlText(words)}</span><span class="tool-sub">${escapeHtmlText(formatTimeShown(h, m, timeToolFrame, timeToolStyle))}</span>`;
  output.querySelector('.tool-pt').onclick = e => speakTarget(e.currentTarget.dataset.say);
}
