// Schede, testata, impostazioni e ciclo di vita dell'app.
const SCHEDE = [
  ['oggi', 'Oggi', '<path d="M5 12.5 10 17.5 19 7"/>', () => disegnaOggi()],
  ['corsi', 'Corsi', '<path d="M4 5h6a3 3 0 0 1 3 3v11a2.5 2.5 0 0 0-2.5-2.5H4zM20 5h-6a3 3 0 0 0-1 .2M20 5v11.5h-6.5"/>', () => disegnaCorsi()],
  ['timer', 'Timer', '<circle cx="12" cy="13" r="8"/><path d="M12 9v4.5l3 1.5M9.5 2.5h5"/>', () => disegnaTimer()],
  ['grafici', 'Grafici', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', () => disegnaGrafici()],
];
let scheda = ['oggi', 'corsi', 'timer', 'grafici'].find((s) => s === location.hash.slice(1)) || carica('scheda', 'oggi');

function minutiDiOggi() {
  const s = vista();
  return s ? s.sessioni.reduce((t, x) => t + minutiNelGiorno(x, s.oggi), 0) : 0;
}

function disegnaTestata() {
  const g = giocatore(grafici && grafici.stato, minutiDiOggi(), vista() && vista().oggi);
  $('chip-lv').textContent = `LV ${g.livello}`;
  $('chip-serie').textContent = g.serie;
  $('attesa').textContent = coda.voci.length ? `${coda.voci.length} da inviare` : '';
}

function inModifica() {
  const a = document.activeElement;
  return scheda !== 'oggi' && a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) && $('s-' + scheda).contains(a);
}

function disegna() {
  disegnaTestata();
  if (inModifica()) return; // le liste di Corsi e Timer si ricostruiscono: i campi che stai scrivendo non vanno persi
  SCHEDE.find((x) => x[0] === scheda)[3]();
}

function mostra(nome) {
  scheda = nome;
  salva('scheda', nome);
  SCHEDE.forEach(([id, titolo]) => {
    $('s-' + id).hidden = id !== nome;
    if (id === nome) $('titolo').textContent = titolo;
  });
  $('app').style.setProperty('--accento', `var(--${nome})`);
  $('app').classList.toggle('scuro', nome === 'grafici');
  $('nav').replaceChildren(...SCHEDE.map(([id, titolo, d]) => h('button', { type: 'button', style: `--a: var(--${id})`, 'aria-current': id === nome ? 'page' : false, onclick: () => mostra(id) },
    icona(`<svg viewBox="0 0 24 24">${d}</svg>`), titolo)));
  if (nome === 'grafici') aggiornaGrafici();
  disegna();
}

ridisegna = disegna;
iniziaOggi(); iniziaCorsi(); iniziaTimer(); iniziaGrafici();

$('ingranaggio').onclick = () => {
  $('url').value = config().url || '';
  $('chiave').value = config().chiave || '';
  caches.keys().then((k) => { $('versione').textContent = 'Versione ' + (k.filter((n) => n.startsWith('allorino-')).sort((a, b) => parseInt(a.split('-v')[1]) - parseInt(b.split('-v')[1])).pop() || 'non installata').replace('allorino-', ''); });
  $('impostazioni').showModal();
};
$('impostazioni').onclose = () => {
  if ($('impostazioni').returnValue !== 'ok') return;
  salva('config', { url: $('url').value.trim(), chiave: $('chiave').value.trim() });
  mostraErrore('');
  aggiorna().then(aggiornaGrafici);
};

addEventListener('online', () => invia());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { disegna(); aggiorna(); return; }
  invia(true); // chi esce dall'app non annulla più: parte tutto adesso. Il timer continua da solo
});
setInterval(() => { invia(); disegnaTestata(); }, 5000);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data && e.data.aggiornamentoIncompleto) mostraErrore(`Aggiornamento incompleto: su GitHub mancano ${e.data.aggiornamentoIncompleto.join(', ')}. Caricali e riapri l'app.`);
  });
}
if (!config().url) $('impostazioni').showModal();
mostra(scheda);
aggiorna().then(aggiornaGrafici);
