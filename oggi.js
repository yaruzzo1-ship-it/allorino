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

// Ripensamento: la spunta non è ancora partita.
function togliSpunta(id) {
  coda.voci = coda.voci.filter((o) => o.id !== id);
  coda.storico = coda.storico.filter((o) => o.id !== id);
  salvaCoda();
  ridisegna();
}

function riga(v, gruppo, oggi) {
  const spunta = () => {
    if (v.fatta) return togliSpunta(v.fatta);
    if (v.tipo === 'task') accoda('taskSpunta', { id: v.id, fatto: true }, `Spuntato: ${v.titolo}`);
    else accoda('segnalibro', { id: v.task.id, svolto: v.quota.a }, `Segnalibro: ${v.task.titolo}`);
  };
  const modifica = () => (v.tipo === 'quota' ? vaiAlPiano(v.task.id) : apriModifica({ id: v.id, azione: v.tipo === 'task' ? 'taskModifica' : null, titolo: v.titolo, quando: v.quando, nota: v.nota, elimina: v.tipo === 'task' }));
  const pill = h('span', { class: `sc ${GRUPPI.find((x) => x[0] === gruppo)[2]}` }, pillola(v, oggi));
  if (v.tipo === 'esame') { // evento: senza spunta, non si modifica da qui
    return h('li', { class: 'esame' }, h('span', { class: 'tondo' }),
      h('span', { class: 'voce' }, h('span', { class: 't' }, v.titolo),
        h('small', {}, h('i', { class: 'area', style: `background:${colorePer(v.corso)}` }), v.etichetta === 'Esame' ? 'Esame' : 'Scadenza di studio')), pill); // le date si eliminano solo da Corsi
  }
  return h('li', { class: v.fatta ? 'fatta' : '' },
    h('button', { class: 'tondo', type: 'button', 'aria-label': v.fatta ? 'Togli la spunta' : 'Segna fatto', 'aria-pressed': !!v.fatta, onclick: spunta }, icona(CERCHIO)),
    h('button', { class: 'voce', type: 'button', onclick: modifica },
      h('span', { class: 't' }, v.titolo),
      h('small', {}, h('i', { class: 'area', style: `background:${colorePer(v.corso)}` }), nomeCorso(v.corso)),
      v.tipo === 'quota' ? h('span', { class: 'va-in-corsi', title: 'Apre il piano di studio in Corsi' }, icona(icona_('libro')), 'Corsi', h('b', { 'aria-hidden': 'true' }, '›')) : null),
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

// Una voce di piano in «Da fare» porta alla pagina completa del piano, la stessa che si apre da Corsi.
function vaiAlPiano(id) { apriPiano(id); mostra('corsi'); window.scrollTo(0, 0); }

// ---- Calendario: un mese alla volta, come in Nodino. La casella dice che cosa c'è (TIPI); i pulsanti in fondo scelgono di quali corsi.
// Con uno, due o tre corsi scelti ognuno ha la sua strada, di un terreno solo suo (i luoghi di Oggi), da oggi fino all'esame o alla scadenza.
// s: il terreno, l: la parte in luce.
const TERRENI = [
  ['...l.......l....', '.l.sl..l..ls..l.', 'ssssssssssssssss', 'ssslssssssslssss', 'ssssssslssssssss', 'slssssssssssssls'], // prato
  ['................', '..lll.....lll...', '.lsssll..lsssll.', 'lssssssllssssssl', 'sssslsssssssssss', 'sssssssssslsssss'], // mare
  ['llllllllllllllll', 'sssssss.sssssss.', '................', 'sss.sssssss.ssss', '................', 'sssssss.sssssss.'], // tetti
  ['....llll........', '..llllllll...lll', '.llssllsslllllll', 'lssssssssslsssss', '.ssssssssssssss.', '...sssss..sss...'], // nuvole
  ['llllllllllllllll', '................', '.sss..sss..sss..', 'llllllllllllllll', '.sss..sss..sss..', '................'], // binario
  ['ssssllllssssssss', 'ss....ssssslllss', 'ssss...sssss...s', 'ssssssssssssssss', 'sslllsssssssssss', 'ss...sssssssllss'], // luna
].map((righe) => ['s', 'l'].map((k) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 6' shape-rendering='crispEdges'><path d='${righe.flatMap((r, y) => [...r].map((p, x) => (p === k ? `M${x} ${y}h1v1h-1z` : ''))).join('')}'/></svg>`)}")`));
const SPRITE = {
  bandiera: aPixel(['oo........', 'osssssss..', 'ossssssss.', 'osssssssss', 'ossssssss.', 'osssssss..', 'oo........', 'oo........', 'oo........'], { o: 'currentColor', s: 'currentColor' }),
  task: aPixel(['#######', '#.....#', '#.....#', '#.....#', '#.....#', '#.....#', '#######']),
  lezione: aPixel(['###########', '#.........#', '#.##.###..#', '#.........#', '#.###.#.#.#', '#.........#', '###########', '..#.....#..', '.#.......#.']),
  piano: icona_('libro'),
  prima: aPixel(['...#', '..##', '.###', '####', '.###', '..##', '...#']), dopo: aPixel(['#...', '##..', '###.', '####', '###.', '##..', '#...']),
};
const TIPI = [['Esame', 'Esame', 'bandiera'], ['Scadenza di studio', 'Scadenza', 'bandiera'], ['task', 'Task', 'task'], ['lezione', 'Lezione', 'lezione'], ['piano', 'Piano', 'piano']];
const CLASSE_TIPO = { Esame: 'esame', 'Scadenza di studio': 'scad', piano: 'piano' };
const segnoTipo = (tipo) => h('span', { class: `segno-tipo ${CLASSE_TIPO[tipo] || ''}` }, icona(SPRITE[TIPI.find(([t]) => t === tipo)[2]]));
const MAX_STRADE = 3;
const cal = { mese: '', giorno: '', corsi: [] }; // il mese e il giorno che guardi; nessun corso scelto = tutti
const terrenoCal = ([ombra, luce]) => `--ts:${ombra};--tl:${luce}`;
const segnoCorso = (c) => h('i', { class: 'area', style: `background:${colorePer(c)}` });
const dataBreve = (g) => new Date(g + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
const giorniA = (d) => (d === 0 ? 'oggi' : d === 1 ? 'domani' : `tra ${d} giorni`);

// Esami e scadenze si cambiano in Corsi: si apre la scheda del corso, con la tendina della data.
function vaiAllaData(c) { pianoAperto = ''; corsoAperto = c.id; dataAperta = c.id; mostra('corsi'); document.querySelector('.corso.aperto').scrollIntoView({ block: 'start' }); }

function rigaCal(v, conData) { // una voce sotto il calendario: che cos'è, di che corso, quando. La task si modifica, piano e date portano in Corsi, la lezione si legge soltanto
  const ora = v.quando.length > 10 && !v.scaduta ? orario(v.quando) : '', t = v.task;
  const tocca = v.tipo === 'task' ? () => apriModifica({ id: t.id, azione: 'taskModifica', titolo: t.titolo, quando: t.quando, nota: t.nota, elimina: true }) : v.tipo === 'piano' ? () => vaiAlPiano(t.id) : v.tipo === 'lezione' ? null : () => vaiAllaData(v.corso);
  const fatta = v.tipo === 'task' && taskSpuntate().find((o) => o.corpo.id === t.id)?.id; // come in «Da fare» resta barrata per un po' e si può ripensare
  return h('li', { class: v.tipo === 'task' ? `task${fatta ? ' fatta' : ''}` : '' },
    v.tipo === 'task' ? h('button', { class: 'tondo', type: 'button', 'aria-label': `${fatta ? 'Togli la spunta' : 'Segna fatto'}: ${v.titolo}`, 'aria-pressed': !!fatta, onclick: () => (fatta ? togliSpunta(fatta) : accoda('taskSpunta', { id: t.id, fatto: true }, `Spuntato: ${v.titolo}`)) }, icona(CERCHIO)) : null,
    h(tocca ? 'button' : 'div', { class: 'riga-cal', type: tocca ? 'button' : null, onclick: tocca }, v.tipo === 'task' ? null : segnoTipo(v.tipo), h('span', { class: 'che' }, h('span', { class: 't' }, v.titolo), v.scaduta ? h('span', { class: 'sc r' }, 'scaduta') : null, h('small', {}, segnoCorso(v.corso), v.corso.nome), tocca && v.tipo !== 'task' ? h('span', { class: 'va-in-corsi' }, icona(icona_('libro')), 'Corsi', h('b', { 'aria-hidden': 'true' }, '›')) : null),
    conData || ora ? h('time', {}, conData ? dataBreve(v.giorno) : null, conData && ora ? h('br') : null, ora) : null, v.tipo === 'task' ? icona(PENNA) : null));
}

const taskSpuntate = () => coda.voci.filter((o) => o.azione === 'taskSpunta' && o.corpo.fatto && spuntaRecente(o));

function disegnaCalendario(s) {
  const spuntate = taskSpuntate().map((o) => o.corpo.id);
  const corsi = calendarioCorsi(s, carica('quote', {})), primo = corsi[0] && corsi[0].fine;
  $('sommario-cal').replaceChildren('Calendario', primo ? h('span', { class: `cn${primo.tipo === 'Esame' ? ' g' : ''}` }, `${primo.tipo === 'Esame' ? 'Esame' : 'Scadenza'} ${giorniA(giorniTra(s.oggi, primo.giorno))}`) : '');
  if (!corsi.length) return $('mese-cal').replaceChildren(h('p', { class: 'vuoto' }, 'Nessun impegno: aggiungi un task o fissa una data in Corsi.'));
  // ogni corso tiene il suo terreno per sempre; uno nuovo prende il primo che nessun altro in elenco sta usando
  const terreni = carica('terreni', {}), ids = corsi.map((x) => x.corso.id);
  ids.forEach((id, n) => { if (id in terreni) return; const libero = TERRENI.findIndex((_, k) => !ids.some((v) => terreni[v] === k)); terreni[id] = libero < 0 ? n % TERRENI.length : libero; });
  salva('terreni', terreni);
  cal.corsi = cal.corsi.filter((id) => ids.includes(id));
  const scelti = corsi.filter((x) => cal.corsi.includes(x.corso.id)), voci = (scelti.length ? scelti : corsi).flatMap((x) => x.voci).sort((a, b) => (a.giorno + a.quando < b.giorno + b.quando ? -1 : 1));
  const questo = s.oggi.slice(0, 7), fino = corsi.flatMap((x) => x.voci).map((v) => v.giorno.slice(0, 7)).sort().at(-1);
  if (cal.mese < questo) cal.mese = questo;
  const primoG = cal.mese + '-01', dopoMese = piuGiorni(primoG, 32).slice(0, 7), ultimoG = piuGiorni(dopoMese + '-01', -1), del = (g) => voci.filter((v) => v.giorno === g);
  if (cal.giorno.slice(0, 7) !== cal.mese || cal.giorno < s.oggi) cal.giorno = cal.mese === questo ? s.oggi : voci.find((v) => v.giorno >= primoG && v.giorno <= ultimoG)?.giorno || primoG;
  const tasto = (k) => $('mese-cal').querySelector(`[data-k="${k}"]`);
  const cambia = (k, nuovo) => { // il tasto toccato resta sotto il dito anche se il mese diventa più alto
    const prima = tasto(k).getBoundingClientRect().top; Object.assign(cal, nuovo); disegnaCalendario(s);
    const t = tasto(k); if (t) { t.focus({ preventScroll: true }); scrollBy(0, t.getBoundingClientRect().top - prima); }
  };
  const strade = scelti.length <= MAX_STRADE ? scelti.filter((x) => x.fine) : [];

  const casella = (g, i) => {
    const posto = `grid-area:1 / ${i + 1}`, n = Number(g.slice(8));
    if (g < primoG || g > ultimoG) return null;
    if (g < s.oggi) return h('span', { class: 'g via', style: posto }, h('b', {}, n));
    const tutte = del(g), v = tutte.filter((x) => x.tipo !== 'piano' && !(x.task && spuntate.includes(x.task.id))), piani = tutte.filter((x) => x.tipo === 'piano'), tipi = TIPI.filter(([t]) => v.some((x) => x.tipo === t)), forte = tipi.map(([t]) => CLASSE_TIPO[t]).find(Boolean) || '';
    return h('button', { type: 'button', 'data-k': g, style: posto, class: `g ${forte}${g === s.oggi ? ' oggi' : ''}`, 'aria-pressed': g === cal.giorno, 'aria-label': `${giornoLungo(g)}${g === s.oggi ? ', oggi' : ''}: ${tutte.length ? tutte.map((x) => `${x.titolo}, ${x.corso.nome}`).join('; ') : 'niente'}`, onclick: () => cambia(g, { giorno: g }) },
      h('b', {}, n), h('span', { class: 'figure' }, forte ? [icona(SPRITE.bandiera), v.length > 1 ? h('small', {}, `+${v.length - 1}`) : null] // un traguardo si prende la casella, il resto è un numero
        : tipi.map(([t,, ic]) => { const q = v.filter((x) => x.tipo === t).length; return [icona(SPRITE[ic]), q > 1 ? h('small', {}, q) : null]; }).flat()),
      piani.length ? h('span', { class: 'quota-cal' }, piani.length > 1 ? `${piani.length} piani` : piani[0].quota.length > 7 ? piani[0].quota.replace(' ', '') : piani[0].quota) : null); // un piano: quanto c'è da fare; di più: quanti sono
  };
  const settimane = []; for (let l = lunedi(primoG); l <= ultimoG; l = piuGiorni(l, 7)) settimane.push(l);
  const freccia = (k, ic, nome, mese, spenta) => h('button', { type: 'button', 'data-k': k, 'aria-label': nome, disabled: spenta, onclick: () => cambia(k, { mese, giorno: '' }) }, icona(ic));
  const delGiorno = TIPI.flatMap(([t]) => del(cal.giorno).filter((v) => v.tipo === t)), poi = voci.filter((v) => v.giorno > cal.giorno && v.tipo !== 'piano').slice(0, 3);

  $('mese-cal').replaceChildren(
    h('div', { class: 'foglio' },
      h('div', { class: 'mese-testa' }, freccia('prima', SPRITE.prima, 'Mese prima', piuGiorni(primoG, -1).slice(0, 7), cal.mese <= questo), h('b', { 'aria-live': 'polite' }, new Date(primoG + 'T12:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })), freccia('dopo', SPRITE.dopo, 'Mese dopo', dopoMese, cal.mese >= fino)),
      h('div', { class: 'sett-cal testa', 'aria-hidden': 'true' }, [...'LMMGVSD'].map((g) => h('span', {}, g))),
      settimane.map((l) => h('div', { class: 'sett-cal' }, Array.from({ length: 7 }, (_, i) => casella(piuGiorni(l, i), i)),
        strade.map((x) => { // la strada di ogni corso scelto, da oggi al traguardo
          const da = [l, primoG, s.oggi].sort().at(-1), a = [piuGiorni(l, 6), ultimoG, x.fine.giorno].sort()[0];
          return da <= a ? h('i', { class: 'suolo', style: `grid-column:${giorniTra(l, da) + 1} / ${giorniTra(l, a) + 2};${terrenoCal(TERRENI[terreni[x.corso.id]])}` }) : null;
        }).filter(Boolean).map((e, k) => { e.style.gridRow = k + 2; return e; }))),
      h('div', { class: 'legenda' }, TIPI.map(([t, nome]) => h('span', {}, segnoTipo(t), nome)))),
    h('div', { class: 'giorno-cal', role: 'status' }, h('h3', {}, cal.giorno === s.oggi ? 'Oggi' : giornoLungo(cal.giorno)), delGiorno.length ? h('ul', {}, delGiorno.map((v) => rigaCal(v))) : h('p', {}, 'Niente in programma.'),
      poi.length ? [h('h3', {}, 'Subito dopo'), h('ul', {}, poi.map((v) => rigaCal(v, true)))] : null),
    h('div', { class: 'corsi-cal', role: 'group', 'aria-label': 'Di quali corsi' },
      h('button', { type: 'button', 'data-k': 'tutti', class: 'tutti', 'aria-pressed': !scelti.length, onclick: () => cambia('tutti', { corsi: [] }) }, 'Tutti i corsi'),
      corsi.map(({ corso: c, fine }) => h('button', { type: 'button', 'data-k': c.id, 'aria-pressed': cal.corsi.includes(c.id), style: terrenoCal(TERRENI[terreni[c.id]]), onclick: () => cambia(c.id, { corsi: cal.corsi.includes(c.id) ? cal.corsi.filter((x) => x !== c.id) : [...cal.corsi, c.id] }) },
        h('span', { class: 'zolla' }, segnoCorso(c), h('i', { class: 'suolo' })), h('span', {}, h('b', {}, c.nome), h('small', {}, fine ? `${fine.tipo === 'Esame' ? 'Esame' : 'Scadenza'} ${dataBreve(fine.giorno)}` : 'Data da fissare'))))));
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
  sel.replaceChildren(h('option', { value: '' }, vuoto), ...elenco.map((c) => h('option', { value: c.id }, nomeCorso(c))));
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
  const campo = (nome, id, valore) => h('label', { class: 'cam' }, nome, h('input', { type: 'number', id, min: 0, step: 0.5, value: valore })); // mezzi per tutte le unità: li controlla calcola()
  const pDa = campo('Da', 'p-da', 1), pA = campo('Fino a', 'p-a', ''), pSei = campo('Sei a', 'p-sei', '');
  const pScad = h('input', { type: 'date', id: 'p-scad', 'aria-label': 'Un\'altra data', hidden: true });
  const quota = h('div', { class: 'quota', role: 'status', hidden: true });
  const calcola = () => {
    const corsoSel = vista().corsi.find((c) => c.id === pCorso.value);
    const scadenza = pScad.hidden ? (corsoSel && corsoSel.dataEsame) || '' : pScad.value;
    const totale = Number(pA.querySelector('input').value), sei = pSei.querySelector('input').value;
    const svolto = sei !== '' ? Number(sei) : Number(pDa.querySelector('input').value || 1) - 1;
    const passo = passoDi(fo.unita);
    const q = totale > 0 ? quotaOggi({ svolto, totale, scadenza, oggi: vista().oggi, unita: fo.unita }) : null;
    quota.hidden = !q;
    if (q) { // anteprima: l'obiettivo, la quota di oggi e una tacca per sessione (la prima, oggi, è colorata)
      const sessioni = pianoGiorni({ svolto, totale, scadenza, oggi: vista().oggi, giorni: {}, unita: fo.unita }).length || 1;
      const entro = scadenza && scadenza > vista().oggi ? `entro il ${giornoLungo(scadenza)}` : 'oggi';
      quota.replaceChildren(h('b', {}, `Obiettivo: ${num(q.restano)} ${fo.unita.toLowerCase()} ${entro} (${q.giorni} ${q.giorni === 1 ? 'giorno' : 'giorni'})`),
        h('span', { class: 'oggi-q' }, `Oggi: ${fo.unita.toLowerCase()} ${num(q.da)}${q.a > q.da ? '-' + num(q.a) : ''}`),
        h('div', { class: 'blocchetti sessioni', style: 'display:flex;--c:var(--accento)', 'aria-hidden': 'true' }, Array.from({ length: Math.min(sessioni, 40) }, () => h('i'))),
        h('span', { class: 'sessioni-n' }, `0 fatte, ${sessioni} da fare (${sessioni === 1 ? 'una sessione' : sessioni + ' sessioni'})`));
    }
    const inizio = Math.min(Math.max(Number(pDa.querySelector('input').value || 1) - 1, 0), svolto);
    return { totale, svolto, inizio, scadenza, passo };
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
      const { totale, svolto, inizio, scadenza, passo } = calcola();
      if (!pTitolo.value.trim()) return mostraErrore('Scrivi che cosa studi.');
      if (!pCorso.value) return mostraErrore('Scegli il corso.');
      if (Math.round(totale / passo) !== totale / passo || Math.round(svolto / passo) !== svolto / passo || Math.round(inizio / passo) !== inizio / passo) return mostraErrore(`Per ${fo.unita.toLowerCase()} servono numeri ${passo === 1 ? 'interi' : 'interi o con mezzo (2,5)'}.`);
      if (!(totale > 0) || svolto >= totale) return mostraErrore('Controlla i numeri: il lavoro da fare deve essere più grande del punto a cui sei.');
      mostraErrore('');
      const id = nuovoId();
      accoda('pianoCrea', { id, titolo: pTitolo.value.trim(), corsoId: pCorso.value, unita: fo.unita, totale, svolto, inizio, scadenza: pScad.hidden ? '' : scadenza }, `Piano: ${pTitolo.value.trim()}`);
      pTitolo.value = '';
      vaiAlPiano(id); // creato il piano si va subito alla sua pagina, per ritoccare i giorni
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
    h('details', { class: 'dafare', id: 'cal-corsi' }, h('summary', { id: 'sommario-cal' }, 'Calendario'), h('div', { id: 'mese-cal' })),
    h('details', { class: 'dafare', id: 'dafare', open: true }, h('summary', { id: 'sommario' }, 'Da fare'), h('div', { id: 'gruppi' })),
    h('div', { id: 'moduli' }, tipo, formTask, formPiano),
    h('section', { class: 'ultime', id: 'ultime-oggi', 'aria-label': 'Ultime modifiche' }));
}
const UNITA_PIANO = ['Pagine', 'Esercizi', 'Documenti', 'Capitoli'];

function disegnaOggi() {
  const s = vista();
  if (!s) { $('gruppi').replaceChildren(h('p', { class: 'vuoto' }, 'Apri le impostazioni e inserisci indirizzo e chiave dello script. Per provare l\'app scrivi «demo» come indirizzo.')); return; }
  const g = gruppiUrgenza(vociDaFare(), s.oggi);
  const spuntate = taskSpuntate(); disegnaCalendario(applicaOperazioni(stato, coda.voci.filter((o) => !spuntate.includes(o)))); // le task appena spuntate restano in elenco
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
