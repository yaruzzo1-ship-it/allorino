// Schermata Corsi: elenco con task spuntabili, data d'esame con il conto dei giorni, ordine scelto da te.
let corsoAperto = '';
let riordino = null; // elenco degli id mentre «Riordina» è attivo
let tipoData = 'Esame';

function contoGiorni(c, oggi) {
  if (!c.dataEsame) return null;
  const d = giorniTra(oggi, c.dataEsame);
  const quanto = d < 0 ? 'passato' : d === 0 ? 'oggi' : d === 1 ? 'domani' : `tra ${d} giorni`;
  const nome = c.tipoData === 'Scadenza di studio' ? 'Scadenza di studio' : 'Esame';
  return h('div', { class: `conto ${c.tipoData === 'Scadenza di studio' ? 'scad' : 'vera'}` },
    h('span', {}, `${nome} ${quanto}`), h('span', {}, new Date(c.dataEsame + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })));
}

function blocchetti(c) {
  const tot = Math.max(c.totali, 1);
  return h('div', { class: 'blocchetti', style: `--c:${colorePer(c)}` }, Array.from({ length: tot }, (_, i) => h('i', { class: i < c.fatte ? 'p' : '' })));
}

function rigaTask(t) {
  return h('li', { class: t.fatto ? 'fatta' : '' },
    h('button', { class: 'tondo', type: 'button', 'aria-label': t.fatto ? 'Segna da fare' : 'Segna fatto', onclick: () => accoda('taskSpunta', { id: t.id, fatto: !t.fatto }, `Spuntato: ${t.titolo}`) }, icona(CERCHIO)),
    h('button', { class: 'voce', type: 'button', onclick: () => apriModifica({ id: t.id, azione: 'taskModifica', titolo: t.titolo, quando: t.quando, elimina: true }) },
      h('span', { class: 't' }, t.titolo),
      t.quando ? h('small', {}, `entro il ${giornoCorto(t.quando)}`) : null));
}

function dettaglio(c, s) {
  const nuovo = h('input', { placeholder: 'Nuovo task per questo corso', maxlength: 200, 'aria-label': 'Nuovo task' });
  const data = h('input', { type: 'date', 'aria-label': 'Data', value: c.dataEsame || '' });
  const tipi = h('div', { class: 'scelta', role: 'group', 'aria-label': 'Tipo di data', style: 'margin-top:0' }, [['Esame', 'Esame'], ['Scadenza di studio', 'Scadenza di studio']].map(([v, t]) =>
    h('button', { type: 'button', 'aria-pressed': tipoData === v, onclick: (e) => { tipoData = v; tipi.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget)); } }, t)));
  return [
    h('ul', { class: 'lista', style: 'margin-top:10px' }, s.task.filter((t) => t.corsoId === c.id && !t.unita).map(rigaTask)),
    ...s.task.filter((t) => t.corsoId === c.id && t.unita && t.totale > 0).map((t) => h('button', { class: 'piano-btn', type: 'button', 'aria-label': `Apri il piano di studio: ${t.titolo}`, onclick: () => apriPiano(t.id) },
      h('span', { class: 'corpo' }, h('b', {}, `Piano di studio: ${t.titolo}`),
        h('small', {}, `${t.unita.toLowerCase()} ${t.svolto} su ${t.totale}${t.quando ? ', entro ' + giornoCorto(t.quando) : ''}`),
        h('span', { class: 'blocchetti', style: `--c:${colorePer(c)};display:flex` }, Array.from({ length: 7 }, (_, i) => h('i', { class: i < Math.round((t.svolto / t.totale) * 7) ? 'p' : '' })))),
      h('span', { class: 'freccia', 'aria-hidden': 'true' }, '›'))),
    h('div', { class: 'scelta' }, nuovo, h('button', { type: 'button', onclick: () => {
      if (!nuovo.value.trim()) return;
      accoda('taskCrea', { id: nuovoId(), titolo: nuovo.value.trim(), corsoId: c.id, quando: '' }, `Aggiunto: ${nuovo.value.trim()}`);
      nuovo.value = '';
    } }, 'Aggiungi')),
    h('div', { class: 'data-form' }, tipi, h('div', { style: 'margin-top:8px' }, data),
      h('button', { class: 'grande', type: 'button', style: 'min-height:48px;font-size:16px;margin-top:8px', onclick: () => {
        if (!data.value) return mostraErrore('Scegli la data.');
        mostraErrore('');
        accoda('corsoData', { id: nuovoId(), corsoId: c.id, tipo: tipoData, data: data.value }, `Data creata: ${tipoData.toLowerCase()} il ${giornoCorto(data.value)}, ${c.nome}`);
      } }, 'Crea la data su Notion')),
  ];
}

function cartaCorso(c, s) {
  const aperto = corsoAperto === c.id;
  return h('div', { class: `corso${aperto ? ' aperto' : ''}` },
    h('h2', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-expanded': aperto, onclick: () => { corsoAperto = aperto ? '' : c.id; disegnaCorsi(); },
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } } },
      h('i', { class: 'area', style: `background:${colorePer(c)}` }), c.nome),
    h('div', { class: 'riga' }, c.drive ? h('a', { href: c.drive, target: '_blank', rel: 'noopener' }, 'Cartella Drive') : h('span', {}),
      h('span', { class: 'tenue' }, `${c.fatte} fatte, ${Math.max(c.totali - c.fatte, 0)} da fare`)),
    blocchetti(c), contoGiorni(c, s.oggi), aperto ? dettaglio(c, s) : null);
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
  const magistrale = s.corsi.filter((c) => c.anno !== 'Triennale'), triennale = s.corsi.filter((c) => c.anno === 'Triennale');
  const ultime = h('section', { class: 'ultime', 'aria-label': 'Ultime modifiche' });
  radice.replaceChildren(
    h('div', { class: 'testa-sez' }, h('span', {}), h('button', { type: 'button', class: 'mod', onclick: () => { riordino = s.corsi.map((c) => c.id); disegnaCorsi(); } }, 'Riordina')),
    ...magistrale.map((c) => cartaCorso(c, s)),
    triennale.length ? h('details', { class: 'dafare', style: 'margin-top:12px' }, h('summary', {}, 'Triennale'), ...triennale.map((c) => cartaCorso(c, s))) : null,
    ultime);
  disegnaUltime(ultime);
}
