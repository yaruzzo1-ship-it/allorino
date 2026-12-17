// Logica pura dell'app: nel browser sono funzioni globali, in Node un modulo. I fusi orari sono quelli del telefono (Roma).
// Le regole stanno anche in gas/ (validazione delle sessioni) e in grafici/dati.py (livello e serie): i numeri della spec
// 2026-12-16 sono provati in tutti e tre i posti.
const CATEGORIE = ['Matematica', 'Fisica classica', 'Fisica moderna', 'Astrofisica e cosmologia', 'Informatica', 'Tesi e tirocinio'];
const FASCE = { Mattina: '09:00', Pomeriggio: '15:00', Tramonto: '18:00', Sera: '21:00' };
const MODALITA = { '25+5': [25, 5], '40+10': [40, 10], '60+10': [60, 10], libero: null };
// Livello N a ORE_PER_LIVELLO·N² ore (anche in grafici/dati.py). Tarato sul percorso vero: ~3000 ore a fine triennale (livello 27),
// 3502 ore a dicembre 2026 con 2 corsi su 11 di magistrale (livello 29), ~5500 a fine magistrale con la tesi (livello 36-37).
// I titoli seguono il percorso: Veterano alla laurea triennale, Maestro a metà magistrale, Leggenda alla fine.
const ORE_PER_LIVELLO = 4;
const TITOLI = [[0, 'Matricola'], [10, 'Studente'], [20, 'Specialista'], [27, 'Veterano'], [32, 'Maestro'], [36, 'Leggenda']];
const ATTESA_MS = 30000; // le modifiche partono dopo 30 secondi e si annullano
const SOGLIA_SERIE = 60; // minuti in un giorno per entrare nella serie
const MAX_ORE_SENZA_CONFERMA = 12;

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

// I capitoli si contano a mezzi, le altre unità a interi: il calcolo lavora in «passi» interi e poi torna nell'unità vera.
const passoDi = (unita) => (unita === 'Capitoli' ? 0.5 : 1);
// Il primo numero di un intervallo: pagina 1 se hai fatto 0 pagine, ma «0» capitoli se ne hai fatti 0 (è un punto di arrivo, non un elemento).
const dopo = (svolto, passo) => (passo === 1 ? svolto + 1 : svolto);

// Quanto resta da fare oggi per un piano: il lavoro che resta diviso per i giorni che restano (oggi compreso), per eccesso.
function quotaOggi({ svolto, totale, scadenza, oggi, passo = 1 }) {
  const restano = totale - svolto;
  if (restano <= 0) return null;
  const giorni = scadenza && scadenza > oggi ? giorniTra(oggi, scadenza) + 1 : 1;
  return { da: dopo(svolto, passo), a: svolto + Math.ceil(Math.round(restano / passo) / giorni) * passo, restano, giorni };
}

// Il piano giorno per giorno: il lavoro che resta diviso per i giorni che restano (oggi e scadenza compresi), per eccesso.
// `giorni` sono i giorni cambiati a mano ({data: quanto}): restano come sono e gli altri si ricalcolano. Senza scadenza è tutto oggi.
function pianoGiorni({ svolto, totale, scadenza, oggi, giorni = {}, passo = 1 }) {
  const passi = (x) => Math.round(x / passo);
  const fissiMano = Object.fromEntries(Object.entries(giorni).map(([g, n]) => [g, passi(n)]));
  let resto = passi(totale) - passi(svolto);
  if (resto <= 0) return [];
  const quanti = scadenza && scadenza > oggi ? giorniTra(oggi, scadenza) + 1 : 1;
  const data = (i) => piuGiorni(oggi, i);
  const fuori = [];
  let da = passi(svolto) + 1;
  for (let i = 0; i < quanti && resto > 0; i++) {
    let liberi = 0, fissi = 0;
    for (let k = i; k < quanti; k++) { if (fissiMano[data(k)] === undefined) liberi++; else if (k > i) fissi += fissiMano[data(k)]; }
    const n = Math.min(fissiMano[data(i)] !== undefined ? fissiMano[data(i)] : Math.ceil(Math.max(resto - fissi, 0) / liberi), resto);
    fuori.push({ giorno: data(i), da, a: da + n - 1, n });
    da += n; resto -= n;
  }
  if (resto > 0) { const u = fuori[fuori.length - 1]; u.a += resto; u.n += resto; } // i giorni cambiati a mano non bastano: il resto va all'ultimo
  return fuori.map((g) => ({ ...g, da: passo === 1 ? g.da : (g.da - 1) * passo, a: g.a * passo, n: g.n * passo }));
}

// Il piano di oggi: parte dal segnalibro del mattino (`base`, salvata dall'app) così spuntare una voce non sposta le altre. Il giorno dopo riparte.
function pianoDelGiorno(task, oggi, base) {
  if (!base || base.giorno !== oggi) base = { giorno: oggi, svolto: task.svolto };
  const giorni = pianoGiorni({ svolto: base.svolto, totale: task.totale, scadenza: task.quando ? giornoDi(task.quando) : '', oggi, giorni: task.giorni || {}, passo: passoDi(task.unita) })
    .map((g) => ({ ...g, fatta: g.n > 0 && task.svolto >= g.a }));
  return { base, giorni };
}

function quotaDelGiorno(task, oggi, base) {
  const { base: b, giorni } = pianoDelGiorno(task, oggi, base);
  const g = giorni[0];
  if (!g || g.n === 0 || g.fatta) return { quota: null, base: b };
  return { quota: { da: Math.max(g.da, dopo(task.svolto, passoDi(task.unita))), a: g.a, restano: g.a - task.svolto }, base: b };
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

// ---- timer. timer = { corso, modalita, inizio, pause: [{ da, a | null }] } (millisecondi)
function timerCalcola(timer, adesso) {
  const manuale = timer.pause.reduce((t, p) => t + ((p.a ?? adesso) - p.da), 0);
  const inPausa = timer.pause.some((p) => p.a === null);
  const attivo = Math.max(0, adesso - timer.inizio - manuale);
  const ciclo = MODALITA[timer.modalita];
  if (!ciclo) return { fase: inPausa ? 'pausa' : 'studio', manuale: inPausa, restanoMs: null, studioMs: attivo, pausaMs: manuale };
  const [studio, pausa] = [ciclo[0] * 60000, ciclo[1] * 60000];
  const pos = attivo % (studio + pausa);
  const studioMs = Math.floor(attivo / (studio + pausa)) * studio + Math.min(pos, studio);
  return {
    fase: inPausa || pos >= studio ? 'pausa' : 'studio', manuale: inPausa,
    restanoMs: inPausa ? null : pos < studio ? studio - pos : studio + pausa - pos, studioMs, pausaMs: attivo - studioMs + manuale,
  };
}

function timerConcludi(timer, adesso) {
  // Se il timer è fermo la sessione finisce dove si era fermato, non quando la chiudi.
  const ultima = timer.pause[timer.pause.length - 1];
  if (ultima && ultima.a === null) { adesso = ultima.da; timer = { ...timer, pause: timer.pause.slice(0, -1) }; }
  const c = timerCalcola(timer, adesso);
  return { inizio: istante(timer.inizio), fine: istante(adesso), pausaMin: Math.round(c.pausaMs / 600) / 100, minuti: Math.round(c.studioMs / 600) / 100 };
}

// A che ora ricontrollare il telefono: 30 secondi prima della fine della fase. Senza fine (libero, fermo, ultimi 30 secondi) niente.
function ricontrolla(timer, adesso) {
  const c = timerCalcola(timer, adesso);
  if (c.manuale || c.restanoMs === null || c.restanoMs <= 30000) return null;
  return new Date(adesso + c.restanoMs - 30000).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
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

  annullaUltimo() {
    const i = this.voci.map((v) => v.id).lastIndexOf(this.voci.at(-1)?.id);
    if (i < 0) return null;
    const [voce] = this.voci.splice(i, 1);
    this.storico = this.storico.filter((v) => v !== voce);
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
    else if (azione === 'pianoCrea') s.task.push({ id: c.id, titolo: c.titolo, corsoId: c.corsoId, quando: c.scadenza || '', unita: c.unita, totale: c.totale, svolto: c.svolto, fatto: false, giorni: {} });
    else if (azione === 'pianoGiorni' && task(c.id)) task(c.id).giorni = c.giorni;
    else if (azione === 'segnalibro' && task(c.id)) { task(c.id).svolto = c.svolto; if (task(c.id).totale) { task(c.id).fatto = c.svolto >= task(c.id).totale; task(c.id).modificata = adesso; } }
    else if (azione === 'corsoData') {
      const corso = s.corsi.find((x) => x.id === c.corsoId);
      Object.assign(corso || {}, { dataEsame: c.data, tipoData: c.tipo });
      (s.esami ||= []).push({ id: c.id, titolo: `${c.tipo}: ${corso ? corso.nome : ''}`, quando: c.data, tipo: c.tipo });
    }
    else if (azione === 'esameElimina') {
      if (c.id) s.esami = (s.esami || []).filter((e) => e.id !== c.id);
      Object.assign(s.corsi.find((x) => x.id === c.corsoId) || {}, c.corsoId ? { dataEsame: '', tipoData: '' } : {});
    } else if (azione === 'corsoStato') Object.assign(s.corsi.find((x) => x.id === c.corsoId) || {}, { stato: c.fatto ? 'Fatto' : 'Studio in corso', ...(c.fatto ? { voto: c.voto || null, lode: !!c.lode } : {}) });
    else if (azione === 'corsiOrdine') c.ordine.forEach((id, i) => { const k = s.corsi.find((x) => x.id === id); if (k) k.n = i + 1; });
    else if (azione === 'sessioneElimina') s.sessioni = s.sessioni.filter((x) => x.id !== c.id);
    else if (azione === 'sessioneModifica') Object.assign(s.sessioni.find((x) => x.id === c.id) || {}, { inizio: c.inizio, fine: c.fine });
    else if (azione === 'sessioneCrea') {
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
    CATEGORIE, FASCE, MODALITA, ATTESA_MS, passoDi, pianoGiorni, pianoDelGiorno, quotaDelGiorno, giornoLocale, piuGiorni, quandoDa, istante, giornoDi, quotaOggi, ORE_PER_LIVELLO, livelloDa, giocatore,
    minutiNelGiorno, validaSessione, applicaOperazioni, gruppiUrgenza, pillolaQuando, timerCalcola, timerConcludi, ricontrolla, Coda, nuovoId,
  };
}
