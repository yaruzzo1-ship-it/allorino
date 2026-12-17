// Schermata Oggi: da fare (task, promemoria e quote dei piani) per urgenza, moduli «Task» e «Piano di studio», ultime modifiche.
const COLORE_CAT = { Matematica: '--mat', 'Fisica classica': '--cla', 'Fisica moderna': '--mod', 'Astrofisica e cosmologia': '--astro', Informatica: '--inf', 'Tesi e tirocinio': '--tes' };
const colorePer = (corso) => `var(${COLORE_CAT[corso && corso.categoria] || '--tenue'})`;

const fo = { piano: false, data: '', ora: '', unita: 'Pagine', scadenzaEsame: true };
const GRUPPI = [['scaduti', 'Scaduti', 'r'], ['oggi', 'Oggi', 'a'], ['presto', 'Domani e dopodomani', 'g'], ['settimana', 'Entro i prossimi 7 giorni', 'b'], ['mese', 'Entro i prossimi 30 giorni', 'n']];

function giornoCorto(quando) {
  return new Date(giornoDi(quando) + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' });
}

const pillola = (voce, oggi) => pillolaQuando(voce.quando, oggi, voce.quando.length > 10 ? orario(voce.quando) : '');

// Una spunta resta visibile per ATTESA_MS (come in Nodino): la riga rimane lì, spuntata, e si può togliere.
const spuntaRecente = (o) => (o.azione === 'taskSpunta' || o.azione === 'segnalibro') && Date.now() - o.creata < ATTESA_MS;
let timerSpunte;

// Le cose da fare: solo task universitarie (con un corso) aperte con data, e la quota di oggi di ogni piano.
function vociDaFare() {
  // lo stato con tutte le modifiche tranne le spunte appena fatte: quelle voci restano in elenco, segnate `fatta`
  const s = applicaOperazioni(stato, coda.voci.filter((o) => !spuntaRecente(o)));
  const recenti = coda.voci.filter(spuntaRecente);
  const corso = (id) => s.corsi.find((c) => c.id === id);
  const voci = s.task.filter((t) => !t.fatto && t.quando && corso(t.corsoId)).map((t) => ({
    id: t.id, tipo: 'task', titolo: t.titolo, quando: t.quando, corso: corso(t.corsoId), task: t, nota: t.nota || '',
    fatta: recenti.find((o) => o.azione === 'taskSpunta' && o.corpo.id === t.id)?.id }));
  const quote = carica('quote', {}); // il segnalibro del mattino di ogni piano
  s.task.filter((t) => !t.fatto && t.unita && t.totale > 0 && corso(t.corsoId)).forEach((t) => {
    const r = quotaDelGiorno(t, s.oggi, quote[t.id]);
    quote[t.id] = r.base;
    const q = r.quota;
    if (q) voci.push({ id: 'q' + t.id, tipo: 'quota', titolo: `${t.titolo}: ${t.unita.toLowerCase()} ${num(q.da)}${q.a > q.da ? '-' + num(q.a) : ''}`, quando: s.oggi, corso: corso(t.corsoId), task: t, quota: q,
      fatta: recenti.find((o) => o.azione === 'segnalibro' && o.corpo.id === t.id && o.corpo.svolto >= q.a)?.id });
  });
  salva('quote', quote);
  // Esami e scadenze di studio (eventi di Notion): niente spunta, il corso si riconosce dal nome dopo «Esame: ».
  (s.esami || []).forEach((e) => {
    const k = s.corsi.find((c) => e.titolo.endsWith(`: ${c.nome}`));
    if (e.quando && giorniTra(s.oggi, giornoDi(e.quando)) >= 0 && !(k && (k.stato === 'Fatto' || k.anno === 'Triennale'))) voci.push({ id: e.id, tipo: 'esame', titolo: e.titolo, quando: e.quando, corso: k || null, etichetta: e.tipo });
  });
  return voci;
}

function riga(v, gruppo, oggi) {
  const spunta = () => {
    if (v.fatta) { // ripensamento: la spunta non è ancora partita
      coda.voci = coda.voci.filter((o) => o.id !== v.fatta);
      coda.storico = coda.storico.filter((o) => o.id !== v.fatta);
      salvaCoda();
      return ridisegna();
    }
    if (v.tipo === 'task') accoda('taskSpunta', { id: v.id, fatto: true }, `Spuntato: ${v.titolo}`);
    else accoda('segnalibro', { id: v.task.id, svolto: v.quota.a }, `Segnalibro: ${v.task.titolo}`);
  };
  const modifica = () => (v.tipo === 'quota' ? apriSegnalibro(v.task) : apriModifica({ id: v.id, azione: v.tipo === 'task' ? 'taskModifica' : null, titolo: v.titolo, quando: v.quando, nota: v.nota, elimina: false }));
  const pill = h('span', { class: `sc ${GRUPPI.find((x) => x[0] === gruppo)[2]}` }, pillola(v, oggi));
  if (v.tipo === 'esame') { // evento: senza spunta, non si modifica da qui
    return h('li', { class: 'esame' }, h('span', { class: 'tondo' }),
      h('span', { class: 'voce' }, h('span', { class: 't' }, v.titolo),
        h('small', {}, h('i', { class: 'area', style: `background:${colorePer(v.corso)}` }), v.etichetta === 'Esame' ? 'Esame' : 'Scadenza di studio')), pill,
      h('button', { type: 'button', class: 'cestino-pic', 'aria-label': `Elimina la data: ${v.titolo}`,
        onclick: () => accoda('esameElimina', { id: v.id, ...(v.corso && v.corso.dataEsame === giornoDi(v.quando) && { corsoId: v.corso.id }) }, `Eliminata la data: ${v.titolo}`) }, icona(CESTINO)));
  }
  return h('li', { class: v.fatta ? 'fatta' : '' },
    h('button', { class: 'tondo', type: 'button', 'aria-label': v.fatta ? 'Togli la spunta' : 'Segna fatto', 'aria-pressed': !!v.fatta, onclick: spunta }, icona(CERCHIO)),
    h('button', { class: 'voce', type: 'button', onclick: modifica },
      h('span', { class: 't' }, v.titolo),
      h('small', {}, h('i', { class: 'area', style: `background:${colorePer(v.corso)}` }), v.corso.nome)),
    h('span', { class: 'quando' }, v.nota ? h('span', { class: 'nota-ic', role: 'img', 'aria-label': 'Ha una nota' }, icona(NOTA)) : null, pill));
}

// Finestra per cambiare titolo, data e ora (e, dai Corsi, eliminare il task).
function apriModifica({ id, azione, titolo, quando, nota = '', elimina }) {
  const d = h('dialog', { id: 'modifica' });
  const n = h('textarea', { 'aria-label': 'Nota', maxlength: 500, rows: 2, placeholder: 'Nota (facoltativa)' });
  n.value = nota;
  n.addEventListener('input', () => adattaNota(n));
  const t = h('input', { value: titolo, 'aria-label': 'Titolo', maxlength: 200 });
  const g = h('input', { type: 'date', value: quando ? giornoDi(quando) : '', 'aria-label': 'Data' });
  const o = h('input', { type: 'time', value: quando && quando.length > 10 ? orario(quando) : '', 'aria-label': 'Ora' });
  const chiudi = () => { d.close(); d.remove(); };
  d.append(h('form', { onsubmit: (e) => e.preventDefault() },
    h('label', {}, 'Titolo', t), h('div', { class: 'scelta data-ora' }, g, o),
    azione ? h('label', {}, 'Nota', n) : null,
    azione ? null : h('p', { class: 'tenue' }, 'Per cambiare un promemoria usa Nodino.'),
    h('div', { class: 'scelta' },
      azione ? h('button', { type: 'button', class: 'grande', style: 'margin:0;min-height:44px', onclick: () => {
        if (!t.value.trim()) return;
        const nuova = n.value.replace(/[\r\n]+/g, ' ').trim();
        accoda(azione, { id, titolo: t.value.trim(), quando: quandoDa(g.value, o.value), ...(nuova !== nota.trim() && { nota: nuova }) }, `Modificato: ${t.value.trim()}`);
        chiudi();
      } }, 'Salva') : null,
      elimina ? h('button', { type: 'button', class: 'cestino', 'aria-label': 'Elimina il task', onclick: () => { accoda('taskElimina', { id }, `Eliminato: ${titolo}`); chiudi(); } }, icona(CESTINO)) : null,
      h('button', { type: 'button', onclick: chiudi }, 'Chiudi'))));
  apriFinestra(d);
  adattaNota(n);
}

function apriSegnalibro(task) {
  const d = h('dialog', { id: 'modifica' });
  const n = h('input', { type: 'number', value: task.svolto, min: 0, max: task.totale, step: passoDi(task.unita), 'aria-label': 'A che punto sei' });
  const chiudi = () => { d.close(); d.remove(); };
  d.append(h('form', { onsubmit: (e) => e.preventDefault() }, h('label', {}, `${task.titolo}: a che punto sei (di ${num(task.totale)})`, n),
    h('div', { class: 'scelta' }, h('button', { type: 'button', class: 'grande', style: 'margin:0;min-height:44px', onclick: () => { accoda('segnalibro', { id: task.id, svolto: Number(n.value) }, `Segnalibro: ${task.titolo}`); chiudi(); } }, 'Salva'),
      h('button', { type: 'button', onclick: chiudi }, 'Chiudi'))));
  apriFinestra(d);
}

// «Ultime modifiche» in fondo alla pagina, con un solo «Annulla ultimo».
function disegnaUltime(radice) {
  const ultime = coda.ultime(5);
  const possibile = coda.voci.length > 0;
  radice.replaceChildren(
    h('div', { class: 'testa-ult' }, h('h2', {}, 'Ultime modifiche'),
      h('button', { type: 'button', disabled: !possibile, onclick: annullaUltimo }, '↶ Annulla ultimo')),
    h('ul', {}, ultime.map((o) => h('li', {}, h('span', {}, o.descrizione)))),
    ultime.length ? null : h('p', { class: 'vuoto' }, 'Niente ancora.'));
}

function ingrandisci(src) {
  const v = h('div', { class: 'ingrandita' }, h('button', { type: 'button', onclick: () => v.remove() }, 'Chiudi'), h('img', { src, alt: '' }));
  document.body.append(v);
}

function selezionaCorso(sel, corsi, vuoto = 'Nessun corso') {
  const valore = sel.value;
  const elenco = corsi.filter((c) => c.anno !== 'Triennale' && c.stato !== 'Fatto');
  sel.replaceChildren(h('option', { value: '' }, vuoto), ...elenco.map((c) => h('option', { value: c.id }, c.nome)));
  sel.value = elenco.some((c) => c.id === valore) ? valore : '';
}

function iniziaOggi() {
  const radice = $('s-oggi');
  const scelta = (elenco, attiva, su) => h('div', { class: 'scelta', role: 'group' }, elenco.map(([val, testo]) =>
    h('button', { type: 'button', 'aria-pressed': val === attiva(), onclick: (e) => { su(val); e.currentTarget.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget && val === attiva())); } }, testo)));

  const titolo = h('input', { id: 't-titolo', placeholder: 'Per esempio: schemi del capitolo 4', maxlength: 200, 'aria-label': 'Titolo' });
  const corso = h('select', { id: 't-corso', 'aria-label': 'Corso' });
  const data = h('input', { type: 'date', id: 't-data', 'aria-label': 'Data' });
  const ora = h('input', { type: 'time', id: 't-ora', 'aria-label': 'Ora' });
  const fasce = h('div', { class: 'scelta fasce', role: 'group', 'aria-label': 'Fascia oraria', hidden: true });
  const evidenzia = () => rapide.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', data.value === piuGiorni(giornoLocale(new Date()), Number(b.dataset.n))));
  const rapide = h('div', { class: 'scelta', role: 'group', 'aria-label': 'Date rapide' }, [['Oggi', 0], ['Domani', 1], ['+3 giorni', 3], ['+7 giorni', 7]].map(([t, n]) =>
    h('button', { type: 'button', 'data-n': n, 'aria-pressed': false, onclick: () => { data.value = piuGiorni(giornoLocale(new Date()), n); fasce.hidden = false; evidenzia(); } }, t)));
  data.addEventListener('input', () => { fasce.hidden = !data.value; evidenzia(); });
  Object.entries(FASCE).forEach(([nome, hh]) => fasce.append(h('button', { type: 'button', 'aria-pressed': false, onclick: (e) => {
    const attiva = ora.value === hh;
    ora.value = attiva ? '' : hh;
    fasce.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget && !attiva));
  } }, nome, h('small', {}, hh.replace(/^0/, '')))));

  const formTask = h('div', { id: 'form-task' },
    h('section', { class: 'blocco' }, h('h2', {}, 'Cosa'), titolo),
    h('section', { class: 'blocco' }, h('h2', {}, 'Corso'), corso),
    h('section', { class: 'blocco' }, h('h2', {}, 'Quando'), h('div', { class: 'scelta', style: 'margin-top:0' }, data, ora), rapide, fasce),
    h('button', { class: 'grande', type: 'button', onclick: () => {
      if (!titolo.value.trim()) return mostraErrore('Scrivi cosa devi fare.');
      if (!corso.value) return mostraErrore('Scegli il corso: qui ci sono solo task universitarie.');
      mostraErrore('');
      accoda('taskCrea', { id: nuovoId(), titolo: titolo.value.trim(), corsoId: corso.value, quando: quandoDa(data.value, ora.value) }, `Aggiunto: ${titolo.value.trim()}`);
      titolo.value = '';
    } }, 'Aggiungi il task'));

  // piano di studio
  const pTitolo = h('input', { id: 'p-titolo', placeholder: 'Che cosa studi', maxlength: 200, 'aria-label': 'Che cosa studi' });
  const pCorso = h('select', { id: 'p-corso', 'aria-label': 'Corso' });
  const campo = (nome, id, valore) => h('label', { class: 'cam' }, nome, h('input', { type: 'number', id, min: 0, step: 0.5, value: valore })); // mezzi solo per i capitoli: li controlla calcola()
  const pDa = campo('Da', 'p-da', 1), pA = campo('Fino a', 'p-a', ''), pSei = campo('Sei a', 'p-sei', '');
  const pScad = h('input', { type: 'date', id: 'p-scad', 'aria-label': 'Un\'altra data', hidden: true });
  const quota = h('div', { class: 'quota', role: 'status', hidden: true });
  const calcola = () => {
    const corsoSel = vista().corsi.find((c) => c.id === pCorso.value);
    const scadenza = pScad.hidden ? (corsoSel && corsoSel.dataEsame) || '' : pScad.value;
    const totale = Number(pA.querySelector('input').value), sei = pSei.querySelector('input').value;
    const svolto = sei !== '' ? Number(sei) : Number(pDa.querySelector('input').value || 1) - 1;
    const passo = passoDi(fo.unita);
    const q = totale > 0 ? quotaOggi({ svolto, totale, scadenza, oggi: vista().oggi, passo }) : null;
    quota.hidden = !q;
    if (q) { // anteprima: l'obiettivo, la quota di oggi e una tacca per sessione (la prima, oggi, è colorata)
      const sessioni = pianoGiorni({ svolto, totale, scadenza, oggi: vista().oggi, giorni: {}, passo }).length || 1;
      const entro = scadenza && scadenza > vista().oggi ? `entro il ${giornoLungo(scadenza)}` : 'oggi';
      quota.replaceChildren(h('b', {}, `Obiettivo: ${num(q.restano)} ${fo.unita.toLowerCase()} ${entro} (${q.giorni} ${q.giorni === 1 ? 'giorno' : 'giorni'})`),
        h('span', { class: 'oggi-q' }, `Oggi: ${fo.unita.toLowerCase()} ${num(q.da)}${q.a > q.da ? '-' + num(q.a) : ''}`),
        h('div', { class: 'blocchetti sessioni', style: 'display:flex;--c:var(--accento)', 'aria-hidden': 'true' }, Array.from({ length: Math.min(sessioni, 40) }, (_, i) => h('i', { class: i === 0 ? 'p' : '' }))),
        h('span', { class: 'sessioni-n' }, `${sessioni} ${sessioni === 1 ? 'sessione' : 'sessioni'}`));
    }
    return { totale, svolto, scadenza, passo };
  };
  const unita = scelta(UNITA_PIANO.map((u) => [u, u]), () => fo.unita, (u) => { fo.unita = u; calcola(); });
  const scad = scelta([['esame', 'Alla data d\'esame/scadenza'], ['altra', 'Un\'altra data']], () => (pScad.hidden ? 'esame' : 'altra'), (v) => { pScad.hidden = v === 'esame'; calcola(); });
  scad.firstElementChild.classList.add('minore'); // «Alla data d'esame/scadenza» leggermente più piccolo di «Un'altra data»
  [pDa, pA, pSei].forEach((c) => c.addEventListener('input', calcola));
  [pCorso, pScad].forEach((c) => c.addEventListener('change', calcola));
  const formPiano = h('div', { id: 'form-piano', hidden: true },
    h('section', { class: 'blocco' }, h('h2', {}, 'Corso'), pCorso, h('div', { style: 'margin-top:8px' }, pTitolo)),
    h('section', { class: 'blocco' }, h('h2', {}, 'Quanto c\'è da fare'), unita, h('div', { class: 'scelta' }, pDa, pA, pSei)),
    h('section', { class: 'blocco' }, h('h2', {}, 'Entro quando'), scad, h('div', { style: 'margin-top:8px' }, pScad)),
    quota,
    h('button', { class: 'grande', type: 'button', onclick: () => {
      const { totale, svolto, scadenza, passo } = calcola();
      if (!pTitolo.value.trim()) return mostraErrore('Scrivi che cosa studi.');
      if (!pCorso.value) return mostraErrore('Scegli il corso.');
      if (Math.round(totale / passo) !== totale / passo || Math.round(svolto / passo) !== svolto / passo) return mostraErrore(`Per ${fo.unita.toLowerCase()} servono numeri ${passo === 1 ? 'interi' : 'interi o con mezzo (2,5)'}.`);
      if (!(totale > 0) || svolto >= totale) return mostraErrore('Controlla i numeri: il lavoro da fare deve essere più grande del punto a cui sei.');
      mostraErrore('');
      accoda('pianoCrea', { id: nuovoId(), titolo: pTitolo.value.trim(), corsoId: pCorso.value, unita: fo.unita, totale, svolto, scadenza: pScad.hidden ? '' : scadenza }, `Piano: ${pTitolo.value.trim()}`);
      pTitolo.value = '';
    } }, 'Crea il piano'));

  const tipo = h('div', { class: 'scelta', role: 'group', 'aria-label': 'Cosa aggiungi', style: 'margin-top:12px' },
    h('button', { type: 'button', 'aria-pressed': false, onclick: (e) => cambia(true, e.currentTarget) }, 'Piano di studio'),
    h('button', { type: 'button', 'aria-pressed': true, onclick: (e) => cambia(false, e.currentTarget) }, 'Task'));
  const cambia = (piano, bottone) => {
    fo.piano = piano;
    tipo.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === bottone));
    $('form-task').hidden = piano; $('form-piano').hidden = !piano;
    if (piano) calcola();
  };

  radice.append(
    h('details', { class: 'dafare', id: 'dafare', open: true }, h('summary', { id: 'sommario' }, 'Da fare'), h('div', { id: 'gruppi' })),
    h('div', { id: 'moduli' }, tipo, formTask, formPiano),
    h('section', { class: 'ultime', id: 'ultime-oggi', 'aria-label': 'Ultime modifiche' }));
}
const UNITA_PIANO = ['Pagine', 'Esercizi', 'Documenti', 'Capitoli'];

function disegnaOggi() {
  const s = vista();
  if (!s) { $('gruppi').replaceChildren(h('p', { class: 'vuoto' }, 'Apri le impostazioni e inserisci indirizzo e chiave dello script. Per provare l\'app scrivi «demo» come indirizzo.')); return; }
  const g = gruppiUrgenza(vociDaFare(), s.oggi);
  clearTimeout(timerSpunte);
  const scadenze = coda.voci.filter(spuntaRecente).map((o) => o.creata + ATTESA_MS - Date.now());
  if (scadenze.length) timerSpunte = setTimeout(ridisegna, Math.min(...scadenze) + 50); // poi la voce spuntata sparisce
  $('sommario').replaceChildren('Da fare', ...GRUPPI.map(([k, , c]) => (g[k].length ? h('span', { class: `cn ${c}` }, g[k].length) : null)));
  const vuoti = GRUPPI.every(([k]) => !g[k].length);
  $('gruppi').replaceChildren(vuoti ? h('p', { class: 'vuoto' }, 'Niente da fare nei prossimi 30 giorni.') : null,
    ...GRUPPI.filter(([k]) => g[k].length).flatMap(([k, nome, c]) => [
      h('h2', { class: `gr ${c}` }, nome, h('span', { class: 'n' }, g[k].length)),
      h('ul', { class: 'lista' }, g[k].map((v) => riga(v, k, s.oggi))),
    ]));
  selezionaCorso($('t-corso'), s.corsi, 'Scegli il corso');
  selezionaCorso($('p-corso'), s.corsi, 'Scegli il corso');
  disegnaUltime($('ultime-oggi'));
}
