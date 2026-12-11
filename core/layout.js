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
// The result is a class on <html>, wide-layout. Stage 1 only sets it; the
// later stages give it styles.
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

applyLayout();
