// Il piano di studio di un corso: tutti i giorni fino alla scadenza, ognuno spuntabile e modificabile, e la scadenza cambiabile.
let pianoAperto = ''; // id della task-piano aperta, o ''
let giornoPiano = ''; // giorno in modifica
let pianoEsteso = false;

const giornoLungo = (g) => new Date(g + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
const intervallo = (g, unita) => `${unita} ${num(g.da)}${g.a > g.da ? '-' + num(g.a) : ''}`;
const singolare = (u) => ({ pagine: 'pagina', esercizi: 'esercizio', documenti: 'documento', capitoli: 'capitolo' })[u] || u;
const lunedi = (g) => piuGiorni(g, -((new Date(g + 'T12:00:00').getDay() + 6) % 7));

function apriPiano(id) {
  const t = vista().task.find((x) => x.id === id);
  if (t) corsoAperto = t.corsoId; // il computer dell'omino mostra lo stesso corso, e tornando indietro la scheda è aperta
  pianoAperto = id; giornoPiano = ''; pianoEsteso = false; disegnaCorsi();
}
function chiudiPiano() { pianoAperto = ''; giornoPiano = ''; disegnaCorsi(); }
// Un piano appena creato ha l'id del telefono finché non parte; poi Notion gli dà il suo: pagina aperta, quota di oggi e modifiche in coda lo seguono.
function rinominaPiano(vecchio, nuovo) {
  if (pianoAperto === vecchio) pianoAperto = nuovo;
  const quote = carica('quote', {});
  if (quote[vecchio]) { quote[nuovo] = quote[vecchio]; delete quote[vecchio]; salva('quote', quote); }
  coda.voci.forEach((v) => { if (v.corpo.id === vecchio) v.corpo.id = nuovo; });
}

// Il giorno libero spegne il computer; se è l'unico giorno rimasto il lavoro non può andare altrove e lo dico.
function spegniGiorno(t, g, oggi) {
  const giorni = giornoLibero(t, g, oggi, carica('quote', {})[t.id]);
  if (!giorni) { alert('È l\'unico giorno rimasto per questo piano. Sposta prima la scadenza.'); return; }
  giornoPiano = '';
  accoda('pianoGiorni', { id: t.id, giorni }, `Non studi ${giornoLungo(g.giorno)}: ${t.titolo}`);
}

function rigaGiorno(t, g, oggi) {
  const unita = t.unita.toLowerCase();
  const scelta = g.giorno === giornoPiano;
  const tondo = h('button', { class: 'tondo', type: 'button', 'aria-label': g.fatta ? 'Segna da fare' : 'Segna fatto',
    onclick: () => accoda('segnalibro', { id: t.id, svolto: g.fatta ? g.prima : g.a }, `Segnalibro: ${t.titolo}, ${intervallo(g, unita)}`) }, icona(CERCHIO));
  if (scelta) return rigaModifica(t, g, oggi);
  if (g.n === 0) return h('li', { class: 'riposo' }, h('span', { class: 'tondo' }), h('button', { class: 'voce', type: 'button', onclick: () => { giornoPiano = g.giorno; disegnaCorsi(); } },
    h('span', { class: 't' }, 'Non studi'), h('small', {}, giornoLungo(g.giorno))),
    h('button', { type: 'button', class: 'spegni', 'aria-label': `Studia ${giornoLungo(g.giorno)}`, onclick: () => {
      const nuovi = fissaFatti(t, oggi, carica('quote', {})[t.id]); delete nuovi[g.giorno]; // senza il giorno a mano il piano lo ricalcola e si torna a studiare
      accoda('pianoGiorni', { id: t.id, giorni: nuovi }, `Piano: si studia ${giornoLungo(g.giorno)}, ${t.titolo}`);
    } }, icona(ACCESO), 'Riaccendi'));
  const d = giorniTra(oggi, g.giorno);
  return h('li', { class: `${g.fatta ? 'fatta ' : ''}${d === 0 ? 'oggi-r' : ''}` }, tondo,
    h('button', { class: 'voce', type: 'button', onclick: () => { giornoPiano = g.giorno; disegnaCorsi(); } },
      h('span', { class: 't' }, intervallo(g, unita).replace(/^./, (c) => c.toUpperCase())), h('small', {}, d <= 1 ? h('span', { class: `sc ${d === 0 ? 'a' : 'g'}` }, d === 0 ? 'oggi' : 'domani') : null, `${d <= 1 ? '' : giornoLungo(g.giorno) + ' · '}${num(g.n)} ${g.n === 1 ? singolare(unita) : unita}`)),
    g.fatta ? null : h('button', { type: 'button', class: 'spegni', 'aria-label': `Non studio ${giornoLungo(g.giorno)}`, onclick: () => spegniGiorno(t, g, oggi) }, icona(ACCESO), 'Non studio'));
}

function rigaModifica(t, g, oggi) {
  const unita = t.unita.toLowerCase();
  const passo = passoDi(t.unita);
  const arrotonda = (x) => Math.round(Math.round(x / passo) * passo * 100) / 100; // il decimale valido più vicino
  const fino = h('input', { type: 'number', value: g.a, min: g.prima, max: t.totale, step: passo, 'aria-label': `Fino a ${singolare(unita)}` });
  const quanti = h('input', { type: 'number', value: g.n, min: 0, max: t.totale - g.prima, step: passo, 'aria-label': `${t.unita} quel giorno` });
  // I due campi dicono la stessa cosa: scrivi in uno e l'altro si aggiorna.
  fino.addEventListener('input', () => { quanti.value = fino.value === '' ? '' : Math.max(arrotonda(Number(fino.value)) - g.prima, 0); });
  quanti.addEventListener('input', () => { fino.value = quanti.value === '' ? '' : g.prima + arrotonda(Number(quanti.value)); });
  [fino, quanti].forEach((campo) => campo.addEventListener('change', () => { if (campo.value !== '') campo.value = arrotonda(Number(campo.value)); }));
  const salva = (n) => {
    if (n === 0 && !g.fatta) return spegniGiorno(t, g, oggi);
    const { giorni, svolto } = cambiaGiorno(t, g, n, oggi), gruppo = nuovoId();
    giornoPiano = '';
    accoda('pianoGiorni', { id: t.id, giorni }, `Piano: ${giornoLungo(g.giorno)}, ${t.titolo}`, gruppo);
    if (svolto !== null) accoda('segnalibro', { id: t.id, svolto }, `Segnalibro: ${t.titolo}, ${unita} fino a ${num(svolto)}`, gruppo);
  };
  return h('li', { class: 'aperta' }, h('div', { class: 'modifica-reg' },
    h('p', { class: 'corso-reg', style: 'margin:0 0 6px' }, `${giornoLungo(g.giorno)} · ${intervallo(g, unita)}`),
    h('div', { class: 'scelta', style: 'margin-top:0' }, h('label', {}, `Fino a ${singolare(unita)}`, fino), h('label', {}, `${t.unita} quel giorno`, quanti)),
    h('div', { class: 'scelta' },
      h('button', { type: 'button', class: 'grande', style: 'min-height:44px;font-size:15px;margin:0', onclick: () => {
        const n = arrotonda(Number(fino.value)) - g.prima;
        if (fino.value === '' || n < 0) return mostraErrore('Scegli un numero valido.');
        mostraErrore(''); salva(n);
      } }, 'Salva'),
      h('button', { type: 'button', onclick: () => salva(0) }, 'Non studio quel giorno'),
      h('button', { type: 'button', onclick: () => { giornoPiano = ''; disegnaCorsi(); } }, 'Chiudi'))));
}

function disegnaPiano(s) {
  const t = s.task.find((x) => x.id === pianoAperto);
  if (!t) { pianoAperto = ''; return disegnaCorsi(); }
  const corso = s.corsi.find((c) => c.id === t.corsoId);
  const quote = carica('quote', {});
  const { base, giorni } = pianoDelGiorno(t, s.oggi, quote[t.id]);
  quote[t.id] = base; salva('quote', quote);
  const unita = t.unita.toLowerCase();
  const resto = t.totale - t.svolto, inizio = t.inizio || 0;
  const passo = passoDi(t.unita);
  const punto = h('input', { type: 'number', min: 0, max: t.totale, step: passo, value: t.svolto, 'aria-label': `${t.unita} fatti` });
  const scad = h('input', { type: 'date', 'aria-label': 'Scadenza', value: t.quando ? giornoDi(t.quando) : '' });
  const ultimo = giorni.length ? giorni[giorni.length - 1].a : t.totale;
  const prossimi = giorni.filter((g) => g.n > 0 && !g.fatta);
  const media = prossimi.length ? Math.round((prossimi.reduce((n, g) => n + g.n, 0) / prossimi.length) * 10) / 10 : 0;

  // Da dove a dove: gli stessi due numeri di quando hai creato il piano. Stanno in una riga di testo e si salvano da soli quando esci dai due campi.
  const da = h('input', { type: 'number', min: 1, step: passo, value: Math.round((inizio + 1) * 100) / 100, 'aria-label': `Da ${singolare(unita)}` });
  const a = h('input', { type: 'number', min: 1, step: passo, value: t.totale, 'aria-label': `Fino a ${singolare(unita)}` });
  const primaDa = da.value, primaA = a.value;
  const salvaIntervallo = () => {
    if (da.value === primaDa && a.value === primaA) return;
    const nuovo = da.value === '' || a.value === '' ? { errore: 'Scrivi tutti e due i numeri.' } : cambiaIntervallo(t, Number(da.value) - 1, Number(a.value));
    if (nuovo.errore) { da.value = primaDa; a.value = primaA; return mostraErrore(nuovo.errore); }
    mostraErrore('');
    const gruppo = nuovoId();
    if (nuovo.svolto === t.svolto && giorni.some((g) => g.fatta)) accoda('pianoGiorni', { id: t.id, giorni: fissaFatti(t, s.oggi, base) }, `Resta fatto quello che hai fatto: ${t.titolo}`, gruppo);
    if (nuovo.svolto !== t.svolto) { const q = carica('quote', {}); delete q[t.id]; salva('quote', q); } // il segnalibro si è spostato: il piano di oggi riparte da lì
    accoda('pianoIntervallo', { id: t.id, ...nuovo }, `Piano da ${singolare(unita)} ${num(Number(da.value))} a ${num(nuovo.totale)}: ${t.titolo}`, gruppo);
  };

  const fatto = base.svolto > inizio ? h('div', {}, h('h2', { class: 'sett' }, h('b', {}, 'Già fatto'), h('span', {}, `${unita} fino a ${num(base.svolto)}`)),
    h('ul', { class: 'lista' }, h('li', { class: 'fatta' }, h('span', { class: 'tondo' }, icona(CERCHIO)), h('span', { class: 'voce' }, h('span', { class: 't' }, `${num(Math.round((base.svolto - inizio) * 100) / 100)} su ${num(t.totale - inizio)}`))))) : null;

  // Raggruppo per settimana; oltre i primi giorni il resto si apre con un pulsante.
  const visibili = pianoEsteso ? giorni : giorni.slice(0, 8);
  const gruppi = [];
  visibili.forEach((g) => {
    const lun = lunedi(g.giorno);
    let w = gruppi[gruppi.length - 1];
    if (!w || w.lun !== lun) { w = { lun, voci: [] }; gruppi.push(w); }
    w.voci.push(g);
  });
  const blocchi = gruppi.flatMap((w, i) => {
    const primoOggi = w.voci[0].giorno === s.oggi;
    const nome = primoOggi && w.voci.length === 1 ? 'Oggi' : w.lun === lunedi(s.oggi) ? 'Questa settimana' : `Settimana dal ${new Date(w.lun + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}`;
    const dettaglio = w.voci.length > 1 ? `${new Date(w.voci[0].giorno + 'T12:00:00').getDate()}-${new Date(w.voci[w.voci.length - 1].giorno + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}` : '';
    return [h('h2', { class: 'sett' }, h('b', {}, nome), h('span', {}, dettaglio)), h('ul', { class: 'lista' }, w.voci.map((g) => rigaGiorno(t, g, s.oggi)))];
  });
  const ultime = h('section', { class: 'ultime', 'aria-label': 'Ultime modifiche' });

  const giorniVeri = prossimi.length || 1; // quelli liberi non contano
  $('s-corsi').replaceChildren(h('div', { class: 'corso aperto piano' }, // il computer del corso, con questo piano scelto nel menu
    h('div', { class: 'testa-corso' }, h('button', { type: 'button', class: 'indietro', 'aria-label': 'Torna ai corsi', onclick: chiudiPiano }, '‹ Corsi'),
      h('h2', {}, h('i', { class: 'area', style: `background:${colorePer(corso)}` }), corso ? nomeCorso(corso) : '')),
    ...(t.fatto ? [t] : pianiDi(t.corsoId, s)).map((x) => voceMenu(x, corso, x.id === t.id)),
    resto > 0
      ? h('div', { class: 'quota', role: 'status' }, h('b', {}, `Restano ${num(resto)} ${unita} in ${giorniVeri} ${giorniVeri === 1 ? 'giorno' : 'giorni'}`),
        h('span', {}, `Da ${singolare(unita)} ${num(dopo(t.svolto, t.unita))} a ${num(t.totale)}${giorniVeri > 1 ? `, circa ${num(media)} al giorno` : ''}.`))
      : h('div', { class: 'quota', role: 'status' }, h('b', {}, 'Piano completato')),
    barraPiano(t, corso),
    h('div', { class: 'intervallo' }, h('span', { class: 'tenue' }, `${num(Math.max(t.svolto - inizio, 0))} su ${num(t.totale - inizio)} ${unita}`),
      h('span', { class: 'da-a', onfocusout: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) salvaIntervallo(); }, onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); } }, h('label', {}, 'da', da), h('label', {}, 'a', a))),
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px' },
      h('div', { class: 'data-form', style: 'flex:1 1 150px;min-width:0' }, h('h2', { style: 'margin:0 0 8px;font-size:14px;color:var(--corsi)' }, 'A che punto sei'),
        h('div', { class: 'scelta', style: 'margin-top:0' }, punto, h('button', { type: 'button', class: 'grande', style: 'min-height:44px;font-size:15px;margin:0;width:auto;flex:none;padding:0 14px', onclick: () => {
          const n = Math.round(Math.round(Number(punto.value) / passoDi(t.unita)) * passoDi(t.unita) * 100) / 100;
          if (punto.value === '' || n < 0 || n > t.totale) return mostraErrore(`Scegli un numero da 0 a ${num(t.totale)}.`);
          mostraErrore('');
          const gruppo = nuovoId();
          const oggiPrimo = giorni[0] && giorni[0].giorno === s.oggi ? giorni[0] : null;
          if (oggiPrimo && oggiPrimo.n > 0 && t.svolto >= oggiPrimo.a && n >= base.svolto) {
            // oggi hai già studiato: la voce di oggi resta com'è (fino a dove sei ora) e si ricalcolano solo i giorni dopo
            accoda('pianoGiorni', { id: t.id, giorni: { ...(t.giorni || {}), [s.oggi]: Math.round((n - base.svolto) * 100) / 100 } }, `Oggi resta fatto: ${t.titolo}`, gruppo);
          } else { const q = carica('quote', {}); delete q[t.id]; salva('quote', q); } // altrimenti il piano riparte da qui, anche oggi
          accoda('segnalibro', { id: t.id, svolto: n }, `A che punto sei: ${t.titolo}, ${unita} fino a ${num(n)}`, gruppo);
        } }, 'Cambia'))),
      h('div', { class: 'data-form', style: 'flex:1 1 190px;min-width:0' }, h('h2', { style: 'margin:0 0 8px;font-size:14px;color:var(--corsi)' }, 'Scadenza del piano'),
        h('div', { class: 'scelta', style: 'margin-top:0' }, scad, h('button', { type: 'button', class: 'grande', style: 'min-height:44px;font-size:15px;margin:0;width:auto;flex:none;padding:0 14px', onclick: () => {
          if (!scad.value) return mostraErrore('Scegli la data.');
          mostraErrore('');
          accoda('taskModifica', { id: t.id, quando: scad.value }, `Scadenza del piano: ${giornoLungo(scad.value)}, ${t.titolo}`);
        } }, 'Cambia')))),
    fatto, ...blocchi,
    giorni.length > visibili.length ? h('button', { class: 'piega', type: 'button', onclick: () => { pianoEsteso = true; disegnaCorsi(); } }, `Mostra gli altri ${giorni.length - visibili.length} giorni, fino a ${singolare(unita)} ${num(ultimo)}`) : null,
    pianoEsteso && giorni.length > 8 ? h('button', { class: 'piega', type: 'button', onclick: () => { pianoEsteso = false; disegnaCorsi(); } }, 'Mostra meno') : null,
    h('div', { style: 'display:flex;gap:8px;margin-top:14px' },
      h('button', { type: 'button', style: 'flex:1;min-height:52px;font-weight:600', disabled: !Object.keys(t.giorni || {}).length,
        title: 'Cancella i giorni cambiati a mano e ricalcola il piano da capo', onclick: () => {
          accoda('pianoGiorni', { id: t.id, giorni: {} }, `Piano di default: ${t.titolo}`); // i giorni già fatti restano fatti: il segnalibro non si tocca
        } }, 'Piano di default'),
      h('button', { type: 'button', class: 'cestino', style: 'flex:0 0 52px', 'aria-label': 'Elimina il piano', onclick: () => {
        if (!confirm(`Sei sicuro di voler eliminare "${t.titolo}"?`)) return;
        accoda('taskElimina', { id: t.id }, `Eliminato il piano: ${t.titolo}`); chiudiPiano();
      } }, icona(CESTINO)))),
    ultime);
  disegnaUltime(ultime);
}
