// Schede, testata, impostazioni e ciclo di vita dell'app.
const SCHEDE = [
  ['oggi', 'Oggi', '<path transform="scale(2.1818181818181817)" d="M10 1.5h1v1h-1zM9 2.5h2v1h-2zM8 3.5h2v1h-2zM0 4.5h1v1h-1zM7 4.5h2v1h-2zM0 5.5h2v1h-2zM6 5.5h2v1h-2zM1 6.5h2v1h-2zM5 6.5h2v1h-2zM2 7.5h4v1h-4zM3 8.5h2v1h-2z"/>', () => disegnaOggi()],
  ['corsi', 'Corsi', '<path transform="scale(1.8461538461538463)" d="M1 2h4v1h-4zM8 2h4v1h-4zM0 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM12 3h1v1h-1zM0 4h1v1h-1zM2 4h2v1h-2zM6 4h1v1h-1zM9 4h2v1h-2zM12 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM12 5h1v1h-1zM0 6h1v1h-1zM2 6h2v1h-2zM6 6h1v1h-1zM9 6h2v1h-2zM12 6h1v1h-1zM0 7h1v1h-1zM6 7h1v1h-1zM12 7h1v1h-1zM0 8h1v1h-1zM6 8h1v1h-1zM12 8h1v1h-1zM0 9h5v1h-5zM6 9h1v1h-1zM8 9h5v1h-5zM5 10h3v1h-3z"/>', () => disegnaCorsi()],
  ['timer', 'Timer', '<path transform="scale(2)" d="M3.5 0h5v1h-5zM5.5 1h1v1h-1zM3.5 2h5v1h-5zM2.5 3h1v1h-1zM8.5 3h1v1h-1zM1.5 4h1v1h-1zM5.5 4h1v1h-1zM9.5 4h1v1h-1zM0.5 5h1v1h-1zM5.5 5h1v1h-1zM10.5 5h1v1h-1zM0.5 6h1v1h-1zM5.5 6h1v1h-1zM10.5 6h1v1h-1zM0.5 7h1v1h-1zM5.5 7h3v1h-3zM10.5 7h1v1h-1zM0.5 8h1v1h-1zM10.5 8h1v1h-1zM1.5 9h1v1h-1zM9.5 9h1v1h-1zM2.5 10h1v1h-1zM8.5 10h1v1h-1zM3.5 11h5v1h-5z"/>', () => disegnaTimer()],
  ['grafici', 'Grafici', '<path transform="scale(2.1818181818181817)" d="M8 0.5h3v1h-3zM8 1.5h3v1h-3zM4 2.5h3v1h-3zM8 2.5h3v1h-3zM4 3.5h3v1h-3zM8 3.5h3v1h-3zM4 4.5h3v1h-3zM8 4.5h3v1h-3zM0 5.5h3v1h-3zM4 5.5h3v1h-3zM8 5.5h3v1h-3zM0 6.5h3v1h-3zM4 6.5h3v1h-3zM8 6.5h3v1h-3zM0 7.5h3v1h-3zM4 7.5h3v1h-3zM8 7.5h3v1h-3zM0 9.5h11v1h-11z"/>', () => disegnaGrafici()],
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
  $('nav').replaceChildren(...SCHEDE.map(([id, titolo, d]) => h('button', { type: 'button', 'data-scheda': id, style: `--a: var(--${id})`, 'aria-current': id === nome ? 'page' : false, onclick: () => mostra(id) },
    icona(`<svg viewBox="0 0 24 24">${d}</svg>`), h('span', {}, titolo))));
  aggiornaNav();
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
