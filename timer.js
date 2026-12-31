// Schermata Timer: pomodoro o libero, minuti registrati di oggi (modificabili) e «Aggiungi una sessione».
let timer = carica('timer', null); // { corso, modalita, inizio, pause }: conta anche con l'app chiusa, perché si calcola dagli istanti
let modalitaScelta = carica('modalita', '25+5');
if (!MODALITA_TASTI.includes(modalitaScelta)) modalitaScelta = modalitaScelta === '40+10' ? '40+5+40+10' : '25+5'; // il tasto «40+10» di prima ora è il ciclo a quattro fasi
let modificaAperta = '';
// Qui i tempi sono sempre in minuti (121 min, 24 min): si leggono in colonna.
const minuti = (m) => `${Math.round(m)} min`;
const daInput = (v) => quandoDa(v.slice(0, 10), v.slice(11, 16));
const perInput = (iso) => { const d = new Date(iso); return `${giornoLocale(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m).padStart(2, '0')) + ':' + String(s % 60).padStart(2, '0'); };
const salvaTimer = () => salva('timer', timer);

function oggiSuCorso(corsoId) {
  const s = vista();
  return s ? s.sessioni.filter((x) => x.corsoId === corsoId).reduce((t, x) => t + minutiNelGiorno(x, s.oggi), 0) : 0;
}

// Il timer scrive un blocco di studio per ogni periodo di studio (a 25+5, ogni 25 minuti): le sessioni sono i blocchi uniti dalla regola dei 29 minuti.
const BLOCCHI_PER_INVIO = 40; // lo script scrive al massimo 40 blocchi per chiamata

function concludi(adesso = Date.now()) {
  const blocchi = timerBlocchi(timer, adesso);
  const corsoId = timer.corso;
  const totale = blocchi.reduce((n, b) => n + b.minuti, 0);
  if (!blocchi.length) { timer = null; salvaTimer(); mostraErrore('Sessione sotto 1 minuto: non l\'ho salvata.'); return disegnaTimer(); }
  const s = vista();
  for (const b of blocchi) {
    const v = validaSessione({ inizio: b.inizio, fine: b.fine, pausa: 0 }, s ? s.sessioni : [], adesso, { conferma: true });
    if (!v.ok) { mostraErrore(`Non posso salvare: ${v.errore}. Usa «Aggiungi una sessione» per correggere gli orari.`); return; }
  }
  mostraErrore('');
  const corso = s && s.corsi.find((x) => x.id === corsoId);
  const gruppo = nuovoId(); // più invii dello stesso gesto: «Annulla ultimo» li toglie insieme
  for (let i = 0; i < blocchi.length; i += BLOCCHI_PER_INVIO) {
    const parte = blocchi.slice(i, i + BLOCCHI_PER_INVIO).map((b) => ({ id: nuovoId(), inizio: b.inizio, fine: b.fine }));
    accoda('sessioneCreaBlocchi', { corsoId, blocchi: parte, origine: 'Timer', conferma: true }, `Sessione: ${corso ? corso.nome : ''}, ${ore(totale)}`, gruppo);
  }
  timer = null;
  salvaTimer();
  disegnaTimer();
}

// L'orologio della scena, in piccolo, per la scheda Timer: lo spicchio colorato è il tempo già passato, la lancetta dice a che punto è.
function orologino(quota) {
  const giro = Math.PI * 2, c = 7, q = 6, strati = { bordo: '', faccia: '', spicchio: '', quarti: '', segno: '' };
  const p = (dove, x, y) => { strati[dove] += `M${x} ${y}h1v1h-1z`; };
  for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) {
    const r = Math.hypot(i, j);
    if (r < q + .4) p((Math.atan2(i, -j) + giro) % giro <= quota * giro ? 'spicchio' : 'faccia', c + i, c + j); else if (r < c + .4) p('bordo', c + i, c + j);
  }
  for (let k = 1; k <= q; k++) for (const [x, y] of [[k, 0], [-k, 0], [0, k], [0, -k]]) p('quarti', c + x, c + y); // l'orologio diviso in quattro
  for (let k = 0; k < q; k += .5) p('segno', Math.round(c + Math.sin(quota * giro) * k), Math.round(c - Math.cos(quota * giro) * k));
  return `<svg class="orologino" viewBox="0 0 15 15" shape-rendering="crispEdges">${Object.entries(strati).map(([nome, d]) => `<path class="${nome}" d="${d}"/>`).join('')}</svg>`;
}

// La scheda Timer in basso: a timer acceso è colorata da ogni schermata e mostra l'orologio e il tempo che manca (a «Libero» quello passato).
function aggiornaNav() {
  const tasto = document.querySelector('#nav [data-scheda="timer"]');
  if (!tasto) return;
  tasto.querySelector('.orologino')?.remove();
  if (!timer) { delete tasto.dataset.fase; tasto.removeAttribute('aria-label'); tasto.lastChild.textContent = 'Timer'; return; }
  const c = timerCalcola(timer, Date.now()), tempo = mmss(c.restanoMs ?? c.studioMs);
  tasto.dataset.fase = c.fase;
  tasto.prepend(icona(orologino(quotaFase(c))));
  tasto.lastChild.textContent = tempo;
  tasto.setAttribute('aria-label', `Timer, ${c.fase}: ${c.restanoMs === null ? 'passati' : 'mancano'} ${tempo}`);
}

function aggiornaCifre() {
  aggiornaNav();
  if (!timer) return;
  const c = timerCalcola(timer, Date.now());
  const ciclo = MODALITA[timer.modalita];
  $('t-vivo').dataset.fase = c.fase; // colore e simbolo (libro = studio, pausa) vengono da qui
  $('t-fase').textContent = c.manuale ? 'In pausa' : c.fase === 'studio' ? 'Studio' : 'Pausa';
  $('t-salta').hidden = !ciclo; // a «Libero» non c'è niente da saltare
  $('t-salta').disabled = c.manuale;
  $('t-salta-dove').textContent = (c.sospesa || c.fase) === 'studio' ? 'alla pausa' : 'allo studio';
  $('t-cifre').textContent = c.restanoMs === null ? mmss(c.studioMs) : mmss(c.restanoMs);
  $('t-cifre').classList.toggle('lunghe', $('t-cifre').textContent.length > 5); // da un'ora in su, altrimenti escono dalla cornice
  const lunghezza = ciclo ? c.faseMs : 3600000;
  const dentro = c.restanoMs === null ? c.studioMs % 3600000 : lunghezza - c.restanoMs;
  $('t-barra').childNodes.forEach((i, k) => i.classList.toggle('p', k < Math.round((dentro / lunghezza) * 26)));
  const sessione = c.studioMs / 60000, oggi = oggiSuCorso(timer.corso) + sessione;
  $('t-sessione').textContent = ore(sessione); $('t-sessione').className = `tot-${coloreOre(sessione)}`;
  $('t-oggi').textContent = ore(oggi); $('t-oggi').className = `tot-${coloreOre(oggi)}`;
  $('t-pausa').textContent = c.manuale ? 'Riavvia' : 'Pausa';
  const ora = ricontrolla(timer, Date.now());
  $('t-ricontrolla').hidden = !ora;
  $('t-ricontrolla').textContent = ora ? `Ricontrolla il telefono alle ${ora}` : '';
}

function iniziaTimer() {
  const radice = $('s-timer');
  // Ogni modalità col suo ciclo ha una torta con uno spicchio per fase (verde studio, rosso pausa) e l'etichetta breve; «Libero» non ha cicli e si vede diverso.
  const modi = h('div', { class: 'scelta', role: 'group', 'aria-label': 'Modalità' }, MODALITA_TASTI.map((m) => {
    const ciclo = MODALITA[m];
    return h('button', { type: 'button', class: ciclo ? null : 'libero', 'aria-pressed': m === modalitaScelta,
      'aria-label': ciclo ? ciclo.map(([min, fase]) => `${min} minuti di ${fase}`).join(', ') : 'Libero, senza pause automatiche', onclick: (e) => {
        if (timer) return; // a timer avviato la modalità non cambia
        modalitaScelta = m; salva('modalita', m);
        modi.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
      } },
    h('span', { class: 'modo' },
      ciclo ? h('i', { class: 'torta', 'aria-hidden': 'true', style: `background:${tortaCiclo(ciclo)}` }) : h('b', { class: 'inf', 'aria-hidden': 'true' }, '∞'),
      h('span', { class: ciclo && ciclo.length > 2 ? 'modo-t lungo' : 'modo-t' }, ciclo ? etichettaCiclo(ciclo) : 'Libero')));
  }));
  const barra = h('div', { class: 'barra', id: 't-barra', 'aria-hidden': 'true' }, Array.from({ length: 26 }, () => h('i')));
  // aggiungi una sessione
  const aCorso = h('select', { id: 'a-corso', 'aria-label': 'Corso' });
  const aIni = h('input', { type: 'datetime-local', 'aria-label': 'Inizio' }), aFin = h('input', { type: 'datetime-local', 'aria-label': 'Fine' });
  const aConf = h('input', { type: 'checkbox', id: 'a-conf' });
  const aEsito = h('p', { class: 'esito', role: 'status' });
  const valuta = () => {
    if (!aIni.value || !aFin.value) { aEsito.textContent = ''; return null; }
    const s = vista();
    const v = validaSessione({ inizio: daInput(aIni.value), fine: daInput(aFin.value), pausa: 0 }, s ? s.sessioni : [], Date.now(), { conferma: aConf.checked });
    aEsito.textContent = v.ok ? `Durata ${ore(v.minuti)}` : v.serveConferma ? 'Dura più di 12 ore: spunta la conferma.' : v.errore[0].toUpperCase() + v.errore.slice(1);
    aEsito.style.color = v.ok ? 'var(--corsi)' : 'var(--rosso)';
    aConfRiga.hidden = !v.serveConferma;
    return v;
  };
  const aConfRiga = h('label', { hidden: true }, aConf, ' Confermo, è una sessione lunga');
  [aIni, aFin, aConf].forEach((c) => c.addEventListener('input', valuta));
  const aggiungi = h('details', { class: 'dafare agg-det', id: 'aggiungi' }, h('summary', {}, 'Aggiungi una sessione'),
    h('form', { class: 'agg', onsubmit: (e) => e.preventDefault() },
      h('section', { class: 'blocco' }, h('h2', {}, 'Corso'), aCorso),
      h('section', { class: 'blocco' }, h('h2', {}, 'Inizio'), aIni),
      h('section', { class: 'blocco' }, h('h2', {}, 'Fine'), aFin),
      aConfRiga, aEsito,
      h('button', { class: 'grande', type: 'button', style: 'margin-top:6px', onclick: () => {
        const v = valuta();
        if (!aCorso.value) return mostraErrore('Scegli il corso.');
        if (!v || !v.ok) return;
        mostraErrore('');
        accoda('sessioneCrea', { id: nuovoId(), corsoId: aCorso.value, inizio: daInput(aIni.value), fine: daInput(aFin.value), pausa: 0, origine: 'Aggiunta a mano', conferma: aConf.checked }, `Sessione aggiunta: ${ore(v.minuti)}`);
        aIni.value = ''; aFin.value = ''; aEsito.textContent = '';
      } }, 'Aggiungi la sessione')));

  radice.append(
    h('div', { class: 'blocco-timer' },
    h('select', { id: 't-sel', 'aria-label': 'Corso che stai studiando' }), modi,
    h('div', { id: 't-fuori' }, h('button', { class: 'enorme', id: 't-avvia', type: 'button', onclick: () => {
      if (!$('t-sel').value) return mostraErrore('Scegli il corso che stai studiando.');
      mostraErrore('');
      timer = { corso: $('t-sel').value, modalita: modalitaScelta, inizio: Date.now(), pause: [] };
      salvaTimer(); disegnaTimer();
    } }, 'Avvia')),
    h('div', { id: 't-vivo', hidden: true },
      h('div', { class: 'quadrante' }, h('div', { class: 'fase' }, h('span', { class: 'badge-fase', 'aria-hidden': 'true' }, icona(icona_('libro')), icona(icona_('tazza'))), h('span', { id: 't-fase' })),
      h('div', { class: 'digiti', id: 't-cifre', role: 'timer' }), barra,
      h('p', { class: 'tenue', id: 't-ricontrolla', style: 'text-align:center;margin:0', hidden: true })),
      h('div', { class: 'due' }, h('div', { class: 'stat' }, h('span', {}, 'Questa sessione'), h('b', { id: 't-sessione' })), h('div', { class: 'stat' }, h('span', {}, 'Oggi su questo corso'), h('b', { id: 't-oggi' }))),
      h('div', { class: 'riga-pausa' },
        h('button', { class: 'enorme', id: 't-pausa', type: 'button', onclick: () => {
          const ultima = timer.pause[timer.pause.length - 1];
          if (ultima && ultima.a === null) ultima.a = Date.now(); else timer.pause.push({ da: Date.now(), a: null });
          salvaTimer(); aggiornaCifre();
        } }, 'Pausa'),
        h('button', { class: 'salta', id: 't-salta', type: 'button', onclick: () => { timer = timerSalta(timer, Date.now()); salvaTimer(); aggiornaCifre(); } },
          h('span', {}, icona(icona_('salta')), ' Salta'), h('small', { id: 't-salta-dove' }))),
      h('div', { class: 'scelta' }, h('button', { type: 'button', style: 'min-height:48px;font-weight:600;flex:2', onclick: () => concludi() }, 'Concludi e salva')))),
    aggiungi,
    h('h2', {}, 'Minuti registrati'),
    h('p', { class: 'chiave-durata' }, ['meno di 40 min', 'da 40 min', 'da 80 min'].map((t, i) => h('span', {}, h('i', { class: `dura-${i}`, 'aria-hidden': 'true' }), t))),
    h('div', { id: 't-registrati' }));
  setInterval(() => { if (timer) aggiornaCifre(); }, 1000);
}

const minutiSessioneNelGiorno = (x, giorno) => x.blocchi.reduce((n, b) => n + minutiNelGiorno(b, giorno), 0);

// Una sessione è un gruppo di blocchi: aperta, mostra ogni blocco (modificabile ed eliminabile) e il tasto per eliminarla tutta.
function rigaSessione(x, giorno, s) {
  const aperta = modificaAperta === x.id;
  const corso = s.corsi.find((c) => c.id === x.corsoId);
  const nome = corso ? nomeCorso(corso) : x.corso;
  if (!aperta) {
    return h('li', { class: `dura-${fasciaSessione(minutiSessioneNelGiorno(x, giorno))}` },
      h('div', { class: 'voce' }, h('span', { class: 't' }, x.fine ? `Dalle ${orario(x.inizio)} alle ${orario(x.fine)}` : 'Solo il giorno'),
        h('small', {}, nome)),
      // un rettangolino per ogni blocco della sessione, accanto ai minuti: si vede quanti sono prima di aprire la modifica
      h('span', { class: 'minuti px' }, h('span', { class: 'pila', role: 'img', 'aria-label': x.blocchi.length === 1 ? '1 blocco' : `${x.blocchi.length} blocchi` }, x.blocchi.map(() => h('i'))),
        minuti(minutiSessioneNelGiorno(x, giorno))),
      x.fine ? h('button', { type: 'button', class: 'mod icona-btn', 'aria-label': 'Modifica la sessione', onclick: () => { modificaAperta = x.id; disegnaTimer(); } }, icona(PENNA)) : null);
  }
  const rigaBlocco = (b) => {
    // L'ora è grande e la data piccola, per inizio e per fine: nel blocco conta l'orario. `valore()` è «AAAA-MM-GGTHH:mm» come il campo unico di prima.
    const campo = (nome, iso) => {
      const data = h('input', { type: 'date', value: iso.slice(0, 10), 'aria-label': `${nome}: data`, class: 'data-piccola' });
      const ora = h('input', { type: 'time', value: iso.slice(11, 16), 'aria-label': `${nome}: ora`, class: 'ora-grande' });
      return { campi: [data, ora], el: h('div', { class: 'campo-dh' }, h('small', {}, nome), ora, data), valore: () => (data.value && ora.value ? `${data.value}T${ora.value}` : '') };
    };
    const ini = campo('Inizio', perInput(b.inizio)), fin = campo('Fine', perInput(b.fine));
    const durata = h('span', { class: 'px', style: 'font-size:24px;line-height:1;color:var(--timer)' }, minuti(b.minuti));
    const esito = h('p', { class: 'esito', role: 'status', style: 'margin:6px 0 0;color:var(--rosso);font-size:14px', hidden: true });
    const salvaB = h('button', { type: 'button', class: 'salva-verde', style: 'flex:1;min-height:44px', onclick: () => {
      const v = controlla();
      if (!v || !v.ok) return;
      accoda('sessioneModifica', { id: b.id, inizio: daInput(ini.valore()), fine: daInput(fin.valore()) }, `Modificato il blocco delle ${orario(daInput(ini.valore()))}`);
    } }, 'Salva');
    // a ogni cambio: durata del blocco, e se gli orari non vanno (fine prima dell'inizio, futuro, sovrapposizione) si segna subito in rosso
    const controlla = () => {
      if (!ini.valore() || !fin.valore()) { durata.textContent = '—'; salvaB.disabled = true; return null; }
      const v = validaSessione({ inizio: daInput(ini.valore()), fine: daInput(fin.valore()), pausa: b.pausa || 0 }, s.sessioni, Date.now(), { conferma: true, escludi: b.id });
      durata.textContent = v.ok ? minuti(v.minuti) : minuti(Math.max(0, (new Date(daInput(fin.valore())) - new Date(daInput(ini.valore()))) / 60000));
      [...ini.campi, ...fin.campi].forEach((c) => { c.style.borderColor = v.ok ? '' : 'var(--rosso)'; c.style.color = v.ok ? '' : 'var(--rosso)'; });
      esito.hidden = v.ok; esito.textContent = v.ok ? '' : v.errore[0].toUpperCase() + v.errore.slice(1);
      salvaB.disabled = !v.ok;
      return v;
    };
    [...ini.campi, ...fin.campi].forEach((c) => c.addEventListener('input', controlla));
    return h('div', { class: 'blocco-s' }, // una riga gialla a sinistra delimita il blocco
      h('div', { style: 'display:flex;justify-content:flex-end;margin-bottom:4px' }, durata),
      h('div', { class: 'scelta', style: 'margin-top:0' }, ini.el, fin.el),
      esito,
      h('div', { class: 'scelta', style: 'margin-top:6px' }, salvaB,
        h('button', { type: 'button', class: 'cestino', style: 'min-height:44px', 'aria-label': 'Elimina il blocco', onclick: () => accoda('sessioneElimina', { id: b.id }, `Eliminato il blocco delle ${orario(b.inizio)}`) }, icona(CESTINO))));
  };
  return h('li', { class: 'aperta' }, h('div', { class: 'modifica-reg' },
    h('p', { class: 'corso-reg' }, nome, ' · ', h('b', { class: `tot-${coloreOre(x.minuti)}` }, ore(x.minuti))),
    ...x.blocchi.map((b) => rigaBlocco(b)).reverse(), // il blocco partito per ultimo sta in alto
    h('div', { class: 'scelta' },
      h('button', { type: 'button', style: 'min-height:44px', onclick: () => { modificaAperta = ''; disegnaTimer(); } }, 'Chiudi'),
      h('button', { type: 'button', class: 'cestino', style: 'flex:2;display:flex;gap:6px;align-items:center;justify-content:center;font-weight:600', 'aria-label': 'Elimina la sessione', onclick: () => {
        if (!confirm(`Sei sicuro di voler eliminare questa sessione (${ore(x.minuti)}, ${x.blocchi.length === 1 ? '1 blocco' : x.blocchi.length + ' blocchi'})?`)) return;
        const gruppo = nuovoId();
        modificaAperta = '';
        x.blocchi.forEach((b) => accoda('sessioneElimina', { id: b.id }, `Eliminata la sessione delle ${orario(x.inizio)}`, gruppo));
      } }, icona(CESTINO), ' Elimina la sessione'))));
}

function disegnaTimer() {
  const s = vista();
  if (!s) { $('t-registrati').replaceChildren(h('p', { class: 'vuoto' }, 'Apri le impostazioni e inserisci indirizzo e chiave dello script.')); return; }
  selezionaCorso($('t-sel'), s.corsi, 'Scegli il corso');
  selezionaCorso($('a-corso'), s.corsi, 'Scegli il corso');
  if (timer && !$('t-sel').value) $('t-sel').value = timer.corso;
  if (timer) $('t-sel').disabled = true; else $('t-sel').disabled = false;
  $('t-fuori').hidden = !!timer;
  $('t-vivo').hidden = !timer;
  aggiornaCifre();
  // Le sessioni di oggi e dei sette giorni prima. Se una modifica divide o unisce la sessione aperta, la sua chiave cambia e il pannello si chiude.
  const sessioni = raggruppaSessioni(s.sessioni);
  if (modificaAperta && !sessioni.some((x) => x.id === modificaAperta)) modificaAperta = '';
  const gruppo = (g, nome, sempre) => {
    const lista = sessioni.filter((x) => minutiSessioneNelGiorno(x, g) > 0 || giornoDi(x.inizio) === g).sort((a, b) => (a.inizio < b.inizio ? 1 : -1));
    if (!lista.length && !sempre) return null;
    const tot = lista.reduce((n, x) => n + minutiSessioneNelGiorno(x, g), 0);
    return [h('p', { class: 'giorno' }, h('b', {}, nome), h('span', { class: `tot-${coloreOre(tot)}` }, ore(tot))),
      lista.length ? h('ul', { class: 'lista registri' }, lista.map((x) => rigaSessione(x, g, s))) : h('p', { class: 'vuoto' }, 'Nessuna sessione registrata oggi.')];
  };
  const nomeGiorno = (g) => new Date(g + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'short' });
  $('t-registrati').replaceChildren(gruppo(s.oggi, 'Oggi', true), ...Array.from({ length: 7 }, (_, i) => gruppo(piuGiorni(s.oggi, -i - 1), i === 0 ? 'Ieri' : nomeGiorno(piuGiorni(s.oggi, -i - 1)), false)));
}
