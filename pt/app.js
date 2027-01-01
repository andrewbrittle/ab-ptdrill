// Português Drill - this app's settings for the core (2026-11-07, refactor
// step 6). Everything the core needs to know about *this* app that isn't a
// rule of the language (those are in lang/pt.js) or a list (vocab.js,
// grammar.js): where its scores are saved, its extra screens, and how they
// sit in the navigation. Loaded before the core, which reads it as APP.
window.APP = {
  // Every word and verb form, normalised (23 Dec 2026): an accent slip that
  // spells one of them is wrong, not "watch the accents" (core/questions.js).
  realForms: () => ptRealForms(),
  // Saved data is stored under names starting with this (ptDrillKanaScores,
  // ptDrillSettings...) so nothing is shared with the Japanese apps on the
  // same site. Never change it: it's how your scores are found again.
  storagePrefix: 'ptDrill',
  // What's new: change this with each new entry in changelog.html - it's what
  // lights the Settings cog until Settings is opened (see core/core.js).
  latestChangelog: '2027-01-01b',
  backupName: 'portuguese-drill-backup',

  // The word-list tab's name, and extra pills in its row of section pills.
  vocabTabLabel: 'Palavras',
  // (Verbs was one, 24 Oct to 12 Dec 2026; now it's under Gramática.)
  vocabPills: [],

  // The app's own screens, beyond the core's (word lists, drill, results,
  // settings). root: a tab's main page (Back history starts again there).
  // home: where Back goes from an inner page with no history. pill: which
  // tab lights up. label: what a Back button to it says (otherwise the
  // screen's title). vocabRoot: the word-list tab returns here if it was
  // the last one open. onShow: redraw when the screen is shown.
  screens: {
    // The navigation (12 Dec 2026, core/nav.js - as Japanese's): five tabs,
    // Lists top right. Verbs moved under Gramática; Sounds alike has a tab.
    'words-home': { root: true, pill: 'nav-match', onShow: () => nvRenderWordsHome() },
    'words-section': { home: 'words-home', pill: 'nav-match', onShow: () => nvRenderSection() },
    pictures: { home: 'words-home', pill: 'nav-match', onShow: () => { refreshRandomView(); refreshPicPillScope(); } },
    lists: { root: true, pill: 'nav-lists', onShow: () => nvRenderLists() },
    'grammar-home': { root: true, pill: 'nav-grammar', onShow: () => nvRenderGrammarHome() },
    sounds: { root: true, pill: 'nav-sounds', onShow: () => setupCatBar(document.getElementById('sounds-tab-swatch'), getCategoryBandCounts(soundScoreItems())) },
    verbs: { home: 'grammar-home', label: tx('verbs.title'), pill: 'nav-grammar', open: () => showVerbsScreen(), onShow: () => { buildVerbTileGrid(); syncVerbControls(); } },
    build: { root: true, pill: 'nav-build', onShow: () => sbRefreshPanels() },
    numbers: { root: true, pill: 'nav-numbers', onShow: () => syncNumbersControls() },
    grammar: { home: 'grammar-home', pill: 'nav-grammar', onShow: () => setupCatBar(document.getElementById('contraction-swatch'), getCategoryBandCounts(GRAMMAR.contractions.map(contractionItem))) },
    'grammar-note': { home: 'grammar', pill: () => grammarNoteBack === 'verbs' ? 'nav-match' : 'nav-grammar' },
    'desk-sheets': { home: 'build', pill: 'nav-build' },
    sb: { home: 'build', pill: 'nav-build' },
    reading: { home: 'build', pill: 'nav-build' },
    // Settings' own pages (30 Nov 2026).
    'settings-files': { home: 'settings' },
    'settings-voices': { home: 'settings', onShow: () => voicesFill() },
    'settings-more': { home: 'settings' },
  },

  // Hooks the core calls (2026-11-07): at start-up, on Back, and the extra
  // drills on the random page.
  onStart: [() => maybeShowDailyGreeting()],
  onBack: () => {
    if (!document.querySelector('#greeting-overlay.show')) return false;
    dismissGreeting();
    return true;
  },
  randomDrills: {
    sounds: { items: () => soundScoreItems(), start: () => startSoundDrill() },
    // The Pictures pill's tiles (9 Dec 2026): their score bars follow its
    // All / Verbs / Adjectives / Things row.
    pics: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-pics-swatch', start: () => startPictureCards('all') },
    picpick: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-picpick-swatch', start: () => startPicPick('all') },
    picread: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-picread-swatch', start: () => startPicRead('all') },  // 17 Dec 2026
    picword: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-picword-swatch', start: () => startPicWord('all') },
    pichear: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-pichear-swatch', start: () => startPicHear('all') },  // 17 Dec 2026
  },
  // Pictures (core/pictures.js, 9 Dec 2026): Portuguese's answers to the
  // core's questions. A verb is tagged verbs or means "to ..."; an
  // adjective is tagged adjectives or colours; everything is in play. The
  // list itself is PT_WORD_PICTURES in pt/pictures.js.
  pictures: {
    map: () => PT_WORD_PICTURES,
    kind: i => { const t = i.tags || []; return (t.includes('verbs') || /^to /.test(i.en)) ? 'verb' : (t.includes('adjectives') || t.includes('colours')) ? 'adj' : 'thing'; },
    taught: () => true,
    groupKey: () => 'pictures',
    scopeKey: 'ptPicScope',
  },
  // The Pictures pill: the picture drills in a view of their own.
  // The navigation (core/nav.js, 12 Dec 2026): what goes where. No Course:
  // Portuguese isn't a course. Lists are the hand-picked sets.
  nav: {
    sections: () => window.PT_NAV_SECTIONS,
    grammarHome: [
      { label: () => tx('verbs.title'), sub: () => tx('nv.verbsSub'), open: () => showVerbsScreen() },
      { label: () => tx('nv.ptGrammarNotes'), sub: () => tx('nv.ptGrammarNotesSub'), items: () => GRAMMAR.contractions.map(contractionItem), open: () => showGrammarScreen() },
    ],
    lists: () => ['theme-trip-essentials', 'theme-starter-set', 'theme-same-word', 'theme-portugal-brazil'].filter(k => THEMES[k]).map(k => ({
      label: THEMES[k].label, sub: THEMES[k].note || '', items: getThemePool(k), open: () => showVocabTileSelection(k),
    })),
  },
  // Palavras always opens its home, and anything that still sends you to the
  // old word page lands there instead (as Japanese's).
  onShowScreen: id => nvOnShowScreen(id),
  // Pictures has its own page since 12 Dec 2026 (screens: pictures).
  matchViews: {},

  // The core's Verbs, Grammar and Numbers pages and the daily greeting
  // (1 Jan 2027): what's Portuguese about them. The rest is grammar.js.
  verbs: {
    groups: () => [['irr', tx('verbs.irregular')], ['ar', tx('verbs.regularAr')], ['er', tx('verbs.regularEr')], ['ir', tx('verbs.regularIr')]],
    form: (v, tense, p) => ptVerbForm(v, tense, p),
    note: (v, tense, p, form) => ptVerbNote(v, tense, p, form),
  },
  grammarTables: () => ptTables(),
  timeNote: t => t.style === 'everyday' && t.m > 30 && t.m % 5 === 0 ? tx('numbers.menosNote') : '',
  greeting: {
    hello: h => h >= 5 && h < 12 ? { word: 'Bom dia!', en: 'Good morning' }
      : h >= 12 && h < 20 ? { word: 'Boa tarde!', en: 'Good afternoon' }
      : { word: 'Boa noite!', en: 'Good evening' },
    date: now => {
      const d = now.getDate(), day = PT_WEEKDAYS[now.getDay()], month = PT_MONTHS[now.getMonth()];
      return { word: `Hoje é ${day}, ${LANG.numberToWords(d)} de ${month}.`, sub: `${day}, ${d} de ${month} de ${now.getFullYear()}` };
    },
  },

  // A note shown once a word is answered: an adjective's forms (16 Nov 2026).
  wordNote: item => ptAdjFormsNote(item),

  // Shown under "Tap to hear" when the device has no Portugal voice.
  voiceNotes: { fallback: tx('voice.brazilOnly'), none: tx('voice.none') },
};

const PT_WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const PT_MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// Every Portuguese word the app knows and every form of every verb, as
// typed answers are compared (LANG.normalise). Built once, when first needed.
let ptRealFormsCache = null;
function ptRealForms() {
  if (ptRealFormsCache) return ptRealFormsCache;
  const out = new Set(), add = s => String(s || '').split(/\s*\/\s*/).forEach(p => { const n = LANG.normalise(p); if (n) { out.add(n); out.add(n.replace(/^(o|a|os|as)\s+/, '')); } });
  Object.values(typeof VOCAB !== 'undefined' ? VOCAB : {}).forEach(cat => (cat.items || []).forEach(i => add(i.jp)));
  if (typeof GRAMMAR !== 'undefined') GRAMMAR.verbs.forEach(v => { add(v.inf); verbTenses(v).forEach(t => { for (let p = 0; p < 5; p++) { try { const c = conjugate(v, t, p); add(c.form); (c.alt || []).forEach(add); } catch (e) { /* a tense this verb lacks */ } } }); });
  return (ptRealFormsCache = out);
}
