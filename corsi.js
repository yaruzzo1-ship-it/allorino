// Schermata Corsi: elenco con task spuntabili, task fatte da poco, data d'esame con il conto dei giorni, ordine scelto da te.
const GIORNI_FATTE = 7; // le task fatte restano consultabili per una settimana
const POSTA = 'https://outlook.cloud.microsoft/mail/';
const APPELLI = 'https://uninsubria.esse3.cineca.it/auth/studente/Appelli/AppelliF.do?menu_opened_cod=menu_link-navbox_studenti_Esami';
const FISICA = 'https://www.uninsubria.it/formazione/offerta-formativa/corsi-di-laurea/fisica-0';
const ELEARNING = 'https://elearning.uninsubria.it/my/courses.php';
// Teams: su Android chiede di aprire l'app; se non c'è, o altrove, si apre la pagina web.
const TEAMS_WEB = 'https://teams.microsoft.com/', android = /Android/.test(navigator.userAgent);
const TEAMS_APP = `intent://teams.microsoft.com/#Intent;scheme=msteams;package=com.microsoft.teams;S.browser_fallback_url=${encodeURIComponent(TEAMS_WEB)};end`;
const porta = (nome, simbolo, href, descrizione = nome) => h('a', { href, ...(href.startsWith('https') ? { target: '_blank' } : {}), rel: 'noopener', title: descrizione, 'aria-label': descrizione }, icona(simbolo), nome);
let corsoAperto = '';
let riordino = null; // elenco degli id mentre «Riordina» è attivo
let tipoData = 'Esame';
let dataAperta = ''; // id del corso con la tendina «Esame / Scadenza di studio» aperta
const bozzaTask = {}; // corso → { titolo, data, ora, aperta }: il «Nuovo task» che stai scrivendo
let votoAperto = ''; // id del corso di cui stai scegliendo il voto

// Il nome con l'emoji che il corso ha su Notion (l'icona della pagina).
const nomeCorso = (c) => (c.icona ? `${c.icona} ${c.nome}` : c.nome);

function contoGiorni(c, s) {
  if (!c.dataEsame) return null;
  const d = giorniTra(s.oggi, c.dataEsame);
  const quanto = d < 0 ? 'passato' : d === 0 ? 'oggi' : d === 1 ? 'domani' : `tra ${d} giorni`;
  const nome = c.tipoData === 'Scadenza di studio' ? 'Scadenza di studio' : 'Esame';
  return h('div', { class: `conto ${c.tipoData === 'Scadenza di studio' ? 'scad' : 'vera'}` },
    h('span', {}, `${nome} ${quanto}`), h('span', {}, new Date(c.dataEsame + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })),
    giorniTra(s.oggi, c.dataEsame) < 0 ? null : // una data già passata non si cancella
     h('button', { type: 'button', class: 'cestino-pic', 'aria-label': `Elimina la data: ${nome.toLowerCase()}`, onclick: () => {
      const evento = (s.esami || []).find((e) => e.titolo.endsWith(`: ${c.nome}`) && giornoDi(e.quando) === c.dataEsame);
      accoda('esameElimina', { id: evento && evento.id, corsoId: c.id }, `Eliminata la data: ${nome.toLowerCase()}, ${c.nome}`);
    } }, icona(CESTINO)));
}

// Quanto del piano è fatto, contando da dove parte (da pagina 100 a 210: a 150 sei quasi a metà).
const barraPiano = (t, corso) => barraBlocchi(Math.max(0, t.svolto - (t.inizio || 0)), t.totale - (t.inizio || 0), colorePer(corso));
// I piani di studio aperti di un corso: sono le voci di menu del suo computer.
const pianiDi = (corsoId, s) => s.task.filter((t) => t.corsoId === corsoId && !t.fatto && t.unita && t.totale > 0).sort(perScadenza);
// La scheda del corso e la pagina del piano hanno lo stesso menu: la voce scelta è accesa, le altre si aprono.
function voceMenu(t, corso, scelta) {
  return h('button', { class: 'piano-btn', type: 'button', 'aria-current': scelta ? 'true' : false, 'aria-label': `${scelta ? 'Piano di studio aperto' : 'Apri il piano di studio'}: ${t.titolo}`, onclick: () => { if (!scelta) apriPiano(t.id); } },
    h('span', { class: 'cursore', 'aria-hidden': 'true' }, icona(aPixel(['#....', '##...', '###..', '####.', '#####', '####.', '###..', '##...', '#....']))),
    h('span', { class: 'corpo' }, h('b', {}, t.titolo),
      h('small', {}, `Piano di studio: ${t.unita.toLowerCase()} ${num(t.svolto)} su ${num(t.totale)}${t.quando ? ', entro ' + giornoCorto(t.quando) : ''}`),
      scelta ? null : barraPiano(t, corso)));
}

// La barra a blocchi: un blocco per ogni cosa da fare (fino a 20; oltre, ogni blocco ne vale di più), colorati quelli fatti. Mai tutta piena se manca qualcosa, mai vuota se c'è qualcosa di fatto.
function barraBlocchi(fatte, tot, colore, extra = '') {
  const n = Math.min(Math.ceil(tot), 20);
  const pieni = tot <= 0 ? 0 : Math.max(fatte > 0 ? 1 : 0, Math.min(fatte >= tot ? n : n - 1, Math.round((fatte / tot) * n)));
  return h('div', { class: 'blocchetti', role: 'img', 'aria-label': `${num(fatte)} su ${num(tot)}`, style: `--c:${colore}${extra}` }, Array.from({ length: n }, (_, i) => h('i', { class: i < pieni ? 'p' : '' })));
}
const blocchetti = (c, daFare, fatte) => barraBlocchi(fatte, daFare + fatte, colorePer(c));

const fattaDaPoco = (t, oggi) => t.fatto && (!t.modificata || giorniTra(giornoDi(t.modificata), oggi) <= GIORNI_FATTE);
const fattaVecchia = (t, oggi) => t.fatto && !fattaDaPoco(t, oggi);
// Il voto in alto a destra: «28» o «30L».
const votoDi = (c) => (c.voto ? `${c.voto}${c.lode ? 'L' : ''}` : '');

// «entro il lun 21 dic 21:00»: giorno, data e, se c'è, l'ora; il colore è quello dell'urgenza come in Da fare.
function entroIl(quando, oggi) {
  const d = giorniTra(oggi, giornoDi(quando));
  const data = new Date(giornoDi(quando) + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  const classe = d < 0 ? 'r' : d === 0 ? 'a' : d <= 2 ? 'g' : d <= 7 ? 'b' : 'n';
  return h('span', { class: `sc ${classe}` }, `entro il ${data}${quando.length > 10 ? ' ' + orario(quando) : ''}`);
}

function rigaTask(t, oggi) {
  return h('li', { class: t.fatto ? 'fatta' : '' },
    h('button', { class: 'tondo', type: 'button', 'aria-label': t.fatto ? 'Segna da fare' : 'Segna fatto', onclick: () => accoda('taskSpunta', { id: t.id, fatto: !t.fatto }, `Spuntato: ${t.titolo}`) }, icona(CERCHIO)),
    h('button', { class: 'voce', type: 'button', onclick: () => apriModifica({ id: t.id, azione: 'taskModifica', titolo: t.titolo, quando: t.quando, nota: t.nota, elimina: true }) },
      h('span', { class: 't' }, t.titolo)),
    t.quando || t.nota ? h('span', { class: 'quando' }, t.nota ? h('span', { class: 'nota-ic', role: 'img', 'aria-label': 'Ha una nota' }, icona(NOTA)) : null, t.quando ? entroIl(t.quando, oggi) : null) : null);
}

// Le task di un corso per scadenza: quelle senza data in fondo.
const perScadenza = (x, y) => (x.quando && y.quando ? (x.quando < y.quando ? -1 : x.quando > y.quando ? 1 : 0) : x.quando ? -1 : y.quando ? 1 : 0);

// «Nuovo task»: titolo e, sotto, data e ora (facoltative); il tasto + è alto quanto tutti e due. La bozza resta qui perché la schermata si ridisegna a ogni modifica.
function formNuovoTask(c) {
  const b = bozzaTask[c.id] ||= { titolo: '', data: '', ora: '' };
  const nuovo = h('input', { placeholder: 'Nuovo task', maxlength: 200, 'aria-label': 'Nuovo task', value: b.titolo });
  nuovo.addEventListener('input', () => { b.titolo = nuovo.value; });
  const data = h('input', { type: 'date', 'aria-label': 'Scadenza', value: b.data });
  const ora = h('input', { type: 'time', 'aria-label': 'Ora', value: b.ora });
  data.addEventListener('input', () => { b.data = data.value; });
  ora.addEventListener('input', () => { b.ora = ora.value; });
  return h('div', { class: 'nuovo-task' }, nuovo, h('div', { class: 'data-ora' }, data, ora),
    h('button', { type: 'button', class: 'piu', 'aria-label': 'Aggiungi il task', onclick: () => {
      if (!nuovo.value.trim()) return;
      accoda('taskCrea', { id: nuovoId(), titolo: nuovo.value.trim(), corsoId: c.id, quando: quandoDa(b.data, b.ora) }, `Aggiunto: ${nuovo.value.trim()}`);
      bozzaTask[c.id] = { titolo: '', data: '', ora: '' };
    } }, icona(PIU)));
}

// Esame o scadenza di studio: una tendina, colorata quando è aperta.
function tendinaData(c) {
  const data = h('input', { type: 'date', 'aria-label': 'Data', value: c.dataEsame || '' });
  const tipi = h('div', { class: 'scelta', role: 'group', 'aria-label': 'Tipo di data', style: 'margin-top:0' }, [['Esame', 'Esame'], ['Scadenza di studio', 'Scadenza di studio']].map(([v, t]) =>
    h('button', { type: 'button', 'aria-pressed': tipoData === v, onclick: (e) => { tipoData = v; tipi.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget)); } }, t)));
  return h('details', { class: 'tendina', open: dataAperta === c.id, ontoggle: (e) => { dataAperta = e.currentTarget.open ? c.id : (dataAperta === c.id ? '' : dataAperta); } },
    h('summary', {}, icona(CALENDARIO), 'Esame / Scadenza di studio'),
    h('div', { class: 'tendina-corpo' }, tipi, h('div', { style: 'margin-top:8px' }, data),
      h('button', { class: 'grande', type: 'button', style: 'min-height:48px;font-size:16px;margin-top:8px', onclick: () => {
        if (!data.value) return mostraErrore('Scegli la data.');
        mostraErrore('');
        accoda('corsoData', { id: nuovoId(), corsoId: c.id, tipo: tipoData, data: data.value }, `Data creata: ${tipoData.toLowerCase()} il ${giornoCorto(data.value)}, ${c.nome}`);
      } }, 'Crea la data su Notion')));
}

function dettaglio(c, s) {
  const proprie = s.task.filter((t) => t.corsoId === c.id);
  const vecchie = proprie.filter((t) => fattaVecchia(t, s.oggi));
  const recenti = proprie.filter((t) => fattaDaPoco(t, s.oggi));
  // i piani di studio stanno sopra le altre task; le task vanno per scadenza
  const task = [...proprie.filter((t) => !t.fatto && !t.unita), ...recenti.filter((t) => !t.unita)].sort(perScadenza);
  return [
    votoAperto === c.id ? formVoto(c) : null,
    ...pianiDi(c.id, s).map((t) => voceMenu(t, c, false)),
    recenti.some((t) => t.unita) ? h('ul', { class: 'lista' }, recenti.filter((t) => t.unita).map((t) => rigaTask(t, s.oggi))) : null,
    h('ul', { class: 'lista', style: 'margin-top:10px' }, task.map((t) => rigaTask(t, s.oggi))),
    formNuovoTask(c),
    vecchie.length ? h('details', { class: 'fatte' }, h('summary', {}, 'Task fatte', h('span', { class: 'cn g' }, vecchie.length)), h('ul', { class: 'lista' }, vecchie.map((t) => rigaTask(t, s.oggi)))) : null,
    tendinaData(c),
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
    h('p', { class: 'tenue', style: 'margin:6px 4px 0' }, 'Corso completato: con che voto?'),
    h('div', { class: 'scelta', style: 'margin-top:6px' }, voto, h('label', { style: 'display:flex;align-items:center;gap:6px;flex:none;margin:0' }, lode, ' Lode')),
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

// La spunta a sinistra del nome: completa il corso (chiede il voto) oppure, se è già completato, lo riapre.
function spuntaCorso(c) {
  const fatto = c.stato === 'Fatto';
  return h('button', { class: `tondo spunta-corso${fatto ? ' fatta' : ''}`, type: 'button', 'aria-pressed': fatto, 'aria-label': fatto ? 'Corso completato: riaprilo' : 'Ho completato il corso',
    onclick: () => {
      if (fatto) { accoda('corsoStato', { corsoId: c.id, fatto: false }, `Corso riaperto: ${c.nome}`); corsoAperto = ''; return; }
      votoAperto = c.id; corsoAperto = c.id; disegnaCorsi();
    } }, icona(CERCHIO));
}

function cartaCorso(c, s) {
  const aperto = corsoAperto === c.id;
  const daFare = s.task.filter((t) => t.corsoId === c.id && !t.fatto).length;
  const fatteN = s.task.filter((t) => t.corsoId === c.id && t.fatto).length; // tutte le fatte, anche quelle già nel menu «Task fatte»
  return h('div', { class: `corso${aperto ? ' aperto' : ''}${c.stato === 'Fatto' || c.anno === 'Triennale' ? ' completo' : ''}` },
    h('div', { class: 'testa-corso' },
      c.anno === 'Triennale' ? null : spuntaCorso(c),
      h('h2', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-expanded': aperto, onclick: () => { corsoAperto = aperto ? '' : c.id; disegnaCorsi(); },
        onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } } },
        h('i', { class: 'area', style: `background:${colorePer(c)}` }), nomeCorso(c), votoDi(c) ? h('span', { class: 'voto' }, votoDi(c)) : null)),
    h('div', { class: 'riga' }, h('span', { class: 'simboli' }, c.drive ? h('a', { class: 'drive', href: c.drive, target: '_blank', rel: 'noopener', 'aria-label': `Cartella Drive di ${c.nome}`, title: 'Cartella Drive' }, icona(DRIVE)) : null,
      h('a', { class: 'drive', href: ELEARNING, target: '_blank', rel: 'noopener', 'aria-label': `E-learning, da ${c.nome}`, title: 'E-learning' }, icona(TOCCO))),
      h('span', { class: 'tenue' }, daFare + fatteN ? `${fatteN} fatte, ${daFare} da fare` : 'Nessuna task')),
    blocchetti(c, daFare, fatteN), contoGiorni(c, s), aperto ? dettaglio(c, s) : null);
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
      h('i', { class: 'area', style: `background:${colorePer(per.get(id))}` }), h('span', { class: 't' }, nomeCorso(per.get(id))),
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
    h('div', { class: 'porte' }, porta('Posta', BUSTA, POSTA, 'Posta universitaria'), porta('Appelli', CALENDARIO, APPELLI, 'Prenota appelli'), porta('Teams', TEAMS, android ? TEAMS_APP : TEAMS_WEB, 'Apri Teams'), porta('Fisica', ATENEO, FISICA, 'Pagina del corso di laurea in Fisica')),
    ...magistrale.map((c) => cartaCorso(c, s)),
    triennale.length ? h('details', { class: 'dafare triennale', style: 'margin-top:12px' }, h('summary', {}, 'Triennale'), ...triennale.map((c) => cartaCorso(c, s))) : null,
    ultime);
  disegnaUltime(ultime);
}
