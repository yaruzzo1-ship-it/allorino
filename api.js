// Collegamento con lo script Google, coda delle modifiche (30 secondi per annullare) e stato mostrato. Aiuti per il DOM in fondo.
const carica = (nome, se) => { try { return JSON.parse(localStorage.getItem('allorino.' + nome)) ?? se; } catch { return se; } };
const salva = (nome, valore) => localStorage.setItem('allorino.' + nome, JSON.stringify(valore));
const config = () => (/[?&]demo/.test(location.search) ? { url: 'demo', chiave: 'x' } : carica('config', {})); // ?demo prova l'app senza Notion

let stato = carica('stato', null); // l'ultima risposta di «stato»
let grafici = carica('grafici', null); // l'ultima risposta di «grafici»
const coda = new Coda();
coda.voci = carica('coda', []);
coda.storico = carica('storico', []);
let ridisegna = () => {}; // lo imposta app.js
let inviando = false;

const vista = () => applicaOperazioni(stato, coda.voci);
const salvaCoda = () => { salva('coda', coda.voci); salva('storico', coda.storico.slice(0, 20)); };

function mostraErrore(testo) {
  const e = document.getElementById('errore');
  e.textContent = testo;
  e.hidden = !testo;
}

// Una modifica: si vede subito, parte dopo 30 secondi (o uscendo dall'app) e si annulla finché non è partita.
// `gruppo` lega le operazioni di uno stesso gesto: «Annulla ultimo» le annulla insieme.
function accoda(azione, corpo, descrizione, gruppo) {
  coda.aggiungi({ azione, corpo, descrizione, gruppo }, Date.now());
  salvaCoda();
  ridisegna();
}

function annullaUltimo() {
  const v = coda.annullaUltimo();
  salvaCoda();
  ridisegna();
  return v;
}

async function api(azione, corpo = {}, subito = false) {
  const c = config();
  if (c.url === 'demo') return demo(azione, corpo);
  const r = await fetch(c.url, {
    method: 'POST',
    body: JSON.stringify({ chiave: c.chiave, azione, ...corpo }), // niente intestazioni: Apps Script non fa il preflight
    keepalive: subito,
    signal: AbortSignal.timeout(30000),
  });
  return r.json();
}

async function invia(subito = false) {
  if (inviando || !config().url) return;
  inviando = true;
  let spedite = 0;
  try {
    for (const op of subito ? coda.tutte() : coda.pronte(Date.now())) {
      const r = await api(op.azione, op.corpo, subito);
      if (r.errore === 'chiave') { mostraErrore('Chiave errata: controlla le impostazioni.'); break; }
      if (r.riprova) { mostraErrore(`Lo script è occupato, riprovo tra poco (${String(r.errore || '').slice(0, 120)}).`); break; } // la modifica resta in coda
      if (!r.ok) mostraErrore(`Non salvato: ${op.descrizione}. ${r.errore}`);
      coda.inviate([op.id]); // salvata o rifiutata: in tutti e due i casi non si riprova
      if (op.azione === 'pianoCrea' && r.id) rinominaPiano(op.corpo.id, r.id);
      salvaCoda();
      spedite++;
    }
    if (spedite) await aggiorna();
  } catch (err) {
    mostraErrore('Non riesco a raggiungere lo script. Riprovo tra poco.'); // le modifiche restano in coda
  } finally {
    inviando = false;
  }
}

async function aggiorna() {
  if (!config().url) return;
  const r = await api('stato');
  if (r.ok) { stato = r; salva('stato', r); mostraErrore(''); ridisegna(); }
  else if (r.errore === 'chiave') mostraErrore('Chiave errata: controlla le impostazioni.');
  else mostraErrore('Errore dello script: ' + r.errore);
}

async function aggiornaGrafici() {
  if (!config().url) return;
  const r = await api('grafici');
  if (r.ok) { grafici = r; salva('grafici', r); ridisegna(); }
}

// ---- prova senza Notion: nelle impostazioni scrivi «demo» come indirizzo. I dati stanno in memoria.
let statoDemo = null;
function demo(azione, corpo) {
  const oggi = giornoLocale(new Date());
  if (!statoDemo) {
    const c = (n, nome, categoria, extra) => ({ id: `00000000-0000-4000-8000-00000000000${n}`, nome, categoria, anno: '2° anno', stato: 'Studio in corso', n, drive: 'https://drive.google.com', dataEsame: '', tipoData: '', ...extra });
    const t = (n, titolo, corsoId, quando, extra) => ({ id: `00000000-0000-4000-8000-0000000001${n}`, titolo, corsoId, quando, unita: '', totale: 0, svolto: 0, fatto: false, giorni: {}, ...extra });
    statoDemo = { ok: true, oggi, corsi: [c(1, 'Radiation and Detectors', 'Fisica moderna'), c(2, 'Statistical Physics I', 'Fisica moderna', { dataEsame: piuGiorni(oggi, 19), tipoData: 'Esame' }), c(3, 'Computational Astrophysics', 'Astrofisica e cosmologia', { dataEsame: piuGiorni(oggi, 6), tipoData: 'Scadenza di studio' }),
        c(4, 'Applied Statistics', 'Matematica', { stato: 'Fatto', voto: 28 }), c(5, '[T] Analisi 1', 'Matematica', { anno: 'Triennale', stato: 'Fatto' })],
      task: [t(1, 'Consegnare esercizi', '00000000-0000-4000-8000-000000000001', piuGiorni(oggi, -1), { nota: 'Portare anche la relazione stampata, il prof vuole la copia cartacea firmata. Controllare i numeri del terzo esercizio prima di consegnare e chiedere conferma della data di ricevimento.' }), t(2, 'Transizioni di fase', '00000000-0000-4000-8000-000000000002', piuGiorni(oggi, 19), { unita: 'Pagine', totale: 210, svolto: 150, inizio: 100 }), t(7, 'Relazione di laboratorio', '00000000-0000-4000-8000-000000000001', piuGiorni(oggi, 21)), t(3, 'Ripasso Feynman', '00000000-0000-4000-8000-000000000001', piuGiorni(oggi, 3)),
        t(4, 'Studio dei capitoli', '00000000-0000-4000-8000-000000000001', piuGiorni(oggi, 4), { unita: 'Capitoli', totale: 7, svolto: 1.5 }), t(8, 'Esercizi del Leo', '00000000-0000-4000-8000-000000000001', piuGiorni(oggi, 9), { unita: 'Esercizi', totale: 30, svolto: 0 }),
        t(5, 'Mandare la mail', '00000000-0000-4000-8000-000000000001', piuGiorni(oggi, -2), { fatto: true, modificata: new Date(Date.now() - 2 * 86400000).toISOString() }),
        t(6, 'Vecchia consegna', '00000000-0000-4000-8000-000000000001', piuGiorni(oggi, -12), { fatto: true, modificata: new Date(Date.now() - 10 * 86400000).toISOString() })],
      promemoria: [{ id: '00000000-0000-4000-8000-000000000201', titolo: 'Prenotare l\'aula studio', quando: `${oggi}T18:00:00+01:00`, fatto: false }], sessioni: [],
      esami: [{ id: '00000000-0000-4000-8000-000000000301', titolo: 'Esame: Statistical Physics I', quando: piuGiorni(oggi, 4), tipo: 'Esame' }] };
  }
  if (azione === 'stato') return JSON.parse(JSON.stringify(statoDemo));
  if (azione === 'grafici') return { ok: true, aggiornati: 'demo', immagini: [], stato: { minuti_fino_a_ieri: 6600, serie_fino_a_ieri: 12, record: 31, ore_categoria: {} } };
  statoDemo = { ...applicaOperazioni(statoDemo, [{ azione, corpo }]), ok: true };
  return { ok: true };
}

// ---- DOM
const $ = (id) => document.getElementById(id);
function h(tag, attrs = {}, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? (k.startsWith('aria-') ? 'true' : '') : v);
  }
  e.append(...figli.flat().filter((f) => f != null && f !== false));
  return e;
}
const CERCHIO = '<svg viewBox="0 0 11 11"><path d="M10 1.5h1v1h-1zM9 2.5h2v1h-2zM8 3.5h2v1h-2zM0 4.5h1v1h-1zM7 4.5h2v1h-2zM0 5.5h2v1h-2zM6 5.5h2v1h-2zM1 6.5h2v1h-2zM5 6.5h2v1h-2zM2 7.5h4v1h-4zM3 8.5h2v1h-2z"/></svg>';
// Icone a tratto (i simboli stanno in index.html): pennino = modifica, cestino = elimina, foglietto = c'è una nota, più = aggiungi.
const icona_ = (id) => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
const PENNA = icona_('penna'), CESTINO = icona_('cestino'), NOTA = icona_('nota'), PIU = icona_('piu'), CALENDARIO = icona_('calendario');
// Icone disegnate punto per punto: ogni lettera è un colore di `tinte`, il punto è vuoto.
const aPixel = (righe, tinte = { '#': 'currentColor' }) => `<svg class="i" aria-hidden="true" viewBox="0 0 ${righe[0].length} ${righe.length}">${Object.entries(tinte).map(([k, c]) =>
  `<path fill="${c}" d="${righe.flatMap((r, y) => [...r].map((p, x) => (p === k ? `M${x} ${y}h1v1h-1z` : ''))).join('')}"/>`).join('')}</svg>`;
const BUSTA = aPixel(['#############', '##.........##', '#.#.......#.#', '#..#.....#..#', '#...#...#...#', '#....###....#', '#...........#', '#...........#', '#############']);
const ACCESO = aPixel(['.....#.....', '.....#.....', '..##.#.##..', '.##..#..##.', '.#...#...#.', '##.......##', '##.......##', '.#.......#.', '.##.....##.', '..#######..', '...#####...']);
// Il triangolo di Google Drive nei toni verdi di Corsi: verde, giallo e chiaro al posto di verde, giallo e blu.
const DRIVE = aPixel(['......vgggggg......', '.....vvggggggg.....', '.....vvvgggggg.....', '....vvvvggggggg....', '....vvvvvgggggg....', '...vvvvvvggggggg...', '...vvvvvv.gggggg...', '..vvvvvv...gggggg..', '..vvvvvv...gggggg..',
  '.vvvvvv.....gggggg.', 'vvvvvvv.....ggggggg', 'vvvvvvbbbbbbbbbbbbb', '.vvvvvbbbbbbbbbbbb.', '.vvvvbbbbbbbbbbbbb.', '..vvvbbbbbbbbbbbb..', '..vvbbbbbbbbbbbbb..', '...bbbbbbbbbbbbb...'], { v: 'var(--t2)', g: 'var(--t6)', b: 'var(--t4)' });
// Il tocco dell'e-learning (Moodle) e l'omino con la T di Teams, anche loro nei toni di Corsi.
const TOCCO = aPixel(['.......g.......', '.....ggggg.....', '...ggggggggg...', '.ggggggggggggg.', 'ggggggggggggggg', '.ggggggggggggg.', '...ggggggggg..b', '...v.ggggg.v..b', '...vvv.g.vvv..b', '...vvvvvvvvv.bb', '....vvvvvvv..bb'], { v: 'var(--t2)', g: 'var(--t6)', b: 'var(--t4)' });
const TEAMS = aPixel(['.........gg....', '........gggg...', '........gggg.vv', 'bbbbbbbb.gg..vv', 'b......b.......', 'bbb..bbbgggg.vv', 'bbb..bbbggggvvv', 'bbb..bbbggggvvv', 'bbb..bbbggggvv.', 'bbbbbbbbgggg...', '....gggggg.....'], { v: 'var(--t2)', g: 'var(--t6)', b: 'var(--t4)' });
// Il palazzo dell'università (pagina del corso di laurea) e il foglio del curriculum: foto, nome e righe.
const ATENEO = aPixel(['......g......', '....ggggg....', '..ggggggggg..', 'ggggggggggggg', '.............', '.bb..bb..bb..', '.bb..bb..bb..', '.bb..bb..bb..', '.bb..bb..bb..', 'vvvvvvvvvvvvv', 'vvvvvvvvvvvvv'], { v: 'var(--t2)', g: 'var(--t6)', b: 'var(--t4)' });
const CURRICULUM = aPixel(['bbbbbbbbbbb..', 'bbbbbbbbbbbb.', 'bbvvvbbbbbbbb', 'bbvvvbvvvvvbb', 'bbvvvbbbbbbbb', 'bvvvvvbvvvvbb', 'bbbbbbbbbbbbb', 'bvvvvvvvvvvbb', 'bbbbbbbbbbbbb', 'bvvvvvvvvbbbb', 'bbbbbbbbbbbbb', 'bvvvvvvvvvvbb', 'bbbbbbbbbbbbb', 'bvvvvvvbbbbbb', 'bbbbbbbbbbbbb'], { v: 'var(--t1)', b: 'var(--t4)' });
const icona = (html) => { const s = document.createElement('span'); s.innerHTML = html; return s.firstChild; };
// Una finestra aperta senza dare il fuoco a nessun campo: la tastiera del telefono non deve comparire da sola.
function apriFinestra(d) {
  d.setAttribute('tabindex', '-1');
  d.setAttribute('autofocus', '');
  if (!d.isConnected) document.body.append(d);
  d.showModal();
  d.focus({ preventScroll: true }); // il fuoco va alla finestra, non al primo campo
}
// La nota è un campo che cresce con il testo fino a un tetto, poi scorre: la finestra non si rompe con note lunghe.
function adattaNota(t) {
  t.style.height = 'auto';
  t.style.height = Math.min(t.scrollHeight + 2, Math.round(innerHeight * 0.38)) + 'px';
}
const num = (x) => String(x).replace('.', ','); // 2.5 -> «2,5»
const orario = (iso) => new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });

// replaceChildren scriverebbe «null» al posto dei figli vuoti: li togliamo, come fa h().
const _sostituisci = Element.prototype.replaceChildren;
Element.prototype.replaceChildren = function (...figli) { return _sostituisci.apply(this, figli.flat().filter((f) => f != null && f !== false)); };
