// The core: the daily greeting. Once a day, on opening the app: a greeting for
// the time of day, today's date and the time, in the language being learnt,
// each line tappable to hear it, and a sentence if the app makes them. Tap
// the app's name at the top to see it again. Portuguese's until 1 Jan 2027.
//
// The app says, in APP.greeting:
//   hello(h24)   { word, en }: Bom dia! / Good morning
//   date(now)    { word, sub }: today's date as said, and as written
// The time comes from LANG.timeToWords and core/numbers.js.
const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const GREETING_SEEN_KEY = APP.storagePrefix + 'GreetingSeen';
let greetingTimer = null;

function buildGreetingParts(now) {
  const h = now.getHours(), m = now.getMinutes();
  const date = Object.assign({ en: `Today is ${EN_WEEKDAYS[now.getDay()]} ${now.getDate()} ${EN_MONTHS[now.getMonth()]}` }, APP.greeting.date(now));
  const time = { word: LANG.timeToWords(h, m, 'none', 'everyday') + '.', sub: formatTimeShown(h, m, 'none', 'timetable'), en: "It's " + formatTimeShown(h, m, 'none', 'everyday') };
  return [APP.greeting.hello(h), date, time];
}
function renderGreeting() {
  const el = document.getElementById('greeting-lines');
  if (!el) return;
  const [hello, date, time] = buildGreetingParts(new Date());
  const line = (p, cls) => `<div class="greet-line ${cls}" data-say="${escapeHtmlText(p.word)}"><div class="greet-pt">${escapeHtmlText(p.word)}</div>` +
    (p.sub ? `<div class="greet-sub">${escapeHtmlText(p.sub)}</div>` : '') +
    `<div class="greet-en">${escapeHtmlText(p.en)}</div></div>`;
  el.innerHTML = line(hello, 'greet-hello') + line(date, 'greet-date') + line(time, 'greet-time');
  el.querySelectorAll('.greet-line').forEach(l => { l.onclick = () => speakTarget(l.dataset.say); });
}
function showGreeting() {
  const overlay = document.getElementById('greeting-overlay');
  if (!overlay) return;
  renderGreeting();
  if (typeof renderSentence === 'function') renderSentence();   // the app's own sentences
  clearInterval(greetingTimer);
  greetingTimer = setInterval(renderGreeting, 20000); // keeps the time current while open
  overlay.classList.add('show');
}
function dismissGreeting() {
  const overlay = document.getElementById('greeting-overlay');
  if (overlay) overlay.classList.remove('show');
  clearInterval(greetingTimer);
}
function maybeShowDailyGreeting() {
  const n = new Date(); // local date, not UTC - after midnight here is a new day
  const today = n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate();
  let last = null;
  try { last = localStorage.getItem(GREETING_SEEN_KEY); } catch (e) { /* storage unavailable */ }
  if (last === today) return;
  try { localStorage.setItem(GREETING_SEEN_KEY, today); } catch (e) { /* fine */ }
  showGreeting();
}
