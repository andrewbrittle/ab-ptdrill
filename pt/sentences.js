// Português Drill - Portuguese: the sentence generator (greeting card and Frases).
// Split out of app.js on 2026-11-07 (refactor step 6); code unchanged.

// =============================================================================
// SENTENCES (Portuguese build; rebuilt 2026-10-11 on the Japanese L3 model)
// One whole sentence or a short exchange, for the greeting card and the
// Grammar page. Independent slots from grammar.js's `sentences` (who, when,
// where, with whom, how, what) are mixed per pattern, with sense rules so the
// mix stays natural. Verb forms come from the Verbs engine (conjugate, or the
// regular pattern for verbs not in the Verbs list); contractions and
// adjective agreement are done here.
// =============================================================================
const SENT = GRAMMAR.sentences || null;
const sPick = list => list[Math.floor(Math.random() * list.length)];
const sChance = p => Math.random() < p;
const sCap = s => s.charAt(0).toUpperCase() + s.slice(1);
const sLowerStart = s => s.charAt(0).toLowerCase() + s.slice(1);

// --- grammar helpers --------------------------------------------------------
const PT_PREP_JOIN = {
  a: { o: 'ao', a: 'à', os: 'aos', as: 'às', um: 'a um', uma: 'a uma', '': 'a' },
  em: { o: 'no', a: 'na', os: 'nos', as: 'nas', um: 'num', uma: 'numa', '': 'em' },
  de: { o: 'do', a: 'da', os: 'dos', as: 'das', um: 'de um', uma: 'de uma', '': 'de' },
  por: { o: 'pelo', a: 'pela', os: 'pelos', as: 'pelas', um: 'por um', uma: 'por uma', '': 'por' },
};
function ptPrepJoin(prep, noun) {
  if (noun.bare && prep === 'em') return noun.bare;
  return PT_PREP_JOIN[prep][noun.art || ''] + ' ' + noun.pt;
}
function ptArticle(noun) { return (noun.art ? noun.art + ' ' : '') + noun.pt; }
// Any verb in any person/tense: the Verbs list where it has the verb,
// otherwise the regular pattern (levantar, visitar, cozinhar, adorar…).
function vForm(inf, tense, p) {
  const v = VERB_BY_INF[inf] || { inf, group: inf.slice(-2) };
  return conjugate(v, tense, p).form;
}
// Reflexive with the pronoun after the verb, as in Portugal:
// levanto-me, levantas-te, levanta-se, levantamo-nos, levantam-se.
const REFL_PRON = ['me', 'te', 'se', 'nos', 'se'];
function vReflexive(inf, tense, p) {
  let f = vForm(inf, tense, p);
  if (p === 3) f = f.replace(/s$/, '');
  return f + '-' + REFL_PRON[p];
}
// Adjective agreement from the masculine singular.
const ADJ_IRREG = { bom: ['bom', 'boa', 'bons', 'boas'], mau: ['mau', 'má', 'maus', 'más'] };
// Colours that are really nouns never change (16 Nov 2026): as flores laranja.
const ADJ_INVARIANT = ['laranja', 'cor-de-rosa', 'rosa', 'violeta'];
// -or adjectives that compare (melhor, pior...) keep one form for o and a.
const ADJ_OR_SAME = ['melhor', 'pior', 'maior', 'menor', 'superior', 'inferior', 'anterior', 'posterior', 'exterior', 'interior'];
function ptAgree(adj, g, pl) {
  if (ADJ_IRREG[adj]) return ADJ_IRREG[adj][(g === 'f' ? 1 : 0) + (pl ? 2 : 0)];
  if (ADJ_INVARIANT.includes(adj)) return adj;
  let f = adj;
  if (g === 'f' && /o$/.test(adj)) f = adj.slice(0, -1) + 'a';
  if (g === 'f' && /or$/.test(adj) && !ADJ_OR_SAME.includes(adj)) f = adj + 'a';
  if (!pl) return f;
  if (/[aeiouáéíóú]$/.test(f)) return f + 's';
  if (/vel$/.test(f)) return f.replace(/vel$/, 'veis');
  // fácil, difícil, útil (stress before the -il): fáceis; gentil: gentis.
  if (/il$/.test(f) && /[áéíóúâêô]/.test(f)) return f.replace(/il$/, 'eis');
  if (/l$/.test(f)) return f.replace(/l$/, 'is');
  if (/[rz]$/.test(f)) return f + 'es';
  return f + 's';
}
// An adjective's four forms, for the note after it's drilled (16 Nov 2026,
// as Japanese shows な / い): pequeno · pequena · pequenos · pequenas;
// grande · grandes when o and a share a form; laranja never changes. Not
// for the words tagged adjectives that are really adverbs (perto, longe).
const ADJ_NO_FORMS = ['perto', 'longe'];
function ptAdjFormsNote(item) {
  const tags = item.tags || [];
  if (!tags.includes('adjectives') && !tags.includes('colours')) return null;
  const adj = String(item.jp).split(' / ')[0].trim();
  if (/\s/.test(adj) || ADJ_NO_FORMS.includes(adj)) return null;
  if (ADJ_INVARIANT.includes(adj)) return tx('adj.never', { w: adj });
  const [ms, fs, mp, fp] = [ptAgree(adj, 'm', false), ptAgree(adj, 'f', false), ptAgree(adj, 'm', true), ptAgree(adj, 'f', true)];
  if (ms === fs) return tx('adj.twoForms', { s: ms, p: mp });
  return tx('adj.fourForms', { forms: [ms, fs, mp, fp].join(' · ') });
}
function nounGender(n) { return /^(a|as|uma)$/.test(n.art) ? 'f' : 'm'; }
function nounPlural(n) { return /^(os|as)$/.test(n.art); }
// Clock times as said with a preposition: às sete, à uma, ao meio-dia,
// das nove, à meia-noite e meia. prep: 'a' | 'de'.
function ptClock(prep, h, m) {
  let word, art;
  if (h === 12) { word = 'meio-dia'; art = 'o'; }
  else if (h === 0 || h === 24) { word = 'meia-noite'; art = 'a'; }
  else { const h12 = h % 12 || 12; word = LANG.belowThousand(h12, true); art = h12 === 1 ? 'a' : 'as'; }
  return PT_PREP_JOIN[prep][art] + ' ' + word + (m ? ' e ' + LANG.minuteWords(m) : '');
}
function enClock(h, m) {
  h %= 24;
  if (!m && h === 12) return 'midday';
  if (!m && h === 0) return 'midnight';
  return formatTimeShown(h, m, 'none', 'everyday').replace(':00', '').replace(' (midday)', '').replace(' (midnight)', '');
}

// --- English helpers --------------------------------------------------------
// en forms: [base, he/she, past, -ing]. tense: hab | fut | past.
function enVerb(forms, tense, subj) {
  if (tense === 'past') return forms[2];
  if (tense === 'fut') return enBe(subj) + ' going to ' + forms[0];
  return subj.p === 2 ? forms[1] : forms[0];
}
function enBe(subj) { return subj.p === 0 ? 'am' : subj.p === 2 ? 'is' : 'are'; }
function enSubj(subj) { return subj.en; }
// "I am going" -> "I'm going" etc. for readability.
function enTidy(s) {
  return s.replace(/^(I|We|They|You) have (already|not)\b/, "$1've $2").replace(/^(He|She) has already\b/, "$1's already").replace(/^(He|She|It) is\b/, "$1's").replace(/^They are\b/, "They're").replace(/\bI am\b/g, "I'm").replace(/\bwe are\b/g, "we're").replace(/\bWe are\b/g, "We're").replace(/\s+/g, ' ').trim();
}

// --- slot pickers -------------------------------------------------------------
// "I" comes up more often (2026-10-24): sentences about your own life stick.
// Family is already a third of the people list.
function sSubject(filter) {
  const pool = SENT.people.filter(s => !filter || filter(s));
  const weighted = pool.concat(pool.filter(s => s.kind === 'me'), pool.filter(s => s.kind === 'me'));
  return sPick(weighted);
}
// Portuguese subject words: dropped for eu / nós.
function ptSubj(subj) { return subj.pt || ''; }
function sTime(tense, filter) {
  const pool = SENT.times[tense].filter(t => !filter || filter(t));
  return pool.length ? sPick(pool) : null;
}
function sCompanion(subj, opts = {}) {
  const pool = SENT.companions.filter(c => c.who !== subj.pt && (!c.work || opts.work) && !(subj.kind === 'family' && c.pt === 'com a família') && !(/ (pai|mãe)$/.test(subj.pt) && c.pt === 'com os meus pais'));
  if (!opts.noAlone && (subj.p === 0 || subj.p === 2) && sChance(0.2)) {
    const alone = subj.g === 'f' ? 'sozinha' : 'sozinho';
    return { pt: alone, en: subj.p === 0 ? 'on my own' : 'on ' + (subj.g === 'f' ? 'her' : 'his') + ' own' };
  }
  return sPick(pool);
}
// Builds "[Time] [subject] [rest]" or "[Subject] [rest] [time]".
function sAssemble(time, subj, ptRest, enRest) {
  const ptS = ptSubj(subj);
  const enS = enSubj(subj);
  if (time && sChance(0.3)) {
    return { pt: sCap(((ptS ? ptS + ' ' : '') + ptRest + ' ' + sLowerStart(time.pt)).trim()) + '.', en: enTidy(sCap(enS + ' ' + enRest + ' ' + time.en)) + '.' };
  }
  const ptStart = time ? time.pt + (ptS ? ' ' + ptS : '') : sCap(ptS);
  return { pt: ((ptStart ? ptStart + ' ' : '') + ptRest).replace(/^./, c => c.toUpperCase()) + '.', en: enTidy((time ? sCap(time.en) + ' ' + enS : sCap(enS)) + ' ' + enRest) + '.' };
}
const NIGHT_ONLY_BAD = ['beach', 'terrace', 'park', 'market', 'pool', 'sea', 'zoo', 'country', 'mountains', 'mall', 'store', 'canteen', 'library'];
const WEEKDAY_PLACES = ['office', 'canteen'];
// Going to one of these is the whole outing: no "every day", "twice a week".
const tOften = t => /Todos|vez(es)? por semana/.test(t.pt);

// --- patterns -----------------------------------------------------------------
// Something someone does / did / will do, maybe somewhere, maybe with someone.
function sActivity(opts = {}) {
  const tense = opts.tense || sPick(['hab', 'hab', 'fut', 'past']);
  const act = sPick(SENT.activities);
  const obj = sPick(act.objs);
  // Flags are the verb's or the object's own (grammar.js, activities).
  const flag = Object.assign({}, act, obj[4]);
  // Meals at the right time of day; rarer things not "every day".
  const fits = t => (flag.trip || !t.long) &&
    !(/jantar/.test(obj[0]) && t.morning) && !((flag.am || /pequeno-almoço/.test(obj[0])) && (t.night || /tarde|noite/.test(t.pt))) &&
    !(flag.once && tense === 'hab' && !/^Às vezes|vez em quando/.test(t.pt)) && !(flag.day && t.night) && !(flag.weekday && t.weekend) &&
    !(flag.rare && tense === 'hab' && (tOften(t) || t.morning || t.night || t.weekday));
  const time = opts.noTime ? null : sTime(tense, fits);
  const okSubj = s => !(s.elderly && (flag.old || act.verb === 'estudar' || obj[0] === 'os avós')) && !(flag.who && s.pt === flag.who);
  const subj = opts.subj || sSubject(okSubj);
  if (!okSubj(subj)) return null;
  const forms = obj[2] || act.en;
  let placeKeys = obj[3] || act.places;
  placeKeys = placeKeys.filter(k => !(time && time.night && NIGHT_ONLY_BAD.includes(k)) && !(WEEKDAY_PLACES.includes(k) && time && time.weekend));
  const place = placeKeys.length && sChance(0.55) ? SENT.places[sPick(placeKeys)] : null;
  const social = ['comer', 'beber', 'visitar', 'cozinhar', 'ver', 'fazer', 'jogar', 'cantar', 'nadar', 'dançar', 'correr'].includes(act.verb);
  // Not "visited the family with the family", nor "a friend with a friend".
  const same = c => (/família|avós/.test(obj[0]) && /família|pais/.test(c.pt)) || (/amiga/.test(obj[0]) && /amig/.test(c.pt));
  let comp = social && !opts.noCompanion && sChance(0.3) ? sCompanion(subj, { work: place && place === SENT.places.office, noAlone: act.verb === 'jogar' }) : null;
  if (comp && same(comp)) comp = null;
  const vpt = tense === 'hab' ? vForm(act.verb, 'pres', subj.p) : tense === 'past' ? vForm(act.verb, 'pret', subj.p) : vForm('ir', 'pres', subj.p) + ' ' + act.verb;
  const ptRest = [vpt, obj[0], place && ptPrepJoin('em', place), comp && comp.pt].filter(Boolean).join(' ');
  const enRest = [enVerb(forms, tense, subj), obj[1], place && place.en, comp && comp.en].filter(Boolean).join(' ');
  return { ...sAssemble(time, subj, ptRest, enRest), act, obj, forms, place, comp, time, tense, subj };
}
// Going somewhere: ir a + place, maybe how, maybe with whom.
function destOk(d, t, tense) {
  if (!t) return true;
  if (d.abroad) return !!t.long && !/semana/.test(t.pt);
  if (t.long) return d.kind === 'city' || d.kind === 'far' || d.kind === 'nature';
  if (d.kind === 'far') return !!t.weekend && tense !== 'hab';
  if (d.kind === 'city' || d.kind === 'nature') return !t.night && !t.morning && (tense !== 'hab' || t.weekend || /^Às vezes|Muitas vezes|vez em quando/.test(t.pt));
  if (d.kind === 'work' || d.weekday) return !t.weekend && !t.night && !/por semana/.test(t.pt);
  if (d.kind === 'culture' || d.kind === 'shop') return !t.night && !(tense === 'hab' && (tOften(t) || t.morning));
  if (d.kind === 'night') return !t.morning && !/tarde|manhã/i.test(t.pt) && !(tense === 'hab' && tOften(t));
  if (d.day) return !t.night;
  return true;
}
function sMotion(opts = {}) {
  const tense = opts.tense || sPick(['hab', 'fut', 'fut', 'past']);
  for (let i = 0; i < 20; i++) {
    const subj = opts.subj || sSubject(s => !s.elderly || sChance(0.3));
    const d = opts.dest || sPick(SENT.destinations.filter(x => !(x.kind === 'work' && (subj.elderly || subj.pt === 'os meus pais'))));
    const time = opts.noTime ? null : sTime(tense, t => destOk(d, t, tense));
    if (!opts.noTime && !time) continue;
    const tr = sChance(0.4) ? sPick(SENT.transport.filter(x => d.kind === 'far' ? x.flight : d.kind === 'city' || d.kind === 'nature' ? x.trip : x.local)) : null;
    const comp = d.kind !== 'work' && !opts.noCompanion && sChance(0.3) ? sCompanion(subj) : null;
    const vpt = tense === 'past' ? vForm('ir', 'pret', subj.p) : vForm('ir', 'pres', subj.p);
    const ptRest = [vpt, ptPrepJoin('a', d), tr && tr.pt, comp && comp.pt].filter(Boolean).join(' ');
    const goForms = ['go to', 'goes to', 'went to', 'going to'];
    const enV = tense === 'fut' ? enBe(subj) + ' going to' : enVerb(goForms, tense, subj);
    const enRest = [enV, d.en, tr && tr.en, comp && comp.en].filter(Boolean).join(' ');
    return { ...sAssemble(time, subj, ptRest, enRest), dest: d, subj, tense, time, tr, comp };
  }
  return null;
}
// Getting up / going to bed (reflexive), or working hours (das… às…).
function sRoutine() {
  if (sChance(0.6)) {
    const r = sPick(SENT.reflexives);
    const tense = sPick(['hab', 'hab', 'past']);
    const time = sTime(tense, t => !t.long && !t.night && !(t.morning && (r.inf === 'deitar' || tense === 'hab')) && !/vez|tarde/i.test(t.pt));
    const subj = sSubject();
    let h = sPick(r.hours);
    if (r.inf === 'levantar' && time && time.weekend) h += sPick([1, 2]);
    const m = sPick([0, 0, 15, 30, 30]);
    const ptRest = vReflexive(r.inf, tense === 'past' ? 'pret' : 'pres', subj.p) + ' ' + ptClock('a', h, m);
    const enRest = (tense === 'past' ? r.en[2] : subj.p === 2 ? r.en[1] : r.en[0]) + ' at ' + enClock(h, m);
    return sAssemble(time, subj, ptRest, enRest);
  }
  const subj = sSubject(s => !s.elderly && s.pt !== 'os meus pais');
  const from = sPick([8, 8, 9, 9, 10]), to = sPick([4, 5, 5, 6]) + 12;
  const tm = sPick([0, 0, 30]);
  const time = sChance(0.4) ? sTime('hab', t => t.weekday || /Todos/.test(t.pt)) : null;
  const ptRest = vForm('trabalhar', 'pres', subj.p) + ' ' + ptClock('de', from, 0) + ' ' + ptClock('a', to, tm);
  const enRest = (subj.p === 2 ? 'works' : 'work') + ' from ' + enClock(from, 0) + ' to ' + enClock(to, tm);
  return sAssemble(time, subj, ptRest, enRest);
}
// "A minha irmã é enfermeira e trabalha num hospital."
function sJob() {
  const subj = sSubject(s => s.p === 2 && s.kind !== 'me');
  if (subj.elderly || sChance(0.12)) {
    const pl = subj.pl, f = subj.g === 'f';
    const town = sPick(SENT.hometowns.filter(t => !/Escócia|Inglaterra|Brasil|Manchester/.test(t.pt)));
    const ret = ptAgree('reformado', f ? 'f' : 'm', pl);
    return { pt: sCap(subj.pt) + ' ' + (pl ? 'estão' : 'está') + ' ' + ret + ' e ' + vForm('morar', 'pres', subj.p) + ' ' + ptPrepJoin('em', town) + '.',
      en: sCap(subj.en) + ' ' + (pl ? 'are' : 'is') + ' retired and ' + (pl ? 'live' : 'lives') + ' in ' + town.en + '.' };
  }
  const job = sPick(SENT.jobs);
  const f = subj.g === 'f';
  const at = { pt: job.at.pt, art: job.at.art };
  return { pt: sCap(subj.pt) + ' é ' + (f ? job.f : job.m) + ' e trabalha ' + ptPrepJoin('em', at) + '.',
    en: sCap(subj.en) + ' is ' + (f && job.enF ? job.enF : job.en) + ' and works ' + job.atEn + '.' };
}
// "O hotel é caro, mas o quarto é muito confortável."
function sDescribe() {
  const ctx = sPick(SENT.describe);
  const items = shuffle([...ctx.items]).slice(0, sChance(0.65) && ctx.items.length > 1 ? 2 : 1);
  const halves = items.map(it => {
    const a = sPick(it.adj);
    const g = nounGender(it), pl = nounPlural(it);
    const be = a[2] === 'ser' ? (pl ? 'são' : 'é') : (pl ? 'estão' : 'está');
    const muito = a[0] !== 'ótimo' && !SENT.noVery.includes(a[0]) && sChance(0.35);
    return { pt: ptArticle(it) + ' ' + be + ' ' + (muito ? 'muito ' : '') + ptAgree(a[0], g, pl), en: it.en + ' ' + (pl ? 'are' : 'is') + ' ' + (muito ? 'very ' : '') + a[1], good: a[3], estar: a[2] === 'estar' };
  });
  if (halves.length === 1) {
    const h = halves[0];
    const today = h.estar && sChance(0.5);
    return { pt: (today ? 'Hoje ' : '') + (today ? h.pt : sCap(h.pt)) + '.', en: sCap(h.en) + (today ? ' today' : '') + '.' };
  }
  const same = halves[0].good === halves[1].good;
  return { pt: sCap(halves[0].pt) + (same ? ' e ' : ', mas ') + halves[1].pt + '.', en: sCap(halves[0].en) + (same ? ' and ' : ', but ') + halves[1].en + '.' };
}
// "Está a chover, por isso fico em casa."
function sWeather() {
  const w = sPick(SENT.weather);
  const plan = sPick(w.good ? SENT.weatherGood : SENT.weatherBad);
  const today = sChance(0.5);
  return { pt: (today ? 'Hoje ' + sLowerStart(w.pt) : w.pt) + ', por isso ' + plan[0] + '.', en: w.en + (today ? ' today' : '') + ', so ' + plan[1] + '.' };
}
// Likes and preferences.
function sLikes() {
  const subj = sSubject();
  const [a, b] = shuffle([...SENT.likes]).slice(0, 2);
  const ps = ptSubj(subj);
  const he = subj.p === 2, sheHe = subj.g === 'f' ? 'she' : 'he';
  const pron = subj.p === 0 ? 'I' : subj.p === 3 ? 'we' : he ? sheHe : 'they';
  const r = Math.random();
  if (r < 0.5) {
    const g = vForm('gostar', 'pres', subj.p);
    return { pt: sCap((ps ? ps + ' ' : '') + g + ' muito de ' + a[0] + ', mas não ' + g + ' de ' + b[0]) + '.',
      en: sCap(subj.en) + ' really ' + (he ? 'likes' : 'like') + ' ' + a[1] + ', but ' + pron + (he ? " doesn't" : " don't") + ' like ' + b[1] + '.' };
  }
  if (r < 0.75) {
    const [x, y] = shuffle([...sPick(SENT.prefer)]).slice(0, 2);
    return { pt: sCap((ps ? ps + ' ' : '') + vForm('preferir', 'pres', subj.p) + ' ' + x[0] + ' ' + (/^(o|a|os|as) /.test(y[0]) ? PT_PREP_JOIN.a[y[0].split(' ')[0]] + y[0].slice(y[0].indexOf(' ')) : 'a ' + y[0])) + '.',
      en: sCap(subj.en) + ' ' + (he ? 'prefers' : 'prefer') + ' ' + x[1] + ' to ' + y[1] + '.' };
  }
  return { pt: sCap((ps ? ps + ' ' : '') + vForm('adorar', 'pres', subj.p) + ' ' + a[0]) + '!', en: sCap(subj.en) + ' ' + (he ? 'loves' : 'love') + ' ' + a[1] + '!' };
}
// sardinhas, cavalos: them; ténis, fazer piqueniques: it.
const sPluralThing = pt => /s$/.test(pt.split(' ')[0]) && pt !== 'ténis';
// Two-line exchanges, using tu (friends) as Portuguese people do.
function sQA() {
  const me = SENT.people.find(p => p.kind === 'me');
  const kind = sPick(['what', 'what', 'where', 'where', 'with', 'when', 'how', 'clock', 'like', 'from', 'often']);
  if (kind === 'what') {
    const tense = sPick(['fut', 'past']);
    const time = sTime(tense, t => !t.long);
    const a = sActivity({ tense, subj: me, noTime: true });
    if (!a || (time.night && (a.act.day || (a.obj[4] || {}).day || (a.obj[4] || {}).am))) return null;
    return [{ pt: '— O que ' + (tense === 'past' ? 'fizeste' : 'vais fazer') + ' ' + sLowerStart(time.pt) + '?', en: (tense === 'past' ? 'What did you do ' : 'What are you doing ') + time.en + '?' },
      { pt: '— ' + a.pt, en: a.en }];
  }
  if (kind === 'where' || kind === 'with' || kind === 'when') {
    const tense = sPick(['fut', 'past']);
    const m = sMotion({ tense, subj: me, noTime: kind !== 'where', noCompanion: kind === 'with' });
    if (!m || (kind !== 'where' && m.dest.kind === 'work')) return null;
    const goQ = tense === 'past' ? 'foste' : 'vais';
    if (kind === 'where') {
      const answer = sMotion({ tense, subj: me, noTime: true, dest: m.dest, noCompanion: true });
      return [{ pt: '— Onde ' + goQ + ' ' + sLowerStart(m.time.pt) + '?', en: (tense === 'past' ? 'Where did you go ' : 'Where are you going ') + m.time.en + '?' },
        { pt: '— ' + answer.pt, en: answer.en }];
    }
    if (kind === 'with') {
      const c = sCompanion(me);
      const v = tense === 'past' ? 'Fui' : 'Vou';
      return [{ pt: '— Com quem ' + goQ + ' ' + ptPrepJoin('a', m.dest) + '?', en: (tense === 'past' ? 'Who did you go to ' : 'Who are you going to ') + m.dest.en + ' with?' },
        { pt: '— ' + v + ' ' + c.pt + '.', en: (tense === 'past' ? 'I went ' : "I'm going ") + c.en + '.' }];
    }
    const t = sTime(tense, x => destOk(m.dest, x, tense));
    if (!t) return null;
    return [{ pt: '— Quando ' + goQ + ' ' + ptPrepJoin('a', m.dest) + '?', en: (tense === 'past' ? 'When did you go to ' : 'When are you going to ') + m.dest.en + '?' },
      { pt: '— ' + (tense === 'past' ? 'Fui' : 'Vou') + ' ' + sLowerStart(t.pt) + '.', en: (tense === 'past' ? 'I went ' : "I'm going ") + t.en + '.' }];
  }
  if (kind === 'how') {
    const d = sPick(SENT.destinations.filter(x => x.kind === 'work' || x.kind === 'city' || x.kind === 'town'));
    const tr = sPick(SENT.transport.filter(x => d.kind === 'city' ? x.trip : x.local));
    const toWork = d.kind === 'work';
    return [{ pt: '— Como ' + (toWork ? 'vais para o trabalho' : 'vais ' + ptPrepJoin('a', d)) + '?', en: toWork ? 'How do you get to work?' : 'How are you getting to ' + d.en + '?' },
      { pt: '— Vou ' + tr.pt + '.', en: (toWork ? 'I go ' : "I'm going ") + tr.en + '.' }];
  }
  if (kind === 'clock') {
    const r = sPick(SENT.reflexives);
    const h = sPick(r.hours), m = sPick([0, 0, 30]);
    const q = r.inf === 'levantar' ? 'te levantas' : 'te deitas';
    return [{ pt: '— A que horas ' + q + '?', en: 'What time do you ' + r.en[0] + '?' },
      { pt: '— ' + sCap(vReflexive(r.inf, 'pres', 0)) + ' ' + ptClock('a', h, m) + '.', en: 'I ' + r.en[0] + ' at ' + enClock(h, m) + '.' }];
  }
  if (kind === 'like') {
    const x = sPick(SENT.likes);
    const ans = sPick([['Gosto muito!', 'Yes, I love ' + (sPluralThing(x[0]) ? 'them' : 'it') + '!'], ['Gosto, sim.', 'Yes, I do.'], ['Não, não gosto nada.', "No, I don't like " + (sPluralThing(x[0]) ? 'them' : 'it') + ' at all.'], ['Mais ou menos.', 'So-so.']]);
    return [{ pt: '— Gostas de ' + x[0] + '?', en: 'Do you like ' + x[1] + '?' }, { pt: '— ' + ans[0], en: ans[1] }];
  }
  if (kind === 'from') {
    const t = sPick(SENT.hometowns);
    return [{ pt: '— De onde és?', en: 'Where are you from?' }, { pt: '— Sou ' + ptPrepJoin('de', t) + '.', en: "I'm from " + t.en + '.' }];
  }
  const d = sPick(SENT.destinations.filter(x => ['night', 'town', 'culture'].includes(x.kind)));
  const ans = sPick([['Vou, sim. Vou todas as semanas.', 'Yes, I do. I go every week.'], ['Não, quase nunca.', 'No, hardly ever.'], ['Às vezes.', 'Sometimes.'], ['Vou, sim, ao fim de semana.', 'Yes, at weekends.']]);
  return [{ pt: '— Vais muitas vezes ' + ptPrepJoin('a', d) + '?', en: 'Do you often go to ' + d.en + '?' }, { pt: '— ' + ans[0], en: ans[1] }];
}
// Kept from the first version: ordering, asking the way, opening times.
function sOrder() {
  const f = sPick(SENT.orderFrames);
  const [a, b] = shuffle([...SENT.orders]).slice(0, 2);
  return { pt: f.pt.replace('{a}', a.pt).replace('{b}', b.pt), en: f.en.replace('{a}', a.en).replace('{b}', b.en) };
}
function sWhere() {
  const place = sPick(SENT.whereIs), d = sPick(SENT.directions.filter(x => !x.far || !place.near));
  return [{ pt: '— Onde fica ' + ptArticle(place) + '?', en: 'Where is ' + place.en + '?' }, { pt: '— ' + d.pt, en: d.en }];
}
function sOpening() {
  const place = sPick(SENT.opening);
  const opens = sChance(0.6);
  const h = opens ? 8 + Math.floor(Math.random() * 3) : 17 + Math.floor(Math.random() * 4);
  const m = sPick([0, 0, 30]);
  const vb = opens ? 'abre' : 'fecha';
  return [{ pt: '— A que horas ' + vb + ' ' + ptArticle(place) + '?', en: 'What time does ' + place.en + (opens ? ' open?' : ' close?') },
    { pt: '— ' + sCap(vb) + ' ' + ptClock('a', h, m) + '.', en: (opens ? 'It opens at ' : 'It closes at ') + enClock(h, m) + '.' }];
}
// QUESTIONS FROM A SENTENCE (2026-10-14). A plan or event is built from its
// slots (who, when, where, with whom, how, what), then one slot is asked
// about and answered the short way people do: "Quando é que o teu pai vai à
// farmácia?" - "Vai na segunda-feira." Asking about someone's family turns
// o meu into o teu; asking "you" uses tu (vocês for a group); "é que" after
// the question word is the everyday Portuguese way. Yes/no questions are
// answered by repeating the verb: "Vai, sim."
const POSS_YOUR = [[/^o meu /, 'o teu '], [/^a minha /, 'a tua '], [/^os meus /, 'os teus '], [/^as minhas /, 'as tuas ']];
function askWho(subj) {
  if (subj.kind === 'me') return { pt: '', p: 1, en: 'you', be: 'are', does: 'do' };
  if (subj.kind === 'we') return { pt: 'vocês', p: 4, en: 'you', be: 'are', does: 'do' };
  let pt = subj.pt;
  POSS_YOUR.forEach(([re, r]) => { pt = pt.replace(re, r); });
  const pl = subj.p === 4;
  return { pt, p: subj.p, en: subj.en.replace(/^my /, 'your '), be: pl ? 'are' : 'is', does: pl ? 'do' : 'does' };
}
function answerWho(subj) {
  if (subj.kind === 'me') return { p: 0, en: 'I' };
  if (subj.kind === 'we') return { p: 3, en: 'we' };
  return { p: subj.p, en: subj.p === 4 ? 'they' : subj.g === 'f' ? 'she' : 'he' };
}
const sQ = (word, who, rest) => sCap([word, word && 'é que', who.pt, rest].filter(Boolean).join(' ')) + '?';
// English question verb: "is your father going to eat" / "did you eat" /
// "does Ana eat". ing: use the -ing form for plans instead ("is he going",
// "are you getting") - for motion, where "going to go" sounds wrong.
function enQV(who, tense, base, ing) {
  if (tense === 'past') return 'did ' + who.en + ' ' + base;
  if (tense === 'hab') return who.does + ' ' + who.en + ' ' + base;
  return who.be + ' ' + who.en + ' ' + (ing || 'going to ' + base);
}
const enQ = (parts) => sCap(parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()) + '?';
// English answer: "He's going to eat salt cod", "I went", "She goes".
function enA(ans, tense, forms, ing, rest) {
  const third = ans.p === 2;
  let v;
  if (tense === 'past') v = forms[2];
  else if (tense === 'hab') v = third ? forms[1] : forms[0];
  else v = (ans.p === 0 ? 'am' : third ? 'is' : 'are') + ' ' + (ing || 'going to ' + forms[0]);
  return enTidy(sCap([ans.en, v, rest].filter(Boolean).join(' '))) + '.';
}
const enYes = (ans, tense) => 'Yes, ' + ans.en + ' ' + (tense === 'past' ? 'did' : tense === 'hab' ? (ans.p === 2 ? 'does' : 'do') : (ans.p === 0 ? 'am' : ans.p === 2 ? 'is' : 'are')) + '.';
function ptTenseForm(inf, tense, p) {
  if (tense === 'past') return vForm(inf, 'pret', p);
  if (tense === 'hab') return vForm(inf, 'pres', p);
  return vForm('ir', 'pres', p) + (inf === 'ir' ? '' : ' ' + inf);
}
function sAsk() {
  const subjFilter = s => ['me', 'we', 'family', 'friend', 'name'].includes(s.kind);
  const subj = sSubject(subjFilter);
  const who = askWho(subj), ans = answerWho(subj);
  const tense = sPick(['fut', 'fut', 'past', 'past', 'hab']);
  if (sChance(0.55)) {
    // Going somewhere.
    const m = sMotion({ subj, tense });
    if (!m || !m.time) return null;
    const go = ['go', 'goes', 'went'];
    const dest = ptPrepJoin('a', m.dest), time = sLowerStart(m.time.pt);
    const qv = vForm('ir', tense === 'past' ? 'pret' : 'pres', who.p);
    const av = sCap(vForm('ir', tense === 'past' ? 'pret' : 'pres', ans.p));
    const toDest = 'to ' + m.dest.en;
    const slots = ['when', 'where', 'yes'];
    if (m.comp) slots.push('with', 'with');
    if (m.tr) slots.push('how', 'how');
    const slot = sPick(slots);
    if (slot === 'when') return [
      { pt: '— ' + sQ('quando', who, qv + ' ' + dest), en: enQ(['when', enQV(who, tense, 'go', 'going'), toDest]) },
      { pt: '— ' + av + ' ' + time + '.', en: enA(ans, tense, go, 'going', m.time.en) }];
    if (slot === 'where') return [
      { pt: '— ' + sQ('onde', who, qv + ' ' + time), en: enQ(['where', enQV(who, tense, 'go', 'going'), m.time.en]) },
      sChance(0.5) ? { pt: '— ' + sCap(dest) + '.', en: sCap(toDest) + '.' } : { pt: '— ' + av + ' ' + dest + '.', en: enA(ans, tense, go, 'going', toDest) }];
    if (slot === 'with') return [
      { pt: '— ' + sQ('com quem', who, qv + ' ' + dest + ' ' + time), en: enQ(['who', enQV(who, tense, 'go', 'going'), toDest, 'with', m.time.en]) },
      { pt: '— ' + sCap(m.comp.pt) + '.', en: sCap(m.comp.en) + '.' }];
    if (slot === 'how') return [
      { pt: '— ' + sQ('como', who, qv + ' ' + dest), en: enQ(['how', enQV(who, tense, 'get', 'getting'), toDest]) },
      { pt: '— ' + av + ' ' + m.tr.pt + '.', en: enA(ans, tense, go, 'going', m.tr.en) }];
    return [
      { pt: '— ' + sCap([who.pt, qv, dest, time].filter(Boolean).join(' ')) + '?', en: enQ([enQV(who, tense, 'go', 'going'), toDest, m.time.en]) },
      { pt: '— ' + av + ', sim.', en: enYes(ans, tense) }];
  }
  // Doing something.
  const a = sActivity({ subj, tense });
  if (!a || !a.time) return null;
  const time = sLowerStart(a.time.pt);
  const objPt = a.obj[0], objEn = a.obj[1];
  const slots = ['what', 'what', 'when', 'yes'];
  const obj1 = objPt ? ' ' + objPt : ''; // (a verb can stand alone: nadar)
  if (a.place) slots.push('where', 'where');
  if (a.comp) slots.push('with');
  const slot = sPick(slots);
  const qVerb = ptTenseForm(a.act.verb, tense, who.p);
  const aVerb = sCap(ptTenseForm(a.act.verb, tense, ans.p));
  const placePt = a.place ? ptPrepJoin('em', a.place) : '';
  const ansRest = [objEn, a.place && a.place.en, a.comp && a.comp.en].filter(Boolean).join(' ');
  if (slot === 'what') {
    const qf = ptTenseForm('fazer', tense, who.p);
    const rest = [objPt, placePt, a.comp && a.comp.pt].filter(Boolean).join(' ');
    return [
      { pt: '— ' + sQ('o que', who, qf + ' ' + time), en: enQ(['what', enQV(who, tense, 'do'), a.time.en]) },
      { pt: '— ' + [aVerb, rest].filter(Boolean).join(' ') + '.', en: enA(ans, tense, a.forms, '', ansRest) }];
  }
  if (slot === 'when') return [
    { pt: '— ' + sQ('quando', who, qVerb + obj1), en: enQ(['when', enQV(who, tense, a.forms[0]), objEn]) },
    { pt: '— ' + sCap(time) + '.', en: sCap(a.time.en) + '.' }];
  if (slot === 'where') return [
    { pt: '— ' + sQ('onde', who, qVerb + obj1 + ' ' + time), en: enQ(['where', enQV(who, tense, a.forms[0]), objEn, a.time.en]) },
    { pt: '— ' + sCap(placePt) + '.', en: sCap(a.place.en) + '.' }];
  if (slot === 'with') return [
    { pt: '— ' + sQ('com quem', who, qVerb + obj1 + ' ' + time), en: enQ(['who', enQV(who, tense, a.forms[0]), objEn, 'with', a.time.en]) },
    { pt: '— ' + sCap(a.comp.pt) + '.', en: sCap(a.comp.en) + '.' }];
  const shortV = sCap(tense === 'fut' ? vForm('ir', 'pres', ans.p) : tense === 'past' ? vForm(a.act.verb, 'pret', ans.p) : vForm(a.act.verb, 'pres', ans.p));
  return [
    { pt: '— ' + sCap([who.pt, qVerb, objPt, time].filter(Boolean).join(' ')) + '?', en: enQ([enQV(who, tense, a.forms[0]), objEn, a.time.en]) },
    { pt: '— ' + shortV + ', sim.', en: enYes(ans, tense) }];
}
// Giving and already / not yet for the sentence card (2026-11-05), built by
// the sentence builder's own target maker so the two always agree.
function sbSentenceFor(mode) {
  const keep = [sbMode, sbReverse];
  sbMode = mode; sbReverse = false;
  let t = null;
  try { t = sbNewTarget(); } finally { [sbMode, sbReverse] = keep; }
  if (!t) return null;
  // eu / nós are usually left out in speech.
  const pt = t.pt.replace(/^(Eu|Nós) (\S)/, (m, w, c) => c.toUpperCase());
  return { pt, en: t.en };
}
function sGive() {
  if (sChance(0.3)) {
    // "A quem é que deste o livro?" - "Ao meu irmão."
    const keep = [sbMode, sbReverse]; sbMode = 'give'; sbReverse = false;
    let t = null;
    try { t = sbNewTarget(); } finally { [sbMode, sbReverse] = keep; }
    if (!t || t.sel.who.p !== 0 || t.sel.verb.act.askFor || t.sel.when.group === 'ja') return null;
    const S = t.sel, tense = S.form.tense;
    const q = tense === 'fut' ? 'vais ' + S.verb.pt : vForm(S.verb.pt, tense, 1);
    const forms = S.what.forms || S.verb.act.en;
    const enQ = tense === 'pret' ? `Who did you ${forms[0]} ${S.what.en} to?` : tense === 'fut' ? `Who are you going to ${forms[0]} ${S.what.en} to?` : `Who do you ${forms[0]} ${S.what.en} to?`;
    return [{ pt: `— A quem é que ${q} ${S.what.pt}?`, en: enQ }, { pt: '— ' + sCap(S.toWhom.pt) + '.', en: sCap('to ' + S.toWhom.en) + '.' }];
  }
  return sbSentenceFor('give');
}
// "Já comeste bacalhau?" - "Já. Comi ontem." / "Ainda não."
function sAlready() {
  const yes = sChance(0.6);
  if (sChance(0.4)) {
    const d = sPick(SENT.destinations.filter(x => x.kind === 'city' || x.kind === 'far' || x.kind === 'culture'));
    const t = sTime('past', x => destOk(d, x, 'past'));
    return [{ pt: `— Já foste ${ptPrepJoin('a', d)}?`, en: `Have you been to ${d.en} yet?` },
      yes && t ? { pt: `— Já. Fui ${sLowerStart(t.pt)}.`, en: `Yes, I went ${t.en}.` } : { pt: '— Ainda não. Vou para o ano.', en: 'Not yet. I\'m going next year.' }];
  }
  const act = sPick(SENT.activities.filter(a => !a.rare && a.objs[0][0] && !['tomar', 'usar', 'cantar', 'ouvir'].includes(a.verb)));
  const o = sPick(act.objs);
  const forms = o[2] || act.en;
  const fl = o[4] || {};
  const t = sTime('past', x => !x.long && !(fl.day && x.night) && !(fl.am && (x.night || /noite/.test(x.pt))) && !(/jantar/.test(o[0]) && x.morning) && !(fl.weekday && x.weekend));
  return [{ pt: `— Já ${vForm(act.verb, 'pret', 1)} ${o[0]}?`, en: `Have you ${enPP(forms)} ${o[1]} yet?` },
    yes ? { pt: `— Já. ${sCap(vForm(act.verb, 'pret', 0))} ${sLowerStart(t.pt)}.`, en: `Yes - ${t.en}.` } : { pt: '— Ainda não.', en: 'Not yet.' }];
}
// MORE SHAPES (25 Dec 2026): feelings, wanting and having to, what's going on
// now, first this then that, comparing, childhood, pets, prices, never, and
// inviting. Their words are in grammar.js, after `opening`.
const sYoung = s => !s.elderly;
const enHe = subj => subj.p === 0 ? 'I' : subj.p === 3 ? 'we' : subj.p === 4 ? 'they' : subj.g === 'f' ? 'she' : 'he';
// Portuguese subject and verb: "o Rui tem", or just "tenho" for eu / nós.
const ptSV = (subj, v) => (ptSubj(subj) ? ptSubj(subj) + ' ' : '') + v;
const sLine = (pt, en) => ({ pt: sCap(pt) + '.', en: enTidy(sCap(en)) + '.' });
// "Tenho sede, por isso vou beber água." / "A Ana tem sono porque dormiu mal."
function sFeel() {
  const subj = sSubject(), ter = vForm('ter', 'pres', subj.p);
  if (sChance(0.4)) {
    const [f, no, inf, rest, en] = sPick(SENT.feelingWhy);
    if (subj.elderly && /jogar|correr/.test(inf)) return null;
    const F = SENT.feelings.find(x => x.pt === f);
    return sLine(`${ptSV(subj, ter)} ${f} porque ${no ? no + ' ' : ''}${vForm(inf, 'pret', subj.p)}${rest ? ' ' + rest : ''}`,
      `${subj.en} ${enBe(subj)} ${F.en} because ${enHe(subj)} ${en}`);
  }
  const F = sPick(SENT.feelings), [pl, plEn] = sPick(F.plans);
  if (sChance(0.3)) return [{ pt: `— Tens ${F.pt}?`, en: `Are you ${F.en}?` }, { pt: `— Tenho, sim. Vou ${pl}.`, en: `Yes, I am. I'm going to ${plEn}.` }];
  return sLine(`${ptSV(subj, ter)} ${F.pt}, por isso ${vForm('ir', 'pres', subj.p)} ${pl}`,
    `${subj.en} ${enBe(subj)} ${F.en}, so ${enHe(subj)} ${enBe(subj)} going to ${plEn}`);
}
// "O Rui quer comprar um vestido." / "Preciso de limpar a casa."
function sModal() {
  const m = sPick(SENT.modals), subj = sSubject(sYoung);
  const [w, wEn] = sPick(m.duty ? SENT.duties : SENT.wants);
  const t = sPick(m.neg ? [['hoje', 'today'], ['esta noite', 'tonight'], ['este fim de semana', 'this weekend']] : m.duty ? [['hoje', 'today'], ['amanhã', 'tomorrow'], null] : [['este fim de semana', 'this weekend'], ['amanhã', 'tomorrow'], null]);
  if (t && (/viajar|aprender/.test(w) || (/cedo/.test(w) && t[0] === 'hoje') || (/noite/.test(t[0]) && /piquenique|campismo|piscina|zoo|ténis|vestido/.test(w)))) return null;
  return sLine(`${ptSV(subj, (m.neg ? 'não ' : '') + vForm(m.inf, 'pres', subj.p))} ${m.mid ? m.mid + ' ' : ''}${w}${t ? ' ' + t[0] : ''}`,
    `${subj.en} ${m.en[subj.p === 2 ? 1 : 0]} ${wEn}${t ? ' ' + t[1] : ''}`);
}
// "Quero ir ao cinema, mas tenho de trabalhar."
function sBusy() {
  const subj = sSubject(sYoung), [w, wEn] = sPick(SENT.wants), [d, dEn] = sPick(SENT.duties);
  if (/piano|Tailândia/.test(w) || (w === 'ir para casa' && /casa|jantar/.test(d)) || (w === 'descansar' && /ficar em casa/.test(d))) return null;
  const he = subj.p === 2 ? 1 : 0, h = enHe(subj);
  if (sChance(0.5)) return sLine(`${ptSV(subj, vForm('querer', 'pres', subj.p))} ${w}, mas ${vForm('ter', 'pres', subj.p)} de ${d}`, `${subj.en} ${['want to', 'wants to'][he]} ${wEn}, but ${h} ${['have to', 'has to'][he]} ${dEn}`);
  return sLine(`${ptSV(subj, 'não ' + vForm('poder', 'pres', subj.p))} ${w} porque ${vForm('ter', 'pres', subj.p)} de ${d}`, `${subj.en} can't ${wEn} because ${h} ${['have to', 'has to'][he]} ${dEn}`);
}
// Right now: "Estou a ler o jornal na sala de estar." and "O que é que estás a fazer?"
function sNow() {
  const me = SENT.people.find(x => x.kind === 'me'), ask = sChance(0.45);
  const subj = ask && sChance(0.5) ? me : sSubject();
  const a = sActivity({ tense: 'fut', subj, noTime: true, noCompanion: true });
  if (!a || /visitar|apanhar/.test(a.act.verb) || (a.obj[4] || {}).trip) return null;
  const where = a.place ? [' ' + ptPrepJoin('em', a.place), ' ' + a.place.en] : ['', ''];
  const obj = a.obj[0] ? [' ' + a.obj[0], ' ' + a.obj[1]] : ['', ''];
  const pt = `${vForm('estar', 'pres', subj.p)} a ${a.act.verb}${obj[0]}${where[0]}`, en = `${enBe(subj)} ${a.forms[3]}${obj[1]}${where[1]}`;
  if (!ask) return sLine(ptSV(subj, pt), `${subj.en} ${en}`);
  const who = askWho(subj);
  return [{ pt: '— ' + sQ('o que', who, vForm('estar', 'pres', who.p) + ' a fazer'), en: enTidy(`What ${who.be} ${who.en} doing?`) }, { pt: '— ' + sCap(pt) + '.', en: enTidy(sCap(`${enHe(subj)} ${en}`)) + '.' }];
}
// "De manhã estudei português e à tarde fui à piscina."
function sThen() {
  const subj = sSubject(sYoung), past = sChance(0.65);
  const one = () => {
    if (sChance(0.4)) {
      const d = sPick(SENT.destinations.filter(x => ['town', 'culture', 'shop'].includes(x.kind)));
      return { key: d.pt, pt: `${vForm('ir', past ? 'pret' : 'pres', subj.p)} ${ptPrepJoin('a', d)}`, en: past ? `went to ${d.en}` : `${enBe(subj)} going to ${d.en}` };
    }
    const a = sActivity({ tense: past ? 'past' : 'fut', subj, noTime: true, noCompanion: true });
    if (!a || /jantar|pequeno|apanhar|cereais|panquecas/.test(a.act.verb + a.obj[0]) || (a.obj[4] || {}).trip || a.act.verb === 'visitar') return null;
    return { key: a.act.verb, pt: [vForm(past ? a.act.verb : 'ir', past ? 'pret' : 'pres', subj.p), past ? '' : a.act.verb, a.obj[0]].filter(Boolean).join(' '), en: [past ? a.forms[2] : enBe(subj) + ' going to ' + a.forms[0], a.obj[1]].filter(Boolean).join(' ') };
  };
  const x = one(), y = one();
  if (!x || !y || x.key === y.key) return null;
  const S = ptSubj(subj), h = enHe(subj);
  const k = sPick(past ? ['parts', 'first', 'after'] : ['parts', 'first']);
  if (k === 'parts') return sLine(`${past ? 'ontem' : 'amanhã'} de manhã ${S ? S + ' ' : ''}${x.pt} e à tarde ${y.pt}`, `${past ? 'yesterday' : 'tomorrow'} morning ${subj.en} ${x.en} and in the afternoon ${h} ${y.en}`);
  if (k === 'first') return sLine(`primeiro ${S ? S + ' ' : ''}${x.pt} e depois ${y.pt}`, `first ${subj.en} ${x.en} and then ${h} ${y.en}`);
  return sLine(`${ptSV(subj, x.pt)} e, depois disso, ${y.pt}`, `${subj.en} ${x.en} and, after that, ${h} ${y.en}`);
}
// "A girafa é mais alta do que o cavalo." (do que o: than the)
function sCompare() {
  const [adj, en, one, list] = sPick(SENT.compare);
  const i = Math.floor(Math.random() * (list.length - 1)), j = i + 1 + Math.floor(Math.random() * (list.length - 1 - i));
  const [big, small] = [list[i], list[j]], art = big[0].split(' ')[0];
  const form = one ? adj : 'mais ' + ptAgree(adj, art === 'a' ? 'f' : 'm', false);
  // (Asked only of two of the same gender: "mais pesada" would give it away.)
  const two = shuffle([big, small]);
  if ((one || art === small[0].split(' ')[0]) && sChance(0.5)) return [{ pt: `— Qual é ${form}, ${two.map(x => x[0]).join(' ou ')}?`, en: `Which is ${en}, ${two.map(x => x[1]).join(' or ')}?` }, { pt: `— É ${big[0]}.`, en: sCap(big[1]) + '.' }];
  return sLine(`${big[0]} é ${form} do que ${small[0]}`, `${big[1]} is ${en} than ${small[1]}`);
}
// "Quando era criança, o Rui jogava futebol na rua."
function sChildhood() {
  const subj = sSubject(s => s.p !== 4), [inf, rest, en] = sPick(SENT.childhood);
  const neg = /^não /.test(inf), v = inf.replace(/^não /, '');
  const it = (neg ? 'não ' : '') + vForm(v, 'imp', subj.p) + ' ' + rest;
  const enV = neg ? "didn't " + en.replace(/^not /, '') : 'used to ' + en;
  if (subj.p === 3) return sLine(`quando éramos crianças, ${it}`, `when we were children, we ${enV}`);
  return sLine(`quando era criança, ${ptSV(subj, it)}`, `as a child, ${subj.en} ${enV}`);
}
// "A minha vizinha tem um gato preto."
function sPet() {
  const subj = sSubject(), [a, en, cols] = sPick(SENT.pets), c = sPick(cols);
  if (sChance(0.35)) return [{ pt: '— Tens animais de estimação?', en: 'Do you have any pets?' }, sPick([{ pt: `— Tenho. Tenho um ${a} ${c}.`, en: `Yes, I have. I have ${/^[aeiou]/.test(SENT.colourEn[c]) ? 'an' : 'a'} ${SENT.colourEn[c]} ${en}.` }, { pt: `— Não, mas gostava de ter um ${a}.`, en: `No, but I'd like to have a ${en}.` }])];
  return sLine(`${ptSV(subj, vForm('ter', 'pres', subj.p))} um ${a} ${ptAgree(c, 'm', false)}`, `${subj.en} ${subj.p === 2 ? 'has' : 'have'} ${/^[aeiou]/.test(SENT.colourEn[c]) ? 'an' : 'a'} ${SENT.colourEn[c]} ${en}`);
}
// "Quanto custa o vestido?" - "Custa quarenta euros."
function sPrice() {
  const [x, en, ps] = sPick(SENT.prices), n = sPick(ps);
  // The dearest price is dear; the cheapest isn't.
  const after = sChance(0.4) ? ['', ''] : n === ps[ps.length - 1] ? [' É muito caro!', " It's very expensive!"] : n === ps[0] ? [' Não é caro.', " It's not expensive."] : ['', ''];
  return [{ pt: `— Quanto custa ${x}?`, en: `How much is ${en}?` }, { pt: `— Custa ${LANG.belowThousand(n, false)} euros.${after[0].replace('caro', ptAgree('caro', /^a /.test(x) ? 'f' : 'm', false))}`, en: `It's ${n} euros.${after[1]}` }];
}
// "Nunca comi sushi." / "Já alguma vez comeste sushi?" - "Não, nunca."
function sNever() {
  const [inf, rest, en] = sPick(SENT.never), subj = sSubject(sYoung);
  if (sChance(0.5)) return [{ pt: `— Já alguma vez ${vForm(inf, 'pret', 1)} ${rest}?`, en: `Have you ever ${en}?` }, sPick([{ pt: '— Não, nunca.', en: 'No, never.' }, { pt: '— Já, muitas vezes!', en: 'Yes, lots of times!' }, { pt: '— Só uma vez.', en: 'Only once.' }])];
  return sLine(`${ptSV(subj, 'nunca ' + vForm(inf, 'pret', subj.p))} ${rest}`, `${subj.en} ${subj.p === 2 ? 'has' : 'have'} never ${en}`);
}
// "Queres ir ao cinema amanhã?" - "Não posso, tenho de trabalhar."
function sInvite() {
  const [w, en] = sPick(SENT.invites);
  const t = sPick([['amanhã', 'tomorrow'], ['no sábado', 'on Saturday'], ['no domingo', 'on Sunday'], ['este fim de semana', 'this weekend']]);
  const [d, dEn] = sPick(SENT.duties);
  const ans = sPick([['Quero, sim! A que horas?', "Yes, I'd love to! What time?"], ['Boa ideia!', 'Good idea!'], [`Não posso, tenho de ${d}.`, `I can't, I have to ${dEn}.`], [`Desculpa, mas tenho de ${d}.`, `Sorry, but I have to ${dEn}.`]]);
  return [{ pt: `— Queres ${w} ${t[0]}?`, en: `Do you want to ${en} ${t[1]}?` }, { pt: '— ' + ans[0], en: ans[1] }];
}
// Each kind of sentence with how often it comes up. The last few kinds are
// held back (25 Dec 2026, Andrew: "the same pattern, the same things over and
// over"), so one shape never follows itself.
const SENTENCE_PATTERNS = [[sAsk, 3], [sGive, 1.5], [sAlready, 1.2], [sActivity, 2.5], [sMotion, 2], [sQA, 3], [sRoutine, 1.2], [sJob, 1], [sDescribe, 1.5], [sWeather, 1], [sLikes, 1.5], [sOrder, 0.8], [sWhere, 0.8], [sOpening, 0.6],
  [sFeel, 1.5], [sModal, 1.5], [sBusy, 1.2], [sNow, 1.5], [sThen, 1.5], [sCompare, 1.2], [sChildhood, 1.2], [sPet, 1], [sPrice, 1], [sNever, 1], [sInvite, 1.5]];
const recentSentences = [], recentPatterns = [];
function generateSentence() {
  if (!SENT) return null;
  for (let tries = 0; tries < 40; tries++) {
    const kinds = SENTENCE_PATTERNS.filter(([f]) => !recentPatterns.includes(f));
    const total = kinds.reduce((a, p) => a + p[1], 0);
    let r = Math.random() * total, fn = kinds[0][0];
    for (const [f, w] of kinds) { if ((r -= w) < 0) { fn = f; break; } }
    let out;
    try { out = fn(); } catch (e) { out = null; }
    if (!out) continue;
    // "my friend (f)" is for the builder's cards; here it's just "my friend".
    const lines = (Array.isArray(out) ? out : [out]).map(l => ({ pt: l.pt, en: l.en.replace(/ \((m|f)\)/g, '') }));
    if (recentSentences.includes(lines[0].pt)) continue;
    recentSentences.push(lines[0].pt);
    if (recentSentences.length > 60) recentSentences.shift();
    recentPatterns.push(fn);
    if (recentPatterns.length > 5) recentPatterns.shift();
    return lines;
  }
  return null;
}
function renderSentence(elId) {
  const el = document.getElementById(elId || 'greeting-sentence');
  if (!el) return;
  const lines = generateSentence();
  if (!lines) { el.style.display = 'none'; return; }
  el.style.display = '';
  el.innerHTML = `<div class="greet-sentence-head"><span>${lines.length > 1 ? 'A short exchange' : 'A sentence'}</span>` +
    `<button type="button" class="greet-another" title="Another one" aria-label="Another sentence">↻</button></div>` +
    lines.map(l => `<div class="greet-line greet-sent" data-say="${escapeHtmlText(l.pt.replace(/^— /, ''))}"><div class="greet-pt">${escapeHtmlText(l.pt)}</div><div class="greet-en">${escapeHtmlText(l.en)}</div></div>`).join('');
  el.querySelector('.greet-another').onclick = () => renderSentence(el.id);
  el.querySelectorAll('.greet-sent').forEach(l => { l.onclick = () => speakTarget(l.dataset.say); });
}
