// The core: lessons - words and notes in the order you're taught them (1 Jan
// 2027, for the French app). An app has them by loading this file, just before
// core/core.js, and putting lessons: {} in its APP settings. Apps that don't
// load it work exactly as they always have.
//
// Lessons come from two places, in the same form:
//   in the app         window.DRILL_LESSONS (<app>/lessons.js) - on the site,
//                      so never words copied from a book
//   on this device     a lessons file loaded in Settings > Files. It stays in
//                      this browser, and goes in the backup.
//
// A lessons file (LESSONS.md has the instructions to give another Claude):
//   { "format": "drill-lessons", "language": "fr", "lessons": [
//     { "key": "1", "title": "Lesson 1", "date": "2027-01-10",
//       "words": ["le chat|cat", { "word": "...", "en": "...", "note": "..." }],
//       "notes": [{ "title": "...", "text": "..." }] } ] }
//
// What a lesson does:
//   - a word the app already has, with the same meaning, is marked as taught.
//     It's the same word, with the same score, wherever it's drilled.
//   - a word it doesn't have is added, for that lesson.
//   - each lesson is a card on the Lists page, with its words to drill.
//   - the quick drills (Random 20, Weakest 20, Untested 20) use the words
//     you've been taught; a switch beside them uses every word. With no
//     lessons there's no switch, and everything is in play.
//   - its notes join the Grammar page (core/grammar-notes.js).

const LESSONS_KEY = APP.storagePrefix + 'Lessons';
const LESSONS = [];           // in order: { key, title, date, tag, count, added, mine }
const LESSON_PROBLEMS = [];   // anything in the app's own lessons that didn't load

// "the cat", "cat / tomcat" and "(a) cat" all mean cat, when deciding
// whether the app already has a word.
function lessonMeanings(en) {
  return String(en).toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[\/,;]/)
    .map(s => s.replace(/[.!?…]/g, '').replace(/\s+/g, ' ').trim().replace(/^(to|the|an|a) /, '')).filter(Boolean);
}
const lessonSpelling = w => String(w).normalize('NFC').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

// One word of a lesson, however it was written: 'word|English' or an object.
function lessonWord(w) {
  if (typeof w === 'string') { const i = w.indexOf('|'); return i < 0 ? { word: w.trim(), en: '' } : { word: w.slice(0, i).trim(), en: w.slice(i + 1).trim() }; }
  return w && typeof w === 'object' ? w : {};
}
// Words and titles are put on the page in many places, so no < or > in them.
const lessonPlain = s => String(s).replace(/[<>]/g, '').trim();

// What's wrong with a lessons file, in plain words, or null. Everything is
// checked before anything is kept, so a file either loads or doesn't.
function lessonsProblem(file) {
  if (!file || typeof file !== 'object' || file.format !== 'drill-lessons') return tx('lessons.notAFile');
  if (file.language && window.LANG && file.language !== LANG.id) return tx('lessons.otherLanguage');
  if (!Array.isArray(file.lessons) || !file.lessons.length) return tx('lessons.none');
  const seen = new Set(), known = lessonKnownWords();
  for (let i = 0; i < file.lessons.length; i++) {
    const l = file.lessons[i], n = i + 1;
    if (!l || typeof l !== 'object' || !['string', 'number'].includes(typeof l.key) || !/^[\w.-]+$/.test(String(l.key))) return tx('lessons.noKey', { n });
    const lesson = typeof l.title === 'string' && l.title.trim() ? l.title : tx('lessons.numbered', { n: l.key });
    if (seen.has(String(l.key))) return tx('lessons.sameKey', { key: l.key });
    seen.add(String(l.key));
    if (l.date !== undefined && !/^\d{4}-\d\d-\d\d$/.test(l.date)) return tx('lessons.badDate', { lesson });
    if (l.words !== undefined && !Array.isArray(l.words)) return tx('lessons.badWords', { lesson });
    if (!(l.words || []).length && !(l.notes || []).length) return tx('lessons.empty', { lesson });
    for (let k = 0; k < (l.words || []).length; k++) {
      const w = lessonWord(l.words[k]);
      if (typeof w.word !== 'string' || !w.word.trim()) return tx('lessons.noWord', { lesson, n: k + 1 });
      if (typeof w.en !== 'string' || !w.en.trim()) { if (!w.en && known.has(lessonSpelling(w.word))) continue; return tx('lessons.noEnglish', { lesson, n: k + 1, word: w.word }); }
    }
    if (l.notes !== undefined && (!Array.isArray(l.notes) || l.notes.some(x => !x || typeof x.title !== 'string' || typeof x.text !== 'string'))) return tx('lessons.badNote', { lesson });
  }
  return null;
}

// The app's own words by spelling, as its lists are before any lesson is added.
let lessonKnown = null;
function lessonKnownWords() {
  if (lessonKnown) return lessonKnown;
  lessonKnown = new Map();
  Object.values(window.DRILL_VOCAB || {}).forEach(c => c.items.forEach(i => {
    const k = lessonSpelling(i.jp || i.word || i.pt);
    if (!lessonKnown.has(k)) lessonKnown.set(k, []);
    lessonKnown.get(k).push(i);
  }));
  return lessonKnown;
}

// A note's text as the page shows it: blank lines make paragraphs, **bold**,
// and lines like "je | parle | I speak" make a table. Anything else is shown
// as written, so a file can't put anything of its own on the page.
function lessonNoteHtml(text) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  return text.trim().split(/\n\s*\n/).map(block => {
    const lines = block.split('\n').map(l => l.trim());
    if (lines.every(l => l.includes('|'))) return '<table class="gtable">' + lines.map(l => '<tr>' + l.replace(/^\||\|$/g, '').split('|').map(c => `<td>${esc(c.trim())}</td>`).join('') + '</tr>').join('') + '</table>';
    return '<p>' + lines.map(esc).join('<br>') + '</p>';
  }).join('');
}

function lessonsOnDevice() {
  try { return JSON.parse(localStorage.getItem(LESSONS_KEY)) || {}; } catch (e) { return {}; }
}

// Runs as the page opens, before the core reads the word lists.
(function addLessons() {
  if (!APP.lessons) return;
  const own = window.DRILL_LESSONS || [];
  const bad = own.length ? lessonsProblem({ format: 'drill-lessons', lessons: own }) : null;
  if (bad) { LESSON_PROBLEMS.push(bad); console.error('lessons: ' + bad); }
  const byKey = {};
  if (!bad) own.forEach(l => { byKey[l.key] = Object.assign({}, l, { mine: false }); });
  // One loaded on this device takes the place of the app's with the same key.
  Object.entries(lessonsOnDevice()).forEach(([key, l]) => { if (!lessonsProblem({ format: 'drill-lessons', lessons: [l] })) byKey[key] = Object.assign({}, l, { mine: true }); });
  const order = Object.values(byKey).sort((a, b) => String(a.key).localeCompare(String(b.key), undefined, { numeric: true }));
  const known = lessonKnownWords(), vocab = window.DRILL_VOCAB, groups = window.DRILL_GROUPS = window.DRILL_GROUPS || [];
  const grammar = window.DRILL_GRAMMAR = window.DRILL_GRAMMAR || {};
  order.forEach(l => {
    const tag = 'lesson-' + l.key, title = lessonPlain(l.title || '') || tx('lessons.numbered', { n: l.key }), fresh = [], words = new Set();
    (l.words || []).forEach(x => {
      const w = lessonWord(x), same = known.get(lessonSpelling(w.word)) || [];
      const means = lessonMeanings(w.en || '');
      const have = w.en ? same.filter(i => lessonMeanings(i.en).some(m => means.includes(m))) : same;
      const item = have[0] || { word: lessonPlain(w.word), en: lessonPlain(w.en), tags: [] };
      if (!have.length) {
        ['note', 'alt', 'speakAs'].forEach(k => { if (w[k]) item[k] = Array.isArray(w[k]) ? w[k].map(lessonPlain) : lessonPlain(w[k]); });
        fresh.push(item);
        known.set(lessonSpelling(w.word), same.concat(item));
      }
      if (l.date && !(item.tags || []).includes('taught')) item.dateAdded = l.date;
      item.tags = (item.tags || []).concat((Array.isArray(w.tags) && !have.length ? w.tags : []), 'taught', tag).filter((t, i, a) => a.indexOf(t) === i);
      words.add(item);
    });
    if (fresh.length) vocab[tag] = { level: 1, label: title, chars: '', tagQuery: tag, lessonWords: true, items: fresh };
    const group = { key: tag, show: 'nav', label: title, chars: '', tagQuery: tag };
    if (Array.isArray(groups)) groups.push(group); else groups[tag] = group;
    (l.notes || []).forEach((n, i) => { (grammar.notes = grammar.notes || []).push({ id: tag + '-note-' + i, title: title + ' · ' + lessonPlain(n.title), html: lessonNoteHtml(n.text) }); });
    LESSONS.push({ key: String(l.key), title, date: l.date || '', tag, count: words.size, added: fresh.length, mine: l.mine });
  });
  // The backup carries the ones loaded on this device; a merge keeps the
  // newer copy of each lesson.
  APP.backupExtra = (APP.backupExtra || []).concat({ key: LESSONS_KEY, merge: 'lastSeen' });
})();

// Has this word been taught? Always yes with no lessons, so anything asking
// (the quick drills, pictures, an app's own sentences) has everything to use.
function isTaught(item) { return !LESSONS.length || (item.tags || []).includes('taught'); }
// The quick drills' words: taught ones, unless the switch says every word.
function lessonInPlay(item) { return !LESSONS.length || appSettings.lessonsAllWords || isTaught(item); }

// The switch under the quick drills (core/nav.js draws it), once there are lessons.
function lessonSwitchRow(redraw) {
  if (!LESSONS.length) return null;
  const row = nvEl('div', 'nv-switches');
  row.appendChild(nvEl('span', 'nv-switch-label', tx('lessons.from')));
  [['lessons.taught', false], ['lessons.all', true]].forEach(([label, all]) => {
    const on = !!appSettings.lessonsAllWords === all;
    const b = nvEl('button', 'level-pill' + (on ? ' active' : ''), tx(label));
    b.type = 'button';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.onclick = () => { appSettings.lessonsAllWords = all; saveSettings(); redraw(); };
    row.appendChild(b);
  });
  return row;
}

// The lessons' cards, first on the Lists page, newest at the top.
function lessonCards() {
  return LESSONS.filter(l => l.count).reverse().map(l => ({
    label: l.title, sub: tx('groups.nWords', { n: l.count }), items: getThemePool(l.tag), open: () => showVocabTileSelection(l.tag),
  }));
}

// ---------- Settings > Files: the lessons card (core/screens/lessons.html) ----------
function lessonsMsg(text, isError) {
  const msg = document.getElementById('lessons-msg');
  if (!msg) return;
  msg.textContent = text;
  msg.classList.toggle('error', !!isError);
  msg.classList.toggle('show', !!text);
}
function updateLessonsCard() {
  const status = document.getElementById('lessons-status'), btn = document.getElementById('lessons-remove-btn');
  if (!status) return;
  const mine = LESSONS.filter(l => l.mine);
  status.textContent = mine.length ? tx('lessons.loaded', { n: mine.length, list: mine.map(l => tx('lessons.oneLoaded', { title: l.title, n: l.count, added: l.added })).join('; ') }) : tx('lessons.about');
  btn.style.display = mine.length ? '' : 'none';
}
function triggerLessonsPicker() { const i = document.getElementById('lessons-input'); if (i) i.click(); }
function handleLessonsSelected(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let data = null;
    // A file saved from a chat can have the ``` marks or a stray first character.
    try { data = JSON.parse(String(reader.result).replace(/^\uFEFF/, '').replace(/^\s*```\w*\s*|\s*```\s*$/g, '')); } catch (e) { lessonsMsg(tx('lessons.unreadable', { why: e.message }), true); return; }
    loadLessons(data);
  };
  reader.onerror = () => lessonsMsg(tx('file.cantRead'), true);
  reader.readAsText(file);
}
// Adds a file's lessons to the ones here; one with the same key replaces it.
function loadLessons(data) {
  const problem = lessonsProblem(data);
  if (problem) { lessonsMsg(problem, true); return false; }
  const kept = lessonsOnDevice();
  data.lessons.forEach(l => { kept[l.key] = Object.assign({}, l, { lastSeen: Date.now() }); });
  try { localStorage.setItem(LESSONS_KEY, JSON.stringify(kept)); } catch (e) { lessonsMsg(tx('private.cantSave'), true); return false; }
  lessonsMsg(tx('private.reloading'), false);
  setTimeout(() => location.reload(), 700);
  return true;
}
function removeLessons() {
  if (!window.confirm(tx('lessons.confirmRemove'))) return;
  try { localStorage.removeItem(LESSONS_KEY); } catch (e) { /* nothing stored */ }
  location.reload();
}
// A backup that brought lessons with it: open again, so their words are in.
let lessonsWas = JSON.stringify(lessonsOnDevice());
function lessonsAfterRestore() {
  if (APP.lessons && JSON.stringify(lessonsOnDevice()) !== lessonsWas) setTimeout(() => location.reload(), 1500);
}
