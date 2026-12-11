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
// - A picture question (See it, pick the word; See it, say it; Opposites in
//   pictures - the big picture in #q-char): the picture on the left, at most
//   400 points (the size the 768-pixel pictures stay sharp at), everything
//   else on the right.
// - Hear it, pick the picture: the four pictures in one row, shrinking on a
//   short screen (the iPad mini) so Next stays in view.
const WIDE_CSS = `
html.wide-layout #screen-drill:has(#q-char .word-pic.big),
html.wide-layout #screen-drill:has(.pic-options) { max-width: 1000px; }
html.wide-layout #screen-drill .card:has(#q-char .word-pic.big) {
  display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 32px; align-items: start; }
html.wide-layout #screen-drill .card:has(#q-char .word-pic.big) > * { grid-column: 2; }
html.wide-layout #screen-drill .card:has(#q-char .word-pic.big) > #q-char {
  grid-column: 1; grid-row: 1 / span 30; align-self: center; margin: 0; }
html.wide-layout #q-char .word-pic.big img { width: min(400px, 38vw); height: min(400px, 38vw); }
html.wide-layout #screen-drill .options.pic-options { grid-template-columns: repeat(4, minmax(0, 1fr)); }
html.wide-layout #screen-drill .pic-opt .word-pic img { width: min(200px, 19vw); height: min(200px, 19vw); }
html.wide-layout #screen-drill .pic-opt .word-pic img {
  width: max(110px, min(200px, 19vw, calc(100dvh - 540px))); height: max(110px, min(200px, 19vw, calc(100dvh - 540px))); }
html.wide-layout #screen-drill .card > #next-btn { margin-top: 14px; width: 100%; }
`;

// Next inside the card for a picture question (Andrew, 11 Dec, on the iPad
// mini: with the picture beside the choices, the only scrolling left was
// down to Next). It moves into the card - the right-hand column when the
// picture is on the left - and back below the card for every other drill,
// and whenever the layout isn't wide. Checked each time a question's
// choices are drawn.
function placeNextButton() {
  const next = document.getElementById('next-btn');
  const screen = document.getElementById('screen-drill');
  const card = screen && screen.querySelector('.card');
  if (!next || !card) return;
  const inCard = document.documentElement.classList.contains('wide-layout') && !!card.querySelector('#q-char .word-pic.big, .pic-options');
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
