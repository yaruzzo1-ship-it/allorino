// Il piano di studio di un corso: tutti i giorni fino alla scadenza, ognuno spuntabile e modificabile, e la scadenza cambiabile.
let pianoAperto = ''; // id della task-piano aperta, o ''
let giornoPiano = ''; // giorno in modifica
let pianoEsteso = false;

const giornoLungo = (g) => new Date(g + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
const intervallo = (g, unita) => `${unita} ${num(g.da)}${g.a > g.da ? '-' + num(g.a) : ''}`;
const singolare = (u) => ({ pagine: 'pagina', esercizi: 'esercizio', documenti: 'documento', capitoli: 'capitolo' })[u] || u;
const lunedi = (g) => piuGiorni(g, -((new Date(g + 'T12:00:00').getDay() + 6) % 7));

function apriPiano(id) { pianoAperto = id; giornoPiano = ''; pianoEsteso = false; disegnaCorsi(); }
function chiudiPiano() { pianoAperto = ''; giornoPiano = ''; disegnaCorsi(); }

function rigaGiorno(t, g, oggi, giorniOggi) {
  const unita = t.unita.toLowerCase();
  const scelta = g.giorno === giornoPiano;
  const tondo = h('button', { class: 'tondo', type: 'button', 'aria-label': g.fatta ? 'Segna da fare' : 'Segna fatto',
    onclick: () => accoda('segnalibro', { id: t.id, svolto: g.fatta ? g.da - dopo(0, passoDi(t.unita)) : g.a }, `Segnalibro: ${t.titolo}, ${intervallo(g, unita)}`) }, icona(CERCHIO));
  if (g.n === 0) return h('li', { class: 'riposo' }, h('span', { class: 'tondo' }), h('button', { class: 'voce', type: 'button', onclick: () => { giornoPiano = scelta ? '' : g.giorno; disegnaCorsi(); } },
    h('span', { class: 't' }, 'Non studi'), h('small', {}, giornoLungo(g.giorno))));
  if (scelta) return rigaModifica(t, g, oggi, giorniOggi);
  const d = giorniTra(oggi, g.giorno);
  return h('li', { class: `${g.fatta ? 'fatta ' : ''}${d === 0 ? 'oggi-r' : ''}` }, tondo,
    h('button', { class: 'voce', type: 'button', onclick: () => { giornoPiano = g.giorno; disegnaCorsi(); } },
      h('span', { class: 't' }, intervallo(g, unita).replace(/^./, (c) => c.toUpperCase())), h('small', {}, `${giornoLungo(g.giorno)} · ${num(g.n)} ${unita}`)),
    d <= 1 ? h('span', { class: `sc ${d === 0 ? 'a' : 'g'}` }, d === 0 ? 'oggi' : 'domani') : null);
}

function rigaModifica(t, g, oggi, tutti) {
  const unita = t.unita.toLowerCase();
  const passo = passoDi(t.unita), off = passo === 1 ? 1 : 0; // il primo numero dei capitoli è un punto di arrivo, non un elemento
  const fino = h('input', { type: 'number', value: g.a, min: g.da - off, max: t.totale, step: passo, 'aria-label': `Fino a ${singolare(unita)}` });
  const quanti = h('input', { type: 'number', value: g.n, disabled: true, 'aria-label': `${t.unita} quel giorno` });
  fino.addEventListener('input', () => { quanti.value = Math.max(Number(fino.value) - g.da + off, 0); });
  const salva = (n) => {
    const nuovi = { ...(t.giorni || {}) };
    Object.keys(nuovi).forEach((k) => { if (k < oggi) delete nuovi[k]; }); // i giorni passati non servono più
    nuovi[g.giorno] = Math.max(0, Math.min(n, t.totale - g.da + off));
    giornoPiano = '';
    accoda('pianoGiorni', { id: t.id, giorni: nuovi }, `Piano: ${giornoLungo(g.giorno)}, ${t.titolo}`);
  };
  return h('li', { class: 'aperta' }, h('div', { class: 'modifica-reg' },
    h('p', { class: 'corso-reg', style: 'margin:0 0 6px' }, `${giornoLungo(g.giorno)} · ${intervallo(g, unita)}`),
    h('div', { class: 'scelta', style: 'margin-top:0' }, h('label', {}, `Fino a ${singolare(unita)}`, fino), h('label', {}, `${t.unita} quel giorno`, quanti)),
    h('div', { class: 'scelta' },
      h('button', { type: 'button', class: 'grande', style: 'min-height:44px;font-size:15px;margin:0', onclick: () => {
        const n = Number(fino.value) - g.da + off;
        if (n < 0 || Math.round(n / passo) !== n / passo) return mostraErrore('Scegli un numero valido.');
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
  const resto = t.totale - t.svolto;
  const scad = h('input', { type: 'date', 'aria-label': 'Scadenza', value: t.quando ? giornoDi(t.quando) : '' });
  const ultimo = giorni.length ? giorni[giorni.length - 1].a : t.totale;
  const prossimi = giorni.filter((g) => g.n > 0 && !g.fatta);
  const media = prossimi.length ? Math.round((prossimi.reduce((n, g) => n + g.n, 0) / prossimi.length) * 10) / 10 : 0;

  const fatto = base.svolto > 0 ? h('div', {}, h('h2', { class: 'sett' }, h('b', {}, 'Già fatto'), h('span', {}, `${unita} fino a ${num(base.svolto)}`)),
    h('ul', { class: 'lista' }, h('li', { class: 'fatta' }, h('span', { class: 'tondo' }, icona(CERCHIO)), h('span', { class: 'voce' }, h('span', { class: 't' }, `${num(base.svolto)} su ${num(t.totale)}`))))) : null;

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
    return [h('h2', { class: 'sett' }, h('b', {}, nome), h('span', {}, dettaglio)), h('ul', { class: 'lista' }, w.voci.map((g) => rigaGiorno(t, g, s.oggi, giorni)))];
  });
  const ultime = h('section', { class: 'ultime', 'aria-label': 'Ultime modifiche' });

  $('s-corsi').replaceChildren(
    h('div', { style: 'display:flex;align-items:center;gap:10px;margin-top:12px' },
      h('button', { type: 'button', class: 'indietro', 'aria-label': 'Torna ai corsi', onclick: chiudiPiano }, '‹ Corsi'),
      h('div', { style: 'min-width:0' }, h('div', { style: 'font-size:12px;color:var(--tenue)' }, h('i', { class: 'area', style: `background:${colorePer(corso)};margin-right:5px` }), corso ? nomeCorso(corso) : ''),
        h('div', { style: 'font-weight:700;font-size:17px' }, t.titolo))),
    resto > 0
      ? h('div', { class: 'quota', role: 'status' }, h('b', {}, `Restano ${num(resto)} ${unita} in ${giorni.length} ${giorni.length === 1 ? 'giorno' : 'giorni'}`),
        h('span', {}, `Da ${singolare(unita)} ${num(dopo(t.svolto, passoDi(t.unita)))} a ${num(t.totale)}${giorni.length > 1 ? `, circa ${num(media)} al giorno` : ''}.`))
      : h('div', { class: 'quota', role: 'status' }, h('b', {}, 'Piano completato')),
    h('div', { class: 'blocchetti', style: `--c:${colorePer(corso)}` }, Array.from({ length: 7 }, (_, i) => h('i', { class: i < Math.round((t.svolto / t.totale) * 7) ? 'p' : '' }))),
    h('div', { class: 'data-form', style: 'margin-top:12px' }, h('h2', { style: 'margin:0 0 8px;font-size:14px;color:var(--corsi)' }, 'Scadenza del piano'),
      h('div', { class: 'scelta', style: 'margin-top:0' }, scad, h('button', { type: 'button', class: 'grande', style: 'min-height:44px;font-size:15px;margin:0;width:auto;flex:none;padding:0 14px', onclick: () => {
        if (!scad.value) return mostraErrore('Scegli la data.');
        mostraErrore('');
        accoda('taskModifica', { id: t.id, quando: scad.value }, `Scadenza del piano: ${giornoLungo(scad.value)}, ${t.titolo}`);
      } }, 'Cambia'))),
    fatto, ...blocchi,
    giorni.length > visibili.length ? h('button', { class: 'piega', type: 'button', onclick: () => { pianoEsteso = true; disegnaCorsi(); } }, `Mostra gli altri ${giorni.length - visibili.length} giorni, fino a ${singolare(unita)} ${num(ultimo)}`) : null,
    pianoEsteso && giorni.length > 8 ? h('button', { class: 'piega', type: 'button', onclick: () => { pianoEsteso = false; disegnaCorsi(); } }, 'Mostra meno') : null,
    h('button', { type: 'button', class: 'cestino largo', 'aria-label': 'Elimina il piano', onclick: () => {
      if (!confirm(`Sei sicuro di voler eliminare "${t.titolo}"?`)) return;
      accoda('taskElimina', { id: t.id }, `Eliminato il piano: ${t.titolo}`); chiudiPiano();
    } }, icona(CESTINO)),
    ultime);
  disegnaUltime(ultime);
}
