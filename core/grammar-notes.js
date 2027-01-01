// The core: the grammar page - the joined-up words drill, a card for each note
// (DRILL_GRAMMAR.notes: [{ id, title, html, drill }]), and the pattern tables
// (APP.grammarTables(): [{ id, title, html }]) - and the page a note, a table
// or a verb's own table opens on. Portuguese's until 1 Jan 2027.

let grammarNoteBack = 'grammar';
function grammarTables() { return APP.grammarTables ? APP.grammarTables() : []; }
function showGrammarScreen() {
  const list = document.getElementById('grammar-note-list');
  if (list) {
    list.innerHTML = '';
    GRAMMAR.notes.forEach(n => {
      const card = document.createElement('div');
      card.className = 'vocab-ref-card';
      card.innerHTML = `<span>${escapeHtmlText(n.title)}</span><span class="vocab-ref-arrow">→</span>`;
      card.onclick = () => showGrammarNote(n.id);
      list.appendChild(card);
    });
  }
  const tlist = document.getElementById('grammar-table-list');
  if (tlist) {
    tlist.innerHTML = '';
    grammarTables().forEach(n => {
      const card = document.createElement('div');
      card.className = 'vocab-ref-card';
      card.innerHTML = `<span>${escapeHtmlText(n.title)}</span><span class="vocab-ref-arrow">→</span>`;
      card.onclick = () => showGrammarNote(n.id);
      tlist.appendChild(card);
    });
  }
  // Left out where the app has none.
  const show = (id, on) => { const el = document.getElementById(id); if (el && !on) el.style.display = 'none'; };
  show('contraction-card', GRAMMAR.contractions.length);
  ['grammar-type-card', 'grammar-say-card', 'grammar-drills-end'].forEach(id => show(id, GRAMMAR.contractions.length || GRAMMAR.verbs.length));
  ['grammar-tables-line', 'grammar-tables-head'].forEach(id => show(id, grammarTables().length));
  setupCatBar(document.getElementById('contraction-swatch'), getCategoryBandCounts(GRAMMAR.contractions.map(contractionItem)));
  syncGrammarControls();
  showScreen('grammar');
}
function syncGrammarControls() {
  const typeCard = document.getElementById('grammar-type-card');
  if (typeCard) {
    typeCard.classList.toggle('selected', !!appSettings.grammarType);
    typeCard.classList.toggle('disabled', !!appSettings.grammarSay);
  }
  const sayCard = document.getElementById('grammar-say-card');
  if (sayCard) sayCard.classList.toggle('selected', !!appSettings.grammarSay);
}
function showGrammarNote(id) {
  const n = GRAMMAR.notes.find(x => x.id === id) || grammarTables().find(x => x.id === id);
  if (!n) return;
  grammarNoteBack = 'grammar';
  document.getElementById('grammar-note-title').textContent = n.title;
  document.getElementById('grammar-note-body').innerHTML = n.html;
  const drillBtn = document.getElementById('grammar-note-drill-btn');
  if (n.drill) {
    drillBtn.style.display = '';
    drillBtn.textContent = n.drill.type === 'contractions' ? tx('grammar.drillContractions') : tx('grammar.drillForms');
    drillBtn.onclick = () => {
      if (n.drill.type === 'contractions') startContractionDrill('grammar-note');
      else {
        const verbs = n.drill.verbs ? GRAMMAR.verbs.filter(v => n.drill.verbs.includes(v.inf)) : GRAMMAR.verbs;
        startVerbDrill(verbs, n.drill.tenses, 'grammar-note');
      }
    };
  } else drillBtn.style.display = 'none';
  showScreen('grammar-note');
}
function showVerbTable(inf) {
  const v = VERB_BY_INF[inf];
  if (!v) return;
  grammarNoteBack = 'verbs';
  document.getElementById('grammar-note-title').textContent = v.inf + ' — ' + v.en[0];
  let html = '';
  verbTenses(v).forEach(t => {
    const tense = TENSE_BY_KEY[t];
    html += `<h3 class="gtable-head">${escapeHtmlText(tense.label)} <span>${escapeHtmlText(tense.hint)}</span></h3><table class="gtable">`;
    GRAMMAR.persons.forEach((person, p) => {
      const { form, alt } = conjugate(v, t, p);
      html += `<tr class="gtable-say" data-say="${escapeHtmlText(verbSaid(p, form))}"><td>${escapeHtmlText(person.pt)}</td><td><b>${escapeHtmlText(form)}</b>${alt.length ? ' / ' + escapeHtmlText(alt.join(' / ')) : ''}</td><td class="gtable-en">${escapeHtmlText(verbEnglish(v, t, p))}</td></tr>`;
    });
    html += '</table>';
    if (v.notes && v.notes[t]) html += `<p class="gtable-note">${escapeHtmlText(v.notes[t])}</p>`;
  });
  const body = document.getElementById('grammar-note-body');
  body.innerHTML = `<p class="gtable-note">${tx('grammar.tapRow')}</p>` + html;
  body.querySelectorAll('.gtable-say').forEach(row => { row.onclick = () => speakTarget(row.dataset.say); });
  const drillBtn = document.getElementById('grammar-note-drill-btn');
  drillBtn.style.display = '';
  drillBtn.textContent = tx('grammar.drillVerb', { verb: v.inf });
  drillBtn.onclick = () => startVerbDrill([v], currentVerbTenses(), 'verbs');
  showScreen('grammar-note');
}
