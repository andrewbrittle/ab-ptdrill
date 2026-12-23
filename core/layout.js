// THE WIDE LAYOUT (11 Dec 2026) - stage 1: the switch. Tablets and laptops
// get the question on the left and the answer on the right; phones keep the
// one-column drill (the wide layout wireframe; HANDOVER).
//
// Which layout is per device, so it lives in its own key, not in
// appSettings (which backups carry from one device to another):
// Automatic / Phone / Wide, in Settings.
// Automatic: a laptop or desktop (a fine pointer that can hover) is wide; a
// phone is narrow; a tablet (touch, the screen's short side 600 or more) is
// narrow until a key press arrives from a real keyboard - Andrew's iPad
// keyboard has no trackpad, so nothing else gives it away - and wide from
// then on (remembered). A phone on its side stays narrow: only the sentence
// builder suits it, and it scrolls.
// The result is a class on <html>, wide-layout; WIDE_CSS below styles it.
const LAYOUT_KEY = APP.storagePrefix + 'Layout';
const LAYOUT_KB_KEY = APP.storagePrefix + 'HardwareKeyboard';

function layoutPref() {
  try { return localStorage.getItem(LAYOUT_KEY) || 'auto'; } catch (e) { return 'auto'; }
}
function layoutDevice() {
  if (window.matchMedia && matchMedia('(pointer: fine) and (hover: hover)').matches) return 'laptop';
  return Math.min(screen.width, screen.height) >= 600 ? 'tablet' : 'phone';
}
function hardwareKeyboardSeen() {
  try { return localStorage.getItem(LAYOUT_KB_KEY) === '1'; } catch (e) { return false; }
}
function layoutIsWide() {
  const p = layoutPref();
  if (p === 'wide') return true;
  if (p === 'phone') return false;
  const d = layoutDevice();
  return d === 'laptop' || (d === 'tablet' && hardwareKeyboardSeen());
}
function applyLayout() {
  document.documentElement.classList.toggle('wide-layout', layoutIsWide());
  renderLayoutSetting();
  if (typeof placeNextButton === 'function') placeNextButton();
}
function setLayoutPref(p) {
  try { localStorage.setItem(LAYOUT_KEY, p); } catch (e) { /* storage blocked */ }
  applyLayout();
}

// The Settings card: three pills and a line saying what Automatic does here.
function renderLayoutSetting() {
  const p = layoutPref();
  ['auto', 'phone', 'wide'].forEach(k => {
    const b = document.getElementById('layout-pill-' + k);
    if (b) b.classList.toggle('active', p === k);
  });
  const note = document.getElementById('layout-note');
  if (!note) return;
  const d = layoutDevice();
  const key = p !== 'auto' ? (p === 'wide' ? 'layout.noteWide' : 'layout.notePhone')
    : d === 'laptop' ? 'layout.autoLaptop' : d === 'phone' ? 'layout.autoPhone'
    : hardwareKeyboardSeen() ? 'layout.autoTabletKb' : 'layout.autoTablet';
  note.textContent = tx(key);
}

// A key press from a real keyboard. An on-screen keyboard can only type into
// a focused box, and when it's up it takes the bottom of the screen
// (visualViewport shrinks); so a key with nothing to type into, or with no
// on-screen keyboard showing, or with Cmd / Ctrl / Alt held, came from a
// real one.
document.addEventListener('keydown', e => {
  if (hardwareKeyboardSeen() || layoutDevice() !== 'tablet') return;
  const t = document.activeElement;
  const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
  const vv = window.visualViewport;
  const softKeyboard = !!vv && vv.height < window.innerHeight * 0.8;
  if (!typing || !softKeyboard || e.metaKey || e.ctrlKey || e.altKey) {
    try { localStorage.setItem(LAYOUT_KB_KEY, '1'); } catch (err) { /* storage blocked */ }
    applyLayout();
  }
});

// STAGE 2 (11 Dec 2026): the picture drills. Kept here, not in each app's
// page, so Japanese and Portuguese share them. Every rule hangs off
// html.wide-layout, so the phone layout is exactly as before.
// - Every drill card (stage 3, 12 Dec - Andrew: after the picture drills
//   the others felt strangely long on the laptop): the question (#q-char) on
//   the left, everything else - prompt, choices, the typing box, a
//   flashcard's back and its ratings, feedback, Next - on the right. A
//   picture question's left column fits its picture, at most 400 points
//   (the size the 768-pixel pictures stay sharp at); text questions split
//   the card in half.
// - Hear it, pick the picture: the four pictures in one row, shrinking on a
//   short screen (the iPad mini) so Next stays in view.
// - The menu pages (stage 4, 12 Dec): wider, with more tiles per row - the
//   groups and Grammar four across, the quick drills four across, the study
//   guides two, a level's word lists and the Pictures page three.
const WIDE_CSS = `
html.wide-layout #screen-drill { max-width: 1000px; }
html.wide-layout #screen-drill .card:not(:has(.pic-options)) {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 32px; align-items: start; }
html.wide-layout #screen-drill .card:has(#q-char .word-pic.big) { grid-template-columns: auto minmax(0, 1fr); }
html.wide-layout #screen-drill .card:not(:has(.pic-options)) > * { grid-column: 2; }
html.wide-layout #screen-drill .card:not(:has(.pic-options)) > #q-char {
  grid-column: 1; grid-row: 1 / span 30; align-self: center; margin: 0; }
html.wide-layout #q-char .word-pic.big img { width: min(400px, 38vw); height: min(400px, 38vw); }
/* Four pictures across only where they fit (23 Dec 2026: a laptop window
   narrowed to phone width squeezed 110px pictures into 72px columns). */
@media (min-width: 600px) { html.wide-layout #screen-drill .options.pic-options { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
html.wide-layout #screen-drill .pic-opt .word-pic img {
  width: max(110px, min(200px, 19vw, calc(100dvh - 540px))); height: max(110px, min(200px, 19vw, calc(100dvh - 540px))); }
html.wide-layout #screen-drill .card > #next-btn { margin-top: 14px; width: 100%; }
html.wide-layout :is(#screen-words-home, #screen-words-section, #screen-pictures, #screen-grammar-home,
  #screen-grammar-practice, #screen-course, #screen-lists, #screen-word-list, #screen-match-settings) { max-width: 960px; }
html.wide-layout .nv-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
html.wide-layout .nv-pills { grid-template-columns: repeat(4, minmax(0, 1fr)); }
html.wide-layout .nv-guides { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
html.wide-layout :is(#match-category-list, #match-pictures-view, #match-theme-view):not([style*="none"]) {
  display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; align-items: stretch; }
html.wide-layout :is(#match-category-list, #match-pictures-view, #match-theme-view) > * { margin: 0; min-width: 0; }
html.wide-layout :is(#match-category-list, #match-pictures-view, #match-theme-view) > :not(.cat-tile) { grid-column: 1 / -1; }
/* The rest of the pages (13 Dec 2026, the last of the wide layout): wider,
   and their lists of cards side by side - two across, three for tiles -
   in .wide-cards (wrapped by wideCardRuns below). Reading pages stay a
   readable width. */
html.wide-layout .screen:not(#screen-drill):not(:is(#screen-grammar, #screen-study-guide, #screen-grammar-note, #screen-reading, #screen-read-it, #screen-progress, #screen-sentence-builder, #screen-sb)) { max-width: 960px; }
html.wide-layout :is(#screen-grammar, #screen-study-guide, #screen-grammar-note, #screen-reading, #screen-read-it, #screen-progress) { max-width: 820px; }
/* The sentence builder alone uses the window's width (23 Dec 2026, from the
   appearance review: at 1440 wide the page stopped at 960 but the seven
   columns need about 1024, so half the Verb column was cut off). */
html.wide-layout :is(#screen-sentence-builder, #screen-sb) { max-width: none; }
.wide-cards { display: contents; }
html.wide-layout .wide-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: stretch; margin: 10px 0; }
html.wide-layout .wide-cards.tiles3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
html.wide-layout .wide-cards > * { margin: 0 !important; min-width: 0; }
html.wide-layout .screen:not(#screen-drill) .kanji-tile-grid > .kana-ref-card { flex-basis: 15%; }  /* word, verb and kanji tiles six across */
`;

// Next inside the card in the wide layout (Andrew, 11 Dec, on the iPad
// mini: with the question beside the choices, the only scrolling left was
// down to Next). It moves into the card - the right-hand column, or the
// bottom of Hear it, pick the picture - and back below the card whenever
// the layout isn't wide. Checked each time a question's choices are drawn.
// Runs of two or more cards in a row (Settings' cards, a word list's
// switches, Composition's list, the kanji groups...) go into a .wide-cards
// box, which is a grid when wide and invisible (display: contents) when not.
// Pages drawn later are caught by watching for new cards.
const WIDE_CARD = '.group-card, .grammar-page-card, .vocab-ref-card';
function wideCardRuns(root) {
  (root || document).querySelectorAll('.screen:not(#screen-drill), .screen:not(#screen-drill) div').forEach(box => {
    if (box.classList.contains('wide-cards') || box.matches(WIDE_CARD) || box.closest('#screen-drill')) return;
    let run = [];
    const flush = () => {
      if (run.length >= 2) {
        const w = document.createElement('div');
        w.className = 'wide-cards' + (run.every(c => c.classList.contains('cat-tile')) ? ' tiles3' : '');
        run[0].before(w); run.forEach(c => w.appendChild(c));
      }
      run = [];
    };
    [...box.children].forEach(c => { if (c.matches(WIDE_CARD) && !c.closest('#match-category-list, #match-pictures-view, #match-theme-view, .nv-grid, .nv-view, #vocab-tile-grid')) run.push(c); else flush(); });
    flush();
  });
}
(function () {
  let pending = false;
  const go = () => { pending = false; wideCardRuns(); };
  go();
  if (window.MutationObserver) new MutationObserver(() => { if (!pending) { pending = true; requestAnimationFrame(go); } })
    .observe(document.body, { childList: true, subtree: true });
})();

function placeNextButton() {
  const next = document.getElementById('next-btn');
  const screen = document.getElementById('screen-drill');
  const card = screen && screen.querySelector('.card');
  if (!next || !card) return;
  const inCard = document.documentElement.classList.contains('wide-layout');
  if (inCard && next.parentNode !== card) card.appendChild(next);
  else if (!inCard && next.parentNode === card) screen.appendChild(next);
}
(function () {
  const opts = document.getElementById('q-options');
  if (opts && window.MutationObserver) new MutationObserver(placeNextButton).observe(opts, { childList: true });
})();
(function () {
  const st = document.createElement('style');
  st.id = 'wide-layout-css';
  st.textContent = WIDE_CSS;
  document.head.appendChild(st);
})();

applyLayout();

// WORD LISTS (13 Dec 2026, Andrew): two switches, per device like the layout.
// Pictures puts a word's picture above it on the word lists; English off
// leaves the word (and its picture) alone - a step towards Level 5, which
// drops the romaji. Tap and hold a tile still shows everything.
const TILE_PICS_KEY = APP.storagePrefix + 'TilePictures';
const TILE_EN_KEY = APP.storagePrefix + 'TileEnglish';
function tileSetting(key, dflt) { try { const v = localStorage.getItem(key); return v === null ? dflt : v === '1'; } catch (e) { return dflt; } }
function tilePicturesOn() { return tileSetting(TILE_PICS_KEY, false); }
function tileEnglishOn() { return tileSetting(TILE_EN_KEY, true); }
function toggleTileSetting(which) {
  const key = which === 'pics' ? TILE_PICS_KEY : TILE_EN_KEY;
  const now = which === 'pics' ? tilePicturesOn() : tileEnglishOn();
  try { localStorage.setItem(key, now ? '0' : '1'); } catch (e) { /* storage blocked */ }
  applyTileSettings();
}
function applyTileSettings() {
  document.documentElement.classList.toggle('tiles-no-en', !tileEnglishOn());
  const p = document.getElementById('tiles-pill-pics'), e = document.getElementById('tiles-pill-en');
  if (p) p.classList.toggle('active', tilePicturesOn());
  if (e) e.classList.toggle('active', tileEnglishOn());
}
(function () {
  const st = document.createElement('style');
  st.textContent = '.tiles-no-en #vocab-tile-grid .kana-ref-rom { display: none; }'
    + ' #vocab-tile-grid .word-pic.tile-pic { display: block; margin: 2px auto 4px; }'
    + ' #vocab-tile-grid .word-pic.tile-pic img { width: 64px; height: 64px; object-fit: contain; border-radius: 8px; background: #fff; display: block; }';
  document.head.appendChild(st);
  applyTileSettings();
})();
