// Schermata Corsi: elenco con task spuntabili, task fatte da poco, data d'esame con il conto dei giorni, ordine scelto da te.
const GIORNI_FATTE = 7; // le task fatte restano consultabili per una settimana
let corsoAperto = '';
let riordino = null; // elenco degli id mentre «Riordina» è attivo
let tipoData = 'Esame';
let votoAperto = ''; // id del corso di cui stai scegliendo il voto

function contoGiorni(c, oggi) {
  if (!c.dataEsame) return null;
  const d = giorniTra(oggi, c.dataEsame);
  const quanto = d < 0 ? 'passato' : d === 0 ? 'oggi' : d === 1 ? 'domani' : `tra ${d} giorni`;
  const nome = c.tipoData === 'Scadenza di studio' ? 'Scadenza di studio' : 'Esame';
  return h('div', { class: `conto ${c.tipoData === 'Scadenza di studio' ? 'scad' : 'vera'}` },
    h('span', {}, `${nome} ${quanto}`), h('span', {}, new Date(c.dataEsame + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })));
}

// Un blocchetto per ogni task: parte vuota e si colora con le fatte da meno di una settimana (poi passano nel menu «Task fatte» e non contano più).
function blocchetti(c, daFare, fatte) {
  const tot = Math.min(daFare + fatte, 14);
  return h('div', { class: 'blocchetti', style: `--c:${colorePer(c)}` }, Array.from({ length: tot }, (_, i) => h('i', { class: i < Math.min(fatte, tot) ? 'p' : '' })));
}

const fattaDaPoco = (t, oggi) => t.fatto && (!t.modificata || giorniTra(giornoDi(t.modificata), oggi) <= GIORNI_FATTE);
const fattaVecchia = (t, oggi) => t.fatto && !fattaDaPoco(t, oggi);
// Il voto in alto a destra: «28» o «30L».
const votoDi = (c) => (c.voto ? `${c.voto}${c.lode ? 'L' : ''}` : '');

function rigaTask(t) {
  return h('li', { class: t.fatto ? 'fatta' : '' },
    h('button', { class: 'tondo', type: 'button', 'aria-label': t.fatto ? 'Segna da fare' : 'Segna fatto', onclick: () => accoda('taskSpunta', { id: t.id, fatto: !t.fatto }, `Spuntato: ${t.titolo}`) }, icona(CERCHIO)),
    h('button', { class: 'voce', type: 'button', onclick: () => apriModifica({ id: t.id, azione: 'taskModifica', titolo: t.titolo, quando: t.quando, elimina: true }) },
      h('span', { class: 't' }, t.titolo),
      t.quando ? h('small', {}, `entro il ${giornoCorto(t.quando)}`) : null));
}

function dettaglio(c, s) {
  const nuovo = h('input', { placeholder: 'Nuovo task', maxlength: 200, 'aria-label': 'Nuovo task' });
  const vecchie = s.task.filter((t) => t.corsoId === c.id && fattaVecchia(t, s.oggi));
  const recenti = s.task.filter((t) => t.corsoId === c.id && fattaDaPoco(t, s.oggi));
  const data = h('input', { type: 'date', 'aria-label': 'Data', value: c.dataEsame || '' });
  const tipi = h('div', { class: 'scelta', role: 'group', 'aria-label': 'Tipo di data', style: 'margin-top:0' }, [['Esame', 'Esame'], ['Scadenza di studio', 'Scadenza di studio']].map(([v, t]) =>
    h('button', { type: 'button', 'aria-pressed': tipoData === v, onclick: (e) => { tipoData = v; tipi.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget)); } }, t)));
  return [
    h('ul', { class: 'lista', style: 'margin-top:10px' }, [...s.task.filter((t) => t.corsoId === c.id && !t.fatto && !t.unita), ...recenti.filter((t) => !t.unita)].map(rigaTask)),
    ...s.task.filter((t) => t.corsoId === c.id && !t.fatto && t.unita && t.totale > 0).map((t) => h('button', { class: 'piano-btn', type: 'button', 'aria-label': `Apri il piano di studio: ${t.titolo}`, onclick: () => apriPiano(t.id) },
      h('span', { class: 'corpo' }, h('b', {}, `Piano di studio: ${t.titolo}`),
        h('small', {}, `${t.unita.toLowerCase()} ${num(t.svolto)} su ${num(t.totale)}${t.quando ? ', entro ' + giornoCorto(t.quando) : ''}`),
        h('span', { class: 'blocchetti', style: `--c:${colorePer(c)};display:flex` }, Array.from({ length: 7 }, (_, i) => h('i', { class: i < Math.round((t.svolto / t.totale) * 7) ? 'p' : '' })))),
      h('span', { class: 'freccia', 'aria-hidden': 'true' }, '›'))),
    recenti.some((t) => t.unita) ? h('ul', { class: 'lista' }, recenti.filter((t) => t.unita).map(rigaTask)) : null,
    h('div', { class: 'scelta' }, nuovo, h('button', { type: 'button', onclick: () => {
      if (!nuovo.value.trim()) return;
      accoda('taskCrea', { id: nuovoId(), titolo: nuovo.value.trim(), corsoId: c.id, quando: '' }, `Aggiunto: ${nuovo.value.trim()}`);
      nuovo.value = '';
    } }, 'Aggiungi')),
    vecchie.length ? h('details', { class: 'fatte' }, h('summary', {}, 'Task fatte', h('span', { class: 'cn g' }, vecchie.length)), h('ul', { class: 'lista' }, vecchie.map(rigaTask))) : null,
    h('div', { class: 'data-form' }, tipi, h('div', { style: 'margin-top:8px' }, data),
      h('button', { class: 'grande', type: 'button', style: 'min-height:48px;font-size:16px;margin-top:8px', onclick: () => {
        if (!data.value) return mostraErrore('Scegli la data.');
        mostraErrore('');
        accoda('corsoData', { id: nuovoId(), corsoId: c.id, tipo: tipoData, data: data.value }, `Data creata: ${tipoData.toLowerCase()} il ${giornoCorto(data.value)}, ${c.nome}`);
      } }, 'Crea la data su Notion'),
    c.anno === 'Triennale' ? null : c.stato === 'Fatto'
      ? h('button', { class: 'fissa', type: 'button', onclick: () => { accoda('corsoStato', { corsoId: c.id, fatto: false }, `Corso riaperto: ${c.nome}`); corsoAperto = ''; } }, 'Riapri il corso')
      : votoAperto === c.id ? formVoto(c) : h('button', { class: 'fissa', type: 'button', onclick: () => { votoAperto = c.id; disegnaCorsi(); } }, 'Ho completato il corso')),
  ];
}

// Completare un corso: voto (18-30, con lode) oppure «Senza voto» per le idoneità.
function formVoto(c) {
  const voto = h('input', { type: 'number', min: 18, max: 30, step: 1, placeholder: 'Voto (18-30)', 'aria-label': 'Voto' });
  const lode = h('input', { type: 'checkbox', 'aria-label': 'Lode' });
  const fine = (v, l) => {
    accoda('corsoStato', { corsoId: c.id, fatto: true, voto: v, lode: l }, `Corso completato: ${c.nome}${v ? ', ' + v + (l ? 'L' : '') : ''}`);
    votoAperto = ''; corsoAperto = '';
  };
  return h('div', { class: 'agg', style: 'margin-top:8px' },
    h('div', { class: 'scelta', style: 'margin-top:0' }, voto, h('label', { style: 'display:flex;align-items:center;gap:6px;flex:none;margin:0' }, lode, ' Lode')),
    h('div', { class: 'scelta' },
      h('button', { type: 'button', class: 'grande', style: 'margin:0;min-height:44px;font-size:15px', onclick: () => {
        const n = Number(voto.value);
        if (!Number.isInteger(n) || n < 18 || n > 30) return mostraErrore('Il voto è un numero intero da 18 a 30.');
        if (lode.checked && n !== 30) return mostraErrore('La lode c\'è solo con 30.');
        mostraErrore(''); fine(n, lode.checked);
      } }, 'Conferma'),
      h('button', { type: 'button', onclick: () => fine(null, false) }, 'Senza voto'),
      h('button', { type: 'button', onclick: () => { votoAperto = ''; disegnaCorsi(); } }, 'Annulla')));
}

function cartaCorso(c, s) {
  const aperto = corsoAperto === c.id;
  const daFare = s.task.filter((t) => t.corsoId === c.id && !t.fatto).length;
  const fatteN = s.task.filter((t) => t.corsoId === c.id && fattaDaPoco(t, s.oggi)).length;
  return h('div', { class: `corso${aperto ? ' aperto' : ''}${c.stato === 'Fatto' || c.anno === 'Triennale' ? ' completo' : ''}` },
    h('h2', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-expanded': aperto, onclick: () => { corsoAperto = aperto ? '' : c.id; disegnaCorsi(); },
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } } },
      h('i', { class: 'area', style: `background:${colorePer(c)}` }), c.nome, votoDi(c) ? h('span', { class: 'voto' }, votoDi(c)) : null),
    h('div', { class: 'riga' }, c.drive ? h('a', { href: c.drive, target: '_blank', rel: 'noopener' }, 'Cartella Drive') : h('span', {}),
      h('span', { class: 'tenue' }, [daFare ? `${daFare} da fare` : 'Niente da fare', fatteN ? `, ${fatteN} fatte` : ''].join(''))),
    blocchetti(c, daFare, fatteN), contoGiorni(c, s.oggi), aperto ? dettaglio(c, s) : null);
}

function disegnaRiordino(s) {
  const per = new Map(s.corsi.map((c) => [c.id, c]));
  const sposta = (i, d) => { const j = i + d; if (j < 0 || j >= riordino.length) return; [riordino[i], riordino[j]] = [riordino[j], riordino[i]]; disegnaCorsi(); };
  $('s-corsi').replaceChildren(
    h('div', { class: 'testa-sez' }, h('h2', { style: 'margin:0' }, 'Riordina'), h('button', { type: 'button', class: 'grande', style: 'width:auto;margin:0;min-height:40px;padding:6px 16px;font-size:15px', onclick: () => {
      accoda('corsiOrdine', { ordine: riordino }, 'Riordinati i corsi');
      riordino = null;
      disegnaCorsi();
    } }, 'Fatto')),
    h('ul', { class: 'lista', style: 'margin-top:14px' }, riordino.map((id, i) => h('li', { class: 'ordine' },
      h('i', { class: 'area', style: `background:${colorePer(per.get(id))}` }), h('span', { class: 't' }, per.get(id).nome),
      h('button', { type: 'button', 'aria-label': 'Sposta su', onclick: () => sposta(i, -1) }, '↑'), h('button', { type: 'button', 'aria-label': 'Sposta giù', onclick: () => sposta(i, 1) }, '↓')))));
}

function iniziaCorsi() {}

function disegnaCorsi() {
  const s = vista();
  const radice = $('s-corsi');
  if (!s) { radice.replaceChildren(h('p', { class: 'vuoto' }, 'Apri le impostazioni e inserisci indirizzo e chiave dello script.')); return; }
  if (riordino) return disegnaRiordino(s);
  if (pianoAperto) return disegnaPiano(s);
  // i corsi completati vanno in fondo, sopra la triennale
  const magistrale = s.corsi.filter((c) => c.anno !== 'Triennale').sort((x, y) => (x.stato === 'Fatto') - (y.stato === 'Fatto')), triennale = s.corsi.filter((c) => c.anno === 'Triennale');
  const ultime = h('section', { class: 'ultime', 'aria-label': 'Ultime modifiche' });
  radice.replaceChildren(
    h('div', { class: 'testa-sez' }, h('span', {}), h('button', { type: 'button', class: 'mod', onclick: () => { riordino = s.corsi.map((c) => c.id); disegnaCorsi(); } }, 'Riordina')),
    ...magistrale.map((c) => cartaCorso(c, s)),
    triennale.length ? h('details', { class: 'dafare triennale', style: 'margin-top:12px' }, h('summary', {}, 'Triennale'), ...triennale.map((c) => cartaCorso(c, s))) : null,
    ultime);
  disegnaUltime(ultime);
}
