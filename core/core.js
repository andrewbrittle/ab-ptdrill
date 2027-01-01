// Português Drill - The core: everything the drill apps share - word lists and Groups, tile
// selection, search, the drill modes, navigation, speech, settings, install
// card, scores with decay and weighted picking, backup, saved sessions,
// sections and Group cards. Nothing Portuguese belongs here: rules come from
// LANG (lang/pt.js), lists from the data files, features from pt/.
// Split out of app.js on 2026-11-07 (refactor step 6); code unchanged.

// =============================================================================
// The core: everything every drill app shares. It began as the Japanese
// drill app's engine, copied for Portuguese on 2026-10-10 and separated into
// core/ in November 2026. Words in the language being learnt are read from
// item.jp (see ADAPTER); scores are kept under 'jp|en' keys, which stay as
// they are so saved progress is always found.
// =============================================================================

// VOCAB lives in vocab.js, loaded by the <script src> just before this one.
// The app's word lists. DRILL_VOCAB / DRILL_GROUPS / DRILL_SECTIONS, or the
// names Portuguese's vocab.js has always used (PT_DRILL_...).
window.DRILL_VOCAB = window.DRILL_VOCAB || window.PT_DRILL_VOCAB || window.JP_DRILL_VOCAB;
window.DRILL_GROUPS = window.DRILL_GROUPS || window.PT_DRILL_GROUPS || window.JP_DRILL_GROUPS;
window.DRILL_SECTIONS = window.DRILL_SECTIONS || window.PT_DRILL_SECTIONS;
window.DRILL_NAV_SECTIONS = window.DRILL_NAV_SECTIONS || window.PT_NAV_SECTIONS || window.JP_NAV_SECTIONS;
if (!window.DRILL_VOCAB) {
  document.body.insertAdjacentHTML('afterbegin', '<div style="margin:1rem;padding:1rem;border:1.5px solid #e5484d;border-radius:12px;color:#e5484d;font:600 15px/1.4 sans-serif;text-align:center;">' + tx('words.notLoaded') + '</div>');
  throw new Error('vocab.js did not load');
}
const VOCAB = window.DRILL_VOCAB;

// ADAPTER. vocab.js writes each word as
//   { pt, en, tags, dateAdded, br?, alt?, note? }
// and the core reads item.jp for the word in the language being learnt (a
// name kept from the Japanese engine it grew from). Each item gets jp = pt
// here, once, so nothing else needs to know.
function adaptItem(item) {
  // A word list's word is `word` (any language) or `pt` (Portuguese's lists).
  if (item.jp === undefined) item.jp = typeof item.word === 'string' ? item.word : item.pt;
  if (!Array.isArray(item.tags)) item.tags = [];
  return item;
}
Object.keys(VOCAB).forEach(k => VOCAB[k].items.forEach(item => { adaptItem(item); item.cat = k; }));

// THE WORD GROUPS (DRILL_NAV_SECTIONS: [{ title, groups: [{ key, label,
// words: ['word|English', ...] }] }], the headings on the words page). A word
// joins a group by being listed: it gets the tag grp-<key>, and each group
// becomes a Group that finds that tag (show: 'nav' keeps it off the old
// Groups pill). `like` copies another Group's colour tiles and notes. Each
// app's groups file had its own copy of this until 1 Jan 2027.
(function tagWordGroups() {
  const tagFor = {}, list = window.DRILL_GROUPS = window.DRILL_GROUPS || [];
  (window.DRILL_NAV_SECTIONS || []).forEach(s => s.groups.forEach(g => {
    g.words.forEach(w => { tagFor[w] = 'grp-' + g.key; });
    const grp = { key: 'grp-' + g.key, show: 'nav', label: g.label, chars: '', tagQuery: 'grp-' + g.key };
    const like = g.like && Array.isArray(list) && list.find(x => x.key === g.like);
    if (like) { grp.colourTiles = like.colourTiles; grp.about = like.about; }
    if (Array.isArray(list)) list.push(grp); else list[grp.key] = grp;
  }));
  // First copy of a word only, so a word in two word lists is drilled once.
  const done = {};
  Object.values(VOCAB).forEach(cat => (cat.items || []).forEach(item => {
    const k = item.jp + '|' + item.en;
    if (!tagFor[k] || done[k]) return;
    done[k] = true;
    item.tags = item.tags.concat(tagFor[k]);
  }));
})();

// PRIVATE VOCAB PACKS (2026-10-02) - extra categories kept OUT of the
// published app (e.g. textbook word lists, which shouldn't sit on a public
// site) and loaded per device from a JSON file via Settings > Private vocab.
// The file is stored in this browser's localStorage and merged into VOCAB
// here, before anything else reads VOCAB. A pack can only ADD categories -
// a key that already exists in the app's own data is skipped, never
// overwritten. Pack categories get privatePack:true. File format:
//   {"format":"pt-drill-private-vocab","version":1,"name":"…",
//    "categories":{"vocab-…":{level,label,chars,tagQuery,items:[…]}}}
// with categories shaped exactly like VOCAB entries.
const PRIVATE_VOCAB_KEY = APP.storagePrefix + 'PrivateVocab';
const PRIVATE_VOCAB_KEYS = [];
// About the loaded file, for the Settings status line: its own "updated"
// date, and how many of its words the app already has. Those are skipped
// (2026-10-02) - a word that's moved from the private file into the taught
// course would otherwise show twice - and a non-zero count means the file
// on this device is out of date, so Settings flags "check your file".
const PRIVATE_VOCAB_INFO = { updated: null, skipped: 0, name: '' };
function validatePrivateVocabPack(pack) {
  // Each app names its own file format and what a word must have (APP.privateVocab).
  const pv = APP.privateVocab || { format: 'pt-drill-private-vocab', wordOk: it => typeof it.pt === 'string' };
  if (!pack || typeof pack !== 'object' || pack.format !== pv.format) return tx('private.notAFile');
  const cats = pack.categories;
  if (!cats || typeof cats !== 'object' || Array.isArray(cats) || !Object.keys(cats).length) return tx('private.noLists');
  for (const key of Object.keys(cats)) {
    const c = cats[key];
    if (!c || typeof c.label !== 'string' || !Array.isArray(c.items)) return tx('private.listDamaged');
    for (const it of c.items) {
      if (!it || !pv.wordOk(it) || typeof it.en !== 'string' || !Array.isArray(it.tags)) return tx('private.wordDamaged');
    }
  }
  return null;
}
(function loadPrivateVocab() {
  try {
    const raw = localStorage.getItem(PRIVATE_VOCAB_KEY);
    if (!raw) return;
    const pack = JSON.parse(raw);
    if (validatePrivateVocabPack(pack)) return;
    PRIVATE_VOCAB_INFO.updated = typeof pack.updated === 'string' ? pack.updated : null;
    PRIVATE_VOCAB_INFO.name = typeof pack.name === 'string' ? pack.name : '';   // the file's own name, for its card on Lists
    const appWords = new Set();
    Object.keys(VOCAB).forEach(k => VOCAB[k].items.forEach(i => appWords.add(i.jp + '|' + i.en)));
    Object.keys(pack.categories).forEach(key => {
      if (VOCAB[key]) return; // never override the app's own data
      const cat = pack.categories[key];
      const items = cat.items.map(adaptItem).filter(i => !appWords.has(i.jp + '|' + i.en));
      PRIVATE_VOCAB_INFO.skipped += cat.items.length - items.length;
      VOCAB[key] = Object.assign({}, cat, { items, privatePack: true });
      PRIVATE_VOCAB_KEYS.push(key);
    });
  } catch (e) { /* storage unavailable or corrupt - app runs without the pack */ }
})();

// Themes bring together items from several existing VOCAB categories into one
// selectable/drillable screen, without touching or duplicating the source
// categories' own data. A theme's item pool is computed fresh each time its
// screen is opened (see getThemePool), not stored - so it always reflects the
// current custom-content toggle and the latest source-category contents.
// Deliberately starting with just 2 concrete themes rather than a full set -
// this is the pilot that will show what the mechanism needs to handle before
// more themes get added.
// Each theme declares its source categories either as `groups` (a list of
// visual/divider blocks - every category within one block is merged together
// and alphabetized as a single unit, with a gold divider drawn between
// blocks) or as `noSort: true` with a flat `sources` list (left completely
// untouched, in original insertion order, no dividers) - used for themes
// like Days and times where the taught order IS the content and sorting
// would actively hurt reference use.
// Groups come from vocab.js (window.DRILL_GROUPS) - moved out of the app
// code 2026-10-11. THEMES keeps its old shape (key -> definition) so
// everything that reads it is unchanged; order = the order in vocab.js.
// A list of Groups (Portuguese, Bulgarian) or Groups already keyed by
// name (Japanese's JP_DRILL_GROUPS).
const THEMES = {};
if (Array.isArray(window.DRILL_GROUPS)) window.DRILL_GROUPS.forEach(g => { THEMES[g.key] = g; });
else Object.assign(THEMES, window.DRILL_GROUPS || {});

// itemTierVisible below is the single gate on which items show, so a hidden
// tier could be added later with no change here.
//
// For noSort themes, items come back in the same flat original order as
// before (unchanged behavior). For grouped themes, each group's categories
// are concatenated, sorted together by `en` (case-insensitive, stable so
// true ties keep their original relative order), and every item is tagged
// with `dividerGroup` = its group's index - buildVocabTileGrid uses that to
// draw a divider between groups.
// Tag-query matching, shared by getThemePool's tagQuery branch below and
// resolveVocabCategory's tagQuery branch: a query is either a single tag
// string (item just needs that one tag - how every tagQuery so far has
// worked, e.g. 'weather', 'shopping') or an array of tags, in which case
// the item needs ALL of them (AND, not OR). The array form is what makes
// a query like ['food','shopping'] work - it picks out only the words that
// carry both.
// {any:[...]} added 2026-08-27 - OR, item needs ANY ONE of these tags.
// For Collections that are really just a union of a few whole categories
// that already have their own topic tag (Transport+UK Places,
// Countries+Cities, etc.) - see the THEMES entries using this shape.
// Deliberately its own wrapper rather than reusing a bare array for OR -
// a bare array already means AND above, and letting one shape mean two
// different things would be exactly the kind of implicit behavior this
// file has tried to avoid all session.
// IMPORTANT: converting a THEMES entry from `groups:[[...],[...]]` to
// `tagQuery:{any:[...]}` is NOT purely internal the way the AND
// flip was. `groups` alphabetizes within each named group and stamps
// dividerGroup so the UI draws a line between groups (see
// buildCategoryItems/getThemePool below); tagQuery returns one flat,
// fully-interleaved alphabetical list with no dividerGroup at all. Word
// membership can end up identical while the on-screen grouping still
// visibly changes - check that before swapping any Collection over,
// don't assume it's silent just because the AND flip was.
function tagQueryMatches(itemTags, query) {
  if (!itemTags) return false;
  // A Group's words: a tag, a list of tags (all of them), or an object -
  //   none: [...]  none of these (keeps Tourist words out of Untaught's cards)
  //   some: [...]  at least one of these as well (L1/L2's Groups, so words
  //                also tagged forward to L3 still count)
  //   all: [...]   every one of these
  //   any: [...]   any of these; an entry can itself be a list of tags (one
  //                divider group: ['occupations', 'occupations-2'])
  const obj = query && typeof query === 'object' && !Array.isArray(query);
  if (obj && query.none && query.none.some(tag => itemTags.includes(tag))) return false;
  if (obj && query.some && !query.some.some(tag => itemTags.includes(tag))) return false;
  if (obj && !query.any) return (query.all || []).every(tag => itemTags.includes(tag));
  if (obj && query.any) {
    if (query.all && !query.all.every(tag => itemTags.includes(tag))) return false;
    return query.any.some(entry => (Array.isArray(entry) ? entry : [entry]).some(tag => itemTags.includes(tag)));
  }
  const required = Array.isArray(query) ? query : [query];
  return required.every(tag => itemTags.includes(tag));
}

function getThemePool(themeKey) {
  const theme = THEMES[themeKey];
  if (!theme) return [];
  if (theme.latestWords) {
    // Range pills on its selection screen: '1w' / '2w' = words ADDED in the
    // newest week / two weeks of additions (by dateAdded); 'level' = every
    // word in the highest level (L1, L2...), tagged forward or not. An app
    // can narrow the words first (APP.latestWordsFrom - Japanese: taught).
    const core = getCoreVocabPool();
    const taught = APP.latestWordsFrom ? APP.latestWordsFrom(core) : typeof lessonInPlay === 'function' ? core.filter(isTaught) : core;
    const byEn = (a, b) => a.en.toLowerCase() < b.en.toLowerCase() ? -1 : 1;
    const range = appSettings.latestWordsRange || APP.latestWordsDefault || 'batch';
    if (range === 'level') {
      let lvl = 0;
      taught.forEach(i => (i.tags || []).forEach(t => { const m = /^L(\d)$/.exec(t); if (m && +m[1] > lvl) lvl = +m[1]; }));
      return lvl ? taught.filter(i => i.tags.includes('L' + lvl)).sort(byEn) : [];
    }
    const dated = taught.filter(i => i.dateAdded);
    if (!dated.length) return [];
    const newest = dated.reduce((m, i) => (i.dateAdded > m ? i.dateAdded : m), '');
    // 'batch' (Portuguese build): just the words from the newest date - a
    // whole new vocabulary arrives at once here, so a week covers everything.
    if (range === 'batch') return dated.filter(i => i.dateAdded === newest).sort(byEn);
    const from = new Date(newest + 'T00:00:00Z'); from.setUTCDate(from.getUTCDate() - (range === '2w' ? 13 : 6));
    const cutoff = from.toISOString().slice(0, 10);
    return dated.filter(i => i.dateAdded >= cutoff).sort(byEn);
  }

  function buildCategoryItems(catKey) {
    const cat = VOCAB[catKey];
    if (!cat) return [];
    return cat.items
      .filter(itemTierVisible)
      .map(item => Object.assign({ level: cat.level || 1, groupKey: catKey }, item));
  }

  // Tag-query themes - membership isn't a hand-picked list of whole
  // categories (like sources/groups below), it's "every item anywhere that
  // carries this tag", found by scanning every category once. Still respects
    // itemTierVisible per item, same as buildCategoryItems above. This is
  // deliberately the same membership concept as sources/groups (a named,
  // curated pool of words to drill) just resolved a different way - a word
  // doesn't need to be duplicated or manually added to a category list to
  // show up here, it just needs the tag, wherever it happens to actually
  // live.
  if (theme.tagQuery) {
    const items = [];
    // Words from an ordinalOrder list (days, months, numbers, dates...) keep
    // their own order, first and in list order, ahead of the rest in A-Z
    // (14 Dec 2026, Andrew: the navigation's groups had days and months A-Z) -
    // when they're at least half the group (see below).
    const ordinal = [];
    Object.keys(VOCAB).forEach(catKey => {
      buildCategoryItems(catKey).forEach(item => {
        if (tagQueryMatches(item.tags, theme.tagQuery)) (VOCAB[catKey].ordinalOrder ? ordinal : items).push(item);
      });
    });
    // {any:[...]} OR queries get dividerGroup treatment same as `groups`
    // below - grouped by which "any" tag matched (in the order that tag
    // appears in the any list), alphabetized within each group, so a
    // Collection like Core grammar words can move from a hand-picked
    // groups list to a tag query without losing the divider between
    // Verbs and Adjectives (added 2026-08-27 - a flat interleaved list
    // turned out to genuinely read worse for a mixed-part-of-speech
    // Collection like that one, not just "different").
    const anyQuery = theme.tagQuery && typeof theme.tagQuery === 'object' && !Array.isArray(theme.tagQuery) ? theme.tagQuery.any : null;
    if (anyQuery) {
      return ordinal.concat(items)
        .map((item, idx) => ({
          item, idx,
          groupIndex: anyQuery.findIndex(entry => item.tags && (Array.isArray(entry) ? entry : [entry]).some(tag => item.tags.includes(tag))),
        }))
        .sort((a, b) => {
          if (a.groupIndex !== b.groupIndex) return a.groupIndex - b.groupIndex;
          const ak = a.item.en.toLowerCase(), bk = b.item.en.toLowerCase();
          if (ak < bk) return -1;
          if (ak > bk) return 1;
          return a.idx - b.idx;
        })
        .map(({ item, groupIndex }) => Object.assign({ dividerGroup: groupIndex }, item));
    }
    // Only where the ordered words are at least half the group (days and
    // months, dates, times of day); a stray one among many stays A-Z.
    if (ordinal.length < items.length) return sortItemsAlphabetically(ordinal.concat(items));
    // In order first, a divider, then the rest A-Z.
    return ordinal.map(i => Object.assign({ dividerGroup: 0 }, i)).concat(sortItemsAlphabetically(items).map(i => Object.assign({ dividerGroup: 1 }, i)));
  }

  if (theme.noSort) {
    const items = [];
    theme.sources.forEach(catKey => {
      buildCategoryItems(catKey).forEach(item => items.push(item));
    });
    return items;
  }

  const items = [];
  (theme.groups || []).forEach((groupCatKeys, groupIndex) => {
    const groupItems = [];
    groupCatKeys.forEach(catKey => {
      buildCategoryItems(catKey).forEach(item => groupItems.push(item));
    });
    groupItems
      .map((item, idx) => ({ item, idx }))
      .sort((a, b) => {
        const ak = a.item.en.toLowerCase(), bk = b.item.en.toLowerCase();
        if (ak < bk) return -1;
        if (ak > bk) return 1;
        return a.idx - b.idx;
      })
      .forEach(({ item }) => items.push(Object.assign({ dividerGroup: groupIndex }, item)));
  });
  return items;
}

// Alphabetical by English meaning, case-insensitive, stable (true ties keep
// their original relative order) - same comparator as the grouped-theme sort
// above. Used to sort a plain VOCAB category's tile-selection view without
// touching the underlying stored array (see resolveVocabCategory) - that way
// Materials keeps its chronological/photo-order items array (dateAdded,
// source, etc. all still make sense read in that order) while what the user
// actually browses to pick words to drill is always alphabetical, same as
// every other category. Computed fresh each call rather than pre-sorted by
// hand in the data - cheap at this scale, and removes the maintenance chore
// of manually re-alphabetizing VOCAB every time a word gets added or edited
// (which is how lists used to end up out of order).
// OPPOSITES (29 Nov 2026, Andrew: big / small, new / old... the pairs make
// the words easier to remember). A word can name its opposite: opp is the
// opposite's word ('ちいさい'), word|meaning where the word alone is
// ambiguous ('あつい|hot (weather)' - two あつい), or a list where there are
// two (たかい: やすい and ひくい).
function oppRefs(item) { return item && item.opp ? (Array.isArray(item.opp) ? item.opp : [item.opp]) : []; }
// The word an opp reference names, from every list (shown or not).
function findVocabWord(ref) {
  const [w, en] = String(ref).split('|');
  for (const k of Object.keys(VOCAB)) {
    const hit = (VOCAB[k].items || []).find(i => i.jp === w && (!en || i.en === en));
    if (hit) return hit;
  }
  return null;
}
// A list with pairOpposites set shows each pair side by side, the pairs in
// the order the words were added (lesson order: いい before わるい, おおきい
// before ちいさい), a word's opposite(s) straight after it - and their
// opposites too, so たかい brings やすい and ひくい - then the words with no
// opposite in the list, alphabetically as before.
function pairOpposites(items) { return oppositeRows(items).items; }

// ROWS (30 Nov 2026): a list can be laid out in rows of related words - one
// row per pair of opposites, rather than three to a row with the pairs
// falling across the row breaks. A list asks for it with rows: '<name>'; a
// grouper of that name (ROW_GROUPERS here, or the app's APP.rowGroupers)
// takes the list's sorted words and returns { items, rows, restLabel }:
// the words in order, the sizes of the leading rows (2 for a pair, 3 for
// たかい / やすい / ひくい), and a heading for the rest, which follow in the
// usual grid. Kept general on purpose (Andrew: other natural pairs may come
// - a noun list with masculine and feminine side by side, say) - but meant
// for real pairs, not every set of words that happens to come in fours.
const ROW_GROUPERS = { opposites: items => oppositeRows(items) };
function rowGroups(name, items) {
  const g = (APP.rowGroupers && APP.rowGroupers[name]) || ROW_GROUPERS[name];
  return g ? g(items) : { items, rows: [] };
}
function oppositeRows(items) {
  // Ties (a batch added the same day) keep the order they're written in.
  const dataOrder = new Map();
  Object.keys(VOCAB).forEach(k => (VOCAB[k].items || []).forEach(i => { if (!dataOrder.has(i.jp + '|' + i.en)) dataOrder.set(i.jp + '|' + i.en, dataOrder.size); }));
  const pos = i => { const n = dataOrder.get(i.jp + '|' + i.en); return n === undefined ? 1e9 : n; };
  const byAdded = items.slice()
    .sort((a, b) => (a.dateAdded || '').localeCompare(b.dateAdded || '') || pos(a) - pos(b));
  const find = ref => { const [w, en] = String(ref).split('|'); return items.find(i => i.jp === w && (!en || i.en === en)); };
  const mates = item => {
    const out = oppRefs(item).map(find).filter(Boolean);
    items.forEach(o => { if (o !== item && oppRefs(o).some(r => find(r) === item) && !out.includes(o)) out.push(o); });
    return out;
  };
  const placed = new Set(), paired = [], rows = [];
  byAdded.forEach(item => {
    if (placed.has(item) || !mates(item).length) return;
    const queue = [item], start = paired.length;
    while (queue.length) {
      const w = queue.shift();
      if (placed.has(w)) continue;
      placed.add(w); paired.push(w);
      mates(w).forEach(m => { if (!placed.has(m)) queue.push(m); });
    }
    rows.push(paired.length - start);
  });
  return { items: paired.concat(items.filter(i => !placed.has(i))), rows, restLabel: tx('tiles.noOpposite') };
}
// The note under an answer: "Opposite: ちいさい (small)".
function oppositeNote(q) {
  const refs = q && q.opp ? (Array.isArray(q.opp) ? q.opp : [q.opp]) : [];
  if (!refs.length) return '';
  const words = refs.map(r => { const w = findVocabWord(r); const jp = String(r).split('|')[0]; return w ? `${jp} (${w.en})` : jp; });
  return tx('drill.opposite', { w: words.join(', ') });
}

function sortItemsAlphabetically(items) {
  return items
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const ak = a.item.en.toLowerCase(), bk = b.item.en.toLowerCase();
      if (ak < bk) return -1;
      if (ak > bk) return 1;
      return a.idx - b.idx;
    })
    .map(({ item }) => item);
}

// Synthesized theme "categories" are kept in their own cache, deliberately
// separate from VOCAB itself - merging them into VOCAB would make every
// Object.keys(VOCAB) scan (startRandomMatchEverything, buildMatchCategoryList,
// etc.) double-count items that a theme pulls in from existing categories.
// Rebuilt on every call rather than memoized long-term, so a theme screen
// always reflects the current custom-content toggle state.
const THEME_CACHE = {};
function resolveVocabCategory(key) {
  if (VOCAB[key]) {
    const cat = VOCAB[key];
    // FLIP PILOT (2026-08-26) - tagQuery on a VOCAB entry (as opposed to a
    // THEMES entry) means this category's display is sourced by scanning for
    // the tag rather than reading `items` directly, even though `items`
    // still physically stores the words. Deliberately does NOT reuse
    // getThemePool's tagQuery branch or buildCategoryItems - both stamp
    // `level`/`groupKey` onto every item for the theme-pooled border-colour
    // feature (see LEVEL_BORDER_COLORS), which is correct for a multi-source
    // Collection but would be a visible regression here: a single-category
    // screen like this has never shown tier-coloured borders, and gaining
    // them now (just because the resolution mechanism changed) would be
    // exactly the kind of "nobody asked for this" side effect the flip is
    // supposed to avoid. So this scan intentionally returns bare items,
    // structurally identical to what the plain `items` path below returns -
    // verified byte-for-byte against the pre-flip output for vocab-weather,
    // the first category migrated this way.
    //
    // tagQuery here can be a single tag string (as above) or an array of
    // tags required together (AND) - see tagQueryMatches. The array form is
        // what lets a category query e.g. ['food','shopping'] instead of just
        // 'food', so it only picks up its own words where a topic tag is shared.
    //
    // Respects cat.ordinalOrder the same way the includeItems branch below
    // does - Numbers, Days, Months, Days of the month, Time and the zodiac-
    // ordered Animals all carry a taught sequence that alphabetizing would
        // scramble.
    if (cat.tagQuery) {
      const items = [];
      Object.keys(VOCAB).forEach(srcKey => {
        const srcCat = VOCAB[srcKey];
        (srcCat.items || []).forEach(item => {
          if (itemTierVisible(item) && tagQueryMatches(item.tags, cat.tagQuery)) items.push(item);
        });
      });
      if (cat.ordinalOrder) return Object.assign({}, cat, { items });
      const sorted = sortItemsAlphabetically(items);
      return Object.assign({}, cat, cat.rows ? rowGroups(cat.rows, sorted) : { items: sorted });
    }
    // includeItems lets a category display a word it doesn't actually store -
    // the word stays a single entry, kept in whichever category is its real
    // home. The reference names the source category and the word's romaji -
    // the Japanese data's field; Portuguese doesn't use includeItems yet.
    // Resolved fresh here rather than stored, same reasoning as theme pools
    // below - always reflects the current state of the source category.
    // Scoring needs no special handling: progress is keyed by the word's own
    // jp+en text (see kanaScores), not by which category holds it, so this
    // is naturally one shared score no matter which screen you drill it from.
    if (cat.includeItems && cat.includeItems.length) {
      const extra = cat.includeItems.map(ref => {
        const sourceCat = VOCAB[ref.cat];
        const item = sourceCat && sourceCat.items.find(i => i.romaji === ref.romaji);
        // Tagged with the true source category/level (not this one) so the
        // border colour and any future tier-specific display stays honest
        // about where the word actually lives.
        return item ? Object.assign({ level: sourceCat.level || 1, groupKey: ref.cat }, item) : null;
      }).filter(Boolean);
      const items = cat.items.concat(extra);
      if (cat.ordinalOrder) return Object.assign({}, cat, { items });
      return Object.assign({}, cat, { items: sortItemsAlphabetically(items) });
    }
    // ordinalOrder categories (days of the week/month, months, numbers,
    // the zodiac-ordered animal set, time vocab's past/present/future
    // groupings) carry a taught sequence that alphabetizing would destroy -
    // everything else gets sorted for browsability on the tile-selection
    // screen. Returns a shallow copy so VOCAB[key].items itself is never
    // reordered - other call sites (startVocabReadingDeck, sentence-builder
    // helpers, average-score calcs) read VOCAB[key].items directly and don't
    // care about display order, but do care that dateAdded/source stay in
    // their original entry order.
    if (cat.ordinalOrder) return cat;
    const sorted = sortItemsAlphabetically(cat.items);
    return Object.assign({}, cat, cat.rows ? rowGroups(cat.rows, sorted) : { items: sorted });
  }
  if (key === VOCAB_SEARCH_KEY) {
    // Not a real category or a theme - a one-off pool built fresh by
    // submitVocabSearch() each time a search is run, stashed here so the
    // tile-selection screen (which always resolves its category through
    // this function) can find it the same way it finds everything else.
    // isTheme is deliberately left false/unset: unlike Collections, a search
    // result set is usually small and genuinely useful to select all of, so
    // "Select all" stays available (see showVocabTileSelection).
    if (!lastVocabSearchResults) return null;
    return {
      label: tx('search.label', { q: lastVocabSearchResults.query }),
      chars: '',
      items: lastVocabSearchResults.items,
      hasReference: true,
      noMeaningMode: false,
    };
  }
  const theme = THEMES[key];
  if (!theme) return null;
  const rowed = theme.rows ? rowGroups(theme.rows, getThemePool(key)) : { items: getThemePool(key) };
  THEME_CACHE[key] = {
    label: theme.label,
    chars: theme.chars || '',
    items: rowed.items,
    rows: rowed.rows,
    restLabel: rowed.restLabel,
    hasReference: true,
    noMeaningMode: false,
    isTheme: true,
    about: theme.about, // a group's own explanation (16 Nov 2026: Portuguese's Colours)
  };
  return THEME_CACHE[key];
}

// Search across whatever's currently visible (see itemTierVisible) - matches
// against the English, the word and its Brazilian form, deliberately not
// seenAs: that's incidental sentence context, not
// vocab that was actually taught or added on purpose, and searching it
// would surface words by way of unrelated background text. Enter/submit
// only, not live-as-you-type - a live version would be re-filtering a
// results screen out from under you on every keystroke, which is exactly
// the kind of thing that's obvious in hindsight and easy to miss up front.
//
// Matching is word-start, not plain substring - checked against the real
// data before landing here: a plain substring search for "up" pulled back
// 20 words, but only 6 were actually about "up" (get up, wake up, line up,
// drink up, tie up, hold up to) - the other 14 were coincidence, "up"
// happening to sit inside soup, occupied, supermarket,
// support, and so on, with no connection to the query at all. Splitting
// each field into words and requiring the query to be the START of one of
// them fixes that (up no longer matches the middle of "occupied") while
// staying far more flexible than matching only the start of the whole
// field the way it might look from the outside - "cred" still finds
// "credit card", "pillo" still finds every pillow entry, "exit" still finds
// exit/west exit/emergency exit. A multi-word query (e.g. "west exit")
// requires every word typed to start some word in the entry, not the exact
// phrase - so word order/spacing in what you type doesn't have to match
// the entry exactly either.
const VOCAB_SEARCH_KEY = 'vocab-search-results';
let lastVocabSearchResults = null; // { query, items } - see resolveVocabCategory
// Accent-blind (Portuguese build): "cafe" finds café, "nao" finds não.
function vocabSearchWords(str) {
  return str ? str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(Boolean) : [];
}
// The × only shows while there's something to clear.
// Portuguese answer size: as big as fits in a half-width option.
function optPtSize(text) {
  const n = String(text || '').length;
  return n <= 10 ? 20 : n <= 14 ? 17 : n <= 18 ? 15 : 13;
}
function optPtHtml(idx, text) {
  return `<span class="opt-num">${idx + 1}</span><span class="opt-rd opt-pt" style="font-size:${optPtSize(text)}px">${escapeHtmlText(text)}</span>`;
}
function syncVocabSearchClear() {
  const input = document.getElementById('vocab-search-input');
  const x = document.getElementById('vocab-search-clear');
  if (input && x) x.style.display = input.value ? 'flex' : 'none';
}
function clearVocabSearch() {
  const input = document.getElementById('vocab-search-input');
  const msgEl = document.getElementById('vocab-search-message');
  if (!input) return;
  input.value = '';
  if (msgEl) msgEl.style.display = 'none';
  syncVocabSearchClear();
  input.focus();
}
function handleVocabSearchKeydown(e) {
  if (e.key === 'Enter') submitVocabSearch();
}
function submitVocabSearch() {
  const input = document.getElementById('vocab-search-input');
  const msgEl = document.getElementById('vocab-search-message');
  const raw = input.value.trim();
  if (raw.length < 2) {
    msgEl.textContent = tx('search.tooShort');
    msgEl.style.display = 'block';
    return;
  }
  const queryWords = vocabSearchWords(raw);
  const results = [];
  Object.keys(VOCAB).forEach(catKey => {
    const cat = VOCAB[catKey];
    cat.items.forEach(item => {
      if (!itemTierVisible(item)) return;
      // The meaning, and the word in Latin letters: its stored romaji (Japanese) or the word itself.
      const itemWords = vocabSearchWords(item.en).concat(vocabSearchWords(item.romaji !== undefined ? item.romaji : item.jp), vocabSearchWords(item.br));
      const matches = queryWords.every(qw => itemWords.some(iw => iw.startsWith(qw)));
      if (matches) {
                // Tagged with level/groupKey the same way getThemePool tags pooled
                // theme items, so results from several categories get the same
                // border colours (see LEVEL_BORDER_COLORS).
        // Each word once, even where it sits in more than one list.
        if (!results.some(r => r.jp === item.jp && r.en === item.en))
          results.push(Object.assign({ level: cat.level || 1, groupKey: catKey }, item));
      }
    });
  });
  if (results.length === 0) {
    msgEl.textContent = tx('search.nothing', { q: raw });
    msgEl.style.display = 'block';
    return;
  }
  msgEl.style.display = 'none';
  // The app switches screens by toggling display:none, not a real page
  // navigation, so nothing forces the input to release focus on its own -
  // on some mobile browsers a focused element doesn't reliably blur just
  // because its screen becomes hidden, which left the pill's :focus-within
  // gold border stuck on permanently after the first search. Blurring here,
  // right as we're about to navigate away, is the actual moment focus
  // should end.
  input.blur();
  lastVocabSearchResults = { query: raw, items: sortItemsAlphabetically(results) };
  // Fresh selection state every search - vocabTileSelected persists per
  // category key by design (so revisiting a real category remembers what
  // you had picked), but VOCAB_SEARCH_KEY's underlying item pool is
  // different on every search, so a leftover Set of indices from a
  // previous, unrelated search would select the wrong words entirely.
  vocabTileSelected[VOCAB_SEARCH_KEY] = new Set();
  vocabTileRandomMode[VOCAB_SEARCH_KEY] = false;
  showVocabTileSelection(VOCAB_SEARCH_KEY);
}




let deck = [], current = 0, score = 0, wrong = 0, hints = 0, answered = false, missed = [];
let hintUsedThisQuestion = false;
let lastDeckBuilder = null;
// DRILL MODES (2026-10-10). A word has two faces - the word and its
// meaning - so forward questions always ask for the English, and:
//   Reverse - see the English, answer in Portuguese
//   Type    - type the Portuguese yourself. On its own it implies Reverse
//             (typing English back is free prose and can't be marked
//             reliably); with Listen it becomes dictation - hear it, write it.
//   Listen  - hear the Portuguese instead of seeing it. Off while reversed.
let vocabReversed = false;
let typeAnswerMode = false;
let listenMode = false;
// Say it out loud (2026-10-11): self-marked recall - see renderSayQuestion.
let sayMode = false;
// The Random page's own switches. The three globals above are whatever the
// drill in progress uses - a category screen's drill sets them from that
// category's switches - so the Random page keeps its choices here and
// copies them across when its Start is pressed (startSelectedRandom).
// An app can add its own (Japanese: drill by meaning) - APP.randomModes.
const randomModes = Object.assign({ reversed: false, type: false, listen: false, say: false }, APP.randomModes);

// What a word question actually does, from the three switches above.
function wordQuestionMode() {
  if (sayMode) return 'say';
  if (listenMode && soundAllowed()) return typeAnswerMode ? 'dictation' : 'listen';
  if (vocabReversed || typeAnswerMode) return typeAnswerMode ? 'type' : 'reversed';
  return 'forward';
}

function toggleVocabReversed() {
  randomModes.reversed = !randomModes.reversed;
  if (randomModes.reversed) randomModes.listen = false;
  syncVocabModeToggles();
}

function toggleTypeAnswerMode() {
  randomModes.type = !randomModes.type;
  // Typing turns off an app's modes that rule it out (Japanese: drill by meaning).
  if (randomModes.type) (APP.modeCards || []).forEach(x => { if ((x.blocks || []).includes('type')) randomModes[x.mode] = false; });
  syncVocabModeToggles();
}

function toggleListenMode() {
  if (!randomModes.listen && !soundAllowed()) return;
  randomModes.listen = !randomModes.listen;
  if (randomModes.listen) randomModes.reversed = false;
  syncVocabModeToggles();
}

function toggleSayMode() {
  randomModes.say = !randomModes.say;
  syncVocabModeToggles();
}

function applyRandomModes() {
  sayMode = randomModes.say;
  vocabReversed = randomModes.reversed;
  typeAnswerMode = randomModes.type;
  listenMode = randomModes.listen && soundAllowed();
  (APP.modeCards || []).forEach(x => { if (x.apply) x.apply(!!randomModes[x.mode]); });
}

// A mode switch and its landscape copy (id + '-l'), where the page has one.
function eachModeCard(id, fn) { [id, id + '-l'].forEach(i => { const c = document.getElementById(i); if (c) fn(c); }); }
// An app's own drill-mode switches, beside the core's (APP.modeCards, Japanese:
// drill by meaning): { id, mode, disabledWhen(modes), blocks: [core modes it
// rules out], apply(on) } - and the same for word-tile screens (APP.tileModeCards).
function syncVocabModeToggles() {
  const m = randomModes, extra = APP.modeCards || [];
  const blocked = mode => extra.some(x => m[x.mode] && (x.blocks || []).includes(mode));
  extra.forEach(x => eachModeCard(x.id, c => { c.classList.toggle('selected', !!m[x.mode]); c.classList.toggle('disabled', !!x.disabledWhen(m)); }));
  [['reversed-mode-toggle-card', m.reversed],
   ['type-answer-toggle-card', m.type],
   ['listen-toggle-card', m.listen]]
    .forEach(([id, on]) => eachModeCard(id, c => c.classList.toggle('selected', on)));
  const say = document.getElementById('say-toggle-card');
  if (say) say.classList.toggle('selected', m.say);
  eachModeCard('reversed-mode-toggle-card', c => c.classList.toggle('disabled', m.listen || m.say || blocked('reversed')));
  eachModeCard('type-answer-toggle-card', c => c.classList.toggle('disabled', m.say || blocked('type')));
  eachModeCard('listen-toggle-card', c => c.classList.toggle('disabled', m.reversed || m.say || !soundAllowed() || blocked('listen')));
}





// Fisher-Yates (2026-10-10). The old sort(() => Math.random() - 0.5) is a
// known biased shuffle: with 4 answer options the first one (the correct
// answer, since options are built as [answer, ...distractors]) landed in
// position 1 about 28% of the time and position 4 only 19%, instead of 25%
// each (6 of 12 correct answers were landing in position 1).
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}


// A word in the language being learnt, as HTML: the language's own display
// rule (Japanese: small kana sized right), or plain escaped text.
function displayWordHtml(text) { return LANG.displayHtml ? LANG.displayHtml(text) : escapeHtmlText(text); }
function escapeHtmlText(str) {
  if (str === undefined || str === null) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}


// Finds where the drilled word sits inside its own seenAs example sentence,
// so it can be highlighted: a plain search first, then (for words whose
// ending changes in the sentence) the same with the last 1-2 characters
// dropped. Returns null when it isn't there; the sentence then shows plain.
function findSeenAsHighlightRange(word, sentence) {
  if (!word || !sentence) return null;
  let idx = sentence.indexOf(word);
  if (idx !== -1) return { start: idx, end: idx + word.length };
  for (let strip = 1; strip <= 2 && word.length - strip >= 1; strip++) {
    const stem = word.slice(0, word.length - strip);
    idx = sentence.indexOf(stem);
    if (idx !== -1) return { start: idx, end: idx + stem.length };
  }
  return null;
}

// Renders a seenAs sentence with the drilled word highlighted where it can
// be found (see findSeenAsHighlightRange) - split into before / match / after
// first, so each piece is escaped and marked separately.
function renderSeenAsHtml(word, sentence) {
  const range = findSeenAsHighlightRange(word, sentence);
  if (!range) return displayWordHtml(sentence);
  const before = sentence.slice(0, range.start);
  const match = sentence.slice(range.start, range.end);
  const after = sentence.slice(range.end);
  return displayWordHtml(before) + '<mark class="seen-as-highlight">' + displayWordHtml(match) + '</mark>' + displayWordHtml(after);
}

// Rough plausibility score between two option strings (the word or its English,
// gloss, whichever field is being tested) - same starting letter counts as a
// strong signal of shared "sound", similar length as a weaker one. Used to
// bias distractor selection toward options that are actually confusable,
// rather than pure-random words from the pool.
function distractorSimilarity(candidateVal, correctVal) {
  let score = 0;
  if (candidateVal[0] && correctVal[0] && candidateVal[0].toLowerCase() === correctVal[0].toLowerCase()) score += 3;
  const lenDiff = Math.abs(candidateVal.length - correctVal.length);
  score += Math.max(0, 3 - lenDiff);
  return score;
}

// Picks distractors that are guaranteed distinct from the correct item AND
// from each other, on whichever field is actually shown/matched for the
// current drill mode. Without this, two different words
// that happen to share an English gloss could produce duplicate visible
// options, and since both would carry the same dataset.value in meaning
// mode, tapping either would register as correct.
//
// Classmate feedback: pure-random distractors from the whole pool are often
// so dissimilar (wildly different length or starting sound) that you can
// eliminate wrong options on sight without actually recognising the word -
// e.g. the word starts with "ga" and only one of four random options
// happens to start with "g". Biasing toward more confusable
// candidates (matching first letter/length) forces genuine recognition
// instead, without pulling in words from outside the existing pool.
function pickDistractorItems(pool, correctItem, count) {
    // In reversed and typed modes the options are words in the language being
    // learnt; otherwise their English.
  const mode = wordQuestionMode();
  // Which of a word's faces the options show: the app can say (Japanese:
  // romaji, or English when drilling by meaning) - APP.optionField.
  const field = APP.optionField ? APP.optionField(mode) : (mode === 'reversed' || mode === 'type') ? 'jp' : 'en';
  const correctVal = correctItem[field];
  const seen = new Set([correctVal]);
  const candidates = [];
  for (const candidate of shuffle([...pool])) {
    const val = candidate[field];
    // Same spelling, different word (いま "now" / いま "living room", かい,
    // なん): as an option it would also be a right answer, so never offered.
    if (candidate !== correctItem && candidate.jp === correctItem.jp) continue;
    // Same meaning, different word (あか / あかい, both "red"): also a right
    // answer, so never offered either (13 Nov 2026, the Colours group).
    if (candidate !== correctItem && candidate.en === correctItem.en) continue;
    if (!seen.has(val)) {
      seen.add(val);
      candidates.push(candidate);
    }
  }
  // The shuffle above still supplies randomness among equally-plausible
  // candidates; this sort just biases which ones make the cut.
  candidates.sort((a, b) => distractorSimilarity(b[field], correctVal) - distractorSimilarity(a[field], correctVal));
  return candidates.slice(0, count);
}












// Tile-selection reference for flat vocab categories (Colours, Trip-prep) —
// no sections/pills needed since these are single unordered lists.
let vocabTileCategory = null;
const vocabTileSelected = {};
const vocabTileListKey = {}; // categoryKey -> the list its selection belongs to (see showVocabTileSelection)
const vocabTileReversedMode = {}; // categoryKey -> boolean, remembered independently per category
const vocabTileTypeAnswerMode = {}; // same idea, for the typed-answer toggle (2026-09-22)
const vocabTileListenMode = {}; // same idea, for the listening toggle (2026-10-07)
const vocabTileSayMode = {}; // and for Say it out loud (2026-10-11)
// Flashcards or Study (14 Nov 2026): categoryKey -> 'cards' | 'study' | none.
const vocabTileCardMode = {};
function toggleVocabTileCardMode(kind) {
  const categoryKey = vocabTileCategory;
  vocabTileCardMode[categoryKey] = vocabTileCardMode[categoryKey] === kind ? null : kind;
  syncVocabTileModeToggles(categoryKey);
}
// categoryKey -> boolean. When true, a "Select random 20" pick is active: the
// real selection (used for drilling) is a genuine random 20, but every tile
// is shown as selected and made non-interactive, so there's no visual way to
// tell which 20 were actually picked. Only relevant for theme screens.
const vocabTileRandomMode = {};


function toggleVocabTileReversedMode() {
  const categoryKey = vocabTileCategory;
  vocabTileReversedMode[categoryKey] = !vocabTileReversedMode[categoryKey];
  if (vocabTileReversedMode[categoryKey]) vocabTileListenMode[categoryKey] = false;
  syncVocabTileModeToggles(categoryKey);
}

function toggleVocabTileTypeAnswerMode() {
  const categoryKey = vocabTileCategory;
  vocabTileTypeAnswerMode[categoryKey] = !vocabTileTypeAnswerMode[categoryKey];
  if (vocabTileTypeAnswerMode[categoryKey]) (APP.tileModeCards || []).forEach(x => { if ((x.blocks || []).includes('type')) x.off(categoryKey); });
  syncVocabTileModeToggles(categoryKey);
}

function toggleVocabTileSayMode() {
  const categoryKey = vocabTileCategory;
  vocabTileSayMode[categoryKey] = !vocabTileSayMode[categoryKey];
  syncVocabTileModeToggles(categoryKey);
}

function toggleVocabTileListenMode() {
  const categoryKey = vocabTileCategory;
  if (!vocabTileListenMode[categoryKey] && !soundAllowed()) return;
  vocabTileListenMode[categoryKey] = !vocabTileListenMode[categoryKey];
  if (vocabTileListenMode[categoryKey]) vocabTileReversedMode[categoryKey] = false;
  syncVocabTileModeToggles(categoryKey);
}

// Per-category twin of the global syncVocabModeToggles (see its own
// comment) - same three-way mutual exclusion (typed answers only make sense
// for the plain forward reading question), just reading/writing the
// per-categoryKey objects above instead of the three bare globals, since
// every one of these already persists independently per category.
function syncVocabTileModeToggles(categoryKey) {
  const reversedOn = !!vocabTileReversedMode[categoryKey];
  const typeOn = !!vocabTileTypeAnswerMode[categoryKey];
  const listenOn = !!vocabTileListenMode[categoryKey];
  const sayOn = !!vocabTileSayMode[categoryKey];
  const s = { reversed: reversedOn, type: typeOn, listen: listenOn, say: sayOn };
  const extra = APP.tileModeCards || [];
  const blocked = mode => extra.some(x => x.on(categoryKey) && (x.blocks || []).includes(mode));
  extra.forEach(x => { const c = document.getElementById(x.id); if (c) { c.classList.toggle('selected', x.on(categoryKey)); c.classList.toggle('disabled', !!x.disabledWhen(s)); } });
  const reversedCard = document.getElementById('vocab-tile-reversed-mode-card');
  if (reversedCard) {
    reversedCard.classList.toggle('selected', reversedOn);
    reversedCard.classList.toggle('disabled', listenOn || sayOn || blocked('reversed'));
  }
  const typeCard = document.getElementById('vocab-tile-type-answer-card');
  if (typeCard) {
    typeCard.classList.toggle('selected', typeOn);
    typeCard.classList.toggle('disabled', sayOn || blocked('type'));
  }
  const listenCard = document.getElementById('vocab-tile-listen-card');
  if (listenCard) {
    listenCard.classList.toggle('selected', listenOn);
    listenCard.classList.toggle('disabled', reversedOn || sayOn || !soundAllowed() || blocked('listen'));
  }
  const sayCard = document.getElementById('vocab-tile-say-card');
  if (sayCard) sayCard.classList.toggle('selected', sayOn);
  // Flashcards and Study take the place of how you answer: typing, listening
  // and Say it step aside while one is on (the direction still applies).
  const cardMode = vocabTileCardMode[categoryKey];
  // (Study left word lists 2 Dec 2026 - Play through does that job; its
  // card id stays here harmlessly in case a page still has one.)
  [['vocab-tile-cards-card', 'cards'], ['vocab-tile-study-card', 'study']].forEach(([id, kind]) => {
    const c = document.getElementById(id);
    if (c) c.classList.toggle('selected', cardMode === kind);
  });
  if (cardMode) ['vocab-tile-type-answer-card', 'vocab-tile-listen-card', 'vocab-tile-say-card'].forEach(id => {
    const c = document.getElementById(id);
    if (c) c.classList.add('disabled');
  });
}

// Maps a category key to the reference screen(s) shown on its tile-selection
// screen: { 'vocab-key': [{ label, fn }] }. Each reference function sets its
// own vocabRefBackTarget so Back returns to that selection screen. The
// Portuguese app has none yet; the mechanism stays for apps that do.
// Reference pages linked under a word list's tiles, by category - APP.categoryLinks.
const CATEGORY_REFERENCE_LINKS = APP.categoryLinks || {};

function showVocabTileSelection(categoryKey) {
  vocabTileCategory = categoryKey;
  if (!vocabTileSelected[categoryKey]) vocabTileSelected[categoryKey] = new Set();
  const cat = resolveVocabCategory(categoryKey);
  // A selection is kept by position in the list, so it only means the same
  // words while the list is the same. If the list has changed since (a
  // setting such as Japanese's Tourist or Untaught words switched off, or new
  // words added), the old selection is cleared rather than pointing at the
  // wrong words - or past the end, which once left Drill doing nothing.
  const listKey = cat.items.map(i => i.jp + '|' + i.en).join('\n');
  if (vocabTileListKey[categoryKey] !== undefined && vocabTileListKey[categoryKey] !== listKey) {
    vocabTileSelected[categoryKey].clear();
    vocabTileRandomMode[categoryKey] = false;
  }
  vocabTileListKey[categoryKey] = listKey;
  document.getElementById('vocab-tile-selection-title').textContent = cat.label;
  const refLinks = document.getElementById('vocab-tile-selection-ref-links');
  if (refLinks) {
    refLinks.innerHTML = '';
    (CATEGORY_REFERENCE_LINKS[categoryKey] || []).forEach(({ label, fn }) => {
      const card = document.createElement('div');
      card.className = 'vocab-ref-card';
      card.innerHTML = `<span>${label}</span><span class="vocab-ref-arrow">→</span>`;
      card.onclick = fn;
      refLinks.appendChild(card);
    });
    // Latest words: how far back to look (see getThemePool's latestWords).
    if (categoryKey === 'theme-latest-words') {
      const row = document.createElement('div');
      row.className = 'level-filter-row latest-range-row';
      const cur = appSettings.latestWordsRange || APP.latestWordsDefault || 'batch';
      // An app can offer its own ranges (APP.latestRanges - Japanese adds This level).
      (APP.latestRanges || [['batch', tx('latest.batch')], ['1w', tx('latest.1w')], ['2w', tx('latest.2w')]]).forEach(([key, label]) => {
        const btn = document.createElement('button');
        btn.className = 'level-pill' + (key === cur ? ' active' : '');
        btn.textContent = label;
        btn.onclick = () => setLatestWordsRange(key);
        row.appendChild(btn);
      });
      refLinks.appendChild(row);
    }
    // A group can explain itself (cat.about: a few short paragraphs, shown
    // under the title - 13 Nov 2026, Japanese's Colours: which colours are
    // い-adjectives and which only nouns).
    (cat.about || []).forEach(text => {
      const p = document.createElement('div');
      p.className = 'settings-sub cat-about';
      p.innerHTML = displayWordHtml(text);
      refLinks.appendChild(p);
    });
  }
  syncTileSoundControls(categoryKey);
  buildVocabTileGrid(categoryKey);
  refreshKanaScoreShading('vocab-tile-grid');
  updateSelectAllVocabTilesLabel();
  syncVocabDrillBtn();
  syncVocabTileModeToggles(categoryKey);
  // noMeaningMode categories hide the meaning toggle specifically (there's
  // no distinct "meaning" to highlight - see its own definition above) but
  // still get the reversed/typed-answer toggles, which are both about
  // reading, not meaning - syncVocabTileModeToggles above already set their
  // selected/disabled state correctly, this just layers the extra display
  // rule on top for the one card that needs it.
  // Select all everywhere, Groups included, unless the app leaves it off
  // Groups (APP.groupSelectAll: false - Japanese, where Groups are big); the
  // random pick depends only on size (see syncVocabDrillBtn's comment).
  const selectAllCard = document.getElementById('vocab-tile-select-all-card');
  if (selectAllCard) selectAllCard.style.display = (cat.isTheme && APP.groupSelectAll === false) ? 'none' : 'flex';
  // The app's own cards on this screen (APP.onTileScreen - Japanese: show
  // romaji, drill by meaning).
  if (APP.onTileScreen) APP.onTileScreen(categoryKey, cat);
  const randomCard = document.getElementById('vocab-tile-random20-card');
  if (randomCard) randomCard.style.display = currentRandomPickSize(categoryKey) ? 'flex' : 'none';
  updateRandomVocabTilesLabel();
  showScreen('vocab-tile-selection');
}

function setLatestWordsRange(range) {
  if ((appSettings.latestWordsRange || APP.latestWordsDefault || 'batch') === range) return;
  appSettings.latestWordsRange = range;
  saveSettings();
  // The word list changes underneath, so any picked tiles no longer line up.
  vocabTileSelected['theme-latest-words'] = new Set();
  if (typeof vocabTileRandomMode !== 'undefined') vocabTileRandomMode['theme-latest-words'] = false;
  showVocabTileSelection('theme-latest-words');
}

const COLOUR_HUES = {
  red: [229, 72, 77], blue: [77, 136, 229], yellow: [229, 195, 46], green: [77, 199, 113],
  brown: [160, 104, 77], purple: [155, 89, 208], pink: [229, 77, 155], orange: [229, 138, 77],
  grey: [165, 165, 165], indigo: [88, 86, 214],
};
// A group whose tiles carry their colour on the edge: Colours, and any group
// marked colourTiles (Japanese's L4 Colours, 13 Nov 2026).
const isColourTileGroup = key => key === 'vocab-colours' || !!(VOCAB[key] && VOCAB[key].colourTiles) || !!(THEMES[key] && THEMES[key].colourTiles);

// Level-colour borders, for theme screens only (items pooled from several
// source categories at once, so a tile's own level isn't otherwise visible).
// Deliberately distinct from --accent (gold), which .selected already owns -
// same border-slot handoff the Colours category already does: level colour
// while unselected, gold once selected.
//
// Keys are per-item tags (encountered / curated) or course levels (1, 2...).
// The Portuguese app has no levels, so no level-coloured tile borders.
// Tile edge colour by when a word was met (Japanese: L1-L4, Tourist...) - APP.levelColors.
const LEVEL_BORDER_COLORS = APP.levelColors || {};

// Resolves which LEVEL_BORDER_COLORS key applies to a pooled item: its own
// tags first (encountered / curated), then its level.
function itemColorKey(item) {
  // An app can work out the colour itself (Japanese: a taught word takes
  // its earliest level) - APP.itemColorKey.
  if (APP.itemColorKey) return APP.itemColorKey(item);
  if (item.tags) {
    if (item.tags.includes('curated')) return 'curated';
    if (item.tags.includes('encountered')) return 'encountered';
  }
  return item.level;
}
// A tile's edge in its level colour, 2px, dashed for the levels an app
// lists in APP.dashedLevels (Japanese: Tourist, Untaught, Genki); a
// selected tile keeps the gold edge, so only the width and style are set.
function applyLevelTileEdge(tile, item, selected) {
  const key = itemColorKey(item);
  const colour = LEVEL_BORDER_COLORS[key];
  if (!colour) return;
  tile.style.borderWidth = '2px';
  tile.style.borderStyle = (!selected && (APP.dashedLevels || []).includes(key)) ? 'dashed' : '';
  if (!selected) tile.style.borderColor = colour;
}

function interpolateRgb(from, to, t) {
  return from.map((f, i) => Math.round(f + (to[i] - f) * t));
}

// Colours category only: border shows the tile's own hue, at an intensity that
// scales with confidence (dim/grey at low scores, vivid at high scores).
// Black and white use a grayscale range instead, since "saturation of black"
// isn't a meaningful thing to show.
function colourBorderStyle(en, score) {
  if (score === undefined || score === null) return null;
  const t = Math.max(0, Math.min(1, (score + 2) / 4));
  let rgb;
  if (en === 'black') rgb = interpolateRgb([40, 40, 40], [150, 150, 150], t);
  else if (en === 'white') rgb = interpolateRgb([120, 120, 120], [255, 255, 255], t);
  else rgb = interpolateRgb([90, 90, 90], COLOUR_HUES[en] || [150, 150, 150], t);
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}


// Tap-to-hear on tiles can be limited to some word lists (APP.tapToHearIn).
function tapToHearOffered(categoryKey) { return !APP.tapToHearIn || APP.tapToHearIn(categoryKey); }
function tileSpeakModeActive(categoryKey) {
  return soundAllowed() && !!appSettings.tileTapToSpeak && tapToHearOffered(categoryKey);
}
function syncTileSoundControls(categoryKey) {
  const speakCard = document.getElementById('vocab-tile-speak-card');
  if (speakCard) {
    speakCard.style.display = (SPEECH_SUPPORTED && tapToHearOffered(categoryKey)) ? 'flex' : 'none';
    speakCard.classList.toggle('selected', !!appSettings.tileTapToSpeak);
    speakCard.classList.toggle('disabled', !soundAllowed()); // muted: greyed out
  }
  updateTileSelectionSubText(categoryKey);
}
function updateTileSelectionSubText(categoryKey) {
  const sub = document.getElementById('vocab-tile-selection-sub');
  if (!sub) return;
  // What holding a card shows can be said by the app (Japanese: its reading, and verb forms) - APP.tilePeekHint.
  const peek = APP.tilePeekHint ? APP.tilePeekHint(categoryKey) : tx('tiles.holdToPeek');
  sub.textContent = (tileSpeakModeActive(categoryKey) ? tx('tiles.tapToHear') : tx('tiles.tapToSelect')) + ' ' + peek;
}
function toggleTileTapToSpeak() {
  appSettings.tileTapToSpeak = !appSettings.tileTapToSpeak;
  saveSettings();
  const card = document.getElementById('vocab-tile-speak-card');
  if (card) card.classList.toggle('selected', appSettings.tileTapToSpeak);
  updateTileSelectionSubText(vocabTileCategory);
  buildVocabTileGrid(vocabTileCategory);
  refreshKanaScoreShading('vocab-tile-grid');
}
// Speaks the card's word (or its speakAs override) in the language being
// learnt - same settings as the drill's hint button (speakCurrent). With no
// suitable voice on the device, the toggle card says so (see speakTarget).
function speakVocabTile(item, tileEl) {
  if (!soundAllowed()) return;
  if (tileEl) tileEl.style.borderColor = 'var(--accent)';
  const utter = speakTarget(item.speakAs || item.jp);
  if (tileEl) {
    const clear = () => { tileEl.style.borderColor = ''; };
    if (utter) { utter.onend = clear; utter.onerror = clear; }
    setTimeout(clear, 4000);
  }
}

// Sized by length: Portuguese words run long.
function tileWordFontSize(word) {
  const len = word.length;
  return len <= 7 ? '22px' : len <= 12 ? '18px' : len <= 20 ? '15px' : '13px';
}
// HOLD TO PEEK (2026-10-02) - hold any word card ~half a second and a
// bubble shows the word, a second line and its English (and says it);
// let go and it disappears. A bubble rather than changing the card text,
// because the holding finger covers the card. A peek, not a toggle, so the
// list keeps testing you. A finger that starts moving is a
// scroll, which cancels the hold; the click that follows a peek is
// swallowed so it doesn't also select the card.
const TILE_PEEK_HOLD_MS = 450;
const TILE_PEEK_MOVE_TOLERANCE = 16; // px of finger wobble allowed before the bubble appears
// Placement: above the card if it fits, else beside it on the roomier
// side (away from the finger), else below - always clamped on-screen.
function showTilePeekBubble(tile, item) {
  hideTilePeekBubble();
  const b = document.createElement('div');
  b.className = 'tile-peek-bubble';
  b.id = 'tile-peek-bubble';
  // Its picture, if it has one, the word, a second line, the meaning. The second line: a language's
  // second face first (a reading worked out by rule, LANG.reading -
  // Bulgarian's Latin spelling), then the Brazilian form where it differs,
  // then any usage note. A .peek-arrow in the bubble is pointed at the card
  // once the bubble's side is known (it isn't always above).
  // An app can fill the bubble itself (APP.peekFill(b, item) - Japanese: the
  // reading, a verb's "slide here" hint, kana drawn stroke by stroke); what
  // it returns runs once the bubble is placed (the stroke animation).
  let afterPlaced = null;
  if (APP.peekFill) afterPlaced = APP.peekFill(b, item);
  else {
    const reading = LANG.reading && !item.noReading ? LANG.reading(item.jp) : '';
    const extra = [reading ? escapeHtmlText(reading) : '', item.br ? tx('tiles.brazil', { w: escapeHtmlText(item.br) }) : '', item.note ? escapeHtmlText(item.note) : ''].filter(Boolean).join(' · ');
    const pic = typeof peekPictureHtml === 'function' ? peekPictureHtml(item) : '';
    b.innerHTML = `${pic}<div class="peek-jp">${escapeHtmlText(item.jp)}</div>${extra ? `<div class="peek-romaji">${extra}</div>` : ''}<div class="peek-en">${escapeHtmlText(item.en)}</div>`;
  }
  if (item.keepRomaji) b.classList.add('peek-keep-romaji');   // asked for after an answer: Hide romaji doesn't hide it
  document.body.appendChild(b);
  const r = tile.getBoundingClientRect();
  const bw = b.offsetWidth, bh = b.offsetHeight;
  const vw = window.innerWidth, vh = window.innerHeight, gap = 10, m = 8;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  let left, top;
  if (r.top - gap - bh >= m) {
    top = r.top - gap - bh;
    left = clamp(r.left + r.width / 2 - bw / 2, m, vw - bw - m);
  } else {
    const roomRight = vw - r.right - gap - m, roomLeft = r.left - gap - m;
    if (Math.max(roomRight, roomLeft) >= Math.min(bw, 160)) {
      left = roomRight >= roomLeft ? r.right + gap : r.left - gap - bw;
      left = clamp(left, m, vw - bw - m);
      top = clamp(r.top, m, vh - bh - m);
    } else {
      top = clamp(r.bottom + gap, m, vh - bh - m);
      left = clamp(r.left + r.width / 2 - bw / 2, m, vw - bw - m);
    }
  }
  b.style.left = left + 'px';
  b.style.top = top + 'px';
  const arrow = b.querySelector('.peek-arrow');
  if (arrow) {
    const dx = (left + bw / 2) - (r.left + r.width / 2), dy = (top + bh / 2) - (r.top + r.height / 2);
    arrow.textContent = Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? '↑' : '↓') : (dx < 0 ? '←' : '→');
  }
  // b.drawn: the app's after-step's result (Japanese: a promise for the
  // kana having been drawn - Play through waits for it).
  if (afterPlaced) b.drawn = afterPlaced();
  return b;
}
function hideTilePeekBubble() {
  if (APP.onPeekHide) APP.onPeekHide(); // Japanese: stops a stroke-order animation
  const old = document.getElementById('tile-peek-bubble');
  if (old) old.remove();
}
let tilePeekSuppressClickUntil = 0;
// Some words do more when held (APP.peekSlide(item) - Japanese's verbs):
// slide towards the bubble, or onto it, and let go to open it (the bubble
// lights up when armed). PEEK_SLIDE_PX: how far along the line from card to
// bubble counts.
const PEEK_SLIDE_PX = 40;
function attachTilePeek(tile, item) {
  let timer = null, peeking = false, startX = 0, startY = 0, pointerId = null;
  let bubble = null, armed = false;
  // Holding mustn't start the phone's own text selection (21 Dec 2026, Andrew:
  // held on the kana, the bubble flickered as the text got selected).
  tile.style.webkitUserSelect = 'none'; tile.style.userSelect = 'none'; tile.style.webkitTouchCallout = 'none';
  tile.addEventListener('contextmenu', e => e.preventDefault());
  const slide = APP.peekSlide ? APP.peekSlide(item) : null;
  const begin = () => {
    timer = null;
    peeking = true;
    armed = false;
    tile.classList.add('tile-peeking');
    bubble = showTilePeekBubble(tile, item);
    tilePeekSuppressClickUntil = Date.now() + 1000;
    speakTarget(item.speakAs || item.jp);
  };
  const end = (e) => {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!peeking) return;
    peeking = false;
    tile.classList.remove('tile-peeking');
    hideTilePeekBubble();
    bubble = null;
    tilePeekSuppressClickUntil = Date.now() + 400;
    if (armed && e && e.type === 'pointerup') { armed = false; slide(); }
    armed = false;
  };
  // Tolerance (2026-10-02): a little wobble before the bubble appears is
  // allowed (TILE_PEEK_MOVE_TOLERANCE); once it's showing, only lifting the
  // finger closes it - the pointer is captured (so drifting off the card's
  // edge doesn't count) and touchmove is blocked (so the page can't start
  // scrolling, which would otherwise cancel the hold).
  tile.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startX = e.clientX; startY = e.clientY;
    pointerId = e.pointerId;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      try { tile.setPointerCapture(pointerId); } catch (err) { /* pointer already gone */ }
      begin();
    }, TILE_PEEK_HOLD_MS);
  });
  tile.addEventListener('pointermove', e => {
    if (timer && (Math.abs(e.clientX - startX) > TILE_PEEK_MOVE_TOLERANCE || Math.abs(e.clientY - startY) > TILE_PEEK_MOVE_TOLERANCE)) {
      clearTimeout(timer); timer = null;
    }
    if (peeking && slide && bubble) {
      const br = bubble.getBoundingClientRect();
      const tr = tile.getBoundingClientRect();
      let ux = (br.left + br.width / 2) - (tr.left + tr.width / 2), uy = (br.top + br.height / 2) - (tr.top + tr.height / 2);
      const len = Math.hypot(ux, uy) || 1; ux /= len; uy /= len;
      const along = (e.clientX - startX) * ux + (e.clientY - startY) * uy;
      const onBubble = e.clientX >= br.left && e.clientX <= br.right && e.clientY >= br.top && e.clientY <= br.bottom;
      const nowArmed = onBubble || along >= PEEK_SLIDE_PX;
      if (nowArmed !== armed) { armed = nowArmed; bubble.classList.toggle('peek-armed', armed); }
    }
  });
  tile.addEventListener('touchmove', e => { if (peeking && e.cancelable) e.preventDefault(); }, { passive: false });
  ['pointerup', 'pointercancel'].forEach(t => tile.addEventListener(t, end));
  tile.addEventListener('pointerleave', () => { if (!peeking) end(); });
  tile.addEventListener('contextmenu', e => e.preventDefault());
}

function buildVocabTileGrid(categoryKey) {
  const container = document.getElementById('vocab-tile-grid');
  container.innerHTML = ''; // rebuilt each time - this one container is shared across categories
  const grid = document.createElement('div');
  grid.className = 'kanji-tile-grid';
  const resolved = resolveVocabCategory(categoryKey);
  const items = resolved.items;
  // Rows of related words (see ROWS): the first words go into rows of their
  // own (.tile-row, two or three across), then a heading and the rest as
  // usual. rowAt[idx] = the row a word starts, rowEnd = where they stop.
  const rowSizes = resolved.rows || [];
  const rowAt = {}; let rowEnd = 0;
  rowSizes.forEach(n => { rowAt[rowEnd] = n; rowEnd += n; });
  let rowEl = null, rowLeft = 0;
  const selected = vocabTileSelected[categoryKey];
  const randomMode = !!vocabTileRandomMode[categoryKey];
  const speakMode = tileSpeakModeActive(categoryKey);
  items.forEach((item, idx) => {
    // Grouped themes (see getThemePool) tag each item with dividerGroup - a
    // gold divider marks the boundary between one source category's
    // alphabetized block and the next. Regular categories and noSort themes
    // never set dividerGroup, so this never fires for them.
    // groupLabels (a Group's sections, e.g. Japanese's Tourist essentials): a
    // small heading per section, including above the first one; otherwise
    // a plain divider between sections.
    const groupLabels = (THEMES[categoryKey] && THEMES[categoryKey].groupLabels) || null;
    const newGroup = item.dividerGroup !== undefined && (idx === 0 || item.dividerGroup !== items[idx - 1].dividerGroup);
    if (rowSizes.length && idx === rowEnd && idx < items.length && resolved.restLabel) {
      const head = document.createElement('div');
      head.className = 'tile-group-heading';
      head.textContent = resolved.restLabel;
      grid.appendChild(head);
    } else if (newGroup && groupLabels && groupLabels[item.dividerGroup]) {
      const head = document.createElement('div');
      head.className = 'tile-group-heading' + (idx === 0 ? ' first' : '');
      head.textContent = groupLabels[item.dividerGroup];
      grid.appendChild(head);
    } else if (idx > 0 && newGroup) {
      const divider = document.createElement('div');
      divider.className = 'section-divider';
      divider.style.flexBasis = '100%';
      grid.appendChild(divider);
    }
    const tile = document.createElement('div');
    tile.className = 'kana-ref-card';
    // What's on the tile: the word and its meaning, or the app's own
    // (APP.tileHtml - Japanese: small kana sized right, or romaji).
    tile.innerHTML = APP.tileHtml ? APP.tileHtml(item, categoryKey)
      : `<span class="kana-ref-char" style="font-size:${tileWordFontSize(item.jp)};">${escapeHtmlText(item.jp)}</span><span class="kana-ref-rom">${escapeHtmlText(item.en)}</span>`;
    // Word lists can show the picture above the word (Settings > Word lists,
    // 13 Dec 2026, Andrew: kana and picture together, as in the picture drills).
    if (typeof tilePicturesOn === 'function' && tilePicturesOn() && typeof wordPictureHtml === 'function') {
      const pic = wordPictureHtml(item.jp, item.en, 'tile-pic');
      if (pic) { tile.insertAdjacentHTML('afterbegin', pic); tile.classList.add('has-pic'); }
    }
    const scoreKey = item.jp + '|' + item.en;
    tile.dataset.scoreKey = scoreKey;
    const scoreClass = kanaScoreClass(scoreKey);
    if (scoreClass) tile.classList.add(scoreClass);
    // While a random-20 pick is disguising the grid, every tile shows as
    // selected regardless of whether it's actually one of the 20 - that's
    // the whole point (no clue which ones are really included).
    const isSelected = randomMode || selected.has(idx);
    if (isColourTileGroup(categoryKey)) {
      tile.style.borderWidth = '3px';
      tile.classList.add('colour-tile');
      if (!isSelected) {
        const borderColor = colourBorderStyle(item.en, displayScore(kanaScores[scoreKey]));
        if (borderColor) tile.style.borderColor = borderColor;
      }
    } else if (item.level !== undefined) {
      // Theme-pooled items only - carries the source category's own level.
      // Same 1px weight as every tile's default border, just coloured.
            // Colour itself comes from itemColorKey - see LEVEL_BORDER_COLORS.
      // With dashed levels (Japanese's Tourist, Untaught, Genki), the edge is
      // drawn by applyLevelTileEdge.
      if (APP.dashedLevels) applyLevelTileEdge(tile, item, isSelected);
      else if (!isSelected) tile.style.borderColor = LEVEL_BORDER_COLORS[itemColorKey(item)] || '';
    }
    if (isSelected) tile.classList.add('selected');
    if (speakMode) {
      // Tap to hear: speaks instead of selecting, and stays tappable even
      // while Random 20's disguise is on.
      tile.onclick = () => { if (Date.now() < tilePeekSuppressClickUntil) return; speakVocabTile(item, tile); };
    } else if (randomMode) {
      tile.style.pointerEvents = 'none'; // disguise is only meaningful if nothing can be tapped to break it
    } else {
      tile.onclick = () => { if (Date.now() < tilePeekSuppressClickUntil) return; toggleVocabTile(categoryKey, idx, tile); };
    }
    if (speakMode || !randomMode) attachTilePeek(tile, item);
    if (rowAt[idx]) {
      rowEl = document.createElement('div');
      rowEl.className = 'tile-row tile-row-' + rowAt[idx];
      grid.appendChild(rowEl);
      rowLeft = rowAt[idx];
    }
    if (rowLeft > 0) { rowEl.appendChild(tile); rowLeft--; }
    else grid.appendChild(tile);
  });
  container.appendChild(grid);
  fitTileWords(grid);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitTileWords(grid));
}
// Keep each word whole on a tile (18 Dec 2026, Andrew: おやすみなさ / い):
// lines break only between words, and a word too wide for its tile is made
// smaller until it fits.
function fitTileWords(root) {
  root.querySelectorAll('.kana-ref-char').forEach(el => {
    if (!el.clientWidth) return;   // not on screen
    let size = parseFloat(getComputedStyle(el).fontSize), guard = 0;
    while (el.scrollWidth > el.clientWidth + 1 && size > 13 && guard++ < 24) { size -= 1; el.style.fontSize = size + 'px'; }
    // A long phrase with no spaces (どうぞよろしくおねがいします) still won't
    // fit: there, and only there, it breaks inside, at a readable size.
    if (el.scrollWidth > el.clientWidth + 1) { el.style.wordBreak = 'normal'; el.style.overflowWrap = 'anywhere'; el.style.fontSize = '14px'; }
  });
}

// Restores a tile's resting border colour after deselection - Colours uses
// its own hue/confidence style, theme tiles use their source level's colour,
// everything else has no special resting border at all.
function applyRestingTileBorder(categoryKey, item, tileEl) {
  if (isColourTileGroup(categoryKey)) {
    const scoreKey = item.jp + '|' + item.en;
    const borderColor = colourBorderStyle(item.en, displayScore(kanaScores[scoreKey]));
    if (borderColor) tileEl.style.borderColor = borderColor;
  } else if (item.level !== undefined) {
    if (APP.dashedLevels) applyLevelTileEdge(tileEl, item, false);
    else tileEl.style.borderColor = LEVEL_BORDER_COLORS[itemColorKey(item)] || '';
  }
}

function toggleVocabTile(categoryKey, idx, tileEl) {
  if (vocabTileRandomMode[categoryKey]) return; // backstop - tiles are also pointer-events:none while disguised
  const set = vocabTileSelected[categoryKey];
  if (set.has(idx)) {
    set.delete(idx);
    tileEl.classList.remove('selected');
    const item = resolveVocabCategory(categoryKey).items[idx];
    applyRestingTileBorder(categoryKey, item, tileEl);
  } else {
    set.add(idx);
    tileEl.classList.add('selected');
    tileEl.style.borderColor = '';
    tileEl.style.borderStyle = '';
  }
  syncVocabDrillBtn();
  updateSelectAllVocabTilesLabel();
}

// Selecting everything for real is also the "reveal" action out of a random-20
// disguise - genuinely selecting every item makes the distinction moot, so
// this always clears vocabTileRandomMode on its way through.
function toggleSelectAllVocabTiles() {
  const categoryKey = vocabTileCategory;
  const items = resolveVocabCategory(categoryKey).items;
  const total = items.length;
  const set = vocabTileSelected[categoryKey];
  const wasAllSelected = !vocabTileRandomMode[categoryKey] && set.size === total;
  vocabTileRandomMode[categoryKey] = false;
  if (wasAllSelected) set.clear();
  else { set.clear(); for (let i = 0; i < total; i++) set.add(i); }
  buildVocabTileGrid(categoryKey);
  refreshKanaScoreShading('vocab-tile-grid');
  syncVocabDrillBtn();
  updateSelectAllVocabTilesLabel();
  updateRandomVocabTilesLabel();
}

// How many tiles "Random N" picks for a given category. Themes are always
// far bigger than any single category and never shrink below the point
// where a random pick stops meaning anything, so they keep a flat 20
// regardless of size (see currentRandomPickSize). Regular categories scale
// instead: below 21 items, Select all already covers it and a random pick
// wouldn't meaningfully reduce anything, so there's no button at all.
function getRandomPickSize(total) {
  if (total > 30) return 20;
  if (total > 20) return 10;
  return 0;
}

// Single source of truth for "how big is this category's random pick, if it
// has one at all" - used by showVocabTileSelection (to show/hide and label
// the card), toggleRandomVocabTiles (to do the actual picking) and
// updateRandomVocabTilesLabel (to word the button), so the three can never
// drift out of sync with each other.
function currentRandomPickSize(categoryKey) {
  const cat = resolveVocabCategory(categoryKey);
  if (!cat) return 0;
  // A Group's random pick can be a fixed size (Japanese: 20) - APP.groupRandomPick.
  return cat.isTheme && APP.groupRandomPick ? APP.groupRandomPick : getRandomPickSize(cat.items.length);
}

// "Select random N" - N depends on category size (see currentRandomPickSize).
// Toggles between two states:
//  - off: normal per-tile selection, exactly like Select all/individual taps.
//  - on: a genuine random N (or all, if the category has fewer than N items)
//    is chosen and used for drilling, but every tile renders as selected and
//    becomes untappable - deliberately no visual way to tell which N were
//    actually picked. Toggling off clears the selection and restores normal
//    per-tile interaction (see buildVocabTileGrid for the rendering side).
function toggleRandomVocabTiles() {
  const categoryKey = vocabTileCategory;
  const items = resolveVocabCategory(categoryKey).items;
  const total = items.length;
  const set = vocabTileSelected[categoryKey];
  if (vocabTileRandomMode[categoryKey]) {
    vocabTileRandomMode[categoryKey] = false;
    set.clear();
  } else {
    vocabTileRandomMode[categoryKey] = true;
    set.clear();
    const pickSize = currentRandomPickSize(categoryKey);
    shuffle([...Array(total).keys()]).slice(0, Math.min(pickSize, total)).forEach(i => set.add(i));
  }
  buildVocabTileGrid(categoryKey);
  refreshKanaScoreShading('vocab-tile-grid');
  syncVocabDrillBtn();
  updateSelectAllVocabTilesLabel();
  updateRandomVocabTilesLabel();
}

// Both cards sit at rest with a plain, quiet border (no permanent emphasis)
// and only pick up the gold "selected" fill while their action is genuinely
// the one currently active - doubles as the answer to "which mode am I in",
// without needing to read either label closely.
// One rule for every word list - topics, Groups and verbs alike (2026-10-16,
// "make all of these categories consistent"): Select all is always
// there; a random pick is offered on top once a list is big enough to want
// one - 21-30 items: Random 10; over 30: Random 20 (getRandomPickSize). Every
// button says what it does, with numbers.
function syncVocabDrillBtn() {
  const btn = document.getElementById('vocab-tile-drill-btn');
  const set = vocabTileSelected[vocabTileCategory];
  if (!btn || !set) return;
  const n = set.size;
  btn.disabled = n === 0;
  // The count on the button, unless the app keeps its own wording (APP.drillButtonCounts: false).
  if (APP.drillButtonCounts !== false) btn.textContent = n === 0 ? tx('tiles.pickSome') : tx('tiles.drillN', { n });
}
function updateSelectAllVocabTilesLabel() {
  const categoryKey = vocabTileCategory;
  const total = resolveVocabCategory(categoryKey).items.length;
  const set = vocabTileSelected[categoryKey];
  const allSelected = !vocabTileRandomMode[categoryKey] && set.size === total;
  document.getElementById('vocab-tile-select-all-label').textContent = allSelected ? tx('tiles.deselectAll') : tx('tiles.selectAll');
  document.getElementById('vocab-tile-select-all-card').classList.toggle('selected', allSelected);
}

function updateRandomVocabTilesLabel() {
  const active = !!vocabTileRandomMode[vocabTileCategory];
  const label = document.getElementById('vocab-tile-random20-label');
  if (label) label.textContent = active ? tx('tiles.deselectAll') : tx('tiles.randomN', { n: currentRandomPickSize(vocabTileCategory) });
  const card = document.getElementById('vocab-tile-random20-card');
  if (card) card.classList.toggle('selected', active);
}

function drillVocabTileSelection() {
  const categoryKey = vocabTileCategory;
  const set = vocabTileSelected[categoryKey];
  if (set.size === 0) return;
  // The random-20 disguise's whole job is stopping you seeing which 20 before
  // you commit to drilling them - once the drill actually starts that's moot,
  // so drop the disguise now rather than leaving every tile stuck looking
  // selected when this screen is revisited afterwards. The real selection
  // (the true 20) stays as-is, same as any other persisted selection.
  vocabTileRandomMode[categoryKey] = false;
  const cat = resolveVocabCategory(categoryKey);
  sayMode = !!vocabTileSayMode[categoryKey];
  // The app's own tile switches (APP.onTileDrill - Japanese: drill by meaning).
  if (APP.onTileDrill) APP.onTileDrill(categoryKey, cat);
  vocabReversed = !!vocabTileReversedMode[categoryKey];
  typeAnswerMode = !!vocabTileTypeAnswerMode[categoryKey];
  listenMode = !!vocabTileListenMode[categoryKey] && soundAllowed();
  const items = cat.items;
  // See BUG FIX (2026-09-12) above allVisibleVocabItems - search results can
  // be smaller than the 3 distractors a drill card needs, unlike every real
  // category (all 4+ items). Everywhere else, distractors staying within
  // the category's own items is deliberate; search has no real "category"
  // to stay within, so it draws from the full visible pool instead.
  const distractorPool = categoryKey === VOCAB_SEARCH_KEY ? allVisibleVocabItems() : items;
  const selectedItems = [...set].sort((a, b) => a - b).map(idx => items[idx]);
  const customDeck = selectedItems.map(item => {
    let pool = distractorPool;
    if (item.dividerGroup !== undefined) {
      const same = distractorPool.filter(i => i.dividerGroup === item.dividerGroup);
      if (same.length >= 4) pool = same;
    }
    const q = buildWordQuestion(item, pool, item.groupKey || categoryKey);
    if (vocabTileCardMode[categoryKey]) q.cardMode = vocabTileCardMode[categoryKey];
    return q;
  });
  if (vocabTileCardMode[categoryKey]) { sayMode = false; typeAnswerMode = false; listenMode = false; }
  lastSettingsScreen = 'vocab-tile-selection';
  startDrill(shuffle(customDeck));
}




// NAVIGATION HISTORY (2026-10-16). Every screen
// change is recorded, so Back - the "← Page" link at the top-left of inner
// pages, the phone's back gesture, and the cog tapped a second time - goes
// exactly one step up. The tab pages (APP.screens with root: true) are
// roots: arriving at one starts history afresh and Back there does nothing,
// so the app can't be left by accident. Drill and results are never stepped
// back INTO (Back goes to where the drill was started), except from Settings.
// Going to the screen one step back counts as going back, so history never
// doubles up. showScreen already redraws each screen when it's shown, so
// going back just shows the screen again.
var navStack = [], navCurrent = null, navGoingBack = false; // var: showScreen runs at start-up
// The app's own screens come from APP.screens (pt/app.js).
const NAV_ROOTS = ['match-settings', ...Object.keys(APP.screens).filter(id => APP.screens[id].root)];
const NAV_TRANSIENT = ['drill', 'results'];
function navRecord(id) {
  // At start-up the first page is shown by the HTML itself, not showScreen,
  // so read it from the page (bug fixed 2026-10-16: the first page opened
  // after starting the app had no Back).
  const vis = document.querySelector('.screen.visible');
  const prev = navCurrent || (vis ? vis.id.replace(/^screen-/, '') : null);
  navCurrent = id;
  if (navGoingBack || !prev || prev === id) return;
  if (NAV_ROOTS.includes(id)) { navStack = []; return; }
  if (navStack.length && navStack[navStack.length - 1] === id) { navStack.pop(); return; }
  if (NAV_TRANSIENT.includes(prev) && id !== 'settings') return;
  navStack.push(prev);
}
function navBack() {
  if (APP.onBack && APP.onBack()) return;
  hideTilePeekBubble();
  if (!navStack.length && !NAV_ROOTS.includes(navCurrent)) navStack.push(NAV_HOME[navCurrent] || 'match-settings');
  if (!navStack.length) return;
  const target = navStack.pop();
  navGoingBack = true;
  // An app can redraw a screen exactly as it was left (APP.navRestore,
  // Japanese: the same hiragana section, the same word-list view).
  const restore = APP.navRestore ? APP.navRestore(target) : null;
  try { if (restore) restore(); else if (target === 'settings') showSettingsScreen(); else showScreen(target); } finally { navGoingBack = false; }
  renderNavBack();
}
const NAV_HOME = Object.fromEntries(Object.entries(APP.screens).filter(([, s]) => s.home).map(([id, s]) => [id, s.home]));
function toggleSettings() {
  if (navCurrent === 'settings' && navStack.length) navBack();
  else if (navCurrent !== 'settings') showSettingsScreen();
}
function navLabel(id) {
  // An app's own word-list views (Japanese: L1/L2, L3, Tourist...) are named by APP.matchLevelLabels.
  if (id === 'match-settings') return Object.assign({ theme: tx('nav.groups'), random: tx('nav.random') }, APP.matchLevelLabels)[currentMatchLevel] || APP.vocabLabel || tx('nav.vocab');
  if (APP.screens[id] && APP.screens[id].label) return APP.screens[id].label;
  if (id === 'drill') return tx('nav.drill');
  if (id === 'results') return tx('nav.results');
  const title = document.querySelector('#screen-' + id + ' .settings-title');
  return (title && title.textContent.trim()) || tx('nav.back');
}
function renderNavBack() {
  document.querySelectorAll('.nav-back').forEach(b => b.remove());
  if (!navStack.length && NAV_ROOTS.includes(navCurrent)) return;
  const scr = document.getElementById('screen-' + navCurrent);
  if (!scr) return;
  let label = navLabel(navStack.length ? navStack[navStack.length - 1] : (NAV_HOME[navCurrent] || 'match-settings'));
  if (label.length > 30) label = label.slice(0, 28).trim() + '…';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-back';
  btn.textContent = '← ' + label;
  btn.onclick = navBack;
  scr.insertBefore(btn, scr.firstChild);
}

function showScreen(id) {
  // Anything an app does on leaving a screen (APP.beforeShowScreen -
  // Japanese: stop the sentence-order playback, turn sideways).
  if (APP.beforeShowScreen) APP.beforeShowScreen(id);
  if (typeof tpClose === 'function') tpClose();   // Play through (core/playthrough.js)
  if (id === 'results' && typeof progressNote === 'function') progressNote();   // core/progress.js
  if (id === 'match-settings' || (APP.screens[id] && APP.screens[id].vocabRoot)) lastVocabRoot = id;
  navRecord(id);
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('visible'));
  document.getElementById('screen-' + id).classList.add('visible');
  renderNavBack();
  document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
  const settingsBtn = document.getElementById('settings-btn');
  if (settingsBtn) settingsBtn.classList.toggle('active', id === 'settings');
  // Nav pills: the screen's own (APP.screens), else the word-list tab. Drill
  // and results light whichever pill the drill was started from. An app can
  // decide it all itself (APP.pillFor - Japanese: the section you're in).
  if (APP.pillFor) {
    const pillId = APP.pillFor(id);
    const p = pillId && document.getElementById(pillId); if (p) p.classList.add('active');
  } else if (id !== 'settings') {
    const origin = (id === 'drill' || id === 'results') ? lastSettingsScreen : id;
    const sc = APP.screens[origin];
    const pillId = (sc && sc.pill) ? (typeof sc.pill === 'function' ? sc.pill() : sc.pill) : 'nav-match';
    const p = document.getElementById(pillId); if (p) p.classList.add('active');
  }
  const navMatch = document.getElementById('nav-match');
  // The Vocab tab used to turn into "Back" on inner pages; since 2026-10-16
  // Back has its own link (renderNavBack), so the tab stays a tab.
  const inReadSubScreen = false;
  if (inReadSubScreen) {
    navMatch.textContent = tx('nav.back');
    navMatch.classList.add('sub-screen');
    navMatch.onclick = id === 'vocab-reference' ? closeVocabReference : tryResumeMatch;
  } else {
    navMatch.textContent = APP.vocabTabLabel;
    navMatch.classList.remove('sub-screen');
    navMatch.onclick = tryResumeMatch;
  }
  // Anything else an app's tabs show (APP.onShowScreen - Japanese: すうじ
  // becomes Resume while a numbers drill is waiting).
  if (APP.onShowScreen) APP.onShowScreen(id);
  if (id === 'vocab-tile-selection' && vocabTileCategory) refreshKanaScoreShading('vocab-tile-grid');
  else if (APP.screens[id] && APP.screens[id].onShow) APP.screens[id].onShow();
  // Groups bars refresh here too (2026-10-10): they used to update only when
  // the Groups pill itself was tapped, so coming back from a drill showed the
  // old bars - including a grey "untested" part for words just drilled.
  else if (id === 'match-settings') { buildMatchCategoryList(); if (currentMatchLevel === 'random') refreshRandomView(); if (currentMatchLevel === 'theme') refreshThemeCategorySwatches(); }
}

let lastSettingsScreen = 'match-settings';




function goBackToSettings() {
  // Returning here always means "just finished a drill", never a fresh visit
  // (fresh visits go through their own show*Selection() functions directly).
  // Clear whatever was selected so the just-updated score shading is visible
  // immediately, instead of hidden behind leftover "selected" highlighting.
  // An app clears its own selection screens (APP.clearSelection -
  // Japanese's kana tables and kanji).
  if (APP.clearSelection) APP.clearSelection(lastSettingsScreen);
  if (lastSettingsScreen === 'vocab-tile-selection' && vocabTileCategory) {
    vocabTileSelected[vocabTileCategory].clear();
    buildVocabTileGrid(vocabTileCategory);
    const btn = document.getElementById('vocab-tile-drill-btn');
    if (btn) btn.disabled = true;
    updateSelectAllVocabTilesLabel();
    // Bug: this path rebuilt the grid and Select all's own label, but never
    // refreshed Random 20's label - so after drilling from a random-20 pick
    // (which clears vocabTileRandomMode when the drill starts, see
    // drillVocabTileSelection), the button kept showing its stale
    // "Deselect all" text even though nothing was actually selected anymore.
    updateRandomVocabTilesLabel();
  }
  showScreen(lastSettingsScreen);
}

























/* ---------- end Time challenge ---------- */

/* ---------- Specific-time lookup tool (Vocab page, under Reading times) ----------
   Not a drill - a free-input reference. Reuses the same timeToKana/timeToRomaji
   conversion functions the time-reading drill above already relies on, so the
   two can never disagree with each other. */














// With no deck, an app can have a default one (APP.defaultDeck: build, and
// the screen Back returns to - Japanese: the kana from the kana settings).
function startDrill(customDeck, deckBuilder) {
  const fallback = !customDeck && APP.defaultDeck;
  if (fallback) lastSettingsScreen = APP.defaultDeck.screen;
  lastDeckBuilder = deckBuilder || (customDeck ? (() => shuffle(customDeck)) : null);
  deck = customDeck || (fallback ? APP.defaultDeck.build() : customDeck);
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}

function drillAgain() {
  if (lastDeckBuilder) startDrill(lastDeckBuilder());
  else if (APP.defaultDeck) startDrill();
}

let missedItems = []; // stores full question objects for number challenge missed items

function drillMissed() {
  // missed entries are "char|answer" composites, not bare chars - needed so
  // characters that do double duty across sections with different tested
  // meanings (e.g. 火 = Tuesday in one section, fire in another) don't pull
  // in both when only one was actually missed.
  const missedSet = new Set(missed);
  // Questions the app builds again itself (APP.rebuildMissed - Japanese's
  // kana and kanji), then the ones kept as they were asked.
  // A question kept as it was asked wins: its key can also match something
  // the app would rebuild (16 Nov 2026: the word に "at" missed in Time words
  // brought back the kana に too - both are に|ni - so it came up twice).
  const kept = missedItems.filter(q => missedSet.has(q.char + '|' + q.answer));
  const keptKeys = new Set(kept.map(q => q.char + '|' + q.answer));
  const rebuilt = (APP.rebuildMissed ? APP.rebuildMissed(missedSet) : []).filter(q => !keptKeys.has(q.char + '|' + q.answer));
  // A type can build its retry afresh instead (type.retry - Japanese
  // particles: the same sentence again only tests memory of the answer).
  const retryType = kept.map(q => questionType(q)).find(t => t && t.retry);
  const fresh = retryType ? (retryType.retry(kept.filter(q => questionType(q) === retryType)) || []) : [];
  const again = [...rebuilt, ...kept.filter(q => !(retryType && questionType(q) === retryType)), ...fresh];
  if (!again.length) return; // never an empty drill
  // Missed flashcards come back as flashcards (a rebuilt question starts plain).
  const cardMode = (deck.find(q => q.cardMode) || {}).cardMode;
  if (cardMode) again.forEach(q => { q.cardMode = cardMode; });
  startDrill(shuffle(again));
}

const SPEECH_SUPPORTED = ('speechSynthesis' in window);

// GLOBAL SOUND SWITCH (2026-10-02) - the header's speaker button. Every
// sound the app makes goes through soundAllowed(): the drill's speak button,
// "Tap a card to hear it", hold-to-peek, and even the silent warm-up
// utterance on page load (some phones pause music for any speech at all).
// Muted also greys out the controls that would otherwise make a sound.
function soundAllowed() {
  return SPEECH_SUPPORTED && appSettings.soundOn !== false;
}
// iPad/iPhone (2026-10-02): Safari ignores speech that doesn't start inside a
// tap, and hold-to-peek speaks from a timer. Speaking one silent utterance
// during the first real tap/click "unlocks" speech for the rest of the
// visit, so timer-started speech works afterwards. Also: Safari can drop an
// utterance queued straight after cancel(), so only cancel when something
// is actually speaking or queued.
let speechUnlocked = false;
function unlockSpeech() {
  if (speechUnlocked || !soundAllowed()) return;
  speechUnlocked = true;
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    window.speechSynthesis.speak(u);
  } catch (e) { /* speech unavailable - nothing to unlock */ }
}
if (SPEECH_SUPPORTED) {
  ['touchend', 'click', 'keydown'].forEach(t =>
    document.addEventListener(t, unlockSpeech, { capture: true, passive: true }));
}
let speechEpoch = 0;   // see SAID IN PARTS below
function cancelSpeechIfBusy() {
  if (!SPEECH_SUPPORTED) return;
  speechEpoch++;   // a second form waiting in its gap is dropped (speakChain)
  const ss = window.speechSynthesis;
  if (ss.paused) ss.resume();
  if (ss.speaking || ss.pending) ss.cancel();
}
// Stuck speech (2026-11-07, Vivaldi on the Pixel): after the app has been in
// the background, Android browsers can leave speech paused or "speaking"
// forever, and nothing is heard until the browser restarts. Coming back to
// the app clears it, and re-primes speech on the next tap.
if (SPEECH_SUPPORTED) {
  const unstick = () => {
    if (document.visibilityState !== 'visible') return;
    const ss = window.speechSynthesis;
    try { if (ss.speaking || ss.pending || ss.paused) ss.cancel(); ss.resume(); } catch (e) { /* nothing to clear */ }
    speechUnlocked = false;
  };
  document.addEventListener('visibilitychange', unstick);
  window.addEventListener('pageshow', unstick);
}
const SOUND_ICON_ON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 9 8 9 12 5 12 19 8 15 3 15" fill="currentColor"></polygon><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 5.5a9 9 0 0 1 0 13"></path></svg>';
const SOUND_ICON_OFF = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 9 8 9 12 5 12 19 8 15 3 15" fill="currentColor"></polygon><line x1="16" y1="9" x2="22" y2="15"></line><line x1="22" y1="9" x2="16" y2="15"></line></svg>';
function updateSoundButton() {
  const btn = document.getElementById('sound-btn');
  if (!btn) return;
  if (!SPEECH_SUPPORTED) { btn.style.display = 'none'; return; }
  const on = soundAllowed();
  btn.innerHTML = on ? SOUND_ICON_ON : SOUND_ICON_OFF;
  btn.classList.toggle('muted', !on);
  btn.title = on ? tx('sound.onTapToMute') : tx('sound.offTapToTurnOn');
  btn.setAttribute('aria-label', btn.title);
}
function toggleSoundOn() {
  appSettings.soundOn = appSettings.soundOn === false;
  saveSettings();
  if (!appSettings.soundOn && SPEECH_SUPPORTED) window.speechSynthesis.cancel();
  updateSoundButton();
  const speakBtn = document.getElementById('speak-btn');
  if (speakBtn) speakBtn.disabled = !soundAllowed();
  // Listening needs sound: switching sound off switches it off too.
  if (!soundAllowed()) { listenMode = false; randomModes.listen = false; Object.keys(vocabTileListenMode).forEach(k => { vocabTileListenMode[k] = false; }); }
  syncVocabModeToggles();
  if (vocabTileCategory) syncVocabTileModeToggles(vocabTileCategory);
  // Word-tile screen: tap-to-hear card and grid behaviour depend on sound.
  const tileScreen = document.getElementById('screen-vocab-tile-selection');
  if (tileScreen && tileScreen.classList.contains('active') && vocabTileCategory) {
    syncTileSoundControls(vocabTileCategory);
    buildVocabTileGrid(vocabTileCategory);
    refreshKanaScoreShading('vocab-tile-grid');
  }
}
// Portuguese speech, shared by the drill, tap-to-hear and hold-to-peek.
// Says text in the target language. Which voice is right is the language's
// call (LANG.pickVoice); a fallback voice gets a note under "Tap to hear".
let speakGeneration = 0;
// What the voice is given for a word: a language can tidy it first
// (LANG.forSpeech - Portuguese: "obrigado / obrigada" gets a pause between
// the two, which otherwise ran together like one word).
function speechText(text) { return LANG.forSpeech ? LANG.forSpeech(text) : text; }

// SAID IN PARTS (30 Nov 2026, Andrew): two forms of a word ("obrigado /
// obrigada") are said as two utterances with a real gap between, not one
// with a full stop in the middle - that paused on Android but hardly at all
// on the Mac. A language says how its text splits (LANG.speechParts;
// Portuguese: at " / "); without one, a text is said whole. speakChain
// queues the rest after each one ends; anything that speaks or cancels in
// the meantime (cancelSpeechIfBusy bumps speechEpoch) drops what's left.
const SPEECH_PART_GAP = 350;
function speechParts(text) {
  const parts = LANG.speechParts ? LANG.speechParts(text).filter(p => p && p.trim()) : [];
  return (parts.length ? parts : [text]).map(speechText);
}
function speakChain(utters, alive) {
  const epoch = speechEpoch;
  utters.forEach((u, i) => {
    const next = utters[i + 1];
    if (!next) return;
    let gone = false;
    u.addEventListener('end', () => {
      if (gone) return; gone = true;
      setTimeout(() => { if (epoch === speechEpoch && soundAllowed() && (!alive || alive())) window.speechSynthesis.speak(next); }, SPEECH_PART_GAP);
    });
  });
}

function speakTarget(text) {
  if (!soundAllowed()) return null;
  unlockSpeech();
  cancelSpeechIfBusy();
  const parts = speechParts(text);
  text = parts[0];
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = LANG.code;
  utter.rate = LANG.rate || 0.9; // a language can ask for a slower voice (Japanese: 0.85)
  const voices = window.speechSynthesis.getVoices();
  const v = LANG.pickVoice(voices);
  const desc = document.getElementById('vocab-tile-speak-desc');
  if (v.voice) utter.voice = v.voice;
  // The other parts, said after it (the last is returned, so a caller
  // waiting for the end hears all of them).
  const rest = parts.slice(1).map(p => { const u = new SpeechSynthesisUtterance(p); u.lang = utter.lang; u.rate = utter.rate; if (utter.voice) u.voice = utter.voice; return u; });
  if (v.voice && v.fallback) {
    if (desc) desc.textContent = APP.voiceNotes.fallback;
  } else if (!v.voice && voices.length > 0 && desc) {
    desc.textContent = APP.voiceNotes.none;
  }
  // If it hasn't started within 1.5 s the queue is stuck: clear it and try
  // once more with a fresh copy (the one that never started is dropped).
  // Only the latest word may retry, so a quick second tap is never undone.
  const gen = ++speakGeneration;
  let started = false;
  utter.addEventListener('start', () => { started = true; });
  speakChain([utter, ...rest], () => gen === speakGeneration);
  window.speechSynthesis.speak(utter);
  setTimeout(() => {
    if (started || gen !== speakGeneration || !soundAllowed()) return;
    const ss = window.speechSynthesis;
    if (!ss.pending && !ss.paused && ss.speaking) return; // playing, start event just missed
    try {
      ss.cancel(); ss.resume();
      const again = new SpeechSynthesisUtterance(text);
      again.lang = utter.lang; again.rate = utter.rate; if (utter.voice) again.voice = utter.voice;
      speakChain([again, ...rest], () => gen === speakGeneration);
      ss.speak(again);
    } catch (e) { /* speech unavailable */ }
  }, 1500);
  return rest.length ? rest[rest.length - 1] : utter;
}

/* ---------- App settings (on-device only, no sync) ----------------------- */
// Defaults are chosen to exactly match the app's behaviour before this
// existed, so installing this doesn't change anything for anyone until they
// actually visit Settings and change something themselves.
const SETTINGS_KEY = APP.storagePrefix + 'Settings';
// An app's own settings and their defaults are added from APP.settings.
let appSettings = Object.assign({ theme: 'dark', hintPenalty: false, strictAccents: false, workOffline: false, decayAffectsColours: false, lastSeenChangelog: null, tileTapToSpeak: false, soundOn: true }, APP.settings);

// WHAT'S NEW FLAG (2026-09-01) - HOW TO ADD AN ENTRY, so this stays
// consistent across sessions:
//   1. Add a new dated <div class="entry"> block at the TOP of
//      changelog.html (most recent first), written the way the two
//      existing entries there are - plain language, what changed and why
//      someone would care, not an internal diff. Curated, not automatic -
//      routine fixes/tidying don't get their own line, only things
//      actually worth telling someone about.
//   2. Nothing else: since 30 Nov 2026 the app's latestChangelog (APP, in
//      <app>/app.js) is a placeholder publish.sh fills in from the
//      top entry's date (2026-11-30, then 2026-11-30b for a second entry
//      that day; Japanese adds -L4). This value is the ONLY thing that
//      triggers the green settings-cog flag (.settings-btn.has-update) -
//      it deliberately does NOT track the version stamp in the footer,
//      which bumps on every small edit, far more often than there's
//      anything worth announcing.
// So the entry is the one edit. Anyone whose stored
// lastSeenChangelog doesn't match this value sees the flag until they open
// Settings, which clears it (see showSettingsScreen()) - reading the
// changelog itself is optional, opening Settings is what counts as "noticed".
const LATEST_CHANGELOG_ENTRY = APP.latestChangelog || null;
try {
  const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY));
  if (savedSettings && typeof savedSettings === 'object') {
        // One-time migration from the Japanese app's settings (showCustomContent
        // became showKanji/showExtra). Harmless here; kept so an older settings
        // record still loads cleanly.
    Object.assign(appSettings, savedSettings);
  }
} catch (e) {
  // localStorage unavailable or corrupt — fall back to defaults silently
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
  } catch (e) {
    // fail silently, same as everywhere else localStorage is used
  }
}

// Single source of truth for "is this item's tier currently visible" - used
// anywhere that scans across every category regardless of level (Random -
// Everything, theme pools, search), so hidden tiers stay hidden the same way
// everywhere.
//
// Per item, not per category: each item's own tags decide (the Japanese app
// hid 'untaught' and 'andrew' words behind settings). The Portuguese app
// hides nothing; it's kept as the one gate every vocab scan goes through, so
// a hidden tier could come back without touching callers.
function itemTierVisible(item) {
  // Optional tiers (APP.tiers, Japanese: Tourist, Untaught): the first tier
  // whose test the word's tags pass decides, by its setting.
  const tags = item.tags || [];
  const tier = (APP.tiers || []).find(t => t.when(tags));
  return tier ? appSettings[tier.setting] : true;
}

// Walks every VOCAB category once and keeps items matching a tag query -
// the same scanning shape resolveVocabCategory and getThemePool's tagQuery
// branches already use, pulled out here so startRandomMatch (below) can
// reuse it instead of copying the loop a third time. A tag query finds a
// word wherever it's stored, which a walk of one category's items wouldn't.
function scanVocabByTag(query) {
  const items = [];
  Object.keys(VOCAB).forEach(catKey => {
    const cat = VOCAB[catKey];
    (cat.items || []).forEach(item => {
      if (itemTierVisible(item) && tagQueryMatches(item.tags, query)) items.push(item);
    });
  });
  return items;
}

// BUG FIX (2026-09-12): every real VOCAB category has at least 4 physical
// items, so pickDistractorItems(cat.items, ...) always had 3 others to draw
// from - fine for normal drilling. Search results are different: they're
// whatever matched the query, which is very often just 1-3 words (that's
// the point of search), and drillVocabTileSelection was handing
// pickDistractorItems that same tiny match set as its own distractor pool.
// Searching "mother" (one match) produced a drill card with no wrong
// options at all - not a search bug, a distractor-pool bug that search
// happens to expose because it's the only place a category's own item
// pool can legitimately be smaller than 4.
//
// Fix: search drilling draws distractors from every visible word instead
// of just the match set. Normal categories are untouched - they keep using
// their own items as the distractor pool, which is deliberately thematic
// (see pickDistractorItems above).
function allVisibleVocabItems() {
  const items = [];
  Object.keys(VOCAB).forEach(catKey => {
    (VOCAB[catKey].items || []).forEach(item => {
      if (itemTierVisible(item)) items.push(item);
    });
  });
  return items;
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', appSettings.theme === 'light' ? 'light' : 'dark');
  const card = document.getElementById('theme-toggle-card');
  if (card) card.classList.toggle('selected', appSettings.theme === 'light');
}

function toggleTheme() {
  appSettings.theme = appSettings.theme === 'light' ? 'dark' : 'light';
  saveSettings();
  applyTheme();
}



function applyHintPenaltyUI() {
  const card = document.getElementById('hint-penalty-toggle-card');
  if (card) card.classList.toggle('selected', appSettings.hintPenalty);
}

function toggleHintPenalty() {
  appSettings.hintPenalty = !appSettings.hintPenalty;
  saveSettings();
  applyHintPenaltyUI();
}

// See displayScore() / decayedScore() near confidenceBand below for what
// this actually gates - decay itself always runs (it's what drill
// selection reads), this only decides whether colours read the decayed
// value or the raw last-measured one. No live re-render of colours already
// on screen when toggled - same convention as every other display setting
// here: it takes effect next time that screen renders,
// not retroactively on the one you're looking at.
function applyDecayAffectsColoursUI() {
  const card = document.getElementById('decay-colours-toggle-card');
  if (card) card.classList.toggle('selected', appSettings.decayAffectsColours);
}

function toggleDecayAffectsColours() {
  appSettings.decayAffectsColours = !appSettings.decayAffectsColours;
  saveSettings();
  applyDecayAffectsColoursUI();
}

// See LATEST_CHANGELOG_ENTRY above appSettings for the full explanation.
function applySettingsButtonUpdateFlag() {
  const btn = document.getElementById('settings-btn');
  if (btn) btn.classList.toggle('has-update', appSettings.lastSeenChangelog !== LATEST_CHANGELOG_ENTRY);
}





function applyWorkOfflineUI() {
  const card = document.getElementById('offline-toggle-card');
  if (card) card.classList.toggle('selected', appSettings.workOffline);
}

// Registers/unregisters the service worker to match the setting - called on
// every toggle, and once at startup so a stray registration from a previous
// session (e.g. the setting was on, then somehow got turned off without this
// running) gets cleaned up rather than silently lingering. Turning it off
// actively unregisters and clears the cache, rather than just leaving an
// old worker running unmanaged.
function syncServiceWorkerRegistration() {
  // Offline is always on since 2026-10-06 (the "Work offline" toggle was
  // removed). Safe because sw.js is network-first: with signal you always
  // get the latest version, and the saved copy is only used without it.
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(() => {
    // registration can fail (e.g. not served over https) - fail silently
  });
}

function applyStrictAccentsUI() {
  const card = document.getElementById('strict-accents-toggle-card');
  if (card) card.classList.toggle('selected', !!appSettings.strictAccents);
}

function toggleStrictAccents() {
  appSettings.strictAccents = !appSettings.strictAccents;
  saveSettings();
  applyStrictAccentsUI();
}

function applyAllSettingsUI() {
  applyTheme();
  applyHintPenaltyUI();
  applyStrictAccentsUI();
  applyDecayAffectsColoursUI();
  applyWorkOfflineUI();
  (APP.onApplySettings || []).forEach(f => f()); // an app's own settings (Japanese: show kanji, Tourist...)
  applySettingsButtonUpdateFlag();
}

// INSTALL CARD (2026-10-14). A browser reports whether
// the page is running as an installed home-screen app (display-mode
// standalone, or Safari's navigator.standalone). When it isn't, Settings
// shows how to install for this device. Android / desktop Chrome offer their
// own install prompt (beforeinstallprompt), so there the card gets a button.
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstallPrompt = e; refreshInstallCard(); });
window.addEventListener('appinstalled', () => { deferredInstallPrompt = null; refreshInstallCard(); });
function appIsInstalled() {
  try {
    return window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches
      || window.matchMedia('(display-mode: minimal-ui)').matches || window.navigator.standalone === true;
  } catch (e) { return false; }
}
function refreshInstallCard() {
  const card = document.getElementById('install-card');
  if (!card) return;
  if (appIsInstalled() || location.protocol === 'file:') { card.style.display = 'none'; return; }
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  let steps;
  if (ios) steps = tx('install.ios');
  else if (android && deferredInstallPrompt) steps = tx('install.androidPrompt');
  else if (android) steps = tx('install.android');
  else if (deferredInstallPrompt) steps = tx('install.desktopPrompt');
  else steps = tx('install.other');
  document.getElementById('install-card-steps').innerHTML = steps;
  document.getElementById('install-btn').style.display = deferredInstallPrompt ? 'inline-block' : 'none';
  card.style.display = 'flex';
}
function runInstallPrompt() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  deferredInstallPrompt.userChoice.finally(() => { deferredInstallPrompt = null; refreshInstallCard(); });
}
function showSettingsScreen() {
  refreshInstallCard();
  // Opening Settings at all is what clears the what's-new flag - reading
  // the changelog itself is optional, the cog going green is just meant to
  // say "there's something to notice", not "you owe us a read receipt".
  // hadUpdate is captured BEFORE clearing, since the clear below would
  // otherwise make every check afterwards say "already seen" - it's what
  // lets the "What's new" link itself light up green for this one visit
  // (see below), so there's still something on screen pointing at it once
  // the cog itself has already reverted to normal.
  const hadUpdate = appSettings.lastSeenChangelog !== LATEST_CHANGELOG_ENTRY;
  if (hadUpdate) {
    appSettings.lastSeenChangelog = LATEST_CHANGELOG_ENTRY;
    saveSettings();
    applySettingsButtonUpdateFlag();
  }
  const whatsNewLink = document.getElementById('whats-new-link');
  if (whatsNewLink) {
    whatsNewLink.style.color = hadUpdate ? 'var(--green)' : 'var(--text-muted)';
    whatsNewLink.style.borderColor = hadUpdate ? 'var(--green)' : 'var(--border)';
    whatsNewLink.style.background = hadUpdate ? 'var(--green-dim)' : 'transparent';
  }
  showScreen('settings');
}

/* ---------- Confidence tracking (on-device only, no sync) ---------- */
const KANA_SCORE_KEY = APP.storagePrefix + 'KanaScores';

// LINKED SCORES (2026-11-09, the kanji joining-up): an app can share some
// scores with another app on the same site (APP.linkedScores: { prefix,
// storageKey }). Every score key starting with the prefix - Japanese's
// 'card:<n>' - is read from and written to that other app's store (Kanji
// Cards' kanjiCardsScores, keyed by the card id), so a drill in either app
// moves the same score. Everything else reads kanaScores exactly as before:
// the store below is wrapped, not changed, and listing it (backups, counts)
// still sees only this app's own keys. A change made in the other app in
// another tab is picked up as it happens (the storage event).
const LINKED_SCORES = APP.linkedScores || null;
let linkedScores = {};
function loadLinkedScores() {
  if (!LINKED_SCORES) return;
  try { linkedScores = JSON.parse(localStorage.getItem(LINKED_SCORES.storageKey)) || {}; } catch (e) { linkedScores = {}; }
}
function saveLinkedScores() {
  if (!LINKED_SCORES) return;
  try { localStorage.setItem(LINKED_SCORES.storageKey, JSON.stringify(linkedScores)); } catch (e) { /* storage full or blocked */ }
}
function linkScoreStore(store) {
  if (!LINKED_SCORES || typeof Proxy === 'undefined') return store;
  const pre = LINKED_SCORES.prefix;
  const linked = k => typeof k === 'string' && k.startsWith(pre);
  return new Proxy(store, {
    get: (t, k) => linked(k) ? linkedScores[k.slice(pre.length)] : t[k],
    set: (t, k, v) => { if (linked(k)) { linkedScores[k.slice(pre.length)] = v; saveLinkedScores(); } else t[k] = v; return true; },
    has: (t, k) => linked(k) ? k.slice(pre.length) in linkedScores : k in t,
    deleteProperty: (t, k) => { if (linked(k)) { delete linkedScores[k.slice(pre.length)]; saveLinkedScores(); } else delete t[k]; return true; },
  });
}
loadLinkedScores();
if (LINKED_SCORES) window.addEventListener('storage', e => { if (e.key === LINKED_SCORES.storageKey) loadLinkedScores(); });

let kanaScores = {};
try {
  kanaScores = JSON.parse(localStorage.getItem(KANA_SCORE_KEY)) || {};
} catch (e) {
  kanaScores = {};
}
kanaScores = linkScoreStore(kanaScores);

// One-off migration (2026-09-01): every entry used to be a bare number.
// DECAY (see decayedScore() below) needs to know when a score was last
// actually earned, not just what it was, so entries are now
// {score, lastSeen} instead. lastSeen defaults to right now for anything
// migrated here, deliberately - there's no way to know when an existing
// score was really last touched, and defaulting to "now" means nobody's
// colours or drill weighting shift the moment this ships; decay only ever
// starts counting forward from here. Runs before recordKanaResult ever
// writes a new-shape entry, so by the time anything reads kanaScores[key]
// elsewhere in the app, every entry (old or new) is already in the new
// shape - no scattered "is this the old or new shape" checks needed
// anywhere else in the codebase.
Object.keys(kanaScores).forEach((key) => {
  if (typeof kanaScores[key] === 'number') {
    kanaScores[key] = { score: kanaScores[key], lastSeen: Date.now() };
  }
});

// MERGED WORDS (13 Dec 2026): a word that was in the list twice under two
// meanings and is now one (APP.scoreMerges: [oldKey, newKey]). The old key's
// score folds into the new one - the better score and the later lastSeen -
// and the old key goes. Runs on every load, so a restored backup is folded
// in too.
function mergeScoreKeys() {
  let changed = false;
  (APP.scoreMerges || []).forEach(([from, to]) => {
    const a = kanaScores[from];
    if (!a) return;
    const b = kanaScores[to];
    kanaScores[to] = !b ? a : { score: Math.max(a.score || 0, b.score || 0), lastSeen: Math.max(a.lastSeen || 0, b.lastSeen || 0) };
    delete kanaScores[from];
    changed = true;
  });
  if (changed) try { localStorage.setItem(KANA_SCORE_KEY, JSON.stringify(kanaScores)); } catch (e) { /* storage blocked */ }
}
mergeScoreKeys();

function saveKanaScores() {
  try {
    localStorage.setItem(KANA_SCORE_KEY, JSON.stringify(kanaScores));
  } catch (e) {
    // localStorage unavailable (private browsing, storage full, etc.) — fail silently
  }
}

// BACKUP/RESTORE (2026-09-12): a dated .json download of every score, and a
// matching restore with a confirm before it overwrites anything. There's no
// cloud sync in the app - the file goes wherever you already keep things
// safe (a phone's Drive app, email to yourself). Two-way sync was considered
// and left out: two devices used offline would need rules for whose answers
// win, plus accounts and sign-in.
//
// Exports the in-memory kanaScores object, not raw localStorage - the two
// can briefly disagree (the bare-number-to-{score,lastSeen} migration above
// mutates kanaScores on load but only reaches localStorage on the next
// actual score write), so reading kanaScores directly is what guarantees
// the file always reflects the current shape.
function backupFileData() {
  // With the sentence builder's part scores, where the app has a builder.
  const parts = typeof sbParts !== 'undefined' ? { __parts: sbParts, __partsR: sbPartsR } : {};
  // And the scores shared with another app (Japanese: the kanji, shared with
  // Kanji Cards), so one backup holds everything this app drills.
  if (LINKED_SCORES) parts.__linked = linkedScores;
  // And the daily progress notes, where the app keeps them (core/progress.js).
  if (typeof progressBackupData === 'function') parts.__progress = progressBackupData();
  // And any extra stores the app carries (APP.backupExtra - Japanese: Kanji Strokes).
  if (APP.backupExtra && APP.backupExtra.length) parts.__extra = backupExtraData();
  return JSON.stringify(Object.assign({}, kanaScores, parts));
}
// Dated to the minute, so several backups in a day (testing on the laptop
// from the same starting scores, again and again) can be told apart.
function backupFileName() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${APP.backupName}-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
}

function downloadScoresBackup() {
  const blob = new Blob([backupFileData()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = backupFileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showBackupStatus(tx('backup.downloaded'), false);
}

// SHARE (12 Nov 2026, Andrew): the same file, handed to the phone's share
// sheet - Drive, OneDrive, Synology, email, Nearby Share - so it's on the
// other device in a tap or two (laptop testing; drilling the landscape
// exercises there and bringing the scores back). Where a browser can't
// share files, it's an ordinary download.
// Shared as a .txt file: Chrome on Android shares only some kinds of file
// (pictures, sound, video, PDF, plain text) and refuses .json, so the first
// version fell back to a download every time (Andrew, 12 Nov). The contents
// are the same JSON; Restore takes .txt as well as .json.
async function shareScoresBackup() {
  const name = backupFileName().replace(/\.json$/, '.txt');
  let file;
  try { file = new File([backupFileData()], name, { type: 'text/plain' }); } catch (e) { file = null; }
  if (!file || !navigator.canShare || !navigator.canShare({ files: [file] })) { downloadScoresBackup(); return; }
  try {
    await navigator.share({ files: [file], title: name });
    showBackupStatus(tx('backup.shared'), false);
  } catch (e) {
    if (e && e.name !== 'AbortError') downloadScoresBackup(); // cancelled: nothing to do
  }
}

// RESTORE (29 Nov 2026: merging by default). Two ways in:
//   Restore from backup - MERGES: for every score the newer of the two is
//     kept (each records when it was last practised), so restoring one
//     device's backup onto another never loses what was done on this one
//     since. Andrew uses the iPad for some things and the phone for others,
//     and wants one definitive backup per language, not "keep one or the
//     other".
//   Replace from backup - the old plain overwrite, for a true fresh start
//     (going back to an earlier state on purpose).
// The builder's part scores keep the record with more answers; progress
// notes add the days this device doesn't have; extra stores (APP.backupExtra,
// below) follow their own rule.
// One Restore button (30 Nov 2026, the Settings tidy-up): the file is
// picked first, then a small choice - Merge (keep the newer of each score),
// Replace everything, or Cancel. triggerRestoreFilePicker('merge' /
// 'replace') still skips the choice.
let restoreMode = null;
function triggerRestoreFilePicker(mode) {
  restoreMode = mode === 'replace' || mode === 'merge' ? mode : null;
  const input = document.getElementById('restore-file-input');
  if (input) input.click();
}

// The newer of two score entries ({ score, lastSeen }); either may be missing.
function newerScore(a, b) {
  if (!a || typeof a !== 'object') return b;
  if (!b || typeof b !== 'object') return a;
  return (b.lastSeen || 0) > (a.lastSeen || 0) ? b : a;
}

// Extra stores an app's backup carries beside its own (Japanese: Kanji
// Strokes' scores and settings - same site, same browser storage), as
// APP.backupExtra = [{ key, merge }]: merge 'lastSeen' (an object of
// { score, lastSeen } entries: newer wins), 'log' (Strokes' attempt logs:
// the entry with the later last attempt wins), 'keep' (settings: this
// device's stay on a merge). On a replace each is taken whole.
function backupExtraData() {
  const out = {};
  (APP.backupExtra || []).forEach(x => { try { const v = localStorage.getItem(x.key); if (v !== null) out[x.key] = JSON.parse(v); } catch (e) { /* skip it */ } });
  return out;
}
function restoreExtra(extra, replace) {
  if (!extra || typeof extra !== 'object') return;
  (APP.backupExtra || []).forEach(x => {
    const inc = extra[x.key];
    if (!inc || typeof inc !== 'object') return;
    let cur = null;
    try { cur = JSON.parse(localStorage.getItem(x.key)); } catch (e) { cur = null; }
    let out = inc;
    if (!replace && cur && typeof cur === 'object') {
      if (x.merge === 'keep') out = cur;
      else {
        out = Object.assign({}, cur);
        const last = e => (e && e.log && e.log.length ? e.log[e.log.length - 1].t || 0 : 0);
        Object.keys(inc).forEach(k => {
          if (x.merge === 'log') out[k] = !cur[k] || last(inc[k]) > last(cur[k]) ? inc[k] : cur[k];
          else out[k] = newerScore(cur[k], inc[k]);
        });
      }
    }
    try { localStorage.setItem(x.key, JSON.stringify(out)); } catch (e) { /* storage full */ }
  });
}

function handleRestoreFileSelected(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = ''; // allow re-selecting the same file next time
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let parsed;
    try {
      parsed = JSON.parse(reader.result);
    } catch (e) {
      showBackupStatus(tx('backup.notValid'), true);
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      showBackupStatus(tx('backup.notValid'), true);
      return;
    }
    if (restoreMode) {
      if (window.confirm(tx(restoreMode === 'replace' ? 'backup.confirmRestore' : 'backup.confirmMerge', { name: file.name }))) applyRestore(parsed, restoreMode === 'replace');
      return;
    }
    restoreChoice(file.name, replace => applyRestore(parsed, replace));
  };
  reader.onerror = () => showBackupStatus(tx('file.cantRead'), true);
  reader.readAsText(file);
}

// The choice after picking a backup: a popup in the page's own popup style
// (.proverb-overlay / .proverb-card, which every core app styles).
function restoreChoice(name, done) {
  let ov = document.getElementById('restore-choice');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'restore-choice';
    ov.className = 'proverb-overlay';
    document.body.appendChild(ov);
  }
  ov.innerHTML = `<div class="proverb-card restore-choice-card">
      <div class="group-name">${escapeHtmlText(tx('backup.chooseTitle'))}</div>
      <div class="group-count restore-choice-file">${escapeHtmlText(name)}</div>
      <button type="button" class="start-btn" data-c="merge">${escapeHtmlText(tx('backup.chooseMerge'))}</button>
      <div class="group-count">${escapeHtmlText(tx('backup.chooseMergeNote'))}</div>
      <button type="button" class="start-btn" data-c="replace">${escapeHtmlText(tx('backup.chooseReplace'))}</button>
      <div class="group-count">${escapeHtmlText(tx('backup.chooseReplaceNote'))}</div>
      <button type="button" class="btn-secondary" data-c="cancel">${escapeHtmlText(tx('backup.chooseCancel'))}</button>
    </div>`;
  const close = () => ov.classList.remove('show');
  ov.onclick = e => {
    const c = e.target.closest && e.target.closest('[data-c]');
    if (e.target === ov) return close();
    if (!c) return;
    close();
    if (c.dataset.c !== 'cancel') done(c.dataset.c === 'replace');
  };
  ov.classList.add('show');
}

function applyRestore(parsed, replace) {
  {
    // The builder's part scores: replaced, or on a merge the record with
    // more answers behind it (they keep no dates).
    if (typeof sbParts !== 'undefined') {
      const mergeParts = (cur, inc) => {
        if (!inc || typeof inc !== 'object') return cur;
        if (replace) return inc;
        const out = Object.assign({}, cur);
        Object.keys(inc).forEach(k => { if (!out[k] || (inc[k] && (inc[k].n || 0) > (out[k].n || 0))) out[k] = inc[k]; });
        return out;
      };
      sbParts = mergeParts(sbParts, parsed.__parts);
      sbPartsR = mergeParts(sbPartsR, parsed.__partsR);
      sbSaveParts();
    }
    // Shared scores (Japanese: the kanji, with Kanji Cards) were always
    // merged, newest winning - Cards may have moved them since the backup.
    if (LINKED_SCORES && parsed.__linked && typeof parsed.__linked === 'object') {
      Object.keys(parsed.__linked).forEach(k => {
        const b = parsed.__linked[k], cur = linkedScores[k];
        if (b && typeof b === 'object' && (!cur || (b.lastSeen || 0) > (cur.lastSeen || 0))) linkedScores[k] = b;
      });
      saveLinkedScores();
    }
    if (typeof progressRestore === 'function') progressRestore(parsed.__progress);
    restoreExtra(parsed.__extra, replace);
    delete parsed.__prod; delete parsed.__parts; delete parsed.__partsR; delete parsed.__linked; delete parsed.__progress; delete parsed.__extra;
    // Same bare-number -> {score,lastSeen} normalisation the app runs on
    // load (see above KANA_SCORE_KEY) - cheap and idempotent, and protects
    // against restoring an old-shape export without duplicating the whole
    // migration history here too. (An old bare number counts as practised
    // long ago, so on a merge it never beats a dated score.)
    Object.keys(parsed).forEach((key) => {
      if (typeof parsed[key] === 'number') {
        parsed[key] = { score: parsed[key], lastSeen: replace ? Date.now() : 0 };
      }
    });
    if (replace) kanaScores = linkScoreStore(parsed);
    else {
      Object.keys(parsed).forEach(k => {
        const won = newerScore(kanaScores[k], parsed[k]);
        if (won && won !== kanaScores[k]) kanaScores[k] = won;
      });
    }
    saveKanaScores();
    showBackupStatus(tx(replace ? 'backup.restored' : 'backup.merged'), false);
    if (typeof lessonsAfterRestore === 'function') lessonsAfterRestore();
  }
}

function showBackupStatus(text, isError) {
  const msg = document.getElementById('backup-status-msg');
  if (!msg) return;
  msg.textContent = text;
  msg.classList.toggle('error', !!isError);
  msg.classList.add('show');
  clearTimeout(showBackupStatus._t);
  showBackupStatus._t = setTimeout(() => msg.classList.remove('show'), 2500);
}

// Private vocab file: load (replaces any pack already on this device),
// remove, and the status line in Settings. Both reload the page so every
// list, collection and search picks the change up cleanly.
function updatePrivateVocabStatus() {
  const status = document.getElementById('private-vocab-status');
  const removeBtn = document.getElementById('private-vocab-remove-btn');
  if (!status) return;
  if (PRIVATE_VOCAB_KEYS.length) {
    const parts = PRIVATE_VOCAB_KEYS.map(k => tx('private.listWithCount', { label: VOCAB[k].label, n: VOCAB[k].items.length }));
    let dated = '';
    if (PRIVATE_VOCAB_INFO.updated) {
      const d = new Date(PRIVATE_VOCAB_INFO.updated + 'T12:00:00');
      if (!isNaN(d)) dated = tx('private.fileDated', { date: d.toLocaleDateString(tx('dates.locale'), { day: 'numeric', month: 'short', year: 'numeric' }) });
    }
    status.textContent = tx('private.loaded', { lists: parts.join(', '), dated });
    const n = PRIVATE_VOCAB_INFO.skipped;
    if (n) {
      const warn = document.createElement('div');
      warn.style.cssText = 'color: var(--accent); font-weight: 600; margin-top: 4px;';
      warn.textContent = tx('private.olderFile', { n });
      status.appendChild(warn);
    }
    if (removeBtn) removeBtn.style.display = '';
  } else {
    if (removeBtn) removeBtn.style.display = 'none';
  }
}
function showPrivateVocabMsg(text, isError) {
  const msg = document.getElementById('private-vocab-msg');
  if (!msg) return;
  msg.textContent = text;
  msg.classList.toggle('error', !!isError);
  msg.classList.add('show');
  clearTimeout(showPrivateVocabMsg._t);
  showPrivateVocabMsg._t = setTimeout(() => msg.classList.remove('show'), 3000);
}
function triggerPrivateVocabPicker() {
  const input = document.getElementById('private-vocab-input');
  if (input) input.click();
}
function handlePrivateVocabSelected(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let pack;
    try { pack = JSON.parse(reader.result); } catch (e) { showPrivateVocabMsg(tx('private.notAFile'), true); return; }
    const problem = validatePrivateVocabPack(pack);
    if (problem) { showPrivateVocabMsg(problem, true); return; }
    try {
      localStorage.setItem(PRIVATE_VOCAB_KEY, JSON.stringify(pack));
    } catch (e) { showPrivateVocabMsg(tx('private.cantSave'), true); return; }
    showPrivateVocabMsg(tx('private.reloading'), false);
    setTimeout(() => location.reload(), 700);
  };
  reader.onerror = () => showPrivateVocabMsg(tx('file.cantRead'), true);
  reader.readAsText(file);
}
function removePrivateVocab() {
  if (!window.confirm(tx('private.confirmRemove'))) return;
  try { localStorage.removeItem(PRIVATE_VOCAB_KEY); } catch (e) { /* nothing stored */ }
  location.reload();
}
updatePrivateVocabStatus();

/* ---------- In-progress drill persistence (survives a killed page) ------ */
// On mobile, a second "back" press doesn't just background the app - it ends
// the browsing session outright (tab/WebView context genuinely closes), and
// sessionStorage is cleared the moment that happens, by spec. That's exactly
// what real-device testing showed: v068 (sessionStorage) never once offered
// a resume prompt, because the data was wiped before the page ever reloaded.
// localStorage has no such session-lifetime limit - it survives a real close
// the same as a backgrounded kill - so this uses that instead. Drills are
// short, so a session left untouched for more than an hour is treated as
// stale and silently discarded rather than offered back (real interruptions
// are noticed within seconds, not resumed an hour later).
const DRILL_SESSION_KEY = APP.storagePrefix + 'InProgressSession';
const DRILL_SESSION_MAX_AGE_MS = 60 * 60 * 1000; // 1 hour

function saveDrillSession() {
  try {
    localStorage.setItem(DRILL_SESSION_KEY, JSON.stringify({
      deck, current, score, wrong, hints, missed, missedItems,
      lastSettingsScreen, vocabReversed, typeAnswerMode, listenMode, grammarTypeModeActive, sayMode, grammarSayModeActive,
      // an app's own drill state, so a resumed drill comes back the same (APP.sessionState)
      ...(APP.sessionState ? APP.sessionState.save() : {}),
      savedAt: Date.now(),
    }));
  } catch (e) {
    // localStorage unavailable (private browsing, storage full, etc.) — fail silently
  }
}

function clearDrillSession() {
  try {
    localStorage.removeItem(DRILL_SESSION_KEY);
  } catch (e) {
    // fail silently, same as above
  }
}

// Checked once at page load. A native confirm() is used deliberately here
// rather than a custom banner - it needs zero new HTML/CSS, so it can't
// interact badly with any existing screen, and it's a one-off decision the
// user makes at most once per interrupted drill.
function tryRestoreDrillSession() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(DRILL_SESSION_KEY));
  } catch (e) {
    saved = null;
  }
  if (!saved || !Array.isArray(saved.deck) || saved.deck.length === 0) return;
  if (!(saved.current >= 0) || saved.current >= saved.deck.length) { clearDrillSession(); return; }
  if (saved.savedAt && (Date.now() - saved.savedAt) > DRILL_SESSION_MAX_AGE_MS) { clearDrillSession(); return; }
  const resume = window.confirm(tx('session.resume'));
  if (!resume) { clearDrillSession(); return; }
  deck = saved.deck;
  current = saved.current;
  score = saved.score || 0;
  wrong = saved.wrong || 0;
  hints = saved.hints || 0;
  missed = saved.missed || [];
  missedItems = saved.missedItems || [];
  lastSettingsScreen = saved.lastSettingsScreen || 'match-settings';
  vocabReversed = !!saved.vocabReversed;
  typeAnswerMode = !!saved.typeAnswerMode;
  listenMode = !!saved.listenMode;
  grammarTypeModeActive = !!saved.grammarTypeModeActive;
  sayMode = !!saved.sayMode;
  grammarSayModeActive = !!saved.grammarSayModeActive;
  if (APP.sessionState) APP.sessionState.restore(saved);
  // "Drill again" after a resumed session re-shuffles this same restored
  // deck rather than rebuilding fresh distractors from scratch - the normal
  // deck-builder closures aren't serializable, so this is the closest
  // equivalent rather than leaving "Drill again" broken after a resume.
  lastDeckBuilder = () => shuffle(deck);
  showScreen('drill');
  renderQuestion();
}

// Scored: any question with a type, unless the type says otherwise
// (tracked - Japanese: kana only from the kana tables).
function isTrackedItem(q) {
  const t = questionType(q);
  return !!t && (!t.tracked || t.tracked(q));
}

// The score key: the word and its English together ('jp|en'), so two words
// spelt alike with different meanings keep separate scores. Other kinds of
// question give their own key (q.scoreKey).
function getScoreKey(q) {
  // A type can say (scoreKey - Japanese: kanji by meaning, one shared key
  // for all numbers).
  const t = questionType(q);
  if (t && t.scoreKey) return t.scoreKey(q);
  if (q.scoreKey) return q.scoreKey; // verb / contraction cells
  return q.char + '|' + (q.answerEn || q.answer);
}

// halfCredit (Portuguese build): a typed answer with the right letters but
// slipped accents - counts, at half the boost, like a hinted answer.
// production: an answer you typed or said yourself rather than picked.
// 2026-10-24 ("scoring must never punish trying the hard thing"): a miss
// never lowered the score. 2026-11-07: it costs a little (0.25, against 0.75
// for a wrong pick) - small enough that the hard modes are no risk to your
// greens and owning up in Say mode is cheap, but not nothing, or a miss
// would mean nothing.
function recordKanaResult(q, correct, halfCredit, production) {
  if (!isTrackedItem(q)) return;
  const key = getScoreKey(q);
  // Scored in small steps: numbers and times, and an app's own kinds (APP.consistencyKinds).
  const isConsistencyItem = (questionType(q) || {}).scoring === 'consistency' || (APP.consistencyKinds || []).includes(q.disp);
  // Numbers/time track many sub-answers under one key (numbers-consistency /
  // times-consistency), so they keep their original small symmetric step -
    // the asymmetric item scoring below doesn't apply to them.
    // Everything else is deliberately asymmetric: reaching (and
  // holding) the top of the scale used to be too easy with a flat +/-1 -
  // correct answers now earn less than wrong answers cost, so a single slip
  // takes more than one lucky guess to fully undo.
  const correctIncrement = isConsistencyItem ? 0.1 : 0.5;
  const wrongIncrement = isConsistencyItem ? 0.1 : production ? 0.25 : 0.75;
  // Optional (off by default): a correct answer only counts for half as much
  // if the hint/speak button was used first - wrong answers always cost the
  // full amount regardless, since that part was never in question.
  const increment = (correct && ((appSettings.hintPenalty && hintUsedThisQuestion) || halfCredit)) ? correctIncrement / 2 : correctIncrement;
  // q.alsoScore (20 Dec 2026, Japanese particles): more keys moved the same
  // way - a particle's use as well as the particle.
  [key].concat(q.alsoScore || []).forEach(k => {
  const cur = kanaScores[k] ? kanaScores[k].score : 0;
  const next = correct ? Math.min(2, cur + increment) : Math.max(-2, cur - wrongIncrement);
  // Rounding to 1dp used to be safe when 0.1 was the smallest possible step,
  // but the hint-penalty's 0.05 half-step for numbers/time (and now the 0.25
    // hint-penalty half-step for other items) would round straight
  // back up at that precision - 2dp preserves both correctly.
  //
  // lastSeen stamped fresh on every real answer (2026-09-01) - this is the
  // "real evidence" DECAY (see decayedScore() below) measures staleness
  // against. A genuine answer is the only thing that ever moves it, in
  // either direction - decay itself never writes back to kanaScores, it
  // only computes a derived value on read (see decayedScore/displayScore).
  kanaScores[k] = { score: Math.round(next * 100) / 100, lastSeen: Date.now() };
  });
  saveKanaScores();
}

// Single source of truth for every confidence display in the app - one
// item's score, the numbers/times aggregate, and a whole category's average
// all read from these same eight bands, so moving a boundary or changing
// the band count is one edit that reaches every screen at once, rather than
// three separate constants that can quietly drift apart from each other.
//
// The bands themselves were shaped around a single item's reachable
// milestones (each item moves in +0.5/-0.75 steps and clamps at +/-2, so it
// only ever lands on one of a small fixed set of values - 0, 0.5, 1, 1.5, 2
// climbing; 0, -0.75, -1.5, -2 falling). Reusing an evenly-spaced scale
// there meant a pure streak of wrong answers jumped straight from -0.75 to
// -1.5, which already cleared the old top threshold - so the true floor
// showed the exact same shade as -1.5, and a third wrong answer produced no
// visible change at all. These boundaries sit at the actual milestones
// instead, so every single correct or wrong answer shows a new shade until
// the item is genuinely capped. The two directions end up with a different
// number of bands - 3 falling, 4 climbing - because +0.5 fits one more step
// into the +/-2 range than -0.75 does before hitting the cap.
//
// The numbers/times aggregate and category averages don't share that
// discrete-jump problem (both move in much smaller steps or blend many
// items together, so they're already close to continuous) - they simply
// reuse the same boundaries for consistency, not because they needed them.
function confidenceBand(score) {
  if (score === undefined || score === null) return '';
  if (score <= -1.75) return 'neg3';
  if (score <= -1.125) return 'neg2';
  if (score <= -0.375) return 'neg1';
  if (score < 0.25) return 'neutral';
  if (score < 0.75) return 'pos1';
  if (score < 1.25) return 'pos2';
  if (score < 1.75) return 'pos3';
  return 'pos4';
}

const CONFIDENCE_BANDS = ['neg3', 'neg2', 'neg1', 'neutral', 'pos1', 'pos2', 'pos3', 'pos4'];
const SCORE_CLASSES = CONFIDENCE_BANDS.map(b => 'score-' + b);

// WEIGHTED RANDOM SELECTION - SHIPPED (2026-09-01): the random-20 drills
// (buildVocabReadingDeck, the verb drills) used to draw a plain uniform
// shuffle().slice(0, 20) - a word missed five times in a row had exactly the
// same odds of coming up next round as one answered correctly twenty times
// straight. The per-item confidence score below already existed (it's the
// same number driving every score-* swatch in the app) but nothing fed it
// back into what actually gets drilled. This closes that loop: item weight
// is a function of its own confidence score, so weaker and never-seen items
// come up more often, without making a well-known word literally impossible
// to see again. Deliberately NOT applied to the "genuine random N" tile
// disguise (toggleRandomVocabTiles) - that one's whole point is an honest,
// unbiased surprise pick, not a study aid, so it keeps its plain shuffle.
// Time-based decay (a word learned solid a month ago is more due for review
// than one learned solid yesterday) was a deliberate next step, not this one,
// at the time this shipped - see the DECAY entry below for where it landed
// once kanaScores actually had a last-seen timestamp to build it on.
//
// weightFn maps a score to a weight = 2^(-score): half the weight for every
// whole point higher (more confident), double for every whole point lower.
// Never-drilled items are treated as the worst score on the scale (-2, the
// same floor a losing streak reaches) rather than as neutral, so brand-new
// words get surfaced promptly instead of waiting behind ones already being
// actively practiced. Across the full -2..+2 range that's a 16:1 spread
// between the neediest and the most confident item - enough to meaningfully
// bias the deck without ever fully retiring a strong item from review.
function selectionWeight(score) {
  const s = (score === undefined || score === null) ? -2 : score;
  return Math.pow(2, -s);
}

// Efraimidis-Spirakis A-ES algorithm: each item gets a key = random()^(1/w),
// and the N largest keys win. This is a genuine weighted draw, not a biased
// shuffle-then-slice - an item with double another's weight really is about
// twice as likely to be picked, at any weight ratio, not just at the
// extremes. Falls back to a plain shuffle when the whole pool already fits
// in n (weighting a full-pool draw would change nothing but the order).
// Final shuffle of the winners means the deck's own item order doesn't leak
// which ones were weighted heaviest.
function weightedSampleWithoutReplacement(items, n, weightFn) {
  if (items.length <= n) return shuffle([...items]);
  const keyed = items.map(item => {
    const w = Math.max(weightFn(item), 0.0001);
    return { item, key: Math.pow(Math.random(), 1 / w) };
  });
  keyed.sort((a, b) => b.key - a.key);
  return shuffle(keyed.slice(0, n).map(k => k.item));
}

// DECAY - SHIPPED (2026-09-01): closes the gap the WEIGHTED RANDOM
// SELECTION entry above flagged as a deliberate next step, not that one -
// "a word learned solid a month ago is more due for review than one learned
// solid yesterday" now actually happens. kanaScores[key] is never
// overwritten by decay itself - it stays {score, lastSeen}, the raw truth
// as of the last real answer (see recordKanaResult). This computes a
// derived "as of right now" value on top of that, which selection weight
// always reads, and which colour display reads only when
// appSettings.decayAffectsColours is on (see displayScore() below and its
// call sites - kanaScoreClass, the numbers/times/counters consistency
// swatches, the two Colours category tile-border sites, and the
// items-average functions feeding category swatches).
//
// Asymmetric by design, worked through with Andrew before building this:
//   - Positive scores decay toward zero, exponentially, halving every
//     DECAY_HALF_LIFE_DAYS. Tuned once actually felt out (2026-09-01): the
//     real lever isn't the half-life itself but how long a maxed-out word
//     (score 2) takes to visibly drop its FIRST shade band, since the 8
//     bands are discrete and the score moves continuously underneath them -
//     that's ~19% of one half-life (2 needs to fall below 1.75 to leave the
//     top band, and 2 * 2^(-0.1926) = 1.75). The first half-life tried (21
//     days) meant a visible fade after only ~4 days of neglect, which felt
//     like active pressure rather than a gentle nudge; 10 days felt like
//     the right amount of slack, which is what 50 gives. Landed at the
//     upper end of the range that math suggested (a rough "words needed per
//     day to keep the whole pool fresh" sanity check put the reasonable
//     range around 40-65 days for a pool of about 1,300 words) rather than
//     the middle, deliberately - a growing list only adds words to maintain, never
//     fewer, so erring toward more slack now ages better than erring toward
//     less. Easy to retune again once it's been lived with for longer.
//     Decay represents fading CERTAINTY, not demonstrated
//     failure, so it erodes toward neutral (0, "no current evidence either
//     way") and never overshoots past it - the exponential form makes that
//     automatic, it asymptotically approaches 0 and mathematically cannot
//     cross it.
//   - Negative scores never decay. A negative score is evidence of actual
//     measured struggle, not just staleness - there's no fading certainty
//     for time to erode, since the certainty here is "this was gotten
//     wrong", which doesn't become less true by not being asked again.
//     Only a real new answer moves it, in either direction.
//   - Standard SRS models (SM-2, FSRS) don't have this problem to solve -
//     they track a single unipolar "retrievability" (0 to 1), which is the
//     direct equivalent of the positive-decay case here, and floors at 0
//     the same way. There's no established precedent for the negative side
//     because those models have no negative state at all; this app's
//     bipolar score (tracking demonstrated difficulty as a distinct signal
//     from staleness) is the reason the question exists here in the first
//     place, not something borrowed from elsewhere.
const DECAY_HALF_LIFE_DAYS = 50;
function decayedScore(entry) {
  if (!entry) return entry; // never drilled - nothing to decay, caller's own "no entry" handling is unaffected
  if (entry.score <= 0 || !entry.lastSeen) return entry.score;
  const daysSince = (Date.now() - entry.lastSeen) / 86400000;
  if (daysSince <= 0) return entry.score;
  return entry.score * Math.pow(2, -daysSince / DECAY_HALF_LIFE_DAYS);
}

// Picks which version of a stored entry's score to actually show, per the
// decayAffectsColours setting - decayedScore() when it's on, the raw
// last-measured value when it's off. Drill-selection weight always calls
// decayedScore() directly instead of this (see buildVocabReadingDeck/
// the verb drills) - what gets drilled more and what colour gets shown
// are two separate questions, and only the second one is a matter of taste.
function displayScore(entry) {
  if (!entry) return entry;
  return appSettings.decayAffectsColours ? decayedScore(entry) : entry.score;
}

function kanaScoreClass(key) {
  if (!(key in kanaScores)) return ''; // never drilled — no shading at all
  const band = confidenceBand(displayScore(kanaScores[key]));
  return band ? 'score-' + band : '';
}

// Same "never-drilled items excluded, not counted as neutral/zero" average as
// getCategoryAverageScore, but taking a raw items array directly - lets theme
// pools (which span several VOCAB categories, not just one) reuse the exact
// same averaging rule rather than needing their own separate scoring logic.
function getItemsAverageScore(items) {
  if (!items || !items.length) return null;
  let total = 0, count = 0;
  items.forEach(item => {
    const key = item.jp + '|' + item.en;
    if (key in kanaScores) { total += displayScore(kanaScores[key]); count++; }
  });
  return count ? total / count : null;
}

// Per-category confidence SPREAD, for the compact bar on each category tile
// (buildCategoryTile) - same eight bands as confidenceBand/getItemsAverageScore
// above, but counted per band rather than averaged into one number, plus an
// explicit untested count (getItemsAverageScore just excludes those). Same
// jp+'|'+en key convention as getItemsAverageScore, so this only ever needs
// to agree with the average, never reimplement its own scoring rule.
function getCategoryBandCounts(items) {
  const counts = { untested: 0, neg3: 0, neg2: 0, neg1: 0, neutral: 0, pos1: 0, pos2: 0, pos3: 0, pos4: 0 };
  (items || []).forEach(item => {
    const key = item.jp + '|' + item.en;
    const entry = kanaScores[key];
    if (!entry) { counts.untested++; return; }
    counts[confidenceBand(displayScore(entry))]++;
  });
  return counts;
}

// Untested segment drawn first (when shown), then the seven-way climb from
// neg3 to pos4, left to right.
const CAT_BAR_BAND_ORDER = ['neg3', 'neg2', 'neg1', 'neutral', 'pos1', 'pos2', 'pos3', 'pos4'];

// Fills in one tile's bar element in place. showUntested is passed in fresh
// each call rather than stored anywhere - see buildCategoryTile for why
// (per-tile, not persisted: it lives only in that tile's own closure and
// resets the moment the list re-renders).
function renderCategoryBar(barEl, counts, showUntested) {
  const testedTotal = CAT_BAR_BAND_ORDER.reduce((sum, band) => sum + counts[band], 0);
  const barTotal = showUntested ? testedTotal + counts.untested : testedTotal;
  barEl.innerHTML = '';
  if (!barTotal) return;
  if (showUntested && counts.untested) {
    const seg = document.createElement('div');
    seg.className = 'seg';
    seg.style.width = (counts.untested / barTotal * 100) + '%';
    seg.style.background = 'var(--conf-untested-bar)';
    barEl.appendChild(seg);
  }
  CAT_BAR_BAND_ORDER.forEach(band => {
    const n = counts[band];
    if (!n) return;
    const seg = document.createElement('div');
    seg.className = 'seg';
    seg.style.width = (n / barTotal * 100) + '%';
    seg.style.background = 'var(--conf-' + band + '-bar)';
    barEl.appendChild(seg);
  });
}


// Wires (once) and refreshes a cat-bar element that lives on STATIC HTML
// (Collections' cards - buildCategoryTile's own tiles don't need this, see
// its comment: those are recreated fresh on every render, so a plain local
// closure variable already gives the same "resets when you leave and come
// back" behaviour for free). Collections' cards are never rebuilt, so the
// tap-to-toggle-untested state is kept on the element itself
// (barEl._showUntested) - it survives repeated refreshes (scores changing
// elsewhere) but still forgets itself on a full page reload, same as the
// category tiles' own per-tile/non-persisted behaviour.
function setupCatBar(barEl, counts) {
  if (!barEl) return;
  barEl._catCounts = counts;
  renderCategoryBar(barEl, counts, !!barEl._showUntested);
  if (!barEl._catBarWired) {
    barEl._catBarWired = true;
    barEl.title = tx('bars.includeUntested');
    barEl.onclick = (e) => {
      e.stopPropagation(); // don't also trigger the card's own onclick
      barEl._showUntested = !barEl._showUntested;
      renderCategoryBar(barEl, barEl._catCounts, barEl._showUntested);
    };
  }
}


// For the Theme tab's (Collections') static cards - same per-category
// confidence SPREAD bar as buildCategoryTile's own tiles (2026-09-22),
// computed over each theme's freshly-computed pool (getThemePool) rather
// than a single VOCAB category's items, "so it's calculated in a very
// similar way to the others" - just a different item source.
// Topic pills (2026-10-11) - from vocab.js's PT_DRILL_SECTIONS; replaced a
// single "Topics" pill listing all categories at once.
const SECTIONS = (window.DRILL_SECTIONS && window.DRILL_SECTIONS.length) ? window.DRILL_SECTIONS : [{ key: 'all', label: tx('sections.topics') }];
const SECTION_KEYS = SECTIONS.map(s => s.key);
function renderSectionPills() {
  const row = document.getElementById('vocab-level-filter-row');
  if (!row) return;
  row.querySelectorAll('[data-section], [data-extra]').forEach(p => p.remove());
  SECTIONS.forEach(sec => {
    const btn = document.createElement('button');
    btn.className = 'level-pill';
    btn.dataset.section = sec.key;
    btn.textContent = sec.label;
    btn.onclick = () => setMatchLevel(sec.key);
    row.appendChild(btn);
  });
  // The app's extra pills (APP.vocabPills - Verbs, for Portuguese): each
  // opens a screen of its own rather than a word list.
  APP.vocabPills.forEach(xp => {
    const b = document.createElement('button');
    b.className = 'level-pill';
    b.dataset.extra = xp.screen;
    b.textContent = xp.label;
    b.onclick = xp.open;
    row.appendChild(b);
  });
  APP.vocabPills.forEach(renderExtraPillRow);
}
// The same pill row on an extra pill's own screen, with that pill lit: the
// other pills go back to the word lists.
function renderExtraPillRow(xp) {
  const src = document.getElementById('vocab-level-filter-row');
  const row = document.getElementById(xp.rowId);
  if (!src || !row) return;
  row.innerHTML = '';
  src.querySelectorAll('button').forEach(b => {
    const c = b.cloneNode(true);
    c.removeAttribute('id');
    const mine = b.dataset.extra === xp.screen;
    c.classList.toggle('active', mine);
    c.classList.remove('showing-theme-colours');
    if (mine) c.onclick = null;
    else if (b.dataset.extra) c.onclick = APP.vocabPills.find(p => p.screen === b.dataset.extra).open;
    else {
      const level = b.dataset.section || (b.id === 'level-pill-random' ? 'random' : 'theme');
      c.onclick = () => { showScreen('match-settings'); setMatchLevel(level); };
    }
    row.appendChild(c);
  });
}

// Builds the Groups tab's cards from THEMES (i.e. vocab.js). Same markup the
// cards had when they were written into the page by hand.
function renderGroupCards() {
  const view = document.getElementById('match-theme-view');
  if (!view) return;
  view.innerHTML = '';
  // Only the Groups meant for this view: an app can file some elsewhere (Japanese: show: 'tourist', 'l12'...).
  Object.keys(THEMES).filter(key => (THEMES[key].show || 'groups') === 'groups').forEach(key => {
    const g = THEMES[key];
    const card = document.createElement('div');
    card.className = 'group-card cat-tile';
    card.dataset.themeKey = key;
    card.style.cursor = 'pointer';
    card.onclick = () => showVocabTileSelection(key);
    // Word count on the card, as on the topic cards (2026-10-16) - filled in
    // by refreshThemeCategorySwatches, since Latest words changes size.
    // Word counts on the cards unless the app turns them off (APP.groupCardCounts: false).
    card.innerHTML = `<div class="cat-tile-top"><div class="group-name">${escapeHtmlText(g.label)}</div>${APP.groupCardCounts === false ? '' : '<div class="group-count theme-count"></div>'}</div>` +
      (g.note ? `<div class="random-choice-desc theme-note">${escapeHtmlText(g.note)}</div>` : '') + '<div class="cat-bar"></div>';
    view.appendChild(card);
  });
}

function refreshThemeCategorySwatches() {
  orderThemeCards();
  document.querySelectorAll('#match-theme-view .group-card[data-theme-key]').forEach(card => {
    const bar = card.querySelector('.cat-bar');
    if (bar) setupCatBar(bar, getCategoryBandCounts(getThemePool(card.dataset.themeKey)));
    const cnt = card.querySelector('.theme-count');
    if (cnt) { const n = resolveVocabCategory(card.dataset.themeKey).items.length; cnt.textContent = tx('groups.nWords', { n }); }
  });
  // All vocabulary / Weakest 20 / Untested 20 aren't theme-pool-backed (see
  // the comments on those cards), so they're not covered by the
  // data-theme-key loop above and need their own band-count call each.
}

// Group order (2026-10-07): Latest words always first, then the rest by the
// newest word in each (dateAdded, of the words currently visible), most
// recent at the top; ties in THEMES order (Portuguese build - was
// alphabetical, which sank Trip essentials). So a Group that's just had words
// added rises, and ones nobody has touched in a while drift down.
function orderThemeCards() {
  const view = document.getElementById('match-theme-view');
  if (!view) return;
  const cards = [...view.querySelectorAll(':scope > .group-card[data-theme-key]')];
  const info = cards.map(card => {
    const key = card.dataset.themeKey;
    const newest = getThemePool(key).reduce((m, i) => (i.dateAdded && i.dateAdded > m ? i.dateAdded : m), '');
    return { card, key, newest, order: Object.keys(THEMES).indexOf(key), label: (THEMES[key] || {}).label || '' };
  });
  info.sort((a, b) => {
    if (a.key === 'theme-latest-words') return -1;
    if (b.key === 'theme-latest-words') return 1;
    if (a.newest !== b.newest) return a.newest < b.newest ? 1 : -1;
    // Then in list order, or by name when the app asks (Japanese: APP.groupOrder).
    return APP.groupOrder === 'alphabetical' ? a.label.localeCompare(b.label) : a.order - b.order;
  });
  info.forEach(({ card }) => view.appendChild(card));
}

// RANDOM PAGE (2026-10-07) - the die pill. One choice at a time, then Start.
// The three "everything" drills and the per-level randoms all live here now,
// so Groups and the level pages are purely things you pick words from.
let randomChoice = null;
function refreshRandomView() {
  setupCatBar(document.getElementById('theme-all-vocab-swatch'), getCategoryBandCounts(getCoreVocabPool()));
  setupCatBar(document.getElementById('theme-weakest-vocab-swatch'), getCategoryBandCounts(getWeakestVocabItems(20)));
  setupCatBar(document.getElementById('theme-untested-vocab-swatch'), getCategoryBandCounts(getUntestedVocabItems()));
  // The app's own random drills (APP.randomDrills - Sounds alike for
  // Portuguese; levels, verb forms, particles... for Japanese). Each has its
  // words (items) for the score bar (swatch, default theme-<key>-swatch); a
  // drill with a setting (shown) has its card hidden when it's off, and
  // stops being the choice.
  Object.entries(APP.randomDrills || {}).forEach(([key, d]) => {
    if (d.shown) {
      const on = d.shown();
      const card = document.getElementById(d.card);
      if (card) card.style.display = on ? '' : 'none';
      if (!on) { if (randomChoice === key) randomChoice = null; return; }
    }
    setupCatBar(document.getElementById(d.swatch || 'theme-' + key + '-swatch'), getCategoryBandCounts(d.items()));
  });
    // How many are still untested, e.g. "(610 of 872)". Counted by score key,
    // so a word listed in two topics counts once.
  const untestedEl = document.getElementById('untested-count');
  // An app can word it itself (APP.untestedCount - Japanese splits it
  // into taught, tourist, untaught).
  if (untestedEl && APP.untestedCount) untestedEl.textContent = APP.untestedCount();
  else if (untestedEl) {
    const uniq = list => new Set(list.map(i => i.jp + '|' + i.en)).size;
    const fmt = n => n.toLocaleString(tx('dates.locale'));
    untestedEl.textContent = tx('groups.untestedCount', { n: fmt(uniq(getUntestedVocabItems())), of: fmt(uniq(getAllVocabPool())) });
  }
  // Weakest needs something already tested, Untested needs something not yet
  // tested - dim whichever has nothing in it rather than a Start that does nothing.
  const empty = { weakest: !getWeakestVocabItems(1).length, untested: !getUntestedVocabItems().length };
  Object.keys(empty).forEach(k => {
    const card = document.querySelector(`#match-random-view [data-random-key="${k}"]`);
    if (card) card.classList.toggle('dimmed', empty[k]);
    if (empty[k] && randomChoice === k) randomChoice = null;
  });
  updateRandomChoiceUI();
}
function selectRandomChoice(key) {
  const card = document.querySelector(`#match-random-view [data-random-key="${key}"]`);
  if (card && card.classList.contains('dimmed')) return;
  randomChoice = randomChoice === key ? null : key;
  updateRandomChoiceUI();
}
function updateRandomChoiceUI() {
  document.querySelectorAll('#match-random-view [data-random-key]').forEach(card => {
    card.classList.toggle('selected', card.dataset.randomKey === randomChoice);
  });
  const btn = document.getElementById('random-start-btn');
  if (btn) btn.disabled = !randomChoice;
  // Switches that don't apply to the chosen drill fade (still tappable):
  // a random drill lists them as notFor.
  const drills = APP.randomDrills || {};
  const ids = new Set(Object.values(drills).flatMap(d => d.notFor || []));
  const notFor = (drills[randomChoice] && drills[randomChoice].notFor) || [];
  ids.forEach(id => {
    const card = document.getElementById(id);
    if (card) card.classList.toggle('not-for-choice', notFor.includes(id));
  });
}
function startSelectedRandom() {
  applyRandomModes();
  if (randomChoice === 'all') startRandomMatchEverything();
  else if (randomChoice === 'weakest') startWeakestVocab();
  else if (randomChoice === 'untested') startUntestedVocab();
  else if (APP.randomDrills && APP.randomDrills[randomChoice]) APP.randomDrills[randomChoice].start();
}

// Re-applies confidence shading to every score-keyed tile in a container
// (vocab tile grid).
function refreshKanaScoreShading(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.querySelectorAll('.kana-ref-card[data-score-key]').forEach(card => {
    card.classList.remove(...SCORE_CLASSES);
    const scoreClass = kanaScoreClass(card.dataset.scoreKey);
    if (scoreClass) card.classList.add(scoreClass);
  });
}

// Chrome/Safari sometimes clip the very start of the first utterance while the
// speech engine "warms up". Priming it silently as soon as the page loads
// means it's already warm by the time the hint button is actually tapped.
updateSoundButton();
if (soundAllowed()) {
  const primer = new SpeechSynthesisUtterance(' ');
  primer.volume = 0;
  window.speechSynthesis.speak(primer);
  window.speechSynthesis.getVoices();
}
