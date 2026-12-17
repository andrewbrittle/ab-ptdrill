// SCORE SYNC (16 Dec 2026, Andrew) - an optional core part, loaded after
// core/core.js and core/progress.js. Switched on by APP.sync = { clientId,
// fileName }; on a device it does nothing until that device is given a name
// (Settings > Files).
//
// One master copy of the scores on Andrew's Google Drive: one file the app
// makes itself (drive.file - it can't see anything else on the Drive),
// holding exactly what Backup saves (backupFileData()) plus a lock:
//   { v: 1, lock: { device, at } | null, savedBy, savedAt, data: <backup> }
// One device at a time holds the lock ("has control"):
//   Take control - sign in, read the file. Another device has it: the line
//     goes red and says which (Force take is there for a stuck lock). Free:
//     this device writes the lock and takes the shared scores, with anything
//     it drilled since it last synced merged in, then reloads. No file yet:
//     this device's scores become the master (Andrew: the Pixel's).
//     A device that has never synced takes the shared scores as they are and
//     drops its own (Andrew, 15 Dec: too fragmented to merge) - after
//     downloading an ordinary backup of them, just in case.
//   While in control - quiet saves to Drive at each drill's results and when
//     the app is put away, if the sign-in is still good (about an hour); if
//     not, nothing is asked and the next save or Give back catches up.
//   Give back - save and clear the lock.
// Drilling without control (a flight, forgetting) is allowed (Andrew, 16
// Dec): every word score records when it was last practised, so on the next
// Take control anything practised here since the last sync is merged in,
// newer winning; the sentence builder's part scores (no dates) add the
// answers given since. "If I mess it up and lose scores, that's on me."
// The line along the top: green this device has control, red another has,
// grey nobody has (as last seen), with a dot when this device has drilling
// not yet in the shared scores. Tapping it (a taller strip than the line you
// see) opens a small pop-up where you are: the status and the one button
// that matters - Take control, Give back, or Force take when another device
// has it (Andrew, 16 Dec: the line was too slim to find, and this matters
// more than most settings). The full panel (device name too) is at the top
// of the main Settings page.
// Tests replace the Drive with window.SYNC_FAKE_DRIVE = { read, write }.

const SYNC = APP.sync || null;
const SYNC_KEY = APP.storagePrefix + 'Sync';
const SYNC_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const SYNC_DRILL_SCREENS = ['drill', 'build', 'read-sentence', 'read-it', 'sentence-builder', 'numbers'];
let syncState = { device: '', state: 'unknown', other: '', otherAt: 0, lastSyncAt: 0, base: null, synced: false };
try { Object.assign(syncState, JSON.parse(localStorage.getItem(SYNC_KEY)) || {}); } catch (e) { /* defaults */ }
let syncToken = null, syncTokenUntil = 0, syncTokenClient = null, syncFileId = null, syncBusy = false, syncNagged = false;

function syncSave() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(syncState)); } catch (e) { /* storage blocked */ } }
const syncOn = () => !!(SYNC && syncState.device);

// ---- what this device has that the shared scores don't yet --------------
function syncPartsNow() { return typeof sbParts !== 'undefined' ? { p: sbParts, r: sbPartsR } : null; }
function syncPartCounts(store) { const o = {}; Object.keys(store || {}).forEach(k => { o[k] = (store[k] && store[k].n) || 0; }); return o; }
function syncBaseNow() { const p = syncPartsNow(); return p ? { p: syncPartCounts(p.p), r: syncPartCounts(p.r) } : null; }
function syncPending() {
  if (!syncOn() || syncState.state === 'mine' || !syncState.synced) return false;
  const since = syncState.lastSyncAt || 0;
  const newer = store => Object.keys(store).some(k => { const e = store[k]; return e && typeof e === 'object' && (e.lastSeen || 0) > since; });
  if (newer(kanaScores) || (typeof linkedScores !== 'undefined' && newer(linkedScores))) return true;
  const p = syncPartsNow(), b = syncState.base || {};
  if (p) for (const [cur, base] of [[p.p, b.p || {}], [p.r, b.r || {}]]) if (Object.keys(cur).some(k => ((cur[k] && cur[k].n) || 0) > (base[k] || 0))) return true;
  return false;
}

// The shared scores with this device's unsynced drilling merged in. remote
// and local are backup objects (backupFileData()'s shape).
function syncMerge(remote, local, since, base) {
  const out = JSON.parse(JSON.stringify(remote || {}));
  const L = local || {};
  Object.keys(L).forEach(k => {
    if (k.startsWith('__')) return;
    const e = L[k];
    if (e && typeof e === 'object' && (e.lastSeen || 0) > since) out[k] = newerScore(out[k], e);
  });
  if (L.__linked) {
    out.__linked = out.__linked || {};
    Object.keys(L.__linked).forEach(k => { const e = L.__linked[k]; if (e && typeof e === 'object' && (e.lastSeen || 0) > since) out.__linked[k] = newerScore(out.__linked[k], e); });
  }
  [['__parts', 'p'], ['__partsR', 'r']].forEach(([key, b]) => {
    const lp = L[key]; if (!lp) return;
    const bp = (base && base[b]) || {};
    out[key] = out[key] || {};
    Object.keys(lp).forEach(id => {
      const added = ((lp[id] && lp[id].n) || 0) - (bp[id] || 0);
      if (added <= 0) return;
      const r = out[key][id] || { r: [], n: 0 };
      r.n = (r.n || 0) + added;
      r.r = (r.r || []).concat((lp[id].r || []).slice(-added)).slice(-20);
      out[key][id] = r;
    });
  });
  if (L.__progress) {
    const sinceDay = since ? new Date(since).toISOString().slice(0, 10) : '';
    out.__progress = out.__progress || {};
    Object.keys(L.__progress).forEach(d => { if (!(d in out.__progress) || d >= sinceDay) out.__progress[d] = L.__progress[d]; });
  }
  if (L.__extra) {
    out.__extra = out.__extra || {};
    const last = e => (e && e.log && e.log.length ? e.log[e.log.length - 1].t || 0 : 0);
    (APP.backupExtra || []).forEach(x => {
      const lv = L.__extra[x.key], rv = out.__extra[x.key];
      if (!lv) return;
      if (x.merge === 'keep' || !rv) { out.__extra[x.key] = lv; return; }
      const m = Object.assign({}, rv);
      Object.keys(lv).forEach(k => { m[k] = x.merge === 'log' ? (!rv[k] || last(lv[k]) > last(rv[k]) ? lv[k] : rv[k]) : newerScore(rv[k], lv[k]); });
      out.__extra[x.key] = m;
    });
  }
  return out;
}

// ---- Google sign-in and the Drive file -----------------------------------
function syncLoadGis() {
  if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = () => ok(); s.onerror = () => fail(new Error(tx('sync.noGoogle')));
    document.head.appendChild(s);
  });
}
// A good token, or null. Only asks Google (a popup) when interactive - from
// a tap - never for the quiet saves.
async function syncGetToken(interactive) {
  if (window.SYNC_FAKE_DRIVE) return 'fake';
  if (syncToken && Date.now() < syncTokenUntil) return syncToken;
  if (!interactive) return null;
  // Google's popup must open straight from the tap: the script is fetched
  // ahead (below), so normally there's no wait before requestAccessToken.
  if (!(window.google && google.accounts && google.accounts.oauth2)) await syncLoadGis();
  return new Promise((ok, fail) => {
    syncTokenClient = google.accounts.oauth2.initTokenClient({
      client_id: SYNC.clientId, scope: SYNC_SCOPE,
      callback: r => { if (r.error) { fail(new Error(tx('sync.signInFailed'))); return; }
        syncToken = r.access_token; syncTokenUntil = Date.now() + (r.expires_in - 120) * 1000; ok(syncToken); },
      error_callback: () => fail(new Error(tx('sync.signInFailed'))),
    });
    syncTokenClient.requestAccessToken();
  });
}
async function syncApi(url, opts) {
  opts = opts || {};
  opts.headers = Object.assign({ Authorization: 'Bearer ' + syncToken }, opts.headers || {});
  const r = await fetch(url, opts);
  if (r.status === 401) { syncToken = null; throw new Error(tx('sync.signInExpired')); }
  if (!r.ok) throw new Error(tx('sync.driveProblem', { code: r.status }));
  return r;
}
async function syncRead() {
  if (window.SYNC_FAKE_DRIVE) return window.SYNC_FAKE_DRIVE.read();
  const q = encodeURIComponent("name='" + SYNC.fileName + "' and trashed=false");
  const j = await (await syncApi('https://www.googleapis.com/drive/v3/files?q=' + q + '&orderBy=createdTime&fields=files(id)')).json();
  syncFileId = j.files.length ? j.files[0].id : null;
  if (!syncFileId) return null;
  return (await syncApi('https://www.googleapis.com/drive/v3/files/' + syncFileId + '?alt=media', { cache: 'no-store' })).json();
}
async function syncWrite(obj) {
  if (window.SYNC_FAKE_DRIVE) return window.SYNC_FAKE_DRIVE.write(obj);
  const body = new FormData();
  body.append('metadata', new Blob([JSON.stringify(syncFileId ? {} : { name: SYNC.fileName, mimeType: 'application/json' })], { type: 'application/json' }));
  body.append('file', new Blob([JSON.stringify(obj)], { type: 'application/json' }));
  const url = syncFileId ? 'https://www.googleapis.com/upload/drive/v3/files/' + syncFileId + '?uploadType=multipart'
                         : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
  const j = await (await syncApi(url, { method: syncFileId ? 'PATCH' : 'POST', body })).json();
  syncFileId = j.id;
}
const syncLocal = () => JSON.parse(backupFileData());
const syncFile = (lock, data) => ({ v: 1, lock, savedBy: syncState.device, savedAt: Date.now(), data });

function syncSeeLock(file) {
  const l = file && file.lock;
  if (!l) syncState.state = 'free';
  else if (l.device === syncState.device) syncState.state = 'mine';
  else { syncState.state = 'other'; syncState.other = l.device; syncState.otherAt = l.at || 0; }
}
function syncSynced() { syncState.lastSyncAt = Date.now(); syncState.base = syncBaseNow(); syncState.synced = true; }

// ---- the three actions ----------------------------------------------------
async function syncRun(fn) {
  if (syncBusy) return;
  syncBusy = true; syncMsg(tx('sync.working'), false);
  try { await fn(); } catch (e) { syncMsg(e.message || String(e), true); }
  syncBusy = false; syncSave(); syncRender();
}

function syncTake(force) {
  return syncRun(async () => {
    if (!syncOn()) { syncMsg(tx('sync.nameFirst'), true); return; }
    await syncGetToken(true);
    const file = await syncRead();
    const l = file && file.lock;
    if (l && l.device !== syncState.device && !force) {
      syncSeeLock(file); syncMsg(tx('sync.otherHas', { device: l.device }), true); return;
    }
    if (l && l.device !== syncState.device && force && !confirm(tx('sync.confirmForce', { device: l.device }))) { syncMsg('', false); return; }
    const lock = { device: syncState.device, at: Date.now() };
    if (!file) {
      // The very first: this device's scores become the shared ones.
      await syncWrite(syncFile(lock, syncLocal()));
      syncState.state = 'mine'; syncSynced(); syncSave(); syncMsg(tx('sync.firstUpload'), false); return;
    }
    let data;
    if (!syncState.synced) {
      if (!confirm(tx('sync.confirmFirstTake', { device: file.savedBy || '?' }))) { syncMsg('', false); return; }
      // Kept just in case, in this browser (jpL4SyncBefore). No download: on
      // the iPad's Home Screen app the file opened over the app and the take
      // failed half-way ("Load failed" - Andrew, 16 Dec).
      try { localStorage.setItem(APP.storagePrefix + 'SyncBefore', backupFileData()); } catch (e) { /* too big or blocked */ }
      data = file.data;
    } else data = syncMerge(file.data, syncLocal(), syncState.lastSyncAt || 0, syncState.base);
    await syncWrite(syncFile(lock, data));
    const check = await syncRead();
    syncSeeLock(check);
    if (syncState.state !== 'mine') { syncMsg(tx('sync.otherHas', { device: syncState.other }), true); return; }
    applyRestore(data, true);
    syncSynced(); syncSave();
    syncMsg(tx('sync.taken'), false);
    setTimeout(() => location.reload(), 600);   // every screen picks the shared scores up cleanly
  });
}

function syncGiveBack() {
  return syncRun(async () => {
    await syncGetToken(true);
    const file = await syncRead();
    syncSeeLock(file);
    if (syncState.state !== 'mine') { syncMsg(syncState.state === 'other' ? tx('sync.lostControl', { device: syncState.other }) : tx('sync.notYours'), true); return; }
    await syncWrite(syncFile(null, syncLocal()));
    syncState.state = 'free'; syncSynced(); syncMsg(tx('sync.givenBack'), false);
    setTimeout(syncPopClose, 1500);   // the pop-up has done its job: let it clear (Andrew, 16 Dec)
  });
}

function syncCheck() {
  return syncRun(async () => { await syncGetToken(true); syncSeeLock(await syncRead()); syncMsg('', false); });
}

// Quiet save while in control: never asks Google, never interrupts.
let syncSaveTimer = null;
function syncQuietSave() {
  if (!syncOn() || syncState.state !== 'mine') return;
  clearTimeout(syncSaveTimer);
  syncSaveTimer = setTimeout(async () => {
    if (syncBusy || !(await syncGetToken(false))) return;
    syncBusy = true;
    try {
      const file = await syncRead();
      syncSeeLock(file);
      if (syncState.state === 'mine') { await syncWrite(syncFile(file.lock, syncLocal())); syncSynced(); }
    } catch (e) { /* next save or Give back catches up */ }
    syncBusy = false; syncSave(); syncRender();
  }, 800);
}

// ---- on screen ------------------------------------------------------------
function syncMsg(text, isError) {
  ['sync-msg', 'sync-pop-msg'].forEach(id => {
    const m = document.getElementById(id);
    if (!m) return;
    m.textContent = text || '';
    m.classList.toggle('error', !!isError);
    m.classList.toggle('show', !!text);
  });
}
function syncStatusText() {
  const s = syncState;
  if (!syncOn()) return tx('sync.off');
  const when = s.otherAt ? new Date(s.otherAt).toLocaleString(tx('dates.locale'), { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  let t = s.state === 'mine' ? tx('sync.stateMine') : s.state === 'other' ? tx('sync.stateOther', { device: s.other, when }) : s.state === 'free' ? tx('sync.stateFree') : tx('sync.stateUnknown');
  if (syncPending()) t += ' ' + tx('sync.pending');
  return t;
}
function syncRender() {
  let line = document.getElementById('sync-line');
  if (!line) {
    line = document.createElement('div');
    line.id = 'sync-line';
    // Below the iPad's status bar (Home Screen app), not hidden under it (16 Dec).
    // The line you see is 4px; the strip you can tap is 16px (transparent
    // below the line), so it can be hit with a thumb (16 Dec).
    line.style.cssText = 'position:fixed;top:env(safe-area-inset-top, 0px);left:0;right:0;height:16px;z-index:9999;cursor:pointer;display:none;';
    line.innerHTML = '<span style="position:absolute;left:0;right:0;top:0;height:4px;"></span><span style="position:absolute;right:6px;top:0;width:8px;height:8px;border-radius:50%;background:var(--accent);display:none;"></span>';
    line.onclick = () => syncPopOpen();
    document.body.appendChild(line);
  }
  line.style.display = syncOn() ? 'block' : 'none';
  line.firstChild.style.background = syncState.state === 'mine' ? 'var(--green)' : syncState.state === 'other' ? 'var(--red)' : 'var(--text-dim)';
  line.children[1].style.display = syncPending() ? 'block' : 'none';
  ['sync-status', 'sync-pop-status'].forEach(id => { const st = document.getElementById(id); if (st) st.textContent = syncStatusText(); });
  const show = (id, on) => { const el = document.getElementById(id); if (el) el.style.display = on ? '' : 'none'; };
  ['sync-', 'sync-pop-'].forEach(p => {
    show(p + 'take', syncOn() && syncState.state !== 'mine');
    show(p + 'give', syncOn() && syncState.state === 'mine');
    show(p + 'force', syncOn() && syncState.state === 'other');
  });
}

// The pop-up from the line (16 Dec 2026): status and buttons where you are.
// Opening it checks the lock quietly if the Google sign-in is still good
// (never asks for a sign-in just to look); otherwise it shows the last seen.
function syncPopClose() { const p = document.getElementById('sync-pop'); if (p) p.remove(); }
function syncPopOpen(noPeek) {
  syncPopClose();
  const nag = document.getElementById('sync-nag'); if (nag) nag.remove();
  const pop = document.createElement('div');
  pop.id = 'sync-pop';
  pop.style.cssText = 'position:fixed;inset:0;z-index:10000;';
  pop.innerHTML = `<div id="sync-pop-box" style="position:absolute;top:calc(env(safe-area-inset-top, 0px) + 12px);left:50%;transform:translateX(-50%);width:min(380px, calc(100vw - 24px));box-sizing:border-box;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px 14px;box-shadow:0 4px 16px rgba(0,0,0,.35);font-size:14px;">
      <div style="display:flex;align-items:flex-start;gap:8px;">
        <div style="flex:1;">
          <div style="font-weight:700;">${escapeHtmlText(tx('sync.title'))}</div>
          <div id="sync-pop-status" style="margin-top:4px;color:var(--text-muted);"></div>
        </div>
        <button type="button" id="sync-pop-close" class="btn-secondary" style="margin:0;padding:2px 10px;width:auto;" aria-label="${escapeHtmlText(tx('sync.close'))}">×</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
        <button class="start-btn" id="sync-pop-take" type="button" style="margin:0;width:auto;flex:1;">${escapeHtmlText(tx('sync.take'))}</button>
        <button class="start-btn" id="sync-pop-give" type="button" style="margin:0;width:auto;flex:1;">${escapeHtmlText(tx('sync.give'))}</button>
        <button class="btn-secondary" id="sync-pop-force" type="button" style="margin:0;width:auto;">${escapeHtmlText(tx('sync.force'))}</button>
      </div>
      <div class="backup-status-msg" id="sync-pop-msg"></div>
      <div style="margin-top:8px;text-align:right;"><a href="#" id="sync-pop-more" style="font-size:12px;color:var(--text-muted);">${escapeHtmlText(tx('sync.more'))}</a></div>
    </div>`;
  document.body.appendChild(pop);
  pop.onclick = e => { if (e.target === pop) syncPopClose(); };
  document.getElementById('sync-pop-close').onclick = syncPopClose;
  document.getElementById('sync-pop-take').onclick = () => syncTake(false);
  document.getElementById('sync-pop-give').onclick = () => syncGiveBack();
  document.getElementById('sync-pop-force').onclick = () => syncTake(true);
  document.getElementById('sync-pop-more').onclick = e => { e.preventDefault(); syncPopClose(); showScreen('settings'); };
  if (!syncOn()) syncMsg(tx('sync.nameFirst'), false);
  syncRender();
  if (!noPeek) syncPeek();
}
async function syncPeek() {
  if (syncBusy || !syncOn() || !navigator.onLine) return;
  try {
    if (!(await syncGetToken(false))) return;
    syncSeeLock(await syncRead()); syncSave(); syncRender();
  } catch (e) { /* stays as last seen */ }
}
function syncBuildPanel() {
  // At the top of the main Settings page (16 Dec 2026; was the top of Backups
  // and files): before the first card, after the title and its links.
  const scr = document.getElementById('screen-settings');
  const before = scr && scr.querySelector('.group-card');
  if (!scr || !before || document.getElementById('sync-card')) return;
  const card = document.createElement('div');
  card.className = 'group-card'; card.id = 'sync-card';
  card.style.cssText = 'cursor:default;display:block;grid-column:1/-1;';
  card.innerHTML = `<div class="group-info">
      <div class="group-name">${escapeHtmlText(tx('sync.title'))}</div>
      <div class="group-count">${escapeHtmlText(tx('sync.about'))}</div>
      <div class="group-count" id="sync-status" style="margin-top:6px;font-weight:600;"></div>
    </div>
    <label class="group-count" for="sync-device" style="display:block;margin-top:6px;">${escapeHtmlText(tx('sync.deviceName'))}</label>
    <input id="sync-device" type="text" autocomplete="off" placeholder="${escapeHtmlText(tx('sync.devicePlaceholder'))}" style="width:100%;box-sizing:border-box;font-size:16px;padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--surface2);color:var(--text);">
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
      <button class="start-btn" id="sync-take" type="button">${escapeHtmlText(tx('sync.take'))}</button>
      <button class="start-btn" id="sync-give" type="button">${escapeHtmlText(tx('sync.give'))}</button>
      <button class="btn-secondary" id="sync-force" type="button">${escapeHtmlText(tx('sync.force'))}</button>
    </div>
    <div class="backup-status-msg" id="sync-msg"></div>`;
  before.parentNode.insertBefore(card, before);
  const inp = document.getElementById('sync-device');
  inp.value = syncState.device;
  inp.onchange = () => {
    const v = inp.value.trim();
    if (v === syncState.device) return;
    if (syncState.state === 'mine' && !confirm(tx('sync.confirmRename'))) { inp.value = syncState.device; return; }
    syncState.device = v; if (syncState.state === 'mine') syncState.state = 'unknown'; syncSave(); syncRender();
  };
  document.getElementById('sync-take').onclick = () => syncTake(false);
  document.getElementById('sync-give').onclick = () => syncGiveBack();
  document.getElementById('sync-force').onclick = () => syncTake(true);
}
// Starting a drill without control: a quiet offer, once a visit, when the
// device is online - never in the way when it isn't.
function syncNag() {
  if (syncNagged || !syncOn() || syncState.state === 'mine' || !navigator.onLine) return;
  syncNagged = true;
  let bar = document.getElementById('sync-nag');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'sync-nag';
    bar.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top, 0px) + 6px);left:8px;right:8px;z-index:9998;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:8px 10px;font-size:13px;display:flex;gap:8px;align-items:center;box-shadow:0 2px 8px rgba(0,0,0,.3);';
    bar.innerHTML = `<span style="flex:1;">${escapeHtmlText(tx('sync.nag'))}</span>
      <button type="button" class="start-btn" style="margin:0;padding:6px 10px;width:auto;" data-n="take">${escapeHtmlText(tx('sync.take'))}</button>
      <button type="button" class="btn-secondary" style="margin:0;padding:6px 10px;width:auto;" data-n="no">${escapeHtmlText(tx('sync.notNow'))}</button>`;
    bar.onclick = e => { const n = e.target.dataset && e.target.dataset.n; if (!n) return; bar.remove(); if (n === 'take') { syncPopOpen(true); syncTake(false); } };
    document.body.appendChild(bar);
  }
}

if (SYNC) {
  syncBuildPanel(); syncRender();
  if (syncOn() && navigator.onLine && !window.SYNC_FAKE_DRIVE) syncLoadGis().catch(() => { /* offline: fetched when needed */ });
  const showWas = showScreen;
  showScreen = function (id) {
    showWas(id);
    if (id === 'results') syncQuietSave();
    if (SYNC_DRILL_SCREENS.includes(id)) syncNag();
    if (id === 'settings') syncRender();
    syncPopClose();
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') syncQuietSave(); else syncRender(); });
}
