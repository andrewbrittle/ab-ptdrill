// THE NAVIGATION (10 Dec 2026 for Japanese; into the core 12 Dec 2026, so
// Portuguese gets it too) - see the drill map. Tabs by what you practise;
// the words tab's home has search, the quick drills (Random 20, Weakest 20,
// Untested 20, Pictures), the switches, then the word groups under eight
// headings: a heading opens its groups, a group opens its word tiles.
// Grammar's home and Practice, a level or list's word lists, and the Lists
// page are drawn here too; Course is the language's own (Japanese only).
//
// Each language says what goes where in APP.nav:
//   sections()      the headings and groups: [{ title, groups: [{ key, label, words }] }]
//                   (its groups file tags each word grp-<key> and makes each
//                   group a tag-query theme)
//   grammarHome     the grammar tab's tiles: [{ label, sub, open }]
//   practice        Practice's drills: [[randomDrills key, text key]]
//   lists()         the Lists page's tiles: [{ label, items, open }]
//   levelRandom(l)  a level page's Random pills: [[randomDrills key, label or null]]
//   course(view)    fills the Course page (Japanese)
//
// Drills started here come back here: most drills set where they return
// to as the old word-list page, so nvStart / nvGo put it right afterwards.

let nvSection = null;

function nvEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function nvCard(label, sub, items, onclick) {
  const c = nvEl('div', 'group-card cat-tile');
  c.style.cursor = 'pointer';
  c.onclick = onclick;
  c.innerHTML = `<div class="cat-tile-top cat-tile-top-stack"><div class="group-name">${escapeHtmlText(label)}</div>` +
    (sub ? `<div class="random-choice-desc">${escapeHtmlText(sub)}</div>` : '') + '</div>' +
    (items ? '<div class="cat-bar"></div>' : '');
  // items: words (scored per word), or { counts } for a bar of its own (a challenge's last 20).
  if (items) setupCatBar(c.querySelector('.cat-bar'), Array.isArray(items) ? getCategoryBandCounts(items) : items.counts);
  return c;
}

// Start a drill from one of these pages, coming back here afterwards.
// nvStart applies the word drills' switches first, as the dice page's Start
// did; nvGo is for drills that never used them (the picture drills).
function nvGo(fn) {
  const here = navCurrent;
  fn();
  if (navCurrent !== here && lastSettingsScreen === 'match-settings') lastSettingsScreen = here;
}
function nvStart(fn) {
  applyRandomModes();
  nvGo(fn);
}

// The dice page's three switches, as pills (stage 2, 10 Dec 2026 - the dice
// page went, and its switches are what the quick drills and the level
// Random 20s use). Same functions, same settings, so they stay in step with
// the switches on a group's word page.
function nvSwitchRow(redraw) {
  const row = nvEl('div', 'nv-switches');
  row.appendChild(nvEl('span', 'nv-switch-label', tx('nv.askIt')));
  [['nv.reverse', 'reversed', toggleVocabReversed], ['nv.type', 'type', toggleTypeAnswerMode], ['nv.listen', 'listen', toggleListenMode]].forEach(([label, mode, fn]) => {
    const b = nvEl('button', 'level-pill' + (randomModes[mode] ? ' active' : ''), tx(label));
    b.type = 'button';
    b.setAttribute('aria-pressed', randomModes[mode] ? 'true' : 'false');
    b.onclick = () => { fn(); redraw(); };
    row.appendChild(b);
  });
  return row;
}

function navSections() { return (APP.nav && APP.nav.sections && APP.nav.sections()) || []; }
function nvGroupItems(key) { return getThemePool('grp-' + key); }

// Search (stage 1): the core's search reads the old word page's box and
// shows its messages there, so copy the words across, search, and bring any
// message (too short, nothing found) back to this page's own line.
// The little x in the search box (13 Dec 2026, Andrew: it went missing when
// search moved to the words home): shown once there's something to clear.
function nvSyncClear() {
  const input = document.getElementById('nv-search-input'), x = document.getElementById('nv-search-clear');
  if (input && x) x.style.display = input.value ? 'flex' : 'none';
}
function nvClearSearch() {
  const input = document.getElementById('nv-search-input'), msg = document.getElementById('nv-search-message');
  if (!input) return;
  input.value = '';
  if (msg) msg.style.display = 'none';
  nvSyncClear();
  input.focus();
}

function nvSearch() {
  const input = document.getElementById('nv-search-input');
  const msg = document.getElementById('nv-search-message');
  document.getElementById('vocab-search-input').value = input.value;
  const oldMsg = document.getElementById('vocab-search-message');
  oldMsg.style.display = 'none';
  submitVocabSearch();
  if (oldMsg.style.display === 'block') {
    msg.textContent = oldMsg.textContent;
    msg.style.display = 'block';
  } else {
    msg.style.display = 'none';
    input.blur();
  }
}

// The words tab always opens its home (the core points it at the last
// word-list page), and the old word page, which nothing links to, sends you
// there instead. (Japanese does the same in jaOnShowScreen.)
function nvOnShowScreen(id) {
  const navMatch = document.getElementById('nav-match');
  if (navMatch) navMatch.onclick = showWordsHome;
  if (id === 'match-settings') showWordsHome();
}

function showWordsHome() { showScreen('words-home'); }
function showGrammarHome() { showScreen('grammar-home'); }
function nvOpenSection(title) { nvSection = title; showScreen('words-section'); }

function nvRenderWordsHome() {
  const view = document.getElementById('nv-words-view');
  if (!view) return;
  view.innerHTML = '';
  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.quick')));
  const pills = nvEl('div', 'nv-pills');
  const pill = (label, fn, dim) => {
    const b = nvEl('button', 'level-pill' + (dim ? ' dimmed' : ''), label);
    b.type = 'button';
    b.onclick = dim ? null : fn;
    pills.appendChild(b);
  };
  pill(tx('nv.random20'), () => nvStart(startRandomMatchEverything));
  pill(tx('page.weakest-20'), () => nvStart(startWeakestVocab), !getWeakestVocabItems(1).length);
  pill(tx('page.untested-20'), () => nvStart(startUntestedVocab), !getUntestedVocabItems().length);
  pill(tx('page.pictures'), () => showScreen('pictures'));
  view.appendChild(pills);
  view.appendChild(nvSwitchRow(() => nvRenderWordsHome()));
  const from = typeof lessonSwitchRow === 'function' && lessonSwitchRow(() => nvRenderWordsHome());   // core/lessons.js
  if (from) view.appendChild(from);

  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.groups')));
  const grid = nvEl('div', 'nv-grid');
  navSections().forEach(s => {
    const items = s.groups.flatMap(g => nvGroupItems(g.key));
    grid.appendChild(nvCard(s.title, tx('nv.nGroups', { n: s.groups.length }), items, () => nvOpenSection(s.title)));
  });
  view.appendChild(grid);

}

function nvRenderSection() {
  const view = document.getElementById('nv-section-view');
  const title = document.getElementById('nv-section-title');
  const s = navSections().find(x => x.title === nvSection);
  if (!view || !s) return;
  title.textContent = s.title;
  view.innerHTML = '';
  const grid = nvEl('div', 'nv-grid');
  s.groups.forEach(g => {
    const items = nvGroupItems(g.key);
    grid.appendChild(nvCard(g.label, tx('groups.nWords', { n: items.length }), items, () => showVocabTileSelection('grp-' + g.key)));
  });
  view.appendChild(grid);
  renderNavBack();
}

function nvRenderGrammarHome() {
  const view = document.getElementById('nv-grammar-view');
  if (!view) return;
  view.innerHTML = '';
  if (APP.nav.grammarTop) APP.nav.grammarTop(view);   // Japanese: the notes' search box (19 Dec 2026)
  const grid = nvEl('div', 'nv-grid');
  const cards = typeof APP.nav.grammarHome === 'function' ? APP.nav.grammarHome() : (APP.nav.grammarHome || []);
  cards.forEach(t => grid.appendChild(nvCard(t.label(), t.sub ? t.sub() : '', t.items ? t.items() : null, t.open)));
  view.appendChild(grid);
}

// The Practice drills: each starts at a tap, as on the dice page.
function nvRenderPractice() {
  const view = document.getElementById('nv-practice-view');
  if (!view) return;
  view.innerHTML = '';
  const grid = nvEl('div', 'nv-grid');
  (APP.nav.practice || []).forEach(([key, label]) => {
    const d = APP.randomDrills[key];
    if (!d) return;
    grid.appendChild(nvCard(tx(label), '', d.items(), () => nvStart(d.start)));
  });
  view.appendChild(grid);
}

// --- Course and Lists (stage 2) ---
let nvLevel = null;   // { level, title } for word-list
function nvOpenLevel(level, title) { nvLevel = { level, title }; showScreen('word-list'); }

function nvRenderWordList() {
  if (!nvLevel || !document.getElementById('nv-list-title')) return;
  document.getElementById('nv-list-title').textContent = nvLevel.title;
  const list = document.getElementById('match-vocab-view');
  const host = document.getElementById('nv-list-host');
  if (list && host && list.parentNode !== host) host.appendChild(list);
  // Random 20 from this level or list, as on the old dice page.
  let top = document.getElementById('nv-list-top');
  if (!top) { top = nvEl('div', 'nv-view'); top.id = 'nv-list-top'; top.style.marginBottom = '0.8rem'; host.insertBefore(top, host.firstChild); }
  top.innerHTML = '';
  const starts = APP.nav.levelRandom ? APP.nav.levelRandom(nvLevel.level) : [];
  if (starts.length) {
    const pills = nvEl('div', 'nv-pills');
    starts.forEach(([k, lvl]) => {
      const d = APP.randomDrills[k];
      if (!d) return;
      const b = nvEl('button', 'level-pill', lvl ? tx('nv.randomLevel', { level: lvl }) : tx('nv.random20'));
      b.type = 'button';
      b.onclick = () => nvStart(d.start);
      pills.appendChild(b);
    });
    top.appendChild(pills);
    top.appendChild(nvSwitchRow(() => nvRenderWordList()));
  }
  setMatchLevel(nvLevel.level);
  renderNavBack();
}

function nvRenderCourse() {
  const view = document.getElementById('nv-course-view');
  if (!view || !APP.nav.course) return;
  view.innerHTML = '';
  APP.nav.course(view);
}

function nvRenderLists() {
  const view = document.getElementById('nv-lists-view');
  if (!view) return;
  view.innerHTML = '';
  const grid = nvEl('div', 'nv-grid');
  // t.style: an app can mark the card (Japanese: the list's colour and dashed edge, 19 Dec 2026).
  const lessons = typeof lessonCards === 'function' ? lessonCards() : [];   // core/lessons.js
  lessons.concat(APP.nav.lists ? APP.nav.lists() : []).forEach(t => { const c = nvCard(t.label, t.sub || '', t.items || null, t.open); if (t.style) t.style(c); grid.appendChild(c); });
  view.appendChild(grid);
}

// The page opens on ことば's home.
nvRenderWordsHome();
