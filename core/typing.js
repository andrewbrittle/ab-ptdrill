// The core: how typed answers are compared, for languages written in our
// alphabet. Portuguese's until 1 Jan 2027. The language file says what its
// articles look like (LANG.articles: /^(le |la |l')/ and so on), or leaves it
// out if it has none; one with rules of its own brings its own LANG.normalise
// and LANG.compareTyped instead.
//
// Marking rules (2026-10-10):
//  - case, extra spaces and end punctuation never matter
//  - the word, any listed alternative (alt), or any part of an "a / b"
//    entry counts; a word's other form (br) counts too, with a note
//  - a noun typed without its article (comboio for o comboio) counts, with a
//    reminder - the article is how the gender is learnt
//  - right letters, wrong or missing accents: counts with a reminder (the app
//    gives half the usual confidence boost, or marks it wrong when Settings >
//    "Accents must be right" is on)
//  - right noun, wrong article (a comboio): wrong, but the app says so
const ARTICLE_RE = LANG.articles || /^(?!)/;
function typedNormalise(str) {
  return (str || '').normalize('NFC').toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ß/g, 'ss')   // few keyboards have them
    .replace(/[.!?¡¿,;:…]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function stripAccents(str) {
  return str.normalize('NFD').replace(/[̀-ͯ]/g, '');
}
// accepted: [{ form, kind }] already normalised; given: what was typed.
// Returns { match: { kind, accentSlip, noArticle, form } | null,
//           wrongArticle: the accepted form | null }.
function typedCompare(accepted, given) {
  const typed = LANG.normalise(given);
  let match = null;
  if (typed) {
    for (const f of accepted) {
      const bare = f.form.replace(ARTICLE_RE, '');
      const candidates = [[f.form, false], [bare, bare !== f.form]];
      for (const [cand, noArticle] of candidates) {
        if (typed === cand) { match = { kind: f.kind, accentSlip: false, noArticle, form: f.form }; break; }
        if (!match && stripAccents(typed) === stripAccents(cand)) match = { kind: f.kind, accentSlip: true, noArticle, form: f.form };
      }
      if (match && !match.accentSlip) break;
    }
  }
  let wrongArticle = null;
  if (!match && ARTICLE_RE.test(typed)) {
    const typedBare = stripAccents(typed.replace(ARTICLE_RE, ''));
    const f = accepted.find(f => ARTICLE_RE.test(f.form) && stripAccents(f.form.replace(ARTICLE_RE, '')) === typedBare);
    if (f) wrongArticle = f.form;
  }
  return { match, wrongArticle };
}
if (!LANG.normalise) LANG.normalise = typedNormalise;
if (!LANG.compareTyped) LANG.compareTyped = typedCompare;
