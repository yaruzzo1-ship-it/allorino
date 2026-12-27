// La scena in alto: un omino con gli occhiali, cinque luoghi per ogni scheda (LUOGHI), solo i sette toni della scheda aperta: cinque dello stesso colore, il rosso e il giallo.
// Entra sempre da sinistra, ogni tanto ne combina una (GAG) e ogni tanto passa qualcosa (voli).
// Un punto della scena è un quadratino di 3px. Dodici scatti al secondo, fermi quando la pagina non si vede.
// All'aperto il prato continua sotto le sezioni, rado e nei due toni più tenui; in biblioteca il fondo è liscio.
{
  const PUNTO = 3, ALTA = 74, TERRA = 66; // TERRA: la riga su cui poggiano i piedi
  const SEDUTA = TERRA - 10; // alla scrivania sta più in alto: il petto si vede sopra il libro
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const app = document.getElementById('app');
  const tela = document.createElement('canvas'); tela.id = 'scena'; tela.setAttribute('aria-hidden', 'true');
  const logo = document.createElement('canvas'); logo.className = 'logo'; logo.width = logo.height = 32; logo.setAttribute('role', 'img'); logo.setAttribute('aria-label', 'Allorino');
  app.prepend(tela);
  document.querySelector('header .logo').replaceWith(logo);

  let L = 125, buf, strato, dove, toni = [], pagina = false, scuro = false, tic = 3; // pagina: tema scuro; scuro: la scena è al buio, anche solo per il luogo
  const p = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < L && y >= 0 && y < ALTA) dove[y * L + x] = c; };
  const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c); };
  const figura = (righe, x, y, tinte) => righe.forEach((r, j) => [...r].forEach((k, i) => { if (k !== '.') p(x + i, y + j, tinte ? tinte[k] : +k); }));
  const segno = (nome, x, y, c) => figura(SEGNI[nome], x, y, { '#': c });
  const caso = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }; // sempre lo stesso per lo stesso n
  const LETTERE = Object.fromEntries('A75755 B65656 C74447 D65556 E74647 F74644 G74557 H55755 I72227 J11157 K55655 L44447 M57755 N65555 O75557 P75744 Q75571 R65655 S74717 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247 075557 126227 271747 371717 455711 574717 674757 771111 875757 975717 +02720 .00002 -00700'.split(' ').map((v) => [v[0], [...v.slice(1)].map((n) => (+n).toString(2).padStart(3, '0').replace(/0/g, '.').replace(/1/g, '#'))]));
  const scritta = (t, x, y, c) => { for (const k of t) { if (LETTERE[k]) figura(LETTERE[k], x, y, { '#': c }); x += 4; } };

  // ---- l'omino: testa grande, occhiali quadrati, un filo di barba, giacca con le maniche di un altro tono. Alto 25 punti, tutto nei toni della scheda.
  // Le coordinate partono da mezzo i piedi: i in avanti (dove guarda), j in su con il meno.
  const TESTA = ['...hhhhhh....', '.hhhhhhhhhh..', 'hhhhhhhhhhhh.', 'hhhhhhhhhhhhh', 'hhhhhsssshhh.', 'hhssssssssss.', 'hssoooosoooo.', 'hooollooollo.', '.ssollosollo.', '.ssoooosoooo.', '.bsssssssss..', '.bbsssoosss..', '..bbbsssbb...', '....bbbb.....'];
  let corpo; // le tinte dell'omino, di giorno e di notte
  const vesti = () => { abito(); };
  const abito = () => { corpo = scuro ? { h: 1, b: 2, s: 4, o: 0, l: 4, giacca: 2, man: 3, magl: 4, jeans: 1, scarpe: 3, bordo: 3 } : { h: 0, b: 3, s: 4, o: 0, l: 4, giacca: 2, man: 1, magl: 4, jeans: 1, scarpe: 0, bordo: 0 }; };
  const conBordo = (disegna, colore) => { // prima il contorno, poi la figura
    strato.fill(255); dove = strato; disegna(); dove = buf;
    for (let b = 0; b < ALTA; b++) for (let a = 0; a < L; a++) { const q = b * L + a; if (strato[q] !== 255) buf[q] = strato[q]; else if ((a && strato[q - 1] !== 255) || (a < L - 1 && strato[q + 1] !== 255) || (b && strato[q - L] !== 255) || (b < ALTA - 1 && strato[q + L] !== 255)) buf[q] = colore; }
  };
  function omino(x, y, { sx = false, gambe = 'fermo', guarda = [1, 0], chiusi = false, mani = [[-6, -8], [4, -8]], giu = 0, ruota = 0, dietro, davanti } = {}) {
    x = Math.round(x); y = Math.round(y);
    const c = corpo, su = gambe === 'seduto' || gambe === 'steso' ? -4 : 0; // seduto: busto e testa stanno più in alto, sulla sedia
    const P = (i, j, k) => { for (let r = 0; r < ruota; r++) [i, j] = [-j - 12, i - 12]; p(x + (sx ? -i : i), y + j, k); }, B = (i, j, w, h, k) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) P(i + a, j + b, k); };
    const linea = (i0, j0, i1, j1, w, h, k) => { const n = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0), 1); for (let q = 0; q <= n; q++) B(Math.round(i0 + (i1 - i0) * q / n), Math.round(j0 + (j1 - j0) * q / n), w, h, k); };
    const mano = ([i, j], spalla) => { linea(spalla, -11 + giu + su, i, j - 1, 3, 2, c.man); B(i, j, 3, 2, c.s); };
    const dita = (i, j) => { B(i - 1, j - 1, 5, 4, 0); B(i, j, 3, 2, c.s); }; // una mano sopra un oggetto chiaro
    const attrezzi = { P, B, linea, dita, c };
    conBordo(() => {
      if (dietro) dietro(attrezzi);
      if (mani[0]) mano(mani[0], -5);
      if (gambe === 'steso') { B(-3, -10, 9, 3, c.jeans); B(5, -10, 9, 3, c.jeans); B(14, -13, 3, 6, c.scarpe); } else if (gambe === 'seduto') { B(-3, -9, 8, 3, c.jeans); B(3, -7, 3, 5, c.jeans); B(3, -2, 4, 2, c.scarpe); } else {
        const f = { fermo: [[-4, 0], [1, 0]], passoA: [[-6, -1], [3, 0]], passoB: [[-3, 0], [0, -2]], passoC: [[3, 0], [-6, -1]], passoD: [[0, -2], [-3, 0]], salto: [[-6, -2], [3, -3]] }[gambe];
        f.forEach(([i, j], k) => { linea(k ? 1 : -4, -6, i, -4 + j, 3, 2, c.jeans); B(i, j - 2, 4, 2, c.scarpe); });
      }
      B(-4, -11 + giu + su, 8, 6 - giu, c.giacca); B(1, -11 + giu + su, 2, 6 - giu, c.magl); // la giacca aperta sulla maglietta
      TESTA.forEach((riga, b) => [...riga].forEach((k, a) => { if (k !== '.') P(a - 6, b - 25 + giu + su, c[k]); }));
      const y0 = -18 + giu + su, shut = chiusi || tic % 53 < 2; // gli occhi dentro le lenti
      for (const i of [-2, 3]) if (shut) { B(i, y0, 2, 1, c.s); B(i, y0 + 1, 2, 1, 0); } else B(i + (guarda[0] > 0 ? 1 : 0), y0 + (guarda[1] > 0 ? 1 : 0), 1, guarda[1] ? 1 : 2, 0);
    }, c.bordo);
    if (luogo().casco) { for (let a = 0; a < 60; a++) P(Math.round(.5 + Math.cos(a * Math.PI / 30) * 10), Math.round(-18 + giu + su + Math.sin(a * Math.PI / 30) * 10), a > 34 && a < 46 ? 6 : 4); } // la boccia di vetro
    conBordo(() => { if (davanti) davanti(attrezzi); if (mani[1]) mano(mani[1], 2); }, 0);
  }
  function tazza({ B, dita }, i, j) { B(i, j, 9, 8, 4); B(i, j + 3, 9, 2, 5); B(i + 1, j, 7, 1, 1); B(i + 9, j + 1, 3, 1, 4); B(i + 11, j + 2, 1, 3, 4); B(i + 9, j + 5, 3, 1, 4); dita(i - 1, j + 4); } // grande, con il manico e una riga rossa
  const fumo = (x, y, c) => { for (const k of [0, 4]) for (let j = 0; j < 9; j++) if ((j + (tic >> 1) + k) % 9 < 6) p(x + k + [0, 1, 1, 0, -1, -1][(j + (tic >> 2) + k) % 6], y - j, c); };

  // ---- la galassia: due bracci che girano
  function galassia(metti, cx, cy, rx, ry, giro, vuoto) {
    for (let j = -ry; j <= ry; j++) for (let i = -rx - cx % 1; i <= rx; i++) {
      const u = i / rx, v = j / ry, r = Math.hypot(u, v); if (r > 1) continue;
      const b = Math.cos(2 * Math.atan2(v, u) + 7 * r - giro);
      metti(cx + i, cy + j, r < .2 ? 6 : b > .45 - (r < .5 ? .3 : 0) ? (r < .8 ? 3 : 2) : b > -.15 && r < .85 ? 2 : vuoto);
    }
  }

  // ---- il logo: corona d'alloro attorno alla galassia, 32×32
  const FOGLIA = { // punta in su, in su a sinistra, a sinistra, in su a destra
    su: ['.1..', '121.', '1221', '1211', '1211', '.11.'],
    storta: ['111...', '12211.', '122211', '.12211', '..1111', '...11.'],
    coricata: ['..111.', '122221', '112211', '..111.'],
    destra: ['...111', '.11221', '112221', '11221.', '1111..', '.11...'],
  };
  const RAMO = [['coricata', 8, 27], ['storta', 3, 22], ['su', 1, 15], ['su', 2, 8], ['destra', 4, 2], ['storta', 7, 21]]; // metà sinistra, dal nodo in su; l'altra è allo specchio
  function disegnaLogo() {
    const c = logo.getContext('2d'), img = c.createImageData(32, 32);
    const m = (x, y, k) => { if (x >= 0 && x < 32 && y >= 0 && y < 32) { const q = (y * 32 + x) * 4; [img.data[q], img.data[q + 1], img.data[q + 2]] = toni[k]; img.data[q + 3] = 255; } };
    for (let j = -9; j <= 9; j++) for (let i = -9; i <= 10; i++) if (Math.hypot(i - .5, j) < 9.3) m(15 + i, 14 + j, scuro ? 2 : 0);
    galassia(m, 15.5, 14, 8, 8, tic * .12, scuro ? 0 : 1);
    const verde = scuro ? [0, 3, 4] : [0, 2, 3];
    for (const [verso, x, y] of RAMO) for (const lato of [0, 1]) {
      const punti = FOGLIA[verso].flatMap((r, j) => [...r].flatMap((k, i) => (k === '.' ? [] : [[lato ? 31 - x - i : x + i, y + j, +k]])));
      for (const [i, j] of punti) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m(i + dx, j + dy, 0);
      for (const [i, j, k] of punti) m(i, j, verde[k]);
    }
    c.putImageData(img, 0, 0);
  }

  // ---- pezzi di scena
  function scaffale(x, w, da, a, seme) {
    const [dorso, legno, libri] = scuro ? [0, 1, [1, 2, 2, 3, 2, 6]] : [3, 1, [2, 1, 2, 4, 1, 6]];
    box(x, da, w, a - da, legno); box(x + 1, da + 1, w - 2, a - da - 1, dorso);
    for (let y = da + 10, k = 0; y < a + 9; y += 10, k++) {
      const base = Math.min(y, a);
      for (let i = x + 2, n = seme * 31 + k * 17; i < x + w - 3; n++) {
        const l = 2 + (caso(n) > .6 ? 1 : 0), alto = Math.min(base - da - 2 - k * 10, 6 + Math.floor(caso(n + .5) * 3)), tinta = libri[Math.floor(caso(n + .3) * libri.length)];
        if (caso(n + .7) > .12 && alto > 2) { box(i, base - alto, Math.min(l, x + w - 2 - i), alto, tinta); if (l > 2) box(i + 1, base - alto + 1, 1, 1, dorso); }
        i += l + (caso(n + .9) > .85 ? 2 : 0);
      }
      box(x, base, w, 1, legno);
    }
  }
  const nube = (x, y, c) => { box(x + 4, y, 8, 2, c); box(x + 1, y + 2, 15, 2, c); box(x, y + 4, 18, 2, c); };
  function alloro(x, y, c, luce, h = 17) { // alberello di alloro: chioma a gradini e foglie chiare
    box(x + 6, y - 5, 2, 5, scuro ? 3 : 0);
    [[5, 4], [3, 8], [1, 12], [2, 10], [0, 14], [1, 12], [0, 14], [2, 10], [4, 6]].forEach(([dx, w], i) => box(x + dx, y - h + Math.round(i * (h - 5) / 9), w, 2, c));
    [[6, 2], [9, 4], [4, 5], [11, 7], [7, 7], [2, 9], [9, 10], [5, 11]].forEach(([i, j]) => { p(x + i, y - h + j, luce); p(x + i + 1, y - h + j - 1, luce); });
  }
  const tenui = () => (pagina ? [0, 1] : [4, 3]);
  const TRAME = { // i segni radi sotto le sezioni, all'aperto
    prato: [[[0, -1], [-1, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]], [[-1, -1], [0, 0], [1, -1], [0, -1], [2, 0]]],
    sabbia: [[[0, 0]], [[0, 0], [2, 1]], [[0, 0], [1, -1], [2, 0], [1, 1]]],
    neve: [[[0, 0]], [[0, -1], [-1, 0], [1, 0], [0, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]],
    crateri: [[[0, 0], [1, 0], [2, 0], [-1, 1], [3, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0]], [[0, 0]]],
    onde: [[[0, 0], [1, 1], [2, 1], [3, 0], [4, 0], [5, 1]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [2, 0], [3, 0]]],
    stelle: [[[0, 0]], [[0, 0]], [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]],
  };
  function terreno(metti, y0, y1, base, trama) {
    const [f, r] = tenui();
    for (let y = y0; y < y1; y++) for (let x = 0; x < L; x++) metti(x, y, f);
    for (let n = 0; n < L * (y1 - y0) / 200; n++) { const x = Math.floor(caso(n + base) * L), y = y0 + 3 + Math.floor(caso(n * 1.7 + 9) * (y1 - y0 - 6)); trama[Math.min(2, n % 4)].forEach(([i, j]) => { if (x + i >= 0 && x + i < L) metti(x + i, y + j, r); }); }
  }
  function sfuma(da, sopra) { const [f] = tenui(); for (let y = da; y < ALTA; y++) for (let x = 0; x < L; x++) p(x, y, (y - da) / (ALTA - da) > [.15, .65, .9, .4][(x & 1) + (y & 1) * 2] ? f : sopra); } // il terreno si scioglie a punti nella pagina
  function lampada(x, lungo, acceso) { box(x, 18, 1, lungo, scuro ? 2 : 1); const y = 18 + lungo; box(x - 2, y, 5, 1, 0); box(x - 4, y + 1, 9, 2, scuro ? 3 : 1); box(x - 5, y + 3, 11, 1, scuro ? 3 : 1); if (acceso) { box(x - 2, y + 4, 5, 1, 6); if (scuro) for (let j = 1; j < 9; j++) for (let i = -4 - j; i <= 4 + j; i++) if ((i + j) % 4 === 0) p(x + i, y + 5 + j, 1); } }
  function pianta(x, y) { const v = scuro ? 3 : 1, l = scuro ? 4 : 2; box(x + 2, y - 5, 7, 5, scuro ? 2 : 0); box(x + 1, y - 6, 9, 2, scuro ? 2 : 0); [[5, 14], [2, 12], [8, 13], [0, 9], [10, 9]].forEach(([i, h], k) => { for (let j = 6; j < h; j++) p(x + 5 + (i - 5) * (j - 5) / (h - 5), y - j, v); box(x + i - 1, y - h - 1, 3, 3, v); p(x + i, y - h, l); }); }
  const UCCELLO = ['...ooo....', '..oyooo...', 'ggooooo...', '..ooooooo.', '..rroooooo', '..rrrooooo', '...rrooo..', '....o.o...'];
  function uccellino(x, y) { // saltella, becca e ogni tanto canta
    const k = tic % 96, su = k > 60 && k < 72 && k % 6 < 3 ? 2 : 0, giu = k > 80 && k % 6 < 3 ? 1 : 0, c = scuro ? 3 : 2;
    conBordo(() => figura(UCCELLO, x, y - 8 - su + giu, { o: c, r: 5, g: 6, y: tic % 40 < 2 ? c : 0 }), 0);
    if (k < 26) { const n = scuro ? 4 : 0, a = x - 4 - (k >> 3), b = y - 12 - (k >> 3); box(a, b, 1, 4, n); box(a, b, 3, 1, n); box(a - 1, b + 3, 2, 2, n); }
  }
  function globo(x, y) { box(x + 2, y - 1, 7, 1, scuro ? 3 : 0); box(x + 5, y - 3, 1, 2, scuro ? 3 : 0); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.hypot(i, j) < 4.6) p(x + 5 + i, y - 7 + j, caso(Math.floor((i + (tic >> 2)) / 2) * 7 + Math.floor(j / 2)) > .55 ? (scuro ? 4 : 1) : scuro ? 2 : 3); }
  function quadretto(x, y, disegno) { box(x, y, 17, 14, scuro ? 3 : 1); box(x + 1, y + 1, 15, 12, scuro ? 0 : 4); disegno(x + 1, y + 1); }

  const OSSERVATORIO = ['......mmml.......', '....mmmmllmm.....', '...mmmmllmmmm....', '..mmmmllmmmmmm...', '..mmmmlmmmmmmm...', '.lllllllllllllll.', '..mmmmmmmmmmmm...', '..mllmmmmmmllm...', '..mllmmllmmllm...', '..mmmmmllmmmmm...', '..mmmmmllmmmmm...', '..mmmmmllmmmmm...', '..mmmmmmmmmmmm...', '..mmmmmmmmmmmm...', '..mmmmmmmmmmmm...', '..mmmmmmmmmmmm...', '..mmmmmmmmmmmm...'];

  // ---- quello che la scena sa delle sezioni sotto; si rilegge a ogni gesto e una volta al secondo
  const dati = { blocchi: 1, aperte: 3, fatte: 0, fase: 0, insieme: 'Magistrale', corso: null };
  function rileggi() {
    const s = vista(), c = timer && timerCalcola(timer, Date.now());
    if (s) {
      dati.aperte = s.task.filter((t) => !t.fatto && t.quando && giornoDi(t.quando) <= s.oggi).length;
      dati.fatte = s.task.filter((t) => t.fatto && t.modificata && giornoDi(t.modificata) === s.oggi).length;
      dati.blocchi = s.sessioni.filter((x) => giornoDi(x.inizio) === s.oggi).length;
      const k = corsoAperto && s.corsi.find((x) => x.id === corsoAperto), sue = k ? s.task.filter((t) => t.corsoId === k.id) : [];
      dati.corso = k && { categoria: k.categoria, fatte: sue.filter((t) => t.fatto).length / Math.max(1, sue.length) };
    }
    if (c) dati.fase = c.restanoMs === null ? (c.studioMs % 3600000) / 3600000 : 1 - c.restanoMs / c.faseMs;
    const insieme = carica('insieme', 'Magistrale'); if (insieme !== dati.insieme) { dati.insieme = insieme; o.cambiato = tic; }
  }

  // ---- pezzi che servono a più luoghi
  const UCCELLO_VOLA = [['......o...', '.....oo...', '..ooooo...', '.oyoooooo.', 'ggoooooooo', '..rroooo..', '...rrr....'], ['..ooo.....', '.oyooooo..', 'ggoooooooo', '..rrooooo.', '...rroo...', '.....oo...', '......o...']];
  const RAZZO = ['..rrr.........', '...rrmmmmm....', '...mmmmmmmmr..', '...mmmoommmrrr', '...mmmmmmmmr..', '...rrmmmmm....', '..rrr.........'];
  const DISCO = ['....vvvvv....', '...vvlvvvv...', '.mmmmmmmmmmm.', 'mmgmmgmmgmmgm', '.mmmmmmmmmmm.', '...mm...mm...'];
  const SATELLITE = ['pppp.....pppp', 'pqpq.mmm.pqpq', 'pppppmrmppppp', 'pqpq.mmm.pqpq', 'pppp..m..pppp', '......m......', '.....mmm.....'];
  const FOGLIO = ['m......', 'mmm....', '.mmmmm.', '.mmmmmm', '..mn...', '..n....'];
  const ALIENO = ['..a...a..', '..a...a..', '.aaaaaaa.', 'aaawwwaaa', 'aaawowaaa', 'aaawwwaaa', '.aaaaaaa.', '.a..a..a.'];
  const volta = (r) => r.map((k) => [...k].reverse().join(''));
  const metallo = () => (scuro ? { m: 4, r: 5, o: 6, v: 1, l: 4, g: 6, p: 2, q: 3, n: 3 } : { m: 2, r: 5, o: 6, v: 3, l: 4, g: 6, p: 1, q: 3, n: 1 });
  const piuma = () => { const c = scuro ? 3 : 2; return { o: c, r: 5, g: 6, y: 0 }; };
  const anello = (cx, cy, r, c) => { for (let a = 0; a < 48; a++) p(cx + Math.cos(a * Math.PI / 24) * r, cy + Math.sin(a * Math.PI / 24) * r, c); };
  const disco = (cx, cy, r, c) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) < r + .4) p(cx + i, cy + j, c); };
  function vola(x, y, sx, casco) { const r = UCCELLO_VOLA[tic >> 1 & 1]; conBordo(() => figura(sx ? r : volta(r), x, y, piuma()), 0); if (casco) anello(x + 4.5, y + 3, 6.5, 4); }
  function fiamma(x, y) { const n = 3 + tic % 3; for (let i = 0; i < n; i++) box(x - i, y - 1 + (i > 2 ? 1 : 0), 1, i > 2 ? 1 : 3, i < 2 ? 6 : 5); }
  const missile = (x, y) => { figura(RAZZO, x, y, metallo()); fiamma(x + 2, y + 3); };
  const nota = (x, y, c) => { box(x, y, 1, 4, c); box(x, y, 3, 1, c); box(x - 1, y + 3, 2, 2, c); };
  // ---- le fasi del giorno. All'aperto cambia tutta la scena, al chiuso quello che si vede dalla finestra; la testata resta scura
  const FASI = { adesso: 'Adesso', alba: 'Alba', giorno: 'Giorno', tramonto: 'Tramonto', notte: 'Notte' };
  let sceltaFase = 'adesso', momento = 'notte';
  function oraVera(d = new Date()) { // shortcut: alba e tramonto alla latitudine dell'Italia, a un quarto d'ora circa; se serve altrove, usare la posizione
    const g = (d - new Date(d.getFullYear(), 0, 1)) / 864e5, durata = 12 + 3.1 * Math.cos((g - 172) / 365 * Math.PI * 2), mezzodi = 11.17 - d.getTimezoneOffset() / 60, h = d.getHours() + d.getMinutes() / 60, a = mezzodi - durata / 2, t = mezzodi + durata / 2;
    return [h < a - .7 || h >= t + .7 ? 'notte' : h < a + 1 ? 'alba' : h < t - 1 ? 'giorno' : 'tramonto', (h - a) / durata];
  }
  const CIELI = { alba: [4, 3, 6], giorno: [4], tramonto: [3, 5, 6], notte: [0] }, CIELI_BLU = { alba: [8, 4, 6], giorno: [8], tramonto: [7, 5, 6], notte: [0, 7] }, RETINO = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function aria(x0, y0, w, h, metti = p) { // le fasce del cielo, sciolte a punti una nell'altra
    const t = (luogo().cielo || (scheda === 'timer' ? CIELI_BLU : scheda === 'corsi' && momento === 'tramonto' ? { tramonto: [2, 5, 6] } : scheda === 'oggi' && momento === 'giorno' ? { giorno: [3, 3, 4] } : CIELI))[momento];
    for (let y = 0; y < h; y++) { const q = (y + .5) / h * t.length - .5, k = Math.max(0, Math.floor(q)), f = (q - k - .5) * 1.5 + .5; for (let x = 0; x < w; x++) metti(x0 + x, y0 + y, t[Math.min(t.length - 1, k + (f > (RETINO[(x & 3) + (y & 3) * 4] + .5) / 16 ? 1 : 0))]); }
  }
  function sole(x, y, r = 6, metti = p) { // o la luna
    const t = (a, b, R, c) => { for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (Math.hypot(i, j) < R + .4) metti(a + i, b + j, c); };
    if (momento === 'notte') { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) < r + .3 && Math.hypot(i - r / 2, j + r / 3) >= r - .8) metti(x + i, y + j, 4); return; }
    if (momento === 'tramonto') { t(x, y, r + 2, 6); t(x, y, r - 1, 4); return; }
    t(x, y, r, 6);
  }
  function cielo([xa, ya] = [.17, 43], [xt, yt] = [.52, 41]) { // dove spunta il sole e dove tramonta: di giorno sta dove sta davvero a quest'ora
    box(0, 0, L, 19, tenui()[0]); aria(0, 19, L, 31); const notte = momento === 'notte', q = notte ? .47 : sceltaFase === 'adesso' ? Math.min(1, Math.max(0, oraVera()[1])) : .3;
    box(0, 50, L, ALTA, { alba: 6, tramonto: 6, notte: 0, giorno: 4 }[momento]);
    const [sx, sy] = momento === 'alba' ? [Math.round(L * xa), ya] : momento === 'tramonto' ? [Math.round(L * xt), yt] : [Math.round(14 + q * (L - 28)), Math.round(38 - Math.sin(q * Math.PI) * 9)];
    if (notte) for (let i = 0; i < 20; i++) p(caso(i) * L, 20 + caso(i + 50) * 24, (tic >> 3) + i & 3 ? 3 : 6);
    if (momento === 'giorno') anello(sx, sy, 6.4, 2); sole(sx, sy);
    if (momento === 'giorno' || momento === 'alba') for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + (tic >> 4) * .2; for (const r of [8, 9]) p(sx + Math.cos(a) * r, sy + Math.sin(a) * r, momento === 'alba' ? 5 : 2); }
    const d = tic / 9, nubi = { notte: 1, giorno: 4, alba: 3, tramonto: 2 }[momento]; nube(((L * .3 + d) % (L + 40)) - 20, 22, nubi); nube(((L * .9 + d * .7) % (L + 40)) - 20, 29, nubi);
    return sx;
  }
  const stelle = (n, alto = 42) => { for (let i = 0; i < n; i++) { const x = caso(i) * L, y = 18 + caso(i + 90) * alto, b = (tic >> 2) + i * 5 & 15; p(x, y, b < 2 ? 4 : i % 3 ? 2 : i % 2 ? 3 : 6); if (i % 9 === 0 && b < 6) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p(x + a, y + c, 3); } };
  const rondini = (c) => { for (let k = 0; k < 3; k++) { const x = (L * 1.2 - tic * .5 - k * 9 + 9999 * L) % (L * 1.3), y = 25 + k * 3 + Math.sin(tic * .1 + k) * 2, a = tic + k * 2 >> 2 & 1; p(x, y, c); p(x - 1, y - a, c); p(x + 1, y - a, c); p(x - 2, y - a * 2 + 1 - a, c); p(x + 2, y - a * 2 + 1 - a, c); } };
  const colle = (c, y, alto, passo, da = 0) => { for (let x = 0; x < L; x++) box(x, Math.round(y - alto * Math.sin(x * passo + da)), 1, ALTA, c); };
  const suolo = (c, sopra = c) => { box(0, TERRA, L, 3, c); sfuma(TERRA + 3, sopra); };
  const pavimento = () => { box(0, TERRA, L, 1, scuro ? 2 : 1); box(0, TERRA + 1, L, ALTA, tenui()[1]); sfuma(TERRA + 2, tenui()[1]); };
  function farfalla() { if (momento === 'notte') return lucciole(); const x = L * .5 + Math.sin(tic * .05) * L * .3, y = 46 + Math.sin(tic * .17) * 6; if (tic & 2) { box(x - 2, y - 1, 2, 3, 6); box(x + 1, y - 1, 2, 3, 6); } else { box(x - 1, y - 1, 1, 3, 6); box(x + 1, y - 1, 1, 3, 6); } p(x, y, 0); }
  function abete(x, y, h, c, neve) { box(x - 1, y - 3, 2, 3, scuro ? 3 : 0); for (let j = 0; j < h - 3; j++) { const w = 1 + Math.floor((j % 5) * .9 + j * .28); box(x - w, y - h + j, w * 2, 1, c); if (neve && j % 5 === 4) { p(x - w, y - h + j, 4); p(x + w - 1, y - h + j, 4); p(x - w + 1, y - h + j, 4); } } }
  const sbuffi = (x, y, c) => { for (let k = 0; k < 4; k++) { const t = (tic * .35 + k * 5) % 20; box(x + Math.sin(t * .4) * 2 + t * .3, y - t * .7, t < 7 ? 2 : 3, t < 7 ? 2 : 3, c); } };
  const neveCade = (x0, y0, w, h, n, c) => { for (let i = 0; i < n; i++) p(x0 + (caso(i) * w + Math.sin(tic * .06 + i) * 3 + w) % w, y0 + (caso(i + 30) * h + tic * (.25 + .3 * caso(i + 7))) % h, c); };
  const finestra = (x, y, w, h, c, dentro) => { box(x, y, w, h, c); box(x + 1, y + 1, w - 2, h - 2, dentro); };
  function parabola(x, y, r, verso) { // un'antenna che guarda verso `verso`
    box(x - 1, y - r - 2, 3, r + 2, 2); for (let k = 0; k < r; k++) { p(x - k * .5, y - r + k, 3); p(x + 1 + k * .5, y - r + k, 3); } box(x - r * .6, y - 1, r * 1.2 + 2, 1, 3);
    const u = Math.cos(verso), v = -Math.sin(verso), cy = y - r - 3;
    for (let t = -r; t <= r; t += .5) { const d = t * t / (r * 1.8); for (let k = -1; k <= r * .5 - d; k += .7) p(x + u * (d + k) - v * t, cy + v * (d + k) + u * t, k > r * .5 - d - 1.2 ? 4 : k < 0 ? 2 : 3); }
    for (let k = 0; k < r * 1.1; k += .7) p(x + u * k, cy + v * k, 4); box(x + u * r * 1.1 - 1, cy + v * r * 1.1 - 1, 2, 2, 5);
  }

  // ---- cose che attraversano la scena ogni tanto: uccellini e roba spaziale
  let voli = [];
  const DENTRO = ['uccello', 'foglio', 'razzo', 'ufo'], FUORI = ['uccello', 'ufo', 'razzo', 'satellite', 'cometa'];
  const STRANI = ['ufo', 'astronauta', 'stella', 'razzo', 'satellite', 'cometa', 'occhio']; // sulla Terra capitano di rado, nello spazio come gli altri
  function pesca(nomi) { const peso = (n) => (STRANI.includes(n) && !luogo().spazio ? .15 : 1); let q = Math.random() * nomi.reduce((s, n) => s + peso(n), 0); return nomi.find((n) => (q -= peso(n)) < 0); }
  function lancio() { // da che parte entra e quanto corre
    const tipo = pesca(luogo().fuori ? FUORI : DENTRO);
    const v = { uccello: 1.5, ufo: 1.2, razzo: 1.8, satellite: .6, cometa: 1.6, foglio: 1.4 }[tipo], sx = tipo !== 'razzo' && tipo !== 'foglio' && Math.random() < .5;
    voli.push({ tipo, x: sx ? L + 4 : -18, y: 20 + Math.random() * (luogo().fuori ? 10 : 6), vx: sx ? -v : v, vy: 0 });
  }
  function muoviVoli() {
    voli = voli.filter((v) => { v.x += v.vx; v.y += v.vy; if (v.tipo === 'pianeta' && v.x > bordo()) v.cade += 3; return v.x > -24 && v.x < L + (v.tipo === 'papere' ? 40 : 8) && v.y > 6; });
  }
  function passaggi(davanti = false) {
    for (const v of voli) if (!!v.sopra === davanti) {
      const { tipo, x, y, vx } = v, sx = vx < 0, t = metallo();
      if (tipo === 'uccello') vola(x, y + Math.sin(tic * .3) * 2, sx, luogo().casco);
      if (tipo === 'ufo') figura(DISCO, x, y + Math.sin(tic * .25) * 2, { ...t, g: tic >> 1 & 1 ? 6 : 5 });
      if (tipo === 'razzo') missile(x, y + Math.sin(tic * .2));
      if (tipo === 'satellite') figura(SATELLITE, x, y + Math.sin(tic * .05) * 2, { ...t, r: tic & 4 ? 5 : t.m });
      if (tipo === 'cometa') { for (let k = 0; k < 22; k++) for (let j = -2; j <= 2; j++) if (Math.abs(j) <= k / 6 + 1 && (k + j + tic) % (2 + (k >> 3)) === 0) p(x + (sx ? 3 + k : -k), y + j, k < 8 ? 6 : scuro ? 3 : 2); disco(x + 1, y, 2, 6); p(x + 1, y, 4); }
      if (tipo === 'foglio') figura(FOGLIO, x, y + Math.sin(tic * .15) * 3, { m: scuro ? 4 : 2, n: scuro ? 3 : 1 });
      if (tipo === 'pianeta') pianeta(x, (scheda === 'grafici' ? luogo_cima(x) : TERRA) + v.cade);
      if (tipo === 'papere') papere(v);
    }
  }
  // ---- i mobili del Timer
  function scrittoio(giro, penna) { // la scrivania vista di fronte: libro aperto, lampada e una pila che cresce con i blocchi di studio di oggi
    const m = Math.round(L / 2), t = TERRA - 15, [piano, ombra] = scuro ? [3, 2] : [2, 1], [dorso, riga] = scuro ? [1, 2] : [1, 2];
    box(m - 29, t, 58, 7, 0); box(m - 28, t + 1, 56, 5, piano); box(m - 28, t + 6, 56, 2, ombra); box(m - 12, t + 8, 24, 4, scuro ? 1 : 0); box(m - 26, t + 8, 14, 7, ombra); box(m + 12, t + 8, 14, 7, ombra); box(m - 21, t + 10, 4, 1, 4); box(m + 17, t + 10, 4, 1, 4);
    box(m - 13, t - 2, 27, 8, 0); box(m - 12, t - 2, 25, 7, dorso); box(m - 11, t - 3, 11, 7, 4); box(m + 1, t - 3, 11, 7, 4); box(m, t - 2, 1, 7, 0); // il libro
    for (let r = 0; r < 3; r++) { box(m - 10, t - 2 + r * 2, r === 2 ? 5 : 9, 1, riga); box(m + 2, t - 2 + r * 2, r === 1 ? 6 : 9, 1, riga); }
    if (giro >= 0) { const a = Math.cos(giro * Math.PI) * 11, su = Math.sin(giro * Math.PI) * 7, n = Math.max(1, Math.round(Math.abs(a))); for (let k = 0; k <= n; k++) { const x = m + Math.sign(a) * k, y = t - 3 - su * k / n; box(x, y, 1, 7, 4); p(x, y - 1, 0); if (k === n) box(x + Math.sign(a), y - 1, 1, 8, 0); } }
    for (let k = 0; k < Math.min(4, dati.blocchi); k++) { box(m - 27, t - 3 - k * 3, 12, 4, 0); box(m - 26 + k % 2, t - 2 - k * 3, 10 - k % 2, 2, k % 2 ? 4 : k === 2 ? 5 : scuro ? 2 : 1); }
    box(m + 19, t, 7, 2, 0); box(m + 22, t - 10, 1, 10, scuro ? 4 : 0); box(m + 16, t - 13, 9, 1, scuro ? 4 : 0); box(m + 15, t - 12, 10, 3, 5); box(m + 14, t - 9, 11, 1, scuro ? 4 : 0); box(m + 16, t - 8, 7, 1, 6); // la lampada, accesa
    const mano = (x, y) => { box(x - 1, y - 1, 5, 4, 0); box(x, y, 3, 2, corpo.s); }, via = !STANZE.timer.seduto(); if (via) return;
    for (const [a, b] of [[m - 8, m - 13], [m + 6, m + 11]]) if (penna === undefined || a < m) for (const [g, c] of [[1, 0], [0, corpo.man]]) for (let q = 0; q <= 8; q++) box(a + (b - a) * q / 8 - g, t - 7 + q / 8 * 6 - g, 3 + g * 2, 2 + g * 2, c);
    mano(m - 13, t);
    if (penna === undefined) mano(m + 11, t); else { const px = m + 3 + penna % 6, py = t - 2 + (penna >> 3) % 3 * 2; for (const [g, c] of [[1, 0], [0, corpo.man]]) for (let q = 0; q <= 8; q++) box(m + 6 + (px + 2 - m - 6) * q / 8 - g, t - 7 + (py - t + 7) * q / 8 - g, 3 + g * 2, 2 + g * 2, c); mano(px + 1, py); for (let k = 0; k < 6; k++) p(px + k, py + 1 - k, k ? 5 : 0); }
  }
  const lato = (x, v = 1) => (i, j, w, h, c) => box(v > 0 ? x + i : x - i - w + 1, TERRA + j, w, h, c); // da mezzo i piedi, come l'omino: i in avanti, j in su con il meno
  const braccio = (x0, y0, x, y) => { for (const [g, c] of [[1, 0], [0, corpo.man]]) for (let q = 0; q <= 16; q++) box(x0 + (x - x0) * q / 16 - g, y0 + (y - y0) * q / 16 - g, 3 + g * 2, 2 + g * 2, c); };
  const manina = (x, y) => { box(x - 1, y - 1, 5, 4, 0); box(x, y, 3, 2, corpo.s); };
  const linea = (x0, y0, x1, y1, w, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let q = 0; q <= n; q++) box(x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n, w, w, c); };
  function libro(cx, y, giro) { // aperto sul tavolo di fianco; `giro` da 0 a 1 è la pagina che si volta
    box(cx - 10, y - 2, 21, 8, 0); box(cx - 9, y - 1, 19, 6, 5); box(cx - 8, y - 2, 8, 6, 4); box(cx + 1, y - 2, 8, 6, 4); box(cx, y - 1, 1, 6, 0);
    for (let r = 0; r < 3; r++) { box(cx - 7, y - 1 + r * 2, r === 2 ? 4 : 6, 1, scuro ? 2 : 2); box(cx + 2, y - 1 + r * 2, r === 1 ? 4 : 6, 1, scuro ? 2 : 2); }
    if (giro >= 0) { const a = Math.cos(giro * Math.PI) * 8, su = Math.sin(giro * Math.PI) * 6, n = Math.max(1, Math.round(Math.abs(a))); for (let k = 0; k <= n; k++) { const x = cx + Math.sign(a) * k, j = y - 2 - su * k / n; box(x, j, 1, 6, 4); p(x, j - 1, 0); if (k === n) box(x + Math.sign(a), j - 1, 1, 7, 0); } }
  }
  function leMani(x, cx, y, penna) { // sul libro, solo quando è seduto lì
    if (!STANZE.timer.seduto()) return; const px = penna === undefined ? cx - 9 : cx + 1 + penna % 5, py = penna === undefined ? y + 2 : y - 1 + (penna >> 3) % 3 * 2;
    braccio(x + 3, TERRA - 15, cx - 6, y - 2); manina(cx - 5, y - 2); braccio(x + 1, TERRA - 13, px, py); manina(px, py); if (penna !== undefined) for (let k = 0; k < 6; k++) p(px + 2 + k, py + 1 - k, k ? 6 : 0);
  }
  function tazzina(x, y) { box(x - 1, y - 7, 7, 7, 0); box(x + 6, y - 6, 2, 4, 0); box(x, y - 6, 5, 5, 4); box(x, y - 4, 5, 1, 5); p(x + 6, y - 5, 4); p(x + 6, y - 3, 4); fumo(x + 1, y - 8, scuro ? 4 : 1); }
  const pila = (x, y, n) => { for (let k = 0; k < n; k++) { box(x, y - 4 - k * 3, 12, 4, 0); box(x + 1 + k % 2, y - 3 - k * 3, 10 - k % 2, 2, [5, 4, 6, scuro ? 2 : 3][k % 4]); } };
  const comodino = (x) => { const [piano, ombra] = scuro ? [3, 2] : [2, 1]; conBordo(() => { box(x - 7, TERRA - 12, 15, 2, piano); box(x, TERRA - 10, 2, 9, ombra); box(x - 4, TERRA - 2, 10, 2, ombra); }, 0); };
  function poltrona(x) { // schienale tondo a bottoni, braccioli arrotolati, piedini
    conBordo(() => {
      for (const s of [-12, 10]) box(x + s, TERRA - 3, 3, 3, scuro ? 3 : 1);
      [5, 8, 10, 11, 12, 13, 13, 14, 14, 14, 14, 14, 14, 14, 13, 13, 13, 13, 13, 13].forEach((w, j) => box(x - w, TERRA - 36 + j, w * 2 + 1, 1, 5)); box(x - 13, TERRA - 17, 27, 14, 5);
    }, 0);
    for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) { const a = x + i * 6 + (j & 1) * 3; if (Math.abs(a - x) < 12 - (j ? 0 : 5)) { p(a, TERRA - 33 + j * 4, 6); } }
    conBordo(() => { box(x - 11, TERRA - 9, 23, 4, scuro ? 3 : 2); }, 0);
    for (const s of [-15, 15]) { conBordo(() => { disco(x + s, TERRA - 15, 3, 5); box(x + s - 2, TERRA - 13, 5, 11, 5); }, 0); disco(x + s, TERRA - 15, 1, 6); }
  }
  function berger(x) { // la poltrona con le orecchie, di profilo verso il fuoco
    const B = lato(x, -1), f = scuro ? 3 : 1, c = 5; conBordo(() => {
      B(-14, -3, 3, 3, f); B(4, -3, 3, 3, f); for (let j = -34; j < -5; j++) { const d = Math.round((-6 - j) * .12); B(-15 - d + (j < -33 ? 2 : j < -32 ? 1 : 0), j, j < -33 ? 5 : j < -32 ? 7 : 9, 1, c); } B(-14, -10, 21, 7, c);
    }, 0);
    for (let j = 0; j < 4; j++) B(-16 + (j >> 1), -30 + j * 5, 2, 1, 6); conBordo(() => { [3, 5, 6, 6, 6, 6, 5, 5, 4, 4, 3, 3].forEach((w, j) => B(-12 + (j >> 2) - (j ? 1 : 0), -30 + j, w, 1, c)); }, 0); conBordo(() => { B(-8, -11, 16, 3, scuro ? 3 : 2); }, 0); B(-13, -4, 19, 1, 6);
  }
  function bracciolo(x) { const B = lato(x, -1); conBordo(() => { B(-12, -14, 12, 10, 5); B(-13, -16, 14, 3, 5); disco(x, TERRA - 14, 2, 5); }, 0); p(x, TERRA - 14, 6); B(-11, -11, 9, 1, scuro ? 2 : 1); B(-11, -5, 11, 1, 6); }
  function pino(x, y, h, c) { // un abete carico di neve
    box(x, y - 2, 1, 3, scuro ? 2 : 0); const piani = Math.max(3, Math.round(h / 4.5)); for (let k = 0; k < piani; k++) { const w = 2 + k * (h > 14 ? 1.3 : 1), t = y - h + k * (h - 2) / piani, n = Math.ceil((h - 2) / piani) + 1; for (let j = 0; j < n; j++) { const q = Math.round(w * (j + 1) / n); box(x - q, t + j, q * 2 + 1, 1, c); if (j === n - 1) { box(x - q, t + j, 2, 1, 4); box(x + q - 1, t + j, 2, 1, 4); } if (j === 0) box(x - q, t + j, q + 1, 1, 4); } }
  }
  const dondolio = () => Math.round(Math.sin(tic * .13) * 1.4);
  function dondolo(x) { // guarda a sinistra, verso il fuoco: schienale a stecche e pattini curvi
    const d = dondolio(), B = lato(x, -1), X = (i) => x - i, c = scuro ? 3 : 1;
    conBordo(() => {
      for (let i = -16; i <= 13; i++) B(i, -2 - Math.round(((i + 1.5) / 15) ** 2 * 4 + d * (i + 1) / 14), 1, 2, c); // i pattini
      linea(X(-7), TERRA - 7, X(-8), TERRA - 3, 2, c); linea(X(6), TERRA - 7, X(7), TERRA - 3, 2, c); B(-9 + d, -8, 17, 2, c);
      for (const [a, b] of [[-6, -9], [-11, -16]]) linea(X(a) - d, TERRA - 8, X(b) - d, TERRA - 33, 2, c); for (const [j, i] of [[-34, -9], [-29, -8], [-24, -8]]) linea(X(i) - d, TERRA + j, X(i - 6) - d, TERRA + j, j === -34 ? 3 : 2, c);
      linea(X(-11) - d, TERRA - 17, X(6) - d, TERRA - 16, 2, c); linea(X(5) - d, TERRA - 16, X(6) - d, TERRA - 8, 2, c); // il bracciolo
    }, 0);
    conBordo(() => { linea(X(-7) - d, TERRA - 12, X(-9) - d, TERRA - 23, 4, 5); }, 0); // il cuscino
  }
  const tappeto = (x, r) => { box(x - r, TERRA, r * 2, 3, 5); for (let i = -r + 2; i < r - 2; i += 4) box(x + i, TERRA + 1, 2, 1, 6); for (const s of [-r - 1, r]) for (const j of [0, 2]) p(x + s, TERRA + j, scuro ? 4 : 1); };
  function sedile(x, v) { // del treno: velluto rosso, poggiatesta bianco
    const B = lato(x, v), f = scuro ? 3 : 1;
    conBordo(() => { B(-12, -3, 3, 3, f); B(4, -3, 3, 3, f); B(-14, -29, 8, 25, 5); B(-13, -31, 6, 2, 5); B(-13, -9, 22, 6, 5); }, 0);
    B(-14, -29, 8, 7, 4); B(-14, -23, 8, 1, 6); for (const j of [-18, -13]) p(x - v * 10, TERRA + j, 6); B(-6, -9, 15, 1, 6);
  }
  const braccioli = (m) => { for (const [x, v] of [[m - 26, 1], [m + 26, -1]]) { const B = lato(x, v); conBordo(() => { B(-9, -14, 11, 2, scuro ? 3 : 2); B(-2, -12, 2, 4, scuro ? 3 : 2); }, 0); } };
  const tavolinoTreno = (m) => { const [piano, ombra] = scuro ? [3, 2] : [2, 1]; conBordo(() => { box(m - 16, TERRA - 18, 33, 6, piano); box(m - 16, TERRA - 12, 33, 2, ombra); box(m - 1, TERRA - 10, 3, 10, ombra); }, 0); };
  function sdraio(x) { // tela a righe: schienale dietro la schiena, seduta sotto le gambe
    const f = scuro ? 3 : 1; conBordo(() => { linea(x - 8, TERRA - 7, x - 13, TERRA - 1, 2, f); linea(x + 7, TERRA - 5, x + 11, TERRA - 1, 2, f); linea(x - 9, TERRA - 5, x + 18, TERRA - 5, 2, f); linea(x - 7, TERRA - 5, x - 16, TERRA - 31, 2, f); }, 0);
    conBordo(() => { for (let q = 0; q <= 25; q++) box(x - 14 + q * .32, TERRA - 31 + q, 5, 1, q >> 2 & 1 ? 5 : 4); for (let i = -6; i < 20; i++) box(x + i, TERRA - 6, 1, 3, i + 8 >> 2 & 1 ? 5 : 4); }, 0); conBordo(() => { box(x - 13, TERRA - 30, 6, 5, 6); }, 0); // il cuscino
  }
  // ---- orologi e alberi
  function orologio(x, y, r, modo, stato) { // da fermo segna l'ora vera; con il timer lo spicchio colorato è il tempo già passato e la lancetta dice a che punto è
    const f = scuro ? 3 : 1, giro = Math.PI * 2;
    if (modo === 'treno') { box(x - 5, 18, 11, 1, f); }
    if (modo === 'ramo') for (const s of [-3, 3]) box(x + s, y - r - 2, 1, 3, scuro ? 4 : 0);
    if (modo === 'muro') { box(x - 1, y - r - 2, 3, 2, f); }
    disco(x, y, r, 0); disco(x, y, r - 1, scuro ? 3 : 1); disco(x, y, r - 2, 4); const q = r - 2, h = new Date();
    if (stato !== 'pronto') { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.hypot(i, j) < q + .4 && (Math.atan2(i, -j) + giro) % giro <= dati.fase * giro) p(x + i, y + j, stato === 'pausa' ? 5 : 7); }
    for (let k = 0; k < 4; k++) p(x + Math.round(Math.sin(k * giro / 4)) * q, y - Math.round(Math.cos(k * giro / 4)) * q, 0);
    const lancetta = (a, l) => { for (let k = 0; k <= l; k += .5) p(Math.round(x + Math.sin(a) * k), Math.round(y - Math.cos(a) * k), 0); };
    if (stato === 'pronto') { lancetta((h.getHours() % 12 + h.getMinutes() / 60) / 12 * giro, q - 3); lancetta(h.getMinutes() / 60 * giro, q - 1); } else lancetta(dati.fase * giro, q - 1);
    box(x - 1, y - 1, 3, 3, 0); p(x, y, 5);
  }
  function chioma(cx, cy, rx, ry, seme = 0) { // un ciuffo di foglie: luce in alto a sinistra, ombra sotto, bordo frastagliato
    const [ombra, foglia, luce] = [1, 2, 3]; for (let j = -ry - 1; j <= ry + 1; j++) for (let i = -rx - 1; i <= rx + 1; i++) {
      const n = caso(Math.floor((i + 50) / 2) * 13 + Math.floor((j + 50) / 2) * 7 + seme) - .5; if (cy + j < 18 || Math.hypot(i / rx, j / ry) + n * .35 > 1) continue;
      const l = i / rx * .5 + j / ry + n * .9; p(cx + i, cy + j, l < -.45 ? luce : l > .55 ? ombra : foglia); }
  }
  function alberello(x, h, r_, seme) { // un albero vero: tronco, forca e chioma tonda che respira col vento
    const y = TERRA - h, t = scuro ? 2 : 0, w = Math.round(Math.sin(tic * .05 + seme)); box(x - 1, y + 4, 3, h - 4, t); box(x - 2, TERRA - 2, 5, 2, t); linea(x, TERRA - 11, x - 5, y + 5, 1, t); linea(x, TERRA - 13, x + 5, y + 4, 1, t); if (scuro) box(x - 1, y + 8, 1, h - 10, 3);
    chioma(x - 5 + w, y + 4, Math.round(r_ * .6), 5, seme); chioma(x + 5 + w, y + 3, Math.round(r_ * .6), 5, seme + 4); chioma(x + w, y - 1, Math.round(r_ * .8), 7, seme + 8);
  }
  function fusto(cx, w, da, seme, dritto = 0) { // tronco con la corteccia, che si allarga in cima e alle radici
    for (let y = da; y < TERRA; y++) { const giu = Math.max(0, y - TERRA + 13), su = Math.max(0, da + 12 - y), lar = w + giu * giu * .07 + su * .5, c = cx + Math.sin(y * .1 + seme) * 1.4 + dritto * (TERRA - y) / 48;
      for (let i = Math.round(c - lar); i <= c + lar; i++) { const u = (i - c) / lar, riga = Math.sin(i * 1.9 + Math.sin(y * .22 + i) * 1.3) > .72 && caso(Math.floor(y / 5) + i * 3 + seme) > .3; p(i, y, u < -.72 ? (scuro ? 3 : 2) : riga ? (scuro ? 1 : 0) : u > .6 ? (scuro ? 1 : 0) : scuro ? 2 : 1); } }
  }
  function vetro(x0, y0, w, h, sx, sy, r, dove_ = () => true) { // il cielo visto da una finestra: `dove_` ritaglia i vetri che non sono rettangoli
    const metti = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= x0 && x < x0 + w && y >= y0 && y < y0 + h && dove_(x, y)) p(x, y, c); }; aria(x0, y0, w, h, metti);
    if (momento === 'notte') for (let i = 0; i < w * h / 60; i++) metti(x0 + caso(i + x0) * w, y0 + caso(i + 9) * h * .7, (tic >> 3) + i & 3 ? 4 : 6); sole(sx, sy, r, metti);
    if (momento === 'giorno') for (const [a, b] of [[.15, .3], [.7, .5]]) { const n = x0 + (a * w + tic * .04) % (w + 8) - 8; for (let i = 0; i < 8; i++) { metti(n + i, y0 + h * b, 4); if (i > 1 && i < 6) metti(n + i, y0 + h * b - 1, 4); } }
  }
  function cortile(x0, x1, or, dove_ = () => true, torre = .27, grande = false) { // dalle finestre delle biblioteche: colli, campanile, cipressi e un portico
    const n = momento === 'notte', [lontano, muro, scuri, pianta] = n ? [1, 2, 0, 1] : [3, 2, 1, 1], w = x1 - x0;
    const b = (x, y, l, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) { const a = Math.round(x) + i, q = Math.round(y) + j; if (a >= x0 && a < x1 && q < or && dove_(a, q)) p(a, q, c); } };
    for (let i = 0; i < w; i++) { const h = Math.round(7 + 2.5 * Math.sin(i * .19 + 1)); b(x0 + i, or - h, 1, h, lontano); }
    const acceso = n || momento === 'tramonto' ? 6 : scuri, ombra = 1;
    if (grande) { const t = x0 + Math.round(w * torre), y = or - 23; // il campanile da vicino: guglia, campana, orologio
      b(t + 3, y - 1, 1, 2, 5); [1, 3, 5, 7].forEach((l, k) => b(t + 3 - k, y + 1 + k, l, 1, 5)); b(t - 1, y + 5, 9, 1, 3); b(t, y + 6, 7, 18, muro); b(t + 6, y + 6, 1, 18, ombra);
      b(t + 2, y + 6, 3, 1, muro); b(t + 1, y + 7, 5, 4, scuri); b(t + 1, y + 7, 1, 1, muro); b(t + 5, y + 7, 1, 1, muro); const d = Math.round(Math.sin(tic * .15) * .8); b(t + 3 + d, y + 8, 1, 1, 6); b(t + 2 + d, y + 9, 3, 1, 6);
      b(t - 1, y + 11, 9, 1, 3); b(t + 2, y + 13, 3, 3, 4); b(t + 3, y + 13, 1, 2, 0); b(t + 4, y + 14, 1, 1, 0); b(t, y + 17, 7, 1, 3); b(t + 3, y + 19, 1, 3, acceso);
    } else { const t = x0 + Math.round(w * torre); b(t, or - 17, 5, 17, muro); b(t - 1, or - 18, 7, 1, scuri || 3); b(t + 1, or - 20, 3, 2, 5); b(t + 2, or - 22, 1, 2, 5); b(t + 1, or - 16, 3, 3, n || momento === 'tramonto' ? 6 : scuri); } // più piccolo
    const v = x0 + Math.round(w * .5); b(v, or - 9, w, 9, muro); b(v - 1, or - 10, w, 1, 5); for (let i = 2; i < w; i += 5) { b(v + i, or - 5, 3, 5, scuri); b(v + i + 1, or - 6, 1, 1, scuri); b(v + i + 1, or - 8, 1, 1, n || momento === 'tramonto' ? 6 : scuri); } // il portico
    for (const [q, h] of [[.1, 10], [.46, 12], [.9, 11]]) for (let j = 0; j < h; j++) { const l = j < 2 ? 1 : j > h - 3 ? 1 : 3; b(x0 + w * q - (l >> 1) + (j < 3 ? Math.round(Math.sin(tic * .05 + q * 9) * .7) : 0), or - h + j, l, 1, pianta); } // i cipressi
  }
  function viaLattea(fin = ALTA, forte = 0) { // la stessa in tutti i luoghi: una fascia di stelle in diagonale, solo dove il cielo è vuoto
    for (let i = 0; i < 260; i++) { const x = Math.floor(caso(i + 300) * L), u = caso(i + 700) + caso(i + 900) - 1, y = Math.round(60 - x * .36 + u * 13); if (y >= 19 && y < fin && buf[y * L + x] === 0) p(x, y, i % 41 === 0 ? ((tic >> 3) + i & 3 ? 4 : 6) : i % 7 === 0 || (Math.abs(u) < .2 && i % 3 === 0) ? 2 + forte : 1 + (forte && Math.abs(u) < .45)); }
  }
  // ---- acqua e paperelle
  function specchio(da, k, tinta) { // l'acqua riflette quello che c'è sopra la riga `da`
    for (let y = da; y < ALTA; y++) for (let x = 0; x < L; x++) p(x, y, tinta(buf[Math.max(18, da - 1 - Math.round((y - da) * k)) * L + Math.min(L - 1, Math.max(0, x + Math.round(Math.sin(y * 1.3 + tic * .12) * 1.6)))], x, y));
  }
  function famiglia(a, y, sx) { // la papera con i piccoli, in acqua
    const f = () => [0, 1, 2].forEach((k) => { const r = k ? ['oo...', 'gyo.o', '.ooo.'] : ['.oo....', 'gyoo...', '.oo..oo', '.oooooo', '..oooo.']; figura(sx ? r : volta(r), a + (sx ? 1 : -1) * k * 9, y + (k ? 1 : 0) + (tic + k * 5 >> 3 & 1), { o: k ? 6 : 4, g: 5, y: 0 }); });
    conBordo(f, 0);
  }
  const MAMMA = ['.......ooo..', '.......oyogg', '.......ooo..', 'o......oo...', 'oo..ooooo...', '.oooowwooo..', '.ooowwwooo..', '..ooooooo...'], PICCOLO = ['..ooo.', '..oyog', '..ooo.', 'ooooo.', '.oooo.'];
  function papere(v) { // in fila sul terreno; dove finisce il pontile si tuffano e nuotano, in orbita galleggiano
    const fine = bordo(); for (let k = 3; k >= 0; k--) {
      const x = v.x - (k ? 4 + k * 9 : 0), r = k ? PICCOLO : MAMMA, centro = x + (k ? 3 : 6), oltre = centro - fine, casco = luogo().casco, passo = Math.floor(v.x / 3) + k & 1;
      const y = (scheda === 'grafici' ? luogo_cima(Math.min(centro, fine)) : TERRA) + (oltre <= 0 ? -passo : casco ? -oltre * .2 + Math.sin(tic * .1 + k) * 2 : oltre < 8 ? -Math.sin(oltre / 8 * Math.PI) * 6 : (tic + k * 4 >> 3 & 1)), piedi = oltre <= 0 ? 2 : 0;
      conBordo(() => { figura(r, x, y - r.length - piedi, { o: k ? 6 : 4, w: scuro ? 3 : 3, g: 5, y: 0 }); if (piedi) for (const i of k ? [1, 3] : [3, 6]) box(x + i + ((i & 1) === passo ? 1 : 0), y - 2, k ? 1 : 2, 2, 5); }, 0);
      if (casco) anello(centro, y - r.length / 2 - piedi, k ? 5 : 8, 4); else if (oltre >= 8) box(x - 1, y, r[0].length + 1, 1, 4);
    }
  }
  const ASTRO = ['...mmmmmmm...', '..mmmmmmmmm..', '.mmvvvvvvmmm.', '.mvvvvvvvvmm.', '.mvlvvvvvvmm.', '.mvlvvvvvvmm.', '.mvvvvvvvvmm.', '.mmvvvvvvmmm.', '..mmmmmmmmm..', '...rrrrrrr...', '..mmmmmmmmzz.', '..mmgrmmmmzz.', '..mmmmmmmmzz.', '..mmmmmmmmzz.', '...mmmmmmm...', '...mmm.mmm...', '...mmm.mmm...', '..zzzz.zzzz..'];
  function astro(x, y, [i, j], getto) { // un amico in tuta, guarda a sinistra; [i, j] è dove tiene la mano
    const c = { m: 4, v: scuro ? 1 : 1, l: 4, r: 5, g: 6, z: scuro ? 3 : 2 };
    if (getto) for (const a of [-3, 2]) { const n = 4 + (tic + a & 3); box(x + a, y, 3, n, 5); box(x + a + 1, y, 1, n - 1, 6); }
    conBordo(() => { figura(ASTRO, x - 6, y - 18, c); box(x + 2, y - 22, 1, 4, c.z); linea(x - 4, y - 8, x + i, y + j, 2, 4); box(x + i - 1, y + j - 1, 3, 3, 5); }, scuro ? 0 : 0); box(x + 1, y - 23, 3, 2, tic & 4 ? 6 : 5);
  }
  function pianeta(x, y) { // rotola: le strisce girano con lui
    const a = x / 7, s = Math.sin(a), c = Math.cos(a); conBordo(() => { for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (Math.hypot(i, j) < 7.4) { const v = Math.round(j * c - i * s), u = Math.round(i * c + j * s); p(x + i, y - 7 + j, v === 0 || v === -1 || v === 4 ? 6 : Math.hypot(u + 3, v + 5) < 1.6 || Math.hypot(u - 3, v - 2) < 1.4 ? (scuro ? 3 : 1) : 5); } }, 0);
  }

  // ---- i luoghi: cinque per scheda. `fondo` disegna; `buio` vuol dire cielo nero anche di giorno, `casco` che non c'è aria, `fuori` che passano anche satelliti e comete, `trama` quello che continua sotto la pagina.
  const bordo = () => (luogo().bordo ? luogo().bordo() : Infinity), limite = () => Math.min(L - 14, bordo() - 7); // dove finisce il pontile o lo scafo; fin dove cammina
  const osta = () => Math.round(L * .34); // in Oggi c'è sempre qualcosa da saltare, qui
  // ---- la strada davanti al caffè. Tutto ritagliato nel vetro x0…x1, y0…or.
  function strada(x0, x1, y0, or) {
    const n = momento === 'notte', sera = n || momento === 'tramonto', al = momento === 'alba', w = x1 - x0, luce = sera ? 6 : 7, t = tic;
    const b = (x, y, l, h, c) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (x + i >= x0 && x + i < x1 && y + j >= y0 && y + j < or) p(x + i, y + j, c); };
    const fig = (r, x, y, k) => r.forEach((s, j) => [...s].forEach((q, i) => { if (q !== '.') b(x + i, y + j, 1, 1, k[q]); }));
    const strd = or - 5, g = x0 + Math.round(w * .44); // dove comincia il marciapiede; il vicolo in mezzo
    // in fondo al vicolo: il campanile e i tetti lontani
    const lon = n ? 1 : 3; b(g - 4, strd - 15, 16, 15, lon); b(g + 1, strd - 23, 6, 23, n ? 2 : 4); b(g + 5, strd - 23, 2, 23, lon); b(g, strd - 24, 8, 1, n ? 3 : 2); [5, 3, 1].forEach((l, k) => b(g + 4 - (l >> 1) - (l > 4 ? 0 : 0), strd - 25 - k, l, 1, 5)); b(g + 2, strd - 21, 3, 4, n ? 0 : 1); b(g + 3, strd - 20, 1, 2, 6); b(g + 2, strd - 14, 3, 3, 4); b(g + 3, strd - 13, 1, 1, 0);
    // il palazzo di sinistra: cornicione, persiane, balcone con i gerani
    const pa = n ? 2 : al ? 3 : 4, om = n ? 1 : al ? 2 : 3, per = n ? 0 : 7, fa = g - 5; b(x0, strd - 26, fa - x0, 26, pa); b(x0, strd - 27, fa - x0 + 2, 1, n ? 3 : 2); b(x0, strd - 28, fa - x0 + 1, 1, 5); b(fa - 1, strd - 26, 1, 26, om);
    for (let k = 0, x = fa - 8; x > x0 - 6; x -= 10, k++) for (const [r, y] of [[0, strd - 23], [1, strd - 13]]) { const acc = sera && caso(k * 3 + r + 2) > .35; b(x, y, 4, 7, acc ? 6 : n ? 0 : 7); if (!acc) b(x, y, 2, 2, 8); b(x + 1.5, y, 1, 7, om); b(x - 2, y, 2, 7, per); b(x + 4, y, 2, 7, per); for (let j = 1; j < 7; j += 2) { b(x - 2, y + j, 2, 1, n ? 7 : 8); b(x + 4, y + j, 2, 1, n ? 7 : 8); } if (al && caso(k * 5 + r * 3) > .45) for (let j = 0; j < 7; j++) b(x, y + j, 4, 1, j & 1 ? 8 : 7); else if (al && caso(k + r) > .5) b(x, y, 4, 7, 6); b(x - 2, y + 7, 8, 1, om); if (r) { b(x - 3, y + 7, 10, 1, n ? 3 : 2); for (let i = 0; i < 9; i += 2) { b(x - 3 + i, y + 5 + (i & 2) / 2, 1, 1, i % 4 ? 5 : 6); } } }
    // la bottega di destra: mattoni, tenda a righe, vetrina con i fiori
    const q0 = g + 13, mu = n ? 1 : 2, fu = n ? 2 : 1; b(q0, strd - 23, x1 - q0, 23, mu); for (let y = strd - 22; y < strd - 11; y += 2) for (let x = q0 + (y & 2); x < x1; x += 5) b(x, y, 2, 1, fu); b(q0 - 1, strd - 24, x1 - q0 + 1, 1, n ? 3 : 4); b(q0 - 1, strd - 25, x1 - q0 + 1, 1, 5);
    for (let k = 0, x = q0 + 3; x < x1; x += 9, k++) { b(x - 1, strd - 22, 6, 8, n ? 3 : 4); b(x, strd - 21, 4, 6, sera && k !== 1 ? 6 : n ? 0 : 7); if (!sera) b(x, strd - 21, 2, 2, 8); b(x + 2, strd - 21, 1, 6, n ? 3 : 4); }
    b(q0 + 1, strd - 9, x1 - q0, 9, sera ? 6 : 8); b(q0 + 1, strd - 3, x1 - q0, 3, n ? 0 : 1); b(q0 + 12, strd - 9, 1, 9, fu); b(q0 + 13, strd - 9, 5, 9, n ? 2 : 1); b(q0 + 14, strd - 8, 3, 4, luce); b(q0 + 17, strd - 4, 1, 1, 6);
    for (let i = 0; i < x1 - q0 + 1; i++) { const c = (i >> 1) & 1 ? 4 : 5; b(q0 - 1 + i, strd - 12, 1, 3, c); if ((i >> 1) & 1 || i % 4 < 1) b(q0 - 1 + i, strd - 9, 1, 1, c); }
    for (let k = 0; k < 4; k++) { b(q0 + 2 + k * 2.6, strd - 4, 2, 1, n ? 3 : 2); b(q0 + 2 + k * 2.6, strd - 6 + (k & 1), 2, 2, [5, 6, 4, 5][k]); }
    // marciapiede, cordolo e sampietrini
    b(x0, strd, w, 1, n ? 3 : 4); b(x0, strd + 1, w, 5, n ? 1 : 3); for (let y = strd + 2, r = 0; y < or; y += 2, r++) for (let x = x0 + r % 2 * 2; x < x1; x += 4) b(x, y, 2, 1, n ? 2 : 2);
    if (al) { // il sole basso arriva dal vicolo: orla d'oro gli spigoli, allunga una striscia sulla strada; la bottega sta alzando la serranda
      b(fa - 1, strd - 26, 1, 26, 6); b(g + 6, strd - 23, 1, 20, 6); b(q0, strd - 23, 1, 14, 6); for (let y = 0; y < 5; y++) b(g - 3 - y * 2, strd + 1 + y, 15 + y * 3, 1, y & 1 ? 6 : 4);
      b(q0 + 1, strd - 9, x1 - q0, 6, 6); const su = 4 + (t >> 7) % 2; for (let y = 0; y < su; y++) b(q0 + 1, strd - 9 + y, x1 - q0, 1, y & 1 ? 2 : 3);
    }
    // il lampione, con l'alone la sera
    const lx = g + 10; b(lx, strd - 17, 1, 18, n ? 3 : 0); b(lx - 1, strd, 3, 1, n ? 3 : 0); b(lx - 1, strd - 21, 3, 3, sera ? 6 : 4); b(lx - 1, strd - 22, 3, 1, n ? 3 : 0); b(lx, strd - 23, 1, 1, n ? 3 : 0); b(lx - 2, strd - 18, 5, 1, n ? 3 : 0); if (sera) for (let a = 0; a < 16; a++) if ((a + (t >> 4)) % 2) b(lx + Math.cos(a * Math.PI / 8) * 5, strd - 19.5 + Math.sin(a * Math.PI / 8) * 5, 1, 1, 6);
    // chi passa: una bici, una signora con il cane, il tram. Uno alla volta.
    const giro = t % 900, bici = giro < 260, tram = giro >= 600; const a = bici ? giro : tram ? giro - 600 : giro - 260;
    if (bici) { const x = x0 - 12 + a * .36, k = t >> 1 & 1; fig(['....hh.....', '....ss.....', '...rrr.....', '...rrrrm...', '...rr..m...', '..jjj.mm...', '.ooj.ooom..', 'o..oj..o..o', 'o.oo...o..o', '.oo.....oo.'], x, or - 11, { h: 0, s: n ? 3 : 4, r: 5, m: n ? 4 : 0, j: 7, o: n ? 4 : 0 }); b(x + (k ? 1 : 2), or - 3, 1, 1, 6); b(x + (k ? 9 : 8), or - 3, 1, 1, 6); }
    else if (tram) { const x = x1 + 4 - a * .55; b(x, or - 16, 40, 13, 5); b(x, or - 16, 40, 1, 4); b(x, or - 9, 40, 1, 4); for (let i = 2; i < 38; i += 6) { b(x + i, or - 14, 4, 4, sera ? 6 : 8); if (caso(i) > .5) { b(x + i + 1, or - 12, 2, 2, 0); } } b(x + 17, or - 14, 5, 11, 4); b(x + 18, or - 13, 3, 9, sera ? 6 : 7); b(x - 1, or - 14, 1, 9, 4); b(x - 1, or - 6, 1, 1, 6); for (const i of [5, 9, 28, 32]) b(x + i, or - 3, 3, 2, 0); b(x + 19, or - 19, 1, 3, n ? 3 : 0); b(x, or - 19, 40, 1, n ? 3 : 0); }
    else { const x = x1 + 3 - a * .24, k = t >> 2 & 1; fig(['.vvvvvvv.', 'vvvvvvvvv', 'v.v.o.v.v', '....o.hh.', '....o.sh.', '....crcc.', '.....ccc.', '.....ccc.'], x, or - 13, { v: 6, o: n ? 4 : 0, h: 0, s: n ? 3 : 4, r: 5, c: n ? 8 : 7 }); b(x + (k ? 5 : 6), or - 5, 1, 3, 0); b(x + (k ? 7 : 6), or - 5, 1, 3, 0); fig(k ? ['o...o', 'oooo.', 'o..o.'] : ['o...o', 'oooo.', '.oo..'], x - 7, or - 5, { o: n ? 4 : 1 }); for (let i = 0; i < 4; i++) b(x - 3 + i * 2, or - 5 - i * .7, 1, 1, 5); }
  }
  const bancoCaffe = (m) => { // il dentro: bancone, macchina, mensole e lavagna
    const [banco, bordo] = scuro ? [2, 3] : [1, 0];
    box(-2, 43, 28, TERRA - 43, banco); box(-2, 41, 30, 2, bordo); box(-2, TERRA - 2, 28, 2, scuro ? 1 : 0); box(1, 46, 22, 14, bordo); box(2, 47, 20, 12, scuro ? 0 : 4); box(2, 52, 20, 1, bordo);
    for (const x of [3, 10, 17]) figura(['.66..', '6226.', '6..66'], x, 49, { 6: 6, 2: 2 }); for (const [x, c] of [[3, 5], [9, scuro ? 3 : 1], [15, 5]]) { box(x, 55, 5, 4, c); box(x, 55, 5, 1, scuro ? 4 : 3); p(x + 2, 54, 5); }
    [6, 8, 8].forEach((w, j) => box(10 - w, 26 + j, w * 2 + 1, 1, j ? bordo : 6)); box(2, 28, 17, 13, bordo); box(3, 29, 15, 5, 5); box(5, 30, 4, 3, 4); p(7, 31, 0); p(12, 31, 6); p(15, 31, 6); box(3, 35, 15, 6, scuro ? 1 : 3); box(6, 34, 2, 3, bordo); box(13, 34, 2, 3, bordo); for (const i of [5, 12]) box(i, 38, 4, 3, 4); if (tic & 8) p(7, 37, bordo); for (const i of [4, 8, 12]) box(i, 23, 3, 3, scuro ? 4 : 2); fumo(18, 37, scuro ? 3 : 2);
    for (const y of [46, 57]) { box(L - 18, y, 20, 1, bordo); for (const x of [L - 17, L - 3]) box(x, y + 1, 1, 2, bordo); } for (let k = 0; k < 3; k++) { const c = [5, 6, 4][k]; if (!k) { box(L - 17, 41, 4, 5, c); p(L - 13, 42, c); p(L - 13, 44, c); } box(L - 16 + k * 6, 50, 5, 7, scuro ? 3 : 1); box(L - 15 + k * 6, 52, 3, 4, [scuro ? 1 : 0, 6, 5][k]); box(L - 15 + k * 6, 49, 3, 1, 5); }
  };
  const CAFFE = { nome: 'Caffè', vista: 'finestra', cielo: { alba: [8, 3, 3, 3, 6], giorno: [8], tramonto: [7, 5, 6], notte: [0, 7] }, orologio: () => [L - 13, 27, 8, 'muro'], fondo(m) {
    const [bordo, chiaro] = scuro ? [3, 1] : [0, 3]; box(0, 56, L, 1, chiaro); for (let x = 4; x < L; x += 8) box(x, 57, 1, TERRA - 57, chiaro);
    const x0 = 29, x1 = L - 25, y0 = 22, or = 54; box(x0 - 2, y0 - 2, x1 - x0 + 4, or - y0 + 4, scuro ? 2 : 1); const al = momento === 'alba'; vetro(x0, y0, x1 - x0, or - y0, x0 + Math.round((x1 - x0) * (al ? .53 : .62)), y0 + (al ? 9 : 6), al ? 5 : 3); strada(x0, x1, y0, or);
    const met = x0 + Math.round((x1 - x0) * .72); box(met, y0, 1, or - y0, scuro ? 2 : 1); for (let i = 0; i < 6; i++) if (momento !== 'notte') { p(met + 4 + i, y0 + 9 - i, 4); p(met + 6 + i, y0 + 10 - i, 4); } // il montante e un riflesso
    for (let x = x0 - 3; x < x1 + 3; x++) { const c = (x - x0 + 60) % 8 < 4 ? 5 : 4; box(x, 18, 1, 5, c); if ((x - x0 + 60) % 4 > 0 && (x - x0 + 60) % 4 < 3) p(x, 23, c); } box(x0 - 3, 18, x1 - x0 + 6, 1, scuro ? 3 : 1); // la tenda della vetrina, con le onde
    box(x0 - 3, or, x1 - x0 + 6, 2, bordo); box(x0 - 3, or + 2, x1 - x0 + 6, 1, scuro ? 1 : 0); // il davanzale
    for (const [x, c] of [[x1 - 6, 5], [x1 - 12, 6]]) { box(x, or - 3, 4, 3, scuro ? 3 : 1); box(x + 1, or - 6, 1, 3, 2); box(x + 2, or - 5, 1, 2, 2); box(x, or - 7, 2, 2, c); p(x + 3, or - 6, c); } // i vasetti
    bancoCaffe(m); uccellino(L - 8, 46);
  }, pausa: { x: (m) => m - 8, retro(m) { // la panca imbottita sotto la vetrina: lo schienale resta basso, così dietro si vede la strada
    const [c, luce, f] = scuro ? [5, 4, 3] : [5, 4, 1], a = m - 27, w = 54;
    conBordo(() => { for (const x of [a + 2, m - 1, a + w - 4]) box(x, TERRA - 3, 2, 3, f); box(a, TERRA - 16, w, 9, c); box(a + 1, TERRA - 17, w - 2, 1, c); box(a - 1, TERRA - 8, w + 2, 5, luce); }, 0);
    for (let x = a + 6, k = 0; x < a + w - 2; x += 7, k++) { box(x, TERRA - 16, 1, 8, 1); p(x - 3, TERRA - 13, 6); } box(a - 1, TERRA - 5, w + 2, 1, 3); // il trapuntato con i bottoni, il bordo del sedile
    conBordo(() => { box(m + 11, TERRA - 19, 12, 11, 7); }, 0); figura(['..oo....', '.oyoo..o', 'gooooooo', '..rroooo', '..rrooo.', '...l.l..'], m + 13, TERRA - 17, { o: 8, y: 0, g: 6, r: 5, l: 6 }); // il cuscino con l'uccellino
    const x = m + 36, y = TERRA - 14; conBordo(() => { [7, 8, 7].forEach((l, j) => box(x - l, y + j, l * 2 + 1, 1, scuro ? 3 : 2)); box(x - 1, y + 3, 2, 9, scuro ? 2 : 1); box(x - 4, TERRA - 2, 8, 2, scuro ? 2 : 1); }, 0); // il tavolino tondo
    box(x - 7, y - 1, 9, 1, 4); conBordo(() => figura(['......r', '....444', '..44555', '4455444', '4444555'], x - 6, y - 6, { r: 5, 4: 4, 5: 5 }), 0); box(x + 4, y - 4, 3, 4, 7); p(x + 5, y - 6, 5); p(x + 4, y - 5, 2); p(x + 6, y - 7, 6); p(x + 5, y - 5, 2); // la fetta di torta e un fiore nel vasetto
  } } };

  // ---- la stazione. La passerella sta più in alto (cima 55), così sotto si vedono lo spazio e la Terra che gira.
  const PONTE = 53;
  function terraSotto() {
    const cx = L * .62, r = 250, cy = 61 + r; for (let x = 0; x < L; x++) { const top = Math.round(cy - Math.sqrt(r * r - (x - cx) ** 2)); if (top - 3 >= ALTA) continue; p(x, top - 3, (x + (tic >> 3)) % 3 ? 1 : 0); p(x, top - 2, 1); p(x, top - 1, 2); p(x, top, 4);
      for (let y = top + 1; y < ALTA; y++) { const u = x - cx + tic * .14, v = (y - top) * 1.6, terre = Math.sin(u * .07 + Math.sin(v * .5) * .5) + Math.sin(u * .17 + 1 + v * .12) * .7, nubi = Math.sin(u * .1 + tic * .004 + Math.sin(v * .9) * 1.1) + Math.sin(v * 1.3 + u * .03); p(x, y, nubi > 1.45 ? 4 : terre > .75 ? 3 : terre > .62 ? 2 : (x + y) % 2 && y - top > 5 ? 1 : 2); if (terre > .95 && nubi < 1 && caso(Math.floor(u) * 7 + y) > .9) p(x, y, 6); } }
  }
  const ORBITA = { nome: 'Orbita', spazio: true, fuori: true, bordo: () => Math.round(L * .46), casco: true, trama: 'stelle', cima: () => PONTE, fondo(cima) {
    viaLattea(); cadente(); terraSotto(); const w = Math.round(L * .46), y = PONTE;
    // il braccio con i pannelli solari, oltre la fine della passerella
    const px = w + 6; box(w, y + 4, 42, 1, 3); for (let x = w + 1; x < w + 40; x += 3) p(x, y + 3 + ((x - w) / 3 & 1) * 2, 2);
    for (let k = 0; k < 2; k++) for (const s of [-1, 1]) { const x = px + 2 + k * 17, y1 = s < 0 ? y - 4 : y + 6; box(x, y1, 15, 7, 3); box(x + 1, y1 + 1, 13, 5, 1); for (let i = 3; i < 13; i += 3) box(x + i + 1, y1 + 1, 1, 5, 3); box(x + 1, y1 + 3, 13, 1, 2); const l = (tic >> 1) % 60 - k * 6; if (l >= 0 && l < 13) for (let j = 0; j < 5; j++) if (l - j >= 0) p(x + 1 + l - j, y1 + 1 + j, 4); }
    // il modulo abitato, con il portello acceso, l'oblò e la parabola
    conBordo(() => { box(-2, y - 24, 14, 24, 3); box(12, y - 22, 2, 22, 3); box(14, y - 19, 1, 16, 2); box(-2, y - 24, 14, 2, 4); box(-2, y - 14, 14, 1, 2); box(-2, y - 3, 15, 3, 2); }, 0);
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j); if (d < 5.4) p(5 + i, y - 8 + j, d > 4.3 ? 1 : d > 3.4 ? 4 : 6); } box(5, y - 11, 1, 7, 5); box(2, y - 8, 7, 1, 5); // il portello, con la ruota
    box(1, y - 21, 4, 4, 0); box(2, y - 20, 2, 2, 6); box(7, y - 20, 4, 2, 5); box(7, y - 18, 4, 1, 4); // l'oblò e la bandierina
    box(4, y - 28, 1, 4, 3); for (let i = -4; i <= 4; i++) p(4 + i, y - 29 - Math.round(i * i / 6), 4); p(4, y - 31, 5); box(11, y - 28, 1, 4, 3); p(11, y - 29, tic & 16 ? 5 : 2); // la parabola e la luce rossa
    // la passerella: ringhiera, scafo con le luci, nome, attracco in fondo
    for (let x = 18; x < w; x += 9) box(x, y - 8, 1, 8, 2); box(15, y - 9, w - 15, 1, 3); box(15, y - 5, w - 15, 1, 1);
    conBordo(() => { box(-2, y, w + 2, 8, 3); box(-2, y, w + 2, 1, 4); box(-2, y + 7, w + 2, 1, 2); box(w, y + 1, 3, 7, 2); box(w + 3, y + 2, 2, 5, 4); }, 0); for (let x = w - 9; x < w; x++) box(x, y + 1, 1, 1, (x >> 1) & 1 ? 6 : 0); // le strisce del bordo
    scritta('ALLORO 1', 3, y + 2, 0); for (let x = 38; x < w - 2; x += 6) { box(x, y + 3, 3, 3, 0); box(x, y + 3, 2, 2, (x + (tic >> 5)) % 4 ? 6 : 4); }
    for (const x of [8, w - 12]) { box(x, y + 8, 5, 2, 2); box(x + 1, y + 10, 3, 1, 3); if ((tic + x * 3) % 90 < 14) for (let j = 0; j < 4; j++) p(x + 2 + (j & 1 ? 1 : -1) * (tic >> 1 & 1), y + 12 + j, j < 2 ? 6 : 4); } // gli ugelli che correggono l'assetto
    telescopio(cima);
  } };

  // ---- la Luna e Saturno girano. Ogni punto del disco diventa longitudine e latitudine, come su una sfera vera.
  const gr = Math.PI / 180, MARI = [[-18, 34, 17, 14], [18, 28, 11, 10], [30, 8, 13, 11], [58, 17, 7, 6], [-52, 20, 17, 25], [-20, -20, 14, 10], [-40, -24, 7, 6], [36, -15, 8, 7], [50, -5, 9, 8], [148, 26, 8, 7], [-95, -20, 8, 8], [172, -40, 15, 9]],
    CRATERI = [[-11, -43, 5], [-20, 10, 4], [-38, 8, 3], [100, -8, 5], [125, 20, 4], [-128, 5, 6], [-155, 38, 5], [-120, -45, 5], [140, -20, 5], [80, 42, 4], [-75, 50, 4], [175, 5, 5], [70, -45, 5], [-160, -15, 4]]; // longitudine, latitudine, ampiezza: i mari veri della faccia visibile, crateri dall'altra parte
  const dista = (a, b) => ((a - b + 540) % 360 + 360) % 360 - 180;
  function lunaGira(gx, gy) {
    const R = 12.4, giro = tic; for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { if (Math.hypot(i, j) >= R) continue; const lat = Math.asin(-j / R) / gr, lon = Math.asin(Math.max(-1, Math.min(1, i / Math.sqrt(R * R - j * j)))) / gr - giro; let c = 4;
      for (const [a, b, l, h] of MARI) if ((dista(lon, a) / l) ** 2 + ((lat - b) / h) ** 2 < 1) c = 3;
      for (const [a, b, l] of CRATERI) { const u = dista(lon, a) * Math.cos(lat * gr), v = lat - b, d = Math.hypot(u, v); if (d < l * 1.15) c = v > 0 ? 2 : 3; else if (d < l * 1.9 && c === 3) c = 4; }
      if (Math.hypot(i + 4, j + 3) > 12) c = c === 4 ? 2 : 1; p(gx + i, gy + j, c); }
  }
  function saturnoGira(gx, gy) {
    const R = 11.4, giro = tic * 1.6, k = .25, an = (dav) => { for (let a = 0; a < 260; a++) { const u = a / 130 * Math.PI; for (const [q, c, v] of [[1, 4, .085], [.93, 3, .094], [.8, 2, .11], [.74, 2, .12]]) { const i = Math.cos(u) * 21.5 * q, j = Math.sin(u) * 5.4 * q; if ((j > 0) !== dav) continue; const nodo = Math.sin((u - tic * v) * 3 + q * 9) > .992; if (!dav && i > 4 && i < 13 && Math.abs(i) < R + 3) { p(gx + i, gy + j - i * k, 1); continue; } p(gx + i, gy + j - i * k, nodo && q > .85 ? 6 : c); } } }; // l'anello, con i grani che corrono più svelti all'interno e l'ombra del pianeta dietro
    an(false);
    for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { if (Math.hypot(i, j) >= R) continue; const v = j + i * k, lat = v / R, lon = Math.asin(Math.max(-1, Math.min(1, (i - v * k) / Math.sqrt(Math.max(1, R * R - v * v))))) / gr - giro; const onda = Math.sin(lon * gr * 5 + Math.floor(v / 3) * 2) * .5, f = ((v + onda + 20) % 6 + 6) % 6; let c = f < 2 ? 3 : 5;
      if ((dista(lon, 40) / 26) ** 2 + ((lat - .38) / .13) ** 2 < 1) c = 4; if ((dista(lon, -120) / 18) ** 2 + ((lat + .36) / .1) ** 2 < 1) c = 6; if ((dista(lon, 170) / 14) ** 2 + ((lat - .1) / .09) ** 2 < 1) c = 4; if (lat < -.82) c = 2; // le tempeste, che passano; il polo più scuro
      if (Math.abs(v - 4.6) < .8 && v > 0) c = 2; if (Math.hypot(i + 4, j + 3) > 12) c = c === 5 ? 2 : c === 3 || c === 4 ? 2 : c; p(gx + i, gy + j, c); }
    an(true);
  }

  // ---- il prato delle mongolfiere. All'alba si gonfiano, di giorno volano, al tramonto rientrano, di notte si accendono col bruciatore.
  const spicchi = (i, w, n) => Math.min(n - 1, Math.floor((Math.asin(Math.max(-1, Math.min(1, i / (w + .5)))) / Math.PI + .5) * n)); // gli spicchi si stringono verso i lati: così il pallone è tondo
  function pallone(cx, y, r, n, tinte, fascia, orlo) { // y: la cima; torna dov'è la bocca
    const h = Math.round(r * 2.25), largo = (j) => { const t = j / h; return t < .45 ? r * Math.sqrt(1 - (1 - t / .45) ** 2) : r * (1 - .74 * ((t - .45) / .55) ** 1.7); };
    conBordo(() => { for (let j = 1; j <= h; j++) { const w = Math.round(largo(j)); for (let i = -w; i <= w; i++) { const k = spicchi(i, w, n); p(cx + i, y + j, fascia !== undefined && Math.abs(j - h * .47) < r * .16 ? fascia : tinte[k % tinte.length]); } } }, orlo);
    return y + h;
  }
  function cesta(cx, y, w, h, orlo) { conBordo(() => box(cx - (w >> 1), y, w, h, 6), orlo); box(cx - (w >> 1), y, w, 1, 5); for (let j = 2; j < h; j += 2) for (let i = j >> 1 & 1; i < w; i += 2) p(cx - (w >> 1) + i, y + j, scuro ? 5 : 2); }
  const MONGOLFIERE = { nome: 'Mongolfiere', sosta: .52, vista: 'fuori', fuori: true, trama: 'prato', fondo() {
    cielo([.42, 37], [.5, 45]); passaggi();
    const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', orlo = n ? 1 : 0, fune = n ? 3 : 0, G = Math.round(L * .77), s = osta();
    const fuoco = (sfaso, ogni = 74) => (tic + sfaso) % ogni < 26; // il bruciatore va a colpi
    // quelle in volo: di giorno alte, al tramonto basse, all'alba appena alzate. Di notte non si vola
    if (!n) for (const [q, y, r, tinte, k] of [[.12, al ? 34 : tr ? 32 : 24, 6, [1, 6, 1, 6, 1], 0], [al ? .62 : .55, al ? 26 : tr ? 25 : 22, 4, [5, 4, 5], 30]]) { const x = Math.round(L * q + Math.sin(tic * .011 + k) * 5), a = Math.round(y + Math.sin(tic * .03 + k) * 1.6), b = pallone(x, a, r, tinte.length, tinte, undefined, 0); p(x - 1, b + 1, 0); p(x + 1, b + 1, 0); box(x - 1, b + 2, 3, 2, 0); if (fuoco(k * 2, 110)) p(x, b + 1, 6); }
    // le colline: una lontana, una vicina con i filari, il casale e i cipressi
    const lon = (x) => Math.round(55 - 3 * Math.sin(x * .045 + .6) - 1.2 * Math.sin(x * .11)), vic = (x) => Math.round(61 - 2.5 * Math.sin(x * .036 + 2.6));
    for (let x = 0; x < L; x++) { const y = lon(x); box(x, y, 1, ALTA - y, n ? 1 : 3); if (n) p(x, y, 2); else p(x, y, tr || al ? 2 : 2); }
    const c = Math.round(L * .53), t = lon(c) + 1; box(c, t - 5, 9, 6, n ? 2 : 4); for (let k = 0; k < 3; k++) box(c - 1 + k, t - 6 - k, 11 - k * 2, 1, 5); box(c + 2, t - 3, 2, 2, n || tr ? 6 : 1); box(c + 6, t - 3, 2, 2, n || al ? 6 : 1); // il casale
    for (const [d, h] of [[-5, 9], [-9, 7], [12, 10], [16, 8]]) { const x = c + d, y = lon(x) + 1; for (let j = 0; j < h; j++) box(x - (j > 1 && j < h - 1 ? 1 : 0), y - h + j, j > 1 && j < h - 1 ? 3 : 1, 1, n ? 2 : 1); }
    if (al) for (let k = 0; k < 7; k++) { const l = 14 + caso(k) * 16; box((caso(k + 9) * L + tic * .05 * (k & 1 ? 1 : -1) + 99 * L) % (L + 30) - 30, 54 + k % 4 * 2, l, 1, 4); } // la nebbia
    for (let x = 0; x < L; x++) { const y = vic(x); box(x, y, 1, ALTA - y, n ? 1 : 2); p(x, y, n ? 2 : 1); if (x % 6 < 3) for (let j = y + 2; j < TERRA; j += 2) p(x + (j & 2), j, n ? 0 : 1); }
    if (momento === 'giorno') rondini(1);
    // di notte, sulla collina, altre due che si accendono a turno
    if (n) for (const [q, k] of [[.1, 20], [.33, 50]]) { const on = fuoco(k, 90), x = Math.round(L * q), y = lon(x) - 14; pallone(x, y, 5, 5, on ? [5, 6, 4, 6, 5] : [1, 2, 1, 2, 1], undefined, on ? 5 : 2); box(x - 1, y + 13, 3, 2, on ? 6 : 2); }
    // il prato
    box(0, TERRA, L, 1, n ? 3 : 1); box(0, TERRA + 1, L, 3, n ? 1 : 2); for (let x = 1; x < L; x += 3) { const q = caso(x + 2); if (q > .5) box(x, TERRA - 1 - (q > .8), 1, 1 + (q > .8), n ? 3 : 1); if (q < .16) p(x, TERRA - 1, q < .08 ? 6 : 5); } sfuma(TERRA + 4, n ? 1 : 2);
    // la manica a vento
    const m = L - 14; box(m, TERRA - 27, 1, 27, fune); for (let k = 0; k < 11; k++) { const h = 5 - (k >> 2), y = TERRA - 27 + Math.sin(tic * .16 - k * .45) * k * .14 + k * .2; box(m + 1 + k, y, 1, h, (k >> 1) % 2 ? 4 : 5); }
    // quella grande
    if (al) { // si sta gonfiando: è ancora coricata, e respira
      const x0 = G - 12, y0 = TERRA - 9 + 0, fiato = Math.sin(tic * .07) * .8; conBordo(() => { for (let i = 0; i < 36; i++) { const u = i / 35, w = Math.round((u < .6 ? 2.4 + 7 * Math.sin(u / .6 * Math.PI / 2) : 9.4 * Math.sqrt(Math.max(0, 1 - ((u - .6) / .4) ** 2))) + fiato * Math.sin(u * Math.PI)); for (let j = -w; j <= w; j++) { const yy = y0 + j; if (yy < TERRA) p(x0 + i, yy, Math.abs(u - .55) < .07 ? 6 : spicchi(j, w, 5) % 2 ? 4 : 5); } } }, 0);
      const b = x0 - 13; conBordo(() => box(b, TERRA - 11, 7, 9, 6), 0); box(b + 6, TERRA - 11, 1, 9, 5); for (let j = 1; j < 9; j += 2) for (let i = j >> 1 & 1; i < 6; i += 2) p(b + i, TERRA - 11 + j, 2); linea(b + 7, TERRA - 11, x0, y0 - 3, 1, 0); linea(b + 7, TERRA - 3, x0, y0 + 3, 1, 0); // la cesta rovesciata
      if (fuoco(0, 60)) { const l = 5 + (tic & 1); for (let i = 0; i < l; i++) box(b + 8 + i, y0 - (i < 3 ? 1 : 0), 1, i < 3 ? 3 : 1, i < 2 ? 4 : i < 4 ? 6 : 5); }
    } else {
      const su = tr ? 0 : Math.round(1 + Math.sin(tic * .035) * 1.2), on = n && fuoco(0), y = TERRA - 48 - su, tinte = n ? (on ? [5, 6, 5, 4, 5, 6, 5] : [5, 3, 5, 3, 5, 3, 5]) : [5, 4, 5, 4, 5, 4, 5];
      const b = pallone(G, y, 15, 7, tinte, n ? (on ? 4 : 2) : 6, on ? 6 : orlo), z = TERRA - 8 - su;
      if (on) for (let a = 0; a < 40; a++) if ((a + (tic >> 1)) % 3 === 0) p(G + Math.cos(a * Math.PI / 20) * 19, y + 17 + Math.sin(a * Math.PI / 20) * 19, 6); // l'alone
      linea(G - 4, b + 1, G - 4, z - 1, 1, fune); linea(G + 4, b + 1, G + 4, z - 1, 1, fune); cesta(G, z, 11, 7, orlo);
      if (n ? on : fuoco(0, 130)) { const f = tic & 1; box(G - 1, z - 4, 3, 3, 6); box(G, z - 6 - f, 1, 3 + f, 4); p(G, z - 7 - f, 5); } box(G - 2, z - 1, 5, 1, fune); // il bruciatore
      for (const d of [-1, 1]) { linea(G + d * 6, z + 2, G + d * 13, TERRA - 1, 1, fune); box(G + d * 13 - (d < 0 ? 1 : 0), TERRA - 3, 2, 3, n ? 3 : 1); } // le funi e i picchetti
      if (on) for (let x = -16; x <= 16; x++) if ((x + tic) & 1) p(G + x, TERRA + 1 + (Math.abs(x) < 10 && x & 2 ? 1 : 0), 6);
    }
    // la staccionata da saltare
    conBordo(() => { for (const x of [0, 7, 14]) box(s + x, TERRA - 12, 3, 12, 4); box(s - 1, TERRA - 10, 19, 2, 4); box(s - 1, TERRA - 5, 19, 2, 4); }, n ? 1 : 0); for (const x of [0, 7, 14]) box(s + x + 2, TERRA - 11, 1, 11, 3);
    farfalla();
  } };

  const LUOGHI = {
    oggi: [
      { nome: 'Parco', sosta: .84, vista: 'fuori', fuori: true, fondo() {
        cielo(); passaggi();
        const ferro = scuro ? 3 : 0, l = Math.round(L * .22), s = osta(), g = tic * .06 % (L * 1.6), q = Math.round(L * 1.2 - g);
        const by = 25 + Math.round(Math.sin(tic * .03) * 2); [2, 4, 5, 5, 5, 4, 3, 2].forEach((w, k) => { for (let i = -w; i <= w; i++) p(q + i, by - 5 + k, Math.abs(i) < 2 || Math.abs(i) > 3 ? 5 : 6); }); p(q - 2, by + 3, ferro); p(q + 2, by + 3, ferro); box(q - 1, by + 4, 3, 2, scuro ? 3 : 1); // la mongolfiera
        for (let x = 0; x < L; x++) { const y = Math.round(Math.min(40 + Math.abs(x - L * .34) * .55, 43 + Math.abs(x - L * .8) * .5, 47 + Math.abs(x - L * .56) * .5) + caso(x) * 1.3), neve = y < 47 ? 3 + (x * 7 % 3) : 0; box(x, y, 1, 30, scuro ? 1 : 3); if (neve) box(x, y, 1, neve, scuro ? 3 : 4); if (neve && !scuro) p(x, y - 1, 3); } // i monti con la neve
        const colle1 = (x) => Math.round(54 - 4 * Math.exp(-(((x - L * .72) / 17) ** 2)) - 1.5 * Math.sin(x * .07 + 1)); for (let x = 0; x < L; x++) box(x, colle1(x), 1, 20, scuro ? 1 : 3); for (let x = 2; x < L; x += 5) if (Math.abs(x - L * .72) > 12) disco(x, colle1(x) - 1, 1 + (x * 3 % 2), scuro ? 2 : 2); // il bosco lontano
        figura(OSSERVATORIO, Math.round(L * .67), 37, scuro ? { m: 2, l: 6 } : { m: 1, l: 4 }); // l'osservatorio sulla collina
        if (!scuro) rondini(1);
        for (let x = 0; x < L; x++) { const y = Math.round(60 - 1.6 * Math.abs(Math.sin(x * .24)) - Math.sin(x * .05)); box(x, y, 1, TERRA - y, scuro ? 1 : 2); p(x, y, 3); if (caso(x * 3) > .6) p(x, y + 2 + x % 3, scuro ? 2 : 1); } // la siepe
        // la fontana: vasca con l'acqua che si muove, coppa in alto, zampillo e veli d'acqua che ricadono
        const v = Math.round(L * .635), z = TERRA, pietra = 4, ombra = scuro ? 2 : 3, filo = scuro ? 0 : 1, goccia = (k) => (scuro ? (k & 1 ? 4 : 3) : k & 1 ? 2 : 4);
        conBordo(() => { box(v - 12, z - 11, 25, 1, pietra); box(v - 14, z - 10, 29, 3, 2); box(v - 16, z - 8, 33, 2, pietra); [14, 14, 13, 13].forEach((w, j) => box(v - w, z - 6 + j, w * 2 + 1, 1, pietra)); box(v - 15, z - 2, 31, 2, pietra); }, filo);
        for (let i = -13; i < 14; i++) { const u = (i + (tic >> 2)) % 7; p(v + i, z - 10, u === 0 || u === 1 ? 4 : 2); p(v + i, z - 9, (i - (tic >> 2) + 70) % 6 === 0 ? 3 : 2); } for (let i = -11; i < 12; i += 5) box(v + i, z - 5, 3, 3, ombra); box(v - 15, z - 1, 31, 1, ombra); // la vasca, con le formelle
        conBordo(() => { box(v - 1, z - 19, 3, 9, pietra); box(v - 2, z - 12, 5, 2, pietra); [8, 8, 6, 3].forEach((w, j) => box(v - w, z - 22 + j, w * 2 + 1, 1, pietra)); box(v - 1, z - 26, 3, 4, pietra); }, filo); box(v + 1, z - 18, 1, 7, ombra); box(v - 5, z - 20, 11, 1, ombra); box(v - 7, z - 22, 15, 1, 2);
        for (const d of [-1, 1]) { for (let k = 0; k < 6; k++) { const u = (tic * .55 + k * 2.4) % 12 / 12; p(v + d * u * 6, z - 27 - Math.sin(u * Math.PI) * 6 + u * u * 4, goccia(k)); } for (let k = 0; k < 9; k++) { const u = (tic * .6 + k * 1.4) % 12.6 / 12.6; box(v + d * (8 + Math.sqrt(u) * 3.5), z - 21 + u * u * 11, 1, 2, goccia(k)); } const s = tic + d * 3 & 7; if (s < 5) for (const e of [-1, 1]) p(v + d * 11.5 + e * (1 + s * .5), z - 11 - Math.sin(s / 4 * Math.PI) * 2, goccia(1)); }
        alberello(Math.round(L * .06), 25, 10, 3); alberello(Math.round(L * .95), 27, 11, 9);
        box(0, TERRA, L, 1, scuro ? 3 : 1); box(0, TERRA + 1, L, 3, scuro ? 2 : 3); for (let x = 1; x < L; x += 3) if (caso(x) > .45) box(x, TERRA + 1 + Math.floor(caso(x + 5) * 3), 1 + x % 2, 1, scuro ? 1 : caso(x + 9) > .5 ? 4 : 2); sfuma(TERRA + 4, scuro ? 1 : 2); // il vialetto di ghiaia, poi il prato
        if (scuro) for (let j = 0; j < 34; j++) for (let i = -3 - (j >> 2); i <= 3 + (j >> 2); i++) if ((i + j * 2) % 5 === 0) p(l + 1 + i, TERRA - 32 + j, j > 30 ? 6 : 2); // la luce del lampione
        box(l, TERRA - 29, 2, 29, ferro); box(l - 1, TERRA - 20, 4, 1, ferro); box(l - 1, TERRA - 5, 4, 3, ferro); box(l - 2, TERRA - 2, 6, 2, ferro); box(l - 2, TERRA - 30, 6, 1, ferro); [4, 5, 6, 6, 6].forEach((w, k) => { box(l + 1 - Math.ceil(w / 2), TERRA - 31 - k, w, 1, ferro); if (k < 4) box(l + 2 - Math.ceil(w / 2), TERRA - 31 - k, w - 2, 1, momento === 'giorno' ? 4 : 6); }); box(l - 3, TERRA - 36, 8, 1, ferro); box(l - 1, TERRA - 37, 4, 1, ferro); p(l, TERRA - 38, ferro); p(l + 1, TERRA - 38, ferro);
        conBordo(() => { for (const y of [12, 9, 6]) box(s, TERRA - y, 17, 2, 5); }, 0); for (const x of [1, 14]) { box(s + x, TERRA - 12, 2, 7, ferro); box(s + x, TERRA - 4, 2, 4, ferro); } for (const x of [-1, 16]) box(s + x, TERRA - 8, 2, 4, ferro); // la panchina rossa
        farfalla();
      } },
      MONGOLFIERE,
      { nome: 'Spiaggia', vista: 'fuori', fuori: true, trama: 'sabbia', fondo() {
        const sx = cielo([.25, 44], [.52, 42]), or = 45, riva = (x) => Math.round(59 + Math.sin(x * .08 + tic * .06) * 1.6); passaggi();
        box(0, or, L, ALTA, scuro ? 1 : 3);
        for (let i = 0; i < 26; i++) { const j = 1 + i % 13; box((caso(i) * L + tic * .12 * (j & 1 ? 1 : -1) + L * 999) % L, or + j, 3 + i % 3, 1, scuro ? 2 : momento === 'tramonto' ? (i % 3 ? 6 : 5) : momento === 'alba' && i % 3 === 1 ? 6 : i % 3 ? 4 : 2); }
        for (let j = 0; j < 12; j += 2) { const w = 3 + Math.floor(caso(j + (tic >> 3)) * 5) + (j >> 2); box(sx - (w >> 1), or + j, w, 1, scuro ? 4 : 6); } // il riflesso
        const b = (L * .3 + tic * .1) % (L + 30) - 15, by = or + 6 + (tic >> 4 & 1); for (let k = 0; k < 12; k++) { box(b + 1, by - 14 + k, 1 + k * .6, 1, scuro ? 4 : 1); if (k > 3) box(b - (k - 3) * .5, by - 14 + k, (k - 3) * .5, 1, 5); } box(b - 6, by - 1, 15, 1, scuro ? 3 : 0); box(b - 5, by, 13, 2, scuro ? 3 : 0); // la barca a vela
        const f = Math.round(L * .8); // il faro
        if (scuro) { const g = Math.cos(tic * .06); for (let k = 5; k < 60; k++) for (let j = -k * .13; j <= k * .13; j++) if ((k + Math.round(j)) % 3 === 0) p(f + 5 + g * k, 26 + j, 6); }
        for (let y = 29; y < 62; y++) { const w = 3 + (y - 29) * .07; box(f + 5 - w - 1, y, w * 2 + 2, 1, scuro ? 2 : 0); box(f + 5 - w, y, w * 2, 1, (y - 29) / 6 & 1 ? 5 : 4); }
        box(f, 28, 11, 1, scuro ? 3 : 0); box(f + 2, 23, 7, 5, scuro ? 3 : 0); box(f + 3, 24, 5, 4, 6); box(f + 3, 21, 5, 2, 5); p(f + 5, 20, 5);
        for (let k = 0; k < 7; k++) box(f - 5 + k, 63 - k, 21 - k * 2, 1, scuro ? 2 : 1);
        rondini(scuro ? 3 : 1); // i gabbiani
        for (let x = 0; x < L; x++) { const y = riva(x); box(x, y, 1, 1, 4); box(x, y + 1, 1, ALTA, scuro ? 2 : 4); if (!scuro) p(x, y + 1, 2); }
        for (let i = 0; i < 40; i++) p(caso(i + 3) * L, 62 + caso(i + 60) * 7, scuro ? 1 : 3);
        const o_ = Math.round(L * .11), s = osta(); box(o_, TERRA - 26, 1, 26, scuro ? 4 : 0); for (let k = 0; k < 8; k++) { const w = Math.round(Math.sqrt(k + 1) * 4.2); for (let i = -w; i <= w; i++) p(o_ + i, TERRA - 32 + k, Math.abs(i) === w || !k ? (scuro ? 3 : 0) : Math.floor((i / (w + 1) + 1) * 3.5) & 1 ? 4 : 5); } // l'ombrellone
        box(s + 1, TERRA - 5, 16, 5, 6); for (const i of [1, 7, 13]) { box(s + i, TERRA - 9, 4, 5, 6); box(s + i, TERRA - 10, 1, 1, 6); box(s + i + 3, TERRA - 10, 1, 1, 6); } box(s + 8, TERRA - 4, 2, 4, 0); box(s + 9, TERRA - 14, 1, 4, scuro ? 4 : 0); box(s + 10, TERRA - 14, 3, 2, 5); // il castello di sabbia
        const g = Math.round(L * .62 + Math.sin(tic * .035) * L * .1); figura(['r.....r', 'rr...rr', '.rororr', '..rrrr.', tic & 2 ? '.r.r.r.' : 'r.r.r.r'], g, TERRA - 3, { r: 5, o: 4 }); // il granchio
        sfuma(TERRA + 3, scuro ? 2 : 4);
      } },
      { nome: 'Neve', vista: 'fuori', fuori: true, trama: 'neve', fondo() {
        cielo([.39, 35], [.72, 34]); passaggi();
        for (let x = 0; x < L; x++) { const cime = [[.22, 26, .8], [.55, 31, .75], [.88, 25, .85]].map(([q, h, m]) => [h + Math.abs(x - L * q) * m, x > L * q]).sort((a, b) => a[0] - b[0])[0], y = Math.round(cime[0]), n = 4 + Math.floor(caso(x >> 1) * 4); // i monti: un versante al sole, l'altro in ombra
          box(x, y, 1, ALTA, scuro ? 1 : 3); if (cime[1]) for (let j = y; j < 62; j++) if ((x + j) & 1 || j - y > 14 && (x + j * 2) % 3 === 0) p(x, j, scuro ? 0 : 2); if (y < 46) for (let j = 0; j < n; j++) p(x, y + j, cime[1] && j > 1 && (x + j) & 1 ? (scuro ? 2 : 3) : scuro ? 3 : 4); p(x, y, scuro ? 4 : 2); if (caso(x + 21) > .86) box(x, y + n + 3 + x % 5, 1, 3, scuro ? 2 : 4); }
        for (let k = 0; k < 9; k++) pino(Math.round(L * (.01 + k * .125) + caso(k) * 5), 59, 8 + Math.floor(caso(k + 3) * 3), scuro ? 1 : 2); for (const [q, h] of [[.05, 19], [.17, 15], [.5, 17], [.97, 20]]) pino(Math.round(L * q), 62, h, scuro ? 2 : 1); // il bosco, poi gli abeti carichi di neve
        colle(scuro ? 2 : 4, 58, 2, .06); for (let x = 0; x < L; x++) p(x, Math.round(58 - 2 * Math.sin(x * .06)), scuro ? 3 : 2);
        const b = Math.round(L * .68), muro = 1, tr = scuro ? 2 : 0; // la baita: tronchi con le teste tonde, tetto carico, ghiaccioli, ghirlanda e legnaia
        conBordo(() => { box(b + 17, 33, 4, 10, 5); box(b + 16, 32, 6, 2, 4); }, scuro ? 0 : 0); sbuffi(b + 18, 30, scuro ? 2 : 4);
        box(b, 46, 23, 17, muro); for (let j = 48; j < 62; j += 3) box(b, j, 23, 1, scuro ? 0 : 2); for (let j = 46; j < 62; j += 3) for (const x of [b - 1, b + 22]) { box(x, j, 2, 2, scuro ? 2 : 3); }
        box(b + 3, 50, 8, 7, tr); box(b + 4, 51, 6, 5, 6); box(b + 6, 51, 1, 5, tr); box(b + 4, 53, 6, 1, tr); box(b + 2, 57, 10, 1, 4); box(b + 14, 50, 6, 13, tr); box(b + 15, 51, 4, 12, 5); for (const [i, j] of [[0, 0], [1, 0], [-1, 1], [2, 1], [0, 2], [1, 2]]) p(b + 16 + i, 53 + j, 4); p(b + 18, 58, 6);
        conBordo(() => { for (let k = 0; k < 10; k++) box(b - 4 + k * 1.5, 46 - k, 31 - k * 3, 1, 4); }, scuro ? 2 : 0); for (let k = 1; k < 9; k += 3) box(b + k * 1.5, 46 - k, 22 - k * 3, 1, 3); for (let i = 0; i < 8; i++) box(b - 3 + i * 4, 47, 1, 2 + (i * 7 % 3), 4); if (scuro || momento === 'tramonto') for (let j = 0; j < 4; j++) for (let i = -j; i < 6 + j; i += 2) p(b + 4 + i + (j & 1), 63 + j, 6); // la luce sulla neve
        conBordo(() => { for (let j = 0; j < 2; j++) for (let i = 0; i < 3 - j; i++) { box(b + 26 + i * 3 + j, 60 - j * 3, 3, 3, scuro ? 2 : 1); p(b + 27 + i * 3 + j, 61 - j * 3, 4); } box(b + 26, 56, 8, 1, 4); }, 0);
        const s = osta() + 8, bordo = scuro ? 1 : 0; for (const [y, r] of [[TERRA - 4, 5], [TERRA - 11, 4]]) { disco(s, y, r, bordo); disco(s, y, r - 1, 4); } box(s - 3, TERRA - 16, 7, 1, bordo); box(s - 2, TERRA - 19, 5, 3, bordo); box(s - 3, TERRA - 8, 7, 1, 5); box(s + 2, TERRA - 7, 1, 3, 5); p(s - 1, TERRA - 12, 0); p(s + 2, TERRA - 12, 0); box(s + 1, TERRA - 11, 3, 1, 5); for (const v of [-1, 1]) linea(s + v * 5, TERRA - 6, s + v * 9, TERRA - 10, 1, scuro ? 3 : 0); p(s - 8, TERRA - 11, scuro ? 3 : 0); p(s + 9, TERRA - 8, scuro ? 3 : 0); for (const j of [6, 3]) p(s, TERRA - j, 0); box(s - 2, TERRA - 17, 5, 1, 5); // il pupazzo di neve
        const z = Math.round(L * .13); conBordo(() => { box(z - 6, TERRA - 4, 13, 2, 5); for (const i of [-4, 3]) box(z + i, TERRA - 2, 1, 1, 6); box(z - 7, TERRA - 1, 14, 1, 6); p(z + 7, TERRA - 2, 6); p(z + 8, TERRA - 3, 6); }, scuro ? 0 : 0); // lo slittino
        suolo(scuro ? 2 : 3, scuro ? 2 : 4);
        neveCade(0, 18, L, 48, 34, scuro ? 4 : 2);
      } },
      { nome: 'Luna', spazio: true, fuori: true, buio: true, casco: true, trama: 'crateri', fondo() {
        box(0, 0, L, ALTA, 0); stelle(40); passaggi();
        const cx = Math.round(L * .72), cy = 34; // la Terra
        for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) if (Math.hypot(i, j) < 12.4) { const u = i + tic * .12, terre = Math.sin(u * .42 + j * .15) + Math.cos(j * .55 + u * .2), n = Math.sin(u * .5 + Math.sin(j * .6) * 1.5) + Math.sin(j * 1.1 + 1) > 1.45; p(cx + i, cy + j, Math.hypot(i + 4, j + 3) > 12.5 ? 1 : n ? 4 : terre > .7 ? 3 : 2); }
        anello(cx, cy, 13.4, 1); for (let a = 0; a < 20; a++) p(cx + Math.cos(2.6 + a * .1) * 12.6, cy + Math.sin(2.6 + a * .1) * 12.6, 3); // l'aria attorno alla Terra
        const mari = (x) => Math.round(53 - 3 * Math.abs(Math.sin(x * .05 + .4)) - 1.5 * Math.abs(Math.sin(x * .16 + 1))); for (let x = 0; x < L; x++) { const y = mari(x), z = Math.round(58 - 2.5 * Math.sin(x * .06 + 1)); for (let j = y; j < z; j++) p(x, j, j === y ? 2 : (x + j) & 1 ? 1 : 0); box(x, z, 1, ALTA, 1); p(x, z, 2); } // i monti lontani, poi la pianura
        for (const [q, y, w] of [[.2, 62, 5], [.49, 61, 7], [.66, 63, 4], [.8, 61, 5]]) { const x = Math.round(L * q); for (let i = -w; i <= w; i++) { const h = Math.round(Math.sqrt(1 - (i / (w + .6)) ** 2) * 2); box(x + i, y - h, 1, h * 2 + 1, 0); p(x + i, y - h, 2); p(x + i, y + h, 3); } } // i crateri: buio dentro, l'orlo vicino al sole
        const b = Math.round(L * .02); conBordo(() => { for (let j = 0; j < 10; j++) { const w = Math.round(Math.sqrt(100 - (10 - j) ** 2)); box(b + 10 - w, TERRA - 10 + j, w * 2 + 1, 1, 3); } }, 0); for (const i of [-6, 0, 6]) for (let j = 1; j < 10; j++) p(b + 10 + i * Math.sqrt(1 - ((10 - j) / 10) ** 2), TERRA - 10 + j, 2); box(b + 1, TERRA - 5, 19, 1, 2); box(b + 2, TERRA - 8, 2, 2, 4); // la cupola della base, a spicchi
        for (const i of [4, 14]) { box(b + i, TERRA - 5, 3, 3, 0); box(b + i, TERRA - 4, 3, 2, 6); } box(b + 8, TERRA - 6, 5, 6, 0); box(b + 9, TERRA - 5, 3, 5, 4); p(b + 11, TERRA - 3, 5); box(b + 10, TERRA - 15, 1, 5, 3); for (let i = -3; i <= 3; i++) p(b + 10 + i, TERRA - 15 - Math.round(i * i / 4) + (i > 0 ? 0 : 1), 4); p(b + 10, TERRA - 18, tic & 8 ? 5 : 1); // il portello e la parabola
        const a = Math.round(L * .25); box(a, TERRA - 25, 1, 25, 4); p(a, TERRA - 26, 6); box(a - 2, TERRA - 1, 5, 1, 3); box(a + 1, TERRA - 24, 12, 8, 3); box(a + 1, TERRA - 25, 13, 1, 4); box(a + 1, TERRA - 16, 12, 1, 2); box(a + 13, TERRA - 24, 1, 8, 2); for (const [i, j] of [[3, 2], [4, 1], [5, 3], [7, 3], [8, 1], [9, 2], [4, 5], [8, 5]]) box(a + i, TERRA - 24 + j, 1, 2, 1); box(a + 6, TERRA - 21, 1, 2, 5); // la bandiera con l'alloro
        const m = Math.round(L * .84); conBordo(() => figura(['.......n.......', '.....mmmmm.....', '...mmmmmmmmm...', '...mvvmmmvvm...', '..mmvvmmmvvmm..', '..mmmmmmmmmmm..', '...nmmmmmmmn...', '..yyyyyyyyyyy..', '.yyoyyyoyyyoyy.', '.yyyyyynyyyyyy.', '..yyyyynyyyyy..', '..n...nnn...n..', '.n...n.n.n...n.', 'n......n......n', 'nn.....n.....nn'], m, TERRA - 15, { m: 4, v: 1, n: 3, y: 6, o: 5 }), 0); for (let j = 0; j < 4; j++) p(m + 7, TERRA - 4 + j, j & 1 ? 4 : 2); p(m + 7, TERRA - 15, tic & 16 ? 5 : 3); // il modulo, con la pellicola dorata e la scaletta
        const s = osta(), g = tic >> 2 & 1; box(s + 1, TERRA - 6, 15, 3, 4); box(s + 3, TERRA - 8, 7, 2, 5); box(s + 13, TERRA - 11, 1, 5, 3); box(s + 12, TERRA - 13, 4, 3, 4); p(s + 12 + (o.x > s + 8 ? 3 : 0), TERRA - 12, 0); for (const i of [1, 7, 13]) { box(s + i, TERRA - 3, 3, 3, 3); p(s + i + g, TERRA - 2, 0); } box(s + 3, TERRA - 9, 7, 1, 2); for (const i of [4, 6, 8]) p(s + i, TERRA - 9, 3); box(s + 1, TERRA - 4, 15, 1, 6); box(s + 1, TERRA - 13, 1, 7, 3); p(s + 1, TERRA - 14, tic & 8 ? 6 : 5); // il rover, che guarda l'omino
        box(0, TERRA, L, 3, 2); for (let x = 0; x < L; x += 1) p(x, TERRA, 3); for (let k = 0; k < 8; k++) { const x = Math.round(caso(k) * L); box(x, TERRA + 1 + k % 2, 4, 1, 1); p(x + 4, TERRA + 1 + k % 2, 3); } sfuma(TERRA + 3, 2);
      } },
    ],
    corsi: [
      { nome: 'Biblioteca', vista: 'finestra', fuori: false, tappeto: 37, fondo(m) {
        const [chiaro, legno, bordo] = scuro ? [1, 2, 3] : [3, 1, 1], a = m - 35, w = 36, or = 47;
        box(0, 54, L, 1, chiaro); for (let x = 27; x < L; x += 14) { box(x, 57, 10, 1, chiaro); box(x, 57, 1, 7, chiaro); box(x + 9, 57, 1, 7, chiaro); box(x, 63, 10, 1, chiaro); } // il rivestimento di legno
        const giro_ = (y) => { const j = y - 19; return j < 7 ? Math.round(11 - Math.sqrt(Math.max(0, 121 - (11 - j * 1.55) ** 2))) : 0; }, dentro = (x, y) => y > 19 && y < or && x > a + giro_(y) && x < a + w - 1 - giro_(y);
        for (let y = 19; y <= or; y++) box(a + giro_(y), y, w - giro_(y) * 2, 1, bordo); // il finestrone ad arco sul cortile
        const basso = momento === 'alba' || momento === 'tramonto'; vetro(a, 19, w, or - 19, a + w * (momento === 'alba' ? .5 : .84), basso ? 35 : 27, 3, dentro); cortile(a + 1, a + w - 1, or, dentro, .44);
        for (const x of [a + 12, a + 23]) box(x, 19, 1, or - 19, bordo); box(a + 1, 29, w - 2, 1, bordo); box(a - 2, or, w + 4, 2, bordo); box(a - 1, or + 2, w + 2, 1, legno);
        scaffale(-2, 25, 21, TERRA, 1); box(-2, 20, 27, 2, bordo); box(-2, 22, 26, 1, legno); // lo scaffale alto, con la cornice
        if (L > 115) { linea(19, TERRA - 40, 25, TERRA - 1, 1, bordo); linea(23, TERRA - 40, 29, TERRA - 1, 1, bordo); for (let y = 6; y < 40; y += 6) box(19 + (40 - y) * .15, TERRA - y, 5, 1, bordo); } // la scala
        scaffale(m + 40, L - m - 38, 41, TERRA, 4); box(m + 39, 40, L, 1, bordo); globo(m + 41, 40); if (L > 115) uccellino(m + 51, 40);
        quadretto(m + 14, 18, (x, y) => { disco(x + 7, y + 5, 3, 6); for (let i = -6; i <= 6; i++) p(x + 7 + i, y + 5 - Math.round(i / 3), scuro ? 3 : 1); });
        const q = m + 47; box(q - 5, 25, 14, 1, bordo); box(q - 4, 26, 1, 2, bordo); box(q + 7, 26, 1, 2, bordo); box(q - 2, 21, 7, 4, 5); box(q - 3, 20, 9, 1, 5); for (const [i, l] of [[-4, 7], [-2, 4], [4, 5], [6, 8]]) for (let j = 0; j < l; j++) box(q + i + (j > 3 ? Math.round(Math.sin(tic * .05 + i)) : 0) + (j & 1), 20 + j, 2, 1, j & 2 ? 2 : 3); box(q, 18, 3, 2, 3); // l'edera sulla mensola
        lampada(m + 7, 6, false); box(m + 5, 28, 5, 1, 6);
      } },
      { nome: 'Serra', vista: 'fuori', trama: 'prato', fuori: false, fondo(m) {
        const n = momento === 'notte', ferro = 2, foglia = scuro ? 3 : 1, legno = scuro ? 2 : 1, vaso = (x, y, w, h) => { conBordo(() => { box(x + 1, y - h, w - 2, h, 5); box(x, y - h, w, 2, 5); }, 0); box(x + 1, y - h + 2, w - 2, 1, 0); p(x + 2, y - 2, 6); };
        aria(0, 18, L, 36); if (n) stelle(22, 26); sole(m + (momento === 'alba' ? -18 : 5), momento === 'giorno' || n ? 27 : 32, 5); if (momento === 'giorno') { nube(m - 40 + (tic >> 4) % 30, 25, 3); nube(m + 28 + (tic >> 5) % 20, 23, 3); }
        for (let x = 0; x < L; x++) { const y = Math.round(47 - 3 * Math.sin(x * .06 + 1) - 1.5 * Math.sin(x * .15)); box(x, y, 1, ALTA, n ? 1 : 3); } for (let k = 0; k < 9; k++) { const x = caso(k + 2) * L, y = 48 + caso(k) * 3; disco(x, y, 2 + k % 2, n ? 1 : 2); box(x, y + 2, 1, 4, n ? 0 : 1); if (n && k % 3 === 0) p(x + 5, y + 1, 6); } // il giardino oltre i vetri
        const arco = (x) => 19 + Math.round(((x - m) / (L / 2)) ** 2 * 9); for (let x = 0; x < L; x++) { for (let y = 18; y < arco(x); y++) p(x, y, tenui()[0]); box(x, arco(x), 1, 2, ferro); if (x % 6 === 3) p(x, arco(x) + 2, ferro); } // la volta di ferro e vetro
        for (let x = m % 21; x < L; x += 21) box(x, arco(x), 1, 58 - arco(x), ferro); box(0, 36, L, 1, ferro); for (const [i, j] of [[-51, 33], [9, 32], [30, 45], [-33, 46]]) for (let k = 0; k < 5; k++) p(m + i + k, j - k, n ? 1 : 4); // i riflessi
        box(0, 55, L, 2, scuro ? 3 : 1); box(0, 57, L, 9, scuro ? 1 : 2); for (let j = 0; j < 3; j++) for (let x = -4 + (j & 1) * 5; x < L; x += 10) { box(x, 57 + j * 3, 1, 3, scuro ? 0 : 1); box(x, 59 + j * 3, 10, 1, scuro ? 0 : 1); } // il muretto di mattoni
        for (let k = 0; k < 7; k++) { const x = k < 4 ? 1 + k * 7 : L - 2 - (k - 4) * 8; chioma(x, arco(x) + 3 + k % 2, 5, 3, k * 5); const s = Math.round(Math.sin(tic * .05 + k)); for (let j = 0; j < (k < 4 ? 5 + k % 3 * 3 : 0); j++) p(x + (j > 3 ? s : 0), arco(x) + 5 + j, j & 1 ? foglia : 2); p(x + 1, arco(x) + 3, k & 1 ? 6 : 5); } // il rampicante fiorito
        box(9, TERRA - 26, 2, 17, scuro ? 2 : 0); linea(10, TERRA - 20, 5, TERRA - 26, 1, scuro ? 2 : 0); chioma(9, TERRA - 29, 9, 8, 3); for (const [i, j] of [[3, -31], [12, -33], [8, -26], [15, -27], [4, -24]]) { box(i, TERRA + j, 2, 3, 6); p(i, TERRA + j - 1, 0); } vaso(2, TERRA, 16, 10); // il limone
        const g = m - 38 + Math.round(Math.sin(tic * .04)); box(m - 39, TERRA - 24, 1, 20, foglia); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) box(m - 39 + s * (k + 1), TERRA - 11 - k + (s > 0 ? 0 : -4), 1, 2, foglia); vaso(m - 43, TERRA, 9, 6);
        conBordo(() => { for (let a = 0; a < 10; a++) { const u = a * Math.PI / 5; box(g - 2 + Math.cos(u) * 4.6, TERRA - 28 + Math.sin(u) * 4.6, 2, 2, 6); } disco(g - 1, TERRA - 27, 3, 6); }, 0); disco(g - 1, TERRA - 27, 2, scuro ? 0 : 1); p(g - 2, TERRA - 28, 5); p(g, TERRA - 26, 5); // il girasole
        const q = m - 15; box(q - 4, arco(q), 1, 5, foglia); box(q + 4, arco(q), 1, 5, foglia); for (const [i, h] of [[-6, 6], [-3, 9], [1, 10], [5, 7]]) for (let j = 0; j < h; j++) box(q + i + (j >> 1 & 1) + (j > 4 ? Math.round(Math.sin(tic * .05 + i)) : 0), 27 + j, 2, 1, j === h - 1 ? 6 : j & 2 ? 2 : foglia); conBordo(() => { box(q - 5, 24, 11, 4, 5); }, 0); // il cesto appeso
        const r = m + 41; for (const y of [41, 54]) { box(r, y, L - r, 2, legno); } box(r, 41, 1, TERRA - 41, legno); box(L - 2, 41, 1, TERRA - 41, legno); // lo scaffale
        figura(['..5..', '..#..', '#.#..', '#.#.#', '###.#', '..###', '..#..'], r + 2, 30, { '#': foglia, 5: 5 }); box(r + 1, 37, 7, 4, 5); uccellino(r + 11, 41); // il cactus e l'uccellino
        for (let k = 0; k < 3; k++) { const x = r + 3 + k * 7, c = [6, 5, 4][k]; box(x + 1, 46, 1, 5, foglia); p(x, 49, foglia); p(x + 2, 48, foglia); box(x, 44, 3, 3, c); p(x + 1, 43, c); box(x - 1, 51, 5, 3, scuro ? 3 : 1); } // i tulipani
        conBordo(() => { box(r + 5, TERRA - 7, 9, 7, 3); linea(r + 4, TERRA - 4, r + 1, TERRA - 8, 1, 3); box(r, TERRA - 9, 3, 2, 3); }, 0); box(r + 14, TERRA - 6, 2, 1, 0); box(r + 15, TERRA - 6, 1, 4, 0); box(r + 6, TERRA - 5, 7, 1, 4); farfalla(); // l'annaffiatoio
      } },
      { nome: 'Albero', vista: 'finestra', fuori: false, fondo(m) {
        const v = scuro ? 1 : 3, legno = scuro ? 2 : 1; for (let x = 6; x < L; x += 13) { box(x, 19, 1, TERRA - 19, v); if (x % 3) box(x + 4, 24 + x % 29, 3, 1, v); } // le assi
        finestra(m - 14, 20, 24, 16, legno, scuro ? 0 : 4); vetro(m - 13, 21, 22, 14, m + (momento === 'alba' ? -7 : 2), momento === 'alba' || momento === 'tramonto' ? 31 : 26, 3); for (let x = -13; x < 9; x++) box(m + x, 34 - Math.round(Math.abs(Math.sin(x * .35)) * 3), 1, 1 + Math.round(Math.abs(Math.sin(x * .35)) * 3), momento === 'notte' ? 1 : 2); box(m - 2, 20, 1, 16, legno); box(m - 14, 28, 24, 1, legno); // la finestra
        const t = m + 54; fusto(t, 9, 18, 2); for (let k = 0; k <= 44; k++) { const u = k / 44, x = t - 6 - u * 48, y = 31 - Math.sin(u * 1.5) * 9 + Math.sin(u * 9) * .8, h = 5 - u * 3.4; box(x, y, 2, h, scuro ? 2 : 1); box(x, y, 2, 1, scuro ? 3 : 2); } // il tronco e il ramo che attraversa la stanza
        for (const [i, j] of [[-10, 6], [9, 5]]) linea(t + i * .7, TERRA - 5, t + i * 1.5, TERRA - 1, 2, scuro ? 2 : 1); // le radici
        const soffio = Math.round(Math.sin(tic * .04)); [[-44, 21, 8, 4], [-30, 20, 9, 4], [-17, 21, 10, 5], [-4, 20, 10, 5], [9, 21, 9, 6]].forEach(([i, y, rx, ry], k) => chioma(t + i + (k & 1 ? soffio : 0), y, rx, ry, k * 5)); chioma(t - 24, 27, 5, 3, 31); chioma(t + 10, 30, 5, 4, 44); // le fronde
        for (const [i, l] of [[-43, 4], [-12, 5]]) { box(t + i, 24, 1, l, scuro ? 3 : 1); box(t + i - 1, 24 + l, 3, 3, i < -20 ? 5 : 6); p(t + i, 23 + l, scuro ? 3 : 1); } // due mele
        const g = 43; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i, j * .9); if (d < 7.2) p(t + i, g + j, d > 5.9 ? (scuro ? 3 : 2) : 0); } box(t - 4, g - 3, 9, 8, scuro ? 3 : 2); p(t - 4, g - 4, scuro ? 3 : 2); p(t + 4, g - 4, scuro ? 3 : 2); const chiuso = tic % 40 < 4; for (const i of [-3, 1]) { box(t + i, g - 2, 3, 3, chiuso ? 0 : 6); if (!chiuso) p(t + i + 1 + (tic >> 5 & 1), g - 1, 0); } box(t, g + 1, 1, 2, 5); // la tana del gufo
        for (const i of [4, 15]) box(i, 18, 1, TERRA - 18, scuro ? 3 : 0); for (let y = 24; y < TERRA; y += 7) box(4, y, 12, 2, scuro ? 3 : 1); // la scaletta
        const n = m - 42; box(n - 5, 41, 12, 2, legno); figura(['.o.o.oo', 'ooooooo', '.ooooo.'], n - 3, 38, { o: scuro ? 3 : 2 }); uccellino(n - 4, 38); // il nido
        for (let x = 0; x < m + 34; x++) { const y = 19 + Math.abs(Math.sin(x * .09)) * 3; if (x % 2) p(x, y, scuro ? 3 : 1); if (x % 9 === 4) box(x, y + 1, 2, 2, (tic >> 3) + x & 1 ? 6 : 5); } // le lucine
      } },
      { nome: 'Controllo', fondo(m) {
        const cassa = scuro ? 1 : 3, bordo_ = scuro ? 3 : 0, c = tic % 336, s = 20 - Math.floor(c / 12), via = s <= 0, t = c - 240; // ogni mezzo minuto il conto arriva a zero e il razzo parte
        for (let x = m % 17; x < L; x += 17) box(x, 36, 1, TERRA - 36, cassa); box(0, 58, L, 1, cassa); // i pannelli della parete
        finestra(m - 44, 19, 53, 17, bordo_, 0); for (let i = 0; i < 51; i += 10) for (let j = 0; j < 15; j += 2) p(m - 43 + i, 20 + j, 1); for (let i = 0; i < 51; i += 2) p(m - 43 + i, 27, 1); // il tabellone: la Terra e l'orbita del satellite
        figura(['..####...#.......##.#####.####......', '.#######.##.....##.############.....', '...#####.......####.##########.#....', '....###........##...#########.##....', '.....##.......#####...##.###........', '......###.....######..##..##.#......', '......####.....####........#.##.....', '......###.......##............###...', '......##........##.#.........####...', '......#.........#.............##....', '......#.............................'], m - 36, 22, { '#': 2 });
        const orbita = (i) => 27 - Math.sin(i * .16 + (tic >> 5) * .3) * 5, q = tic * .3 % 51; for (let i = 0; i < 51; i++) if (i < q || i & 1) p(m - 43 + i, orbita(i), i < q && i > q - 14 ? 6 : 3); box(m - 44 + q, orbita(q) - 1, 3, 3, tic & 4 ? 5 : 6);
        finestra(m + 12, 19, 27, 12, bordo_, 0); scritta(via ? 'VIA' : String(s).padStart(2, '0'), m + (via ? 14 : 16), 22, 6); // la rampa di lancio, in diretta
        box(m + 13, 29, 25, 1, 2); box(m + 35, 21, 1, 8, 2); for (const j of [22, 25]) box(m + 33, j, 2, 1, 2); const y = 21 - (via ? t * t * .012 : 0); if (y > 12) for (const [i, j, w, h, k] of [[2, 0, 1, 1, 5], [1, 1, 3, 5, 4], [0, 5, 5, 2, 5], [2, 3, 1, 1, 0]]) for (let b = 0; b < h; b++) if (y + j + b > 19.5) box(m + 28 + i, y + j + b, w, 1, k); if (via) { for (let b = 0; b < 4; b++) if (y + 8 + b > 19 && y + 8 + b < 29) box(m + 29, y + 8 + b, 3, 1, b & 1 ? 5 : 6); for (let k = 0; k < 7; k++) box(m + 23 + k * 2 + Math.sin(t * .3 + k), 28 - (t + k * 5) % 9 * .3, 2, 2, 3); }
        disco(9, 27, 7, bordo_); disco(9, 27, 6, 5); disco(9, 27, 4, 0); for (let i = -6; i <= 6; i++) p(9 + i, 27 - Math.round(i / 2.4), 4); box(8, 25, 3, 4, 6); p(11, 24, 4); // lo stemma della missione
        const armadio = (x, w, seme) => { box(x, 39, w, TERRA - 39, bordo_); box(x + 1, 40, w - 2, TERRA - 41, cassa); box(x - 1, 38, w + 2, 2, bordo_); for (let j = 0; j < 3; j++) for (let i = 0; i < Math.floor((w - 4) / 3); i++) box(x + 3 + i * 3, 56 + j * 3, 2, 1, (via ? tic + i + j & 2 : caso(seme + i * 3 + j * 7 + (tic >> 3)) > .45) ? [6, 5, scuro ? 4 : 1][(i + j) % 3] : scuro ? 0 : 2); };
        armadio(-2, m - 38, 1); box(1, 41, m - 43, 13, 0); for (const i of [6, 15]) { disco(i, 46, 4, scuro ? 3 : 4); for (let a = 0; a < 3; a++) { const u = tic * .1 + a * 2.1; for (const q of [2, 3]) p(i + Math.cos(u) * q, 46 + Math.sin(u) * q, 0); } p(i, 46, 5); } box(3, 52, m - 47, 1, scuro ? 3 : 4); // le bobine, con il nastro
        const r = m + 41; armadio(r, L - r + 2, 50); const w = Math.round((L - r) / 2) + r; disco(w, 47, 7, 0); anello(w, 47, 6, 2); anello(w, 47, 3, 1); for (let k = 0; k < 6; k++) { p(w + Math.cos(tic * .12) * k, 47 + Math.sin(tic * .12) * k, 4); p(w + Math.cos(tic * .12 - .25) * k, 47 + Math.sin(tic * .12 - .25) * k, 2); } if (tic % 50 < 25) box(w + 2, 43, 2, 2, 6); // il radar
        uccellino(w - 5, 38);
      } },
      { nome: 'Astronave', spazio: true, fondo(m) {
        const v = scuro ? 1 : 3, bordo = scuro ? 3 : 1; for (let x = m % 26; x < L; x += 26) { box(x, 19, 3, TERRA - 19, v); for (let y = 24; y < TERRA; y += 12) p(x + 1, y, scuro ? 0 : 1); } box(0, 19, L, 2, v); box(0, 57, L, 1, v);
        const oblo = (x, y, r, dentro) => { disco(x, y, r + 1, bordo); disco(x, y, r - 1, 0); for (let i = 0; i < r * 2; i++) { const a = (caso(i + x) * r * 2 + tic * .15) % (r * 2) - r, b = (caso(i + 40) - .5) * r * 2; if (Math.hypot(a, b) < r - 1) p(x + a, y + b, i % 3 ? 3 : 4); } if (dentro) dentro(x, y, r); };
        oblo(13, 34, 11, (x, y, r) => { for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) if (Math.hypot(i, j) < r - 1 && Math.hypot(i + 5, j - 14) < 14) p(x + i, y + j, Math.hypot(i + 5, j - 14) > 12.6 ? 4 : Math.sin((i + tic * .1) * .6) + Math.cos(j * .7) > .6 ? 3 : 2); }); // la Terra dall'oblò
        oblo(m - 3, 28, 7, (x, y) => { const a = (tic * .12) % 30 - 15; if (Math.abs(a) < 4) disco(x + a, y + 1, 1, 6); }); oblo(m + 55, 33, 8, (x, y) => { disco(x + 1, y + 1, 3, 5); for (let i = -5; i <= 5; i++) p(x + 1 + i, y + 1 - Math.round(i / 3), 6); });
        const g = (k, w) => Math.sin(tic * .05 + k) * w; figura(FOGLIO, m - 48 + g(1, 3), 50 + g(2, 2), { m: scuro ? 4 : 2, n: scuro ? 3 : 1 }); box(m + 20 + g(3, 2), 22 + g(4, 2), 6, 4, 5); box(m + 21 + g(3, 2), 22 + g(4, 2), 4, 1, 0); box(m + 26 + g(3, 2), 23 + g(4, 2), 2, 1, 5); box(m + 27 + g(3, 2), 23 + g(4, 2), 1, 3, 5); box(m - 22 + g(5, 3), 24 + g(6, 2), 1, 6, 6); p(m - 22 + g(5, 3), 30 + g(6, 2), 0); // le cose che galleggiano
        const ux = m + 49 + g(7, 2), uy = 57 + g(8, 2); conBordo(() => figura(UCCELLO, ux, uy - 8, piuma()), 0); anello(ux + 4.5, uy - 5, 6.8, scuro ? 4 : 2); // l'uccellino col casco
      } },
    ],
    timer: [ // `studio` e `pausa` dicono dove si siede (x, y, sx se guarda a sinistra); `retro` si disegna dietro di lui, `fronte` davanti; `modo` è come legge: «mano» con il libro in mano, «tavolo» sul tavolo di fianco, altrimenti alla scrivania
      { nome: 'Biblioteca', vista: 'finestra', scaffale: true, orologio: (m) => [m + 17, 27, 8, 'muro'], fondo(m) {
          const [chiaro, legno, bordo] = scuro ? [1, 2, 3] : [3, 1, 1]; box(0, 54, L, 1, chiaro); for (let x = 25; x < m + 24; x += 14) { box(x, 57, 10, 1, chiaro); box(x, 57, 1, 7, chiaro); box(x + 9, 57, 1, 7, chiaro); box(x, 63, 10, 1, chiaro); } // il rivestimento basso di legno
          const a = m + 28, w = L - a - 1, or = 50, giro_ = (y) => { const j = y - 19; return j < 8 ? Math.round(12 - Math.sqrt(Math.max(0, 144 - (12 - j * 1.5) ** 2))) : 0; }, dentro = (x, y) => y > 19 && y < or && x > a + giro_(y) && x < a + w - 1 - giro_(y);
          for (let y = 19; y <= or; y++) box(a + giro_(y), y, w - giro_(y) * 2, 1, bordo); // il finestrone ad arco, di lato, sul cortile
          const basso = momento === 'alba' || momento === 'tramonto'; vetro(a, 19, w, or - 19, a + w * (momento === 'alba' ? .3 : .66), basso ? 37 : 32, 3, dentro); cortile(a + 1, a + w - 1, or, dentro, w > 27 ? .26 : .3, true);
          box(a + (w >> 1), 19, 1, or - 19, bordo); box(a + 1, 25, w - 2, 1, bordo);
          for (const [x, v] of [[a - 1, 1], [a + w, -1]]) for (let y = 20; y < or; y++) { const l = y < 38 ? 5 - Math.round((y - 20) * .12) : y < 40 ? 2 : 3 + Math.round((y - 40) * .15); for (let i = 0; i < l; i++) p(x + v * i - (v < 0 ? 1 : 0), y, y === 38 || y === 39 ? 6 : i === l - 1 ? 0 : 5); } // le tende raccolte
          scaffale(a - 2, L - a + 4, or + 3, TERRA, 6); box(a - 3, or, L, 2, bordo); box(a - 3, or + 2, L, 1, legno); // il davanzale, con i libri sotto
          uccellino(a + w - 11, or);
          scaffale(-2, 21, 21, TERRA, 3); box(-2, 19, 23, 2, bordo); box(-2, 21, 22, 1, legno); box(3, 56, 9, 9, scuro ? 0 : 3); for (let k = 0; k < 3; k++) box(3 + (k === 1 ? 1 : 0), 63 - k * 2, 8, 2, [6, 5, 4][k]); // lo scaffale alto e qualche libro coricato
          if (L > 115) { linea(20, TERRA - 36, 26, TERRA - 1, 1, bordo); linea(24, TERRA - 36, 30, TERRA - 1, 1, bordo); for (let y = 6; y < 36; y += 6) box(20 + (36 - y) * .17, TERRA - y, 5, 1, bordo); } // la scala, se c'è posto
        },
        studio: { x: (m) => m, y: SEDUTA, soglia: 32, esce: 36, retro(m) {
          if (dati.blocchi < 2) quadretto(m - 28, 36, (x, y) => { disco(x + 10, y + 4, 2, 6); for (let i = 0; i < 15; i++) { const h = Math.max(1, 7 - Math.abs(i - 5)); box(x + i, y + 12 - h, 1, h, scuro ? 2 : 1); } for (let i = 4; i < 7; i++) p(x + i, y + 5 + Math.abs(i - 5), 4); }); // un quadro con il monte e il sole
          const c = 5; tappeto(m, 36); conBordo(() => { [7, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10].forEach((w, j) => box(m - w, TERRA - 27 + j, w * 2 + 1, 1, c)); }, 0); for (const i of [-8, 8]) for (const j of [-24, -20, -16]) p(m + i, TERRA + j, 6); // la sedia imbottita
        }, fronte: (m, giro, penna) => scrittoio(giro, penna) },
        pausa: { x: (m) => m, esce: 24, retro(m) {
          const f = scuro ? 3 : 0; box(m - 27, TERRA - 27, 1, 26, f); box(m - 30, TERRA - 1, 7, 1, f); for (let j = 0; j < 6; j++) box(m - 28 - j * .7, TERRA - 32 + j, 3 + Math.floor(j * .7) * 2, 1, j ? 6 : f); // la lampada a stelo
          tappeto(m, 36); poltrona(m); comodino(m + 26); pila(m + 20, TERRA - 12, 2);
        } } },
      { ...CAFFE,
        studio: { x: (m) => m - 14, modo: 'tavolo', retro(m) { const B = lato(m - 14), c = scuro ? 2 : 1; B(-10, -25, 2, 23, c); B(-9, -27, 4, 2, c); B(-6, -26, 2, 18, c); B(-10, -6, 15, 2, 5); B(-10, -4, 2, 4, c); B(3, -4, 2, 4, c); }, // la seggiola
          fronte(m, giro, penna) {
            const x = m + 6, [piano, ombra] = scuro ? [3, 2] : [2, 1]; conBordo(() => { [12, 15, 16, 16, 16, 15, 12].forEach((w, j) => box(x - w, TERRA - 18 + j, w * 2 + 1, 1, piano)); box(x - 10, TERRA - 11, 21, 1, ombra); box(x - 1, TERRA - 10, 3, 8, ombra); box(x - 6, TERRA - 2, 13, 2, ombra); }, 0);
            libro(x - 4, TERRA - 17, giro); tazzina(x + 9, TERRA - 14); // il cappuccino
            leMani(m - 14, x - 4, TERRA - 17, penna);
          } } },
      { nome: 'Baita', vista: 'finestra', orologio: (m) => [12, 26, 7, ''], fondo(m) {
        const v = scuro ? 1 : 3, [pietra, bordo] = scuro ? [2, 3] : [1, 0]; for (let y = 25; y < TERRA; y += 8) { box(0, y, L, 1, v); for (let k = 0; k < 4; k++) box(caso(y + k) * L, y + 3 + k % 2, 3, 1, v); } // i tronchi della parete, con i nodi
        // il camino: cappa, mensola, bocca ad arco
        for (let y = 18; y < 34; y++) { const w = 9 + (y - 18) * .28; box(12 - w, y, w * 2 + 1, 1, pietra); } box(-2, 34, 28, TERRA - 34, pietra); for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) { const a = -1 + i * 6 + (j & 1) * 3, y = 38 + j * 3; if (caso(i + j * 7) > .45 && (a < 1 || a > 19 || y < 41)) box(a, y, 4, 2, scuro ? 1 : 2); }
        box(-3, 33, 30, 3, bordo); box(-3, 35, 30, 1, scuro ? 2 : 1); box(3, 45, 19, TERRA - 45, 0); box(5, 43, 15, 2, 0); box(7, 42, 11, 1, 0);
        for (let i = 0; i < 15; i++) { const h = 5 + Math.floor(caso(i + (tic >> 1) * 3) * 6) + Math.round(7 - Math.abs(i - 7)); box(5 + i, TERRA - 3 - h, 1, h, 5); if (i > 1 && i < 13) box(5 + i, TERRA - 3 - h * .55, 1, h * .55, 6); if (i > 5 && i < 9) box(5 + i, TERRA - 6, 1, 3, 4); } for (const [a, w] of [[4, 17], [7, 11]]) box(a, TERRA - (w > 12 ? 3 : 5), w, 2, scuro ? 2 : 1); for (const a of [4, 20]) p(a, TERRA - 2, 4); for (let k = 0; k < 3; k++) { const t = (tic + k * 9) % 27; p(9 + k * 3 + Math.sin(t), TERRA - 14 - t * .4, 6); } // il fuoco
        // il finestrone: monti innevati, abeti, una casetta con la luce accesa
        const f = 57, w = L - 2 - f, y0 = 20, alto = 28, n = momento === 'notte', [monte, neve, ab] = n ? [7, 8, 1] : [7, 4, 1], basso = momento === 'alba' || momento === 'tramonto'; finestra(f, y0, w, alto, bordo, 0); vetro(f + 1, y0 + 1, w - 2, alto - 2, Math.round(f + w * (momento === 'alba' ? .22 : .56)), y0 + (basso ? 8 : 6), 3);
        const dentro = (x, y, c) => { if (x > f && x < f + w - 1 && y > y0 && y < y0 + alto - 1) p(x, y, c); };
        for (let x = f + 1; x < f + w - 1; x++) {
          const u = (x - f) / w, cima = Math.round(Math.min(y0 + 5 + Math.abs(u - .3) * 48, y0 + 9 + Math.abs(u - .88) * 44, y0 + 14 + Math.abs(u - .58) * 30) + caso(x) * 1.2), prato = Math.round(y0 + 20 - Math.sin(u * 5 + .6) * 2);
          for (let y = cima; y < y0 + alto - 1; y++) dentro(x, y, y >= prato ? ((x * 3 + y * 5) % 11 === 0 ? (n ? 4 : 8) : neve) : y < cima + 3 + (x & 1) + (x % 3) ? 4 : (x + y) % 5 === 0 ? (n ? 1 : 8) : monte);
        }
        const cx = Math.round(f + w * .6), cy = y0 + 21; box(cx, cy - 3, 7, 4, n ? 2 : 1); for (let j = 0; j < 3; j++) box(cx - 1 + j, cy - 6 + j - 0, 9 - j * 2, 1, 4); box(cx - 1, cy - 4, 9, 1, 4); box(cx + 2, cy - 2, 2, 2, 6); for (let k = 0; k < 3; k++) { const t = (tic * .15 + k * 3) % 9; dentro(Math.round(cx + 5 + Math.sin(t * .6)), Math.round(cy - 7 - t * .8), scuro ? 3 : 4); } // la casetta che fuma
        for (const [u, b, h] of [[.48, 23, 9], [.78, 23, 10], [.9, 26, 17], [.36, 26, 18]]) pino(Math.round(f + w * u), y0 + b, h, ab); neveCade(f + 1, y0 + 1, w - 2, alto - 3, 26, scuro ? 4 : 4);
        for (const u of [1 / 3, 2 / 3]) box(Math.round(f + w * u), y0, 1, alto, bordo); for (let x = 1; x < w - 1; x++) { const d = Math.min(x, w - 1 - x); if (d < 9) box(f + x, y0 + alto - 1 - Math.round((9 - d) * .35), 1, Math.round((9 - d) * .35), 4); } // la neve negli angoli
        for (const s of [0, 1]) for (let y = y0; y < y0 + alto; y++) { const g = y < y0 + 17 ? 7 - (y - y0) * .26 : 2.6 + (y - y0 - 17) * .22, n = Math.round(g); for (let k = 0; k < n; k++) p(s ? f + w - 1 - k : f + k, y, y === y0 + 17 ? 6 : k === n - 1 ? 0 : k % 3 === 1 ? (scuro ? 1 : 1) : 5); } box(f - 2, y0 - 1, w + 4, 1, bordo); box(f - 2, y0 + alto - 1, w + 4, 2, bordo); // le tende
        for (const [i, j] of [[0, 0], [6, 0], [12, 0], [3, -5], [9, -5]]) { disco(L - 17 + i, TERRA - 3 + j, 2, bordo); disco(L - 17 + i, TERRA - 3 + j, 1, scuro ? 1 : 3); } box(L - 21, 50, 20, 6, scuro ? 0 : 4); uccellino(L - 16, TERRA - 10); // la legna, con l'uccellino in cima
      },
        studio: { x: (m) => m - 12, sx: true, modo: 'mano', retro(m) { tappeto(m - 10, 22); comodino(m + 14); pila(m + 8, TERRA - 12, Math.max(1, Math.min(2, dati.blocchi))); berger(m - 12); }, fronte(m) { bracciolo(m - 12); } }, // in poltrona, davanti al fuoco
        pausa: { x: (m) => m - 6, sx: true, dondola: true, retro(m) { tappeto(m - 6, 20); dondolo(m - 6); }, fronte(m) { if (!STANZE.timer.seduto()) return; const B = lato(m - 6 - dondolio(), -1); conBordo(() => { B(-3, -9, 10, 7, 5); }, 0); for (let i = -2; i < 7; i += 3) B(i, -9, 1, 7, 6); B(-3, -6, 10, 1, 6); } } }, // a dondolo, con il plaid sulle ginocchia
      { nome: 'Treno', vista: 'finestra', orologio: (m) => [m + 22, 26, 7, 'treno'], fondo(m) {
        const [pannello, bordo] = scuro ? [1, 3] : [3, 1], stato = STANZE.timer.stato(), y0 = 36, y1 = 53; if (stato === 'studio' && !forzato) o.strada = (o.strada || 0) + 1; const s = o.strada || 0; // nel ripasso corre, in pausa è fermo in stazione
        const n = momento === 'notte', ottone = 6, corre = stato !== 'pausa', balza = corre && tic % 26 < 2 ? 1 : 0; box(0, y0 - 2, L, TERRA - y0 + 2, pannello); box(0, y0 - 2, L, 1, bordo);
        for (const [a, b] of [[-3, 14], [18, L - 19], [L - 15, L + 3]]) {
          box(a, y0, b - a, y1 - y0, bordo); aria(a + 1, y0 + 1, b - a - 2, y1 - y0 - 2);
          const x0 = Math.max(0, a + 1), x1 = Math.min(L, b - 1); for (let x = x0; x < x1; x++) {
            const w0 = x + s * .08, w1 = x + s * .25, w2 = x + s * .8, w3 = x + s * 2.2, h0 = 7 + Math.abs((w0 + 9) % 34 - 17) * .32, h1 = 5 + Math.sin(w1 * .09) * 2.5 + Math.sin(w1 * .21), h2 = 3 + Math.sin(w2 * .12) * 1.2, in_ = (y, h, c) => { for (let j = 0; j < h; j++) if (y + j > y0 && y + j < y1 - 1) p(x, y + j, c); };
            if (n && caso(x * 3) > .9) p(x, y0 + 2 + caso(x) * 5, 4); in_(Math.round(y1 - 1 - h0), 14, n ? 1 : 7); if (h0 > 9.5) in_(Math.round(y1 - 1 - h0), 2, n ? 8 : 4); in_(Math.round(y1 - 1 - h1), 9, n ? 1 : 3); in_(Math.round(y1 - 1 - h2), 6, 2);
            const k = Math.floor(w2 / 13), d = Math.floor(w2 - k * 13), y = Math.round(y1 - 1 - h2); if (caso(k) > .72) { if (d < 8) { in_(y - 4, 5, n ? 3 : 4); in_(y - 7 + Math.abs(d - 3.5), 3, 5); if (d === 2 || d === 5) in_(y - 2, 2, n ? 6 : 1); } } else if (caso(k) > .3 && d < 5) in_(y - 3 - (2 - Math.abs(d - 2)) * 2, 5 + (2 - Math.abs(d - 2)) * 2, n ? 3 : 1); // case dal tetto rosso e alberi
            if (corre) { in_(y0 + 3 + Math.round(Math.sin((w3 % 70) / 70 * Math.PI) * 2), 1, n ? 2 : 2); if (w3 % 70 < 1.6) in_(y0 + 1, 20, n ? 3 : 0); } // i pali con il filo
          }
          for (const x of [a + 1, b - 2]) { p(x, y0 + 1, bordo); p(x, y1 - 2, bordo); }
        }
        disco(m - 4, y0 + (momento === 'giorno' || n ? 4 : 5), 2, n || momento === 'tramonto' ? 4 : 6);
        if (!corre) { box(19, y1 - 4, L - 39, 3, scuro ? 2 : 1); box(19, y1 - 4, L - 39, 1, 6); box(m - 14, y0 + 1, 17, 9, 0); box(m - 13, y0 + 2, 15, 7, 4); scritta('BAR', m - 11, y0 + 3, 1); } // la banchina della stazione
        for (const [x, v] of [[19, 1], [L - 21, -1]]) for (let y = y0; y < y1; y++) { const w = y < y0 + 9 ? 8 - (y - y0) * .6 : 2.5 + (y - y0 - 9) * .3; for (let k = 0; k < w; k++) p(x + k * v, y, y === y0 + 9 ? 6 : k % 3 === 2 ? (scuro ? 1 : 1) : 5); } box(17, y0 - 1, L - 34, 1, ottone); // le tendine rosse
        box(0, 55, L, 1, bordo); box(0, 56, L, 1, ottone); for (let x = 3; x < L; x += 16) { box(x, 58, 11, 1, scuro ? 2 : 2); box(x, 58, 1, 6, scuro ? 2 : 2); box(x + 10, 58, 1, 6, scuro ? 2 : 2); box(x, 63, 11, 1, scuro ? 2 : 2); } // i pannelli di legno
        for (const [a, b] of [[0, 20], [L - 23, L]]) { box(a, 32, b - a, 1, ottone); box(a, 33, b - a, 1, bordo); for (let x = a + 1; x < b; x += 2) p(x, 31, scuro ? 2 : 3); box(a ? a : b - 1, 29, 1, 5, bordo); } // la cappelliera d'ottone, con la rete
        const t = -balza; conBordo(() => { box(1, 24 + t, 13, 8, scuro ? 3 : 2); }, scuro ? 0 : 0); box(5, 22 + t, 5, 1, bordo); box(5, 22 + t, 1, 2, bordo); box(9, 22 + t, 1, 2, bordo); box(3, 24 + t, 1, 8, 6); box(11, 24 + t, 1, 8, 6); box(6, 27 + t, 3, 3, 5); conBordo(() => { box(L - 22, 26 + t, 9, 6, 2); box(L - 21, 24 + t, 7, 2, 7); }, 0); box(L - 22, 27 + t, 9, 1, 6); uccellino(L - 11, 32); // valigia con l'adesivo e cappelliera tonda
      },
        studio: { x: (m) => m - 26, modo: 'tavolo', retro(m) { sedile(m - 26, 1); sedile(m + 26, -1); }, fronte(m, giro, penna) { tavolinoTreno(m); libro(m - 6, TERRA - 17, giro); tazzina(m + 9, TERRA - 14); leMani(m - 26, m - 6, TERRA - 17, penna); braccioli(m); } },
        pausa: { x: (m) => m + 26, sx: true, retro(m) { sedile(m - 26, 1); sedile(m + 26, -1); tavolinoTreno(m); pila(m - 14, TERRA - 14, 1); box(m, TERRA - 16, 9, 1, 0); box(m, TERRA - 17, 9, 1, 4); conBordo(() => figura(['..rr...', '.r66r..', 'r6rr6r.', 'rr..rr.'], m + 1, TERRA - 21, { r: scuro ? 6 : 6, 6: 5 }), scuro ? 0 : 1); }, fronte(m) { braccioli(m); } } }, // sul sedile di fronte, con il cornetto
      { nome: 'Riva', vista: 'fuori', cielo: { alba: [4, 3, 6], giorno: [4, 3], tramonto: [2, 5, 6], notte: [0] }, orologio: (m) => [m + 24, 32, 8, 'ramo'], fuori: true, aperto: true, bordo: () => Math.round(L / 2) + 12, giro: (m) => [24, m + 2], fondo(m) {
        const fine = m + 12, or = 48, ax = Math.round(L * .84), foglia = scuro ? 3 : 2, tronco = scuro ? 2 : 1; // il lago al tramonto; di notte c'è la luna
        const n = momento === 'notte', basso = momento === 'alba' || momento === 'tramonto', acqua = { notte: 1, giorno: 3, alba: 3, tramonto: 2 }[momento], brilla = { notte: 3, giorno: 4, alba: 4, tramonto: 6 }[momento], onda = n || momento === 'tramonto' ? 7 : 8;
        aria(0, 18, L, or - 18); if (n) { stelle(26, 20); disco(ax, 29, 7, 0); disco(ax, 29, 6, 4); for (const [i, j] of [[-3, -2], [1, 2], [2, -3]]) box(ax + i, 29 + j, 2, 2, 3); } else if (basso) {
          disco(ax, or - 4, momento === 'alba' ? 7 : 9, 6); if (momento === 'tramonto') disco(ax, or - 4, 6, 4); for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8; for (const r of [12, 13]) p(ax + Math.cos(a) * r, or - 4 + Math.sin(a) * r, 6); }
        } else { sole(ax + 2, 29, 5); nube(L * .7 + (tic >> 4) % 20, 36, 3); }
        for (let x = 0; x < L; x++) box(x, Math.round(or - 4 - 3 * Math.sin(x * .055 + .6) - 1.5 * Math.sin(x * .17)), 1, 12, scuro ? 1 : 2);

        specchio(or + 1, 1.15, (s, x, y) => (s === 1 || (s === 2 && momento !== 'tramonto') ? ((x + y) % 3 ? (n ? 0 : momento === 'tramonto' ? 1 : 2) : acqua) : s === acqua || s === 0 || (s === 4 && momento === 'giorno') || (basso && s !== 6 && s !== 5) ? ((c) => (c > .93 ? brilla : c > .87 ? onda : acqua))(caso(Math.floor(x / 3) + y * 5 + (tic >> 4))) : (x + y) % 3 ? s : acqua));
        if (n) viaLattea(or, 1); box(0, or, L, 1, n ? 2 : 1);
        const v = Math.round(m + 38 + Math.sin(tic * .006) * 6), sc = or + 4 + (tic >> 4 & 1), tela_ = n ? 3 : 4, scafo = n ? 4 : 0; // la barca naviga sull'acqua, più vicina dell'orizzonte
        const barca = () => { box(v, sc - 14, 1, 13, scafo); for (let k = 0; k < 11; k++) { box(v + 1, sc - 13 + k, 1 + Math.floor(k * .6), 1, tela_); if (k > 2) box(v - 1 - Math.floor((k - 2) * .45), sc - 13 + k, 1 + Math.floor((k - 2) * .45), 1, 5); } box(v - 6, sc - 1, 15, 1, scafo); box(v - 5, sc, 13, 1, scafo); box(v - 4, sc + 1, 11, 1, n ? 2 : 1); };
        if (n) barca(); else conBordo(barca, 1);
        for (let k = 0; k < 4; k++) box(v - 4 + k + Math.round(Math.sin(tic * .1 + k * 2)), sc + 3 + k, 9 - k * 2, 1, k & 1 ? acqua : tela_); // il riflesso
        const a = L * .85 + Math.sin(tic * .02) * L * .05; famiglia(a, 58, Math.cos(tic * .02) < 0);
        for (const [i, h] of [[.965, 20], [.995, 14]]) { box(L * i, ALTA - 4 - h, 1, h, tronco); box(L * i - 1, ALTA - 5 - h, 3, 5, scuro ? 3 : 1); } // le canne
        sfuma(TERRA + 5, acqua);
        for (const x of [16, 40, fine - 5]) box(x, TERRA + 3, 3, 6, tronco); box(0, TERRA, fine, 3, scuro ? 2 : 1); box(0, TERRA, fine, 1, scuro ? 3 : 0); for (let x = 6; x < fine; x += 8) box(x, TERRA + 1, 1, 2, 0); // il pontile
        // il salice: tronco storto, rami ad arco, fronde lunghe che dondolano; si diradano davanti al cartello e all'orologio
        const ramo = (x) => 22 + 2.2 * Math.sin(x * .07 + .4) + (x / (m + 36)) ** 3 * 3, or_x = m + 24;
        const fronda = (x, y, l, c, n) => { const s = Math.sin(tic * .045 + n * .55) * (1 + l * .07); for (let j = 0; j < l; j++) { const u = j / l, a = Math.round(x + s * u * u + Math.sin(n * 2.3) * 2 * u), v = (j + n) % 6 < 3 ? 1 : -1; p(a, y + j, c); if (j > 2 && j < l - 1 && (j + n) % 3 !== 2) p(a + v, y + j, n % 5 === 0 && j % 3 === 0 ? 6 : c); } };
        const lungo = (x, n) => (Math.abs(x - or_x) < 11 ? 0 : x < 20 ? 24 + caso(n) * 16 - Math.abs(x - 8) * .5 : x < 28 ? 20 + caso(n) * 6 : x < 52 ? (14 + caso(n) * 6) * (momento === 'notte' ? .6 : 1) : x < or_x ? (12 + Math.sin((x - 50) * .16) * 6 + caso(n) * 5) * (momento === 'notte' ? .5 : 1) : 20 + caso(n) * 6 - (x - or_x - 11) * .7);
        for (let x = 0, n = 0; x < m + 40; x += 4, n++) { const l = lungo(x, n + 40); if (l > 0) fronda(x, ramo(x), Math.round(l * .8), scuro ? 2 : 3, n + 3); } // quelle dietro
        for (let y = 22; y < TERRA; y++) { const giu = Math.max(0, y - TERRA + 12), w = 4 + giu * giu * .06 + Math.max(0, 32 - y) * .35, c = 12 - (TERRA - y) * .05 + Math.sin(y * .13) * 2; for (let i = Math.round(c - w); i <= c + w; i++) { const u = (i - c) / w; p(i, y, u > .55 ? (scuro ? 3 : 2) : Math.sin(i * 2.1 + Math.sin(y * .25) * 1.5) > .75 ? (scuro ? 1 : 0) : tronco); } }
        for (let x = 4; x < m + 38; x++) { const h = Math.max(1, 5 - x / (m + 38) * 4.5); box(x, ramo(x) - 1, 1, h, tronco); } linea(12, 34, 28, 24, 2, tronco); // i rami
        for (let x = 0, n = 0; x < m + 39; x += 4, n++) { const l = lungo(x + 2, n); if (l > 0 && !(x > 4 && x < 19)) fronda(x + 2, ramo(x), Math.round(l), foglia, n); } // quelle davanti
        [[0, 22, 9, 6], [15, 20, 9, 4], [27, 22, 9, 5], [40, 20, 9, 4], [52, 22, 8, 5], [63, 21, 8, 5], [74, 20, 8, 3], [88, 20, 9, 3], [99, 22, 6, 4]].forEach(([x, y, rx, ry], k) => chioma(Math.round(x * (m + 38) / 100), y, rx, ry, k * 7));
        const b = m - 34; box(b, TERRA - 9, 4, 9, tronco); box(b - 1, TERRA - 10, 6, 2, scuro ? 3 : 0); uccellino(b - 3, TERRA - 10); // l'uccellino sulla bitta
      },
        studio: { x: (m) => m + 9, y: TERRA + 6, modo: 'mano', retro(m) { pila(m - 11, TERRA, Math.max(1, Math.min(4, dati.blocchi))); }, fronte(m) { if (STANZE.timer.seduto()) for (const k of [0, 9]) { const r = 2 + (tic + k) % 18 * .35; for (const s of [-1, 1]) box(m + 14 + s * r, ALTA - 2, 2, 1, 4); } } }, // seduto in punta, con i piedi nell'acqua
        pausa: { x: (m) => m - 17, steso: true, retro(m) { sdraio(m - 17); const x = m + 6, f = scuro ? 3 : 0; box(x - 4, TERRA - 9, 10, 2, f); box(x - 3, TERRA - 7, 1, 7, f); box(x + 4, TERRA - 7, 1, 7, f); for (let j = 0; j < 5; j++) box(x - 3 + j * .5, TERRA - 14 + j, 8 - j, 1, 5); for (let j = 0; j < 5; j++) p(x + 5 - j * .5, TERRA - 14 + j, 4); p(x - 1, TERRA - 13, 0); p(x + 2, TERRA - 12, 0); } } }, // la sdraio e una fetta d'anguria
    ],
    grafici: [
      { nome: 'Lago', fuori: true, bordo: () => Math.round(L * .47), trama: 'onde', fondo(cima) {
        viaLattea(); cadente(); for (let x = 0; x < L; x++) { const y = Math.round(55 - 3 * Math.abs(Math.sin(x * .06 + .8)) - 2 * Math.abs(Math.sin(x * .17))); box(x, y, 1, 58 - y, 1); if (x % 4 === 0) box(x, y - 2, 1, 3, 1); } // la riva lontana
        specchio(58, 2.7, (s, x, y) => (s === 0 || s === 1 ? (caso(x * .3 + y * 5 + (tic >> 4)) > .94 ? 2 : s) : caso(Math.floor((x + (tic >> 3) * (y & 1 ? 1 : -1)) / 5) + y * 7) < .2 ? 1 : y & 1 || s > 4 ? s : s - 1)); // a strisce: le onde lo spezzano in orizzontale, una riga sì e una no è più scura
        const fine = Math.round(L * .47); box(0, TERRA, fine, 3, 2); box(0, TERRA, fine, 1, 3); for (let x = 5; x < fine; x += 7) box(x, TERRA + 1, 1, 2, 1); for (const x of [6, 30, fine - 4]) box(x, TERRA + 3, 3, 5, 2); box(fine - 3, TERRA - 9, 2, 9, 3); box(fine - 4, TERRA - 13, 4, 4, 6); // il pontile, con la lanterna
        famiglia(L * .67 + Math.sin(tic * .02) * L * .09, 60, Math.cos(tic * .02) < 0);
        for (const [i, h] of [[.9, 15], [.93, 19], [.97, 13], [.995, 17]]) { box(L * i, ALTA - 6 - h, 1, h, 2); box(L * i - 1, ALTA - 7 - h, 3, 5, 3); } sfuma(TERRA + 4, 1); telescopio(cima); lucciole();
      } },
      { nome: 'Collina', fuori: true, cima: (x) => Math.round(66 - 5 * Math.exp(-(((x - L * .3) / (L * .24)) ** 2))), fondo(cima) {
        viaLattea();
        if (dati.insieme !== 'In tutto') orsa(L * .2, 22); cadente();
        for (let x = 0; x < L; x++) { const y = Math.round(58 - 3.5 * Math.sin(x * .05 + .9) - 1.5 * Math.sin(x * .13)); for (let j = y; j < ALTA; j++) p(x, j, j === y || (x + j) % 2 ? 1 : 0); if (caso(x + 40) > .93 && x > L * .4) box(x, y + 1, 1, 1, 6); } // i colli lontani, con le luci dei paesi
        for (let x = 0; x < L; x++) { const y = cima(x); box(x, y, 1, ALTA - y, 1); p(x, y, 3); p(x, y + 1, 2); if (x % 5 === 0) box(x, y - 1 - x % 2, 1, 2, 2); if (caso(x + 11) > .92) { p(x, y - 2, x % 3 ? 4 : 6); p(x, y - 1, 2); } if (caso(x + 80) > .8) p(x, y + 3 + x % 3, 2); }
        const s = Math.round(L * .8), t = cima(s) + 2, f = 11; // la tenda canadese: falda in ombra a destra, davanti l'apertura con la lampada
        for (const [a, b] of [[s - 11, s - 15], [s + 22, s + 26]]) { linea(a + (a < s ? 4 : -4), t - 7, b, t - 1, 1, 2); box(b, t - 2, 1, 3, 4); } // i tiranti
        conBordo(() => { for (let j = 0; j < 16; j++) { const w = Math.round(j * .62); for (let i = -w; i <= w + f; i++) p(s + i, t - 16 + j, i > w ? ((i - w) % 4 === 3 ? 1 : 2) : 3); } box(s, t - 17, f + 1, 1, 4); }, 0);
        for (let j = 0; j < 16; j++) { const w = Math.round(j * .62); p(s - w, t - 16 + j, 4); p(s + w, t - 16 + j, 4); if (j > 13) box(s + w + 1, t - 16 + j, f - 1, 1, j === 14 ? 4 : 1); } // gli orli
        for (let j = 4; j < 16; j++) { const w = Math.round((j - 4) * .42); box(s - w, t - 16 + j, w * 2 + 1, 1, 0); if (w > 1) { p(s - w, t - 16 + j, 2); p(s + w, t - 16 + j, 2); } } box(s, t - 12, 1, 3, 2); box(s - 1, t - 9, 3, 3, 6); p(s, t - 10, 3); for (const [i, j] of [[-3, -5], [2, -4], [0, -3], [-2, -2], [3, -2]]) p(s + i, t + j, 1); // l'interno, con la lampada appesa
        box(s + f, t - 21, 1, 4, 3); const sv = tic >> 3 & 1; box(s + f + 1, t - 21, 3, 1, 5); box(s + f + 1, t - 20, 2 + sv, 1, 5); // la bandierina
        const u = Math.round(L * .56), w = cima(u); box(u, w - 11, 1, 12, 3); box(u + 1, w - 11, 3, 1, 3); p(u + 3, w - 10, 3); conBordo(() => { box(u + 2, w - 9, 3, 4, 6); box(u + 2, w - 9, 3, 1, 4); }, 0); for (const [i, j] of [[0, -4], [6, -8], [6, -4], [3, -2]]) if ((tic >> 3) + i & 3) p(u + i + 1, w + j, 6); // una lanterna su un bastone
        sfuma(TERRA + 2, 1); telescopio(cima); alberello(3, 32, 11, 5); lucciole(); uccellino(Math.round(L * .64), cima(L * .68) + 1);
      } },
      { nome: 'Cupola', fuori: true, fondo(cima) {
        viaLattea(); cadente();
        for (let y = 18; y < TERRA; y++) { const a = Math.round(L * .44 - (58 - y) * .12), b = Math.round(L * 1.02 - (TERRA - y) * .1); for (let x = 0; x < a; x++) p(x, y, (x + (TERRA - y) * .12) % 15 < 1 ? 2 : 1); box(a, y, 2, 1, 3); box(a - 3, y, 1, 1, 2); for (let x = b; x < L; x++) p(x, y, x < b + 2 ? 3 : 1); } // la fessura aperta sul cielo
        box(0, 27, L * .44 - 3, 1, 2); box(0, 60, L, TERRA - 60, 1); for (let x = 2; x < L; x += 8) box(x, 60, 1, TERRA - 60, 3); box(0, 59, L, 1, 3); // la ringhiera
        box(0, 47, 9, 19, 2); box(0, 46, 11, 2, 3); for (let i = 0; i < 6; i++) box(1 + i % 3 * 3, 50 + (i > 2 ? 4 : 0), 2, 2, caso(i + (tic >> 3)) > .5 ? [6, 5, 4][i % 3] : 1); box(1, 36, 8, 9, 3); box(2, 37, 6, 7, 0); for (let i = 0; i < 6; i++) p(2 + i, 40 + Math.sin(i + tic * .2) * 2, 6); // i comandi
        box(0, TERRA, L, ALTA, 1); box(0, TERRA, L, 1, 3); sfuma(TERRA + 2, 1); telescopio(cima, true); uccellino(Math.round(L * .93), 59);
      } },
      { nome: 'Antenne', fuori: true, trama: 'sabbia', fondo(cima) {
        viaLattea(); cadente(); for (let x = 0; x < L; x++) { const y = Math.round(56 - Math.max(0, Math.min(6, 9 - Math.abs(x - L * .12) * .5), Math.min(5, 8 - Math.abs(x - L * .95) * .4))); box(x, y, 1, ALTA, 1); }
        const v = 1.9 + Math.sin(tic * .02) * .45; for (const [q, r, y] of [[.9, 5, 60], [.74, 7, 62], [.55, 9, 64]]) parabola(Math.round(L * q), y, r, v - (q - .72) * .6); // le tre antenne seguono l'astro
        const k = tic % 90; if (k < 24) for (let a = -4; a <= 4; a++) for (const r of [0, 7]) if (k - r > 6) p(L * .72 + Math.sin(a * .16) * (k - r) * 1.1 - (k - r) * .3, 40 + (k - r) * .9 * Math.cos(a * .16), 6); // il segnale che arriva
        box(0, TERRA, L, ALTA, 1); for (let x = 0; x < L; x++) p(x, TERRA, 2); figura(['..#..', '#.#..', '#.#.#', '###.#', '..###', '..#..', '..#..', '..#..'], 4, TERRA - 8, { '#': 2 }); sfuma(TERRA + 2, 1); telescopio(cima); lucciole();
      } },
      ORBITA,
    ],
  };
  // il cielo di Grafici, uguale in tutti i luoghi: «Ultimamente» la luna, «Magistrale» il pianeta, «In tutto» la galassia
  function cieloNotte() {
    box(0, 0, L, ALTA, 0); stelle(46);
    const gx = Math.round(L * .72), gy = 36, arriva = Math.max(0, 8 - (tic - (o.cambiato ?? -99))), dy = -arriva * 4;
    if (dati.insieme === 'In tutto') galassia((x, y, c) => { if (c > 0) p(x, y + dy, c); }, gx, gy, 27, 13, tic * .05, 0);
    else if (dati.insieme === 'Ultimamente') lunaGira(gx, gy + dy);
    else saturnoGira(gx, gy + dy);
    passaggi();
  }
  function orsa(ax = Math.round(L * .7), ay = 54) { ax = Math.round(ax); const punti = [[0, 0], [6, 2], [11, 1], [16, 3], [17, 7], [25, 6], [25, 2]]; punti.forEach(([x, y], i) => { const [a, b] = punti[i + 1] || punti[3]; for (let k = 0; k <= 8; k += 1) if (k & 1) p(ax + x + (a - x) * k / 8, ay + y + (b - y) * k / 8, 2); }); punti.forEach(([x, y]) => { p(ax + x, ay + y, 4); p(ax + x + 1, ay + y, 4); }); } // l'Orsa maggiore
  function cadente() { const s = tic % 150; if (s < 14) for (let i = 0; i < 10; i++) p(L * .3 + s * 4 - i * 2, 20 + s * 1.4 - i * .7, i < 3 ? 4 : i < 6 ? 6 : 3); }
  const lucciole = () => { for (let k = 0; k < 5; k++) if ((tic >> 3) + k * 3 & 3) p(L * (.4 + k * .13) + Math.sin(tic * .06 + k * 2) * 5, 60 + Math.cos(tic * .05 + k) * 3, 6); };
  function telescopio(cima, grande) { // l'oculare è all'altezza degli occhiali
    const t = Math.round(L * .2) + 13, y = cima(t + 6), n = grande ? 32 : 20, g = grande ? 1 : 0, cy = (i) => y - 14 - (i >> 1), corpo_ = n - 6;
    const colonna = (i, w, c) => { for (let j = 0; j < w; j++) p(t - 5 + i, cy(i) - (w >> 1) + j, typeof c === 'number' ? c : c[j === 0 ? 0 : j >= w - 2 + (w < 6 ? 1 : 0) ? 2 : 1]); };
    conBordo(() => {
      if (grande) { // la colonna di ferro, con il mozzo
        box(t + 3, y - 3, 15, 3, 2); box(t + 3, y - 3, 15, 1, 3); for (let k = 0; k < 13; k++) { const w = 6 + (k > 9 ? k - 9 : 0); box(t + 10 - (w >> 1), y - 15 + k, w, 1, 3); box(t + 10 - (w >> 1), y - 15 + k, 1, 1, 4); box(t + 10 + (w >> 1) - 2, y - 15 + k, 2, 1, 2); } for (const k of [5, 10, 15]) p(t + k, y - 2, 6);
      } else { // tre gambe con le punte chiare, la crociera e la testa d'ottone
        for (const a of [t + 6, t, t + 12]) { const z = cima(a); linea(t + 6, y - 13, a, z - 2, 2, a === t + 6 ? 2 : 3); box(a, z - 1, 2, 1, 4); } box(t + 4, y - 7, 6, 1, 2); box(t + 5, y - 18, 4, 3, 2); box(t + 4, y - 15, 6, 2, 3); box(t + 4, y - 15, 6, 1, 6);
      }
    }, 0);
    conBordo(() => {
      for (let i = 0; i < n; i++) { const h = i >= corpo_; // oculare, tubo del fuoco, tubo, paraluce
        if (i < 2) colonna(i, 5, 2); else if (i < 5 + g) colonna(i, 3, [4, 3, 2]); else if (i === 5 + g || i === corpo_ - 1) colonna(i, (h ? 7 : 5) + g * 2, 6); else if (h) colonna(i, 7 + g * 2, i === n - 1 ? 3 : 5); else colonna(i, 5 + g * 2, [4, 4, 2]); }
      const f = 7 + g * 2, l = grande ? 11 : 6; for (let i = 0; i < l; i++) box(t - 5 + f + i, cy(f + i) - 6 - g, 1, 2, i === 0 ? 2 : i > l - 3 ? 5 : 3); // il cercatore
      box(t - 5 + 3, cy(3) + 2, 2, 2, 6); // la manopola del fuoco
    }, 0);
    for (const i of grande ? [12, 20] : [10]) colonna(i, 5 + g * 2, 3); for (const i of [2, grande ? 8 : 4]) p(t - 5 + 7 + g * 2 + i, cy(7 + g * 2 + i) - 4 - g, 2); // le fasce del tubo e i piedini del cercatore
    for (let j = -2 - g; j <= 2 + g; j++) p(t - 5 + n - 1, cy(n - 1) + j, j < 0 ? 4 : 1); // la lente, con il riflesso
    if (grande) { conBordo(() => disco(t + 10, y - 17, 4, 3), 0); disco(t + 10, y - 17, 2, 6); p(t + 10, y - 17, 0); for (let k = 0; k < 8; k++) p(t + 10 + Math.round(Math.cos(k * Math.PI / 4) * 3.4), y - 17 + Math.round(Math.sin(k * Math.PI / 4) * 3.4), 2); } // il mozzo con l'ingranaggio
  }

  // ---- le quattro stanze: `sfondo` disegna, `agisci` muove il ragazzo, `soglia` è dove finisce l'arrivo
  const o = { x: 20, y: TERRA, sx: false, fa: 'cammina', t: 0, meta: 60 };
  let festa = 0;
  const salta = (a, y, alto = 11, durata = 12) => { o.volo = { x0: o.x, y0: o.y, x1: a, y1: y, alto, durata, t: 0 }; if (Math.abs(a - o.x) > 1) o.sx = a < o.x; };
  function inVolo() {
    const v = o.volo; if (!v) return false;
    const q = ++v.t / v.durata; o.x = v.x0 + (v.x1 - v.x0) * q; o.y = v.y0 + (v.y1 - v.y0) * q - 4 * v.alto * q * (1 - q);
    if (q >= 1) { o.x = v.x1; o.y = v.y1; o.volo = null; o.atterra = 2; }
    return true;
  }
  const SALTO = { gambe: 'salto', mani: [[-9, -15], [7, -16]] };
  const sottoBraccio = { dietro: ({ B }) => { B(-8, -11, 6, 7, 5); B(-8, -11, 1, 7, 4); }, mani: [[-6, -7], [4, -8]] };
  // il libro in mano, con la copertina rossa verso di noi: la pagina si alza e si volta
  const inMano = (giro) => ({ gambe: 'seduto', mani: [[3, -9], null], davanti: ({ B, linea, dita }) => { if (giro >= 0) { const h = 2 + Math.round(Math.sin(giro * Math.PI) * 5); B(Math.round(16 - giro * 10), -15 - h, 2, h + 1, 4); } B(5, -15, 14, 1, 4); B(5, -14, 14, 8, 5); B(11, -14, 2, 8, scuro ? 3 : 1); B(15, -12, 1, 5, 6); B(14, -11, 3, 3, 6); linea(1, -13, 5, -10, 2, 2, corpo.man); dita(5, -10); } });
  // il taccuino: la mano avanti lo regge, la matita corre
  const scrive = () => { const m = [0, 2, 4, 1, 3, 5][(tic >> 1) % 6], n = Math.max(1, Math.min(3, dati.aperte)), r = (tic >> 4) % n; return { guarda: [2, 1], mani: [[1, -7], null], davanti: ({ B, linea, dita }) => { B(5, -15, 10, 11, 4); B(5, -16, 10, 2, 1); for (let k = 0; k < n; k++) { B(6, -12 + k * 3, 1, 1, 5); B(8, -12 + k * 3, k === r ? 1 + m : 6, 1, 1); } linea(9 + m, -13 + r * 3, 12 + m, -18 + r * 3, 1, 1, 0); linea(2, -10, 9 + (m >> 1), -10 + r * 2, 2, 2, corpo.man); dita(9 + (m >> 1), -9 + r * 2); } }; };

  // ---- quale luogo si vede: quello scelto, oppure uno estratto a ogni ingresso nella scheda («A turno»)
  const scelti = {}, turno = {}, giri = carica('luoghi-turno', {}); // «A turno»: il primo luogo tre volte più di ognuno degli altri quattro, che girano in ordine
  function estrai() { delete scelti[scheda]; sceltaFase = 'adesso'; if (Math.random() < 3 / 7) { turno[scheda] = 0; return; } turno[scheda] = giri[scheda] = Math.max(0, giri[scheda] || 0) % (LUOGHI[scheda].length - 1) + 1; salva('luoghi-turno', giri); }
  let forzato = null; // una miniatura si disegna senza cambiare il luogo vero
  const quale = () => forzato ?? scelti[scheda] ?? turno[scheda] ?? 0;
  const luogo = () => LUOGHI[scheda][quale()] || LUOGHI[scheda][0];

  const luci = () => { const vista = luogo().vista; momento = vista ? (sceltaFase === 'adesso' ? oraVera()[0] : sceltaFase) : pagina ? 'notte' : 'giorno'; scuro = vista === 'fuori' ? momento === 'notte' : pagina || !!luogo().buio; vesti(); }; // `vista`: «fuori» se il cielo è tutta la scena, «finestra» se si vede da un vetro
  // ---- gli eventi: ogni tanto, scelti dal menu o toccando la scena. `dove` dice in quali momenti capitano da soli, `posa` muove l'omino, `dietro` e `davanti` disegnano attorno a lui.
  // k è lo scatto dell'evento; x, y il punto più alto della testa. Quelli con `attesa` succedono da un'altra parte della scena: lui se ne accorge, ci va e poi torna; `attesa` disegna quello che c'è lì finché non arriva (t scatti dall'inizio, a il punto, b il terreno).
  const contesto = () => (scheda === 'timer' ? STANZE.timer.stato() : scheda);
  const inPiedi = { davanti: null, gambe: 'fermo', mani: [[-6, -8], [4, -8]], guarda: [1, 0] }, suLeMani = { gambe: 'salto', mani: [[-9, -20], [7, -21]] };
  const allarme = (x, y) => { box(x + 8, y - 8, 2, 5, 5); box(x + 8, y - 2, 2, 2, 5); };
  const pianetino = (x, y, c, r = 2, cerchio = 0) => { disco(x, y, r, c); if (cerchio) for (let i = -r - 2; i <= r + 2; i++) p(x + i, y - Math.round(i / 3), cerchio); };
  const GAG = {
    uccello: { nome: 'Uccellino', dove: ['oggi', 'corsi', 'pronto', 'studio', 'pausa', 'grafici'], dura: 94, entra: 26, // un uccellino gli si posa in testa e canta
      attesa(t, a, b) { const u = Math.max(0, 26 - t); if (u) vola(a + 6 + u * 3, b - 8 - u * 1.6, true, luogo().casco); else { conBordo(() => figura(UCCELLO, a + 6, b - 8 - (t % 14 < 4 ? 2 : 0), piuma()), 0); if (luogo().casco) anello(a + 10, b - 5, 6, 4); if (t % 28 < 16) nota(a + 3 - (t % 28 >> 2), b - 13 - (t % 28 >> 2), scuro ? 4 : 0); } },
      posa: (k) => ({ ...inPiedi, guarda: k < 10 ? [2, 1] : [k >> 3 & 1 ? 2 : 0, -1], mani: k < 20 ? [[-6, -8], [8, -14]] : inPiedi.mani }),
      davanti(k, x, y) {
        if (k < 24) { const f = k / 24; return vola(x + 6 - f * 11 + Math.sin(f * Math.PI) * 6, y + 17 - f * 24, true, luogo().casco); }
        if (k > 70) return vola(x - 5 - (k - 70) * 3, y - 7 - (k - 70) * .4, true, luogo().casco);
        const su = k % 12 < 3 ? 2 : 0; conBordo(() => figura(UCCELLO, x - 5, y - 7 - su, piuma()), 0); if (luogo().casco) anello(x - 1, y - 4 - su, 6, 4);
        for (const d of [0, 14]) { const t = (k - 28 + d) % 28; if (k > 28) nota(x - 9 - t * .4, y - 8 - t * .4, scuro ? 4 : 0); }
      } },
    ufo: { nome: 'Ufo', dove: ['oggi', 'grafici', 'pronto'], dura: 108, entra: 27, salta: 27, // un disco volante lo solleva, lo guarda e lo rimette giù
      attesa(t, a) { figura(DISCO, a + Math.max(0, 26 - t) * 4 - 6, 19 + (tic >> 2 & 1), { ...metallo(), g: tic >> 1 & 1 ? 6 : 5 }); },
      posa: (k) => { const s = k < 34 || k > 84 ? 0 : Math.min(1, (k - 34) / 12, (84 - k) / 8); o.gag.su = Math.round(s * 9 + (s === 1 ? Math.sin(k * .5) * 1.5 : 0)); return k < 26 ? { ...inPiedi, guarda: [2, -1] } : s ? { ...inPiedi, ...suLeMani, gambe: k & 4 ? 'salto' : 'passoA' } : { ...inPiedi, guarda: [k & 8 ? 2 : 0, -1] }; },
      dietro(k, x) { if (k > 28 && k < 86) for (let y = 25; y < o.gag.y; y++) { const w = 5 + (y - 25) * .28; for (let i = -w; i <= w; i++) if ((Math.round(i) + y + tic) % 3 === 0 || Math.abs(i) > w - 1) p(x + i, y, 6); } },
      davanti(k, x) { const u = k < 26 ? x + (26 - k) * 4 : k > 90 ? x - (k - 90) * 5 : x; figura(DISCO, u - 6, 19 + (tic >> 2 & 1), { ...metallo(), g: tic >> 1 & 1 ? 6 : 5 }); } },
    pianeti: { nome: 'Giocoliere', dove: ['oggi', 'grafici', 'pronto'], dura: 104, entra: 20, prende: true, // fa il giocoliere con tre pianeti
      attesa(t, a, b) { [5, 6, scuro ? 3 : 2].forEach((c, n) => { const u = Math.max(0, t - n * 3), h = u < 10 ? (10 - u) ** 2 * .45 : u < 18 ? Math.sin((u - 10) / 8 * Math.PI) * 5 : 0; pianetino(a + 9 + n * 7 - 7, b - 3 - h, c, 2, n === 1 ? (scuro ? 4 : 0) : 0); }); },
      posa: (k) => { const a = k % 10 < 5; if (k > 94) return { ...inPiedi, guarda: [1, -1], mani: [[-9, -20], [7, -21]] }; return { ...inPiedi, guarda: [k % 20 < 10 ? 2 : 0, -1], mani: [[-10, a ? -13 : -10], [8, a ? -10 : -13]] }; },
      davanti(k, x, y) { for (let n = 0; n < 3; n++) { const t = ((k + n * 10) % 30) / 30, giro = t < .7 ? t / .7 : 1 - (t - .7) / .3, alto = t < .7 ? Math.sin(giro * Math.PI) * 26 : 0; const f = Math.min(1, k / 8), via = Math.max(0, k - 92) * 4; pianetino((x - 9 + giro * 18) * f + (x + 2 + n * 7) * (1 - f), (y + 11 - alto) * f + (y + 22) * (1 - f) - via, [5, 6, scuro ? 3 : 2][n], 2, n === 1 ? (scuro ? 4 : 0) : 0); } } },
    astronauta: { nome: 'Astronauta', dove: ['oggi', 'grafici', 'pronto'], dura: 122, entra: 40, // un amico in tuta scende con i razzetti: si caricano, saltano e si danno il cinque al volo, poi una capriola
      attesa(t, a, b) { const u = Math.max(0, 34 - t); astro(a + 27 + Math.sin(t * .25) * Math.min(4, u * .3), b - u * 1.9, [-9, t & 4 ? -17 : -14], u > 0); },
      posa(k) {
        const q = (k - 30) / 20, su = q > 0 && q < 1 ? Math.round(Math.sin(q * Math.PI) * 15) : k > 62 && k < 86 ? Math.round(Math.abs(Math.sin((k - 62) / 8 * Math.PI)) * 4) : 0; o.gag.su = su;
        if (k < 18) return { ...inPiedi, guarda: [2, 0], mani: [[-6, -8], [8, k & 4 ? -22 : -18]] };
        if (k < 30) return { ...inPiedi, guarda: [2, -1], giu: Math.min(2, (k - 18) >> 2), mani: [[-10, -6], [-4, -5]] }; // si carica
        if (k < 50) return { gambe: 'salto', guarda: [2, -1], mani: [[-9, -14], [9, k < 36 ? -14 - (k - 30) : -22]], ruota: k > 42 ? 3 - ((k - 43) >> 1) & 3 : 0 };
        return { ...inPiedi, ...(k < 62 ? { guarda: [2, 0], mani: [[-10, -6], [8, -7]], giu: k < 54 ? 1 : 0 } : k < 88 ? { mani: [[-9, -21], [7, -22]], gambe: su ? 'salto' : 'fermo' } : { guarda: [2, -1], mani: [[-6, -8], [8, k & 4 ? -22 : -18]] }) };
      },
      davanti(k, x) {
        const b = o.gag.y, q = Math.min(1, Math.max(0, (k - 30) / 20)), arco = Math.sin(q * Math.PI), via = k > 90 ? (k - 90) ** 1.5 * .35 : 0, su = via || arco * 20 || (k > 62 && k < 86 ? Math.abs(Math.cos((k - 62) / 8 * Math.PI)) * 4 * Math.min(1, (k - 62) / 6, (86 - k) / 6) : 0);
        astro(x + 27 - arco * 11, b - su, k < 18 || k > 88 ? [-9, k & 4 ? -17 : -14] : k < 30 ? [-3, -4] : k < 46 ? [-7, -17] : k < 62 ? [-7, -8] : [-8, -18], (k > 30 && k < 44) || k > 90);
        if (k > 38 && k < 50) { const e = 2 + (k - 38) * .9; for (let s = 0; s < 10; s++) { const w = s & 1 ? 1 : 1.5; box(x + 10 + Math.cos(s * .628) * e * w, b - 37 + Math.sin(s * .628) * e * w, 2, 2, s & 1 ? 6 : 5); } } // lo schiocco
      } },
    foglio: { nome: 'Aeroplanino', dove: ['oggi', 'pronto'], dura: 92, entra: 30, prende: true, // l'aeroplanino di carta fa il giro e gli torna in testa
      attesa(t, a, b) { const u = Math.max(0, 30 - t); figura(volta(FOGLIO), a + 6 + u * 3, b - 6 - u * .9 - Math.sin(u * .4) * 2, { m: scuro ? 4 : 2, n: scuro ? 3 : 1 }); },
      fine: (x) => voli.push({ tipo: 'foglio', x: x - 14, y: o.y - 4, vx: -1.8, vy: -.5, sopra: true }),
      posa: (k) => (k < 8 ? { ...inPiedi, mani: [[-6, -8], [-6 + k, -21]] } : k < 14 ? { ...inPiedi, mani: [[-6, -8], [11, -15]] } : k < 62 ? { ...inPiedi, guarda: [2, -1] } : k < 76 ? { ...inPiedi, chiusi: true, giu: k < 66 ? 1 : 0, mani: [[-8, -21], [4, -8]] } : { ...inPiedi, guarda: [0, 0], mani: [[-9, -14], [7, -14]] }),
      davanti(k, x, y) {
        const t = { m: scuro ? 4 : 2, n: scuro ? 3 : 1 }; if (k < 8) return figura(FOGLIO, x - 4 + k, y - 1, t);
        const giro = L + 24; if (k < 62) { const q = (k - 8) / 54, u = x + 8 + q * giro, i = u > L + 6 ? u - giro - 14 : u; return figura(FOGLIO, i, y - 2 - Math.sin(q * Math.PI * 2) * 9, t); }
        figura(volta(FOGLIO), x - 13 - (k - 62) * .3, y + 2 + (k - 62) * .75, t); if (k < 74) for (let s = 0; s < 3; s++) { const a = k * .5 + s * 2.1; box(x + Math.cos(a) * 9, y - 3 + Math.sin(a) * 3, 2, 2, 6); }
      } },
    alieno: { nome: 'Alieno', dove: ['corsi'], dura: 120, // gioca agli alieni sul computer, finché uno esce dallo schermo
      posa: (k) => (k > 74 && k < 96 ? { gambe: 'seduto', digita: false, guarda: [2, -1], mani: [[-9, -20], [7, -21]] } : { guarda: [2, 0], mani: [[20 + k % 3, -16 - (k >> 1 & 1) * 3], [12 + (k >> 1) % 3, -13 - (k & 1) * 3]] }),
      schermo(k, x, y) {
        if (k > 96) { scritta('VINTO', x + 3, y + 6, tic & 4 ? 6 : 4); return; }
        const d = Math.abs((k >> 2) % 8 - 4); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) if ((k < 74 || i + r * 3 !== 4) && caso(i + r * 3 + 2) > k / 110) figura(['b.b.b', 'bbbbb', 'b.b.b'], x + 3 + i * 6 + d, y + 3 + r * 4 + (k >> 5), { b: r ? 3 : 6 });
        const n = x + 5 + Math.abs(k % 28 - 14); box(n, y + 14, 4, 1, 4); box(n + 1, y + 13, 1, 1, 4); box(n + 1, y + 12 - k * 2 % 9, 1, 2, 5);
      },
      davanti(k, x, y, m) { if (k > 72 && k < 98) { const s = Math.min(9, (k - 72) * 1.5, (98 - k) * 1.5), a = m + 18, b = 32 - s; figura(ALIENO.slice(0, Math.ceil(s)), a + (k >> 2 & 1), b, { a: scuro ? 3 : 2, w: 4, o: 0 }); if (k > 80 && k < 92) box(a + 10 + (k >> 1 & 1), b + 1, 1, 4, scuro ? 3 : 2); allarme(x, y); } } },
    girotondo: { nome: 'Girotondo', dove: ['corsi'], dura: 66, // un giro sulla sedia, poi gli gira la testa
      posa: (k) => (k < 38 ? { gambe: 'seduto', digita: false, gira: k >> 1 & 1, mani: [[-10, -19], [8, -20]] } : { gambe: 'seduto', digita: false, chiusi: true, giu: k >> 2 & 1, mani: [[-6, -12], [4, -12]] }),
      davanti(k, x, y) { if (k >= 38) for (let s = 0; s < 4; s++) { const a = k * .3 + s * 1.57; if (s & 1) pianetino(x + Math.cos(a) * 10, y + Math.sin(a) * 3, 6, 1); else box(x + Math.cos(a) * 10, y + Math.sin(a) * 3, 2, 2, 5); } else for (const i of [-11, 10]) for (let j = 0; j < 3; j++) box(x + i, y + 4 + j * 5, 2, 1, scuro ? 3 : 2); } },
    pisolino: { nome: 'Pisolino', dove: ['corsi', 'studio'], dura: 104, // si addormenta, poi si sveglia di colpo
      posa: (k) => (k < 78 ? { chiusi: true, giu: 1 + (k > 10 ? 1 : 0), ...(scheda === 'timer' ? { alTavolo: [-1, undefined] } : { mani: [[22, -13], [13, -13]], dorme: true }) } : { guarda: [k >> 2 & 1 ? 2 : 0, 0], giu: 0 }),
      davanti(k, x, y) { if (k < 78) for (const d of [0, 13, 26]) { const t = (k + d) % 39; if (k + d > 26) scritta('Z', x + 7 + t * .35, y - 2 - t * .5, t > 28 ? (scuro ? 2 : 3) : scuro ? 4 : 1); } else if (k < 94) allarme(x, y); } },
    sistema: { nome: 'Pianeti', dove: ['studio'], dura: 104, // dal libro esce un sistema solare che gli gira attorno alla testa
      posa: (k) => ({ alTavolo: [-1, undefined], guarda: [[0, 1, 2, 1][k >> 3 & 3], -1], giu: 1 }),
      pianeti(k, x, y, fronte) { const s = Math.min(1, k / 16, (104 - k) / 14); [[5, 13, 0], [6, 17, 2.4], [scuro ? 3 : 2, 20, 4.4]].forEach(([c, r, da], n) => { const a = k * (.16 - n * .03) + da; if (Math.sin(a) > 0 === fronte) pianetino(x + Math.cos(a) * r * s, y + 5 + Math.sin(a) * 4 + (1 - s) * 16, c, 2 - (n === 0 ? 1 : 0), n === 1 ? (scuro ? 4 : 0) : 0); }); if (fronte) for (let i = 0; i < 7; i++) { const t = (k + i * 6) % 40; if (k < 90) p(x - 9 + i * 3 + Math.sin(t * .3 + i), y + 20 - t * .8, t & 2 ? 6 : scuro ? 4 : 5); } },
      dietro(k, x, y) { this.pianeti(k, x, y, false); }, davanti(k, x, y) { this.pianeti(k, x, y, true); } },
    saturno: { nome: 'Saturno', dove: ['pausa'], dura: 88, // il fumo della tazza diventa Saturno
      posa: (k) => ({ ...STANZE.timer.sorseggia(20), fuma: false, guarda: [2, -1] }),
      davanti(k, x, y) { const t = k / 88, a = x + 10 * STANZE.timer.posto().v + Math.sin(k * .12) * 3, b = y + 14 - t * 32; if (k < 78) { const r = Math.min(4, k >> 3), c = scuro ? 4 : 2; disco(a, b, r, 6); if (r > 1) for (let i = -r - 4; i <= r + 4; i++) if (Math.abs(i) > r - 1 || i & 1) p(a + i, b - Math.round(i / 3), c); } else for (let s = 0; s < 8; s++) p(a + Math.cos(s * .8) * (k - 74), b + Math.sin(s * .8) * (k - 74), 6); } },
    cuffie: { nome: 'Cuffie', dove: ['pausa', 'corsi'], dura: 100, // musica in cuffia: tiene il tempo con la testa
      posa: (k) => ({ ...(scheda === 'timer' ? { ...STANZE.timer.sorseggia(20), fuma: false } : {}), giu: k >> 2 & 1, chiusi: k % 32 > 20 }),
      davanti(k, x, y) { const c = scuro ? 4 : 0; box(x - 5, y - 2, 11, 1, c); for (const i of [-6, 6]) box(x + i, y - 1, 1, 2, c); for (const i of [-7, 7]) box(x + i, y + 1, 1, 5, c); box(x - 8, y + 6, 3, 5, 5); box(x + 6, y + 6, 3, 5, 5); for (const [d, v] of [[0, -1], [12, 1], [24, -1]]) { const t = (k + d) % 36; nota(x + v * (11 + t * .25), y + 4 - t * .55, scuro ? 4 : 1); } } },
    stella: { nome: 'Stella', dove: ['grafici', 'oggi'], dura: 96, entra: 18, prende: true, // raccoglie una stella caduta e la rimanda su
      astro(a, b) { box(a - 1, b - 3, 3, 7, 6); box(a - 3, b - 1, 7, 3, 6); p(a, b, 5); const r = 6 + (tic >> 1 & 1); for (let s = 0; s < 8; s++) if (s + (tic >> 1) & 1) p(a + Math.cos(s * .785) * r, b + Math.sin(s * .785) * r, scuro ? 4 : 5); },
      attesa(t, a, b) { const u = Math.max(0, 16 - t); if (u) for (let k = 1; k < 9; k++) p(a + 10 + u * 3 + k * 2, b - 4 - u * 3 - k * 2, k & 1 ? 6 : 5); this.astro(a + 10 + u * 3, b - 4 - u * 3); },
      posa: (k) => (k < 24 ? { ...inPiedi, guarda: [2, k < 12 ? 1 : 0], mani: [[-6, -8], [9, -5 - Math.round(k * .4)]] } : k < 70 ? { ...inPiedi, guarda: [2, k >> 3 & 1 ? 1 : 0], mani: [[3, -13], [9, -14]] } : { ...inPiedi, guarda: [2, -1], mani: [[-6, -8], [9, -23]] }),
      davanti(k, x, y) { this.astro(...(k < 24 ? [x + 10 + k / 24, y + 21 - k * .62] : k < 70 ? [x + 11, y + 6 + (k >> 2 & 1)] : [x + 11 + (k - 70), y + 2 - (k - 70) * 2.4])); } },
    occhio: { nome: 'Alieno', dove: ['grafici'], dura: 96, // guarda nel telescopio e dall'altra parte c'è qualcuno
      posa: (k) => (k < 30 ? { ...inPiedi, guarda: [2, 0], mani: [[-6, -8], [10, -12]] } : k < 48 ? { ...inPiedi, ...suLeMani } : { ...inPiedi, guarda: [2, 0], mani: [[-6, -8], [9, k & 4 ? -22 : -19]] }),
      davanti(k, x, y) { const grande = luogo().nome === 'Cupola', a = Math.round(L * .2) + (grande ? 33 : 20), b = luogo_cima(Math.round(L * .2) + 17) - (grande ? 31 : 24); if (k > 14 && k < 88) { const s = Math.min(8, k - 14, 88 - k); figura(ALIENO.slice(0, s), a + (k > 48 ? k >> 2 & 1 : 0), b - s, { a: 3, w: 4, o: k % 24 < 3 ? 4 : 0 }); if (k > 48) box(a + 10, b - s + (k >> 1 & 1), 1, 4, 3); } if (k > 29 && k < 46) allarme(x, y); } },
    capriola: { nome: 'Capriola', dove: ['oggi', 'grafici'], casco: true, dura: 60, // senza peso, si rigira a mezz'aria
      posa: (k) => { o.gag.su = Math.round(Math.sin(k / 60 * Math.PI) * 13); return { ...inPiedi, gambe: 'salto', mani: [[-10, -14], [8, -15]], ruota: k > 10 && k < 50 ? (k - 10) / 5 & 3 : 0 }; } },
  };
  // quello che attraversa la scena: lui gli corre dietro e saluta; alle paperelle si mette in coda
  for (const [tipo, nome, soloFuori] of [['papere', 'Paperelle'], ['razzo', 'Razzo'], ['satellite', 'Satellite', true], ['cometa', 'Cometa', true]]) GAG[tipo] = { nome, dove: soloFuori ? ['oggi', 'grafici'] : ['oggi', 'grafici', 'pronto'], soloFuori, segue: tipo };
  const luogo_cima = (x) => (luogo().cima ? luogo().cima(x) : TERRA);
  let ultima = '';
  const va = (g) => !!(g.attesa || g.segue), siPuo = (n, c) => { const g = GAG[n]; return (va(g) || g.dove.includes(c)) && !(g.casco && !luogo().casco) && !(g.soloFuori && !luogo().fuori); };
  const terra = (x) => (scheda === 'grafici' ? luogo_cima(x) - (luogo().casco ? 3 : 0) : TERRA);
  // un evento ogni 30 secondi circa (gaussiana, deviazione standard 10), da un inizio all'altro; mai prima che finisca quello in corso
  const attesaEvento = () => Math.round((30 + 10 * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())) * 1000 / 83);
  const chiudiGag = () => { if (o.gag && o.gag.fase === 'qui' && !o.volo) o.y = o.gag.y; o.gag = null; segnaEvento(); };
  const scegliGag = (c) => { const buone = Object.keys(GAG).filter((n) => GAG[n].dove.includes(c) && siPuo(n, c)); return ultima = pesca(buone.filter((n) => n !== ultima)) || buone[0]; }; // mai due volte di fila la stessa
  function avviaGag(nome, c) {
    const g = GAG[nome]; o.richiesta = null; o.primo = false; o.gagA = tic + attesaEvento(); o.gag = { nome, da: tic, c, y: o.y, su: 0, fase: va(g) ? 'nota' : 'qui' };
    if (!va(g)) o.sx = false; else {
      const fine = Math.min(limite() - 2, L - 26) - (nome === 'astronauta' ? 18 : 0), seduto = c === 'studio' || c === 'pausa';
      o.gag.a = Math.round(seduto ? (fine - o.x >= 30 ? Math.min(fine, o.x + 36) : Math.max(16, o.x - 46)) : Math.min(fine, o.x < L * .5 ? Math.max(o.x + 26, L * (.6 + Math.random() * .14)) : L * (.2 + Math.random() * .1)));
      if (g.segue === 'papere') voli = [o.gag.cosa = { tipo: 'papere', x: -12, y: 30, vx: 1.3, vy: 0, sopra: true }]; else if (g.segue) { const destra = g.segue === 'razzo' || o.x > L * .5; o.gag.cosa = { tipo: g.segue, x: destra ? -20 : L + 6, y: 21 + Math.random() * 4, vx: destra ? 1.2 : -1.2, vy: 0 }; voli = [o.gag.cosa]; }
    }
    segnaEvento();
  }
  const alPosto = (c) => ((c !== 'studio' && c !== 'pausa') || STANZE.timer.seduto()) && o.x > 14 && o.x < L - 14;
  const casa = (c) => (c === 'grafici' ? Math.round(L * .2) : c === 'corsi' ? Math.round(L * .5) - 25 : c === 'studio' || c === 'pausa' ? STANZE.timer.posto().x : undefined); // dove torna; in Oggi e a timer fermo va a zonzo
  function salto(verso, meta) { // in Oggi, se c'è l'ostacolo in mezzo, lo salta
    const panca = osta() + 8, h = luogo().casco ? 1.5 : 1, davanti = (panca - o.x) * verso;
    if (scheda !== 'oggi' || davanti <= 15 || davanti >= 18 || (meta - panca) * verso <= 0) return false;
    salta(panca + verso * 17, TERRA, 13 * h, 15 * h); return true;
  }
  function passo(meta) { // un passo verso la meta: parte e si ferma piano
    const d = meta - o.x, verso = Math.sign(d); o.sx = verso < 0; if (salto(verso, meta)) return SALTO;
    o.x += verso * Math.min(Math.abs(d), Math.max(1, Math.min(2, Math.abs(d) / 5))); o.y = terra(o.x) - (tic >> 1 & 1);
    const k = tic >> 1 & 3, b = [4, 0, -4, 0][k]; return { gambe: 'passo' + 'ABCD'[k], guarda: [2, 0], mani: [[-6 - b, -8], [4 + b, -8]] };
  }
  function evento(st, c) { // si accorge, va, succede, torna
    const e = o.gag, g = GAG[e.nome], t = tic - e.da, h = casa(c), seduto = c === 'corsi' || c === 'studio' || c === 'pausa';
    if (e.fase === 'qui') {
      if (festa || t >= g.dura) { chiudiGag(); return null; }
      const posa = { ...st.fermo(), ...g.posa(t) }; o.y = e.y - e.su; if (posa.gira !== undefined) posa.sx = !!posa.gira; return { ...posa, gag: [g, t] };
    }
    const attesa = () => { if (g.attesa) g.attesa(t, e.a, terra(e.a)); }, dove = g.segue ? e.cosa.x + 5 : e.a, lato = dove < o.x ? -1 : 1;
    if (inVolo()) return { ...SALTO, attesa: e.fase === 'torna' ? null : attesa };
    const suo = seduto && (c === 'corsi' ? o.x === h : STANZE.timer.seduto()), largo = !seduto ? 0 : c === 'corsi' ? 22 : STANZE.timer.posto().q.esce || 20; // è davvero al suo posto, non già in giro; `largo` è quanto si scosta per alzarsi
    if (e.fase === 'nota') { // un punto esclamativo, poi si alza
      if (t < 12) { const posa = { ...(suo ? st.fermo() : inPiedi), guarda: [suo || lato > 0 ? 2 : 0, -1], attesa, avviso: true }; if (!suo) { o.sx = lato < 0; o.y = terra(o.x); posa.guarda = [2, -1]; } return posa; }
      e.fase = 'va'; o.fa = ''; if (suo) { const meta = o.x + lato * largo; salta(meta < 12 || meta > limite() ? o.x - lato * largo : meta, TERRA, 9, 12); return { ...SALTO, attesa }; }
    }
    if (e.fase === 'va' && g.segue) { // gli corre dietro e saluta finché non esce
      if (!voli.includes(e.cosa)) { e.fase = 'torna'; return passo(o.x); }
      if (g.segue === 'papere') { // le lascia passare, poi in fila anche lui, con le ali
        const meta = Math.min(limite(), e.cosa.x - 44); if (meta - o.x > 1) { const posa = passo(meta), a = tic >> 1 & 1; return posa === SALTO ? posa : { ...posa, guarda: [2, 1], giu: a, mani: [[-10, a ? -11 : -9], [8, a ? -9 : -11]] }; }
        o.y = terra(o.x); const passate = e.cosa.x > o.x; o.sx = !passate; return { ...inPiedi, guarda: [2, 1], mani: passate && o.x > limite() - 3 ? [[-6, -8], [8, tic & 4 ? -22 : -18]] : inPiedi.mani };
      }
      const fine = limite(), meta = Math.max(12, Math.min(fine, dove));
      const posa = Math.abs(meta - o.x) > 3 ? passo(meta) : (o.y = terra(o.x), o.sx = e.cosa.vx < 0, { ...inPiedi }); return posa === SALTO ? posa : { ...posa, guarda: [2, -1], mani: [posa.mani[0], [8, tic & 4 ? -23 : -19]] };
    }
    if (e.fase === 'va') {
      if (Math.abs(e.a - o.x) >= 1) return { ...passo(e.a), attesa };
      o.x = e.a; o.sx = false; o.y = terra(o.x); if (t < g.entra) return { ...inPiedi, guarda: [2, 0], attesa };
      e.fase = g.prende ? 'prende' : 'li'; e.da2 = tic - (g.prende ? 0 : g.salta || 0);
    }
    if (e.fase === 'prende') { if (tic - e.da2 < 7) return { ...inPiedi, guarda: [2, 1], giu: 2, mani: [[-6, -7], [9, -4]], attesa }; e.fase = 'li'; e.da2 = tic; }
    if (e.fase === 'li') {
      const k = tic - e.da2; if (k < g.dura) { e.y = terra(o.x); const posa = g.posa(k); o.y = e.y - e.su; return { ...posa, gag: [g, k] }; }
      if (g.fine) g.fine(o.x); e.fase = 'torna'; o.y = terra(o.x);
    }
    if (h === undefined) { chiudiGag(); o.fa = 'cammina'; return null; }
    const lontano = Math.abs(o.x - h), via = largo, meta = h + Math.sign(o.x - h) * via;
    if (Math.abs(o.x - meta) >= 1 && lontano > via) return passo(meta);
    o.sx = false; o.y = seduto ? TERRA : terra(h); if (c === 'corsi') salta(h, TERRA, 9, 11); chiudiGag(); return null; // alla scrivania e in poltrona ci risale da solo
  }

  // ---- l'arrivo: cambiata scheda o luogo, entra da sinistra. Un modo diverso ogni volta.
  const MODI = ['corsa', 'uccelli', 'pianeta', 'razzo', 'capriola']; let modo = 0;
  function parti(st) { voli = []; st.entra(); o.gag = o.richiesta = null; o.gagA = tic + 145; o.primo = true; o.volo = null; o.arrivo = { modo: MODI[modo++ % MODI.length], a: st.soglia() }; o.x = -9; o.y = TERRA; o.sx = false; }
  function arriva(st) {
    const { modo: come, a } = o.arrivo, q = Math.min(1, Math.max(0, (o.x + 9) / (a + 9))), y = scheda === 'grafici' ? luogo_cima(Math.max(0, o.x)) : TERRA;
    if (o.x >= a) {
      if (come === 'razzo') voli.push({ tipo: come, x: o.x - 7, y: o.y - 7, vx: 3.5, vy: -.9, sopra: true });
      if (come === 'pianeta') voli.push({ tipo: come, x: o.x, y: 30, vx: 2.6, vy: 0, cade: 0, sopra: true });
      if (come === 'uccelli') for (const i of [-12, 4]) voli.push({ tipo: 'uccello', x: o.x + i, y: o.y - 34, vx: 2.2, vy: -.6, sopra: true });
      o.arrivo = null; if (come !== 'pianeta') o.y = y; st.arrivato(); if (come === 'pianeta' && (scheda === 'oggi' || scheda === 'grafici')) salta(o.x, terra(o.x), 3, 7); return inVolo() ? SALTO : st.agisci();
    }
    o.x = Math.min(a, o.x + 3); const k = tic & 3, b = [5, 0, -5, 0][k];
    if (come === 'pianeta') { o.y = y - 15; return { gambe: 'passo' + 'ABCD'[k], mani: [[-11, k & 2 ? -15 : -12], [9, k & 2 ? -12 : -15]], sottoPiedi: () => pianeta(o.x, y) }; } // in equilibrio su un pianeta che rotola
    if (come === 'razzo') { o.y = y - 6 - Math.round(Math.sin(q * Math.PI) * 6) - Math.round((1 - q) * 6); return { gambe: 'seduto', mani: [[-9, -19], [6, -9]], sottoPiedi: () => missile(o.x - 7, o.y - 7) }; }
    if (come === 'uccelli') { o.y = y - Math.round((1 - q) * 12); return { gambe: k & 2 ? 'salto' : 'passoA', guarda: [1, -1], mani: [[-10, -24], [8, -25]], sottoPiedi: () => { for (const i of [-15, 5]) vola(o.x + i, o.y - 33, false, luogo().casco); } }; }
    if (come === 'capriola') { o.y = y - 2; return { gambe: 'salto', mani: [[-8, -12], [6, -12]], ruota: tic >> 1 & 3 }; }
    o.y = y - (k & 1); return { gambe: 'passo' + 'ABCD'[k], mani: [[-6 - b, -10], [4 + b, -10]], sottoPiedi: () => { for (let n = 1; n < 4; n++) box(o.x - 6 - n * 4, y - 2 - (tic + n & 1) * 2, 4 - n, 4 - n, scuro ? 2 : 3); } };
  }
  function muovi(st) {
    const c = contesto();
    if (o.arrivo) return arriva(st);
    if (o.gag && o.gag.c !== c) chiudiGag();
    if (o.gag && o.richiesta && !o.volo) { if (va(GAG[o.gag.nome]) && !va(GAG[o.richiesta]) && casa(c) !== undefined) o.gag.fase = 'torna'; else { const { su, y } = o.gag, qui = o.y; chiudiGag(); if (su > 2) { o.y = qui; salta(o.x, y, 0, 6); } } } // cambio a metà: se il nuovo evento è al suo posto, prima ci torna; se è per aria, prima scende
    if (!o.gag && !o.volo && (o.richiesta || (tic >= o.gagA && !festa))) {
      if (ultima && !o.primo && !o.richiesta && alPosto(c) && Math.random() < .2) { lancio(); o.gagA = tic + attesaEvento(); return st.agisci(); } // una volta su cinque passa solo qualcosa in cielo, mai la prima
      const nome = o.richiesta || (alPosto(c) && scegliGag(c)); if (nome && !siPuo(nome, c)) o.richiesta = null; else if (nome && (va(GAG[nome]) || alPosto(c))) avviaGag(nome, c);
    }
    return (o.gag && evento(st, c)) || st.agisci();
  }

  const STANZE = {
    oggi: {
      entra() { Object.assign(o, { x: L * .24, y: TERRA, sx: false, fa: 'cammina', t: 0, meta: L * .56, volo: null }); },
      soglia: () => L * .28, arrivato() { o.fa = 'cammina'; o.meta = L * (luogo().sosta || .6); },
      sfondo() {
        luogo().fondo();
        for (let k = 0; k < 10; k++) { const x = Math.round(L * .06 + ((k * 3 + 5) % 10) * L * .095), su = k < dati.fatte; box(x, TERRA - (su ? 7 : 3), 1, su ? 7 : 3, scuro ? 3 : 1); if (su) { box(x - 2, TERRA - 10, 5, 3, 5); box(x - 1, TERRA - 11, 3, 5, 5); p(x, TERRA - 9, 6); p(x + 1, TERRA - 4, 3); } else p(x + 1, TERRA - 3, 3); } // ogni task fatta oggi è un germoglio che fiorisce, anche sulla Luna
      },
      agisci() {
        const panca = osta() + 8, h = luogo().casco ? 1.5 : 1; // la salta quando ci arriva; sulla Luna va più in alto e più piano
        if (inVolo()) return SALTO;
        if (o.fa === 'scrive') { if (--o.t < 0) { o.fa = 'cammina'; o.meta = 12 + Math.random() * (L - 24); o.sx = o.meta < o.x; salta(o.x, TERRA, 7, 8); } return scrive(); }
        if (festa) { festa = 0; salta(o.x, TERRA, 12 * h, 13 * h); return SALTO; }
        const verso = o.meta > o.x ? 1 : -1; o.sx = verso < 0;
        const davanti = (panca - o.x) * verso;
        if (davanti > 15 && davanti < 18 && (o.meta - panca) * verso > 0) { salta(panca + verso * 17, TERRA, 13 * h, 15 * h); return SALTO; }
        if (Math.abs(o.meta - o.x) < 2) { o.fa = 'scrive'; o.t = 46 + Math.random() * 30; return scrive(); }
        o.x += verso; o.y = TERRA - (tic >> 1 & 1); // cammina saltellando
        const k = tic >> 1 & 3, b = [4, 0, -4, 0][k];
        return { gambe: 'passo' + 'ABCD'[k], mani: [[-6 - b, -8], [4 + b, -8]] };
      },
      fermo: scrive,
    },
    corsi: {
      entra() { Object.assign(o, { x: Math.round(L * .5) - 25, y: TERRA, sx: false, volo: null, t: 90 }); },
      soglia: () => Math.round(L * .5) - 46, arrivato() { salta(Math.round(L * .5) - 25, TERRA, 10, 11); },
      sfondo() {
        const m = Math.round(L * .5), ombra = scuro ? 2 : 1;
        box(0, 0, L, ALTA, tenui()[0]); luogo().fondo(m); passaggi(); pavimento(); if (luogo().tappeto) tappeto(m + 6, luogo().tappeto);
        box(m - 32, TERRA - 6, 14, 2, ombra); box(m - 32, TERRA - 19, 2, 14, ombra); box(m - 31, TERRA - 4, 2, 4, ombra); box(m - 21, TERRA - 4, 2, 4, ombra); // la sedia
      },
      scrivania() {
        const m = Math.round(L * .5), [piano, ombra] = scuro ? [3, 2] : [2, 1];
        const d = m - 17, t = TERRA - 15; // il tavolo visto un po' dall'alto, così la tastiera si vede tutta
        box(d, t, 54, 8, piano); box(d, t + 8, 54, 2, ombra); box(d + 3, t + 10, 3, 5, ombra); box(d + 48, t + 10, 3, 5, ombra);
        const cx = d + 27, cy = t - 19, aperto = dati.corso;
        box(cx + 9, t - 1, 8, 4, 0); box(cx + 5, t + 2, 16, 2, 0); box(cx, cy, 26, 19, 0); box(cx + 1, cy + 1, 24, 17, scuro ? 2 : 3); box(cx + 2, cy + 2, 22, 14, 0); p(cx + 21, cy + 17, aperto ? 6 : 5); p(cx + 22, cy + 17, aperto ? 6 : 5);
        const s = aperto && { Matematica: 'matematica', 'Fisica classica': 'classica', 'Fisica moderna': 'moderna', 'Astrofisica e cosmologia': 'astro', Informatica: 'informatica', 'Tesi e tirocinio': 'tesi' }[aperto.categoria];
        const scrive_ = o.scrive; if (scrive_) o.tasti = (o.tasti || 0) + 1; const battute = (o.tasti || 0) >> 2; // se si allontana o dorme, tastiera e schermo si fermano
        const g_ = o.gag && !forzato && GAG[o.gag.nome].schermo; if (g_) g_(tic - o.gag.da, cx, cy); else if (o.testo && tic < o.finoA) { const t = o.testo.slice(-10); scritta(t.slice(0, 5), cx + 3, cy + 3, 4); scritta(t.slice(5), cx + 3, cy + 10, 4); if (tic & 4) box(cx + 3 + (t.length % 5) * 4, cy + (t.length < 5 ? 3 : 10), 1, 5, 6); } else { // quello che scrivi nei campi compare sullo schermo
        const largo = s ? 7 : 18, x0 = cx + (s ? 15 : 4); if (s) segno(s, cx + 3, cy + 8 - (SEGNI[s].length >> 1), 6); // il simbolo del corso aperto
        const g = Math.floor(battute / largo); // ogni battuta sulla tastiera è un segno in più sullo schermo
        for (let r = 0; r < 5; r++) { const n = g + r, fine = 3 + Math.floor(caso(n) * (largo - 3)), w = r === 4 ? battute % largo : fine; for (let i = 0; i < w; i++) if ((i + n) % 5) p(x0 + i, cy + 3 + r * 2, r === 4 ? 4 : 3); if (r === 4 && tic & 4) p(x0 + w, cy + 11, 6); }
        if (s) { box(cx + 3, cy + 14, 20, 1, 1); box(cx + 3, cy + 14, Math.round(20 * dati.corso.fatte), 1, 6); } } // le task fatte del corso
        const kx = d + 3, ky = t; box(kx - 1, ky, 23, 8, 0); box(kx, ky + 1, 21, 6, scuro ? 1 : 1); // la tastiera, con i tasti
        for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) box(kx + 1 + i * 3 - (r === 1 ? 1 : 0), ky + 1 + r * 2, 2, 1, 4);
        if (!scrive_) return;
        const tasto = Math.floor(caso(battute) * 7); box(kx + 1 + tasto * 3, ky + 1 + battute % 3 * 2, 2, 1, 6);
        const f = tic % 12 / 12; figura(LETTERE[tic < o.finoA && LETTERE[o.testo.at(-1)] ? o.testo.at(-1) : 'STUDIAMO'[Math.floor(tic / 12) % 8]], kx + 14 + f * 12, ky - 5 - Math.sin(f * Math.PI) * 12, { '#': scuro ? 6 : 1 }); // le lettere volano verso lo schermo
      },
      agisci() { o.x = Math.round(L * .5) - 25; if (inVolo()) return { gambe: 'seduto', mani: [[-9, -20], [7, -21]] }; o.y = TERRA; if (festa) { festa = 0; salta(o.x, TERRA, 5, 8); } return this.fermo(); },
      fermo() { const b = tic >> 2 & 1, k = Math.floor(caso(tic >> 2) * 4); return { gambe: 'seduto', digita: true, guarda: tic % 40 < 12 ? [2, 1] : [2, 0], mani: [[21 + k, -16 - (b ? 0 : 3)], [12 + k, -13 - (b ? 3 : 0)]] }; },
    },
    timer: {
      soglia() { const { q, x } = this.posto(); return this.stato() === 'pronto' ? this.giro()[0] : Math.max(6, x - (q.soglia || 26)); }, arrivato() { if (this.stato() === 'pronto') o.x = this.giro()[0]; },
      stato() { return !timer ? 'pronto' : document.getElementById('t-vivo').dataset.fase === 'pausa' ? 'pausa' : 'studio'; },
      posto() { const l = luogo(), q = this.stato() === 'pausa' ? l.pausa : l.studio, m = Math.round(L / 2); return { q, m, x: q.x(m), y: q.y ?? TERRA, v: q.sx ? -1 : 1 }; },
      seduto() { const { x, y } = this.posto(); return this.stato() !== 'pronto' && o.x === x && o.y === y && !o.volo && !o.arrivo; },
      giro: () => (luogo().giro ? luogo().giro(Math.round(L / 2)) : [29, L - 28]), // a timer fermo salta fra questi due punti
      entra() { const { x, y, v } = this.posto(), pronto = this.stato() === 'pronto'; Object.assign(o, { x: pronto ? this.giro()[0] : x, y: pronto ? TERRA : y, sx: !pronto && v < 0, volo: null, t: this.stato() === 'studio' ? 150 : 20, fa: '', prende: 0, legge: 0 }); },
      sfondo() {
        const m = Math.round(L / 2), ombra = scuro ? 2 : 1, stato = this.stato();
        box(0, 0, L, ALTA, tenui()[0]); luogo().fondo(m); passaggi();
        // il cartello dice sempre che cosa sta succedendo
        const parola = { studio: 'STUDIO', pausa: 'PAUSA', pronto: { '40+5+40+10': '40+10', libero: 'LIBERO' }[modalitaScelta] || modalitaScelta }[stato], w = parola.length * 4 + 4, x = 21; box(x + 3, 18, 1, 4, ombra); box(x + w - 3, 18, 1, 4, ombra);
        const [carta, inch] = stato === 'pausa' ? [5, 4] : stato === 'studio' ? [7, 4] : (scuro ? [1, 4] : [3, 0]); box(x, 22, w + 1, 11, 0); box(x + 1, 23, w - 1, 9, carta); scritta(parola, x + 3, 25, inch);
        orologio(...luogo().orologio(m), stato);
        if (!luogo().aperto) pavimento();
        this.posto().q.retro(m);
      },
      scrivania(giro, penna) { const { q, m } = this.posto(); if (q.fronte) q.fronte(m, giro, penna); },
      agisci() {
        const stato = this.stato(), { x, y, v } = this.posto(), posto = [x, y];
        if (inVolo()) return o.fa === 'libro' || stato === 'pronto' ? { ...SALTO, ...sottoBraccio, gambe: 'salto' } : SALTO;
        if (stato === 'pausa') { o.fa = ''; if (o.x !== x || o.y !== y) { salta(...posto, 9, 12); return SALTO; } o.sx = v < 0; return this.sorseggia(); }
        if (stato === 'pronto') { // aspetta: va di qua e di là con il libro sotto il braccio, davanti alla scrivania
          const [a, b] = this.giro(); if (o.y !== TERRA) { salta(a, TERRA, 9, 12); return SALTO; }
          if (--o.t < 0 || festa) { festa = 0; o.t = 26; salta(o.x > (a + b) / 2 ? a : b, TERRA, 26, 20); }
          return sottoBraccio;
        }
        if (o.fa === 'scaffale') { if (o.x !== 29) { salta(29, TERRA, 9, 12); return SALTO; } o.sx = true; if (++o.prende < 14) return { sx: true, mani: [[-6, -8], [8, -17 + (o.prende >> 2 & 1)]] }; o.fa = 'libro'; o.sx = false; }
        if (o.x !== x || o.y !== y) { salta(...posto, 9, 13); return o.fa === 'libro' ? { ...SALTO, ...sottoBraccio, gambe: 'salto' } : SALTO; }
        o.fa = ''; o.sx = v < 0; o.prende = 0;
        if (festa) { festa = 0; salta(...posto, 7, 9); return SALTO; }
        if (luogo().scaffale && --o.t < 0) { o.t = 170 + Math.random() * 60; o.fa = 'scaffale'; salta(29, TERRA, 9, 13); return SALTO; } // ogni tanto rimbalza allo scaffale a prendere un libro
        return this.studia();
      },
      studia() { // legge riga per riga, gira la pagina, poi prende appunti
        const k = o.legge = ((o.legge || 0) + 1) % 78, giro = k >= 30 && k < 40 ? (k - 30) / 9 : -1, penna = k >= 44 ? k - 44 : undefined;
        const { q } = this.posto(); if (q.modo === 'mano') return { ...inMano(giro), alTavolo: [giro], guarda: k > 58 ? [2, 0] : [(k >> 3) % 2, 1], giu: k > 58 ? 0 : 1 }; // ogni tanto alza gli occhi: il fuoco, il lago
        return { ...(q.modo ? { gambe: 'seduto' } : {}), alTavolo: [giro, penna], guarda: [penna !== undefined ? 1 : (k >> 3) % 2, 1], giu: 1, mani: [null, null] };
      },
      sorseggia() { // beve un sorso ogni tanto; sale il fumo
        const k = tic % 64, su = k > 44 ? Math.min(4, k - 44, 63 - k) : 0, i = 5 - (su >> 1), al = this.posto().q.steso ? 3 : 0; // sdraiato la tiene più alta, così le gambe si vedono
        return { gambe: this.posto().q.steso ? 'steso' : 'seduto', chiusi: su > 2 || k < 16, mani: [[1, -9 - su - al], null], davanti: (a) => { a.linea(1, -15, i, -11 - su - al, 2, 2, corpo.man); tazza(a, i, -15 - su - al); }, fuma: su < 2 && [(i + 4) * this.posto().v, -18 - su], dx: this.posto().q.dondola ? -dondolio() : 0 };
      },
      fermo() { return this.stato() === 'pausa' ? this.sorseggia() : this.stato() === 'studio' ? { ...(this.posto().q.modo === 'mano' ? inMano(-1) : { ...(this.posto().q.modo ? { gambe: 'seduto' } : {}), mani: [null, null] }), alTavolo: [-1, undefined], guarda: [0, 1], giu: 1 } : sottoBraccio; },
    },
    grafici: {
      cima: (x) => luogo_cima(x), soglia: () => Math.round(L * .2), arrivato() {},
      entra() { const x = Math.round(L * .2); Object.assign(o, { x, y: this.cima(x), sx: false, volo: null, t: 60 }); },
      sfondo() {
        cieloNotte(); luogo().fondo(luogo_cima);
        if (tic < (o.segnoFino || 0)) { const g = SEGNI[o.segno]; segno(o.segno, Math.round(L * .46) - (g[0].length >> 1), 30, tic & 8 ? 6 : 4); } // la materia toccata si accende come una costellazione
      },
      agisci() {
        const x = Math.round(L * .2), y = this.cima(x) - (luogo().casco ? 3 + Math.round(Math.sin(tic * .1) * 2) : 0); // in orbita galleggia
        if (inVolo()) return { ...SALTO, guarda: [2, -1] };
        o.x = x; o.y = y;
        if (tic % 150 === 4 || festa) { festa = 0; salta(x, y, 7, 11); } // salta quando passa la stella cadente, poi la indica
        return tic % 150 < 50 ? { guarda: [2, -1], mani: [[-6, -8], [8, -23]] } : this.fermo();
      },
      fermo: () => ({ guarda: [2, 0], mani: [[-6, -8], [10, -12]] }),
    },
  };

  // il disegno fermo sotto la scena, per tutta la pagina
  function sotto() {
    const H = 90, t = document.createElement('canvas'); t.width = L; t.height = H;
    const c = t.getContext('2d'), img = c.createImageData(L, H), metti = (x, y, k) => { if (y < 0 || y >= H) return; const q = (y * L + x) * 4; [img.data[q], img.data[q + 1], img.data[q + 2]] = toni[k]; img.data[q + 3] = 255; };
    if (scheda === 'corsi' || scheda === 'timer') { app.style.setProperty('--sotto', 'none'); return; } // in biblioteca il fondo è liscio: niente dietro le scritte
    terreno(metti, 0, H, 4, TRAME[luogo().trama || 'prato']);
    c.putImageData(img, 0, 0);
    app.style.setProperty('--sotto', `url(${t.toDataURL()})`); app.style.setProperty('--sotto-l', `${L * PUNTO}px ${H * PUNTO}px`); app.style.setProperty('--sotto-y', ALTA * PUNTO + 'px');
  }

  let stanza = '';
  function componi(st, posa) { // sfondo, omino, mobili davanti a lui, gag
    dove = buf; st.sfondo();
    const seduto = posa.gambe === 'seduto' || posa.gambe === 'steso' || posa.digita, testa = () => [o.x, o.y - 25 - (seduto ? 4 : 0) + (posa.giu || 0), Math.round(L * .5)];
    const [gag, k] = posa.gag || [];
    const dietro = scheda === 'timer' && st.seduto(), inGiro = st.scrivania && !posa.digita && !dietro, dietroLui = () => { if (gag && gag.dietro) gag.dietro(k, ...testa()); }; // se è davanti alla scrivania, anche il fascio dell'ufo
    if (!inGiro) dietroLui();
    if (posa.attesa && scheda !== 'corsi' && scheda !== 'timer') posa.attesa();
    if (posa.sottoPiedi && scheda !== 'corsi' && scheda !== 'timer') posa.sottoPiedi();
    o.scrive = posa.digita && !posa.dorme;
    if (posa.digita) { // il corpo sta dietro al tavolo, le mani sopra la tastiera
      omino(o.x, o.y, { sx: false, ...posa, mani: [null, null] }); st.scrivania();
      for (const [n, [i, j]] of posa.mani.entries()) { // prima il braccio lontano, poi quello vicino
        const x0 = o.x + (n ? 1 : 3), y0 = o.y - (n ? 13 : 15), x = o.x + i, y = o.y + j;
        for (const [g, c] of [[1, 0], [0, corpo.man]]) for (let q = 0; q <= 16; q++) box(x0 + (x - x0) * q / 16 - g, y0 + (y - y0) * q / 16 - g, 3 + g * 2, 2 + g * 2, c);
        box(x - 1, y - 1, 6, 4, 0); box(x, y, 4, 2, corpo.s);
      }
    } else { // dietro ai mobili se è seduto, davanti se è in giro
      if (dietro) omino(o.x + (posa.dx || 0), o.y, { sx: st.posto().v < 0, ...posa });
      if (st.scrivania) { st.scrivania(...(posa.alTavolo || [-1])); if (posa.sottoPiedi) posa.sottoPiedi(); if (inGiro) dietroLui(); }
      if (!dietro) omino(o.x, o.y, { sx: o.sx, ...posa });
    }
    if (posa.attesa && (scheda === 'corsi' || scheda === 'timer')) posa.attesa(); // davanti ai mobili
    if (posa.avviso) { const [x, y] = testa(); allarme(x, y); }
    if (posa.fuma) fumo(o.x + posa.fuma[0] - 1, o.y + posa.fuma[1], scuro ? 4 : 1);
    if (gag && gag.davanti) gag.davanti(k, ...testa());
    passaggi(true);
  }
  function stampa(c, da, righe) { // i toni diventano colori
    const img = c.createImageData(L, righe);
    const giorno = scheda === 'oggi' && momento === 'giorno' && !scuro, bianco = giorno ? toni[4].map((v, i) => Math.round(v * .72 + toni[3][i] * .28)) : toni[4]; // di giorno, in Oggi, i bianchi sono meno accesi
    for (let i = 0, q = 0, n = da * L; i < L * righe; i++, q += 4) { const t = buf[n + i] === 4 ? bianco : toni[buf[n + i]]; img.data[q] = t[0]; img.data[q + 1] = t[1]; img.data[q + 2] = t[2]; img.data[q + 3] = 255; }
    c.putImageData(img, 0, 0);
  }
  function quadro(statico) {
    const st = STANZE[scheda];
    if (scheda !== stanza) { // si entra: «A turno» ne estrae uno
      const prima = !stanza; stanza = scheda; festa = 0; estrai();
      leggiToni(); if (statico) { st.entra(); o.arrivo = o.gag = null; } else parti(st);
      if (!prima) segnaLuogo();
    }
    if (sceltaFase === 'adesso' && tic % 60 === 0 && luogo().vista && oraVera()[0] !== momento) { leggiToni(); segnaLuogo(); }
    if (statico || tic % 12 === 0) { rileggi(); if (!menu.hidden && eventi.dataset.c !== contesto() + quale()) elencaEventi(); }
    if (!statico) muoviVoli();
    const posa = statico ? { ...st.fermo() } : { ...muovi(st) };
    if (tic < o.occhiata && !posa.chiusi && !posa.gag && !o.gag) posa.guarda = [o.sx ? 2 - o.lato : o.lato, 1]; // guarda giù, verso quello che hai toccato
    componi(st, posa); stampa(tela.getContext('2d'), 0, ALTA);
    if (statico || tic % 3 === 0) disegnaLogo();
  }
  function leggiToni() {
    const s = getComputedStyle(document.documentElement);
    toni = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const n = parseInt(s.getPropertyValue('--t' + i).trim().slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; });
    pagina = s.getPropertyValue('--notte').trim() === '1';
    luci(); sotto(); app.dataset.cielo = luogo().buio && !pagina ? 'buio' : '';
  }
  function misura() {
    const l = Math.ceil(app.clientWidth / PUNTO) || 125;
    if (buf && l === L) return; // è cambiata solo l'altezza della pagina
    L = l; tela.width = L; tela.height = ALTA; tela.style.width = L * PUNTO + 'px'; buf = new Uint8Array(L * ALTA); strato = new Uint8Array(L * ALTA);
    if (!stanza) return quadro(calmo.matches);
    leggiToni(); STANZE[scheda].entra(); o.arrivo = o.gag = null; quadro(true);
  }

  // ---- il selettore: il nome del luogo sta sotto il titolo, un tocco apre le miniature
  const titolo = document.getElementById('titolo'), testata = document.querySelector('header'), gruppo = document.createElement('div'); gruppo.className = 'titoli'; titolo.replaceWith(gruppo);
  const tasto = h('button', { type: 'button', id: 'luogo', 'aria-expanded': 'false', 'aria-controls': 'luoghi', onclick: () => { menu.hidden = !menu.hidden; tasto.setAttribute('aria-expanded', String(!menu.hidden)); segnaLuogo(); } });
  const luoghi = h('div', { class: 'luoghi', role: 'group', 'aria-label': 'Dove sta l\'omino' }), eventi = h('div', { class: 'eventi', role: 'group', 'aria-label': 'Che cosa succede' }), fasi = h('div', { class: 'eventi fasi', role: 'group', 'aria-label': 'Che ora è' }), oraT = h('h2', {}, 'Che ora è'), menu = h('div', { id: 'luoghi' }, h('h2', {}, 'Dove sta'), luoghi, oraT, fasi, h('h2', {}, 'Che cosa succede'), eventi); menu.hidden = true;
  gruppo.append(titolo, tasto); testata.after(menu);
  function ritratto(i) { // una miniatura vera del luogo, 104×48 punti
    const prima = [L, buf, strato, voli], com_era = { ...o }, c = document.createElement('canvas'); forzato = i;
    L = c.width = 104; c.height = 48; buf = new Uint8Array(L * ALTA); strato = new Uint8Array(L * ALTA); voli = []; luci();
    const st = STANZE[scheda]; st.entra(); o.arrivo = o.gag = null; componi(st, { ...st.fermo() }); stampa(c.getContext('2d'), 19, 48);
    forzato = null; [L, buf, strato, voli] = prima; dove = buf; for (const k in o) delete o[k]; Object.assign(o, com_era); luci();
    return c;
  }
  function segnaEvento() { const n = o.richiesta || (o.gag && o.gag.nome); for (const b of eventi.children) b.setAttribute('aria-pressed', String(b.dataset.n === n)); }
  function elencaEventi() { // cambiano con la scheda, il luogo e la fase del timer
    const c = contesto(), qui = [...eventi.children].indexOf(document.activeElement); eventi.dataset.c = c + quale();
    eventi.replaceChildren(...Object.keys(GAG).filter((n) => siPuo(n, c)).map((n) => h('button', { type: 'button', 'data-n': n, onclick: () => {
      if (tela.getBoundingClientRect().bottom < 170) scrollTo({ top: 0, behavior: calmo.matches ? 'auto' : 'smooth' }); // la scena deve vedersi
      if (calmo.matches) return istantanea(n); o.richiesta = n; segnaEvento();
    } }, GAG[n].nome)));
    if (qui >= 0 && eventi.children[qui]) eventi.children[qui].focus({ preventScroll: true }); segnaEvento();
  }
  function istantanea(n) { // con «riduci animazioni» l'evento è un'immagine ferma
    const st = STANZE[scheda], g = GAG[n]; st.entra(); voli = []; o.gag = { nome: n, da: tic, c: contesto(), y: o.y, su: 0, fase: 'qui' }; segnaEvento();
    if (g.segue) { voli = [{ tipo: g.segue, x: o.x + (g.segue === 'papere' ? 44 : 14), y: 22, vx: 1, vy: 0, sopra: g.segue === 'papere' }]; componi(st, { ...st.fermo(), guarda: [2, -1] }); } else { const k = Math.round(g.dura * .55); if (va(g)) { o.x = Math.round(Math.min(limite() - 2, L - 26, o.x + 14)); o.y = o.gag.y = terra(o.x); } const posa = va(g) ? g.posa(k) : { ...st.fermo(), ...g.posa(k) }; o.y -= o.gag.su; componi(st, { ...posa, gag: [g, k] }); }
    stampa(tela.getContext('2d'), 0, ALTA); o.gag = null; st.entra(); voli = [];
  }
  fasi.append(...Object.keys(FASI).map((n) => h('button', { type: 'button', 'data-f': n, onclick: () => { sceltaFase = n; if (tela.getBoundingClientRect().bottom < 170) scrollTo({ top: 0, behavior: calmo.matches ? 'auto' : 'smooth' }); cambiaFase(); } }, FASI[n])));
  function cambiaFase() { leggiToni(); segnaLuogo(); if (calmo.matches) quadro(true); }
  function segnaLuogo() {
    oraT.hidden = fasi.hidden = !luogo().vista; for (const b of fasi.children) b.setAttribute('aria-pressed', String(b.dataset.f === sceltaFase)); // dove non si vede fuori l'ora non conta
    tasto.textContent = luogo().nome; tasto.setAttribute('aria-label', `Luogo: ${luogo().nome}. Cambia`);
    if (menu.hidden) return;
    const foto = LUOGHI[scheda].map((_, i) => ritratto(i)), misto = document.createElement('canvas'), m = misto.getContext('2d'); misto.width = 104; misto.height = 48;
    foto.forEach((f, i) => m.drawImage(f, i * 21, 0, 21, 48, i * 21, 0, 21, 48)); // «A turno»: una striscia per luogo
    const voce = (nome, immagine, n) => h('button', { type: 'button', 'aria-pressed': String((scelti[scheda] ?? -1) === n), onclick: () => {
      if (n < 0) estrai(); else { scelti[scheda] = n; sceltaFase = 'adesso'; } // luogo e ora scelti valgono finché non si cambia scena
      const qui = [...luoghi.children].indexOf(document.activeElement); leggiToni(); if (calmo.matches) { STANZE[scheda].entra(); quadro(true); } else parti(STANZE[scheda]); segnaLuogo(); if (qui >= 0) luoghi.children[qui].focus({ preventScroll: true });
    } }, immagine, nome);
    luoghi.replaceChildren(...LUOGHI[scheda].map((l, i) => voce(l.nome, foto[i], i)), voce('A turno', misto, -1));
    elencaEventi();
  }
  testata.addEventListener('click', (e) => { if (e.target.closest('button') || e.clientY - testata.getBoundingClientRect().top < 60 || calmo.matches || o.gag || o.arrivo) return; o.gagA = tic; }); // toccando la scena ne combina una subito

  // ---- i legami con le sezioni sotto
  let toccato = null, siVede = true;
  app.addEventListener('pointerdown', (e) => {
    toccato = e.target.closest('li, button, .corso, .attr div') || e.target;
    if (e.target.closest('nav, header')) return;
    o.lato = e.clientX - app.getBoundingClientRect().left < app.clientWidth / 2 ? 0 : 2; o.occhiata = tic + 14;
    const riga = scheda === 'grafici' && e.target.closest('.attr div'), k = riga && riga.querySelector('.area').getAttribute('style').match(/--(\w+)\)/);
    if (k) { o.segno = { mat: 'matematica', cla: 'classica', mod: 'moderna', astro: 'astro', inf: 'informatica', tes: 'tesi' }[k[1]]; o.segnoFino = o.segno ? tic + 40 : 0; if (calmo.matches) quadro(true); }
  }, true);
  app.addEventListener('click', (e) => { rileggi(); if (calmo.matches && !e.target.closest('.eventi')) quadro(true); });
  document.getElementById('s-corsi').addEventListener('input', (e) => { if (e.target.matches('input:not([type]), input[type="text"], input[type="number"], textarea')) { o.testo = e.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); o.finoA = o.testo ? tic + 60 : 0; } });

  // un gettone parte dalla riga toccata e lo prende il ragazzo; se la scena non si vede, lui si affaccia un attimo sopra le schede
  const affaccio = document.createElement('div'); affaccio.id = 'affaccio'; affaccio.setAttribute('aria-hidden', 'true'); const mezzo = document.createElement('canvas'); affaccio.append(mezzo); document.getElementById('nav').after(affaccio);
  function affaccia() {
    const prima = [L, buf, strato]; L = 32; buf = new Uint8Array(L * ALTA).fill(254); strato = new Uint8Array(L * ALTA); dove = buf;
    omino(15, 44, { mani: [[-9, -17], [7, -18]] });
    mezzo.width = 32; mezzo.height = 30; const c = mezzo.getContext('2d');
    for (let y = 0; y < 30; y++) for (let x = 0; x < 32; x++) { const k = buf[(y + 15) * 32 + x]; if (k !== 254) { c.fillStyle = `rgb(${toni[k]})`; c.fillRect(x, y, 1, 1); } }
    [L, buf, strato] = prima; dove = buf;
    affaccio.style.bottom = document.querySelector('nav').offsetHeight + 'px';
    mezzo.getAnimations().forEach((a) => a.cancel());
    mezzo.animate([{ transform: 'translateY(100%)' }, { transform: 'none', offset: .15 }, { transform: 'none', offset: .8 }, { transform: 'translateY(100%)' }], { duration: 1500, easing: 'steps(12)' });
  }
  function lancia(nome) {
    if (calmo.matches) return;
    const r = toccato && toccato.isConnected ? toccato.getBoundingClientRect() : null, a = tela.getBoundingClientRect(), vista_ = siVede && a.bottom > 90;
    const arrivo = vista_ ? [a.left + o.x * PUNTO, a.top + (o.y - 28) * PUNTO] : [a.right - 60, document.querySelector('nav').getBoundingClientRect().top - 60];
    if (!vista_) affaccia();
    const g = document.createElement('i'); g.className = 'gettone'; g.style.setProperty('--s', `var(--s-${nome})`); app.append(g);
    const da = r ? [r.left + 24, r.top + r.height / 2] : [a.left + a.width / 2, innerHeight * .7], mx = (da[0] + arrivo[0]) / 2, my = Math.min(da[1], arrivo[1]) - 30;
    const t = ([x, y], s) => `translate(${Math.round(x - 16)}px, ${Math.round(y - 16)}px) scale(${s})`;
    g.animate([{ transform: t(da, 1) }, { transform: t([mx, my], 1.25) }, { transform: t(arrivo, 1) }], { duration: 520, easing: 'steps(9)' }).finished.then(() => { g.remove(); festa = 1; }, () => g.remove());
  }
  const GETTONI = { segnalibro: 'spunta', taskCrea: 'nota', pianoCrea: 'libro', corsoData: 'calendario', sessioneCrea: 'orologio', sessioneCreaBlocchi: 'orologio' };
  const accodaVera = accoda;
  accoda = function (azione, corpo, ...resto) { const g = GETTONI[azione] || ((azione === 'taskSpunta' || azione === 'corsoStato') && corpo.fatto && 'spunta'); if (g) lancia(g); const esito = accodaVera(azione, corpo, ...resto); rileggi(); return esito; };
  const mostraVera = mostra;
  mostra = function (nome) { mostraVera(nome); quadro(calmo.matches); };

  misura();
  new ResizeObserver(misura).observe(document.getElementById('app'), { box: 'border-box' });
  segnaLuogo();
  const tema = () => { leggiToni(); segnaLuogo(); quadro(true); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', tema);
  new MutationObserver(tema).observe(document.documentElement, { attributeFilter: ['data-tema'] });
  new IntersectionObserver(([e]) => { siVede = e.isIntersecting; }).observe(tela);
  setInterval(() => { if (!siVede || document.hidden || calmo.matches) return; tic++; quadro(false); }, 83);
}
