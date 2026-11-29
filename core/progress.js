// Progress over time (29 Nov 2026, Andrew) - an optional core part, loaded
// after core/core.js (and core/builder.js where there is one).
//
// AN EXPERIMENT, started 29 Nov 2026: Andrew will look back after a month
// or so and decide whether it tells him anything, then keep it or take it
// out. As the course moves from piles of words to using them in different
// forms, word counts may matter less and the form and sentence scores more -
// the point of the trial is to find out.
//
// Once a day (on opening the app, at a drill's results, and when the app is
// put away) it notes, for each area the app names, how many of its items
// have been tested, how many are solid and how many are weak - from the
// scores as they stand, not faded by time (they only move when drilled, so
// the history is of the drilling) - and, beside that, the solid count with
// the scores faded by time. The sentence builder's areas note its
// part scores instead: the average of the parts with five or more answers,
// building and reading kept apart. Today's note is rewritten through the
// day; earlier days are left alone. The notes go in backups and come back
// on a restore (merged: days on this device win).
//
// The app names its areas with APP.progressAreas(), a list of
//   { id, label, keys: [score keys] }      a fixed set (kana, a level's words)
//   { id, label, prefix: 'verbform:' }     every tested score key with this prefix
//   { id, label, builder: 'build'|'read' } the sentence builder's parts
// and puts <div id="progress-body"></div> on a page; the core fills it.

const PROGRESS_KEY = APP.storagePrefix + 'Progress';
const PROGRESS_SOLID = 1.25, PROGRESS_WEAK = -0.375;   // confidenceBand's pos3 and neg1 edges
let progressDays = {};
try { progressDays = (JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}).days || {}; } catch (e) { progressDays = {}; }

function progressToday() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// f: how many would count as solid with the scores faded by time (the
// app's 50-day half-life) - added the same day (29 Nov, Andrew): raw shows
// what the drilling did, faded what's likely still known; the gap between
// them may say "go back over Level 1".
function progressCount(keys) {
  const c = { n: keys.length, t: 0, s: 0, w: 0, f: 0 };
  keys.forEach(k => {
    const e = kanaScores[k];
    if (!e || typeof e !== 'object') return;
    c.t++;
    if (e.score >= PROGRESS_SOLID) c.s++;
    else if (e.score <= PROGRESS_WEAK) c.w++;
    if (decayedScore(e) >= PROGRESS_SOLID) c.f++;
  });
  return c;
}

function progressMeasure() {
  const areas = APP.progressAreas ? APP.progressAreas() : [];
  const snap = {};
  areas.forEach(a => {
    if (a.keys) snap[a.id] = progressCount([...new Set(a.keys)]);
    else if (a.prefix) {
      const c = progressCount(Object.keys(kanaScores).filter(k => k.startsWith(a.prefix)));
      delete c.n;   // no fixed total: only what's been tested
      snap[a.id] = c;
    } else if (a.builder && typeof sbPartStats === 'function') {
      const st = sbPartStats(a.builder === 'read').filter(x => x.n >= 5 && x.pct !== null);
      const answers = sbPartStats(a.builder === 'read').reduce((t, x) => t + x.n, 0);
      snap[a.id] = { avg: st.length ? Math.round(st.reduce((t, x) => t + x.pct, 0) / st.length) : null, parts: st.length, answers };
    }
  });
  return snap;
}

function progressNote() {
  try {
    progressDays[progressToday()] = progressMeasure();
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ v: 1, days: progressDays }));
  } catch (e) { /* private mode or storage full: no note today */ }
}

// For backups (core.js's backupFileData / restore).
function progressBackupData() { return progressDays; }
function progressRestore(days) {
  if (!days || typeof days !== 'object') return;
  Object.keys(days).forEach(d => { if (!progressDays[d] && /^\d{4}-\d{2}-\d{2}$/.test(d)) progressDays[d] = days[d]; });
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify({ v: 1, days: progressDays })); } catch (e) { /* fine */ }
}

// --- the page ---------------------------------------------------------------
// One row per area: the first day noted, about a week ago, about four weeks
// ago (when there are notes that old) and today. A word area shows
// "solid / tested of all"; the builder shows its average and answers.
function progressCell(a, v) {
  if (!v) return '<td class="pg-none">–</td>';
  if (a.builder) {
    if (v.avg === null) return `<td><span class="pg-main">–</span><span class="pg-sub">${tx('progress.answers', { n: v.answers })}</span></td>`;
    return `<td><span class="pg-main">${v.avg}%</span><span class="pg-sub">${tx('progress.answers', { n: v.answers })}</span></td>`;
  }
  const sub = v.n != null ? tx('progress.testedOf', { t: v.t, n: v.n }) : tx('progress.tested', { t: v.t });
  const faded = v.f != null && v.f !== v.s ? `<span class="pg-sub pg-faded">${tx('progress.faded', { f: v.f })}</span>` : '';
  return `<td><span class="pg-main">${v.s}</span>${faded}<span class="pg-sub">${sub}</span>${v.w ? `<span class="pg-sub pg-weak">${tx('progress.weak', { w: v.w })}</span>` : ''}</td>`;
}

function progressDayLabel(d) {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function renderProgress() {
  progressNote();
  const body = document.getElementById('progress-body');
  if (!body) return;
  const days = Object.keys(progressDays).sort();
  const today = days[days.length - 1];
  const ago = n => {
    const t = new Date(); t.setDate(t.getDate() - n);
    const iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    return days.filter(d => d <= iso).pop();
  };
  const cols = [...new Set([days[0], ago(28), ago(7), today].filter(Boolean))];
  const areas = APP.progressAreas ? APP.progressAreas() : [];
  const head = '<tr><th></th>' + cols.map(d => `<th>${d === today ? tx('progress.today') : progressDayLabel(d)}</th>`).join('') + '</tr>';
  const rows = areas.map(a => `<tr><th class="pg-area">${escapeHtmlText(a.label)}</th>` + cols.map(d => progressCell(a, progressDays[d][a.id])).join('') + '</tr>').join('');
  body.innerHTML = `<div class="pg-wrap"><table class="pg-table">${head}${rows}</table></div>` +
    `<div class="pg-note">${tx('progress.since', { d: progressDayLabel(days[0]), n: days.length })}</div>`;
}

if (APP.progressAreas) {
  // A moment after start-up (scores loaded, the page drawn), then whenever
  // the app is put away.
  setTimeout(progressNote, 1500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') progressNote(); });
}
