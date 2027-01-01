// Português Drill - Portuguese: how its verbs are made - the regular endings,
// the two tenses made with a helper verb, and the note on falámos. The drill
// and the Verbs screen are the core's (core/verbs.js, 1 Jan 2027); the verbs
// themselves are in grammar.js.

// Regular endings, person order eu / tu / ele / nós / eles.
const VERB_ENDINGS = {
  ar: { pres: ['o', 'as', 'a', 'amos', 'am'], pret: ['ei', 'aste', 'ou', 'ámos', 'aram'], imp: ['ava', 'avas', 'ava', 'ávamos', 'avam'] },
  er: { pres: ['o', 'es', 'e', 'emos', 'em'], pret: ['i', 'este', 'eu', 'emos', 'eram'], imp: ['ia', 'ias', 'ia', 'íamos', 'iam'] },
  ir: { pres: ['o', 'es', 'e', 'imos', 'em'], pret: ['i', 'iste', 'iu', 'imos', 'iram'], imp: ['ia', 'ias', 'ia', 'íamos', 'iam'] },
};
function verbPattern(v) {
  if (v.group === 'ar' || v.group === 'er' || v.group === 'ir') return v.group;
  const tail = v.inf.slice(-2);
  return VERB_ENDINGS[tail] ? tail : 'er';
}
function regularForm(v, tense, p) {
  const pat = verbPattern(v);
  const stem = v.inf.slice(0, -2);
  let form = stem + VERB_ENDINGS[pat][tense][p];
  // Past, eu: keep the hard/soft sound - fiquei, paguei, comecei.
  if (tense === 'pret' && p === 0 && pat === 'ar') {
    if (stem.endsWith('c')) form = stem.slice(0, -1) + 'quei';
    else if (stem.endsWith('g')) form = stem.slice(0, -1) + 'guei';
    else if (stem.endsWith('ç')) form = stem.slice(0, -1) + 'cei';
  }
  // Present, eu, -cer / -ger: ofereço, conheço, protejo (2026-11-05).
  if (tense === 'pres' && p === 0 && pat === 'er') {
    if (stem.endsWith('c')) form = stem.slice(0, -1) + 'ço';
    else if (stem.endsWith('g')) form = stem.slice(0, -1) + 'jo';
  }
  return form;
}
// What core/verbs.js asks for (APP.verbs in pt/app.js).
function ptVerbForm(v, tense, p) {
  if (tense === 'prog') return conjugate(VERB_BY_INF.estar, 'pres', p).form + ' a ' + v.inf;
  if (tense === 'fut') return conjugate(VERB_BY_INF.ir, 'pres', p).form + ' ' + v.inf;
  return regularForm(v, tense, p);
}
function ptVerbNote(v, tense, p, form) {
  return tense === 'pret' && p === 3 && verbPattern(v) === 'ar' && !(v.forms && v.forms.pret)
    ? tx('verbs.nosAccent', { past: form, present: conjugate(v, 'pres', 3).form }) : '';
}
