// Logica pura dell'app: nel browser sono funzioni globali, in Node un modulo. I fusi orari sono quelli del telefono (Roma).
// Le regole stanno anche in gas/ (validazione delle sessioni) e in grafici/dati.py (livello e serie): i numeri della spec
// 2026-12-16 sono provati in tutti e tre i posti.
const CATEGORIE = ['Matematica', 'Fisica classica', 'Fisica moderna', 'Astrofisica e cosmologia', 'Informatica', 'Tesi e tirocinio'];
const FASCE = { Mattina: '09:00', Pomeriggio: '15:00', Tramonto: '18:00', Sera: '21:00' };
// Un ciclo è una lista di fasi [minuti, 'studio' | 'pausa'] che si ripetono; «libero» non ha cicli.
// «40+10» (una fase di studio e una di pausa) resta solo per i timer partiti prima del ciclo a quattro fasi: i tasti sono MODALITA_TASTI.
const MODALITA = {
  '25+5': [[25, 'studio'], [5, 'pausa']],
  '40+5+40+10': [[40, 'studio'], [5, 'pausa'], [40, 'studio'], [10, 'pausa']],
  '60+10': [[60, 'studio'], [10, 'pausa']],
  '40+10': [[40, 'studio'], [10, 'pausa']],
  libero: null,
};
const MODALITA_TASTI = ['25+5', '40+5+40+10', '60+10', 'libero'];
// Livello N a ORE_PER_LIVELLO·N² ore (anche in grafici/dati.py). Tarato sul percorso vero: ~3000 ore a fine triennale (livello 27),
// 3502 ore a dicembre 2026 con 2 corsi su 11 di magistrale (livello 29), ~5500 a fine magistrale con la tesi (livello 36-37).
// I titoli seguono il percorso: Veterano alla laurea triennale, Maestro a metà magistrale, Leggenda alla fine.
const ORE_PER_LIVELLO = 4;
const TITOLI = [[0, 'Matricola'], [10, 'Studente'], [20, 'Specialista'], [27, 'Veterano'], [32, 'Maestro'], [36, 'Leggenda']];
const ATTESA_MS = 30000; // le modifiche partono dopo 30 secondi e si annullano
const SOGLIA_SERIE = 20; // minuti in un giorno per entrare nella serie (anche in grafici/dati.py)
const MAX_ORE_SENZA_CONFERMA = 12;
const SOGLIA_SESSIONE_MIN = 29; // due blocchi dello stesso corso con meno di 29 minuti in mezzo sono la stessa sessione (anche in grafici/dati.py)

const due = (n) => String(Math.floor(Math.abs(n))).padStart(2, '0');
const giornoLocale = (d) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;

function piuGiorni(giorno, n) {
  const [a, m, g] = giorno.split('-').map(Number);
  return giornoLocale(new Date(a, m - 1, g + n, 12));
}

const giorniTra = (da, a) => Math.round((new Date(`${a}T12:00:00Z`) - new Date(`${da}T12:00:00Z`)) / 86400000);

// Data e ora dei campi del telefono nel formato di Notion, con il fuso di quel giorno (ora legale compresa).
function quandoDa(data, ora) {
  if (!data) return '';
  if (!ora) return data;
  const [a, m, g] = data.split('-').map(Number);
  const [h, min] = ora.split(':').map(Number);
  return `${data}T${ora.slice(0, 5)}:00${fusoDi(new Date(a, m - 1, g, h, min))}`;
}

function fusoDi(d) {
  const fuso = -d.getTimezoneOffset();
  return `${fuso < 0 ? '-' : '+'}${due(fuso / 60)}:${due(fuso % 60)}`;
}

// Un istante (millisecondi) come lo vuole lo script: ora di Roma con lo scarto, al secondo.
function istante(ms) {
  const d = new Date(ms);
  return `${giornoLocale(d)}T${due(d.getHours())}:${due(d.getMinutes())}:${due(d.getSeconds())}${fusoDi(d)}`;
}

// Le date con l'ora arrivano da Notion anche in UTC: contano giorno e ora del telefono.
const giornoDi = (quando) => (quando.length > 10 ? giornoLocale(new Date(quando)) : quando);

// Il passo è la più piccola quota di un giorno; il tipo dice come si leggono i numeri: un «elemento» si conta (pagine 3-4), un «arrivo» è il punto
// a cui si arriva (capitoli fino a 2,5). Il calcolo lavora in «passi» interi e poi torna nell'unità vera.
const UNITA = {
  Pagine: { passo: 0.5, tipo: 'arrivo' }, Esercizi: { passo: 0.5, tipo: 'arrivo' },
  Documenti: { passo: 0.5, tipo: 'arrivo' }, Capitoli: { passo: 0.5, tipo: 'arrivo' },
};
const unitaDi = (unita) => UNITA[unita] || { passo: 1, tipo: 'arrivo' };
const passoDi = (unita) => unitaDi(unita).passo;
// Il primo numero di un intervallo: la pagina in cui sei (dopo 2,5 pagine, la 3; dopo 3, la 4); per i capitoli è il punto in cui sei, 2,5 (un punto di arrivo, non un elemento).
const dopo = (svolto, unita) => (unitaDi(unita).tipo === 'elemento' ? Math.floor(svolto) + 1 : svolto);

// Quanto resta da fare oggi per un piano: il lavoro che resta diviso per i giorni che restano (oggi compreso), per eccesso.
function quotaOggi({ svolto, totale, scadenza, oggi, unita }) {
  const passo = passoDi(unita);
  const restano = totale - svolto;
  if (restano <= 0) return null;
  const giorni = scadenza && scadenza > oggi ? giorniTra(oggi, scadenza) + 1 : 1;
  return { da: dopo(svolto, unita), a: svolto + Math.ceil(Math.round(restano / passo) / giorni) * passo, restano, giorni };
}

// Il piano giorno per giorno: il lavoro che resta diviso per i giorni che restano (oggi e scadenza compresi), per eccesso.
// `giorni` sono i giorni cambiati a mano ({data: quanto}): restano come sono e gli altri si ricalcolano. Senza scadenza è tutto oggi.
function pianoGiorni({ svolto, totale, scadenza, oggi, giorni = {}, unita }) {
  const { passo, tipo } = unitaDi(unita);
  const passi = (x) => Math.round(x / passo);
  const fissiMano = Object.fromEntries(Object.entries(giorni).map(([g, n]) => [g, passi(n)]));
  let resto = passi(totale) - passi(svolto);
  if (resto <= 0) return [];
  const quanti = scadenza && scadenza > oggi ? giorniTra(oggi, scadenza) + 1 : 1;
  const data = (i) => piuGiorni(oggi, i);
  const fuori = [];
  let da = passi(svolto) + 1;
  for (let i = 0; i < quanti; i++) {
    if (resto <= 0 && fissiMano[data(i)] !== 0) continue; // finito il lavoro restano in elenco solo i giorni liberi, così si possono riaccendere
    let liberi = 0, fissi = 0;
    for (let k = i; k < quanti; k++) { if (fissiMano[data(k)] === undefined) liberi++; else if (k > i) fissi += fissiMano[data(k)]; }
    const n = Math.min(fissiMano[data(i)] !== undefined ? fissiMano[data(i)] : Math.ceil(Math.max(resto - fissi, 0) / liberi), resto);
    fuori.push({ giorno: data(i), da, a: da + n - 1, n });
    da += n; resto -= n;
  }
  if (resto > 0) { // i giorni cambiati a mano non bastano: il resto va all'ultimo in cui si studia (se sono tutti liberi, all'ultimo)
    const u = fuori.findLastIndex((g) => g.n > 0), k = u < 0 ? fuori.length - 1 : u;
    fuori[k].a += resto; fuori[k].n += resto;
    fuori.slice(k + 1).forEach((g) => { g.da += resto; g.a += resto; });
  }
  // `prima` è dove eri prima di quel giorno; `da` è il primo numero dell'intervallo.
  return fuori.map((g) => { const prima = (g.da - 1) * passo; return { ...g, prima, da: dopo(prima, unita), a: g.a * passo, n: g.n * passo }; });
}

// Il piano di oggi: parte dal segnalibro del mattino (`base`, salvata dall'app) così spuntare una voce non sposta le altre. Il giorno dopo riparte.
function pianoDelGiorno(task, oggi, base) {
  if (!base || base.giorno !== oggi) base = { giorno: oggi, svolto: task.svolto };
  const giorni = pianoGiorni({ svolto: base.svolto, totale: task.totale, scadenza: task.quando ? giornoDi(task.quando) : '', oggi, giorni: task.giorni || {}, unita: task.unita })
    .map((g) => ({ ...g, fatta: g.n > 0 && task.svolto >= g.a }));
  return { base, giorni };
}

// Le pagine di un giorno cambiate a mano. Se quel giorno è già fatto ed è lì che sei arrivato, si sposta anche il segnalibro (`svolto`, altrimenti null).
function cambiaGiorno(task, g, n, oggi) {
  const quanto = Math.max(0, Math.min(n, task.totale - g.prima));
  const giorni = Object.fromEntries(Object.entries(task.giorni || {}).filter(([k]) => k >= oggi)); // i giorni passati non servono più
  giorni[g.giorno] = quanto;
  return { giorni, svolto: g.fatta && task.svolto === g.a && quanto !== g.n ? g.prima + quanto : null };
}

// I giorni a mano più quelli già fatti, fissati come sono: ricalcolando il piano non si allungano e non tornano da fare.
function fissaFatti(task, oggi, base) {
  const fatti = pianoDelGiorno(task, oggi, base).giorni.filter((x) => x.fatta).map((x) => [x.giorno, x.n]);
  return { ...(task.giorni || {}), ...Object.fromEntries(fatti) };
}

// «Non studio quel giorno»: i giorni del piano con quello libero, oppure null se è l'unico rimasto e il lavoro non può andare da nessun'altra parte.
function giornoLibero(task, g, oggi, base) {
  const fissi = fissaFatti(task, oggi, base), { giorni } = cambiaGiorno({ ...task, giorni: fissi }, g, 0, oggi);
  const eraFatto = new Set(pianoDelGiorno(task, oggi, base).giorni.filter((x) => x.fatta).map((x) => x.giorno));
  // il lavoro finirebbe in un giorno libero o in uno già fatto: non ne resta un altro
  return pianoDelGiorno({ ...task, giorni }, oggi, base).giorni.some((x) => (x.n > 0 && giorni[x.giorno] === 0) || (eraFatto.has(x.giorno) && !x.fatta)) ? null : giorni;
}

// Da dove parte e dove finisce il piano. Il segnalibro non esce mai dall'intervallo: se non avevi ancora iniziato segue l'inizio nuovo.
// Restituisce { inizio, totale, svolto } oppure { errore }.
function cambiaIntervallo(task, inizio, totale) {
  const mezzi = (x) => Number.isFinite(x) && Number.isInteger(x / passoDi(task.unita));
  if (!mezzi(inizio) || !mezzi(totale) || inizio < 0) return { errore: 'Servono numeri interi o con mezzo (2,5).' };
  if (inizio >= totale) return { errore: 'L\'ultimo numero deve essere più grande del primo.' };
  const fermo = task.svolto <= (task.inizio || 0);
  if (!fermo && totale < task.svolto) return { errore: `Sei già a ${String(task.svolto).replace('.', ',')}: l'ultimo numero non può essere più piccolo.` };
  return { inizio, totale, svolto: fermo ? inizio : Math.max(task.svolto, inizio) };
}

function quotaDelGiorno(task, oggi, base) {
  const { base: b, giorni } = pianoDelGiorno(task, oggi, base);
  const g = giorni[0];
  if (!g || g.n === 0 || g.fatta) return { quota: null, base: b };
  return { quota: { da: Math.max(g.da, dopo(task.svolto, task.unita)), a: g.a, restano: g.a - task.svolto }, base: b };
}

function livelloDa(minuti) {
  const q = Math.max(minuti, 0) / 60 / ORE_PER_LIVELLO;
  const livello = Math.floor(Math.sqrt(q));
  return { livello, progresso: (q - livello ** 2) / ((livello + 1) ** 2 - livello ** 2) };
}

// Le cifre del giocatore: quelle «fino a ieri» vengono dal job dei grafici, i minuti di oggi si sommano qui in tempo reale.
function giocatore(stato, oggiMinuti, oggi) {
  const s = { ...(stato || { minuti_fino_a_ieri: 0, serie_fino_a_ieri: 0, record: 0 }) };
  // Dopo mezzanotte, finché il job non gira, il suo «oggi» è ieri: i suoi minuti e la sua serie si sommano qui.
  if (oggi && s.giorno && giorniTra(s.giorno, oggi) === 1) {
    s.serie_fino_a_ieri = (s.minuti_giorno || 0) >= SOGLIA_SERIE ? s.serie_fino_a_ieri + 1 : 0;
    s.minuti_fino_a_ieri += s.minuti_giorno || 0;
  }
  const minuti = s.minuti_fino_a_ieri + oggiMinuti;
  const { livello, progresso } = livelloDa(minuti);
  const serie = s.serie_fino_a_ieri + (oggiMinuti >= SOGLIA_SERIE ? 1 : 0);
  return {
    livello, progresso, xp: Math.round(minuti - 60 * ORE_PER_LIVELLO * livello ** 2), xpProssimo: 60 * ORE_PER_LIVELLO * ((livello + 1) ** 2 - livello ** 2),
    serie, record: Math.max(s.record, serie), titolo: TITOLI.filter(([n]) => livello >= n).pop()[1],
  };
}

// I minuti di una sessione che cadono in un giorno (a cavallo di mezzanotte si spezza in proporzione al tempo).
function minutiNelGiorno(s, giorno) {
  if (!s.fine) return giornoDi(s.inizio) === giorno ? s.minuti : 0;
  const a = new Date(s.inizio).getTime(), b = new Date(s.fine).getTime();
  const [anno, m, g] = giorno.split('-').map(Number);
  const da = new Date(anno, m - 1, g).getTime(), fino = new Date(anno, m - 1, g + 1).getTime();
  const dentro = Math.max(0, Math.min(b, fino) - Math.max(a, da));
  return b > a ? (s.minuti * dentro) / (b - a) : 0;
}

// Una nuova sessione contro quelle che ci sono. `escludi` è l'id di quella che si sta modificando.
function validaSessione({ inizio, fine, pausa }, esistenti, adesso, { conferma = false, escludi = '' } = {}) {
  const a = new Date(inizio).getTime(), b = new Date(fine).getTime();
  if (!(b > a)) return { ok: false, errore: "la fine deve essere dopo l'inizio" };
  if (b > adesso) return { ok: false, errore: 'la sessione è nel futuro' };
  const altra = esistenti.find((e) => e.id !== escludi && e.fine && a < new Date(e.fine).getTime() && new Date(e.inizio).getTime() < b);
  if (altra) return { ok: false, errore: `si sovrappone a ${altra.corso}` };
  if ((b - a) / 3600000 > MAX_ORE_SENZA_CONFERMA && !conferma) return { ok: false, serveConferma: true, errore: 'conferma' };
  return { ok: true, minuti: Math.max(0, Math.round(((b - a) / 60000 - pausa) * 100) / 100) };
}

// Le righe del Logbook sono blocchi di studio; la sessione è un gruppo di blocchi dello stesso corso a meno di 29 minuti l'uno dall'altro.
// Un blocco senza ora di fine («solo giorno») è una sessione da solo. L'id della sessione è quello del suo primo blocco; i minuti sono la somma dei blocchi.
function raggruppaSessioni(blocchi) {
  const perCorso = {};
  blocchi.forEach((b) => (perCorso[b.corsoId] ||= []).push(b));
  const fuori = [];
  Object.values(perCorso).forEach((lista) => {
    let corrente = null;
    lista.slice().sort((x, y) => (x.inizio < y.inizio ? -1 : x.inizio > y.inizio ? 1 : 0)).forEach((b) => {
      const unisce = corrente && corrente.fine && b.fine && (new Date(b.inizio) - new Date(corrente.fine)) / 60000 < SOGLIA_SESSIONE_MIN;
      if (unisce) { corrente.fine = b.fine > corrente.fine ? b.fine : corrente.fine; corrente.minuti = Math.round((corrente.minuti + b.minuti) * 100) / 100; corrente.blocchi.push(b); return; }
      corrente = { id: b.id, corsoId: b.corsoId, corso: b.corso, inizio: b.inizio, fine: b.fine, minuti: b.minuti, blocchi: [b] };
      fuori.push(corrente);
    });
  });
  return fuori.sort((x, y) => (x.inizio < y.inizio ? -1 : x.inizio > y.inizio ? 1 : 0));
}

// «9h 20min», «2h», «45min».
const ore = (minuti) => { const m = Math.round(minuti); return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}min` : ''}` : `${m}min`; };

// Il lunedì della settimana di un giorno, e il primo del mese.
const lunediDi = (g) => piuGiorni(g, -((new Date(g + 'T12:00:00').getDay() + 6) % 7));
const primoDelMese = (g) => g.slice(0, 8) + '01';

// Minuti di studio dal giorno `da` a oggi compreso. Gli ultimi 8 giorni vengono dalle sessioni che l'app ha (sempre fresche),
// i più vecchi da `perGiorno` (il job dei grafici, aggiornato qualche volta al giorno).
function minutiDal(da, oggi, sessioni, perGiorno = {}) {
  let tot = 0;
  for (let g = da; g <= oggi; g = piuGiorni(g, 1)) {
    tot += giorniTra(g, oggi) <= 7 ? sessioni.reduce((n, x) => n + minutiNelGiorno(x, g), 0) : (perGiorno[g] || 0);
  }
  return tot;
}

// Giallo fino a un'ora, arancione sopra l'ora, rosso sopra le tre ore.
// Il colore di una sessione nel Timer dice quanto è durata, a passi di 40 minuti: 0 sotto i 40, 1 da 40, 2 da 80 in su. Conta i minuti arrotondati, gli stessi che si leggono sulla riga.
const MINUTI_PER_LIBRO = 40;
const fasciaSessione = (minuti) => Math.min(2, Math.floor(Math.round(minuti) / MINUTI_PER_LIBRO));
// La pila di libri nella scena del Timer: uno ogni 40 minuti di studio del giorno, al massimo cinque.
const libriDi = (minuti) => Math.min(5, Math.floor(Math.round(minuti) / MINUTI_PER_LIBRO));
const coloreOre = (minuti) => (minuti > 180 ? 'rosso' : minuti > 60 ? 'arancio' : 'giallo');

// Il testo della pillola di una voce: giorno (oggi, domani, ieri, gio 17) e, se c'è l'ora, anche quella. Come in Nodino.
function pillolaQuando(quando, oggi, ora) {
  const d = giorniTra(oggi, giornoDi(quando));
  const giorno = d === 0 ? 'oggi' : d === 1 ? 'domani' : d === -1 ? 'ieri' : d < 0 ? `${-d} giorni fa`
    : new Date(giornoDi(quando) + 'T12:00:00').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' });
  return quando.length > 10 && ora ? `${giorno} ${ora}` : giorno;
}

// Scaduti (rosso), oggi (arancio), domani e dopodomani (giallo), entro 7 giorni, entro 30 giorni. Le voci senza data o più lontane restano fuori.
function gruppiUrgenza(voci, oggi) {
  const g = { scaduti: [], oggi: [], presto: [], settimana: [], mese: [] };
  voci.filter((v) => v.quando).sort((x, y) => (x.quando < y.quando ? -1 : 1)).forEach((v) => {
    const d = giorniTra(oggi, giornoDi(v.quando));
    if (d < 0) g.scaduti.push(v);
    else if (d === 0) g.oggi.push(v);
    else if (d <= 2) g.presto.push(v);
    else if (d <= 7) g.settimana.push(v);
    else if (d <= 30) g.mese.push(v);
  });
  return g;
}

// Il calendario di ogni corso da oggi in poi: esami, scadenze di studio, task, la quota di ogni giorno dei piani di studio e, se lo script le manda, le lezioni (`s.lezioni`). `quote` sono i segnalibri del mattino.
// `fine` è il traguardo: l'ultimo esame, altrimenti l'ultima scadenza di studio. Le task scadute stanno su oggi. Prima i corsi con il traguardo più vicino, in fondo quelli senza data.
function calendarioCorsi(s, quote = {}) {
  return s.corsi.filter((c) => c.anno !== 'Triennale' && c.stato !== 'Fatto').map((c) => {
    const voce = (tipo, titolo, quando) => ({ giorno: giornoDi(quando), tipo, titolo, quando, corso: c });
    const date = (s.esami || []).filter((e) => e.quando && e.titolo.endsWith(`: ${c.nome}`)).map((e) => voce(e.tipo, e.tipo, e.quando));
    if (c.dataEsame && !date.some((d) => d.giorno === giornoDi(c.dataEsame))) date.push(voce(c.tipoData || 'Esame', c.tipoData || 'Esame', c.dataEsame));
    const future = date.filter((d) => d.giorno >= s.oggi).sort((x, y) => (x.giorno < y.giorno ? -1 : 1));
    const fine = future.findLast((d) => d.tipo === 'Esame') || future.at(-1) || null;
    const task = s.task.filter((t) => t.corsoId === c.id && !t.fatto && !t.unita && t.quando).map((t) => ({ ...voce('task', t.titolo, t.quando), task: t })).map((v) => (v.giorno < s.oggi ? { ...v, giorno: s.oggi, scaduta: true } : v));
    const numeri = (g) => [g.da, g.a].map((x) => String(x).replace('.', ',')).slice(0, g.a > g.da ? 2 : 1).join('-');
    const piani = s.task.filter((t) => t.corsoId === c.id && !t.fatto && t.unita && t.totale > 0).flatMap((t) => pianoDelGiorno(t, s.oggi, quote[t.id]).giorni.filter((g) => g.n > 0 && !g.fatta).map((g) => ({ ...voce('piano', `${t.titolo}: ${t.unita.toLowerCase()} ${numeri(g)}`, g.giorno), task: t, quota: `${String(g.n).replace('.', ',')} ${t.unita.slice(0, 3).toLowerCase()}` })));
    const lezioni = (s.lezioni || []).filter((x) => x.corsoId === c.id && giornoDi(x.quando) >= s.oggi).map((x) => voce('lezione', x.titolo || 'Lezione', x.quando));
    return { corso: c, fine, voci: [...future, ...task, ...lezioni, ...piani] };
  }).filter((x) => x.voci.length).sort((x, y) => (x.fine && y.fine ? (x.fine.giorno < y.fine.giorno ? -1 : x.fine.giorno > y.fine.giorno ? 1 : 0) : x.fine ? -1 : y.fine ? 1 : 0));
}

// ---- timer. timer = { corso, modalita, inizio, pause: [{ da, a | null }], salti?: [{ t, ms, fase }] } (millisecondi)
// Un salto porta il ciclo avanti di `ms` all'istante `t`: quel tempo non è né studio né pausa vera, non si conta.
const saltiFinoA = (timer, adesso) => (timer.salti || []).filter((s) => s.t <= adesso);
const somma = (lista) => lista.reduce((n, s) => n + s.ms, 0);

const cicloMs = (ciclo) => ciclo.reduce((n, [m]) => n + m * 60000, 0);
const studioDelCicloMs = (ciclo) => ciclo.filter(([, f]) => f === 'studio').reduce((n, [m]) => n + m * 60000, 0);

// La fase del ciclo a `pos` millisecondi dal suo inizio: quale, quanto dura, quanto ne resta e quanto studio c'è stato fin lì.
function faseA(ciclo, pos) {
  let da = 0, studio = 0;
  for (const [m, fase] of ciclo) {
    const fine = da + m * 60000;
    if (pos < fine) return { fase, faseMs: m * 60000, restanoMs: fine - pos, studioMs: studio + (fase === 'studio' ? pos - da : 0) };
    if (fase === 'studio') studio += fine - da;
    da = fine;
  }
}

function timerCalcola(timer, adesso) {
  const manuale = timer.pause.reduce((t, p) => t + ((p.a ?? adesso) - p.da), 0);
  const inPausa = timer.pause.some((p) => p.a === null);
  const attivo = Math.max(0, adesso - timer.inizio - manuale);
  const ciclo = MODALITA[timer.modalita];
  if (!ciclo) return { fase: inPausa ? 'pausa' : 'studio', manuale: inPausa, restanoMs: null, studioMs: attivo, pausaMs: manuale };
  const lunghezza = cicloMs(ciclo);
  const salti = saltiFinoA(timer, adesso);
  const virtuale = attivo + somma(salti); // il tempo come lo vedrebbe il ciclo, salti compresi
  const pos = virtuale % lunghezza;
  const f = faseA(ciclo, pos);
  const studioMs = Math.floor(virtuale / lunghezza) * studioDelCicloMs(ciclo) + f.studioMs - somma(salti.filter((s) => s.fase === 'studio'));
  return {
    fase: inPausa || f.fase === 'pausa' ? 'pausa' : 'studio', manuale: inPausa, pos, faseMs: f.faseMs,
    restanoMs: f.restanoMs, sospesa: f.fase, studioMs, pausaMs: attivo - studioMs + manuale, // in pausa a mano il conto resta fermo; `sospesa` è la fase interrotta
  };
}

// Quanta parte della fase è già passata (0-1): la mostrano l'orologio della scena e quello nella scheda Timer. Il Libero non finisce mai: conta l'ora in corso.
const quotaFase = (c) => (c.restanoMs === null ? (c.studioMs % 3600000) / 3600000 : 1 - c.restanoMs / c.faseMs);

// Salta il resto della fase in corso, qualunque sia: si passa subito alla successiva. Libero e pausa a mano non si saltano.
function timerSalta(timer, adesso) {
  const ciclo = MODALITA[timer.modalita];
  const c = timerCalcola(timer, adesso);
  if (!ciclo || c.manuale) return timer;
  return { ...timer, salti: [...(timer.salti || []), { t: adesso, ms: c.restanoMs, fase: c.fase }] };
}

// Il tasto di un ciclo: etichetta breve («25 + 5», «40·5·40·10») e torta con uno spicchio per fase, in ordine (verde studio, rosso pausa).
const etichettaCiclo = (ciclo) => (ciclo.length === 2 ? `${ciclo[0][0]} + ${ciclo[1][0]}` : ciclo.map(([m]) => m).join('·'));
function tortaCiclo(ciclo) {
  const tot = ciclo.reduce((n, [m]) => n + m, 0);
  let da = 0;
  return `conic-gradient(${ciclo.map(([m, f]) => { const a = da; da += m; return `var(${f === 'studio' ? '--corsi' : '--rosso'}) ${(100 * a / tot).toFixed(2)}% ${(100 * da / tot).toFixed(2)}%`; }).join(', ')})`;
}

function timerConcludi(timer, adesso) {
  // Se il timer è fermo la sessione finisce dove si era fermato, non quando la chiudi.
  const ultima = timer.pause[timer.pause.length - 1];
  if (ultima && ultima.a === null) { adesso = ultima.da; timer = { ...timer, pause: timer.pause.slice(0, -1) }; }
  const c = timerCalcola(timer, adesso);
  return { inizio: istante(timer.inizio), fine: istante(adesso), pausaMin: Math.round(c.pausaMs / 600) / 100, minuti: Math.round(c.studioMs / 600) / 100 };
}

// I blocchi di studio di un timer: uno per ogni periodo di studio (a 25+5, ogni 25 minuti; a 40+5+40+10 due da 40 per ciclo); la pausa del ciclo e le pause a mano sono lo spazio tra due blocchi.
// Un timer fermo finisce dove si era fermato. Un blocco sotto il minuto non si salva.
function timerBlocchi(timer, adesso) {
  const ultima = timer.pause[timer.pause.length - 1];
  if (ultima && ultima.a === null) { adesso = ultima.da; timer = { ...timer, pause: timer.pause.slice(0, -1) }; }
  const tratti = [];
  let da = timer.inizio;
  timer.pause.slice().sort((x, y) => x.da - y.da).forEach((p) => { if (p.da > da) tratti.push([da, p.da]); da = Math.max(da, p.a); });
  if (adesso > da) tratti.push([da, adesso]);
  const ciclo = MODALITA[timer.modalita];
  const blocchi = [];
  const salti = saltiFinoA(timer, adesso).sort((x, y) => x.t - y.t);
  let attivo = 0, k = 0;
  tratti.forEach(([a, b]) => {
    if (!ciclo) { blocchi.push([a, b]); return; }
    const lunghezza = cicloMs(ciclo);
    let t = a;
    while (t < b) {
      while (k < salti.length && salti[k].t <= t) attivo += salti[k++].ms; // il salto chiude la fase: il ciclo riparte da lì
      const f = faseA(ciclo, attivo % lunghezza);
      const fine = Math.min(k < salti.length ? salti[k].t : b, b, t + f.restanoMs);
      if (f.fase === 'studio') blocchi.push([t, fine]);
      attivo += fine - t; t = fine;
    }
  });
  return blocchi.filter(([a, b]) => b - a >= 60000).map(([a, b]) => ({ inizio: istante(a), fine: istante(b), minuti: Math.round((b - a) / 600) / 100 }));
}

// A che ora ricontrollare il telefono: 30 secondi prima della fine della fase. Senza fine (libero, fermo, ultimi 30 secondi) niente.
function ricontrolla(timer, adesso) {
  const c = timerCalcola(timer, adesso);
  if (c.manuale || c.restanoMs === null || c.restanoMs <= 30000) return null;
  return new Date(adesso + c.restanoMs - 30000).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}

// ---- coda: le modifiche partono dopo 30 secondi e si annullano; uscendo dall'app partono subito.
class Coda {
  constructor() { this.voci = []; this.storico = []; }

  aggiungi(op, adesso) {
    const voce = { ...op, id: nuovoId(), creata: adesso, inviata: false }; // l'id è della voce, non della pagina: due modifiche alla stessa pagina sono due voci
    this.voci.push(voce);
    this.storico.unshift(voce);
    return voce;
  }

  // Annulla l'ultimo gesto: più operazioni dello stesso gesto (stesso `gruppo`, per esempio eliminare una sessione di più blocchi) si annullano insieme.
  annullaUltimo() {
    const voce = this.voci.at(-1);
    if (!voce) return null;
    const tolte = voce.gruppo ? this.voci.filter((v) => v.gruppo === voce.gruppo) : [voce];
    this.voci = this.voci.filter((v) => !tolte.includes(v));
    this.storico = this.storico.filter((v) => !tolte.includes(v));
    return voce;
  }

  pronte(adesso) { return this.voci.filter((v) => adesso - v.creata >= ATTESA_MS); }

  tutte() { return [...this.voci]; }

  inviate(ids) {
    this.voci = this.voci.filter((v) => !ids.includes(v.id));
    this.storico.filter((v) => ids.includes(v.id)).forEach((v) => { v.inviata = true; });
  }

  ultime(n) { return this.storico.slice(0, n); }
}

// Lo stato di Notion con sopra le operazioni ancora in coda: così l'app mostra subito quello che hai fatto.
function applicaOperazioni(stato, ops) {
  if (!stato) return stato;
  const s = JSON.parse(JSON.stringify(stato));
  const task = (id) => s.task.find((x) => x.id === id);
  ops.forEach(({ azione, corpo: c, creata }) => {
    const adesso = new Date(creata || Date.now()).toISOString();
    if (azione === 'taskSpunta' && task(c.id)) Object.assign(task(c.id), { fatto: c.fatto, modificata: adesso });
    else if (azione === 'promemoriaSpunta') Object.assign(s.promemoria.find((x) => x.id === c.id) || {}, { fatto: c.fatto });
    else if (azione === 'taskElimina') s.task = s.task.filter((x) => x.id !== c.id);
    else if (azione === 'taskModifica' && task(c.id)) Object.assign(task(c.id), Object.fromEntries(Object.entries({ titolo: c.titolo, quando: c.quando, corsoId: c.corsoId, nota: c.nota }).filter(([, v]) => v !== undefined)));
    else if (azione === 'taskCrea') s.task.push({ id: c.id, titolo: c.titolo, corsoId: c.corsoId, quando: c.quando, unita: '', totale: 0, svolto: 0, fatto: false, giorni: {}, nota: c.nota || '' });
    else if (azione === 'pianoCrea') s.task.push({ id: c.id, titolo: c.titolo, corsoId: c.corsoId, quando: c.scadenza || '', unita: c.unita, totale: c.totale, svolto: c.svolto, inizio: c.inizio || 0, fatto: false, giorni: {} });
    else if (azione === 'pianoIntervallo' && task(c.id)) Object.assign(task(c.id), { inizio: c.inizio, totale: c.totale, svolto: c.svolto, fatto: c.svolto >= c.totale, modificata: adesso });
    else if (azione === 'pianoGiorni' && task(c.id)) task(c.id).giorni = c.giorni;
    else if (azione === 'segnalibro' && task(c.id)) { task(c.id).svolto = c.svolto; if (task(c.id).totale) { task(c.id).fatto = c.svolto >= task(c.id).totale; task(c.id).modificata = adesso; } }
    else if (azione === 'corsoData') {
      const corso = s.corsi.find((x) => x.id === c.corsoId);
      Object.assign(corso || {}, { dataEsame: c.data, tipoData: c.tipo });
      const titolo = `${c.tipo}: ${corso ? corso.nome : ''}`;
      if (!(s.esami ||= []).some((e) => e.titolo === titolo && giornoDi(e.quando) === c.data)) s.esami.push({ id: c.id, titolo, quando: c.data, tipo: c.tipo }); // come lo script: la stessa data non si ripete
    }
    else if (azione === 'esameElimina') {
      if (c.id) s.esami = (s.esami || []).filter((e) => e.id !== c.id);
      Object.assign(s.corsi.find((x) => x.id === c.corsoId) || {}, c.corsoId ? { dataEsame: '', tipoData: '' } : {});
    } else if (azione === 'corsoStato') Object.assign(s.corsi.find((x) => x.id === c.corsoId) || {}, { stato: c.fatto ? 'Fatto' : 'Studio in corso', ...(c.fatto ? { voto: c.voto || null, lode: !!c.lode } : {}) });
    else if (azione === 'corsiOrdine') c.ordine.forEach((id, i) => { const k = s.corsi.find((x) => x.id === id); if (k) k.n = i + 1; });
    else if (azione === 'sessioneElimina') s.sessioni = s.sessioni.filter((x) => x.id !== c.id);
    else if (azione === 'sessioneModifica') {
      const x = s.sessioni.find((y) => y.id === c.id);
      if (x) Object.assign(x, { inizio: c.inizio, fine: c.fine, minuti: Math.max(0, Math.round(((new Date(c.fine) - new Date(c.inizio)) / 60000 - (x.pausa || 0)) * 100) / 100) });
    }
    else if (azione === 'sessioneCreaBlocchi') {
      const corso = s.corsi.find((x) => x.id === c.corsoId);
      c.blocchi.forEach((b) => s.sessioni.push({ id: b.id, corsoId: c.corsoId, corso: corso ? corso.nome || '' : '', inizio: b.inizio, fine: b.fine, pausa: 0, origine: c.origine,
        minuti: Math.max(0, Math.round((new Date(b.fine) - new Date(b.inizio)) / 600) / 100) }));
    } else if (azione === 'sessioneCrea') {
      const corso = s.corsi.find((x) => x.id === c.corsoId);
      s.sessioni.push({ id: c.id, corsoId: c.corsoId, corso: corso ? corso.nome || '' : '', inizio: c.inizio, fine: c.fine, pausa: c.pausa, origine: c.origine,
        minuti: Math.max(0, Math.round(((new Date(c.fine) - new Date(c.inizio)) / 60000 - c.pausa) * 100) / 100) });
    }
  });
  s.corsi.sort((x, y) => x.n - y.n);
  return s;
}

const nuovoId = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16)));

if (typeof module !== 'undefined') {
  module.exports = {
    CATEGORIE, FASCE, MODALITA, MODALITA_TASTI, etichettaCiclo, tortaCiclo, ATTESA_MS, passoDi, unitaDi, dopo, raggruppaSessioni, lunediDi, primoDelMese, minutiDal, timerBlocchi, coloreOre, fasciaSessione, libriDi, ore, SOGLIA_SESSIONE_MIN, pianoGiorni, pianoDelGiorno, cambiaGiorno, giornoLibero, fissaFatti, cambiaIntervallo, quotaDelGiorno, giornoLocale, piuGiorni, quandoDa, istante, giornoDi, quotaOggi, ORE_PER_LIVELLO, livelloDa, giocatore,
    minutiNelGiorno, validaSessione, applicaOperazioni, calendarioCorsi, gruppiUrgenza, pillolaQuando, timerCalcola, timerSalta, quotaFase, timerConcludi, ricontrolla, Coda, nuovoId,
  };
}
