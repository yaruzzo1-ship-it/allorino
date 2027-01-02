// La scena in alto: un omino con gli occhiali, otto luoghi per ogni scheda (LUOGHI), solo i sette toni della scheda aperta: cinque dello stesso colore, il rosso e il giallo.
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
  // `mani` è [vicina, lontana]: un punto [i, j] se il braccio è teso, null se non si vede. La vicina può essere un numero: braccio lungo il fianco, spostato di tanto; o [i, j, 1]: passa davanti al petto. Mai un braccio corto con la mano davanti alla vita: si legge male.
  const TESTA = ['...hhhhhh....', '.hhhhhhhhhh..', 'hhhhhhhhhhhh.', 'hhhhhhhhhhhhh', 'hhhhhsssshhh.', 'hhssssssssss.', 'hssoooosoooo.', 'hooollooollo.', '.ssollosollo.', '.ssoooosoooo.', '.bsssssssss..', '.bbsssoosss..', '..bbbsssbb...', '....bbbb.....'];
  let corpo; // le tinte dell'omino, di giorno e di notte
  const vesti = () => { abito(); };
  const abito = () => { corpo = scuro ? { h: 1, b: 2, s: 4, o: 0, l: 4, giacca: 2, man: 1, magl: 4, jeans: 1, scarpe: 3, bordo: 3 } : { h: 0, b: 3, s: 4, o: 0, l: 4, giacca: 2, man: 1, magl: 4, jeans: 1, scarpe: 0, bordo: 0 }; };
  const conBordo = (disegna, colore) => { // prima il contorno, poi la figura
    strato.fill(255); dove = strato; disegna(); dove = buf;
    for (let b = 0; b < ALTA; b++) for (let a = 0; a < L; a++) { const q = b * L + a; if (strato[q] !== 255) buf[q] = strato[q]; else if ((a && strato[q - 1] !== 255) || (a < L - 1 && strato[q + 1] !== 255) || (b && strato[q - L] !== 255) || (b < ALTA - 1 && strato[q + L] !== 255)) buf[q] = colore; }
  };
  // il braccio: una manica larga tre punti e la mano piccola, senza bordo dentro la figura
  function arto(B, [x0, y0], [x1, y1], largo = 3) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy), 1), [w, h] = Math.abs(dx) > Math.abs(dy) ? [1, largo] : [largo, 1];
    for (let q = 0; q <= n; q++) B(Math.round(x0 + dx * q / n), Math.round(y0 + dy * q / n), w, h, corpo.man);
    B(Math.round(x1 + (dx > 0 && w === 1 ? 1 : 0)), Math.round(y1 + (dy > 0 && h === 1 ? 1 : 0)), 2, 2, corpo.s);
  }
  // il braccio con il bordo tutto attorno: solo alla tastiera (Corsi) e sul libro alla scrivania (Timer), dove quello senza bordo si confonde
  function braccioBordato([x0, y0], [x1, y1], n, mano) { for (const [g, c] of [[1, 0], [0, scuro ? 3 : 1]]) for (let q = 0; q <= n; q++) box(x0 + (x1 - x0) * q / n - g, y0 + (y1 - y0) * q / n - g, 3 + g * 2, 2 + g * 2, c); if (mano) { const [x, y, w] = mano; box(x - 1, y - 1, w + 2, 4, 0); box(x, y, w, 2, corpo.s); } }
  // seduto a un tavolo, sopra il piano: braccia dritte dalla spalla alle mani. La lontana esce da dietro il corpo, la vicina passa sulla giacca, dove non ha bordo
  function alTavolo(x, y, [i, j], lontana) {
    const a = x - 3, b = y + 1, k = (j - b) / (i - a);
    conBordo(() => arto(box, [x + 3, y + 1], lontana, 2), 0); conBordo(() => arto(box, [x + 4, b + k * 7], [i, j]), 0);
    for (let q = 0; q < 8; q++) box(a + q, b + k * q, 1, 3, corpo.man);
  }
  function omino(x, y, { sx = false, gambe = 'fermo', guarda = [1, 0], chiusi = false, mani = [0, null], giu = 0, ruota = 0, dietro, davanti } = {}) {
    x = Math.round(x); y = Math.round(y);
    const c = corpo, su = gambe === 'seduto' || gambe === 'steso' ? -4 : 0; // seduto: busto e testa stanno più in alto, sulla sedia
    const P = (i, j, k) => { for (let r = 0; r < ruota; r++) [i, j] = [-j - 12, i - 12]; p(x + (sx ? -i : i), y + j, k); }, B = (i, j, w, h, k) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) P(i + a, j + b, k); };
    const linea = (i0, j0, i1, j1, w, h, k) => { const n = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0), 1); for (let q = 0; q <= n; q++) B(Math.round(i0 + (i1 - i0) * q / n), Math.round(j0 + (j1 - j0) * q / n), w, h, k); };
    const dita = (i, j) => { B(i - 1, j - 1, 4, 4, 0); B(i, j, 2, 2, c.s); }; // una mano sopra un oggetto chiaro
    const attrezzi = { P, B, linea, dita, c }, spalla = -11 + giu + su;
    conBordo(() => {
      if (dietro) dietro(attrezzi);
      if (mani[1]) arto(B, [1, spalla + 1], mani[1]); // la lontana sta sempre dietro il corpo
      if (Array.isArray(mani[0]) && !mani[0][2]) arto(B, [-4, spalla + 1], mani[0]);
      if (gambe === 'steso') { B(-3, -10, 9, 3, c.jeans); B(5, -10, 9, 3, c.jeans); B(14, -13, 3, 6, c.scarpe); } else if (gambe === 'seduto') { B(-3, -9, 8, 3, c.jeans); B(3, -7, 3, 5, c.jeans); B(3, -2, 4, 2, c.scarpe); } else {
        const f = { fermo: [[-4, 0], [1, 0]], passoA: [[-5, 0], [3, 0]], passoB: [[-2, -2], [0, 0]], passoC: [[1, 0], [-3, 0]], passoD: [[-2, 0], [0, -2]], salto: [[-6, -2], [3, -3]] }[gambe], va = gambe.startsWith('passo'); // prima la gamba vicina, poi la lontana
        for (const k of [1, 0]) { const [i, j] = f[k]; linea(va ? (k ? 0 : -2) : k ? 1 : -4, -6, i, -4 + j, 3, 2, va && k ? 0 : c.jeans); B(i, j - 2, 4, 2, c.scarpe); } // nel passo la lontana è in ombra
      }
      B(-4, -11 + giu + su, 8, 6 - giu, c.giacca); B(1, -11 + giu + su, 2, 6 - giu, c.magl); // la giacca aperta sulla maglietta
      if (typeof mani[0] === 'number') { const i = -4 + mani[0], j = giu + su; linea(-3, -11 + j, i, -7 + j, 3, 1, c.man); B(i, -6 + j, 2, 2, c.s); }
      if (mani[0] && mani[0][2]) arto(B, [-3, spalla], mani[0]);
      TESTA.forEach((riga, b) => [...riga].forEach((k, a) => { if (k !== '.') P(a - 6, b - 25 + giu + su, c[k]); }));
      const y0 = -18 + giu + su, shut = chiusi || tic % 53 < 2; // gli occhi dentro le lenti
      for (const i of [-2, 3]) if (shut) { B(i, y0, 2, 1, c.s); B(i, y0 + 1, 2, 1, 0); } else B(i + (guarda[0] > 0 ? 1 : 0), y0 + (guarda[1] > 0 ? 1 : 0), 1, guarda[1] ? 1 : 2, 0);
    }, c.bordo);
    if (luogo().casco) { for (let a = 0; a < 60; a++) P(Math.round(.5 + Math.cos(a * Math.PI / 30) * 10), Math.round(-18 + giu + su + Math.sin(a * Math.PI / 30) * 10), a > 34 && a < 46 ? 6 : 4); } // la boccia di vetro
    if (davanti) conBordo(() => davanti(attrezzi), 0);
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
  const posato = (x, y, righe = UCCELLO) => conBordo(() => figura(righe, x, y - righe.length, { ...piuma(), y: tic % 40 < 2 ? piuma().o : 0 }), 0); // in Oggi non canta su un mobile: fa quello che si fa in quel posto
  function globo(x, y) { box(x + 2, y - 1, 7, 1, scuro ? 3 : 0); box(x + 5, y - 3, 1, 2, scuro ? 3 : 0); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.hypot(i, j) < 4.6) p(x + 5 + i, y - 7 + j, caso(Math.floor((i + (tic >> 2)) / 2) * 7 + Math.floor(j / 2)) > .55 ? (scuro ? 4 : 1) : scuro ? 2 : 3); }
  function quadretto(x, y, disegno) { box(x, y, 17, 14, scuro ? 3 : 1); box(x + 1, y + 1, 15, 12, scuro ? 0 : 4); disegno(x + 1, y + 1); }

  const OSSERVATORIO = ['......mmml.......', '....mmmmllmm.....', '...mmmmllmmmm....', '..mmmmllmmmmmm...', '..mmmmlmmmmmmm...', '.lllllllllllllll.', '..mmmmmmmmmmmm...', '..mllmmmmmmllm...', '..mllmmllmmllm...', '..mmmmmllmmmmm...', '..mmmmmllmmmmm...', '..mmmmmllmmmmm...', '..mmmmmmmmmmmm...', '..mmmmmmmmmmmm...', '..mmmmmmmmmmmm...', '..mmmmmmmmmmmm...', '..mmmmmmmmmmmm...'];

  // ---- quello che la scena sa delle sezioni sotto; si rilegge a ogni gesto e una volta al secondo
  const dati = { libri: 0, aperte: 3, fatte: 0, fase: 0, insieme: 'Magistrale', corso: null };
  function rileggi() {
    const s = vista(), c = timer && timerCalcola(timer, Date.now());
    if (s) {
      dati.aperte = s.task.filter((t) => !t.fatto && t.quando && giornoDi(t.quando) <= s.oggi).length;
      dati.fatte = s.task.filter((t) => t.fatto && t.modificata && giornoDi(t.modificata) === s.oggi).length;
      dati.libri = libriDi(minutiDiOggi() + (c ? c.studioMs / 60000 : 0));
      const k = corsoAperto && s.corsi.find((x) => x.id === corsoAperto), sue = k ? s.task.filter((t) => t.corsoId === k.id) : [];
      dati.corso = k && { categoria: k.categoria, fatte: sue.filter((t) => t.fatto).length / Math.max(1, sue.length) };
    }
    if (c) dati.fase = quotaFase(c);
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
  const tinteCielo = () => (luogo().cielo || (scheda === 'timer' ? CIELI_BLU : scheda === 'corsi' && momento === 'tramonto' ? { tramonto: [2, 5, 6] } : scheda === 'oggi' && momento === 'giorno' ? { giorno: [3, 3, 4] } : CIELI))[momento];
  function aria(x0, y0, w, h, metti = p, t = tinteCielo()) { // le fasce del cielo, sciolte a punti una nell'altra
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

  function saguaro(x, y) { // lontano, sulla duna: la civetta nana fa il nido nei saguari ed esce di notte. Sta in cima, poi si infila nella buca e si vedono solo gli occhi
    const k = tic % 300, dentro = k > 200 && k < 292, chiusi = tic % 46 < 2, cima = y - 17, braccio = (i, a, b) => { box(x + i, y - a, 2, a - b + 2, 2); box(x + (i < 0 ? i : 2), y - b, i < 0 ? -i - 1 : i - 1, 2, 2); p(x + i, y - a, 3); };
    conBordo(() => { box(x - 1, cima, 4, 18, 2); box(x, cima - 1, 2, 1, 2); braccio(-5, 12, 8); braccio(5, 10, 6); }, 0); for (let j = cima; j < y; j++) { p(x - 1, j, 3); if (j % 3) p(x + 2, j, 1); } p(x + 6, y - 11, 5);
    box(x, cima + 5, 2, 3, 0); if (dentro) { if (!chiusi) { p(x, cima + 6, 6); p(x + 1, cima + 6, 6); } } else conBordo(() => figura(['o..o', 'oooo', 'yooy', 'owwo', '.ww.'], x - 1, cima - 6, { o: 3, w: 4, y: chiusi ? 3 : 6 }), 0);
  }

  // ---- cose che attraversano la scena ogni tanto: uccellini e roba spaziale
  let voli = [];
  const DENTRO = ['uccello', 'foglio', 'razzo', 'ufo'], FUORI = ['uccello', 'ufo', 'razzo', 'satellite', 'cometa'];
  const STRANI = ['ufo', 'astronauta', 'stella', 'razzo', 'satellite', 'cometa', 'occhio']; // sulla Terra capitano di rado, nello spazio come gli altri
  function pesca(nomi) { const peso = (n) => (STRANI.includes(n) && !luogo().spazio ? .15 : 1); let q = Math.random() * nomi.reduce((s, n) => s + peso(n), 0); return nomi.find((n) => (q -= peso(n)) < 0); }
  const evita = (n) => (luogo().evita || []).includes(n); // eventi e voli che in quel luogo non hanno senso
  function lancio() { // da che parte entra e quanto corre
    const tipo = pesca((luogo().fuori ? FUORI : DENTRO).filter((n) => !evita(n))); if (!tipo) return;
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
      if (tipo === 'pianeta') pianeta(x, luogo_cima(x) + v.cade);
      if (tipo === 'papere') papere(v);
    }
  }
  // ---- i mobili del Timer
  function scrittoio(giro, penna) { // la scrivania vista di fronte: libro aperto, lampada e una pila che cresce con lo studio di oggi
    const m = Math.round(L / 2), t = TERRA - 15, [piano, ombra] = scuro ? [3, 2] : [2, 1], [dorso, riga] = scuro ? [1, 2] : [1, 2];
    box(m - 32, t - 2, 64, 9, 0); box(m - 31, t - 1, 62, 7, piano); box(m - 31, t + 6, 62, 2, ombra); box(m - 12, t + 8, 24, 4, scuro ? 1 : 0); box(m - 29, t + 8, 17, 7, ombra); box(m + 12, t + 8, 17, 7, ombra); box(m - 22, t + 10, 4, 1, 4); box(m + 18, t + 10, 4, 1, 4);
    box(m - 13, t - 2, 27, 8, 0); box(m - 12, t - 2, 25, 7, dorso); box(m - 11, t - 3, 11, 7, 4); box(m + 1, t - 3, 11, 7, 4); box(m, t - 2, 1, 7, 0); // il libro
    for (let r = 0; r < 3; r++) { box(m - 10, t - 2 + r * 2, r === 2 ? 5 : 9, 1, riga); box(m + 2, t - 2 + r * 2, r === 1 ? 6 : 9, 1, riga); }
    if (giro >= 0) { const a = Math.cos(giro * Math.PI) * 11, su = Math.sin(giro * Math.PI) * 7, n = Math.max(1, Math.round(Math.abs(a))); for (let k = 0; k <= n; k++) { const x = m + Math.sign(a) * k, y = t - 3 - su * k / n; box(x, y, 1, 7, 4); p(x, y - 1, 0); if (k === n) box(x + Math.sign(a), y - 1, 1, 8, 0); } }
    volumi(m - 28, t + 3, ombra);
    box(m + 19, t, 7, 2, 0); box(m + 22, t - 10, 1, 10, scuro ? 4 : 0); box(m + 16, t - 13, 9, 1, scuro ? 4 : 0); box(m + 15, t - 12, 10, 3, 5); box(m + 14, t - 9, 11, 1, scuro ? 4 : 0); box(m + 16, t - 8, 7, 1, 6); // la lampada, accesa
    if (!STANZE.timer.seduto()) return;
    const px = m + 3 + penna % 6, py = t - 2 + (penna >> 3) % 3 * 2;
    braccioBordato([m - 8, t - 7], [m - 13, t - 1], 8, [m - 13, t, 3]);
    if (penna === undefined) braccioBordato([m + 6, t - 7], [m + 11, t - 1], 8, [m + 11, t, 3]); else braccioBordato([m + 6, t - 7], [px + 2, py], 8, [px + 1, py, 3]);
    if (penna !== undefined) for (let k = 0; k < 6; k++) p(px + k, py + 1 - k, k ? 5 : 0);
  }
  // i libri della Biblioteca, impilati di piatto e visti di fronte: solo le coste e l'ombra sul legno. `y` è la riga dove poggia il primo
  function volumi(x, y, ombra, n = dati.libri) {
    if (n) box(x, y + 1, 12, 1, ombra); for (let k = 0; k < n; k++) {
      const d = [0, 1, 0, 1, 0][k], w = [11, 10, 11, 9, 10][k], c = [7, 5, 6, 4, 2][k], riga = c === 4 || c === 6 ? 5 : 4, b = y - k * 3; box(x + d - 1, b - 2, w + 2, 3, 0); box(x + d, b - 1, w, 2, c); box(x + d + 2, b - 1, 1, 2, riga); box(x + d + w - 3, b - 1, 1, 2, riga);
    }
  }
  const lato = (x, v = 1) => (i, j, w, h, c) => box(v > 0 ? x + i : x - i - w + 1, TERRA + j, w, h, c); // da mezzo i piedi, come l'omino: i in avanti, j in su con il meno
  const linea = (x0, y0, x1, y1, w, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let q = 0; q <= n; q++) box(x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n, w, w, c); };
  function libro(cx, y, giro) { // aperto sul tavolo di fianco; `giro` da 0 a 1 è la pagina che si volta
    box(cx - 10, y - 2, 21, 8, 0); box(cx - 9, y - 1, 19, 6, 5); box(cx - 8, y - 2, 8, 6, 4); box(cx + 1, y - 2, 8, 6, 4); box(cx, y - 1, 1, 6, 0);
    for (let r = 0; r < 3; r++) { box(cx - 7, y - 1 + r * 2, r === 2 ? 4 : 6, 1, scuro ? 2 : 2); box(cx + 2, y - 1 + r * 2, r === 1 ? 4 : 6, 1, scuro ? 2 : 2); }
    if (giro >= 0) { const a = Math.cos(giro * Math.PI) * 8, su = Math.sin(giro * Math.PI) * 6, n = Math.max(1, Math.round(Math.abs(a))); for (let k = 0; k <= n; k++) { const x = cx + Math.sign(a) * k, j = y - 2 - su * k / n; box(x, j, 1, 6, 4); p(x, j - 1, 0); if (k === n) box(x + Math.sign(a), j - 1, 1, 7, 0); } }
  }
  function leMani(x, cx, y, penna) { // sul libro, solo quando è seduto lì
    if (!STANZE.timer.seduto()) return; const px = penna === undefined ? cx - 9 : cx - 7 + penna % 5, py = penna === undefined ? y + 3 : y - 1 + (penna >> 3) % 3 * 2;
    alTavolo(x, TERRA - 18, [px, py], [cx - 5, y - 1]); if (penna !== undefined) for (let k = 0; k < 6; k++) p(px + 2 + k, py + 1 - k, k ? 6 : 0);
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
  function chioma(cx, cy, rx, ry, seme = 0, [ombra, foglia, luce] = [1, 2, 3]) { // un ciuffo di foglie: luce in alto a sinistra, ombra sotto, bordo frastagliato
    for (let j = -ry - 1; j <= ry + 1; j++) for (let i = -rx - 1; i <= rx + 1; i++) {
      const n = caso(Math.floor((i + 50) / 2) * 13 + Math.floor((j + 50) / 2) * 7 + seme) - .5; if (cy + j < 18 || Math.hypot(i / rx, j / ry) + n * .35 > 1) continue;
      const l = i / rx * .5 + j / ry + n * .9; p(cx + i, cy + j, l < -.45 ? luce : l > .55 ? ombra : foglia); }
  }
  function alberello(x, h, r_, seme) { // un albero vero: tronco, forca e chioma tonda che respira col vento
    const y = TERRA - h, t = scuro ? 2 : 0, w = Math.round(Math.sin(tic * .05 + seme)); box(x - 1, y + 4, 3, h - 4, t); box(x - 2, TERRA - 2, 5, 2, t); linea(x, TERRA - 11, x - 5, y + 5, 1, t); linea(x, TERRA - 13, x + 5, y + 4, 1, t); if (scuro) box(x - 1, y + 8, 1, h - 10, 3);
    chioma(x - 5 + w, y + 4, Math.round(r_ * .6), 5, seme); chioma(x + 5 + w, y + 3, Math.round(r_ * .6), 5, seme + 4); chioma(x + w, y - 1, Math.round(r_ * .8), 7, seme + 8);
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
      const terra_ = luogo_cima(Math.min(centro, fine)), y = terra_ + (oltre > 0 && luogo().acqua ? (luogo().acqua - terra_) * Math.min(1, oltre / 8) : 0) + (oltre <= 0 ? -passo : casco ? -oltre * .2 + Math.sin(tic * .1 + k) * 2 : oltre < 8 ? -Math.sin(oltre / 8 * Math.PI) * 6 : (tic + k * 4 >> 3 & 1)), piedi = oltre <= 0 ? 2 : 0;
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

  // ---- i luoghi: otto per scheda. `fondo` disegna; `dopo`, se c'è, disegna per ultimo, anche sopra all'omino; `evita` elenca eventi e voli che lì non hanno senso; `buio` vuol dire cielo nero anche di giorno, `casco` che non c'è aria, `fuori` che passano anche satelliti e comete, `trama` quello che continua sotto la pagina.
  const bordo = () => (luogo().bordo ? luogo().bordo() : Infinity), limite = () => Math.min(L - 14, luogo().fino ? luogo().fino() : bordo() - 7); // dove finisce il pontile o lo scafo; fin dove cammina (`fino`, se prima del bordo c'è già qualcuno)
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
    pigna(m - 26, TERRA - 7); const x = m + 36, y = TERRA - 14; conBordo(() => { [7, 8, 7].forEach((l, j) => box(x - l, y + j, l * 2 + 1, 1, scuro ? 3 : 2)); box(x - 1, y + 3, 2, 9, scuro ? 2 : 1); box(x - 4, TERRA - 2, 8, 2, scuro ? 2 : 1); }, 0); // il tavolino tondo
    box(x - 7, y - 1, 9, 1, 4); conBordo(() => figura(['......r', '....444', '..44555', '4455444', '4444555'], x - 6, y - 6, { r: 5, 4: 4, 5: 5 }), 0); box(x + 4, y - 4, 3, 4, 7); p(x + 5, y - 6, 5); p(x + 4, y - 5, 2); p(x + 6, y - 7, 6); p(x + 5, y - 5, 2); // la fetta di torta e un fiore nel vasetto
  } } };

  // ---- la stazione. La passerella sta più in alto (cima 55), così sotto si vedono lo spazio e la Terra che gira.
  const PONTE = 53;
  function terraSotto() {
    const cx = L * .62, r = 250, cy = 61 + r; for (let x = 0; x < L; x++) { const top = Math.round(cy - Math.sqrt(r * r - (x - cx) ** 2)); if (top - 3 >= ALTA) continue; p(x, top - 3, (x + (tic >> 3)) % 3 ? 1 : 0); p(x, top - 2, 1); p(x, top - 1, 2); p(x, top, 4);
      for (let y = top + 1; y < ALTA; y++) { const u = x - cx + tic * .14, v = (y - top) * 1.6, terre = Math.sin(u * .07 + Math.sin(v * .5) * .5) + Math.sin(u * .17 + 1 + v * .12) * .7, nubi = Math.sin(u * .1 + tic * .004 + Math.sin(v * .9) * 1.1) + Math.sin(v * 1.3 + u * .03); p(x, y, nubi > 1.45 ? 4 : terre > .75 ? 3 : terre > .62 ? 2 : (x + y) % 2 && y - top > 5 ? 1 : 2); if (terre > .95 && nubi < 1 && caso(Math.floor(u) * 7 + y) > .9) p(x, y, 6); } }
  }
  const ORBITA = { nome: 'Orbita', spazio: true, largo: 27, fuori: true, bordo: () => Math.round(L * .46), casco: true, trama: 'stelle', cima: () => PONTE, fondo(cima) {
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
    const ux = Math.min(L - 12, w + 52) + Math.sin(tic * .021) * 3, uy = y - 1 + Math.sin(tic * .033) * 3, gira = (tic >> 5) & 3, capo = w + 41; for (let k = 0; k <= 24; k++) { const q = k / 24; p(capo + (ux - capo) * q, y + 4 + (uy - y - 4) * q + Math.sin(q * Math.PI) * (5 + Math.sin(tic * .04) * 2), 6); } // l'uccellino fluttua legato al braccio dei pannelli, e piano piano si capovolge
    const giri = (r, q) => (q ? giri([...r[0]].map((_, i) => r.map((v) => v[i]).reverse().join('')), q - 1) : r), sagoma = giri(UCCELLO, gira), a = Math.round(ux - sagoma[0].length / 2), b = Math.round(uy - sagoma.length / 2); conBordo(() => figura(sagoma, a, b, { ...piuma(), y: tic % 40 < 2 ? 3 : 0 }), 0); anello(ux, uy, 7, 4); for (let k = 0; k < 4; k++) p(ux + Math.cos(3.6 + k * .2) * 5.4, uy + Math.sin(3.6 + k * .2) * 5.4, 4);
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
  const casale = (c, t) => { // colombaia, casa con il tetto a coppi, porta ad arco, persiane, camino, pergola
    const n = momento === 'notte', luce = n || momento === 'tramonto' ? 6 : 1, muro = n ? 2 : 4, ombra = n ? 1 : 3, scuri = n ? 0 : 1, coppi = n ? 1 : 0;
    const finestrella = (x, y) => { box(x, y, 2, 3, luce); p(x - 1, y, scuri); p(x - 1, y + 1, scuri); p(x - 1, y + 2, scuri); box(x + 2, y, 1, 3, scuri); box(x - 1, y + 3, 4, 1, ombra); };
    sbuffi(c + 22, t - 18, n ? 2 : 4); conBordo(() => {
    box(c + 21, t - 17, 3, 6, muro); box(c + 23, t - 17, 1, 6, ombra); box(c + 20, t - 18, 5, 1, 5);
    box(c + 8, t - 9, 18, 10, muro); box(c + 25, t - 9, 1, 10, ombra); for (let k = 0; k < 4; k++) { box(c + 7 + k, t - 10 - k, 20 - k * 2, 1, 5); for (let i = k & 1; i < 20 - k * 2; i += 3) if (k < 3) p(c + 7 + k + i, t - 10 - k, coppi); } // la casa
    for (let i = 0; i < 17; i += 4) box(c + 9 + i, t - 1 + (i >> 2 & 1), 2, 1, ombra); box(c + 8, t - 9, 18, 1, ombra);
    finestrella(c + 11, t - 7); finestrella(c + 22, t - 7); box(c + 15, t - 5, 5, 6, ombra); box(c + 16, t - 6, 3, 1, ombra); box(c + 16, t - 5, 3, 6, scuri); p(c + 18, t - 2, 6);
    box(c, t - 16, 8, 17, muro); box(c + 6, t - 16, 2, 17, ombra); box(c - 1, t - 17, 10, 1, 5); box(c, t - 18, 8, 1, 5); box(c + 2, t - 19, 4, 1, 5); p(c + 3, t - 20, n ? 3 : 0); for (const i of [0, 3, 6]) p(c + i, t - 17, coppi); // la colombaia
    for (const [i, j] of [[1, -14], [3, -14], [2, -12], [4, -12]]) p(c + i, t + j, scuri); box(c, t - 10, 8, 1, 5); finestrella(c + 3, t - 7); for (const [i, j] of [[1, -2], [4, -1], [2, 0]]) box(c + i, t + j, 2, 1, ombra);
    }, n ? 0 : 1);
    box(c + 27, t - 6, 8, 1, scuri); for (const i of [29, 34]) box(c + i, t - 5, 1, 6, scuri); for (let i = 0; i < 9; i++) { box(c + 26 + i, t - 8 + (i & 1), 1, 2, i % 3 ? (n ? 1 : 2) : 3); if (i % 3 === 1) p(c + 26 + i, t - 5, 5); } // la pergola
  };
  const MONGOLFIERE = { nome: 'Mongolfiere', get sosta() { return momento === 'alba' ? .28 : .61; }, mezzo: 12, vista: 'fuori', fuori: true, trama: 'prato', fondo() {
    cielo([.42, 37], [.5, 45]); passaggi();
    const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', orlo = n ? 1 : 0, fune = n ? 3 : 0, G = Math.round(L * .79), s = osta();
    const fuoco = (sfaso, ogni = 74) => (tic + sfaso) % ogni < 26; // il bruciatore va a colpi
    // quelle in volo: di giorno alte, al tramonto basse. Di notte non si vola. Nella rossa c'è un uccellino, che per una volta si fa portare
    if (!n) { const x = Math.round(L * .35 + Math.sin(tic * .011) * 3), b = pallone(x, Math.round((al ? 22 : tr ? 25 : 20) + Math.sin(tic * .03) * 1.6), 5, 5, [1, 6, 1, 6, 1], undefined, 0); p(x - 1, b + 1, 0); p(x + 1, b + 1, 0); box(x - 1, b + 2, 3, 2, 0); if (fuoco(0, 110)) p(x, b + 1, 6); }
    const pilota = (x, y, tinte, orlo_, acceso) => {
      const b = pallone(x, y, 6, 5, tinte, undefined, orlo_), { o: c } = piuma(); for (const i of [-5, 5]) linea(x + Math.sign(i) * 2, b + 1, x + i, b + 8, 1, fune); if (acceso) box(x, b + 1, 1, 2, 6);
      conBordo(() => figura(['..ooo..', '.oyooo.', 'ggoooo.', '.555555', '.rroooo', '.rroooo'], x - 4, b + 3, { o: c, g: 6, r: 5, 5: 4, y: tic % 40 < 2 ? c : 0 }), 0); for (let i = 0; i < 5; i++) p(x + 3 + i, b + 6 + Math.round(Math.sin(tic * .4 - i)), 4); // la sciarpa al vento
      conBordo(() => box(x - 5, b + 8, 11, 5, 6), orlo_); box(x - 5, b + 8, 11, 1, 5); for (let i = -4; i < 5; i += 2) { p(x + i, b + 10, 2); p(x + i - 1, b + 11, 2); }
    };
    if (!n) pilota(Math.round(L * (al ? .7 : .52) + Math.sin(tic * .011 + 30) * 3), Math.round((tr ? 21 : 19) + Math.sin(tic * .03 + 30) * 1.2), [5, 4, 5], 0, fuoco(60, 110));
    // le colline: una lontana, una vicina con i filari, il casale e i cipressi
    const lon = (x) => Math.round(55 - 3 * Math.sin(x * .045 + .6) - 1.2 * Math.sin(x * .11) - 1.5 * Math.exp(-(((x - 18) / 16) ** 2))), vic = (x) => Math.round(61 - 2.5 * Math.sin(x * .036 + 2.6));
    for (let x = 0; x < L; x++) { const y = lon(x); box(x, y, 1, ALTA - y, n ? 1 : 3); if (n) p(x, y, 2); else p(x, y, tr || al ? 2 : 2); }
    const c = 4, t = lon(18) + 2; for (const [d, h] of [[37, 12], [41, 9], [-4, 11]]) { const x = c + d, y = lon(x) + 1; for (let j = 0; j < h; j++) box(x - (j > 1 && j < h - 1 ? 1 : 0), y - h + j, j > 1 && j < h - 1 ? 3 : 1, 1, n ? 2 : 1); } casale(c, t);
    if (al) for (let k = 0; k < 7; k++) { const l = 14 + caso(k) * 16; box((caso(k + 9) * L + tic * .05 * (k & 1 ? 1 : -1) + 99 * L) % (L + 30) - 30, 54 + k % 4 * 2, l, 1, 4); } // la nebbia
    for (let x = 0; x < L; x++) { const y = vic(x); box(x, y, 1, ALTA - y, n ? 1 : 2); p(x, y, n ? 2 : 1); if (x % 6 < 3) for (let j = y + 2; j < TERRA; j += 2) p(x + (j & 2), j, n ? 0 : 1); }
    if (momento === 'giorno') rondini(1);
    // di notte, sulla collina, altre due che si accendono a turno
    if (n) { const on = fuoco(20, 90), x = Math.round(L * .63), y = lon(x) - 14; pallone(x, y, 5, 5, on ? [5, 6, 4, 6, 5] : [1, 2, 1, 2, 1], undefined, on ? 5 : 2); box(x - 1, y + 13, 3, 2, on ? 6 : 2); const su = fuoco(65, 90), u = Math.round(L * .45); pilota(u, lon(u) - 28, su ? [5, 6, 5] : [5, 3, 5], su ? 6 : 1, su); }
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
    const pali = [0, 7, 14, 21]; conBordo(() => { for (const x of pali) { box(s + x, TERRA - 12, 3, 12, 4); p(s + x + 1, TERRA - 13, 4); } box(s - 1, TERRA - 10, 26, 2, 4); box(s - 1, TERRA - 5, 26, 2, 4); }, n ? 1 : 0); for (const x of pali) { box(s + x + 2, TERRA - 11, 1, 11, 3); p(s + x + 1, TERRA - 9, 2); p(s + x + 1, TERRA - 4, 2); }
    for (const [x, h] of [[5, 4], [12, 3], [19, 5]]) { box(s + x, TERRA - h, 1, h, n ? 3 : 1); box(s + x - 1, TERRA - h - 2, 3, 2, 5); p(s + x, TERRA - h - 1, 0); } // i papaveri
    farfalla();
  } };

  const LUOGHI = {
    oggi: [
      { nome: 'Parco', sosta: .84, vista: 'fuori', fuori: true, fondo() {
        cielo(); passaggi();
        const ferro = scuro ? 3 : 0, l = Math.round(L * .22), s = osta(), g = tic * .06 % (L * 1.6), q = Math.round(L * 1.2 - g);
        const by = 25 + Math.round(Math.sin(tic * .03) * 2); [2, 4, 5, 5, 5, 4, 3, 2].forEach((w, k) => { for (let i = -w; i <= w; i++) p(q + i, by - 5 + k, Math.abs(i) < 2 || Math.abs(i) > 3 ? 5 : 6); }); p(q - 2, by + 3, ferro); p(q + 2, by + 3, ferro); box(q - 1, by + 4, 3, 2, scuro ? 3 : 1); // la mongolfiera
        for (let x = 0; x < L; x++) { const y = Math.round(Math.min(40 + Math.abs(x - L * .34) * .55, 43 + Math.abs(x - L * .8) * .5, 47 + Math.abs(x - L * .56) * .5) + caso(x) * 1.3), neve = y < 47 ? 3 + (x * 7 % 3) : 0; const vetta = [.34, .8, .56].map((c) => x - L * c).reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a)), buia = vetta > 0; for (let j = y; j < 60; j++) { const ne = j - y < neve - (buia ? 1 : 0), o_ = buia && vetta > (j - y) * .35; p(x, j, ne ? (o_ ? (scuro ? 2 : 3) : scuro ? 3 : 4) : o_ ? (scuro ? 0 : 2) : scuro ? 1 : 3); } p(x, y - 1, scuro ? 0 : 2); } // i monti con la neve, il versante in luce e quello in ombra
        const colle1 = (x) => Math.round(54 - 4 * Math.exp(-(((x - L * .72) / 17) ** 2)) - 1.5 * Math.sin(x * .07 + 1)); for (let x = 0; x < L; x++) box(x, colle1(x), 1, 20, scuro ? 1 : 3); for (let x = -1; x < L + 4; x += 4) if (Math.abs(x - L * .72) > 11) { const y = colle1(x); if (caso(x) > .62) for (let j = 0; j < 8; j++) box(x - (j >> 2), y - 7 + j, 1 + (j >> 2) * 2, 1, scuro ? 0 : 1); else chioma(x, y, 4, 4, x, scuro ? [0, 1, 2] : [1, 2, 2]); } // il bosco: chiome tonde e qualche abete
        figura(OSSERVATORIO, Math.round(L * .67), 37, scuro ? { m: 2, l: 6 } : { m: 1, l: 4 }); // l'osservatorio sulla collina
        if (!scuro) rondini(1);
        for (const [x, h] of [[.145, 7], [.295, 6], [.845, 7]].map(([u, h_]) => [Math.round(L * u), h_])) conBordo(() => { chioma(x, 55, h - 2, h - 2, x, scuro ? [0, 1, 2] : [1, 2, 3]); }, scuro ? 0 : 1); // i bossi a palla
        for (let x = 0; x < L; x++) { box(x, 58, 1, TERRA - 58, scuro ? 1 : 2); p(x, 58, 3); for (let j = 59; j < 64; j++) { const c = caso(x * 3 + j * 29); if (c > .72) p(x, j, scuro ? 0 : 1); else if (c < .1) p(x, j, 3); } } // la siepe squadrata
        for (let x = 1; x < L; x += 4) { const c = x & 4 ? 4 : 6, y = 62 + (x % 2), m_ = Math.round(Math.sin(tic * .06 + x * .4) * .6); box(x, y + 1, 1, TERRA - y - 1, scuro ? 2 : 1); box(x - 1 + m_, y, 2, 2, scuro && c === 4 ? 3 : c); } // l'aiuola: gialla e bianca, perché il rosso è dei fiori delle task fatte
        // la fontana: vasca con l'acqua che si muove, coppa in alto, zampillo e veli d'acqua che ricadono
        const v = Math.round(L * .635), z = TERRA, pietra = 4, ombra = scuro ? 2 : 3, filo = scuro ? 0 : 1, goccia = (k) => (scuro ? (k & 1 ? 4 : 3) : k & 1 ? 2 : 4);
        conBordo(() => { box(v - 12, z - 11, 25, 1, pietra); box(v - 14, z - 10, 29, 3, 2); box(v - 16, z - 8, 33, 2, pietra); [14, 14, 13, 13].forEach((w, j) => box(v - w, z - 6 + j, w * 2 + 1, 1, pietra)); box(v - 15, z - 2, 31, 2, pietra); }, filo);
        for (let i = -13; i < 14; i++) { const u = (i + (tic >> 2)) % 7; p(v + i, z - 10, u === 0 || u === 1 ? 4 : 2); p(v + i, z - 9, (i - (tic >> 2) + 70) % 6 === 0 ? 3 : 2); } for (let i = -11; i < 12; i += 5) box(v + i, z - 5, 3, 3, ombra); box(v - 15, z - 1, 31, 1, ombra); // la vasca, con le formelle
        conBordo(() => { box(v - 1, z - 19, 3, 9, pietra); box(v - 2, z - 12, 5, 2, pietra); [8, 8, 6, 3].forEach((w, j) => box(v - w, z - 22 + j, w * 2 + 1, 1, pietra)); box(v - 1, z - 26, 3, 4, pietra); }, filo); box(v + 1, z - 18, 1, 7, ombra); box(v - 5, z - 20, 11, 1, ombra); box(v - 7, z - 22, 15, 1, 2); conBordo(() => [1, 3, 3, 1].forEach((w, j) => box(v - (w >> 1), z - 30 + j, w, 1, pietra)), filo); p(v + 1, z - 28, ombra); for (let j = 0; j < 4; j++) for (let i = 9 + (j & 1); i < 14; i += 2) p(v + i, z - 6 + j, ombra); for (let i = -12; i < 12; i += 5) p(v + i + 2, z - 4, filo); // la pigna in cima, le formelle scolpite, il fianco in ombra
        
        for (const d of [-1, 1]) { for (let k = 0; k < 6; k++) { const u = (tic * .55 + k * 2.4) % 12 / 12; p(v + d * u * 6, z - 27 - Math.sin(u * Math.PI) * 6 + u * u * 4, goccia(k)); } for (let k = 0; k < 9; k++) { const u = (tic * .6 + k * 1.4) % 12.6 / 12.6; box(v + d * (8 + Math.sqrt(u) * 3.5), z - 21 + u * u * 11, 1, 2, goccia(k)); } const s = tic + d * 3 & 7; if (s < 5) for (const e of [-1, 1]) p(v + d * 11.5 + e * (1 + s * .5), z - 11 - Math.sin(s / 4 * Math.PI) * 2, goccia(1)); }
        const k_ = tic % 90, scuote = k_ > 52 && k_ < 76, ux = v - 12 + (scuote ? tic & 1 : 0); posato(ux, z - 10 + (k_ > 20 && k_ < 40 && k_ % 8 < 4 ? 1 : 0), volta(UCCELLO).slice(0, 6)); box(v - 13, z - 10, 12, 1, 4); // l'uccellino fa la doccia sotto il velo d'acqua, poi si scrolla
        if (scuote) for (let i = 0; i < 9; i++) { const u = (tic * .9 + i * 1.3) % 7, a = -Math.PI * (i + .5) / 9; p(ux + 5 + Math.cos(a) * (6 + u), z - 13 + Math.sin(a) * (4 + u * .6), goccia(i)); }
        const a1 = Math.round(L * .06), a2 = Math.round(L * .95); alberello(a1, 25, 10, 3); alberello(a2, 27, 11, 9);
        for (const a of [a1, a2]) { for (let j = 0; j < 12; j += 3) p(a + (j >> 1 & 1), TERRA - 3 - j, scuro ? 2 : 1); for (const i of [-4, -2, 3, 5]) box(a + i, TERRA - 2 - (i & 1), 1, 2 + (i & 1), scuro ? 2 : 1); } // la corteccia e i ciuffi ai piedi
        conBordo(() => { [1, 3, 5, 7].forEach((w, j) => box(a1 + 1 - (w >> 1), TERRA - 20 + j, w, 1, 5)); box(a1 - 1, TERRA - 16, 5, 5, 6); }, scuro ? 0 : 0); box(a1 + 1, TERRA - 15, 1, 2, 0); p(a1 + 1, TERRA - 12, 0); // la casetta degli uccellini
        for (let i = 0; i < 4; i++) { const u = (tic * .2 + i * 13) % 52; if (u < 27) box((i & 1 ? a2 - 8 : a1 + 6) + Math.sin(u * .3 + i) * 4, 40 + u, 2, 1, i & 2 ? 5 : 6); } // qualche foglia che cade
        box(0, TERRA, L, 1, scuro ? 3 : 1); box(0, TERRA + 1, L, 3, scuro ? 2 : 3); for (let x = 1; x < L; x += 3) if (caso(x) > .45) box(x, TERRA + 1 + Math.floor(caso(x + 5) * 3), 1 + x % 2, 1, scuro ? 1 : caso(x + 9) > .5 ? 4 : 2); for (const [a, w] of [[a1 - 3, 9], [l - 3, 10], [s - 1, 20], [v - 16, 36], [a2 - 3, 9]]) box(a, TERRA + 1, w, 1, scuro ? 1 : 2); sfuma(TERRA + 4, scuro ? 1 : 2); for (let x = 0; x < L; x += 7) { box(x, TERRA + 4, 6, 2, scuro ? 3 : 4); box(x, TERRA + 5, 6, 1, scuro ? 2 : 3); } // il vialetto di ghiaia con le ombre, il cordolo di pietra, poi il prato
        if (scuro) for (let j = 0; j < 34; j++) for (let i = -3 - (j >> 2); i <= 3 + (j >> 2); i++) if ((i + j * 2) % 5 === 0) p(l + 1 + i, TERRA - 32 + j, j > 30 ? 6 : 2); // la luce del lampione
        box(l, TERRA - 29, 2, 29, ferro); box(l - 1, TERRA - 20, 4, 1, ferro); box(l - 1, TERRA - 5, 4, 3, ferro); box(l - 2, TERRA - 2, 6, 2, ferro); box(l - 2, TERRA - 30, 6, 1, ferro); [4, 5, 6, 6, 6].forEach((w, k) => { box(l + 1 - Math.ceil(w / 2), TERRA - 31 - k, w, 1, ferro); if (k < 4) box(l + 2 - Math.ceil(w / 2), TERRA - 31 - k, w - 2, 1, momento === 'giorno' ? 4 : 6); }); box(l - 3, TERRA - 36, 8, 1, ferro); box(l - 1, TERRA - 37, 4, 1, ferro); p(l, TERRA - 38, ferro); p(l + 1, TERRA - 38, ferro);
        for (const d of [-1, 1]) { const x = l + (d > 0 ? 6 : -5); box(d > 0 ? l + 2 : l - 5, TERRA - 22, 5, 1, ferro); p(x, TERRA - 21, ferro); conBordo(() => { box(x - 2, TERRA - 18, 5, 2, scuro ? 2 : 1); [5, 6, 5, scuro ? 3 : 4, 5].forEach((c, i) => box(x - 2 + i, TERRA - 20 + (i & 1), 1, 2, c)); }, scuro ? 1 : 0); p(x - 2, TERRA - 16, scuro ? 3 : 2); p(x + 2, TERRA - 15, scuro ? 3 : 2); } // i cesti di gerani appesi al lampione
        conBordo(() => { for (const y of [12, 9, 6]) box(s, TERRA - y, 17, 2, 5); }, 0); for (const x of [1, 14]) { box(s + x, TERRA - 12, 2, 7, ferro); box(s + x, TERRA - 4, 2, 4, ferro); } for (const x of [-1, 16]) { box(s + x, TERRA - 8, 2, 4, ferro); box(s + x + (x < 0 ? -1 : 0), TERRA - 9, 3, 1, ferro); } for (const x of [-2, 18]) p(s + x, TERRA - 8, ferro); // la panchina rossa, con i braccioli di ferro arricciati
        farfalla();
      } },
      MONGOLFIERE,
      { nome: 'Spiaggia', vista: 'fuori', fuori: true, trama: 'sabbia', fondo() {
        const sx = cielo([.25, 44], [.52, 42]), or = 45, tr = momento === 'tramonto', al = momento === 'alba', riva = (x) => Math.round(59 + Math.sin(x * .08 + tic * .06) * 1.6); passaggi();
        aria(0, or, L, 16, p, scuro ? [1, 7, 1] : tr ? [2, 3, 8] : [2, 3, 8, 8]); if (!scuro) box(0, or, L, 1, 1); // il mare: scuro al largo, chiaro a riva
        for (let i = 0; i < 26; i++) { const j = 1 + i % 13; box((caso(i) * L + tic * .12 * (j & 1 ? 1 : -1) + L * 999) % L, or + j, 3 + i % 3, 1, scuro ? 2 : tr ? (i % 3 ? 6 : 5) : al && i % 3 === 1 ? 6 : i % 3 ? 4 : 2); }
        for (let j = 0; j < 12; j += 2) { const w = 3 + Math.floor(caso(j + (tic >> 3)) * 5) + (j >> 2); box(sx - (w >> 1), or + j, w, 1, scuro ? 4 : 6); } // il riflesso
        const b = Math.round((L * .5 + tic * .05) % (L + 24) - 12), by = or + 1; for (let k = 0; k < 8; k++) { box(b + 1, by - 9 + k, 1 + k * .6, 1, scuro ? 3 : 4); if (k > 2) box(b - (k - 2) * .5, by - 9 + k, (k - 2) * .5, 1, 5); } box(b - 4, by, 10, 1, scuro ? 3 : 0); box(b - 3, by + 1, 8, 1, scuro ? 3 : 0); // una vela al largo
        const f = Math.round(L * .82); // il faro, sugli scogli
        if (scuro) { const g = Math.cos(tic * .06); for (let k = 5; k < 60; k++) for (let j = -k * .13; j <= k * .13; j++) if ((k + Math.round(j)) % 3 === 0) p(f + 5 + g * k, 26 + j, 6); }
        for (let y = 29; y < 56; y++) { const w = 3 + (y - 29) * .07; box(f + 5 - w - 1, y, w * 2 + 2, 1, scuro ? 2 : 0); box(f + 5 - w, y, w * 2, 1, (y - 29) / 6 & 1 ? 5 : 4); box(f + 4 + w, y, 1, 1, (y - 29) / 6 & 1 ? 1 : 3); }
        box(f - 1, 28, 13, 1, scuro ? 3 : 0); for (const i of [-1, 11]) box(f + i, 26, 1, 2, scuro ? 3 : 0); box(f + 2, 23, 7, 5, scuro ? 3 : 0); box(f + 3, 24, 5, 4, 6); p(f + 5, 24, 4); box(f + 3, 21, 5, 2, 5); p(f + 5, 20, 5);
        for (const y of [32, 44]) box(f + 5, y, 1, 3, scuro ? 6 : 1); box(f + 4, 51, 3, 5, scuro ? 0 : 1); p(f + 4, 53, 6); // le finestrelle e la porta
        for (let x = f - 11; x < L; x++) { const q = x - f + 11, h = Math.round(Math.min(7, q * .7) + caso(x >> 1) * 2 - (Math.abs(x - f - 5) < 5 ? 1 : 0)); box(x, 62 - h, 1, h, scuro ? 1 : 1); p(x, 62 - h, scuro ? 3 : 2); if (caso(x + 7) > .6) p(x, 64 - h, scuro ? 0 : 0); if ((x + (tic >> 3)) % 5 < 3) p(x, 58 + Math.round(Math.sin(x * .5 + tic * .1)), 4); } // gli scogli, con la schiuma
        rondini(scuro ? 3 : 1); // i gabbiani
        // l'uccellino fa surf: la tavola, l'onda che lo spinge e la scia
        const ux = Math.round(L + 14 - tic * .6 % (L + 46)), uy = or + 11 + Math.round(Math.sin(tic * .12) * 1.3), schiuma = scuro ? 3 : 4;
        for (let i = 0; i < 20; i++) { const h = Math.round(6 * Math.sin(Math.min(1, (i + 3) / 7) * Math.PI / 2) * (1 - i / 21)); box(ux + 7 + i, uy + 2 - h, 1, h, scuro ? 7 : 2); p(ux + 7 + i, uy + 1 - h, schiuma); if ((i + tic) % 4 === 0) p(ux + 7 + i, uy + 2 - (h >> 1), schiuma); } for (let i = 0; i < 4; i++) p(ux + 5 + i, uy - 5 + (i ? 0 : 1), schiuma);
        posato(ux, uy); conBordo(() => { box(ux - 1, uy, 13, 1, 6); p(ux - 2, uy - 1, 6); box(ux + 2, uy, 3, 1, 5); }, 0); for (let i = 0; i < 7; i++) p(ux - 4 + i * 2, uy + 2 + (i + tic & 1), schiuma);
        for (let x = 0; x < L; x++) { const y = riva(x); box(x, y, 1, 1, 4); box(x, y + 1, 1, 2, scuro ? 7 : 3); for (let j = y + 3; j < ALTA; j++) p(x, j, scuro ? 2 : (x + j) & 1 ? 4 : 6); if (scuro) p(x, y + 3, 1); } // la schiuma, la sabbia bagnata e quella asciutta
        for (let i = 0; i < 40; i++) p(caso(i + 3) * L, 63 + caso(i + 60) * 6, scuro ? (i & 1 ? 1 : 3) : i % 4 ? 3 : 5);
        const o_ = Math.round(L * .11), s = osta(); box(o_ - 10, TERRA - 1, 23, 3, 5); for (let i = 0; i < 23; i += 4) box(o_ - 10 + i, TERRA - 1, 2, 3, 4); for (const i of [-11, 13]) for (const j of [-1, 1]) p(o_ + i, TERRA + j, scuro ? 3 : 1); // il telo
        box(o_, TERRA - 26, 1, 26, scuro ? 4 : 0); for (let k = 0; k < 8; k++) { const w = Math.round(Math.sqrt(k + 1) * 4.2); for (let i = -w; i <= w; i++) p(o_ + i, TERRA - 32 + k, Math.abs(i) === w || !k ? (scuro ? 3 : 0) : Math.floor((i / (w + 1) + 1) * 3.5) & 1 ? 4 : 5); } for (let i = -11; i <= 11; i += 2) p(o_ + i, TERRA - 24, i & 2 ? 5 : 4); p(o_, TERRA - 33, 6); // l'ombrellone, con la frangia
        conBordo(() => { [5, 5, 4, 4, 3].forEach((w, j) => box(o_ + 6 + (5 - w >> 1), TERRA - 6 + j, w, 1, j === 1 ? 4 : 5)); }, 0); linea(o_ + 6, TERRA - 8, o_ + 8, TERRA - 11, 1, scuro ? 4 : 0); // il secchiello
        conBordo(() => { box(s + 1, TERRA - 5, 16, 5, 6); for (const i of [1, 7, 13]) { const su = i === 7 ? 3 : 0; box(s + i, TERRA - 9 - su, 4, 5 + su, 6); box(s + i, TERRA - 10 - su, 1, 1, 6); box(s + i + 3, TERRA - 10 - su, 1, 1, 6); } }, scuro ? 1 : 0); // il castello di sabbia
        for (const i of [1, 7, 13]) box(s + i + 3, TERRA - 8 - (i === 7 ? 3 : 0), 1, 8, 5); for (const i of [2, 14]) box(s + i, TERRA - 7, 1, 2, 0); box(s + 8, TERRA - 4, 2, 4, 0); p(s + 8, TERRA - 9, 0); box(s + 9, TERRA - 17, 1, 5, scuro ? 4 : 0); box(s + 10, TERRA - 17, 3 + (tic >> 3 & 1), 2, 5); for (const [i, c] of [[5, 4], [12, 5]]) p(s + i, TERRA - 2, c);
        const g = Math.round(L * .62 + Math.sin(tic * .035) * L * .1); conBordo(() => figura(['r.....r', 'rr...rr', '.rororr', '..rrrr.', tic & 2 ? '.r.r.r.' : 'r.r.r.r'], g, TERRA - 3, { r: 5, o: 4 }), scuro ? 1 : 0); // il granchio
        sfuma(TERRA + 3, scuro ? 2 : 4);
      } },
      { nome: 'Neve', vista: 'fuori', fuori: true, sosta: .67, mezzo: 14, trama: 'neve', fondo() { // un lago ghiacciato sotto la grande cima: l'uccellino pesca nel buco, la baita è vicina
        const n = momento === 'notte', tr = momento === 'tramonto', sera = n || tr, neve_ = n ? 3 : 4, ombra = n ? 1 : 3, roccia = n ? 0 : 2, bosco = n ? 1 : 2, vicino = n ? 0 : 1;
        cielo([.12, 38], [.7, 38]); if (n) for (const [q, h, k] of [[25, 7, 0], [31, 6, 2.4]]) for (let x = 0; x < L; x++) { const y = Math.round(q + Math.sin(x * .06 + tic * .015 + k) * 3), r = h - 2 + Math.round(Math.sin(x * .5 + tic * .05) * 2); for (let j = 0; j < r; j++) if (j < 2 || (x + (j >> 1)) % (j < 4 ? 2 : 3) === 0) p(x, y - j, j < 1 ? 3 : j < 4 ? 2 : 1); } passaggi(); // di notte, l'aurora
        const vetta = L * .4, cima_ = (x) => { const d = x - vetta; return 24 + (d < 0 ? Math.min(-d * 1.15, 12 - d * .42) : d < 5 ? d * 1.5 : 7.5 + (d - 5) * .62) + caso(x) * 1.6; };
        for (let x = 0; x < L; x++) { const y = Math.round(50 - 6 * Math.abs(Math.sin(x * .045 + 2)) - 2 * Math.abs(Math.sin(x * .13))); for (let j = y; j < 58; j++) p(x, j, j - y < 3 ? neve_ : ombra); } // le montagne lontane
        for (let x = 0; x < L; x++) { const y = Math.round(cima_(x)); for (let j = y; j < 58; j++) { const spigolo = vetta + (j - 24) * .28 + Math.sin(j * .7) * 1.5, buio = x > spigolo, r = caso((x + j >> 1) * 5 + (j >> 2) * 11); p(x, j, j === y ? neve_ : buio ? (r > .62 ? roccia : r > .5 ? neve_ : (x + j) & 1 ? ombra : roccia) : r > .84 ? roccia : r > .74 ? ombra : neve_); } } // la grande cima: un fianco al sole, l'altro in ombra
        const fx = (tic * .16) % (L + 40) - 20, cavo = (x) => 27 + (x / L) * 9 + Math.sin(x / L * Math.PI) * 3; for (let x = 0; x < L; x++) if (x & 1 || !n) p(x, cavo(x), n ? 2 : 1); const fy = Math.round(cavo(fx)); box(fx, fy, 1, 3, vicino); conBordo(() => { box(fx - 4, fy + 3, 9, 5, 5); box(fx - 3, fy + 4, 7, 2, sera ? 6 : 4); }, n ? 1 : 0); // la funivia
        for (let x = 0; x < L; x += 3) { const h = 5 + Math.floor(caso(x) * 5); for (let j = 0; j < h; j++) box(x - (j >> 1), 58 - h + j, (j >> 1) * 2 + 1, 1, bosco); if (caso(x + 4) > .4) p(x, 58 - h, 4); } // il bosco sull'altra riva
        const v = Math.round(L * .26); for (const [i, h] of [[-13, 5], [-7, 6], [7, 6]]) { conBordo(() => { box(v + i, 58 - h, 6, h, vicino || 1); for (let k = 0; k < 3; k++) box(v + i - 1 + k, 57 - h - k, 8 - k * 2, 1, 4); }, n ? 0 : 1); box(v + i + 2, 60 - h, 2, 2, 6); } conBordo(() => { box(v, 47, 5, 11, n ? 2 : 3); for (let k = 0; k < 4; k++) box(v + (k >> 1), 46 - k, 5 - (k >> 1) * 2, 1, 5); p(v + 2, 42, 5); }, n ? 0 : 1); box(v + 1, 49, 3, 3, 4); p(v + 2, 50, 0); p(v + 2, 55, 6); // il paese, con il campanile
        box(0, 58, L, 8, n ? 1 : 3); box(0, 58, L, 1, neve_); for (let i = 0; i < 16; i++) { const x = caso(i + 3) * L; box(x, 60 + i % 6, 4 + i % 5, 1, n ? 2 : 4); } for (const [q, y] of [[.12, 60], [.62, 62], [.44, 64]]) linea(L * q, y, L * q + 9, y + 2, 1, n ? 0 : 2); if (sera) for (let j = 0; j < 6; j++) for (const i of [-10, -4, 2, 10]) if (j + (tic >> 3) + i & 1) p(v + i, 59 + j, 6); // il ghiaccio, con le crepe e i riflessi
        // la baita, vicina: metà resta fuori
        const b = Math.round(L * .76), w = L - b + 6, colmo = b + 20; conBordo(() => {
          box(b + 4, 40, w, TERRA - 40, 1); for (let x = b - 3; x < L; x++) { const y = Math.round(24 + Math.abs(x - colmo) * .72); box(x, y, 1, 6, neve_ === 3 ? 3 : 4); box(x, y + 5, 1, 2, n ? 2 : 3); } }, 0);
        for (let x = b + 4; x < L; x++) { const y = Math.round(31 + Math.abs(x - colmo) * .72); for (let j = y; j < TERRA; j++) p(x, j, (j - 31) % 4 === 0 ? 0 : (x * 7 + (j >> 2) * 5) % 23 === 0 ? 0 : n ? 1 : 2); } for (let j = 45; j < TERRA; j += 4) box(b + 2, j - 1, 4, 3, n ? 2 : 3), p(b + 3, j, 0); // i tronchi incastrati
        for (let x = b - 2; x < L; x += 4) { const y = Math.round(31 + Math.abs(x - colmo) * .72); box(x, y, 1, 2 + x % 3, 4); } // i ghiaccioli
        box(b + 9, 45, 12, 11, 0); box(b + 10, 46, 10, 9, 6); box(b + 14, 46, 2, 9, 0); box(b + 10, 50, 10, 1, 0); box(b + 7, 45, 2, 11, 5); box(b + 21, 45, 2, 11, 5); box(b + 8, 56, 14, 2, neve_); for (let i = 0; i < 12; i += 3) p(b + 9 + i, 55, 5); // la finestra con le imposte
        if (sera) for (let j = 0; j < 7; j++) for (let i = -j; i < 12 + j; i += 2) p(b + 8 + i + (j & 1), 60 + j, 6); 
        for (const [i, k] of [[0, 5], [4, 6]]) { linea(b - 4 + i, TERRA, b + 1 + i, TERRA - 20, 1, k); p(b + 1 + i, TERRA - 21, k); } box(b - 4, TERRA - 3, 10, 3, neve_); // gli sci piantati nella neve
        // l'abete carico, in primo piano a sinistra
        const ax = 3; box(ax - 1, TERRA - 5, 4, 5, 0); for (let k = 0; k < 5; k++) { const y = 23 + k * 8, r = 4 + k * 2.6; conBordo(() => { for (let j = 0; j < 10; j++) { const q = Math.round(r * (j + 2) / 11); box(ax - q, y + j, q * 2 + 1, 1, j < 4 + (k & 1) ? neve_ : vicino === 0 ? 1 : 1); if (j === 9) for (let i = -q; i <= q; i += 3) box(ax + i, y + j, 2, 1, neve_); } }, 0); } for (const [i, j, k] of [[2, 31, 5], [5, 40, 6], [1, 46, 5], [9, 50, 5], [4, 57, 6], [11, 59, 6]]) box(ax + i, j, 2, 2, (tic >> 4) + i & 3 ? k : 4);
        for (let x = 0; x < L; x++) { const y = Math.round(TERRA - 1 - Math.max(0, 3 - Math.abs(x - 6) * .2) - Math.max(0, 2 - Math.abs(x - L + 10) * .12)); box(x, y, 1, TERRA - y, neve_); }
        // l'uccellino pesca: berretto, sciarpa, canna, secchio e il buco nel ghiaccio
        const s = osta(), g = tic % 200, tira = g > 150, su = tira ? Math.min(7, (g - 150) >> 1) : 0, trema = g > 130 && g < 150 ? tic & 1 : 0, bx = s + 15; for (let i = -7; i <= 7; i++) { const h = Math.round(Math.sqrt(1 - (i / 7.6) ** 2) * 2); box(s + 4 + i, TERRA - 1 - h, 1, h * 2, neve_); if (Math.abs(i) < 6) box(s + 4 + i, TERRA - 1 - Math.max(0, h - 1), 1, Math.max(1, h * 2 - 2), 0); } // il buco
        conBordo(() => { box(bx + 1, TERRA - 5, 9, 5, 5); box(bx, TERRA - 6, 11, 1, 6); }, 0); posato(bx + 1, TERRA - 6, UCCELLO.slice(0, 7)); conBordo(() => { box(bx + 3, TERRA - 15, 5, 2, 5); box(bx + 5, TERRA - 17, 2, 2, 4); }, 0); box(bx + 2, TERRA - 14, 6, 1, 4); box(bx + 3, TERRA - 10, 6, 1, 6); for (let j = 0; j < 3; j++) p(bx + 9 + (tic >> 3 & 1 && j ? 1 : 0), TERRA - 10 + j, 6);
        const px = s + 5, py = TERRA - 13 - (tira ? 2 : 0) + trema; linea(bx + 3, TERRA - 8, px, py, 1, n ? 3 : 0); for (let y = py; y < TERRA - 1 - su; y++) if (!n || y & 1) p(px - 1, y, n ? 3 : 1); if (tira) conBordo(() => figura(['.oo.', 'oooo', '.oo.', 'o..o'], px - 3, TERRA - 3 - su + (tic & 1), { o: 6 }), 0); else { box(px - 2, TERRA - 2 + trema, 2, 1, 5); p(px - 2, TERRA - 3 + trema, 4); } // ogni tanto abbocca
        suolo(n ? 2 : 3, n ? 2 : 4); neveCade(0, 18, L, 48, 30, n ? 4 : 2);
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
        const s = osta(), g = tic >> 2 & 1; box(s + 1, TERRA - 6, 15, 3, 4); box(s + 3, TERRA - 8, 7, 2, 5); box(s + 13, TERRA - 11, 1, 5, 3); box(s + 12, TERRA - 13, 4, 3, 4); p(s + 12 + (o.x > s + 8 ? 3 : 0), TERRA - 12, 0); for (const i of [1, 7, 13]) { box(s + i, TERRA - 3, 3, 3, 3); p(s + i + g, TERRA - 2, 0); } box(s + 3, TERRA - 9, 7, 1, 2); for (const i of [4, 6, 8]) p(s + i, TERRA - 9, 3); box(s + 1, TERRA - 4, 15, 1, 6); posato(s + 1, TERRA - 8 - (tic % 60 < 4 ? 1 : 0), volta(UCCELLO)); anello(s + 5.5, TERRA - 12, 6.6, 4); linea(s + 10, TERRA - 6, s + 11, TERRA - 9, 1, 4); // il rover: lo guida un uccellino con il casco
        box(0, TERRA, L, 3, 2); for (let x = 0; x < L; x += 1) p(x, TERRA, 3); for (let k = 0; k < 8; k++) { const x = Math.round(caso(k) * L); box(x, TERRA + 1 + k % 2, 4, 1, 1); p(x + 4, TERRA + 1 + k % 2, 3); } sfuma(TERRA + 3, 2);
      } },
    ],
    corsi: [
      { nome: 'Biblioteca', vista: 'finestra', fuori: false, sposta: 8, tappeto: 37, fondo(m) {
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
      { nome: 'Serra', vista: 'fuori', sposta: 8, laptop: true, trama: 'prato', fuori: false, fondo(m) {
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
        const q = m - 28; box(q - 4, arco(q), 1, 5, foglia); box(q + 4, arco(q), 1, 5, foglia); for (const [i, h] of [[-6, 6], [-3, 9], [1, 10], [5, 7]]) for (let j = 0; j < h; j++) box(q + i + (j >> 1 & 1) + (j > 4 ? Math.round(Math.sin(tic * .05 + i)) : 0), 27 + j, 2, 1, j === h - 1 ? 6 : j & 2 ? 2 : foglia); conBordo(() => { box(q - 5, 24, 11, 4, 5); }, 0); // il cesto appeso
        const r = m + 41; for (const y of [41, 54]) { box(r, y, L - r, 2, legno); } box(r, 41, 1, TERRA - 41, legno); box(L - 2, 41, 1, TERRA - 41, legno); // lo scaffale
        figura(['..5..', '..#..', '#.#..', '#.#.#', '###.#', '..###', '..#..'], r + 2, 30, { '#': foglia, 5: 5 }); box(r + 1, 37, 7, 4, 5); uccellino(r + 11, 41); // il cactus e l'uccellino
        for (let k = 0; k < 3; k++) { const x = r + 3 + k * 7, c = [6, 5, 4][k]; box(x + 1, 46, 1, 5, foglia); p(x, 49, foglia); p(x + 2, 48, foglia); box(x, 44, 3, 3, c); p(x + 1, 43, c); box(x - 1, 51, 5, 3, scuro ? 3 : 1); } // i tulipani
        conBordo(() => { box(r + 5, TERRA - 7, 9, 7, 3); linea(r + 4, TERRA - 4, r + 1, TERRA - 8, 1, 3); box(r, TERRA - 9, 3, 2, 3); }, 0); box(r + 14, TERRA - 6, 2, 1, 0); box(r + 15, TERRA - 6, 1, 4, 0); box(r + 6, TERRA - 5, 7, 1, 4); farfalla(); // l'annaffiatoio
      } },
      { nome: 'Cascata', vista: 'fuori', trama: 'onde', fuori: false, aperto: true, acqua: 65, laptop: true, banco: () => 40, bordo: () => 72, cima: () => 59, cielo: { alba: [4, 6, 3], giorno: [4], tramonto: [2, 5, 6], notte: [0] }, fondo() { // una palafitta sull'acqua, davanti a una cascata nella giungla
        const n = momento === 'notte', tr = momento === 'tramonto', al = momento === 'alba', D = 72, P = 59, ac = 64, c = D + Math.round((L - D) * .38), fo = n ? [0, 1, 2] : [1, 2, 3], roccia = n ? 0 : 1, acqua = n || tr ? 1 : 2, luce = tr ? 6 : n ? 3 : 4, legno = n ? 2 : 1, chiaro = n ? 3 : 6;
        aria(0, 18, L, 34); if (n) stelle(26, 24); sole(60, al || tr ? 35 : 32, 4); if (momento === 'giorno') rondini(2);
        colle(n ? 1 : 3, 43, 3, .11, 1); for (let k = 0; k < 9; k++) chioma(k * 10 + 2, 50 + k % 3, 7, 5, k * 4, fo); // la giungla in fondo
        for (let x = D - 12; x < L; x++) { const d = Math.abs(x - c), y = Math.round(d < 10 ? 24 : 19 + (x < c ? Math.max(0, d - 14) * 1.5 : 0) + caso(x >> 1) * 2); for (let j = y; j < ac; j++) p(x, j, d > 9 && caso((x >> 2) * 7 + (j >> 2) * 3) > .74 ? (n ? 1 : 2) : (x * 3 + (j >> 1)) % 13 === 0 ? 0 : roccia); box(x, y - 1, 1, 2, fo[2]); if (x % 4 === 0) box(x, y + 1, 1, 2 + x % 3, fo[1]); } // la parete, con il muschio sull'orlo
        for (let y = 23; y < ac; y++) { const w = y < 40 ? 7 : 9; for (let x = c - w; x <= c + w; x++) { const u = caso(x * 3 + Math.floor((y - tic * 1.1 + 9000 + caso(x) * 20) / 6) * 11); p(x, y, u > .3 || Math.abs(x - c) === w ? 4 : u > .08 ? 3 : 2); } } // l'acqua che cade in due salti
        for (let x = c - 9; x <= c + 9; x++) { const salta = Math.abs(x - c + 3) < 2 || Math.abs(x - c - 4) < 2, y = 21 + Math.round(caso(x + 2) * 1.6); for (let j = 18; j <= y + 2; j++) if (!salta || j < y - 1) p(x, j, j < y - 1 ? fo[2] : j < y ? fo[1] : 0); } // il ciglio di roccia e foglie: l'acqua passa da due varchi, e si stacca dal cielo
        for (const [i, w] of [[-11, 4], [8, 4]]) { box(c + i, 40, w, 3, roccia); box(c + i, 39, w, 1, fo[2]); } for (let i = -8; i < 9; i += 2) p(c + i + (tic >> 1 & 1), 39 - (tic + i * 3 >> 1 & 1), 4);
        box(0, ac, L, ALTA, acqua); for (let i = 0; i < 26; i++) box((caso(i) * L + tic * .08 * (i & 1 ? 1 : -1) + 99 * L) % L, ac + 1 + i % 8, 3 + i % 4, 1, i % 3 ? luce : n ? 2 : tr ? 5 : 3); // la pozza
        for (let i = 0; i < 26; i++) { const t = (tic + i * 5) % 16; p(c - 12 + caso(i) * 25 + Math.sin(t) * 1.2, ac - t * .45, 4); } box(c - 11, ac, 23, 1, 4); box(c - 8, ac + 1, 17, 1, 4);
        if (momento === 'giorno') for (const [r, k] of [[21, 5], [20, 5], [19, 6], [18, 6], [17, 3]]) for (let a = 0; a < 70; a++) { const q = Math.PI * (1.04 + a / 70 * .8), x = Math.round(c + 2 + Math.cos(q) * r), y = Math.round(ac + Math.sin(q) * r); if ((x + y) & 1) p(x, y, k); } // l'arcobaleno negli spruzzi
        if (al) for (let k = 0; k < 7; k++) box((caso(k + 4) * L + tic * .06 * (k & 1 ? 1 : -1) + 99 * L) % (L + 30) - 30, 45 + k * 2, 14 + k * 2, 1, 4); // la nebbia del mattino
        // la palafitta: i pali nell'acqua con le croci, il pavimento di tronchi, la scaletta
        box(0, P + 3, D, 4, 0); box(0, ac, D, 9, n ? 0 : 1); for (let i = 0; i < 12; i++) box((caso(i + 60) * D + tic * .05) % (D - 5), ac + 1 + i % 7, 4, 1, n ? 1 : 2);
        for (const x of [4, 20, 36, 52]) { linea(x + 2, P + 4, x + 15, ac + 4, 1, n ? 1 : 0); linea(x + 15, P + 4, x + 2, ac + 4, 1, n ? 1 : 0); } for (const x of [3, 19, 35, 51, 67]) { box(x, P + 3, 4, 12, 0); box(x + 1, P + 3, 2, 11, chiaro); box(x + 2, P + 3, 1, 11, n ? 2 : 3); p(x + 1, P + 7, 0); box(x - 1 + (tic >> 4 & 1), ac + 5, 6, 1, luce); }
        box(-1, P, D + 1, 4, 0); box(0, P, D, 1, chiaro); box(0, P + 1, D, 2, n ? 2 : 3); for (let x = 3; x < D; x += 6) box(x, P + 1, 1, 2, legno);
        for (const i of [0, 6]) { box(D + i, P - 1, 2, 14, 0); box(D + i, P, 1, 12, chiaro); } for (let y = P + 2; y < ac + 5; y += 3) box(D + 2, y, 4, 1, chiaro); // la scaletta
        box(0, P - 8, D - 2, 1, legno); for (let x = 1; x < D - 2; x += 4) { box(x, P - 7, 2, 7, x % 8 === 1 ? legno : fo[1]); p(x, P - 4, 0); } // il parapetto di canne
        for (const x of [1, D - 4]) { box(x - 1, 18, 5, P - 18, 0); box(x, 18, 3, P - 18, n ? 2 : 3); box(x, 18, 1, P - 18, chiaro); for (let y = 25; y < P; y += 7) box(x, y, 3, 1, legno); } // i montanti di bambù
        const orlo = (x) => 21 + Math.max(0, x - 48) * .28; for (let x = 0; x < D + 8; x++) { const y = Math.round(orlo(x) + caso(x + 5) * 2.2); for (let j = 18; j <= y; j++) { const g = y - j; p(x, j, g % 5 === 0 && (x + g) % 3 ? legno : (x + g) % 6 === 0 ? (n ? 1 : 2) : n ? 3 : 6); } p(x, y + 1, 0); } // il tetto di paglia a strati, che scende sull'acqua
        const z = D + 3, zy = 30 + Math.round(Math.sin(tic * .05)); box(z, 27, 1, zy - 26, 0); conBordo(() => { box(z - 2, zy + 2, 5, 5, n || tr ? 6 : 4); box(z - 3, zy + 1, 7, 1, 5); box(z - 3, zy + 7, 7, 1, 5); }, 0); if (n) for (let a = 0; a < 14; a++) if (a + (tic >> 4) & 1) p(z + Math.cos(a * Math.PI / 7) * 7, zy + 4 + Math.sin(a * Math.PI / 7) * 7, 6); // la lanterna appesa alla gronda
        // la canoa, il tucano sulla bricola, il quetzal sul ramo
        const b = Math.round(Math.sin(tic * .06)), k = L - 27; conBordo(() => { box(k, 66 + b, 24, 2, 5); box(k + 2, 68 + b, 20, 1, 5); box(k - 2, 64 + b, 3, 2, 5); box(k + 23, 64 + b, 3, 2, 5); }, 0); for (let i = 2; i < 23; i += 4) box(k + i, 66 + b, 2, 1, 6);
        const t = c - 1, s = tic % 130, giu = s > 90 && s < 110 && s % 6 < 3 ? 1 : 0; box(t - 1, 54, 5, 15, 0); box(t, 55, 3, 13, n ? 2 : 3); box(t, 55, 1, 13, chiaro); box(t - 1, 53, 5, 1, chiaro); box(t - 2, ac + 4, 7, 1, luce); figura(n ? ['....0000......', '...0044400....', '...04kk466666.', '...0044666666.', '...0000000.55.', '..00000000000.', '..000000000000', '...00000000000', '.....55....000', '.....66.......'] : ['........0000....', '..6666.044000...', '.66666644k400...', '6666666444000...', '55.0000444000...', '5.....04440000..', '......00000000..', '.......00000000.', '........550.0000', '........6.6...00'], t - (n ? 4 : 8), 44 + (n ? 0 : giu), { 0: 0, 6: 6, 5: 5, 4: 4, k: tic % 44 < 2 && !n ? 4 : 0 }); if (n) sonno(t + 12, 42, 0); // il tucano, nero contro l'acqua: di notte dorme con il becco sulla schiena
        const rx = L - 15, ry = 38; for (let y = 21; y < ac - 1; y++) for (let x = rx + (y < 39 ? -7 : 1) + Math.round(caso(y >> 1) * 2); x < L; x++) p(x, y, (x * 3 + (y >> 1)) % 13 === 0 && !n ? 0 : roccia); // roccia scura e liscia dietro al quetzal
        for (let x = rx - 5; x < L; x++) { const y = Math.round(ry - (x - rx) * .15); box(x, y - 1, 1, 4, 0); box(x, y, 1, 2, n ? 3 : 2); } chioma(L, 46, 4, 4, 17, fo); box(L - 3, 47, 2, 2, 5);
        const v = Math.sin(tic * (n ? .02 : .05)), becca = !n && tic % 150 > 138 ? 1 : 0; conBordo(() => { for (const [i, h, verso, k] of [[4, 25, -1, 3], [8, 23, .8, 3]]) for (let j = 0; j < h; j++) { const a = verso * (j / h) ** 1.6 * 4.5 + v * j * j * .003; box(rx + i + a, ry + j, j < h - 5 ? 2 : 1, 1, k); if (j % 5 === 4) p(rx + i + a, ry + j, k + 1); } box(rx + 6, ry + 1, 2, 5, 4); // le due piume lunghissime, che si aprono, e il sottocoda bianco
          figura([...(n ? ['............', '...3..3..3..', '...3333333..', '..33333333..', '..33333333..', '663kk3333...', '6.3333333...', '...2233322..'] : ['............', '...3..3..3..', '...3333333..', '..33333333..', '..3k333333..', '663k33333...', '6.3333333...', '...2233322..']), '..33333222..', '..53333232..', '..55332322..', '..555322322.', '..555522232.', '..555552222.', '...55555221.', '...55555211.', '....5555221.', '....66.66...'], rx - 2, ry - 17 + becca, { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, k: tic % 50 < 2 && !n ? 3 : 0 }); }, 0); if (n) sonno(rx - 9, 28, 20); // il quetzal: testa tonda a spazzola, gola verde, pancia rossa, ala a frange. Di notte dorme anche lui
        for (let j = 0; j < 12; j++) { const q = Math.round(L - 24 + Math.sin(tic * .04 + j * .12) * j * .08); p(q, 20 + j, fo[1]); if (j % 4 === 2) p(q + (j % 8 === 2 ? 1 : -1), 20 + j, fo[2]); if (j === 11) box(q - 1, 20 + j, 3, 2, 6); } // la liana fiorita
        farfalla(); if (n) for (let i = 0; i < 9; i++) if ((tic >> 3) + i * 3 & 3) p(D + 4 + caso(i) * (L - D) + Math.sin(tic * .05 + i) * 4, 32 + caso(i + 9) * 26, 6);
        sfuma(TERRA + 4, acqua);
      }, tavolo(d, t) { // il tavolino di bambù
        const [a, b, c] = scuro ? [3, 2, 1] : [6, 3, 1]; box(d, t, 35, 8, b); for (const y of [0, 3, 6]) { box(d, t + y, 35, 1, a); for (let x = 5 + y * 2; x < 35; x += 14) p(d + x, t + y, c); } box(d, t + 8, 35, 2, c); for (const x of [3, 28]) { box(d + x, t + 10, 4, 5, 0); box(d + x + 1, t + 10, 2, 5, a); }
      } },
      { nome: 'Controllo', schermo: 23, fondo(m) {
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
      { nome: 'Faro', vista: 'fuori', fuori: false, banco: () => L - 32, cielo: { alba: [4, 3, 6], giorno: [4], tramonto: [2, 5, 6], notte: [0] }, fondo(m) { // in cima al faro, accanto alla grande lente che gira
        const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', acceso = n || tr, or = 40, ferro = n ? 2 : 1, lx = 20, ly = 40, mare = n || tr ? 1 : 2, sx = 55;
        aria(0, 18, L, or - 18); if (n) stelle(44, 20); sole(sx, al || tr ? 35 : 27, al || tr ? 6 : 4); if (!n) { nube((40 + tic * .05) % (L + 20) - 20, 23, tr ? 5 : 3); nube((m + tic * .03) % (L + 20) - 20, 28, tr ? 6 : 3); }
        for (let x = 36; x < m; x++) { const h = Math.round(2.5 * Math.sin((x - 36) * .07) + 1.5 * Math.sin(x * .23)); if (h > 0) box(x, or - h, 1, h, n ? 1 : tr ? 2 : 3); } // la costa lontana
        box(0, or, L, 20, mare); box(0, or, L, 1, n ? 2 : tr ? 6 : 3); for (let i = 0; i < 46; i++) { const y = or + 1 + Math.floor((i / 46) ** 1.3 * 17), w = 1 + ((y - or) >> 2); box((caso(i) * L + tic * .012 * (y - or + 3) + 99 * L) % (L + 8) - 8, y, 2 + w + i % 3, 1, i % 4 === 0 && y > or + 5 ? (n ? 3 : 4) : n || tr ? 2 : i & 1 ? 3 : 1); } // il mare: onde fitte lontano, larghe vicino
        for (let j = 1; j < 4; j++) { const w = 2 + Math.floor(caso(j + (tic >> 3)) * 5) + (j >> 2); if (j % 3) box(sx - (w >> 1) + (j & 1), or + j, w, 1, n || momento === 'giorno' ? 4 : 6); } // il riflesso del sole o della luna
        const v = Math.round(L + 14 - tic * .1 % (L + 40)), vy = 46 + (tic >> 4 & 1); conBordo(() => { for (let k = 0; k < 9; k++) { box(v - 1 - (k >> 1), vy - 11 + k, (k >> 1) + 1, 1, n ? 3 : 4); if (k > 2) box(v + 2, vy - 11 + k, k >> 1, 1, 5); } box(v - 6, vy, 14, 1, 5); box(v - 5, vy + 1, 11, 1, 5); }, n ? 0 : 1); box(v + 1, vy - 12, 1, 12, 0); box(v - 8, vy + 2, 17, 1, n ? 3 : 4); // il veliero, con la scia
        // il promontorio: prato, scogliera a strati e risacca
        const cx = m - 21, alto = (x) => Math.round(43 - Math.min(8, (x - cx) * 1.2) - Math.sin(x * .5)), erba = n ? 2 : tr ? 2 : 3; for (let x = cx; x < L; x++) { const y = alto(x), b = 47 + Math.round(Math.sin(x * .6)); for (let j = y; j < b; j++) p(x, j, j < y + 2 ? erba : (j + (x >> 3)) % 4 === 0 && x % 7 < 4 ? (n ? 1 : 2) : n ? 0 : 1); box(x, b, 1, 1 + ((tic >> 3) + x & 3 ? 0 : 1), 4); }
        for (const [a, h] of [[-7, 4], [-12, 2]]) { conBordo(() => { for (let k = 0; k < h; k++) box(cx + a + (h - k >> 1), 47 - h + k, 2 + k, 1, n ? 1 : 2); }, 0); box(cx + a - 1 - (tic >> 4 & 1), 47, h + 4, 1, 4); } // gli scogli
        const h = m - 13, hy = alto(m - 11); box(h + 1, hy - 2, 3, 3, n ? 2 : 3); box(h, hy - 3, 5, 1, 5); box(h + 1, hy - 4, 3, 1, 5); p(h + 2, hy - 1, acceso ? 6 : 2); // la casa del guardiano, lontana
        const g_ = (x, y, a) => { const q = tic + a >> 3 & 3, w = n ? 3 : tr ? 0 : 1; p(x, y, w); for (const s of [-1, 1]) { p(x + s, y - (q ? 1 : 0), w); p(x + s * 2, y - (q ? 1 : 0), w); p(x + s * 3, y + (q ? 0 : 1), w); } }; if (!n) for (const [k, y, a] of [[.35, 25, 0], [.31, 30, 9]]) g_((L * 1.2 - tic * k + 9999 * L) % (L * 1.3), y + Math.sin(tic * .05 + a) * 2, a); // i gabbiani in volo
        if (al) for (let k = 0; k < 6; k++) box((caso(k + 4) * L + tic * .05 + 99 * L) % (L + 40) - 40, or - 1 + k * 2, 22 + k * 2, 1, 4); // il banco di nebbia
        if (acceso) { const g = Math.cos(tic * .045); for (let k = 14; k < L * 1.1; k++) for (let j = -k * .11; j <= k * .11; j++) if ((k + Math.round(j) * 2 + (tic >> 1)) % (n ? 3 : 4) === 0) { const y = ly - 7 - k * .06 + j; if (y > 21.5) p(lx + g * k, y, 6); } } // il fascio che gira: sta dentro la vetrata, mai sopra il telaio
        const grata = n ? 3 : 0; for (let x = 2; x < L; x += 12) { box(x, 46, 1, 11, grata); linea(x, 47, x + 12, 56, 1, grata); linea(x + 12, 47, x, 56, 1, grata); } box(0, 46, L, 1, grata); // l'inferriata a X del ballatoio
        const grida = !n && tic % 170 > 146, saltella = grida && tic & 4 ? 1 : 0; conBordo(() => figura(n ? ['........', '..www...', '.wwkkw..', 'ggwyywww', 'kggggwww', '..wwwww.', '...y....'] : grida ? ['....ww.y', '....wky.', '....ww.y', '.gggww..', 'kgggw...', 'k.www...', '...y.y..'] : ['....ww..', '....wkyy', '....ww..', '.gggww..', 'kgggw...', 'k.www...', '...y.y..'], 42, 39 - saltella, { w: 4, k: 0, g: n ? 2 : 3, y: 6 }), 0); if (n) sonno(52, 38, 10); // il gabbiano, fuori sulla ringhiera: ogni tanto grida, di notte dorme con il becco sotto l'ala
        // i riflessi: in ogni vetro una striscia larga e una sottile, in diagonale, che schiariscono quello che c'è dietro
        const passo = 49, primo = 38; for (let y = 22; y < 57; y++) for (let x = 38; x < L; x++) { const u = (x - primo + passo * 9) % passo + (y - 22) * .6, larga = u > 7 && u < 15, fine = u > 29 && u < 31; if (larga ? (x + y) & 1 : fine) p(x, y, [n ? 1 : 2, n ? 2 : 3, 3, 4, 3, 6, 4][buf[y * L + x]]); }
        for (let x = primo; x < L + 3; x += passo) { box(x - 2, 18, 4, 40, 0); box(x - 1, 18, 2, 40, n ? 2 : 1); box(x - 1, 18, 1, 40, n ? 3 : 2); } box(0, 18, L, 3, ferro); box(0, 21, L, 1, 0); for (let x = 3; x < L; x += 8) p(x, 19, 6); // i montanti
        box(0, 57, L, 1, 0); box(0, 58, L, TERRA - 58, n ? 2 : 4); box(0, 60, L, 3, 5); box(0, TERRA - 1, L, 1, ferro); // il parapetto, con la fascia rossa
        const gira = tic * .09; conBordo(() => { // la lente di Fresnel: anelli di vetro attorno alla lampada, montanti d'ottone
          for (let j = -18; j <= 18; j++) { const w = Math.round(16 * Math.sqrt(1 - (j / 21) ** 2)); for (let i = -w; i <= w; i++) { const r = Math.hypot(i, j), prisma = Math.abs(j) > 10, taglio = prisma ? (j + 40) % 3 === 0 : r > 3 && Math.round(r) % 3 === 0, u = i / w; p(lx + i, ly + j, !prisma && r < 3 ? (acceso ? 4 : 6) : taglio ? (acceso ? (prisma || r > 9 ? 1 : 2) : ferro) : Math.sin(u * 4 - gira) > .82 ? 4 : acceso ? (prisma || r > 13 ? 2 : r > 9 ? 3 : 6) : u > .55 ? 2 : u < -.5 || prisma ? 4 : 3); } }
          box(lx - 8, ly - 20, 17, 2, 6); box(lx - 4, ly - 22, 9, 2, 6); box(lx - 17, ly - 10, 35, 1, 6); box(lx - 17, ly + 10, 35, 1, 6); for (const i of [-17, 16]) box(lx + i, ly - 10, 2, 21, 6);
          box(lx - 13, ly + 18, 27, 3, 6); box(lx - 9, ly + 21, 19, TERRA - ly - 21, n ? 2 : 3); }, 0);
        for (let i = -12; i < 13; i += 3) p(lx + i + (tic >> 2) % 3, ly + 19, 0); box(lx - 9, ly + 23, 19, 1, 0); // l'ingranaggio
        conBordo(() => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j); if (d < 4.6 && d > 1.4) p(47 + i, 61 + j, (Math.atan2(j, i) + 3.5) % 1.57 < .7 ? 5 : 4); } }, 0); // il salvagente
      }, tavolo(d, t, cx, cy) { // la plancia di ferro bullonata, con lo schermo in una cornice d'ottone
        const [piano, fianco] = scuro ? [3, 2] : [2, 1]; box(d - 1, t - 1, 48, 12, 0); box(d, t, 46, 8, piano); box(d, t, 46, 1, scuro ? 4 : 3); box(d, t + 8, 46, 2, 6); for (let x = 2; x < 46; x += 5) p(d + x, t + 9, 0);
        box(d + 2, t + 10, 42, 5, 0); box(d + 3, t + 10, 40, 5, fianco); for (const [x, k] of [[8, 5], [13, 6], [18, 4], [31, 6], [36, 5]]) box(d + x, t + 11, 2, 2, (tic >> 4) + x & 3 ? k : 0);
        box(cx + 7, t - 1, 12, 4, 0); box(cx + 8, t, 10, 2, 6); box(cx, cy - 1, 26, 21, 0); box(cx - 1, cy, 28, 19, 0); box(cx, cy + 1, 26, 17, 6); box(cx + 1, cy, 24, 19, 6); for (const x of [1, 24]) for (const y of [1, 17]) p(cx + x, cy + y, 0); // i bulloni
        box(cx + 10, cy - 4, 6, 3, 0); box(cx + 11, cy - 3, 4, 2, tic & 8 ? 5 : scuro ? 1 : 3); } },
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
          if (!dati.libri) quadretto(m - 28, 36, (x, y) => { disco(x + 10, y + 4, 2, 6); for (let i = 0; i < 15; i++) { const h = Math.max(1, 7 - Math.abs(i - 5)); box(x + i, y + 12 - h, 1, h, scuro ? 2 : 1); } for (let i = 4; i < 7; i++) p(x + i, y + 5 + Math.abs(i - 5), 4); }); // un quadro con il monte e il sole
          const c = 5; tappeto(m, 36); conBordo(() => { [7, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10].forEach((w, j) => box(m - w, TERRA - 27 + j, w * 2 + 1, 1, c)); }, 0); for (const i of [-8, 8]) for (const j of [-24, -20, -16]) p(m + i, TERRA + j, 6); // la sedia imbottita
        }, fronte: (m, giro, penna) => scrittoio(giro, penna) },
        pausa: { x: (m) => m, esce: 24, retro(m) {
          const f = scuro ? 3 : 0; box(m - 27, TERRA - 27, 1, 26, f); box(m - 30, TERRA - 1, 7, 1, f); for (let j = 0; j < 6; j++) box(m - 28 - j * .7, TERRA - 32 + j, 3 + Math.floor(j * .7) * 2, 1, j ? 6 : f); // la lampada a stelo
          tappeto(m, 36); poltrona(m); const t = TERRA - 15, [piano, ombra] = scuro ? [3, 2] : [2, 1]; conBordo(() => { box(m + 29, t + 5, 2, 9, ombra); box(m + 25, TERRA - 2, 10, 2, ombra); [15, 18, 19, 19, 18, 15].forEach((w, j) => box(m + 30 - (w >> 1), t - 1 + j, w, 1, piano)); box(m + 23, t + 5, 15, 1, ombra); }, 0); volumi(m + 24, t + 2, ombra); // il tavolino tondo, con i libri in mezzo al piano
        } } },
      { ...CAFFE,
        studio: { x: (m) => m - 14, y: TERRA - 3, modo: 'tavolo', retro(m) { const B = lato(m - 14), c = scuro ? 2 : 1; B(-10, -25, 2, 23, c); B(-9, -27, 4, 2, c); B(-6, -26, 2, 18, c); B(-10, -9, 15, 2, 5); B(-10, -7, 2, 7, c); B(3, -7, 2, 7, c); if (dati.libri) { const D = lato(m + 35, -1); D(-10, -25, 2, 23, c); D(-9, -27, 4, 2, c); D(-6, -26, 2, 18, c); D(-10, -9, 15, 2, 5); D(-10, -7, 2, 7, c); D(3, -7, 2, 7, c); pigna(m + 29, TERRA - 8); } }, // la seggiola, e quella di fronte con i libri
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
        sottoFinestra(f, w);
        for (const [i, j] of [[0, 0], [6, 0], [12, 0], [3, -5], [9, -5]]) { disco(L - 17 + i, TERRA - 3 + j, 2, bordo); disco(L - 17 + i, TERRA - 3 + j, 1, scuro ? 1 : 3); } box(L - 21, 50, 20, 6, scuro ? 0 : 4); uccellino(L - 16, TERRA - 10); // la legna, con l'uccellino in cima
      },
        studio: { x: (m) => m - 12, sx: true, modo: 'mano', retro(m) { tappeto(m - 10, 22); comodino(m + 14); pigna(m + 8, TERRA - 12); berger(m - 12); }, fronte(m) { bracciolo(m - 12); } }, // in poltrona, davanti al fuoco
        pausa: { x: (m) => m - 6, sx: true, dondola: true, retro(m) { tappeto(m - 6, 20); comodino(m + 18); pigna(m + 12, TERRA - 12); dondolo(m - 6); }, fronte(m) { if (!STANZE.timer.seduto()) return; const B = lato(m - 6 - dondolio(), -1); conBordo(() => { B(-3, -9, 10, 7, 5); }, 0); for (let i = -2; i < 7; i += 3) B(i, -9, 1, 7, 6); B(-3, -6, 10, 1, 6); } } }, // a dondolo, con il plaid sulle ginocchia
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
        studio: { x: (m) => m - 26, y: TERRA - 3, modo: 'tavolo', retro(m) { posti(m); pigna(m + 20, TERRA - 8); }, fronte(m, giro, penna) { tavolinoTreno(m); libro(m - 6, TERRA - 17, giro); tazzina(m + 9, TERRA - 14); leMani(m - 26, m - 6, TERRA - 17, penna); braccioli(m); } },
        pausa: { x: (m) => m + 26, sx: true, retro(m) { posti(m); tavolinoTreno(m); pigna(m - 14, TERRA - 14); box(m, TERRA - 16, 9, 1, 0); box(m, TERRA - 17, 9, 1, 4); conBordo(() => figura(['..rr...', '.r66r..', 'r6rr6r.', 'rr..rr.'], m + 1, TERRA - 21, { r: scuro ? 6 : 6, 6: 5 }), scuro ? 0 : 1); }, fronte(m) { braccioli(m); } } }, // sul sedile di fronte, con il cornetto
      { nome: 'Riva', vista: 'fuori', cielo: { alba: [4, 3, 6], giorno: [4, 3], tramonto: [2, 5, 6], notte: [0] }, orologio: (m) => [m + 24, 32, 8, 'ramo'], fuori: true, aperto: true, bordo: () => Math.round(L / 2) + 12, giro: (m) => [24, m + 2], fondo(m) {
        const fine = m + 12, or = 48, ax = Math.round(L * .84), foglia = scuro ? 3 : 2, tronco = scuro ? 2 : 1; // il lago al tramonto; di notte c'è la luna
        const n = momento === 'notte', basso = momento === 'alba' || momento === 'tramonto', acqua = { notte: 1, giorno: 3, alba: 3, tramonto: 2 }[momento], brilla = { notte: 3, giorno: 4, alba: 4, tramonto: 6 }[momento], onda = n || momento === 'tramonto' ? 7 : 8;
        aria(0, 18, L, or - 18); if (n) { stelle(26, 20); disco(ax, 29, 7, 0); disco(ax, 29, 6, 4); for (const [i, j] of [[-3, -2], [1, 2], [2, -3]]) box(ax + i, 29 + j, 2, 2, 3); } else if (basso) {
          disco(ax, or - 4, momento === 'alba' ? 7 : 9, 6); if (momento === 'tramonto') disco(ax, or - 4, 6, 4); for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8; for (const r of [12, 13]) p(ax + Math.cos(a) * r, or - 4 + Math.sin(a) * r, 6); }
        } else { sole(ax + 2, 29, 5); nube(L * .7 + (tic >> 4) % 20, 36, 3); }
        for (let x = 0; x < L; x++) box(x, Math.round(or - 4 - 3 * Math.sin(x * .055 + .6) - 1.5 * Math.sin(x * .17)), 1, 12, scuro ? 1 : 2);

        specchioRiva(or, acqua, brilla, onda);
        if (n) viaLattea(or, 1); box(0, or, L, 1, n ? 2 : 1);
        const v = Math.round(m + 38 + Math.sin(tic * .006) * 6), sc = or + 4 + (tic >> 4 & 1), tela_ = n ? 3 : 4, scafo = n ? 4 : 0; // la barca naviga sull'acqua, più vicina dell'orizzonte
        const barca = () => { box(v, sc - 14, 1, 13, scafo); for (let k = 0; k < 11; k++) { box(v + 1, sc - 13 + k, 1 + Math.floor(k * .6), 1, tela_); if (k > 2) box(v - 1 - Math.floor((k - 2) * .45), sc - 13 + k, 1 + Math.floor((k - 2) * .45), 1, 5); } box(v - 6, sc - 1, 15, 1, scafo); box(v - 5, sc, 13, 1, scafo); box(v - 4, sc + 1, 11, 1, n ? 2 : 1); };
        conRiflesso(() => { if (n) barca(); else conBordo(barca, 1); }, sc + 2, 13, (c) => (c === 0 ? 1 : c === 4 ? 3 : c), 1.25);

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
        studio: { x: (m) => m + 9, y: TERRA + 6, modo: 'mano', retro(m) { pigna(m - 11, TERRA); }, fronte(m) { if (STANZE.timer.seduto()) for (const k of [0, 9]) { const r = 2 + (tic + k) % 18 * .35; for (const s of [-1, 1]) box(m + 14 + s * r, ALTA - 2, 2, 1, 4); } } }, // seduto in punta, con i piedi nell'acqua
        pausa: { x: (m) => m - 17, steso: true, retro(m) { pigna(m - 47, TERRA); sdraio(m - 17); const x = m + 6, f = scuro ? 3 : 0; box(x - 4, TERRA - 9, 10, 2, f); box(x - 3, TERRA - 7, 1, 7, f); box(x + 4, TERRA - 7, 1, 7, f); for (let j = 0; j < 5; j++) box(x - 3 + j * .5, TERRA - 14 + j, 8 - j, 1, 5); for (let j = 0; j < 5; j++) p(x + 5 - j * .5, TERRA - 14 + j, 4); p(x - 1, TERRA - 13, 0); p(x + 2, TERRA - 12, 0); } } }, // la sdraio e una fetta d'anguria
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
        viaLattea(); for (const [q, y, c] of [[.5, 24, 4], [.62, 21, 6], [.93, 45, 4], [.56, 46, 3]]) { const x = Math.round(L * q), b = (tic >> 3) + y & 7; p(x, y, c); if (b) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p(x + i, y + j, b < 3 ? 3 : 2); } cadente();
        for (let y = 18; y < TERRA; y++) { const a = Math.round(L * .44 - (58 - y) * .12), b = Math.round(L * 1.02 - (TERRA - y) * .1), costa = (TERRA - y) * .12; for (let x = 0; x < a; x++) { const r = (x + costa) % 15; p(x, y, r < 1 ? 2 : r < 2 ? 0 : r >= 3 && r < 4 && y % 5 === 0 ? 3 : x > a - 10 && x + y & 1 ? 2 : 1); } box(a, y, 2, 1, 3); p(a + 1, y, 4); box(a - 3, y, 2, 1, y % 3 ? 2 : 6); for (let x = b; x < L; x++) p(x, y, x < b + 2 ? 3 : 1); } // la fessura aperta sul cielo, fra lamiere imbullonate: la cremagliera d'ottone muove il portello
        for (const y of [27, 43]) { const a = L * .44 - 5; box(0, y, a, 1, 3); box(0, y + 1, a, 1, 0); } // i cerchi di ferro
        const mx = 21, my = 30, gira = tic * .004; conBordo(() => { disco(mx, my, 8, 3); disco(mx, my, 7, 6); }, 0); disco(mx, my, 6, 0); for (let k = 0; k < 14; k++) { const r = 1 + caso(k) * 4.6, a = caso(k + 30) * 6.3 + gira; p(mx + Math.cos(a) * r, my + Math.sin(a) * r, k % 4 ? 3 : 4); } for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p(mx + Math.round(Math.cos(a) * 7), my + Math.round(Math.sin(a) * 7), 1); } p(mx, my, 5); // la mappa del cielo, che gira con le ore
        box(37, 18, 1, 4, 3); for (let j = 0; j < 9; j++) for (let i = -2 - (j >> 1); i <= 2 + (j >> 1); i++) if (i + j & 1) p(37 + i, 26 + j, j < 4 ? 5 : 2); conBordo(() => { box(36, 21, 3, 1, 5); box(35, 22, 5, 2, 5); }, 0); box(36, 24, 3, 1, 6); // la lampada rossa: non rovina gli occhi abituati al buio
        box(0, 60, L, TERRA - 60, 1); for (let x = 2; x < L; x += 8) { box(x, 60, 1, TERRA - 60, 3); box(x + 2, 61, 5, 4, 2); box(x + 3, 62, 4, 3, 0); } box(0, 59, L, 1, 4); box(0, 60, L, 1, 2); for (let x = 2; x < L; x += 16) p(x, 60, 6); // la ringhiera a pannelli
        box(0, 47, 9, 19, 2); box(0, 46, 11, 2, 3); for (let i = 0; i < 6; i++) box(1 + i % 3 * 3, 50 + (i > 2 ? 4 : 0), 2, 2, caso(i + (tic >> 3)) > .5 ? [6, 5, 4][i % 3] : 1); box(1, 36, 8, 9, 3); box(2, 37, 6, 7, 0); for (let i = 0; i < 6; i++) p(2 + i, 40 + Math.sin(i + tic * .2) * 2, 6); box(1, 59, 7, 3, 0); box(1 + (tic >> 4) % 6, 59, 1, 3, 5); for (let k = 0; k < 3; k++) box(1 + k * 3, 63, 2, 1, 4); conBordo(() => { box(9, 43, 3, 3, 5); p(12, 44, 5); }, 0); for (let k = 0; k < 3; k++) p(10 + Math.sin(tic * .12 + k) * .9, 41 - k * 2, k ? 2 : 3); // i comandi, con la radio e la tazza calda
        box(0, TERRA, L, ALTA, 1); box(0, TERRA, L, 1, 3); sfuma(TERRA + 2, 1); telescopio(cima, true); uccellino(Math.round(L * .93), 59);
      } },
      { nome: 'Antenne', fuori: true, trama: 'sabbia', fondo(cima) { // il deserto di notte: tavolati, dune e vento di sabbia
        const punti = (x, y) => [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(x & 3) + (y & 3) * 4] / 16 + .03, vuoto = (x, y) => buf[y * L + x] === 0, metti = (x, y, c) => { if (x >= 0 && x < L && vuoto(x, y)) p(x, y, c); };
        for (let y = 19; y < 46; y++) for (let x = 0; x < L; x++) { const f = Math.sin(x * .07 + y * .11) + Math.sin(x * .031 - y * .16 + 2) - Math.abs(y - 58 + x * .36) * .09; if (f > .25 && punti(x, y) < (f - .25) * .7 * Math.min(1, (y - 18) / 9)) metti(x, y, f > 1.15 && (x + y) % 3 === 0 ? 2 : 1); } // le nubi della Via Lattea
        viaLattea(ALTA, 1); for (const [q, y, c] of [[.07, 24, 4], [.24, 21, 6], [.4, 31, 4], [.47, 20, 3], [.94, 29, 4], [.32, 41, 6]]) { const x = Math.round(L * q), b = (tic >> 3) + y & 7; metti(x, y, c); if (b) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) metti(x + i, y + j, b < 3 ? 3 : 2); } cadente();
        for (const [q, w, h] of [[.33, 14, 11], [.47, 4, 14], [.97, 17, 15]]) { const x = Math.round(L * q); for (let j = 0; j < h + 1; j++) { const r = Math.round(w / 2 + (j > h * .55 ? (j - h * .55) * .9 : 0)); box(x - r, 57 - h + j, r * 2, 1, 1); p(x + r - 1, 57 - h + j, 0); if (j % 5 === 3) box(x - r + 3, 57 - h + j, r, 1, 2); if (!j) box(x - r, 57 - h, r * 2, 1, 3); } } // i tavolati di roccia
        const duna = (x) => Math.round(57 - 3 * Math.exp(-(((x - L * .08) / 16) ** 2)) - 2 * Math.sin(x * .045 + .6)), fronte = (x) => Math.round(62 - 2.5 * Math.sin(x * .06 + 2.4));
        for (let x = 0; x < L; x++) { const y = duna(x), z = fronte(x); box(x, y, 1, ALTA, 1); p(x, y, 3); if (x % 3) p(x, y + 1, 2); box(x, z, 1, ALTA, 2); p(x, z, 3); for (let j = z + 2; j < TERRA; j += 2) if ((x + j * 3 + Math.round(Math.sin(x * .3) * 2)) % 9 < 4) p(x, j, j & 2 ? 1 : 3); } // le dune, con le increspature
        saguaro(Math.round(L * .04), 57); for (const [q, h] of [[.46, 5], [.84, 6]]) { const x = Math.round(L * q), y = duna(x); conBordo(() => { box(x, y - h, 2, h + 1, 2); box(x - 2, y - h + 2, 1, 2, 2); p(x - 1, y - h + 3, 2); }, 0); }
        const v = 1.9 + Math.sin(tic * .02) * .45; for (const [q, r, y] of [[.9, 5, 60], [.74, 7, 62], [.55, 9, 64]]) parabola(Math.round(L * q), y, r, v - (q - .72) * .6); // le tre antenne seguono l'astro
        const k = tic % 90; if (k < 24) for (let a = -4; a <= 4; a++) for (const r of [0, 7]) if (k - r > 6) p(L * .72 + Math.sin(a * .16) * (k - r) * 1.1 - (k - r) * .3, 40 + (k - r) * .9 * Math.cos(a * .16), 6); // il segnale che arriva
        box(0, TERRA, L, ALTA, 2); for (let x = 0; x < L; x++) p(x, TERRA, 3); sfuma(TERRA + 2, 2);
        const g = tic % 420 - 60; if (g > 0 && g < 190) { // ogni tanto una brezza alza la sabbia: due fili sottili che finiscono arricciandosi
          for (let i = 0; i < 18; i++) if (caso(i + 50) < Math.min(1, g / 30, (190 - g) / 40)) p((caso(i) * L - g * (.5 + caso(i + 9) * .5) + L * 9) % L, 65 - caso(i + 200) * 6, i % 4 ? 3 : 6);
          for (const [da, x, y, dritto, r] of [[0, .6, 57, 34, 5], [75, .32, 35, 26, 4]]) for (let k = 0; k < 32; k += .5) { // un tratto lungo 32 che scorre lungo la folata
            const q = (g - da) * 1.1 - k, t = (q - dritto) / r, a = r * (1 - t / 9); if (q > 0 && t < 7.4) p(L * x + (t > 0 ? -Math.sin(t) * a : dritto - q), y + (t > 0 ? Math.cos(t) * a - r : Math.sin(q * .13) * 1.5 * Math.min(1, -t)), k < 12 ? 6 : 3); }
        }
        telescopio(cima);
      } },
      ORBITA,
    ],
  };
  // ---- gli idrovolanti dell'Aero Club Como, di fianco. Livree prese dalle foto del club: I-PVLC bianco e rosso, I-GNHR bianco e blu (anfibio), I-GEGE Super Cub giallo con la saetta nera (anfibio).
  // Una figura di 58 unità, `k` la ingrandisce: x, y è l'angolo in basso a sinistra, sulla linea d'acqua; con `sx` il muso guarda a sinistra. `viva`: illuminato anche di notte.
  const lungo_ = (punti) => (u) => { for (let i = 1; i < punti.length; i++) if (u <= punti[i][0]) { const [a, b] = punti[i - 1], [c, d] = punti[i]; return b + (d - b) * Math.max(0, u - a) / (c - a || 1); } return punti.at(-1)[1]; };
  const SAGOME = {
    cessna: { su: lungo_([[0, -17], [4, -17.6], [20, -19.6], [27, -23.6], [41, -23.6], [46.5, -18.6], [54, -17.4], [55.6, -15.6]]), giu: lungo_([[0, -15.2], [10, -13.6], [24, -12], [34, -11.6], [47, -11.6], [53, -12.6], [55.6, -14.2]]), deriva: [[-27.5, 0, 4], [-23, 1.4, 7], [-19.5, 2.4, 11], [-17, 1, 17]], vetri: [26, 45.4] },
    cub: { su: lungo_([[0, -16.5], [5, -17], [22, -19.8], [28, -23.6], [40, -23.8], [45, -18.8], [53, -18], [55.4, -16.6]]), giu: lungo_([[0, -14.8], [12, -13], [26, -11.2], [46, -11.2], [53, -12.2], [55.4, -13.4]]), deriva: [[-26.5, 2, 4], [-25, .4, 6], [-22, -.8, 7.4], [-18, -1, 11], [-15, -.6, 14]], vetri: [24.5, 44] },
  };
  function idro(x, y, k, marca, { sx = false, gira = false, viva = false, orlo = 0, nome = true, ombre = false } = {}) {
    const buio = scuro && !viva, giallo = marca === 'GEGE', blu = marca === 'GNHR', ruote = giallo || blu, S = giallo ? SAGOME.cub : SAGOME.cessna, W = 58 * k, bl = scheda === 'oggi' || scheda === 'timer' ? 7 : 1;
    const corpo_ = giallo ? 6 : buio ? 3 : 4, ombra = giallo ? 6 : buio ? 2 : 3, tinta = giallo ? 0 : blu ? bl : 5, vetro_ = buio ? 1 : scheda === 'oggi' || scheda === 'timer' ? 8 : 2, metallo_ = buio ? 2 : 3, chiaro = buio ? 3 : 4;
    const P = (i, j, c) => p(sx ? x + W - i : x + i, y + j, c), Q = (u, v, w, h, c) => { const a = Math.round(u * k), b = Math.round(v * k), l = Math.max(1, Math.round((u + w) * k) - a), t = Math.max(1, Math.round((v + h) * k) - b); for (let j = 0; j < t; j++) for (let i = 0; i < l; i++) P(a + i, b + j, c); };
    const tratto = (u0, v0, u1, v1, c, s = 1) => { const n = Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0)) * k) || 1; for (let q = 0; q <= n; q++) for (let e = 0; e < s; e++) P(Math.round((u0 + (u1 - u0) * q / n) * k) + e, Math.round((v0 + (v1 - v0) * q / n) * k), c); };
    conBordo(() => {
      for (const [a, b] of [[29, 27], [29, 36], [44, 42], [44, 50]]) tratto(a, -12, b, -4, metallo_); // i montanti degli scarponi
      const sotto_ = lungo_([[16, -2.6], [20, -1.6], [35, .2], [36, -.6], [50, -.4], [55, -2.6], [58, -5.4]]); for (let i = Math.round(16 * k); i <= 58 * k; i++) { const u = i / k, a = Math.round(-5.4 * k), b = Math.max(a, Math.round(sotto_(u) * k)); for (let j = a; j <= b; j++) P(i, j, j === a ? chiaro : ruote && blu && j === a + 1 ? bl : j > b - 1 && k > .8 ? (buio ? 1 : 2) : metallo_); if (u > 55 && !buio) P(i, a, 0); } // lo scarpone, con il redan e la punta di gomma
      if (ruote) { Q(56.4, -4, 1.4, 4, metallo_); Q(55.8, -1, 2.6, 2.4, 0); Q(33, -.4, 3.4, 2.4, 0); }
      for (let i = 0; i <= 55.6 * k; i++) { const u = i / k, a = Math.round(S.su(u) * k), b = Math.round(S.giu(u) * k); for (let j = a; j <= b; j++) { // la fusoliera, con la livrea
        const v = (j - a) / Math.max(1, b - a), r = j === b && k > .6 ? ombra : corpo_; let c = r;
        if (marca === 'PVLC') c = u > 44 && v < .42 ? 5 : u < 25 && u > 3 && v > .42 ? 5 : u >= 25 && u <= 50 && (Math.abs(v - .62 - (44 - u) * .002) < .07 || (k > .8 && v > .8 && v < .93)) ? 5 : r;
        if (blu) c = u > 45 && v < .36 ? bl : u < (k > 1.3 ? 31 : 23) && u > 3 && v > .42 ? bl : u >= 23 && (Math.abs(v - .6) < .08 || (k > 1 && Math.abs(v - .78) < .035)) ? bl : r;
        if (giallo) { const m = u > 38 ? .42 : u > 34 ? .42 + (38 - u) * .07 : .68 - (34 - u) * .004; c = u < 51 && u > 17 && Math.abs(v - m) < (u > 34 && u < 38 ? .16 : u > 38 ? .05 + (u - 38) * .004 : .075) ? 0 : r; }
        P(i, j, c);
      } }
      for (let n = 1; n < S.deriva.length; n++) { const [v0, a0, b0] = S.deriva[n - 1], [v1, a1, b1] = S.deriva[n], h = Math.max(1, Math.round((v1 - v0) * k)); for (let j = 0; j < h; j++) { const q = j / h, v = v0 + (v1 - v0) * q, a = a0 + (a1 - a0) * q, b = b0 + (b1 - b0) * q; Q(a, v, b - a, 1 / k, corpo_); if (blu) Q(b - 2.4, v, 1.4, 1 / k, bl); if (marca === 'PVLC' && n === 1 && j < h / 2) Q(a, v, b - a, 1 / k, 5); } } // la deriva
      Q(-1.4, -17.4, 9.6, 1, corpo_); // il piano di coda
      const [va, vb] = S.vetri; for (let i = Math.round(va * k); i < vb * k; i++) { const u = i / k, a = Math.round(Math.max(S.su(u) + .8, -21.8) * k), b = Math.round(-18.4 * k); for (let j = a; j < b; j++) P(i, j, (u - va) % 6.6 < .9 / Math.max(1, k * .8) && u < 40 ? corpo_ : (i + j * 2 + 900) % 11 < 2 ? chiaro : vetro_); } // i finestrini, con il riflesso
      tratto(33.5, -23, 36.5, -11, giallo ? 6 : chiaro, k > 1.2 ? 2 : 1); // il montante dell'ala
    }, orlo);
    conBordo(() => { Q(26, -25.6, 17, 2.2, corpo_); if (!giallo) Q(26, -25.6, 1.6, 2.2, tinta); Q(41.6, -25.6, 1.6, 1.4, corpo_); }, orlo); // l'ala, vista di taglio
    if (ombre) { // un po' di volume: luce sul dorso e sull'ala, ombra sotto l'ala, sulla pancia e in fondo alla coda. Tocca solo la vernice
      const vernice = buio ? 6 : corpo_, t = scheda === 'corsi' && momento === 'tramonto' ? 5 : 2, su = (i, j, c) => { const x_ = Math.round(sx ? x + W - i : x + i), y_ = Math.round(y + j); if (x_ >= 0 && x_ < L && y_ >= 0 && y_ < ALTA && buf[y_ * L + x_] === vernice) p(x_, y_, c); };
      for (let i = 0; i <= 55 * k; i++) { const u = i / k, a = Math.round(S.su(u) * k), b = Math.round(S.giu(u) * k); for (let j = a; j <= b; j++) { const q = (j - a) / Math.max(1, b - a); if (j === a && (u < 25 || u > 44)) su(i, j, 4); else if (q > .82 || (q > .6 && (i + j) & 1) || (u > 24 && u < 45 && j < -21.5 * k)) su(i, j, t); } if (u > 24 && u < 45 && (i & 1)) su(i, Math.round(-18 * k), t); }
      for (let i = Math.round(26 * k); i < 43 * k; i++) { su(i, Math.round(-25.6 * k), 4); su(i, Math.round(-23.6 * k), t); } for (let v = -25; v < -16; v += 1 / k) for (let q = 0; q < 2; q++) su(Math.round((1 + (v + 25) * .1) * k) + q - 1, Math.round(v * k), q ? ((Math.round(v * k) & 1) ? t : vernice) : t); for (let i = 0; i < 8 * k; i++) su(i, Math.round(-15.6 * k), t);
      for (let i = Math.round(18 * k); i < 55 * k; i++) { const y_ = Math.round(y - 1.4 * k), x_ = Math.round(x + i); if (x_ < L && buf[y_ * L + x_] === metallo_ && (i & 1)) p(x_, y_, buio ? 1 : 2); }
    }
    if (nome && k > 1.2) scritta('I-' + marca, sx ? Math.round(x + W - 29.5 * k) : Math.round(x + 5 * k), Math.round(y - 15.6 * k), giallo ? 0 : 4);
    const h = gira ? [6, 3.4, 1.2][(tic >> 1) % 3] : 6; conBordo(() => { Q(55.6, -16.4, 1.4, 2.6, giallo ? 6 : tinta); }, orlo); Q(56.6, -15 - h, 1 / k, h * 2, gira ? metallo_ : buio ? 3 : 0); if (gira) for (let j = -6; j <= 6; j += 1.2) P(Math.round(56.8 * k), Math.round((-15 + j) * k), chiaro);
  }
  // ---- acqua di lago: fasce sciolte a punti e onde che scorrono; `t` dall'orizzonte alla riva, `luci` i toni delle creste
  function lagoCalmo(y0, y1, t, luci_, n = 34, x0 = 0, x1 = L) {
    aria(x0, y0, x1 - x0, y1 - y0, p, t); for (let i = 0; i < n; i++) { const q = i / n, y = y0 + 1 + Math.floor(q ** 1.3 * (y1 - y0 - 1)), w = 2 + Math.floor(q * 4) + i % 3, a = x0 + (caso(i + 11) * (x1 - x0) + tic * .05 * (i & 1 ? 1 : -1) + 99 * L) % (x1 - x0); for (let k = 0; k < w; k++) if (a + k < x1) p(a + k, y, luci_[i % luci_.length]); }
  }
  const scia = (sx, y0, y1, c, largo = 3) => { for (let y = y0; y < y1; y++) { const w = largo + Math.floor(caso(y + (tic >> 3)) * 4) + (y - y0 >> 2); if ((y + (tic >> 4)) % 3) box(sx - (w >> 1) + (y & 1), y, w, 1, c); } }; // il riflesso del sole o della luna
  // specchia nell'acqua, sotto la riga W, solo quello che disegna `fai`: si increspa, si spezza ogni tanto e cambia tono con `tinta`
  function conRiflesso(fai, W, alto, tinta, k = 1) {
    const prima = buf.slice(); fai(); const dopo = buf.slice(); for (let y = 0; y < alto; y++) { const q = W - 1 - Math.round(y * k), Y = W + y; if (q < 0 || Y >= ALTA) break; if ((y * 2 + (tic >> 3)) % 7 === 6) continue; const s = Math.round(Math.sin(y * 1.1 + tic * .11) * (.4 + y * .11)); for (let x = 0; x < L; x++) { const X = x + s; if (X >= 0 && X < L && dopo[q * L + X] !== prima[q * L + X]) { const v = tinta(dopo[q * L + X], x, Y); if (v !== undefined) p(x, Y, v); } } }
  }
  // il cuore dell'uccellino in primo piano, con qualche cosa in più addosso: `sopra` disegna dopo di lui, dentro lo stesso bordo
  const amico = (x, y, { righe = UCCELLO, dorme = false, sopra } = {}) => conBordo(() => { figura(righe, x, y - righe.length, { ...piuma(), y: dorme || tic % 40 < 2 ? piuma().o : 0 }); if (sopra) sopra(x, y - righe.length); }, 0);

  // l'uccellino dei luoghi nuovi: 13 punti per 10, poco più di quello di prima, con la pancia bianca. Guarda a sinistra (con `dx` a destra). `sopra` lo veste, `mani` disegna quello che tiene
  const PETTIROSSO = ['...oooo......', '..oooooo.....', '.ookoooooo...', 'gooooooooooo.', '.rrroosssooo.', '.rrrrossssooo', '.rrrrrsssoo.o', '..wrrrwoo....', '...wwwww.....', '....g..g.....'];
  function pettirosso(x, y, { dx = false, dorme = false, righe = 10, sopra, mani } = {}) {
    const c = piuma().o, chiusi = dorme || tic % 47 < 2, r = PETTIROSSO.slice(0, righe); conBordo(() => { figura(dx ? volta(r) : r, x, y - 10, { o: c, s: scuro ? 2 : 1, r: 5, g: 6, w: 4, k: chiusi ? c : 0 }); if (chiusi) box(x + (dx ? 9 : 2), y - 7, 2, 1, 0); if (sopra) sopra(x, y - 10); }, 0); if (mani) mani(x, y - 10);
  }

  LUOGHI.oggi.push(
    { nome: 'Idroscalo', sosta: .16, mezzo: 9, vista: 'fuori', fuori: true, trama: 'onde', fondo() { // l'Idroscalo di Como: il lago, Brunate con la funicolare e il faro, l'hangar dell'Aero Club
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', sera = n || tr, or = 47, sx = cielo([.55, 30], [.44, 27]); if (n) viaLattea(40); passaggi();
      const lon = (x) => 37 - 5 * Math.sin(x * .035 + 2.2) - 2 * Math.sin(x * .11) - caso(x) * .8, brunate = (x) => 33 + Math.abs(x - L * .18) * (x < L * .18 ? .3 : .26) + Math.sin(x * .3) * 1.1 + caso(x) * .8, cm = n ? 1 : 2, cl = n ? 0 : 3;
      for (let x = 0; x < L; x++) { const a = Math.round(lon(x)), b = Math.round(brunate(x)); box(x, a, 1, or - a, cl); p(x, a, n ? 1 : 4); if (b < or) { box(x, b, 1, or - b, cm); p(x, b, n ? 2 : al ? 6 : tr ? 5 : 3); for (let y = b + 2; y < or; y++) if (caso(x * 3 + y * 17) > .84) p(x, y, n ? 0 : 1); } }
      const fx = Math.round(L * .18), fy = Math.round(brunate(fx)) + 1, fl = [4, 6, 5][tic / 13 % 3 | 0], acceso = sera && tic % 13 < 8; // in cima, piccolo: il paese di Brunate fra gli alberi e il faro Voltiano, con il tetto a punta e il ballatoio
      for (const [i, r] of [[-13, 2], [-9, 1], [9, 2], [13, 1], [-5, 1], [6, 1]]) disco(fx + i, brunate(fx + i) - 1, r, n ? 0 : 1); for (const [i, w] of [[-11, 4], [3, 4], [10, 3]]) { const y = Math.round(brunate(fx + i)); box(fx + i, y - 3, w, 4, n ? 2 : 4); box(fx + i - 1, y - 4, w + 2, 1, 5); p(fx + i + 1, y - 2, sera ? 6 : 1); }
      box(fx - 1, fy - 8, 3, 9, n ? 3 : 4); box(fx + 1, fy - 8, 1, 9, n ? 2 : 3); box(fx - 2, fy - 9, 5, 1, n ? 2 : 1); box(fx - 1, fy - 11, 3, 2, acceso ? fl : n ? 2 : 1); p(fx, fy - 11, acceso ? 4 : 6); box(fx - 1, fy - 12, 3, 1, 5); p(fx, fy - 13, 5); if (acceso) for (const [i, j] of [[-4, 0], [-3, 0], [3, 0], [4, 0], [0, -4]]) p(fx + i, fy - 10 + j, fl);
      const f0 = [L * .44, or - 1], f1 = [fx + 7, fy + 2], fu = Math.abs((tic * .004) % 2 - 1); for (let k = 0; k <= 30; k++) if (k % 2 || !n) p(f0[0] + (f1[0] - f0[0]) * k / 30, f0[1] + (f1[1] - f0[1]) * k / 30, n ? 6 : 4); box(f0[0] + (f1[0] - f0[0]) * fu - 1, f0[1] + (f1[1] - f0[1]) * fu - 1, 3, 2, 5); // la funicolare
      for (let i = 0; i < 26; i++) { const x = Math.round(caso(i + 5) * L * .62), y = or - 1 - Math.floor(caso(i + 40) ** 2 * 11); if (y < brunate(x) + 3) continue; if (n) { p(x, y, caso(i + (tic >> 6)) > .12 ? 6 : 1); continue; } box(x, y - 1, 2, 2, i % 3 ? 4 : 6); box(x, y - 2, 2, 1, 5); } // le case sulla riva
      lagoCalmo(or, 64, n ? [1, 1, 0] : al ? [4, 3, 8, 2] : tr ? [6, 3, 2, 1] : [3, 8, 2, 2], n ? [2, 1, 2, 6] : tr ? [6, 5, 3, 6] : al ? [4, 6, 3, 4] : [4, 3, 1, 8]); box(0, or, L * .7, 1, n ? 2 : al || tr ? 6 : 4); scia(sx, or + 1, 62, n ? 4 : 6);
      if (n) for (let i = 0; i < 9; i++) { const x = caso(i + 5) * L * .6; for (let j = 0; j < 5; j++) if ((j + (tic >> 3) + i) % 3) p(x + (j & 1), or + 1 + j, 6); }
      if (al) for (let k = 0; k < 6; k++) box((caso(k + 4) * L + tic * .05 * (k & 1 ? 1 : -1) + 99 * L) % (L + 40) - 40, or - 4 + k * 2, 18 + k * 3, 1, 4); // la nebbia bassa sul lago
      const g = tic % 520, ga = g * .42 - 24; if (!n && g < 340) { const corre = ga < L * .28, vy = corre ? or + 6 : or + 6 - Math.min(24, (ga - L * .28) * .42); if (corre) for (let k = 0; k < 9; k++) box(ga + 4 - k * 2, or + 6 - (caso(k + tic) * (k < 5 ? 3 : 2)), 2, 1, 4); idro(ga, vy, .34, 'GEGE', { gira: true, orlo: n ? 1 : 0, nome: false }); } // il Super Cub decolla. Di notte non si vola
      // l'hangar: portone aperto, fascia blu con la scritta, la palazzina a scacchi bianchi e rossi
      const c = L - 29, sin = L - 62, muro = n ? 1 : 3, nerv = n ? 2 : 4, colmo = (x) => Math.round(22 + Math.max(0, Math.abs(x - c) - 1) * .3); box(sin - 9, 45, 12, TERRA - 45, 4); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) if (i + j & 1) box(sin - 9 + i * 3, 45 + j * 3, 3, 3, 5); box(sin - 10, 44, 13, 1, n ? 3 : 0); box(sin - 7, 58, 5, 8, 0); box(sin - 6, 59, 3, 7, sera ? 6 : 2);
      for (let x = sin; x < L; x++) { const y = colmo(x); box(x, y, 1, TERRA - y, (x - sin) % 3 ? muro : nerv); box(x, y - 1, 1, 1, 0); box(x, y, 1, 3, n ? 2 : 2); p(x, y + 3, 0); } box(sin - 1, colmo(sin), 1, TERRA - colmo(sin), 0); box(sin, colmo(sin), 3, TERRA - colmo(sin), 2);
      box(sin + 4, 35, L, 9, 0); box(sin + 4, 36, L, 7, scuro ? 7 : 1); scritta('AERO CLUB COMO', sin + 6, 37, 4);
      const pa = sin + 11, pb = L - 6; box(pa - 1, 44, pb - pa + 2, TERRA - 44, 0); box(pa, 44, pb - pa, TERRA - 44, sera ? 6 : 1); for (let x = pa; x < pb; x += 7) { linea(x, 48, x + 7, 44, 1, sera ? 5 : 0); linea(x, 44, x + 7, 48, 1, sera ? 5 : 0); } box(pa, 48, pb - pa, 1, sera ? 5 : 0); if (!sera) for (let y = 49; y < TERRA; y++) for (let x = pa; x < pb; x++) if ((x + y) & 1 && y < 58) p(x, y, 0); // dentro: le capriate
      idro(pa + 4, TERRA - 1, .62, 'GNHR', { viva: sera, orlo: 0, nome: false }); if (sera) for (let j = 0; j < 5; j++) for (let x = pa - j; x < pb + j; x++) if ((x + j * 2 + (tic >> 4)) % 3 === 0) p(x, TERRA + 1 + j, 6); // I-GNHR al riparo, e la luce che esce sul piazzale
      const mv = c; box(mv, 13, 1, 9, n ? 3 : 0); for (let k = 0; k < 9; k++) box(mv + 1 + k, 19 + Math.round(Math.sin(tic * .16 - k * .45) * k * .12 + k * .15), 1, 4 - (k >> 2), (k >> 1) & 1 ? 4 : 5); // la manica a vento
      // I-PVLC in moto, davanti al pontile galleggiante
      const b = Math.round(Math.sin(tic * .07) * .8); for (let i = 0; i < 40; i++) { const x = 2 + i * 1.6, s = (i + (tic >> 2)) % 5; if (s < 3) p(x + s, 62 + (i & 1), n ? 1 : s ? 4 : 3); } idro(2, 61 + b, 1.06, 'PVLC', { gira: !n, orlo: 0 }); if (n) { p(1 + 2, 61 + b - 31, tic & 16 ? 5 : 3); p(1 + 38 * 1.12, 61 + b - 30, 5); }
      box(0, 63, sin + 2, 4, 0); for (let x = 0; x < sin; x += 6) { box(x, 63, 5, 2, n ? 1 : 3); p(x + 1, 65, n ? 2 : 2); p(x + 3, 65, 2); } // i gommoni neri del pontile
      box(0, TERRA, L, 1, n ? 3 : 4); box(0, TERRA + 1, L, 3, n ? 2 : 3); for (let x = 5; x < L; x += 17) box(x, TERRA + 1, 1, 3, n ? 1 : 2); for (let i = 0; i < 14; i++) p(caso(i + 70) * L, TERRA + 1 + i % 3, n ? 1 : 2); sfuma(TERRA + 4, n ? 1 : 2); if (sera) for (let i = 0; i < 30; i++) p(pa + caso(i + (tic >> 4)) * (pb - pa), TERRA + 1 + i % 4, 6);
      const s = osta(); conBordo(() => { box(s, TERRA - 8, 18, 2, 5); box(s + 1, TERRA - 5, 16, 1, 5); for (const i of [2, 8, 14]) box(s + i, TERRA - 7, 2, 3, 5); linea(s + 18, TERRA - 6, s + 21, TERRA - 9, 1, n ? 3 : 0); box(s + 3, TERRA - 10, 12, 2, n ? 3 : 4); }, 0); for (const i of [2, 13]) { disco(s + i + 1, TERRA - 2, 2, 0); p(s + i + 1, TERRA - 2, 4); } // il carrello rosso degli scarponi, da saltare
      // l'uccellino guida l'idrovolante al pontile: palette di giorno, bastoni luminosi di notte
      const u = Math.round(L * .4) + 26, k = tic % 72, posa_ = k < 40 ? tic >> 2 & 1 : 2, luce = n ? 6 : 5, br = posa_ === 2 ? [[-5, -12], [13, -12]] : posa_ ? [[-4, -14], [12, -14]] : [[-6, -7], [14, -7]]; amico(u, TERRA, { sopra: (x, y) => { box(x + 2, y + 3, 6, 1, 6); box(x + 3, y + 5, 5, 1, 6); } }); conBordo(() => { box(u + 2, TERRA - 10, 5, 1, 5); box(u + 1, TERRA - 9, 1, 2, 5); }, 0); // giubbino e cuffie
      for (const [i, j] of br) { linea(u + (i < 0 ? 1 : 8), TERRA - 4, u + i, TERRA + j + 3, 1, scuro ? 3 : 1); if (n) { linea(u + i, TERRA + j + 3, u + i + (i < 0 ? -1 : 1), TERRA + j - 2, 1, 6); for (const [a, e] of [[-2, 0], [2, -1], [0, -4]]) p(u + i + a, TERRA + j + e, 6); } else conBordo(() => box(u + i - 1, TERRA + j - 1, 4, 4, luce), 0); }
    } },
  );

  LUOGHI.oggi.push(
    { nome: 'Tetti', sosta: .56, mezzo: 9, vista: 'fuori', fuori: true, trama: 'prato', fondo() { // sui tetti di Como: la torre del Broletto, la facciata e la cupola del Duomo
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', sera = n || tr, marmo = n ? 3 : 4, om = n ? 2 : 3, segno_ = n ? 1 : 2; cielo([.1, 34], [.1, 35]); if (n) viaLattea(44); passaggi();
      for (let x = 0; x < L; x++) { const y = Math.round(43 - 6 * Math.sin(x * .034 + .4) - 1.6 * Math.sin(x * .12)); box(x, y, 1, 24, n ? 1 : 3); p(x, y, n ? 2 : al ? 6 : tr ? 5 : 4); if (n && caso(x * 3) > .88) p(x, y + 3 + x % 5, 6); } if (!n) rondini(1); // i monti
      const b = Math.round(L * .5) - 42, c = b + 51, q = b + 77;
      // la cupola, dietro: tamburo con le finestre, spicchi di rame, lanterna
      conBordo(() => { box(q - 10, 41, 21, 24, marmo); for (let j = 0; j < 12; j++) { const w = Math.round(10.5 * Math.sin(Math.acos(1 - (j + 1) / 12.5))); box(q - w, 28 + j, w * 2 + 1, 1, n ? 1 : 2); } box(q - 11, 40, 23, 1, marmo); box(q - 2, 23, 5, 5, marmo); box(q - 1, 21, 3, 2, n ? 1 : 2); box(q, 18, 1, 3, 6); }, n ? 0 : 1); for (const i of [-7, -3, 0, 3, 7]) for (let j = 1; j < 12; j++) { const w = 10.5 * Math.sin(Math.acos(1 - (j + 1) / 12.5)); p(q + i * w / 10.5, 28 + j, n ? 2 : 1); } for (let i = -8; i < 9; i += 5) box(q + i, 44, 2, 5, sera ? 6 : 1); box(q + 7, 42, 4, 24, om);
      // il Broletto: marmo a righe bianche e rosse, le trifore ad arco, i merli
      conBordo(() => { box(b + 10, 45, 26, 21, marmo); }, n ? 0 : 1); for (let y = 46; y < 66; y += 3) box(b + 10, y, 26, 1, 5); for (let y = 47; y < 66; y += 3) box(b + 10, y, 26, 1, om); for (let i = 10; i < 36; i += 4) box(b + i, 43, 2, 2, marmo); for (const i of [14, 26]) { box(b + i, 49, 7, 7, marmo); for (const u of [0, 2.5, 5]) { box(b + i + u, 50, 2, 5, sera ? 6 : 1); p(b + i + u, 49, sera ? 6 : 1); } }
      // la torre: pietra grigia, l'orologio, il tetto sporgente
      conBordo(() => { box(b, 28, 11, 38, om); box(b - 2, 27, 15, 2, n ? 1 : 2); box(b, 25, 11, 2, n ? 1 : 2); box(b + 3, 23, 5, 2, n ? 1 : 2); }, n ? 0 : 1); for (let i = 0; i < 22; i++) box(b + 1 + caso(i) * 8, 30 + i * 1.6, 2, 1, i & 1 ? segno_ : marmo); for (const i of [2, 7]) box(b + i, 30, 2, 4, n ? 0 : 1); disco(b + 5, 40, 4, segno_); disco(b + 5, 40, 3, sera ? 6 : 4); linea(b + 5, 40, b + 5, 38, 1, 0); linea(b + 5, 40, b + 7, 40, 1, 0);
      // la facciata: tre campate sotto il timpano, le guglie sui pilastri, il rosone, le finestre lunghe
      const cima_ = (i) => { const d = Math.abs(i); return Math.round(d < 7 ? 28 + d * .8 : 36 + (d - 7) * .75); }; conBordo(() => { for (let i = -17; i <= 17; i++) box(c + i, cima_(i), 1, 66 - cima_(i), marmo); for (const [i, h] of [[-17, 8], [-7, 8], [7, 8], [17, 8]]) { box(c + i - 1, cima_(i) - h + 3, 3, h, marmo); box(c + i, cima_(i) - h, 1, 3, marmo); } box(c - 2, 23, 5, 6, marmo); box(c - 1, 21, 3, 2, marmo); box(c, 18, 1, 3, marmo); }, n ? 0 : 1);
      for (const i of [-17, -7, 7, 17]) box(c + i + 1, cima_(i) - 3, 1, 70 - cima_(i), om); for (let i = -16; i < 17; i++) { p(c + i, cima_(i) + 1, om); if (i % 2) p(c + i, cima_(i) + 3, om); } box(c - 1, 24, 3, 3, segno_); for (let i = 0; i < 26; i++) box(c - 16 + caso(i) * 31, 38 + caso(i + 9) * 20, 2, 1, i % 5 ? om : 5);
      disco(c, 39, 5, segno_); disco(c, 39, 4, sera ? 6 : 1); for (let a = 0; a < 8; a++) linea(c, 39, c + Math.round(Math.cos(a * Math.PI / 4) * 3), 39 + Math.round(Math.sin(a * Math.PI / 4) * 3), 1, sera ? 5 : 3); p(c, 39, 4); for (const i of [-13, -4, 3, 11]) { box(c + i, 48, 3, 9, segno_); box(c + i, 49, 2, 8, sera ? 6 : 1); p(c + i, 48, sera ? 6 : 1); }
      // i tetti davanti: una fila bassa di coppi, un abbaino, il comignolo, il gatto
      const tetto_ = (x, y, w) => { conBordo(() => { for (let j = 0; j < 7; j++) box(x + 5 - j, y + j, w - 10 + j * 2, 1, 5); box(x + 1, y + 7, w - 2, 12, n ? 2 : 4); }, 0); for (let j = 1; j < 7; j += 2) for (let i = (j >> 1 & 1) * 2; i < w - 10 + j * 2; i += 4) p(x + 5 - j + i, y + j, n ? 1 : 0); }; tetto_(-9, 56, 42); tetto_(Math.round(L * .27), 58, 44); tetto_(Math.round(L * .66), 57, 52); const g = Math.round(L * .14), co = Math.round(Math.sin(tic * .12) * 2); conBordo(() => { figura(['k..k....', 'kkkk....', 'kykyk...', 'kkkkkk..', '.kkkkkk.', '.kk.kkkk'], g, 50, { k: 0, y: tic % 60 < 3 ? 0 : 6 }); linea(g + 7, 55, g + 9, 52 - co, 1, 0); }, n ? 2 : 0);
      // l'antenna: di giorno l'uccellino ci canta, di notte dorme
      const a = L - 12; box(a, 39, 1, 20, n ? 3 : 0); box(a - 8, 39, 17, 1, n ? 3 : 0); box(a - 5, 43, 11, 1, n ? 3 : 0); box(a - 3, 47, 7, 1, n ? 3 : 0); const PICCIONE = ['.pp.....', 'pkp.....', 'gvv.....', '.vppppp.', '.pppwwpp', '..pppp..', '...r.r..'], piccione = (x, y, dx, giu) => { const r = giu && !n ? ['........', '........', '....ppp.', '.vpppppp', 'pkvpwwp.', 'g..ppp..', '...r.r..'] : n ? ['........', '..ppp...', '.ppppp..', '.pvpppp.', '.pppwwpp', '..pppp..', '...r.r..'] : PICCIONE; figura(dx ? volta(r) : r, x, y - 7, { p: n ? 2 : 1, k: 6, g: 6, v: scuro ? 3 : 7, w: n ? 1 : 3, r: 5 }); };
      piccione(a - 7, 39, false, false); piccione(a + 1, 39, true, tic % 80 > 60); const w = tic % 300, vx = Math.round(L * .72 + (w < 110 ? w * .12 : w < 190 ? 13 : 13 - (w - 190) * .12)); piccione(vx, 57 - (w < 110 || w > 190 ? tic >> 2 & 1 : 0), w < 150, w >= 110 && w < 190 && tic % 14 < 8); if (n) sonno(a + 7, 30, 0); // i piccioni: due sull'antenna, uno passeggia sul colmo e becca; di notte dormono
      box(0, TERRA, L, 1, 0); box(0, TERRA + 1, L, ALTA, 5); for (let y = TERRA + 1, r = 0; y < ALTA; y += 3, r++) for (let x = r % 2 * 4; x < L; x += 8) { box(x, y, 1, 3, 0); box(x + 1, y + 2, 7, 1, n ? 1 : 0); if (!n) box(x + 2, y, 3, 1, 6); } sfuma(TERRA + 4, 5);
      const s = osta(); conBordo(() => { box(s + 1, TERRA - 9, 16, 9, n ? 2 : 4); box(s, TERRA - 12, 18, 3, 5); }, 0); for (let j = 0; j < 9; j += 3) for (let i = (j / 3 & 1) * 3; i < 15; i += 6) box(s + 2 + i, TERRA - 9 + j, 4, 2, n ? 1 : 3); for (const i of [3, 11]) { box(s + i, TERRA - 12, 4, 1, 0); sbuffi(s + i + 1, TERRA - 14, n ? 2 : 4); }
    } },
    { nome: 'Fondale', evita: ['ufo', 'razzo', 'foglio', 'pianeti', 'astronauta', 'stella', 'satellite', 'cometa'], sosta: .5, mezzo: 9, vista: 'fuori', fuori: false, casco: true, trama: 'sabbia', cielo: { alba: [4, 8, 8, 2, 7], giorno: [4, 8, 8, 7, 2], tramonto: [6, 5, 7, 7, 1], notte: [7, 1, 0, 0] }, fondo() { // la barriera corallina, con un tempio sommerso, il polpo, la tartaruga e il sottomarino
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', chiaro = n ? 2 : tr ? 3 : 4, sab = n ? 1 : tr ? 3 : 6; box(0, 0, L, 19, tenui()[0]); aria(0, 19, L, 48);
      for (let x = 0; x < L; x++) { const y = 20 + Math.round(Math.sin(x * .21 + tic * .09) + Math.sin(x * .09 - tic * .05)); box(x, 19, 1, y - 18, n ? 2 : tr ? 6 : 4); if ((x + (tic >> 2)) % 7 < 3) p(x, y + 1, n ? 3 : 4); }
      if (!n) for (let k = 0; k < 6; k++) { const a = caso(k + 3) * L * 1.2, w = 4 + k % 3 * 2; if (Math.sin(tic * .03 + k * 1.7) > -.4) for (let y = 21; y < 60; y++) for (let i = 0; i < w; i++) { const x = Math.round(a + i - (y - 20) * (al ? -.75 : tr ? .75 : .32)); if ((x + y * (k & 1 ? 1 : 3)) % (y < 42 ? 2 : 4) === 0) p(x, y, al || tr ? 6 : y < 38 ? 4 : 8); } }
      passaggi(); const bl = (tic * .13) % (L + 90) - 70, by = 32 + Math.sin(tic * .03) * 2, bc = n ? 1 : 7; for (let i = 0; i < 46; i++) { const u = i / 45, h = Math.sin(Math.min(1, u * 1.15) * Math.PI) ** .7 * 6 * (u < .3 ? .55 + u : 1); box(bl + i, by - h, 1, h * 1.75, bc); if (u > .62 && i % 2) box(bl + i, by + h * .3, 1, h * .4, n ? 2 : 8); } const co = Math.round(Math.sin(tic * .09) * 3); for (let i = 0; i < 9; i++) { box(bl - i + 3, by - 1 + co * i / 8, 1, 2, bc); if (i > 4) box(bl - i + 3, by - 1 + co * i / 8 - (i - 4), 1, (i - 4) * 2 + 2, bc); } p(bl + 38, by - 1, n ? 6 : 4); // la balena lontana
      for (let x = 0; x < L; x++) { const y = Math.round(57 - 4 * Math.abs(Math.sin(x * .04 + 1)) - 2 * Math.abs(Math.sin(x * .13)) - caso(x >> 1)); box(x, y, 1, 12, n ? 0 : tr ? 1 : 2); if (x % 3 === 0) p(x, y, n ? 1 : tr ? 2 : 3); }
      // il tempio sommerso: scalini, colonne scanalate, una spezzata, un pezzo di frontone
      const r = Math.round(L * .7), pi = n ? 2 : tr ? 3 : 4, om = n ? 1 : tr ? 2 : 3, or_ = n ? 0 : 1; conBordo(() => { box(r - 3, 62, 46, 2, pi); box(r - 6, 64, 52, 3, om); for (const [i, h] of [[0, 27], [12, 27], [24, 27], [36, 13]]) { box(r + i, 62 - h, 6, h, pi); box(r + i - 1, 60, 8, 2, pi); if (h > 20) box(r + i - 1, 62 - h, 8, 2, pi); } box(r - 3, 31, 37, 4, pi); for (let j = 0; j < 7; j++) box(r + j * 2.2, 30 - j, 31 - j * 3.6, 1, pi); }, or_); for (const [i, h] of [[0, 25], [12, 25], [24, 25], [36, 11]]) for (const a of [1, 3, 5]) box(r + i + a, 62 - h, 1, h - 2, om); for (let i = 0; i < 34; i += 4) box(r - 2 + i, 32, 2, 2, om); for (const [i, l] of [[2, 6], [15, 9], [27, 5], [39, 3]]) for (let j = 0; j < l; j++) p(r + i + Math.round(Math.sin(tic * .06 + j * .5 + i)), 35 + j, n ? 3 : 7);
      // i coralli: a ventaglio, a cervello, a tavola, a canne, gli anemoni con il pesce pagliaccio
      const ramo_ = (x, y, a, l, k) => { const u = x + Math.cos(a) * l, v = y - Math.sin(a) * l; linea(x, y, u, v, l > 4 ? 2 : 1, k); if (l > 2.5) { ramo_(u, v, a + .55, l * .68, k); ramo_(u, v, a - .5, l * .66, k); } else p(u, v, n ? 6 : 4); }, orlo = n ? 1 : 0; const cervello = (x, y, R, a, b) => { conBordo(() => { for (let j = -R; j <= 0; j++) { const w = Math.round(Math.sqrt(R * R - j * j) * 1.25); box(x - w, y + j, w * 2 + 1, 1, a); } }, orlo); for (let j = -R + 1; j < 0; j++) for (let i = -R; i <= R; i++) if (Math.hypot(i / 1.25, j) < R - 1 && Math.sin(i * 1.3 + Math.sin(j * 1.1) * 2) > .55) p(x + i, y + j, b); };
      conBordo(() => ramo_(L * .06, TERRA - 3, 1.45, 8, 5), orlo); cervello(Math.round(L * .17), TERRA, 7, n ? 7 : 8, n ? 8 : 7); conBordo(() => { const x = Math.round(L * .27); box(x, TERRA - 9, 3, 9, 6); box(x - 7, TERRA - 11, 17, 2, 6); box(x - 5, TERRA - 12, 13, 1, 6); }, orlo); for (let i = -6; i < 9; i += 2) p(L * .27 + i, TERRA - 11, n ? 5 : 5); for (const [f, h] of [[.005, 9], [.1, 6], [.125, 9]]) { const x = Math.round(L * f); conBordo(() => box(x, TERRA - h, 4, h, 6), orlo); box(x + 1, TERRA - h, 2, 1, 0); }
      const an = Math.round(L * .51); conBordo(() => { for (let i = 0; i < 9; i++) { const a = Math.round(Math.sin(tic * .08 + i) * 1.4); linea(an + i * 1.6, TERRA, an + i * 1.8 - 1 + a, TERRA - 7 - (i % 3), 1, i & 1 ? 4 : n ? 8 : 5); } }, orlo); const pg = Math.sin(tic * .05) * 4; conBordo(() => figura(volta(['..5455...', '.544554.5', '5k4554455', '.544554.5', '..5455...']), an + 2 + pg, TERRA - 15 + Math.sin(tic * .11) * 1.5, { 5: 5, 4: 4, k: 0 }), 0);
      for (let k = 0; k < 6; k++) { const x = Math.round([.03, .22, .44, .6, .66, .985][k] * L), h = 13 + Math.floor(caso(k + 4) * 15); for (let j = 0; j < h; j++) { const a = x + Math.round(Math.sin(tic * .05 + j * .28 + k) * (j / h) * 3); box(a, TERRA - j, 2, 1, j & 3 ? (n ? 2 : 7) : n ? 3 : 1); if (j % 4 === 1) p(a + (j & 4 ? 2 : -1), TERRA - j, n ? 3 : 2); } } // le alghe
      // il vortice di pesci, la tartaruga
      for (let k = 0; k < 15; k++) { const a = tic * .04 + k * Math.PI * 2 / 15, R = 11 + (k % 3) * 2.5, x = L * .42 + Math.cos(a) * R * 1.6, y = 36 + Math.sin(a) * R * .6; figura(Math.sin(a) > 0 ? ['6.66.', '66666', '6.66.'] : ['.66.6', '66666', '.66.6'], x, y, { 6: k % 5 ? 6 : 4 }); p(x + (Math.sin(a) > 0 ? 3 : 1), y + 1, 0); }
      const tt = tic % 520, tx = Math.round(-20 + tt * .33), ty = Math.round(26 + Math.sin(tic * .035) * 3), al_ = tic >> 3 & 1, pe = n ? 3 : 8; conBordo(() => { (al_ ? [5, 5, 4, 3, 2] : [6, 5]).forEach((w, j) => box(tx + 14 - w - j * (al_ ? 1 : 2), ty + 5 + j, w, 1, pe)); box(tx + 1, ty + 5, 4, al_ ? 1 : 3, pe); figura(['.....sssss........', '...sssssssss...hh.', '..sssssssssss.hhhh', '.sssssssssssshhhhh', '.sssssssssssshhhh.', '...cccccccccc.....'], tx, ty, { s: n ? 2 : 1, c: 6, h: pe }); }, n ? 0 : 1); for (const [i, j] of [[5, 1], [9, 1], [3, 3], [7, 3], [11, 3]]) box(tx + i, ty + j, 2, 1, n ? 3 : 7); p(tx + 16, ty + 2, 0);
      if (n) { for (let k = 0; k < 4; k++) { const x = L * [.1, .36, .6, .9][k] + Math.sin(tic * .02 + k) * 5, u = (tic * .11 + k * 17) % 44, y = 58 - u, a = Math.sin(tic * .22 + k); [2, 3, 4, 4].forEach((w, j) => box(x - w - (a > 0 && j > 1 ? 1 : 0), y + j, w * 2 + 1 + (a > 0 && j > 1 ? 2 : 0), 1, j ? [8, 4, 6, 8][k] : 4)); for (let j = 0; j < 8; j++) for (const i of [-3, 0, 3]) if ((j + i + 9) % 4) p(x + i + Math.sin(tic * .12 + j * .6 + i), y + 4 + j, [7, 3, 5, 7][k]); } for (let i = 0; i < 44; i++) if ((tic >> 3) + i * 5 & 3) p((caso(i + 2) * L + Math.sin(tic * .02 + i) * 4 + L) % L, 24 + caso(i + 60) * 40, i % 4 ? 8 : 6); } // di notte: meduse luminose e plancton
      for (let x = 0; x < L; x++) { const y = TERRA - Math.round(Math.max(0, Math.sin(x * .1 + 1) * 1.3)); for (let j = y; j < ALTA; j++) p(x, j, n ? (j === y ? 2 : 1) : tr ? (j === y ? 6 : (x + j) & 1 ? 3 : 2) : (x + j) & 1 ? 4 : sab); } for (let i = 0; i < 26; i++) box(caso(i + 13) * L, TERRA + 1 + i % 3, 2, 1, n ? 2 : tr ? 1 : 3); if (!n) for (let i = 0; i < 14; i++) box((caso(i) * L + Math.sin(tic * .06 + i) * 3 + L) % L, TERRA + i % 4, 5, 1, 4); sfuma(TERRA + 4, n ? 1 : tr ? 2 : 3); figura(['..5..', '55555', '.555.', '.5.5.'], L * .47, TERRA, { 5: 5 });
      const s = osta(), k = tic % 160, ap = k > 60 && k < 130 ? 1 : 0; conBordo(() => { box(s + 1, TERRA - 7, 16, 7, n ? 2 : 1); box(s + 1, TERRA - 10 - ap * 3, 16, 3 + ap, n ? 2 : 1); box(s + 2, TERRA - 11 - ap * 3, 14, 1, n ? 2 : 1); }, 0); if (ap) { box(s + 2, TERRA - 9, 14, 2, 6); for (const i of [4, 9, 13]) p(s + i, TERRA - 10, tic + i & 4 ? 4 : 6); for (let i = 0; i < 3; i++) anello(s + 5 + i * 4, TERRA - 13 - (k * .7 + i * 9) % 30, 1.4, chiaro); } for (const i of [3, 14]) box(s + i, TERRA - 7, 1, 7, 6); box(s + 1, TERRA - 7, 16, 1, 6); box(s + 8, TERRA - 6, 3, 3, 6); p(s + 9, TERRA - 5, 0); // il forziere si apre da solo
      for (let i = 0; i < 3; i++) { const u = (tic * .8 + i * 13) % 39; if (u < 30) { const x = o.x + (o.sx ? -7 : 7) + Math.sin(u * .4) * 2, y = o.y - 29 - u; if (y > 22) { if (i & 1) p(x, y, chiaro); else anello(x, y, 1.5, chiaro); } } } // le bolle dal casco
      const c = tic % 330, px = Math.round(L + 6 - c * (L + 36) / 330), py = Math.round(46 + Math.sin(tic * .05) * 3), vetro_ = n ? 7 : 8; if (n) for (let i = 0; i < 24; i++) for (let j = -1 - i * .24; j <= 1 + i * .24; j++) if ((i + Math.round(j) * 2 + 90) % 3 === 0) p(px - 3 - i, py + 8 + j, 6);
      conBordo(() => { box(px + 11, py - 4, 6, 5, 5); box(px + 13, py - 8, 2, 5, 5); box(px + 11, py - 8, 3, 1, 5); for (let j = 0; j < 13; j++) { const w = Math.sqrt(1 - ((j - 6) / 6.6) ** 2), a = Math.round(12 - 12 * w), b = Math.round(12 + 11 * w); box(px + a, py + j, b - a, 1, j === 1 ? 4 : 6); } box(px + 22, py + 3, 2, 7, 5); box(px + 24, py + 5, 2, 3, n ? 3 : 1); }, 0);
      for (let i = 4; i < 21; i++) p(px + i, py + 10, 5); const e = tic >> 1 & 1; box(px + 27, py + (e ? 2 : 4), 1, e ? 9 : 5, n ? 3 : 0); p(px, py + 6, 4); // la chiglia rossa, l'elica
      disco(px + 8, py + 6, 5, 0); disco(px + 8, py + 6, 4, vetro_); PETTIROSSO.slice(0, 7).forEach((r, j) => [...r].slice(0, 10).forEach((k, i) => { if (k !== '.' && Math.hypot(i - 4, j - 3) < 4.4) p(px + 4 + i, py + 3 + j, { o: scuro ? 3 : 2, s: 1, r: 5, g: 6, w: 4, k: 0 }[k]); })); anello(px + 8, py + 6, 5, n ? 3 : 4); p(px + 11, py + 3, 4); // l'oblò, con l'uccellino al timone
      disco(px + 18, py + 6, 1, 0); p(px + 18, py + 6, vetro_); for (let i = 0; i < 5; i++) { const u = (tic * .7 + i * 6) % 30; anello(px + 31 + u * .6, py + 6 - u * .6 + Math.sin(u * .5) * 1.5, i & 1 ? 1.4 : .6, chiaro); }
    } },
  );


  LUOGHI.corsi.push(
    { nome: 'Cabina', vista: 'fuori', fuori: false, aperto: true, laptop: true, banco: () => L - 40, trama: 'onde', cielo: { alba: [4, 6, 3], giorno: [4], tramonto: [2, 5, 6], notte: [0] }, fondo(m) { // la cabina di volo di un aereo grande, vista da dietro: si vola verso il parabrezza. Lui sta di lato, al posto dell'ingegnere di volo; ai comandi ci sono due uccellini
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', sera = n || tr, A = Math.round((m - 34) / 2), W = m - 33, q = m + 21, giro = Math.sin(tic * .02), or = (x) => Math.round(33 + Math.sin(tic * .031) + (x - A) * giro * .05), parete = n ? 1 : 2, chiaro = n ? 2 : 3, buio = n ? 0 : 1;
      // fuori: il cielo, le Alpi con la neve, il lago che si allarga verso di noi fra i monti, i paesi sulla riva
      aria(0, 18, q, 16); if (n) for (let i = 0; i < 40; i++) p(caso(i) * q, 20 + caso(i + 9) * 11, (tic >> 3) + i & 3 ? 4 : 6); sole(Math.round(L * .52 - giro * 7), al || tr ? 29 : 25, al || tr ? 5 : 4);
      const cime = [[-14, 9], [6, 11], [21, 7], [37, 10], [54, 8], [70, 12], [88, 8], [105, 11], [122, 7]], alpe = (u) => { let h = 0, d = 0; for (const [q_, a] of cime) { const v = a - Math.abs(u - q_) * .72; if (v > h) { h = v; d = u - q_; } } return [h, d]; }; for (let x = 0; x < q; x++) { const u = x - giro * 14, o_ = or(x), [h, d] = alpe(u), a = Math.round(o_ - 2 - h - caso(x) * .9), d_ = Math.abs(u - A - 4); for (let y = a; y < o_; y++) { const buio_ = d > (y - a) * .25 + .5, neve = y - a < 4 + (x * 5 % 3) && h > 3; p(x, y, y > o_ - 3 ? (n ? 0 : 1) : neve ? (buio_ ? (n ? 2 : 3) : n ? 3 : 4) : buio_ ? (n ? 0 : 1) : n ? 1 : 2); } p(x, a - 1, n ? 0 : 2);
        for (let y = o_; y < 45; y++) { const e = y - o_, riva_ = 7 + e * 5 + Math.sin(u * .25) * 1.5; if (d_ < riva_) p(x, y, e === 0 ? (n ? 2 : 4) : caso(Math.floor(u / (2 + e * .6)) + Math.floor(e - tic * .1) * 7) > .86 ? (tr ? 6 : n ? 2 : 4) : n ? 0 : 3); else p(x, y, d_ < riva_ + 2 ? (caso(Math.floor(u) * 3 + e) > .4 ? (sera ? 6 : caso(Math.floor(u) + 5) > .5 ? 5 : 4) : 1) : (x * 2 + y * 3 - (tic >> 2) + 400) % 9 < 2 ? (n ? 0 : 1) : n ? 1 : 2); } }
      for (let k = 0; k < 6; k++) { const u = ((tic * .009 + k / 6) % 1) ** 2, v = k & 1 ? 1 : -1, x = A + 6 + v * (3 + u * 78) - giro * 6, y = or(x) - 5 - u * 7 * (k % 3 ? 1 : .3), r = 1 + u * 10; for (let j = 0; j < Math.max(1, r * .5); j++) for (let i = -(r - j * 1.3); i <= r - j * 1.3; i++) if (x + i < q) p(x + i, y - j, n ? 2 : tr ? (j ? 6 : 5) : j ? 4 : 3); } // le nuvole nascono in fondo e ci vengono incontro
      // il guscio: tutto quello che non è vetro è fusoliera, stretta e curva. Davanti il parabrezza a due vetri, di fianco due finestrini con gli angoli tondi
      const F1 = W + 9, vetri = (x, y) => { const d = (x - A) / (A + 1); if (Math.abs(d) < 1 && x < W - 1) { const alto = 22 + Math.round(d * d * 5), lato_ = Math.abs(x - A) + (37 - y) * .22; return y > alto && y < 38 && x !== A && lato_ < A - 2; } for (const f of [F1, F1 + 23]) { const u = x - f, v = y - 25; if (u >= 0 && u < 17 && v >= 0 && v < 13) return !((u < 2 || u > 14) && (v < 1 || v > 11)) && !((u < 1 || u > 15) && (v < 2 || v > 10)); } return false; };
      conBordo(() => { for (let i = -8; i <= 8; i++) { const h = Math.round(3 * Math.sqrt(1 - (i / 8.6) ** 2)); box(A + i, 38 - h, 1, h, n ? 2 : 4); } }, 0); // il muso
      for (let y = 17; y < TERRA; y++) for (let x = 0; x < L; x++) if (!vetri(x, y)) { const vicino_ = vetri(x + 1, y) || vetri(x - 1, y) || vetri(x, y + 1) || vetri(x, y - 1), bx = Math.min(x, L - 1 - x), curva = bx + (y - 17) * 1.5; p(x, y, vicino_ ? 0 : curva < 16 ? 0 : curva < 24 ? buio : curva < 27 ? chiaro : parete); }
      for (const f of [F1, F1 + 23]) { for (let i = 1; i < 16; i++) { p(f + i, 23, chiaro); p(f + i, 39, chiaro); } box(f + 2, 25, 13, 3, n ? 2 : 4); box(f + 2, 27, 13, 1, n ? 1 : 3); p(f + 8, 28, 5); } // la tendina parasole, mezza giù
      for (const x of [W + 5, F1 + 19, q - 3]) { box(x, 23, 1, TERRA - 23, buio); for (let y = 25; y < TERRA; y += 5) p(x + 1, y, chiaro); } // le ordinate con i rivetti
      // il soffitto basso: il pannello con gli interruttori, i tubi, la maniglia, la lampada e le cuffie appese
      conBordo(() => { box(A - 14, 17, 29, 6, buio); }, 0); for (let i = 0; i < 9; i++) for (const j of [0, 2, 4]) p(A - 12 + i * 3, 17 + j, caso(i * 5 + j + (tic >> 5)) > .6 ? 6 : (i + j) % 5 ? chiaro : 5); box(W - 2, 18, q - W, 1, 0); box(W - 2, 19, q - W, 1, chiaro); box(W - 2, 21, q - W, 1, 5); for (let x = W + 4; x < q; x += 12) box(x, 18, 2, 4, 0); conBordo(() => box(m - 9, 22, 6, 2, n ? 6 : 4), 0); if (n) for (let j = 0; j < 14; j++) for (let i = -2 - (j >> 1); i <= 2 + (j >> 1); i++) if ((i + j * 2) % 5 === 0) p(m - 6 + i, 25 + j, 6);
      // la plancia piena: la palpebra nera, schermi e lancette in due file
      box(1, 38, W + 3, 2, 0); box(2, 40, W + 1, 13, buio); for (const [d, k] of [[-21, 0], [-13, 1], [6, 1], [14, 0]]) { const x = A + d; box(x, 41, 7, 6, 0); if (k) { for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) p(x + i, 41 + j, j - 3 > (i - 3) * giro * .5 ? 1 : 3); box(x + 2, 44, 3, 1, 6); } else for (let i = 1; i < 6; i++) { const h = 2 + Math.round((Math.sin(tic * .06 + i * 1.3) + 1) * 1.4); box(x + i, 46 - h, 1, h, i & 1 ? 6 : 3); } } for (let i = 0; i < 3; i++) { disco(A - 3 + i * 3, 42, 1, n ? 2 : 4); p(A - 3 + i * 3, 42 - (tic >> 5) % 2, 5); } for (let x = 4; x < W; x += 3) p(x, 49, (tic >> 4) + x * 7 & 7 ? [chiaro, 6, 5][x % 3] : 0);
      // la consolle fra i sedili, con le quattro manette
      conBordo(() => { for (let j = 0; j < 17; j++) box(A - 4 - (j >> 3), 48 + j, 9 + (j >> 3) * 2, 1, parete); }, 0); for (const [i, k] of [[-3, 5], [-1, 4], [1, 4], [3, 5]]) { const s_ = Math.round(Math.sin(tic * .017 + (i > 0 ? .4 : 0))); box(A + i, 50 + s_, 1, 5, 0); box(A + i, 49 + s_, 1, 2, k); } for (let i = 0; i < 9; i++) p(A - 4 + i % 3 * 4, 57 + (i / 3 | 0) * 2, [6, 5, chiaro][i % 3]);
      // i sedili dei piloti, grandi quanto il suo: poggiatesta, cinture, braccioli; i due uccellini stanno sul poggiatesta con le cuffie e il berretto
      for (const s_ of [-1, 1]) { const x = A + s_ * 14, g = tic % 180, volto = s_ < 0 ? g < 40 : g > 120 && g < 150, dx = s_ < 0 ? !volto : volto; conBordo(() => { box(x - 7, 50, 15, 15, 5); box(x - 6, 49, 13, 1, 5); box(x - 4, 45, 9, 4, 5); box(x - 9, 56, 2, 8, n ? 3 : 1); box(x + 8, 56, 2, 8, n ? 3 : 1); }, 0); box(x - 5, 50, 11, 1, 6); for (const i of [-3, 3]) box(x + i, 51, 1, 13, 0); for (const j of [54, 58, 62]) box(x - 5, j, 11, 1, 1); box(x - 1, 52, 3, 5, 4); p(x, 54, 5); pettirosso(x - 6, 45, { dx, righe: 9, sopra: (a, b) => { const d = dx ? 1 : 0; box(a + 2 + d * 3, b - 1, 6, 2, 4); box(a + (d ? 8 : 1), b + 1, 4, 1, 0); p(a + 5 + d * 2, b - 1, 6); box(a + 5 + d, b + 2, 2, 3, 6); } }); }
      // la parete alle sue spalle: gli interruttori automatici, l'estintore, la giacca appesa, i manuali, la borsa di volo
      conBordo(() => box(F1 + 1, 42, 39, 12, buio), 0); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) p(F1 + 3 + i * 3, 44 + j * 3, caso(i * 9 + j * 5) > .86 ? 5 : caso(i + j * 31) > .7 ? 6 : chiaro); conBordo(() => { box(q - 8, 55, 4, 9, 5); box(q - 7, 53, 2, 2, 0); }, 0); box(q - 8, 58, 4, 2, 4); for (const [i, k] of [[0, 5], [3, 4], [6, 6], [9, 3]]) conBordo(() => box(m - 13 + i, 57, 3, 8, k), 0);
      // il pannello dell'ingegnere, che segue la curva della fusoliera
      const qx = (y) => q + Math.round(Math.max(0, 34 - y) * -.1); conBordo(() => { for (let y = 20; y < 64; y++) box(qx(y), y, L - q + 6, 1, buio); }, 0); for (let y = 20; y < 64; y++) p(qx(y), y, chiaro); for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) { const x = q + 5 + k * 9, y = 26 + r * 8, a = Math.sin(tic * (.02 + r * .008) + k * 2 + r) * 1.4 - 1.2; disco(x, y, 3, 0); disco(x, y, 2, n ? 1 : 4); linea(x, y, x + Math.round(Math.cos(a) * 2), y + Math.round(Math.sin(a) * 2), 1, n ? 6 : 5); } for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) box(q + 3 + i * 3, 56 + r * 4, 2, 2, (tic >> 3) + i * 3 + r * 5 & 7 ? [6, 3, 5][(i + r) % 3] : 0);
      box(0, TERRA - 1, L, 1, 0); box(0, TERRA, L, ALTA, buio); box(0, TERRA, L, 1, chiaro); for (let x = 3; x < L; x += 7) for (const y of [68, 71]) p(x + (y & 2), y, parete); sfuma(TERRA + 5, buio);
    }, sedia(m, t) { // il seggiolino girevole dell'ingegnere, su una colonna
      const f = scuro ? 3 : 1; conBordo(() => { box(m - 37, t - 25, 4, 20, 5); box(m - 37, t - 28, 4, 3, 5); box(m - 34, t - 8, 14, 4, 5); box(m - 29, t - 4, 4, 3, f); box(m - 34, t - 1, 14, 1, f); }, 0); for (const y of [-21, -16, -11]) box(m - 36, t + y, 2, 1, 6); box(m - 34, t - 8, 14, 1, 6);
    }, tavolo(d, t) { // il ripiano che si ribalta dal pannello
      const [piano, ombra] = scuro ? [3, 2] : [4, 3]; conBordo(() => { box(d, t, 38, 7, piano); box(d, t + 7, 38, 2, ombra); }, 0); linea(d + 37, t + 9, d + 26, t + 9, 1, 0); linea(d + 38, t + 15, d + 27, t + 9, 2, 0);
    } },
    { nome: 'Ormeggio', vista: 'fuori', fuori: false, aperto: true, acqua: 67, laptop: true, banco: () => Math.round(L * .5) - 20, bordo: () => Math.round(L * .5) + 1, cima: () => 58, trama: 'onde', cielo: { alba: [4, 6, 3], giorno: [4], tramonto: [2, 5, 6], notte: [0] }, fondo(m) { // sul pontile, accanto a I-GEGE ormeggiato: tutto si specchia nel lago
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', sera = n || tr, or = 45, D = m + 21, sx = Math.round(L * (al ? .34 : tr ? .34 : .44)); aria(0, 18, L, or - 18); if (n) { stelle(34, 22); viaLattea(44, 1); } sole(sx, al || tr ? 35 : 28, al || tr ? 6 : 5); if (momento === 'giorno') { nube((L * .75 + tic * .03) % (L + 20) - 20, 21, 3); rondini(2); }
      // tre quinte di monti, la riva con la villa, la darsena, i cipressi e il giardino
      for (let x = 0; x < L; x++) { const a = Math.round(31 - 5 * Math.sin(x * .036 + 2.6) - 2 * Math.abs(Math.sin(x * .1))), b = Math.round(37 - 4 * Math.sin(x * .045 + .9) - caso(x >> 1)), e = Math.round(42 - 1.5 * Math.sin(x * .09) - caso(x) * 1.4); box(x, a, 1, or - a, n ? 1 : 3); p(x, a, n ? 2 : al ? 6 : tr ? 5 : 2); if (!n && a < 27) p(x, a + 1, 4); for (let y = b; y < or; y++) p(x, y, n ? 0 : (x + y * 2) % 7 === 0 ? 1 : 2); box(x, e, 1, or - e, n ? 0 : 1); if (sera && caso(x * 7) > .9) p(x, or - 2, 6); }
      const v = Math.round(L * .04); conBordo(() => { box(v, 34, 22, 11, n ? 2 : 4); box(v - 1, 32, 24, 2, 5); box(v + 8, 27, 6, 5, n ? 2 : 4); box(v + 7, 25, 8, 2, 5); }, n ? 0 : 1); box(v, 39, 22, 1, n ? 1 : 3); for (let i = 2; i < 21; i += 5) { box(v + i, 35, 2, 3, sera ? 6 : 1); box(v + i, 41, 3, 4, sera ? 6 : 1); p(v + i + 1, 40, sera ? 6 : 1); } box(v + 10, 28, 2, 3, sera ? 6 : 1); for (const [i, h] of [[-3, 14], [25, 15], [29, 12]]) for (let j = 0; j < h; j++) box(v + i - (j > 1 ? 1 : 0), or - h + j, j > 1 ? 3 : 1, 1, 1);
      box(0, or, L, 1, n ? 2 : 4); // lo specchio del lago: i monti capovolti, più scuri, increspati e tagliati dalle onde
      for (let y = or + 1; y < ALTA; y++) { const q = or - 1 - Math.round((y - or) * .86), s = Math.round(Math.sin(y * 1.2 + tic * .1) * (.4 + (y - or) * .07)), riga = (y * 3 + (tic >> 4)) % 8 === 0; for (let x = 0; x < L; x++) { const X_ = Math.min(L - 1, Math.max(0, x + s)), k = buf[Math.max(19, q) * L + X_], z = caso(Math.floor((x + tic * .04) / 5) + y * 17); p(x, y, z > .93 || (riga && z > .4) ? (n ? 2 : k === 4 ? 3 : k > 4 ? k : 4) : k === 0 && !n ? 1 : k > 3 ? k : y & 1 ? k : Math.max(n ? 0 : 1, k - 1)); } }
      if (al) for (let k = 0; k < 6; k++) box((caso(k + 4) * L + tic * .05 * (k & 1 ? 1 : -1) + 99 * L) % (L + 40) - 40, or - 4 + k * 2, 16 + k * 3, 1, 4);
      // l'idrovolante e il suo riflesso
      const b = Math.round(Math.sin(tic * .06) * .7), px = L - 73, k = 1.24, W = 62, scura = (c_) => (c_ === 4 ? 3 : c_ === 3 ? 2 : c_ === 2 ? 1 : c_); conRiflesso(() => { idro(px, W - 1 + b, k, 'GEGE', { nome: false, ombre: true }); if (n) p(px + 34 * k, W + b - 34, tic & 16 ? 5 : 6); }, W, 12, (c_) => (c_ === 0 ? 1 : scura(c_)), 2.3); for (let i = 0; i < 56; i++) if ((i + (tic >> 2)) % 9 < 5) p(px + 17 + i, W, n ? 3 : 4); linea(D - 2, 58, px + 22, W - 5 + b, 1, n ? 3 : 0);
      // il pontile: assi, pali con i copertoni, il lampione, la bitta, il salvagente
      conRiflesso(() => { box(0, 58, D, 5, 0); box(0, 58, D, 1, n ? 3 : 4); box(0, 59, D, 2, n ? 2 : 6); for (let x = 5; x < D; x += 7) box(x, 59, 1, 2, n ? 0 : 1); box(0, 61, D, 1, n ? 1 : 1); for (const x of [4, 26, 48, D - 5]) { box(x - 1, 61, 5, 8, 0); box(x, 61, 3, 8, n ? 2 : 1); box(x, 61, 1, 8, n ? 3 : 2); } }, 69, 5, (c_) => (c_ === 6 ? 2 : scura(c_))); for (const x of [15, 37]) { conBordo(() => disco(x, 63, 2, 0), n ? 2 : 1); p(x, 63, n ? 1 : 3); } conBordo(() => { box(D - 4, 52, 3, 6, 5); box(D - 5, 51, 5, 2, 5); }, 0);
      const l = 7; conBordo(() => { box(l, 31, 2, 27, n ? 3 : 1); box(l - 2, 24, 6, 7, sera ? 6 : 4); box(l - 3, 23, 8, 1, 5); }, 0); conBordo(() => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j); if (d < 4.6 && d > 1.8) p(l + 1 + i, 44 + j, (Math.atan2(j, i) + 3.5) % 1.57 < .7 ? 5 : 4); } }, 0); if (sera) { for (let a = 0; a < 16; a++) if (a + (tic >> 4) & 1) p(l + 1 + Math.cos(a * Math.PI / 8) * 8, 28 + Math.sin(a * Math.PI / 8) * 8, 6); for (let y = 66; y < ALTA; y++) if ((y + (tic >> 3)) % 3) box(l - 1 + (y & 1), y, 4, 1, 6); }
      // l'uccellino pesca dalla barchetta rossa; di notte ci dorme
      const u = Math.round(L - 30 + Math.sin(tic * .012) * 6), w = 70 + (tic >> 4 & 1), t = tic % 210, tira = !n && t > 170; pettirosso(u + 2, w - 1, { righe: 8, dorme: n, sopra: (x, y) => { box(x + 1, y, 7, 1, 6); box(x + 3, y - 2, 4, 2, 6); } }); conBordo(() => { box(u, w - 2, 18, 3, 5); box(u + 2, w + 1, 14, 1, 5); }, 0); box(u, w - 2, 18, 1, 6); if (n) sonno(u + 12, w - 14, 0); else { linea(u + 4, w - 5, u - 8, w - 13, 1, 0); for (let y = w - 12; y < w + 1 - (tira ? 4 : 0); y++) if (y & 1) p(u - 8, y, 0); if (tira) conBordo(() => figura(['.oo.o', 'ooooo', '.oo.o'], u - 11, w - 4, { o: 6 }), 0); else p(u - 8, w + (tic >> 3 & 1), 5); }
    } },
    { nome: 'Tulipani', vista: 'fuori', fuori: false, aperto: true, laptop: true, banco: () => Math.round(L * .5) - 20, trama: 'prato', cielo: { alba: [4, 6, 3], giorno: [4], tramonto: [2, 5, 6], notte: [0] }, fondo(m) { // i campi di tulipani in Olanda: il mulino gira e si specchia nel canale, l'uccellino passa in bicicletta sull'argine. Lui studia in giardino: tavolo e sedia pieghevoli, il portatile e l'ombrellone che toglie il sole dallo schermo
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', sera = n || tr, or = 43, W = 55, M = L - 21; aria(0, 18, L, or - 18); if (n) { stelle(34, 22); viaLattea(42, 1); } sole(Math.round(L * (al ? .52 : tr ? .5 : .5)), al || tr ? 33 : 25, al || tr ? 6 : 4); if (!n) { nube((L * .2 + tic * .05) % (L + 20) - 20, 20, tr ? 5 : 3); nube((L * .8 + tic * .035) % (L + 20) - 20, 26, tr ? 5 : 3); }
      // i campi a strisce, che si stringono verso l'orizzonte
      const tinte = n ? [1, 2, 1, 3, 1, 2] : [5, 1, 6, 1, 4, 1], fuga = L * .42; box(0, or, L, 1, n ? 1 : 2); for (let y = or + 1; y < W; y++) for (let x = 0; x < L; x++) { const k = Math.floor((x - fuga) / (y - or + 4) + 600), c = tinte[k % 6]; p(x, y, c > 2 && (x + y * 2) % 5 === 0 ? (n ? 1 : 2) : c); } for (let k = 0; k < 9; k++) { const x = k * 15 + 3; chioma(x, or - 1, 4, 3, k * 3, n ? [0, 0, 1] : [1, 2, 2]); }
      const scura = (c) => (c === 4 ? 3 : c === 3 ? 2 : c === 2 ? 1 : c); box(0, W, L, 9, n ? 0 : tr ? 2 : 3); // il canale
      const mulino = () => { const muro = n ? 2 : 4, legno = 1, cx = M, cy = 30; conBordo(() => { for (let j = 0; j < 24; j++) { const w = 6 + (j * .16); box(cx - w, 31 + j, w * 2 + 1, 1, j < 14 ? legno : muro); } [3, 5, 6, 7, 7, 7].forEach((w, j) => box(cx - w, 25 + j, w * 2 + 1, 1, 5)); }, 0); for (let j = 1; j < 14; j += 3) for (let i = -6; i < 7; i++) if ((i + j) & 1) p(cx + i, 31 + j, n ? 0 : 2); box(cx + 5, 46, 3, 9, n ? 1 : 3); conBordo(() => box(cx - 11, 44, 23, 1, n ? 3 : 6), 0); for (let i = -11; i < 12; i += 3) box(cx + i, 42, 1, 2, n ? 3 : 6); box(cx - 2, 49, 4, 6, 5); p(cx + 1, 52, 6); box(cx - 6, 47, 3, 3, sera ? 6 : 1); box(cx - 1, 34, 3, 3, sera ? 6 : 3);
        const giro = tic * .05; conBordo(() => { for (let k = 0; k < 4; k++) { const a = giro + k * Math.PI / 2, c = Math.cos(a), s_ = Math.sin(a); for (let r = 1; r < 18; r += .5) p(cx + c * r, cy + s_ * r, n ? 3 : 1); for (let r = 5; r < 18; r++) for (let w = 1; w < 4; w++) if (r % 3 === 2 || w === 3) p(cx + c * r - s_ * w, cy + s_ * r + c * w, n ? 3 : 4); } disco(cx, cy, 1, 6); }, n ? 1 : 0); };
      conRiflesso(mulino, W, 9, (c) => (c === 0 ? 1 : scura(c)), 1.9); for (let i = 0; i < 16; i++) box((caso(i) * L + tic * .05 * (i & 1 ? 1 : -1) + 99 * L) % L, W + 1 + i % 8, 3 + i % 4, 1, n ? 1 : i % 3 ? 4 : 2); box(0, W, L, 1, n ? 2 : 1);
      // l'argine, con la bicicletta. Di notte è appoggiata e lui dorme
      box(0, 64, L, ALTA, n ? 1 : 2); box(0, 64, L, 1, n ? 2 : 3); box(0, 67, L, 2, n ? 2 : 4); const y = 67, bici = (x, gira) => { conBordo(() => { for (const i of [3, 17]) for (let a = 0; a < 16; a++) p(x + i + Math.cos(a * .3927) * 3.4, y - 3 + Math.sin(a * .3927) * 3.4, n ? 3 : 1); }, 0); for (const i of [3, 17]) p(x + i + Math.round(Math.cos(gira) * 2), y - 3 + Math.round(Math.sin(gira) * 2), 4); linea(x + 3, y - 3, x + 8, y - 7, 1, 5); linea(x + 8, y - 7, x + 14, y - 7, 1, 5); linea(x + 9, y - 3, x + 14, y - 7, 1, 5); linea(x + 14, y - 9, x + 17, y - 3, 1, 5); box(x + 12, y - 10, 3, 1, 0); linea(x + 3, y - 3, x + 9, y - 3, 1, 5); box(x + 6, y - 8, 4, 1, 0); conBordo(() => box(x + 16, y - 9, 5, 3, 6), 0); for (const i of [16, 18, 20]) p(x + i, y - 10, [5, 4, 5][i - 16 >> 1]); };
      if (n) { bici(L - 30, 0); pettirosso(L - 45, y + 2, { dorme: true }); sonno(L - 33, y - 13, 0); } else { const c = (tic * .9) % (L + 70), x = Math.round(c - 30); bici(x, tic * .3); pettirosso(x + 1, y - 7 - (tic >> 2 & 1), { dx: true, righe: 9, sopra: (a, b) => { box(a + 2, b + 6, 4, 2, 6); } }); }
      // i tulipani in primo piano, mossi dal vento
      for (let i = 0; i < L / 5 + 1; i++) { const v = Math.round(Math.sin(tic * .09 - i * .5) * .8), x = i * 5 + 1, c = [5, 6, 4][i % 3], b = ALTA - 1; if (n) { box(x + 1, b - 2, 1, 3, 2); box(x + v, b - 5, 3, 3, c === 4 ? 3 : c === 6 ? 2 : 3); } else { box(x + 1, b - 2, 1, 3, 1); box(x + v, b - 5, 3, 3, c); p(x + 1 + v, b - 5, c === 4 ? 3 : 0); } }
    }, sedia(m, t) { // la sedia pieghevole di legno e l'ombrellone, che la notte regge una lanterna
      const n = scuro, legno = n ? 3 : 4, x = m - 13; conBordo(() => { box(x, t - 42, 2, 42, legno); }, n ? 0 : 1);
      conBordo(() => { [3, 9, 14, 18, 21, 23, 24].forEach((w, j) => { for (let i = -w; i <= w; i++) p(x + i, t - 47 + j, Math.abs(Math.round(i / (w + 1) * 3.4)) % 2 ? (n ? 3 : 4) : 5); }); for (let i = -24; i <= 24; i++) if ((i + 27) % 7 < 5) p(x + i, t - 40, Math.abs(Math.round(i / 25 * 3.4)) % 2 ? (n ? 3 : 4) : 5); box(x, t - 49, 2, 2, 6); }, n ? 1 : 0);
      if (n) { conBordo(() => box(x + 8, t - 37, 3, 4, 6), 0); p(x + 9, t - 38, 3); for (let j = 0; j < 10; j++) for (let i = -2 - j; i <= 2 + j; i++) if ((i + j * 2 + 40) % 5 === 0) p(x + 9 + i, t - 32 + j, 6); }
      conBordo(() => { linea(m - 36, t - 27, m - 33, t - 8, 2, legno); for (const j of [-26, -21, -16]) box(m - 35, t + j, 3, 3, legno); box(m - 34, t - 8, 14, 2, legno); linea(m - 32, t - 6, m - 23, t - 1, 1, legno); linea(m - 23, t - 6, m - 32, t - 1, 1, legno); }, 0);
    }, tavolo(d, t) { // il tavolo da giardino: assi di legno, gambe a X, il vasetto con i tulipani appena colti
      const n = scuro, [piano, ombra] = n ? [3, 2] : [4, 3]; conBordo(() => { for (const x of [d + 2, d + 27]) { linea(x, t + 7, x + 9, 65, 2, ombra); linea(x + 9, t + 7, x, 65, 2, ombra); } }, 0); conBordo(() => { box(d - 2, t, 45, 6, piano); box(d - 2, t + 6, 45, 2, ombra); }, 0); for (const x of [d + 8, d + 19, d + 31]) box(x, t + 6, 1, 2, n ? 1 : 2); box(d - 2, t + 3, 45, 1, ombra);
      conBordo(() => { box(d + 35, t - 3, 5, 6, n ? 1 : 2); for (const [i, h, c] of [[34, 9, 5], [37, 11, 6], [40, 8, n ? 3 : 4]]) { linea(d + i + 1, t - h + 2, d + 37, t - 3, 1, n ? 2 : 1); box(d + i, t - h, 3, 3, c); p(d + i + 1, t - h - 1, c); } }, 0); box(d + 36, t - 2, 1, 4, n ? 2 : 3);
    } },
  );

  const ACCUCCIATO = ['...................hhhh.............', '.................hhhhhhhh...........', '................hhhhhhhhhh..........', '...............hhhhhhhhhhhh.........', '..............hhhhhhhhhhhhhhh.......', '.............hhhhhhhhhhhhhhhhhhh....', '............hhhhhhhhhhhhhhhhhhhhhh..', '..hh.......hhhhhhhhhhhhhhhhhhhhhhhh.', '.hhhhhh...hhhhhhhhhhhhhhhhhhhhhhhhh.', 'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.', 'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhs', 'hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhs', '.hhhhhshhhhhsshhhhhhhhhhhhssshhhhhs.', '......s.sssshhhhhhhhh..shhhhhhhhhhs.', '...........hhhhhhhhhh..hhhhhhhhhhh..'];
  const DROMEDARIO = ['..hhhh..........................', '.hhhhhhh........................', 'hhhhkhhhh.......................', 'hhhhhhhhh.........hhhh..........', 'ohhhhhhhh.......hhhhhhhh........', '.hhh.hhhh......hhhhhhhhhh.......', '.....hhhh.....hhhhhhhhhhhh......', '.....hhhh....hhhhhhhhhhhhhh.....', '.....hhhhh..hhhhhhhhhhhhhhhhh...', '.....hhhhh.hhhhhhhhhhhhhhhhhhh..', '......hhhhhhhhhhhhhhhhhhhhhhhhh.', '......hhhhhhhhhhhhhhhhhhhhhhhhhh', '.......hhhhhhhhhhhhhhhhhhhhhhh.h', '.......shhhhhhhhhhhhhhhhhhhhhh.h', '........sshhhhhhhhhhhhhhhhhhhh.s', '..........sshhhssssssshhhhhhh...', '...........shhh.......shhhhh....'];
  const pigna = (x, y, n = dati.libri) => { for (let k = 0; k < n; k++) { const d = [0, 2, 1, 3, 1][k]; box(x + d - 1, y - 4 - k * 3, 13 - (k % 2), 4, 0); box(x + d, y - 3 - k * 3, 11 - (k % 2), 2, [5, 7, 6, 4, 2][k]); p(x + d + 2, y - 3 - k * 3, k === 3 ? 5 : 4); p(x + d + 2, y - 2 - k * 3, k === 3 ? 5 : 4); } };
  const gabbiano = (x, y, a, c, sx) => conBordo(() => figura((sx ? (r) => r : volta)(a ? ['.......cc...', '......ccc...', '.ccc.cccc...', 'ykcccccccccc', '.cccccccc...', '...cccc.....'] : ['............', '.ccc........', 'ykcccccccccc', '.cccccccc...', '...ccccc....', '.....ccc....', '......cc....']), x, y, { c, k: 0, y: 6 }), 0);
  // ---- ritocchi a tre luoghi che ci sono già
  function sottoFinestra(f, w) { // Baita: sotto il davanzale un'asse intagliata con i cuori, i ganci con la sciarpa, il campanaccio e le muffole
    const [asse, luce, ombra] = scuro ? [2, 3, 1] : [2, 3, 1]; conBordo(() => box(f, 51, w, 6, asse), 0); box(f, 51, w, 1, luce); box(f, 56, w, 1, ombra); for (let x = f + 4; x < f + w - 4; x += 10) { figura(['5.5', '555', '.5.'], x, 52, { 5: 5 }); p(x + 6, 53, 6); p(x + 5, 53, luce); p(x + 7, 53, luce); p(x + 6, 52, luce); p(x + 6, 54, luce); }
    const x = f + 33; for (const i of [3, 11, 16]) box(x + i, 56, 1, 2, 6); conBordo(() => { figura(['..rrr..', '.rrrrr.', 'rrr.rrr', 'www.www', 'rrr.rrr', 'rrr.www', 'www.rrr', 'rrr.r.r', 'r.r....'], x, 57, { r: 5, w: 4 }); box(x + 10, 59, 3, 1, 6); box(x + 9, 60, 5, 3, 6); box(x + 15, 58, 3, 4, 7); box(x + 18, 60, 1, 2, 7); box(x + 15, 62, 3, 1, 4); }, 0); p(x + 11, 63, 4); // la sciarpa a cavallo del gancio, con i due capi e le frange
  }
  function sedile(x, v) { // Treno: poltrona di velluto con lo schienale a coste, l'orecchia, il poggiatesta di pizzo, il fianco di legno
    const B = lato(x, v), f = scuro ? 3 : 1, legno = scuro ? 2 : 1, d = (j) => Math.round((-10 - j) * .09); conBordo(() => {
      B(-12, -3, 2, 3, f); B(6, -3, 2, 3, f); B(-13, -5, 23, 2, legno); for (let j = -33; j < -4; j++) B(-14 - d(j) + (j < -32 ? 2 : j < -31 ? 1 : 0), j, j < -32 ? 5 : j < -31 ? 7 : 8, 1, 5); B(-13, -10, 22, 5, 5); B(9, -9, 2, 4, 5);
    }, 0);
    for (let j = -22; j < -10; j++) for (const i of [-12, -9]) B(i - d(j), j, 1, 1, 1); for (const j of [-20, -15]) for (const i of [-11, -8]) B(i - d(j) + 0, j, 1, 1, 6); for (let i = -4; i < 9; i += 4) B(i, -8, 1, 3, 1); B(-6, -10, 16, 1, 6); B(-13, -4, 23, 1, scuro ? 3 : 2);
    for (let j = -32; j < -24; j++) B(-14 - d(j) + (j < -31 ? 1 : 0), j, j < -31 ? 6 : 8, 1, 4); for (let i = 0; i < 8; i += 2) B(-14 - d(-24) + i, -24, 1, 1, 4); B(-14 - d(-26), -26, 8, 1, 6); conBordo(() => { [2, 3, 4, 4, 4, 3, 2].forEach((w, j) => B(-7 - d(-28), -30 + j, w - 1, 1, 5)); }, 0);
  }
  const posti = (m) => { sedile(m - 55, -1); sedile(m + 55, 1); sedile(m - 26, 1); sedile(m + 26, -1); }; // i loro due e, schiena contro schiena, quelli vuoti degli altri scompartimenti
  function specchioRiva(or, acqua, brilla, onda) { // Riva: il cielo e i colli capovolti, a righe orizzontali nette; la luce fa una striscia lunga
    const n = momento === 'notte', tr = momento === 'tramonto', cielo_ = (k) => (n ? k === 0 : k > 2 || (tr && k === 2 && false)); for (let y = or + 1; y < ALTA; y++) { const e = y - or, q = or - 1 - Math.round(e * 1.05), s = Math.round(Math.sin(y * 1.2 + tic * .1) * (.4 + e * .08)), riga = (y * 3 + (tic >> 4)) % 8 === 0; for (let x = 0; x < L; x++) {
      const k = buf[Math.max(19, q) * L + Math.min(L - 1, Math.max(0, x + s))], z = caso(Math.floor((x + tic * .04 * (y & 1 ? 1 : -1)) / 5) + y * 17); p(x, y, z > .95 || (riga && z > .55) ? (z > .9 ? brilla : onda) : k === 6 || k === 5 || (n && k === 4) ? k : cielo_(k) ? (y & 1 ? k : n ? k : 3) : n ? (y & 1 ? 1 : 0) : y % 3 ? 2 : 1); } }
    const ax = Math.round(L * .84), lume = n ? 4 : 6; for (let y = or + 1; y < ALTA; y++) { const w = 4 + Math.floor(caso(y + (tic >> 3)) * 6) + (y - or >> 2); if ((y + (tic >> 4)) % 3) box(ax - (w >> 1) + (y & 1), y, w, 1, lume); }
  }
  const seggiola = (m) => { const B = lato(m - 26), c = scuro ? 3 : 1; conBordo(() => { B(-11, -29, 3, 26, c); B(-8, -26, 2, 17, 5); B(-10, -9, 16, 3, 5); B(-10, -6, 2, 6, c); B(4, -6, 2, 6, c); }, 0); for (const y of [-23, -18, -13]) B(-8, y, 1, 1, 6); };
  function carteggio(m, giro) { // il tavolo del capitano: la carta con la rotta, la bussola, i libri
    const x = m + 1, [piano, ombra] = scuro ? [3, 2] : [2, 1]; conBordo(() => { box(x - 22, TERRA - 18, 45, 6, piano); box(x - 22, TERRA - 12, 45, 2, ombra); for (const i of [-19, 16]) { box(x + i, TERRA - 10, 4, 10, ombra); box(x + i - 1, TERRA - 7, 6, 2, ombra); } }, 0); box(x + 3, TERRA - 18, 7, 6, 4); for (const [i, j] of [[4, 1], [5, 2], [7, 2], [8, 4]]) p(x + i, TERRA - 18 + j, 5); box(x + 4, TERRA - 14, 3, 1, 7);
    if (!dati.libri) { conBordo(() => disco(x + 15, TERRA - 21, 3, 6), 0); disco(x + 15, TERRA - 21, 2, 4); linea(x + 15, TERRA - 21, x + 15 + Math.round(Math.cos(tic * .03) * 2), TERRA - 21 + Math.round(Math.sin(tic * .03) * 2), 1, 5); } pigna(x + 10, TERRA - 16); libro(x - 9, TERRA - 17, giro);
  }
  const cuscini = (m) => { const x = m - 26; conBordo(() => { box(x - 9, TERRA - 10, 18, 5, 5); box(x - 10, TERRA - 5, 20, 5, 6); }, 0); for (let i = -7; i < 9; i += 4) { p(x + i, TERRA - 8, 6); box(x + i, TERRA - 3, 2, 1, 5); } };
  function intarsiato(m, giro) { // il tavolino intarsiato, con la teiera d'ottone; i libri stanno sul tappeto
    const x = m - 4, [piano, ombra] = scuro ? [3, 2] : [2, 1]; pigna(x + 16, TERRA + 1); conBordo(() => { [13, 16, 17, 17, 16, 13].forEach((w, j) => box(x - w, TERRA - 18 + j, w * 2 + 1, 1, piano)); box(x - 13, TERRA - 12, 27, 2, ombra); for (const i of [-12, -1, 10]) box(x + i, TERRA - 10, 3, 10, ombra); }, 0); for (let i = -11; i < 12; i += 4) p(x + i, TERRA - 11, 6);
    libro(x - 5, TERRA - 17, giro); conBordo(() => { box(x + 8, TERRA - 22, 5, 5, 6); box(x + 9, TERRA - 23, 3, 1, 6); box(x + 13, TERRA - 21, 2, 1, 6); p(x + 10, TERRA - 25, 5); }, 0);
  }
  const TERRE = ['..####...#.......##.#####.####......', '.#######.##.....##.############.....', '...#####.......####.##########.#....', '....###........##...#########.##....', '.....##.......#####...##.###........', '......###.....######..##..##.#......', '......####.....####........#.##.....', '......###.......##............###...', '......##........##.#.........####...', '......#.........#.............##....', '......#.............................'];
  function mappamondo(x, y) { // da biblioteca: la sfera gira piano nel suo arco d'ottone, inclinata, sopra un piede di legno tornito
    const legno = scuro ? 3 : 1, R = 8; conBordo(() => { box(x - 1, y + R + 2, 3, TERRA - y - R - 5, legno); box(x - 2, y + R + 5, 5, 2, legno); box(x - 6, TERRA - 3, 13, 2, legno); box(x - 8, TERRA - 1, 17, 1, legno); }, 0);
    conBordo(() => { for (let a = -26; a <= 104; a += 3) { const u = a * Math.PI / 100 + .1; box(x + Math.round(Math.cos(u) * (R + 2.6)), y + Math.round(Math.sin(u) * (R + 2.6)), 1, 1, 6); } }, 0); conBordo(() => disco(x, y, R, 7), 0);
    for (let j = -R; j <= R; j++) { const w = Math.sqrt(Math.max(0, (R + .4) ** 2 - j * j)); for (let i = -Math.floor(w); i <= w; i++) { const lon = Math.asin(Math.max(-1, Math.min(1, i / w))) / Math.PI * 18 + j * .25 + tic * .05, r = TERRE[Math.round((j + R) / (R * 2) * 10)], ombra = i > w * .5 || j > R * .7; if (r[((Math.floor(lon) % 36) + 36) % 36] === '#') p(x + i, y + j, ombra ? 2 : scuro ? 3 : 6); } } for (const [i, j] of [[-4, -5], [-5, -4], [-3, -6], [-5, -3]]) p(x + i, y + j, 8); p(x + 3, y - R - 2, 6); p(x - 3, y + R + 2, 6);
  }
  const sgabello = () => { const B = lato(20), c = scuro ? 3 : 1; conBordo(() => { B(-7, -10, 13, 3, 5); B(-1, -7, 2, 6, c); B(-5, -2, 10, 2, c); }, 0); };
  function bancone(giro) { // il banco dell'officina: un piano spesso su due cavalletti di ferro, la morsa rossa, nient'altro. In fondo al piano i libri
    const x = 23, w = 42, t = TERRA - 18, [piano, ombra, ferro] = scuro ? [3, 2, 3] : [2, 1, 1]; conBordo(() => { for (const i of [5, w - 8]) { linea(x + i, t + 6, x + i - 4, TERRA - 1, 1, ferro); linea(x + i + 2, t + 6, x + i + 6, TERRA - 1, 1, ferro); box(x + i - 2, TERRA - 6, 7, 1, ferro); } }, 0); conBordo(() => { box(x, t, w, 4, piano); box(x, t + 4, w, 2, ombra); }, 0); for (const i of [6, 20, 33]) box(x + i, t + 2, 7, 1, ombra);
    conBordo(() => { box(x + w - 5, t - 4, 3, 4, 5); box(x + w - 1, t - 4, 3, 5, 5); box(x + w - 6, t - 5, 4, 2, 5); box(x + w + 2, t - 2, 3, 1, 4); }, 0); libro(37, t + 1, giro); pigna(x + w - 18, t + 1);
  }
  LUOGHI.timer.push(
    { nome: 'Hangar', vista: 'fuori', aperto: true, fino: () => L - 40, orologio: () => [11, 27, 8, 'muro'], giro: (m) => [m - 34, m - 6], cielo: { alba: [8, 4, 6], giorno: [8, 8, 4], tramonto: [7, 5, 6], notte: [0, 7] }, fondo(m) { // dentro l'hangar dell'Aero Club Como: pareti ocra, capriate, il portone aperto sul lago
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', sera = n || tr, a = m - 16, b = L - 5, or = 50, parete = n ? 2 : 6, trave = n ? 0 : 1, telo = n ? 1 : 3;
      box(0, 18, L, TERRA - 18, parete); for (let x = 3; x < L; x += 15) box(x, 18, 1, 24, trave); box(0, 36, L, 1, trave); for (let x = 3; x < L; x += 15) { linea(x, 36, x + 15, 41, 1, trave); } box(0, 41, L, TERRA - 41, telo); for (let x = 2; x < L; x += 5) box(x, 42, 1, TERRA - 42, n ? 2 : 2); box(0, 41, L, 1, n ? 3 : 4); // la parete ocra in alto, i teli chiari in basso
      // il portone sul lago: monti, case, il pontile e il Super Cub ormeggiato
      box(a - 2, 25, b - a + 4, TERRA - 25, 0); aria(a, 27, b - a, or - 27); const dentro = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x + i >= a && x + i < b && y + j >= 27 && y + j < TERRA) p(x + i, y + j, c); }, metti = (x, y, c) => dentro(Math.round(x), Math.round(y), 1, 1, c), sx = Math.round(a + (b - a) * (al ? .2 : tr ? .86 : .5));
      if (n) for (let i = 0; i < 24; i++) metti(a + caso(i) * (b - a), 27 + caso(i + 9) * 12, (tic >> 3) + i & 3 ? 4 : 6); sole(sx, al || tr ? 40 : 31, al || tr ? 5 : 3, metti);
      for (let x = a; x < b; x++) { const u = x - a, y1 = Math.round(37 - 3 * Math.sin(u * .06 + 1) - Math.sin(u * .19)), y2 = Math.round(42 - 4 * Math.sin(u * .045 + 3.2) - caso(x) * 1); dentro(x, y1, 1, or - y1, n ? 1 : 7); if (!n) dentro(x, y1, 1, 1, al || tr ? 6 : 8); dentro(x, y2, 1, or - y2, n ? 0 : 2); if (caso(x * 3) > .72) dentro(x, y2 + 2 + x % 4, n ? 1 : 2, 1, n ? 6 : x % 2 ? 4 : 5); }
      lagoCalmo(or, 62, n ? [0, 7] : tr ? [6, 5, 7] : al ? [8, 4, 7] : [8, 7, 7], n ? [7, 7, 3] : tr ? [6, 3, 5] : [4, 8, 4], 26, a, b); dentro(a, or, b - a, 1, n ? 3 : 4); scia(sx, or + 1, 61, n ? 4 : 6, 2); idro(a + 1, 58 + (tic >> 4 & 1), .28, 'GEGE', { nome: false, orlo: 0 }); box(b, 27, 1, 39, 0); dentro(a, 61, b - a, 1, 0); dentro(a, 62, b - a, 4, n ? 1 : 3); for (let x = a; x < b; x += 9) dentro(x, 63, 5, 1, n ? 2 : 4); // il piazzale
      for (const x of [a - 5, b + 2]) { box(x, 25, 4, TERRA - 25, n ? 2 : 3); for (let i = 0; i < 4; i += 2) box(x + i, 25, 1, TERRA - 25, n ? 1 : 2); box(x + 4, 25, 1, TERRA - 25, 0); } // le ante di lamiera
      // le capriate del tetto, con le lampade; la bandierina a scacchi e l'elica appesa
      box(0, 18, L, 1, 0); box(0, 23, L, 2, n ? 1 : 1); box(0, 25, L, 1, 0); for (let x = -4; x < L; x += 12) { linea(x, 19, x + 6, 23, 1, 0); linea(x + 6, 23, x + 12, 19, 1, 0); } for (const x of [m - 2, m + 34]) { box(x, 24, 1, 3, 0); box(x - 3, 27, 7, 2, 5); box(x - 4, 29, 9, 1, 0); box(x - 2, 30, 5, 1, sera ? 6 : 4); if (sera) for (let j = 1; j < 18; j++) for (let i = -2 - (j >> 1); i <= 2 + (j >> 1); i++) if ((i + j * 2) % 6 === 0) p(x + i, 30 + j, 6); }
      // la rastrelliera degli attrezzi sopra il banco
      box(3, 43, 25, 9, n ? 1 : 1); box(3, 43, 25, 1, 0); for (const [x, r] of [[5, ['x.x', 'xxx', '.x.', '.x.', '.x.', '.x.']], [10, ['xxxx', 'xxxx', '.xx.', '.rr.', '.rr.', '.rr.']], [16, ['.x.', '.x.', '.x.', 'rrr', 'rrr', '.r.']], [21, ['.xx.', 'x..x', 'x..x', '.xx.', '.x..', '.x..']]]) figura(r, x, 45, { x: 4, r: 5 });
      // il pavimento di cemento, con la striscia gialla
      box(0, TERRA, L, 1, n ? 3 : 4); box(0, TERRA + 1, L, ALTA, n ? 1 : 3); for (let x = 0; x < L; x += 8) box(x, TERRA + 4, 5, 1, 6); for (let i = 0; i < 16; i++) box(caso(i + 31) * L, TERRA + 1 + i % 3, 3, 1, 2); if (n) for (let i = 0; i < 26; i++) p(m - 14 + caso(i) * 60, TERRA + 1 + i % 5, 6); sfuma(TERRA + 5, n ? 1 : 2);
      idro(m - 6, TERRA - 5, 1.42, 'GNHR', { sx: true, viva: true, nome: true }); // I-GNHR in manutenzione, sul carrello rosso
      conBordo(() => { box(m + 6, TERRA - 5, L, 2, 5); for (let x = m + 12; x < L; x += 18) box(x, TERRA - 7, 3, 2, 5); }, 0); for (const x of [m + 11, L - 6]) { disco(x, TERRA - 2, 2, 0); p(x, TERRA - 2, 4); } for (let x = m + 9; x < L; x += 6) p(x, TERRA - 4, 6);
      // l'uccellino meccanico stringe un bullone dello scarpone con una chiave più lunga di lui; di notte dorme accanto alla cassetta
      const u = L - 17, y = TERRA + 4, cx = L - 48, rx = u - 12, ry = y - 6; conBordo(() => disco(rx, ry, 4, scuro ? 2 : 1), 0); disco(rx, ry, 2, scuro ? 3 : 4); p(rx, ry, 6); conBordo(() => { box(cx, y - 5, 10, 5, 5); box(cx + 3, y - 8, 4, 1, 5); box(cx + 3, y - 7, 1, 2, 5); box(cx + 6, y - 7, 1, 2, 5); }, 0); box(cx, y - 4, 10, 1, 6);
      const berretto = (a, b) => { box(a + 2, b - 1, 6, 2, 6); box(a, b + 1, 3, 1, 6); }; if (n) { pettirosso(u, y, { dorme: true, sopra: berretto }); sonno(u + 6, y - 14, 0); } // la notte dorme accanto alla ruota
      else { const k = tic % 40, g = k < 26 ? Math.sin(k / 26 * Math.PI) : 0, my = Math.round(y - 3 - g * 3); pettirosso(u, y - Math.round(g), { sopra: berretto, mani: () => { conBordo(() => { linea(u + 4, my, rx + 3, ry + Math.round((my - ry) * .3), 2, 4); for (const j of [-2, 2]) box(rx + 1, ry + j, 3, 1, 4); box(rx + 3, ry - 2, 1, 5, 4); }, 0); conBordo(() => box(u + 4, my - 1, 3, 2, scuro ? 2 : 1), 0); } }); if (g > .9) for (const [i, j] of [[-6, -2], [-5, 3], [-1, -7]]) p(rx + i, ry + j, 6); } // stringe la ruota del carrello con la chiave
    },
      studio: { x: () => 20, y: TERRA - 3, modo: 'tavolo', soglia: 14, retro: () => sgabello(), fronte(m, giro, penna) { bancone(giro); leMani(20, 37, TERRA - 17, penna); } },
      pausa: { x: (m) => m + 15, y: TERRA - 7, sx: true, retro() { sgabello(); bancone(-1); } } }, // seduto sullo scarpone dell'idrovolante; il banco resta dov'è
    { nome: 'Veliero', vista: 'fuori', aperto: true, fino: () => L - 28, orologio: (m) => [m + 20, 27, 8, 'muro'], giro: (m) => [28, m + 6], cielo: { alba: [8, 4, 6], giorno: [8, 8, 4], tramonto: [7, 5, 6], notte: [0, 0, 7] }, fondo(m) { // la cabina del capitano, a poppa: la vetrata sul mare, che si inclina con le onde
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', sera = n || tr, ro = Math.sin(tic * .035), legno = n ? 1 : 2, scuro_ = n ? 0 : 1, lume = n ? 2 : 3, y0 = 21, y1 = 50, or = (x) => 38 + Math.round((x - L / 2) * ro * .045 + Math.sin(tic * .05) * 1.2), luna = Math.round(L * (al ? .3 : tr ? .72 : .52));
      box(0, 18, L, TERRA, legno); aria(0, y0, L, 26); if (n) for (let i = 0; i < 46; i++) p(caso(i) * L, y0 + caso(i + 9) * 16, (tic >> 3) + i & 3 ? 4 : 6); sole(luna, or(luna) - (al || tr ? 3 : 10), al || tr ? 6 : 4); if (!n) for (const [a, h] of [[.12, 26], [.8, 29]]) nube((L * a + tic * .06) % (L + 24) - 20, h, tr ? 6 : 4);
      const isola = Math.round(L * .9 - tic * .02 % 30); for (let i = -13; i < 14; i++) { const h = Math.round(6 * Math.exp(-((i / 7) ** 2)) + Math.sin(i) * .6); if (h > 0) box(isola + i, or(isola + i) - h, 1, h, n ? 1 : 7); } box(isola, or(isola) - 11, 2, 5, 4); p(isola, or(isola) - 12, sera && tic % 40 < 8 ? 6 : 5); if (sera && tic % 40 < 8) for (const i of [-3, -2, 3, 4]) p(isola + i, or(isola) - 12, 6); // l'isola con il faro
      for (let x = 0; x < L; x++) { const o_ = or(x); for (let y = o_; y < y1; y++) { const d = y - o_, w = Math.sin(x * (.5 - d * .025) + tic * .1 * (d & 1 ? 1 : -1) + d * 2.1); p(x, y, d === 0 ? (n ? 3 : tr || al ? 6 : 4) : w > .82 ? (n ? 8 : tr ? 6 : 4) : d < 3 && !n ? 8 : (d < 5 && (x + y) & 1 && !n) ? 8 : tr && d > 3 && w < -.75 ? 5 : n && d > 6 && (x + y) & 1 ? 0 : 7); } } for (let j = 1; j < 11; j++) { const w = 3 + Math.floor(caso(j + (tic >> 3)) * 5); if (j % 3) box(luna - (w >> 1), or(luna) + j, w, 1, n ? 4 : 6); }
      // la scia della nave, con le onde larghe
      for (let j = 0; j < 9; j++) for (const s of [-1, 1]) box(L * .5 + s * (3 + j * 3.4) + Math.sin(tic * .2 + j) * 1.2, y1 - 9 + j, 2 + (j >> 1), 1, n ? 3 : 4);
      if (!n) gabbiano(Math.round(L * .68 + Math.sin(tic * .021) * L * .2), Math.round(37 + Math.sin(tic * .06) * 2), tic >> 2 & 1, 4, Math.cos(tic * .021) < 0); // il gabbiano segue la nave
      // la vetrata: montanti, traversi, piombi in diagonale agli angoli
      const passo = Math.round(L / 5); for (let k = 0; k <= 5; k++) { const x = k * passo - (k === 5 ? 1 : 0); conBordo(() => { box(x - 2, y0 - 2, 5, y1 - y0 + 3, scuro_ ? 1 : 2); }, 0); box(x - 1, y0, 1, y1 - y0, lume); p(x, y0 + 4, 6); p(x, y1 - 4, 6); if (k < 5) { const c = x + (passo >> 1); box(c, y0, 1, y1 - y0, n ? 2 : 1); box(x + 3, y0 + 9, passo - 4, 1, n ? 2 : 1); } } box(0, 18, L, 3, scuro_ ? 1 : 1); box(0, 20, L, 1, 6); box(0, y1, L, 1, 0); box(0, y1 + 1, L, 2, lume); box(0, y1 + 3, L, 1, 6); box(0, y1 + 4, L, 1, 0);
      box(0, y1 + 5, L, TERRA - y1 - 5, legno); for (let x = 5; x < L; x += 21) { box(x, y1 + 7, 15, 1, scuro_ || 1); box(x, y1 + 7, 1, 7, n ? 0 : 1); box(x + 14, y1 + 7, 1, 7, lume); box(x, y1 + 13, 15, 1, lume); } // i pannelli intagliati
      box(0, TERRA, L, 1, n ? 3 : 4); for (let y = TERRA + 1; y < ALTA; y++) for (let x = 0; x < L; x++) p(x, y, (y - TERRA) % 3 === 0 ? (n ? 0 : 1) : (x + (y / 3 | 0) * 17) % 34 === 0 ? (n ? 0 : 1) : n ? 1 : 2); sfuma(TERRA + 5, n ? 1 : 2);
      // la lanterna che oscilla, il baule del tesoro, il mappamondo, la bandiera
      const lx = Math.round(m - 6 + ro * 3), ly = 31; linea(m - 6, 20, lx, ly - 2, 1, 0); conBordo(() => { box(lx - 3, ly, 7, 7, 6); box(lx - 4, ly - 1, 9, 1, 5); box(lx - 4, ly + 7, 9, 1, 5); box(lx - 1, ly - 3, 3, 2, 5); }, 0); box(lx, ly + 1, 1, 5, sera ? 4 : 2); if (sera) for (let a = 0; a < 26; a++) if (a + (tic >> 3) & 1) for (const r of [9, 13]) p(lx + Math.cos(a * Math.PI / 13) * r, ly + 3 + Math.sin(a * Math.PI / 13) * r, 6);
      const b = m + 25; conBordo(() => { box(b, TERRA - 9, 20, 9, n ? 2 : 1); box(b, TERRA - 13, 20, 4, n ? 2 : 1); box(b + 1, TERRA - 14, 18, 1, n ? 2 : 1); }, 0); for (const i of [2, 9, 16]) box(b + i, TERRA - 14, 2, 14, 6); box(b, TERRA - 9, 20, 1, 0); box(b + 9, TERRA - 10, 2, 3, 5); conBordo(() => box(b - 1, TERRA - 16, 22, 3, 5), 0); for (let i = 2; i < 20; i += 4) p(b + i, TERRA - 15, 6); mappamondo(L - 13, TERRA - 21); // il mappamondo da terra
      { const cp = Math.round(ro * 2), ferro = n ? 3 : 1; box(11, 20, 1, 3, 0); conBordo(() => { [3, 5, 5, 7, 9].forEach((w, j) => box(11 + cp - (w >> 1), 23 + j, w, 1, 6)); box(11 + cp * 2, 28, 1, 2, 6); }, 0); p(9 + cp, 25, 4); // la campana di bordo, che dondola
        conBordo(() => { for (const [i, y, h] of [[7, 41, 14], [11, 37, 18], [15, 43, 12]]) { box(i, y, 3, h, 4); box(i, y + 4, 3, 1, 5); } }, 0); for (const [i, y] of [[7, 41], [11, 37], [15, 43]]) { p(i + 1, y, n ? 1 : 3); box(i + 2, y + 1, 1, 10, 3); }
        conBordo(() => { [11, 13, 14, 14, 15, 15, 15, 14, 14, 13, 11].forEach((w, j) => box(12 - (w >> 1), 54 + j, w, 1, n ? 2 : 2)); }, 0); for (const j of [56, 62]) box(5, j, 14, 1, ferro); for (const i of [8, 12, 16]) box(i, 55, 1, 9, n ? 1 : 1); // il barile con le carte nautiche arrotolate
        conBordo(() => { for (let k = 0; k < 3; k++) box(20 + (k & 1), 64 - k * 2, 8 - (k & 1) * 2, 2, n ? 3 : 6); }, 0); for (let k = 0; k < 3; k++) for (let i = 1; i < 7; i += 2) p(20 + i + (k & 1), 64 - k * 2, 1); } // la cima arrotolata
      if (n) { conBordo(() => figura(['..www...', '.wwkkw..', 'ggwyywww', 'kggggwww', '..wwwww.', '...y....'], m + 27, y1 - 6, { w: 4, k: 0, g: 3, y: 6 }), 0); sonno(m + 35, y1 - 8, 0); } // di notte il gabbiano dorme sul davanzale
    },
      studio: { x: (m) => m - 26, y: TERRA - 3, modo: 'tavolo', retro: (m) => seggiola(m), fronte(m, giro, penna) { carteggio(m, giro); leMani(m - 26, m - 8, TERRA - 17, penna); } },
      pausa: { x: (m) => m + 35, y: TERRA - 10, sx: true, retro(m) { seggiola(m); carteggio(m, -1); } } }, // seduto sul baule imbottito, sotto la vetrata; il tavolo resta
    { nome: 'Deserto', vista: 'fuori', aperto: true, fino: () => L - 48, orologio: (m) => [m + 6, 30, 8, 'ramo'], giro: (m) => [26, m + 2], trama: 'sabbia', cielo: { alba: [8, 4, 6], giorno: [8, 8, 4], tramonto: [7, 5, 6], notte: [0, 0, 7] }, fondo(m) { // la tenda aperta sulle dune
      const n = momento === 'notte', al = momento === 'alba', tr = momento === 'tramonto', sera = n || tr, sx = Math.round(L * (al ? .3 : tr ? .7 : .37)); aria(0, 18, L, 34); if (n) { stelle(40, 26); viaLattea(50, 1); } sole(sx, al || tr ? 39 : 29, al || tr ? 7 : 5); const om = n ? 1 : 2;
      [[46, 5, .045, .6], [51, 6, .036, 3.2], [57, 5, .05, 1.4]].forEach(([y0, h, f, s], q) => { const cr = (x) => y0 - h * Math.sin(x * f + s) - Math.sin(x * f * 2.7 + s) * 1.2; for (let x = 0; x < L; x++) { const y = Math.round(cr(x)), sale = cr(x + 1) < cr(x), chiaro = al ? !sale : sale; for (let j = y; j < TERRA; j++) p(x, j, j === y ? (n ? 3 : 4) : chiaro ? (q === 1 || (x + j) & 1 ? (n ? 1 : tr ? 2 : q ? 3 : 6) : n ? 2 : tr ? 2 : 3) : j - y < 9 - q * 2 ? om : (x + j) & 1 ? om : n ? 1 : 3); } }); // le dune: un fianco al sole, l'altro in ombra; all'alba si scambiano
      // la carovana in cresta e l'oasi
      const cv = L + 12 - tic * .07 % (L + 60); if (!n) for (let k = 0; k < 4; k++) { const x = Math.round(cv + k * 11), y = Math.round(46 - 5 * Math.sin((x + 3) * .045 + .6) - Math.sin((x + 3) * .12 + .6) * 1.2), g = tic + k * 3 >> 3 & 1; figura(['o...oo..', 'oo.oooo.', '.oooooo.', '..o...o.', g ? '..o..o..' : '.o....o.'], x, y - 4, { o: 0 }); if (k % 2) box(x + 4, y - 6, 2, 2, 5); }
      const oa = Math.round(L * .6); for (const [i, h, v] of [[0, 17, 1], [6, 13, -1], [-6, 11, -1]]) { const w = Math.sin(tic * .05 + i) * .8; for (let j = 0; j < h; j++) p(oa + i + v * Math.round((j / h) ** 2 * 3), 58 - j, n ? 2 : 1); const px = oa + i + v * 3, py = 58 - h; for (const [a, b_] of [[-6, 2], [-5, -1], [-2, -3], [3, -3], [6, -1], [6, 3]]) for (let q = 0; q <= 5; q++) { const u = q / 5; p(px + a * u + w * u, py + b_ * u + u * u * 2, n ? 3 : 1); p(px + a * u + w * u, py + b_ * u + u * u * 2 + 1, n ? 1 : 2); } } for (let y = 58; y < 61; y++) box(oa - 10 + (y - 58), y, 23 - (y - 58) * 2, 1, n ? 7 : 8); for (let i = 0; i < 4; i++) p(oa - 7 + (i * 6 + (tic >> 3)) % 18, 59, 4); // le palme e la pozza
      // il tappeto di sabbia, poi i tappeti annodati
      box(0, TERRA - 1, L, 1, n ? 3 : 4); box(0, TERRA, L, ALTA, n ? 1 : 3); for (let i = 0; i < 26; i++) box(caso(i + 3) * L, TERRA + i % 5, 3, 1, 2); sfuma(TERRA + 5, n ? 1 : 2);
      for (const [x, w, a, b_] of [[4, 52, 5, 6], [m + 2, 46, 7, 4]]) { box(x, TERRA, w, 5, 0); box(x + 1, TERRA, w - 2, 4, a); for (let i = 3; i < w - 4; i += 6) { p(x + i + 1, TERRA, b_); box(x + i, TERRA + 1, 3, 1, b_); p(x + i + 1, TERRA + 2, b_); p(x + i + 4, TERRA + 1, 4); } for (const s of [x - 1, x + w]) for (let j = 0; j < 4; j += 2) p(s, TERRA + j, n ? 3 : 1); }
      // la tenda: teli ai lati raccolti con il cordone, frangia in alto, lanterne traforate
      for (const s of [0, 1]) for (let y = 18; y < TERRA + 2; y++) { const w = y < 47 ? 17 - Math.sin((y - 18) / 29 * Math.PI / 2) * 11 : y < 49 ? 6 : 6 + (y - 49) * .32, k = Math.round(w); for (let i = 0; i < k; i++) { const x = s ? L - 1 - i : i; p(x, y, y === 47 || y === 48 ? 6 : i === k - 1 ? 0 : Math.floor(i / k * 5) & 1 ? (n ? 3 : 4) : 5); } }
      for (let x = 0; x < L; x++) { const o_ = Math.abs(Math.sin(x * Math.PI / 16)), y = Math.round(20 + o_ * 3); box(x, 18, 1, y - 17, (x >> 3) & 1 ? 5 : n ? 3 : 4); p(x, y + 1, 6); if (x % 2) p(x, y + 2, 6); }
      conBordo(() => { for (const [i, y, k] of [[7, 41, 5], [12, 37, 7], [17, 43, 6]]) { box(i, y, 5, TERRA - y, k); box(i + 1, y - 1, 3, 1, k); } }, 0); for (const [i, y, d] of [[7, 41, 6], [12, 37, 4], [17, 43, 5]]) { p(i + 2, y, d); p(i + 1, y + 1, d); p(i + 3, y + 1, d); p(i + 2, y + 2, d); for (let j = y + 6; j < TERRA - 2; j += 5) { box(i, j, 5, 1, d); p(i + 2, j + 2, d); } box(i + 4, y + 3, 1, TERRA - y - 3, 1); } conBordo(() => box(6, 53, 17, 2, n ? 3 : 2), 0); // tre tappeti arrotolati, legati insieme
      { const x = 25, y = TERRA; conBordo(() => { figura(['..6..', '.666.', '66666', '6ooo6', '6ooo6', '6ooo6', '66666', '.666.'], x - 2, y - 9, { 6: 6, o: sera ? 4 : 5 }); }, 0); if (sera) for (let a = 0; a < 14; a++) if (a + (tic >> 4) & 1) p(x + Math.cos(a * Math.PI / 7) * 7, y - 5 + Math.sin(a * Math.PI / 7) * 6, 6); } // la lanterna posata per terra
      const v = tic * .05; for (const [x, l] of [[m - 14, 9], [m + 21, 6]]) { const w = Math.round(Math.sin(v + x) * .7), y = 21 + l; box(x, 21, 1, l, 0); conBordo(() => { figura(['...6...', '..666..', '.66666.', '.6o6o6.', '.o6o6o.', '.6o6o6.', '..666..', '...6...'], x + w - 3, y, { 6: 6, o: sera ? 4 : 5 }); }, 0); if (sera) for (let a = 0; a < 14; a++) if (a + (tic >> 4) & 1) p(x + w + Math.cos(a * Math.PI / 7) * 7, y + 4 + Math.sin(a * Math.PI / 7) * 7, 6); }
      // il cammello accovacciato, con l'uccellino sulla gobba
      // il dromedario in piedi: una gobba sola, il collo a S, la sella con le nappe. Rumina; l'uccellino gli sta in groppa, di notte dormono
      const incima = STANZE.timer.stato() === 'pausa', turbante = (x, y) => { box(x + 1, y - 1, 7, 3, 4); box(x + 3, y - 3, 4, 2, 4); box(x + 3, y - 1, 2, 1, 5); box(x + 8, y + 1, 2, 3, 4); };
      if (n) { // la notte dorme accucciato, con il collo steso sulla sabbia; l'uccellino gli dorme addosso
        const c = L - 42, y = TERRA - 14, r = Math.round(Math.sin(tic * .05) * .6); conBordo(() => figura(ACCUCCIATO, c, y, { h: 2, s: 1 }), 0); box(c + 2, y + 9, 3, 1, 0); box(c, y + 11, 3, 1, 1); for (let i = 0; i < 15; i++) { const u = Math.abs(i - 7), a = y + r + Math.round(u * u * .08); box(c + 14 + i, a, 1, 8 - Math.round(u * .3), 5); p(c + 14 + i, a, 6); if (i % 3 === 1) { p(c + 14 + i, a + 4, 6); box(c + 14 + i, y + 9, 1, 2, 6); } } linea(c + 5, y + 8, c + 14, y + 6, 1, 5); pettirosso(incima ? c + 27 : c + 15, incima ? y + 7 : y + r, { dorme: true, sopra: turbante }); sonno(c - 3, y - 3, 14); if (!incima) sonno(c + 29, y - 12, 0);
      } else {
      const c = L - 45, cy = TERRA - 28, pel = n ? 2 : 2, om_ = n ? 1 : 1, rum = !n && tic % 24 < 12 ? 1 : 0; conBordo(() => {
        for (const [i, l] of [[14, 0], [25, 0]]) { box(c + i, cy + 16, 2, 12, om_); box(c + i - 1, cy + 26, 4, 2, om_); } figura(DROMEDARIO, c, cy, { h: pel, s: om_, k: 0, o: om_ }); for (const i of [12, 23]) { box(c + i, cy + 16, 3, 5, pel); box(c + i, cy + 21, 2, 5, pel); box(c + i - 1, cy + 20, 4, 2, pel); box(c + i - 1, cy + 26, 4, 2, pel); } box(c + 6, cy - 1, 2, 2, pel); linea(c + 31, cy + 12, c + 32, cy + 18, 1, pel); box(c + 31, cy + 18, 3, 3, om_); }, 0);
      if (n || tic % 70 < 3) { p(c + 4, cy + 2, pel); box(c + 3, cy + 3, 2, 1, 0); } box(c, cy + 5 + 0, 3 + rum, 1, 0); for (let i = 0; i < 14; i++) { const u = Math.abs(i - 7), a = cy + 4 + Math.round(u * u * .07); box(c + 13 + i, a, 1, 9 - Math.round(u * .3), 5); p(c + 13 + i, a, 6); if (i % 3 === 1) { p(c + 13 + i, a + 4, 6); box(c + 13 + i, cy + 13, 1, 2, 6); } p(c + 13 + i, a + 7 - Math.round(u * .3), 6); } linea(c + 5, cy + 4, c + 16, cy + 7, 1, 5); box(c + 3, cy, 1, 5, 5); // le redini
      if (incima) pettirosso(c - 2, cy, { sopra: turbante }); else pettirosso(c + 14, cy + 4, { sopra: turbante }); } // in pausa l'uccellino gli lascia la groppa e si sposta sulla testa
    },
      studio: { x: (m) => m - 26, y: TERRA - 3, modo: 'tavolo', retro: (m) => cuscini(m), fronte(m, giro, penna) { intarsiato(m, giro); leMani(m - 26, m - 9, TERRA - 17, penna); } },
      pausa: { x: () => (momento === 'notte' ? L - 20 : L - 24), get y() { return momento === 'notte' ? TERRA - 8 : TERRA - 18; }, sx: true, retro(m) { cuscini(m); intarsiato(m, -1); } } }, // beve il tè in groppa al dromedario
  );

  // un Cessna sugli scarponi visto di fronte: `s` è la grandezza, `r` quanto è inclinato. A destra di chi guarda c'è la luce rossa dell'ala sinistra
  function idroFronte(cx, cy, s, marca, r) {
    if (s < .2) { box(cx - 1, cy, 3, 1, 4); p(cx, cy, 6); if (tic & 8) { p(cx, cy - 1, 6); p(cx, cy + 1, 6); } return; }
    const tinta = marca === 'GNHR' ? 1 : 5, seg = (i, j, x0, y0, x1, y1, w) => { const q = Math.max(0, Math.min(1, (j - y0) / (y1 - y0))); return j >= y0 && j <= y1 && Math.abs(i - x0 - (x1 - x0) * q) <= w; };
    const punto = (i, j) => { const a = Math.abs(i); // un punto della figura a grandezza piena, larga 47 e alta 23
      if (j >= -8 && j < -6 && a <= 23.4) return a > 18.5 ? tinta : j < -7 ? 4 : 3; if (j >= -6 && j < -2) { const w = 4.4 + (j + 6) * .5; if (a <= w) return a > w - 1 ? 4 : i < -1 && i + j < -6 && i + j > -8 ? 4 : 1; }
      if (j >= -2 && j < 5.4) { const w = 7.2 * Math.sqrt(Math.max(0, 1 - ((j - 1.2) / 5) ** 2)); if (a <= w) return Math.hypot(i, j - 1.4) < 1.7 ? 6 : j > .6 && j < 3 && a > 2.6 && a < 5 ? 0 : j < .4 ? tinta : j > 4 ? 3 : 4; }
      if (a > 6.6 && a < 12.2 && j >= 9 && j < 13.6 - Math.max(0, Math.abs(a - 9.4) - 1.4) * 1.1) return j < 10 ? 4 : j > 12 ? 2 : 3; if (seg(a, j, 15, -6, 6.5, 2.5, .6) || seg(a, j, 4.5, 4, 8.6, 9, .8) || (j >= 7 && j < 8 && a < 6.6)) return 3; };
    const X = Math.ceil(24 * s), Y0 = Math.floor(-13 * s), Y1 = Math.ceil(18 * s); conBordo(() => { for (let y = Y0; y <= Y1; y++) for (let x = -X; x <= X; x++) { const k = punto(x / s, (y - x * r) / s); if (k !== undefined) p(cx + x, cy + y, k); } }, 0);
    const g = tic * 1.7; for (let q = 2; q < 9; q += .8 / s) for (const a of [g, g + Math.PI]) p(cx + Math.cos(a) * q * s, cy + (Math.sin(a) * q + 1.4) * s, 4); if (s > .5) for (let a = 0; a < 26; a++) if ((a + tic) % 3 === 0) p(cx + Math.cos(a * .242) * 9 * s, cy + (Math.sin(a * .242) * 9 + 1.4) * s, 3); // il disco dell'elica
    p(cx + 23 * s, cy + (-7.4 + 23 * r) * s, tic & 16 ? 5 : 6); const fx = Math.round(cx - 12 * s), fy = Math.round(cy + (-7 - 12 * r) * s); box(fx, fy, s > .6 ? 2 : 1, 1, 6); if (tic & 8) for (const [i, j] of [[-2, 0], [3, 0], [0, -2], [0, 2]]) p(fx + i, fy + j, 6); // luce di via e faro d'atterraggio
  }
  // il cannocchiale d'ottone a tre tubi, tenuto con due mani; ogni tanto lo abbassa e guarda a occhio nudo
  function cannocchiale() {
    const g = tic % 260, giu = g > 200 && g < 250, su = Math.round(Math.sin(tic * .02) * 1); if (giu) return { guarda: [2, -1], mani: [[6, -9, 1], null], davanti: ({ B, dita }) => { B(7, -13, 2, 3, 6); B(7, -10, 3, 4, 5); B(6, -6, 4, 1, 6); B(6, -5, 4, 4, 5); B(6, -1, 5, 2, 6); dita(6, -9); } };
    return { guarda: [2, 0], mani: [[8, -13, 1], [15, -17]], davanti: ({ B, linea, dita }) => { const y = -18; B(6, y, 2, 3, 6); linea(8, y, 13, y - 1 - su, 1, 3, 5); linea(13, y - 1 - su, 14, y - 1 - su, 1, 4, 6); linea(15, y - 1 - su, 20, y - 3 - su, 1, 4, 5); linea(21, y - 4 - su, 22, y - 4 - su, 1, 6, 6); B(23, y - 3 - su, 1, 4, 4); dita(9, y + 3); dita(16, y + 2 - su); } };
  }
  let foto_; // lo sfondo del Salar prima che ci sia lui, per sapere che cosa specchiare
  LUOGHI.grafici.push(
    { nome: 'Sopra le nuvole', fuori: true, trama: 'stelle', cima: () => 51, bordo: () => Math.round(L * .2) + 46, fino: () => Math.round(L * .2) + 24, evita: ['occhio', 'papere', 'astronauta', 'ufo'], posa: () => cannocchiale(), fondo() { // in piedi sull'ala del Super Cub I-GEGE, sopra un mare di nuvole
      viaLattea(ALTA, 1); cadente(); const P = 51, fine = Math.round(L * .2) + 46, c = 8; // c: il centro della fusoliera, che si vede di fronte
      const banco_ = (y0, v, seme, tinte, alto) => { for (let x = 0; x < L; x++) { const u = x + tic * v + seme * 40, h = Math.abs(Math.sin(u * .061)) * alto + Math.abs(Math.sin(u * .143 + seme)) * alto * .55 + Math.abs(Math.sin(u * .37)) * 1.2, y = Math.round(y0 - h); for (let j = y; j < ALTA; j++) { const d = j - y; p(x, j, d < 1 ? tinte[0] : d < 3 || (d < 6 && (x + j) & 1) ? tinte[1] : tinte[2]); } } };
      banco_(56, .05, 1, [3, 2, 1], 4); for (const [q, s] of [[.62, 1], [.9, .7]]) { const x = Math.round(L * q - tic * .02 % 8); for (let j = 0; j < 9 * s; j++) box(x - j * 1.4, 52 - 9 * s + j + 4, j * 2.6 + 1, 1, j < 3 ? 4 : 1); }
      banco_(62, .12, 2, [4, 3, 2], 5);
      // un altro idrovolante del club ci raggiunge, visto di fronte: un puntino con il faro acceso, poi sempre più grande; vola accanto a noi, saluta con le ali e passa oltre a destra. A turno I-PVLC e I-GNHR
      { const g = tic % 640, via = Math.max(0, g - 450) / 90, u = Math.min(1, g / 220), e = u * u * (3 - 2 * u); if (via < 1.4) { const s = .1 + e * .9 + via ** 2 * .5, saluto = g > 290 && g < 370 ? Math.sin((g - 290) * .16) * .16 : 0; idroFronte(L * (.6 + e * .19) + via ** 2 * L * .4, 57 - e * 2 + Math.sin(tic * .05) * e - via ** 2 * 10, s, Math.floor(tic / 640) % 2 ? 'GNHR' : 'PVLC', Math.sin(tic * .03) * .03 + saluto - via * .22); } }
      { const g = tic % 210, lx = Math.round(L * [.62, .88, .74][Math.floor(tic / 210) % 3]); if (g < 5 || (g > 9 && g < 13)) for (let j = -7; j <= 7; j++) for (let i = -15; i <= 15; i++) if (Math.hypot(i / 15, j / 7) < 1 && (i + j) & 1) { const x = lx + i, y = 64 + j; if (x >= 0 && x < L && buf[y * L + x] > 1 && buf[y * L + x] < 4) p(x, y, Math.hypot(i / 15, j / 7) < .5 ? 6 : 4); } }
      // l'aereo, di fronte: scarponi, cofano, parabrezza, elica che gira, montanti
      conBordo(() => { linea(c + 8, 60, fine - 26, P + 3, 2, 6); linea(c + 7, 62, fine - 36, P + 3, 1, 6); }, 0);
      const z = P + 17; conBordo(() => { box(c - 7, P + 4, 15, 8, 6); disco(c, z, 8, 6); for (const s of [-11, 9]) box(c + s, z - 2, 3, 5, 2); }, 0); box(c - 6, P + 4, 13, 5, 1); for (let i = 0; i < 4; i++) { p(c - 5 + i, P + 8 - i, 4); p(c + 2 + i, P + 8 - i, 3); } box(c, P + 4, 1, 5, 0); for (const s of [-5, 3]) box(c + s, z - 3, 3, 3, 0); box(c - 4, z + 5, 9, 1, 0); disco(c, z, 2, 0); disco(c, z, 1, 5); p(c, z, 4); // il muso di fronte, con le prese d'aria e i cilindri
      const g = tic * 1.9; for (let r = 3; r < 14; r++) for (const a of [g, g + Math.PI]) p(c + Math.cos(a) * r, z + Math.sin(a) * r, 4); for (let a = 0; a < 24; a++) if ((a + tic) % 3 === 0) p(c + Math.cos(a * .262) * 14, z + Math.sin(a * .262) * 14, 3); // l'elica
      conBordo(() => { box(0, P, fine - 2, 4, 6); box(fine - 2, P + 1, 2, 2, 6); }, 0); box(0, P, fine - 2, 1, 4); for (let x = 5; x < fine; x += 8) box(x, P + 2, 1, 2, 0); const lampo = tic % 24 < 3; disco(fine + 1, P + 1, 1, 5); if (lampo) for (const [i, j] of [[4, 0], [3, -3], [3, 3], [0, -4]]) p(fine + 1 + i, P + 1 + j, 5); // l'ala, con la luce rossa di sinistra
      banco_(76, .3, 3, [4, 4, 3], 3); sfuma(TERRA + 5, 3);
      // l'uccellino vola in formazione, con gli occhialoni e la sciarpa; dietro, due oche
      // l'uccellino aviatore sta sulla punta dell'ala: casco di cuoio, occhialoni, la sciarpa rossa tirata dal vento
      const ux = fine - 15, uy = P; for (let i = 0; i < 9; i++) { const y = uy - 6 + Math.round(Math.sin(tic * .55 - i * .8) * Math.min(1.4, i * .25)) - (i >> 2); box(ux + 7 + i, y, 1, 2, i % 4 === 3 ? 4 : 5); } pettirosso(ux, uy, { sopra: (x, y) => { box(x + 3, y - 1, 4, 1, 2); box(x + 2, y, 6, 1, 2); box(x + 6, y + 1, 2, 3, 2); box(x + 1, y + 1, 4, 3, 6); box(x + 2, y + 2, 2, 1, 4); p(x + 2, y + 2, 0); box(x + 5, y + 2, 3, 1, 6); } });
    } },
    { nome: 'Salar', fuori: true, trama: 'stelle', cima: () => 60, acqua: 62, bordo: () => Math.round(L * .56), fondo(cima) { // il deserto di sale dopo la pioggia: due dita d'acqua ferma che specchiano il cielo, il pianeta e lui
      viaLattea(52, 1); cadente(); const W = 52; for (let x = 0; x < L; x++) { const v = Math.abs(x - L * .42), y = Math.round(Math.min(49 - 1.5 * Math.sin(x * .06) - 1.5 * Math.abs(Math.sin(x * .15)), 38 + v * .62)); box(x, y, 1, W - y, 1); p(x, y, 2); if (v < 7) box(x, y, 1, 3 - Math.floor(v / 3) + (x & 1), 3); } // i monti bassi e il vulcano spento con la neve
      const isola_ = Math.round(L * .9); for (let i = -13; i < 14; i++) { const h = Math.round(4 * Math.sqrt(Math.max(0, 1 - (i / 13.5) ** 2))); box(isola_ + i, W - h, 1, h, 1); } for (const [i, h] of [[-7, 7], [-1, 10], [5, 6], [9, 8]]) { box(isola_ + i, W - 3 - h, 2, h, 2); p(isola_ + i, W - 3 - h, 3); if (h > 7) { box(isola_ + i - 2, W - h + 1, 2, 1, 2); box(isola_ + i - 2, W - h - 1, 1, 2, 2); } } // l'isoletta con i cactus
      for (let y = W; y < ALTA; y++) { const q = W - 1 - Math.round((y - W) * 1.5), s = Math.round(Math.sin(y * 1.3 + tic * .07) * (y - W) * .035); for (let x = 0; x < L; x++) { const k = buf[Math.max(18, q) * L + Math.min(L - 1, Math.max(0, x + s))]; p(x, y, k === 0 ? 0 : (y - W) % 7 === 6 && k > 1 && k < 5 ? k - 1 : k); } } box(0, W, L, 1, 2); // lo specchio
      for (let k = 0; k < 9; k++) { const y = [55, 59, 64, 70][k % 4], x = caso(k + 3) * L, w = 6 + (y - 50); for (let i = 0; i < w; i++) if (buf[y * L + Math.min(L - 1, Math.floor(x + i))] === 0) p(x + i, y, 1); } // le croste di sale
      const mucchio = (x, y, h) => conRiflesso(() => { for (let j = 0; j < h; j++) { const w = Math.round(j * .95); box(x - w, y - h + j, w * 2 + 1, 1, 4); box(x + Math.round(w * .2), y - h + j, Math.round(w * .8) + 1, 1, 3); } }, y, h, (c_) => (c_ === 4 ? 3 : 2)); mucchio(Math.round(L * .555), 58, 7); mucchio(Math.round(L * .49), 55, 4); // i mucchi di sale
      // i fenicotteri: uno cerca nell'acqua, uno dorme su una zampa
      const FEN = { su: ['.ppp.........', 'ppkp.........', 'bb.pp........', '...pp........', '..pp..pppp...', '..pppppppppp.', '...pppppprrpp', '....ppppprrr.', '......pppp...'], giu: ['......pppp...', '....pppppppp.', '..ppppppprrpp', '.pp.pppprrrr.', '.p....pppp...', '.p...........', '.p...........', '.p...........', 'ppp..........', 'pkp..........', 'bb...........'] }, col = { p: 3, r: 5, b: 0, k: 0 };
      const fenicottero = (x, y, giu, passo, dx) => { const r = giu ? FEN.giu : FEN.su, h = giu ? 11 : 14; figura(dx ? volta(r) : r, x, y - h, col); const g1 = dx ? 3 : 7, g2 = dx ? 5 : 9, y0 = y - h + (giu ? 5 : 9); for (let j = y0; j < y; j++) { p(x + g1 + (passo && j > y0 + 2 ? 1 : 0), j, 5); p(x + g2 - (passo && j > y0 + 2 ? 1 : 0), j, 5); } }; // uno cammina avanti e indietro, uno cerca nell'acqua e alza la testa
      conRiflesso(() => { const g = tic % 400, va_ = g < 200, x = Math.round(L * .63 + (va_ ? g : 400 - g) * .1), fermo_ = g % 100 > 70; conBordo(() => fenicottero(x, 62, fermo_ && !va_, !fermo_ && tic >> 2 & 1, va_), 0); conBordo(() => fenicottero(L - 16, 65, tic % 150 < 95, 0, false), 0); }, 64, 10, (c_) => (c_ === 0 ? undefined : c_ === 4 ? 3 : c_ === 3 ? 2 : c_), 1.3); if (tic % 150 < 95) for (let i = 0; i < 2; i++) box(L - 17 - i, 66 + i * 2, 6 + i * 2, 1, 2);
      conRiflesso(() => telescopio(cima), 60, 13, (c_) => (c_ === 0 ? undefined : c_ === 4 ? 3 : c_ === 3 ? 2 : c_ === 2 ? 1 : c_), 1.6); foto_ = buf.slice();
    }, dopo() { // anche lui si specchia: quello che è comparso dopo lo sfondo, capovolto sotto i piedi
      const adesso = buf.slice(), P = 60; for (let y = 0; y < ALTA - P; y++) { const q = P - 1 - Math.round(y * 1.9), s = Math.round(Math.sin(y * 1.2 + tic * .09) * y * .06); if (q < 0 || (y + (tic >> 4)) % 6 === 5) continue; for (let x = 0; x < L; x++) { const k = adesso[q * L + Math.min(L - 1, Math.max(0, x + s))]; if (k !== foto_[q * L + Math.min(L - 1, Math.max(0, x + s))] && k) p(x, P + y, k === 4 ? 3 : k === 3 ? 2 : k === 2 ? 1 : k); } } sfuma(TERRA + 7, 0);
    } },
    { nome: 'Arenal', fuori: true, trama: 'prato', fino: () => L - 44, fondo(cima) { // il vulcano della Costa Rica, di notte: la colata, la giungla, la pozza calda
      viaLattea(50); const vx = Math.round(L * .5), vy = 33, fianco = (x) => { const d = Math.abs(x - vx); return d < 5 ? vy + (d < 3 ? 1.5 : 0) : vy + (d - 5) * .74 - Math.max(0, d - 26) * .22 + Math.sin(x * .7) * .7; }, k = tic % 170, forte = k < 60 ? 1 : 0;
      // il pennacchio di cenere, l'alone, gli zampilli
      for (let i = 0; i < 15; i++) { const u = (tic * .16 + i * 2.1) % 30, x = vx - u * .75 + Math.sin(i * 2 + u * .2) * 2, y = vy - 1 - u * .42, r = 1 + u * .1; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.hypot(a, b) < r + .3) { const X = Math.round(x + a), Y = Math.round(y + b); if (Y > 18 && X >= 0 && X < L && buf[Y * L + X] < 3) p(X, Y, u < 6 ? (a + b & 1 ? 5 : 2) : a + b < 0 ? 2 : 1); } }
      for (let i = 0; i < (forte ? 26 : 7); i++) { const u = (tic * .9 + i * 3.1) % 22, a = (caso(i) - .5) * 1.7; p(vx + a * u * .8, vy - (forte ? 1.35 : .7) * u + u * u * .062, u < 7 ? 4 : i % 3 ? 6 : 5); }
      for (let x = 0; x < L; x++) { const y = Math.round(fianco(x)); if (y < 60) for (let j = y; j < 62; j++) p(x, j, j === y ? (Math.abs(x - vx) < 9 ? 5 : 2) : (x < vx ? caso((x >> 1) * 5 + (j >> 1) * 3) > .8 : false) ? 2 : (x * 2 + j) % 9 === 0 ? 0 : 1); } box(vx - 3, vy + 1, 7, 2, 6); box(vx - 2, vy + 1, 5, 1, 4);
      const colata = (s, passo, l, sp) => { let x = vx + s * 2; for (let j = 0; j < l; j++) { const y = vy + 2 + j; x += s * passo + Math.sin(j * .8 + s) * .5; const w = sp + (j > l - 5 ? -1 : 0), caldo = (j * 3 - Math.floor(tic * .5) + 900) % 11; box(x - (w >> 1) - 1, y, w + 2, 1, 5); box(x - (w >> 1), y, Math.max(1, w), 1, caldo < 3 ? 4 : 6); if (j % 6 === 2) p(x + s * 3, y, 5); } return x; }; colata(1, .55, 27, 2); colata(-1, .8, 19, 1); colata(.2, .9, 13, 1); for (let i = 0; i < 6; i++) { const u = (tic * .5 + i * 9) % 34; box(vx + 3 + u * .75, vy + 2 + u * .8 - Math.abs(Math.sin(u * .5)) * 2, 1, 1, u < 20 ? 6 : 5); } // le colate e i lapilli che rotolano
      // la nebbia, la giungla in due file, le palme
      for (let q = 0; q < 6; q++) for (let i = 0; i < 26; i++) { const x = (caso(q) * L + tic * .04 * (q & 1 ? 1 : -1) + i + 99 * L) % (L + 26) - 26; if ((i + q) & 1) p(x, 53 + q % 3 * 2, 2); } for (let q = 0; q < L / 7; q++) chioma(q * 7 + 2, 60 - q % 3, 6, 4, q * 5, [0, 1, 2]);
      for (const [x, h, s] of [[L * .04, 33, 1], [L * .97, 38, -1], [L * .88, 25, -1]]) { const w = Math.sin(tic * .04 + x) * .8; for (let j = 0; j < h; j++) box(x + s * (j / h) ** 2 * 5, TERRA - j, 2, 1, j % 4 ? 1 : 2); const a = x + s * 5, b = TERRA - h; for (const [i, j] of [[-10, 4], [-9, -1], [-5, -4], [1, -5], [7, -3], [10, 1], [9, 6], [-6, 8]]) for (let q = 0; q <= 10; q++) { const u = q / 10, X = a + i * u + w * u, Y = b + j * u + Math.sin(u * Math.PI) * -1.5 + u * u * 2; if (Y > 18) { p(X, Y, 3); p(X, Y + 1, q % 2 ? 2 : 0); if (q > 2) p(X, Y + 2, q % 2 ? 1 : 2); } } box(a - 1, b + 1, 2, 2, 5); }
      box(0, TERRA, L, ALTA, 1); for (let x = 0; x < L; x++) { p(x, TERRA, x % 7 < 4 ? 3 : 2); if (caso(x + 5) > .6) box(x, TERRA - 1 - (x & 1), 1, 1 + (x & 1), 2); if (caso(x + 50) > .8) p(x, TERRA + 2 + x % 3, 2); } sfuma(TERRA + 4, 1);
      for (let i = 0; i < 9; i++) { const u = (tic * .3 + i * 6) % 40; p(vx + 8 + caso(i) * 40 - u * .3 + Math.sin(u * .3) * 2, 62 - u, u < 25 ? 6 : 5); } // le scintille
      // l'uccellino arrostisce un marshmallow sul fuocherello: diventa dorato, se lo mangia e ricomincia
      const f = L - 32, u = L - 17, giro_ = tic % 220, mangia = giro_ > 170, cotto = giro_ > 110; conBordo(() => { box(f - 5, TERRA + 1, 11, 2, 2); box(f - 3, TERRA - 1, 7, 2, 2); }, 0); for (let i = -3; i <= 3; i++) { const h = 2 + Math.floor(caso(i + 20 + (tic >> 1) * 3) * 4) + Math.round(4 - Math.abs(i) * 1.1); box(f + i, TERRA - 1 - h, 1, h, 5); if (Math.abs(i) < 3) box(f + i, TERRA - 1 - h * .6, 1, h * .6, 6); if (!i) box(f, TERRA - 3, 1, 2, 4); } for (let i = -11; i < 12; i++) if ((i + (tic >> 2) + 60) % 3 === 0) p(f + i, TERRA + 3 + Math.abs(i) % 2, 6);
      pettirosso(u, TERRA + 3, { mani: (x, y) => { const [a, b] = mangia ? [x - 3, y + 1] : [f, TERRA - 13 + (tic >> 4 & 1)]; conBordo(() => linea(x + 4, y + 7, a + 2, b + 2, 1, 6), 0); if (giro_ < 196) conBordo(() => box(a - 1, b, 3, mangia && giro_ > 184 ? 2 : 3, cotto ? 6 : 4), 0); if (cotto && giro_ < 196) box(a - 1, b + 1, 3, 1, 5); conBordo(() => box(x + 4, y + 6, 3, 2, 2), 0); } });
      telescopio(cima);
    } },
  );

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
  const sottoBraccio = { dietro: ({ B }) => { B(-8, -11, 6, 7, 5); B(-8, -11, 1, 7, 4); }, mani: [-1, null] };
  // il libro in mano, con la copertina rossa verso di noi: la pagina si alza e si volta
  const inMano = (giro) => ({ gambe: 'seduto', mani: [[4, -10, 1], null], davanti: ({ B, dita }) => { if (giro >= 0) { const h = 2 + Math.round(Math.sin(giro * Math.PI) * 5); B(Math.round(16 - giro * 10), -15 - h, 2, h + 1, 4); } B(5, -15, 14, 1, 4); B(5, -14, 14, 8, 5); B(11, -14, 2, 8, scuro ? 3 : 1); B(15, -12, 1, 5, 6); B(14, -11, 3, 3, 6); dita(4, -10); } });
  // il taccuino: un braccio lo regge contro il petto, sul foglio si vede solo la mano con la matita
  const scrive = () => { const m = [0, 2, 4, 1, 3, 5][(tic >> 1) % 6], n = Math.max(1, Math.min(3, dati.aperte)), r = (tic >> 4) % n; return { guarda: [2, 1], mani: [[4, -9, 1], null], davanti: ({ B, linea }) => { B(5, -15, 10, 11, 4); B(5, -16, 10, 2, 1); for (let k = 0; k < n; k++) { B(6, -12 + k * 3, 1, 1, 5); B(8, -12 + k * 3, k === r ? 1 + m : 6, 1, 1); } const x = 8 + (m >> 1), y = -12 + r * 3; linea(x, y, x + 3, y - 3, 1, 1, 0); B(x + 1, y - 1, 4, 4, 0); B(x + 2, y, 2, 2, corpo.s); B(4, -9, 2, 2, corpo.s); } }; };

  // ---- quale luogo si vede: quello scelto, oppure uno estratto a ogni ingresso nella scheda («A turno»)
  const scelti = {}, turno = {}, giri = carica('luoghi-turno', {}); // «A turno»: il primo luogo tre volte più di ognuno degli altri, che girano in ordine
  function estrai() { delete scelti[scheda]; sceltaFase = 'adesso'; if (Math.random() < 3 / (LUOGHI[scheda].length + 2)) { turno[scheda] = 0; return; } turno[scheda] = giri[scheda] = Math.max(0, giri[scheda] || 0) % (LUOGHI[scheda].length - 1) + 1; salva('luoghi-turno', giri); }
  let forzato = null; // una miniatura si disegna senza cambiare il luogo vero
  const quale = () => forzato ?? scelti[scheda] ?? turno[scheda] ?? 0;
  const luogo = () => LUOGHI[scheda][quale()] || LUOGHI[scheda][0];

  const luci = () => { const vista = luogo().vista; momento = vista ? (sceltaFase === 'adesso' ? oraVera()[0] : sceltaFase) : pagina ? 'notte' : 'giorno'; scuro = vista === 'fuori' ? momento === 'notte' : pagina || !!luogo().buio; vesti(); }; // `vista`: «fuori» se il cielo è tutta la scena, «finestra» se si vede da un vetro
  // ---- gli eventi: ogni tanto, scelti dal menu o toccando la scena. `dove` dice in quali momenti capitano da soli, `posa` muove l'omino, `dietro` e `davanti` disegnano attorno a lui.
  // k è lo scatto dell'evento; x, y il punto più alto della testa. Quelli con `attesa` succedono da un'altra parte della scena: lui se ne accorge, ci va e poi torna; `attesa` disegna quello che c'è lì finché non arriva (t scatti dall'inizio, a il punto, b il terreno).
  const contesto = () => (scheda === 'timer' ? STANZE.timer.stato() : scheda);
  const inPiedi = { davanti: null, gambe: 'fermo', mani: [0, null], guarda: [1, 0] }, suLeMani = { gambe: 'salto', mani: [[-9, -20], [7, -21]] };
  const allarme = (x, y) => { box(x + 8, y - 8, 2, 5, 5); box(x + 8, y - 2, 2, 2, 5); };
  const pianetino = (x, y, c, r = 2, cerchio = 0) => { disco(x, y, r, c); if (cerchio) for (let i = -r - 2; i <= r + 2; i++) p(x + i, y - Math.round(i / 3), cerchio); };
  const GAG = {
    uccello: { nome: 'Uccellino', dove: ['oggi', 'corsi', 'pronto', 'studio', 'pausa', 'grafici'], dura: 94, entra: 26, // un uccellino gli si posa in testa e canta
      attesa(t, a, b) { const u = Math.max(0, 26 - t); if (u) vola(a + 6 + u * 3, b - 8 - u * 1.6, true, luogo().casco); else { conBordo(() => figura(UCCELLO, a + 6, b - 8 - (t % 14 < 4 ? 2 : 0), piuma()), 0); if (luogo().casco) anello(a + 10, b - 5, 6, 4); if (t % 28 < 16) nota(a + 3 - (t % 28 >> 2), b - 13 - (t % 28 >> 2), scuro ? 4 : 0); } },
      posa: (k) => ({ ...inPiedi, guarda: k < 10 ? [2, 1] : [k >> 3 & 1 ? 2 : 0, -1], mani: k < 20 ? [0, [8, -14]] : inPiedi.mani }),
      davanti(k, x, y) {
        if (k < 24) { const f = k / 24; return vola(x + 6 - f * 11 + Math.sin(f * Math.PI) * 6, y + 17 - f * 24, true, luogo().casco); }
        if (k > 70) return vola(x - 5 - (k - 70) * 3, y - 7 - (k - 70) * .4, true, luogo().casco);
        const su = k % 12 < 3 ? 2 : 0; conBordo(() => figura(UCCELLO, x - 5, y - 7 - su, piuma()), 0); if (luogo().casco) anello(x - 1, y - 4 - su, 6, 4);
        for (const d of [0, 14]) { const t = (k - 28 + d) % 28; if (k > 28) nota(x - 9 - t * .4, y - 8 - t * .4, scuro ? 4 : 0); }
      } },
    ufo: { nome: 'Ufo', dove: ['oggi', 'grafici', 'pronto'], dura: 108, entra: 27, salta: 27, // un disco volante lo solleva, lo guarda e lo rimette giù
      // in orbita la passerella è alta e sopra la testa non c'è posto: il disco aspetta oltre il bordo (`largo`) e lui ci fluttua sotto
      centro: (x) => (luogo().largo ? o.gag.a + luogo().largo : x),
      disco(x) { conBordo(() => figura(DISCO, x - 6, 19 + (tic >> 2 & 1), { ...metallo(), g: tic >> 1 & 1 ? 6 : 5 }), 0); },
      attesa(t, a) { this.disco(this.centro(a) + Math.max(0, 26 - t) * 4); },
      posa(k) {
        const s = k < 34 || k > 84 ? 0 : Math.min(1, (k - 34) / 12, (84 - k) / 8), dondola = s === 1 ? Math.sin(k * .5) * 1.5 : 0, largo = luogo().largo;
        if (largo) o.x = o.gag.a + Math.round(largo * s); o.gag.su = Math.round(largo ? dondola - s * 6 : s * (luogo().acqua ? 5 : 9) + dondola);
        return k < 26 ? { ...inPiedi, guarda: [2, -1] } : s ? { ...inPiedi, ...suLeMani, gambe: k & 4 ? 'salto' : 'passoA', ...(largo && s === 1 ? { ruota: (k - 46) >> 3 & 3 } : {}) } : { ...inPiedi, guarda: [k & 8 ? 2 : 0, -1] };
      },
      dietro(k, x) { const c = this.centro(x), fondo = luogo().largo ? 62 : o.gag.y; if (k > 28 && k < 86) for (let y = 25; y < fondo; y++) { const w = 5 + (y - 25) * .28; for (let i = -w; i <= w; i++) if ((Math.round(i) + y + tic) % 3 === 0 || Math.abs(i) > w - 1) p(c + i, y, 6); } },
      davanti(k, x) { const c = this.centro(x); this.disco(k < 26 ? c + (26 - k) * 4 : k > 90 ? c + (k - 90) * (luogo().largo ? 5 : -5) : c); } },
    pianeti: { nome: 'Giocoliere', dove: ['oggi', 'grafici', 'pronto'], dura: 104, entra: 20, prende: true, // fa il giocoliere con tre pianeti
      attesa(t, a, b) { [5, 6, scuro ? 3 : 2].forEach((c, n) => { const u = Math.max(0, t - n * 3), h = u < 10 ? (10 - u) ** 2 * .45 : u < 18 ? Math.sin((u - 10) / 8 * Math.PI) * 5 : 0; pianetino(a + 9 + n * 7 - 7, b - 3 - h, c, 2, n === 1 ? (scuro ? 4 : 0) : 0); }); },
      posa: (k) => { const a = k % 10 < 5; if (k > 94) return { ...inPiedi, guarda: [1, -1], mani: [[-9, -20], [7, -21]] }; return { ...inPiedi, guarda: [k % 20 < 10 ? 2 : 0, -1], mani: [[-10, a ? -13 : -10], [8, a ? -10 : -13]] }; },
      davanti(k, x, y) { for (let n = 0; n < 3; n++) { const t = ((k + n * 10) % 30) / 30, giro = t < .7 ? t / .7 : 1 - (t - .7) / .3, alto = t < .7 ? Math.sin(giro * Math.PI) * 26 : 0; const f = Math.min(1, k / 8), via = Math.max(0, k - 92) * 4; pianetino((x - 9 + giro * 18) * f + (x + 2 + n * 7) * (1 - f), (y + 11 - alto) * f + (y + 22) * (1 - f) - via, [5, 6, scuro ? 3 : 2][n], 2, n === 1 ? (scuro ? 4 : 0) : 0); } } },
    astronauta: { nome: 'Astronauta', dove: ['oggi', 'grafici', 'pronto'], dura: 122, entra: 40, // un amico in tuta scende con i razzetti: si caricano, saltano e si danno il cinque al volo, poi una capriola
      attesa(t, a, b) { const u = Math.max(0, 34 - t); astro(a + 27 + Math.sin(t * .25) * Math.min(4, u * .3), b - u * 1.9, [-9, t & 4 ? -17 : -14], u > 0); },
      posa(k) {
        const q = (k - 30) / 20, su = q > 0 && q < 1 ? Math.round(Math.sin(q * Math.PI) * 15) : k > 62 && k < 86 ? Math.round(Math.abs(Math.sin((k - 62) / 8 * Math.PI)) * 4) : 0; o.gag.su = su;
        if (k < 18) return { ...inPiedi, guarda: [2, 0], mani: [0, [8, k & 4 ? -22 : -18]] };
        if (k < 30) return { ...inPiedi, guarda: [2, -1], giu: Math.min(2, (k - 18) >> 2), mani: [-1, null] }; // si carica
        if (k < 50) return { gambe: 'salto', guarda: [2, -1], mani: [[-9, -14], [9, k < 36 ? -14 - (k - 30) : -22]], ruota: k > 42 ? 3 - ((k - 43) >> 1) & 3 : 0 };
        return { ...inPiedi, ...(k < 62 ? { guarda: [2, 0], mani: [[-10, -12], [8, -13]], giu: k < 54 ? 1 : 0 } : k < 88 ? { mani: [[-9, -21], [7, -22]], gambe: su ? 'salto' : 'fermo' } : { guarda: [2, -1], mani: [0, [8, k & 4 ? -22 : -18]] }) };
      },
      davanti(k, x) {
        const b = o.gag.y, q = Math.min(1, Math.max(0, (k - 30) / 20)), arco = Math.sin(q * Math.PI), via = k > 90 ? (k - 90) ** 1.5 * .35 : 0, su = via || arco * 20 || (k > 62 && k < 86 ? Math.abs(Math.cos((k - 62) / 8 * Math.PI)) * 4 * Math.min(1, (k - 62) / 6, (86 - k) / 6) : 0);
        astro(x + 27 - arco * 11, b - su, k < 18 || k > 88 ? [-9, k & 4 ? -17 : -14] : k < 30 ? [-3, -4] : k < 46 ? [-7, -17] : k < 62 ? [-7, -8] : [-8, -18], (k > 30 && k < 44) || k > 90);
        if (k > 38 && k < 50) { const e = 2 + (k - 38) * .9; for (let s = 0; s < 10; s++) { const w = s & 1 ? 1 : 1.5; box(x + 10 + Math.cos(s * .628) * e * w, b - 37 + Math.sin(s * .628) * e * w, 2, 2, s & 1 ? 6 : 5); } } // lo schiocco
      } },
    foglio: { nome: 'Aeroplanino', dove: ['oggi', 'pronto'], dura: 92, entra: 30, prende: true, // l'aeroplanino di carta fa il giro e gli torna in testa
      attesa(t, a, b) { const u = Math.max(0, 30 - t); figura(volta(FOGLIO), a + 6 + u * 3, b - 6 - u * .9 - Math.sin(u * .4) * 2, { m: scuro ? 4 : 2, n: scuro ? 3 : 1 }); },
      fine: (x) => voli.push({ tipo: 'foglio', x: x - 14, y: o.y - 4, vx: -1.8, vy: -.5, sopra: true }),
      posa: (k) => (k < 8 ? { ...inPiedi, mani: [0, [8, -20]] } : k < 14 ? { ...inPiedi, mani: [0, [11, -15]] } : k < 62 ? { ...inPiedi, guarda: [2, -1] } : k < 76 ? { ...inPiedi, chiusi: true, giu: k < 66 ? 1 : 0, mani: [[-8, -21], null] } : { ...inPiedi, guarda: [0, 0], mani: [[-9, -14], [7, -14]] }),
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
      davanti(k, x, y, m) { if (k > 72 && k < 98) { const s = Math.min(9, (k - 72) * 1.5, (98 - k) * 1.5), [u, v] = video(m), a = u + 8, b = v + (luogo().laptop ? 2 : 0) - s; figura(ALIENO.slice(0, Math.ceil(s)), a + (k >> 2 & 1), b, { a: scuro ? 3 : 2, w: 4, o: 0 }); if (k > 80 && k < 92) box(a + 10 + (k >> 1 & 1), b + 1, 1, 4, scuro ? 3 : 2); allarme(x, y); } } },
    girotondo: { nome: 'Girotondo', dove: ['corsi'], dura: 66, // un giro sulla sedia, poi gli gira la testa
      posa: (k) => (k < 38 ? { gambe: 'seduto', digita: false, gira: k >> 1 & 1, mani: [[-10, -19], [8, -20]] } : { gambe: 'seduto', digita: false, chiusi: true, giu: k >> 2 & 1, mani: [0, null] }),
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
      posa: (k) => (k < 24 ? { ...inPiedi, guarda: [2, k < 12 ? 1 : 0], mani: [0, [9, -5 - Math.round(k * .4)]] } : k < 70 ? { ...inPiedi, guarda: [2, k >> 3 & 1 ? 1 : 0], mani: [[5, -11, 1], [9, -14]] } : { ...inPiedi, guarda: [2, -1], mani: [0, [9, -23]] }),
      davanti(k, x, y) { this.astro(...(k < 24 ? [x + 10 + k / 24, y + 21 - k * .62] : k < 70 ? [x + 11, y + 6 + (k >> 2 & 1)] : [x + 11 + (k - 70), y + 2 - (k - 70) * 2.4])); } },
    occhio: { nome: 'Alieno', dove: ['grafici'], dura: 96, // guarda nel telescopio e dall'altra parte c'è qualcuno
      posa: (k) => (k < 30 ? { ...inPiedi, guarda: [2, 0], mani: [0, [10, -12]] } : k < 48 ? { ...inPiedi, ...suLeMani } : { ...inPiedi, guarda: [2, 0], mani: [0, [9, k & 4 ? -22 : -19]] }),
      davanti(k, x, y) { const grande = luogo().nome === 'Cupola', a = Math.round(L * .2) + (grande ? 33 : 20), b = luogo_cima(Math.round(L * .2) + 17) - (grande ? 31 : 24); if (k > 14 && k < 88) { const s = Math.min(8, k - 14, 88 - k); figura(ALIENO.slice(0, s), a + (k > 48 ? k >> 2 & 1 : 0), b - s, { a: 3, w: 4, o: k % 24 < 3 ? 4 : 0 }); if (k > 48) box(a + 10, b - s + (k >> 1 & 1), 1, 4, 3); } if (k > 29 && k < 46) allarme(x, y); } },
    bolla: { nome: 'Bolla', solo: 'Fondale', dove: ['oggi'], dura: 92, // soffia una bolla così grande che ci finisce dentro e sale, finché scoppia
      posa(k) { const q = (k - 30) / 44; o.gag.su = q > 0 && q < 1 ? Math.round(Math.sin(q * Math.PI) * 12) : 0; return k < 26 ? { ...inPiedi, guarda: [2, 0], giu: k >> 2 & 1, mani: [0, [8, -14]] } : k < 76 ? { ...inPiedi, ...suLeMani, gambe: k & 8 ? 'salto' : 'passoA' } : { ...inPiedi, chiusi: k < 82, guarda: [k & 4 ? 2 : 0, -1] }; },
      davanti(k, x, y) { const r = k < 26 ? 2 + k * .45 : 17; if (k < 76) { const a = k < 26 ? x + 9 + r : x + Math.max(0, 32 - k) * 3, b = k < 26 ? y + 11 : y + 13; for (let i = 0; i < 90; i++) if (i % 9 < 7) p(a + Math.cos(i * Math.PI / 45) * r, b + Math.sin(i * Math.PI / 45) * r, scuro ? 8 : 4); box(a - r * .6, b - r * .6, 2, 1, 4); box(a - r * .7, b - r * .45, 1, 2, 4); } else if (k < 84) for (let i = 0; i < 14; i++) { const u = 17 + (k - 76) * 1.4; box(x + Math.cos(i * .449) * u, y + 13 + Math.sin(i * .449) * u, i & 1 ? 2 : 1, i & 1 ? 2 : 1, i & 1 ? 6 : 4); } } },
    turbolenza: { nome: 'Turbolenza', solo: 'Cabina', dove: ['corsi'], dura: 74, // trema tutto l'aereo e si accende la spia delle cinture; poi un sospiro
      posa(k) { const forte = k > 8 && k < 52; o.gag.su = forte ? [0, 3, 1, 4][k >> 1 & 3] : 0; return forte ? { gambe: 'seduto', digita: false, guarda: [k >> 2 & 1 ? 2 : 0, -1], mani: [[-9, -20], [7, -21]] } : k >= 52 ? { gambe: 'seduto', digita: false, chiusi: true, giu: 1, mani: [0, null] } : {}; },
      davanti(k, x, y) { if (k < 56 && k & 4) { box(x - 3, 24, 7, 7, 0); box(x - 2, 25, 5, 5, 5); box(x - 1, 27, 3, 1, 6); } if (k > 8 && k < 52) { if (k >> 1 & 1) buf.copyWithin(L, 0, L * (ALTA - 1)); allarme(x, y); } } },
    capriola: { nome: 'Capriola', dove: ['oggi', 'grafici'], casco: true, dura: 60, // senza peso, si rigira a mezz'aria
      posa: (k) => { o.gag.su = Math.round(Math.sin(k / 60 * Math.PI) * 13); return { ...inPiedi, gambe: 'salto', mani: [[-10, -14], [8, -15]], ruota: k > 10 && k < 50 ? (k - 10) / 5 & 3 : 0 }; } },
  };
  // quello che attraversa la scena: lui gli corre dietro e saluta; alle paperelle si mette in coda
  for (const [tipo, nome, soloFuori] of [['papere', 'Paperelle'], ['razzo', 'Razzo'], ['satellite', 'Satellite', true], ['cometa', 'Cometa', true]]) GAG[tipo] = { nome, dove: soloFuori ? ['oggi', 'grafici'] : ['oggi', 'grafici', 'pronto'], soloFuori, segue: tipo };
  const sonno = (x, y, da) => { for (const k of [0, 22]) { const t = (tic + da + k) % 44; if (t < 36) scritta('Z', x + Math.sin(t * .2) * 1.2, y - t * .22, t < 26 ? 4 : 2); } }; // le zeta di chi dorme
  const video = (m) => { const l = luogo(); return [m - 17 + (l.laptop ? 7 : l.schermo || 16), luogo_cima(m) - (l.laptop ? 31 : 34)]; }; // dove sta lo schermo
  const banco = () => (luogo().banco ? luogo().banco() : Math.round(L * .5) + (luogo().sposta || 0)); // in Corsi: dove sta la scrivania, `sposta` rispetto allo sfondo
  const luogo_cima = (x) => (luogo().cima ? luogo().cima(x) : TERRA);
  let ultima = '';
  const va = (g) => !!(g.attesa || g.segue), siPuo = (n, c) => { const g = GAG[n]; return (va(g) || g.dove.includes(c)) && !(g.casco && !luogo().casco) && !(g.soloFuori && !luogo().fuori) && !(g.solo && g.solo !== luogo().nome) && !evita(n); };
  const terra = (x) => (luogo_cima(x) - (scheda === 'grafici' && luogo().casco ? 3 : 0));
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
  const casa = (c) => (c === 'grafici' ? Math.round(L * .2) : c === 'corsi' ? banco() - 25 : c === 'studio' || c === 'pausa' ? STANZE.timer.posto().x : undefined); // dove torna; in Oggi e a timer fermo va a zonzo
  function salto(verso, meta) { // in Oggi, se c'è l'ostacolo in mezzo, lo salta; `mezzo` è metà della sua lunghezza
    const mezzo = luogo().mezzo || 8, panca = osta() + mezzo, h = luogo().casco ? 1.5 : 1, davanti = (panca - o.x) * verso; // sulla Luna va più in alto e più piano
    if (scheda !== 'oggi' || davanti <= mezzo + 4 || davanti >= mezzo + 10 || (meta - panca) * verso <= 0) return false;
    salta(panca + verso * (mezzo + 9), TERRA, 13 * h, 15 * h * (mezzo + 9) / 17); return true;
  }
  const andatura = () => { const k = Math.floor((o.sx ? -o.x : o.x) / 3) & 3; return { su: (k & 1) * 2, posa: { gambe: 'passo' + 'ABCD'[k], mani: [[1, 0, -2, 0][k], null] } }; }; // quattro pose e un balzo, una ogni tre punti di strada
  function passo(meta) { // un passo verso la meta: parte e si ferma piano
    const d = meta - o.x, verso = Math.sign(d); o.sx = verso < 0; if (salto(verso, meta)) return SALTO;
    o.x += verso * Math.min(Math.abs(d), Math.max(1, Math.min(2, Math.abs(d) / 5))); const { su, posa } = andatura(); o.y = terra(o.x) - su; return { ...posa, guarda: [2, 0] };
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
      e.fase = 'va'; o.fa = ''; if (suo) { const meta = o.x + lato * largo; salta(meta < 12 || meta > limite() ? o.x - lato * largo : meta, terra(meta), 9, 12); return { ...SALTO, attesa }; }
    }
    if (e.fase === 'va' && g.segue) { // gli corre dietro e saluta finché non esce
      if (!voli.includes(e.cosa)) { e.fase = 'torna'; return passo(o.x); }
      if (g.segue === 'papere') { // le lascia passare, poi in fila anche lui, con le ali
        const meta = Math.min(limite(), e.cosa.x - 44); if (meta - o.x > 1) { const posa = passo(meta), a = tic >> 1 & 1; return posa === SALTO ? posa : { ...posa, guarda: [2, 1], giu: a, mani: [[-10, a ? -11 : -9], [8, a ? -9 : -11]] }; }
        o.y = terra(o.x); const passate = e.cosa.x > o.x; o.sx = !passate; return { ...inPiedi, guarda: [2, 1], mani: passate && o.x > limite() - 3 ? [0, [8, tic & 4 ? -22 : -18]] : inPiedi.mani };
      }
      const fine = limite(), meta = Math.max(12, Math.min(fine, dove));
      const posa = Math.abs(meta - o.x) > 3 ? passo(meta) : (o.y = terra(o.x), o.sx = e.cosa.vx < 0, { ...inPiedi }); return posa === SALTO ? posa : { ...posa, guarda: [2, -1], mani: [posa.mani[0], [8, tic & 4 ? -23 : -19]] };
    }
    if (e.fase === 'va') {
      if (Math.abs(e.a - o.x) >= 1) return { ...passo(e.a), attesa };
      o.x = e.a; o.sx = false; o.y = terra(o.x); if (t < g.entra) return { ...inPiedi, guarda: [2, 0], attesa };
      e.fase = g.prende ? 'prende' : 'li'; e.da2 = tic - (g.prende ? 0 : g.salta || 0);
    }
    if (e.fase === 'prende') { if (tic - e.da2 < 7) return { ...inPiedi, guarda: [2, 1], giu: 2, mani: [0, [9, -4]], attesa }; e.fase = 'li'; e.da2 = tic; }
    if (e.fase === 'li') {
      const k = tic - e.da2; if (k < g.dura) { e.y = terra(o.x); const posa = g.posa(k); o.y = e.y - e.su; return { ...posa, gag: [g, k] }; }
      if (g.fine) g.fine(o.x); e.fase = 'torna'; o.y = terra(o.x);
    }
    if (h === undefined) { chiudiGag(); o.fa = 'cammina'; return null; }
    const lontano = Math.abs(o.x - h), via = largo, meta = h + Math.sign(o.x - h) * via;
    if (Math.abs(o.x - meta) >= 1 && lontano > via) return passo(meta);
    o.sx = false; o.y = c === 'corsi' || !seduto ? terra(h) : TERRA; if (c === 'corsi') salta(h, terra(h), 9, 11); chiudiGag(); return null; // alla scrivania e in poltrona ci risale da solo
  }

  // ---- l'arrivo: cambiata scheda o luogo, entra da sinistra. Un modo diverso ogni volta.
  const MODI = ['corsa', 'uccelli', 'pianeta', 'razzo', 'capriola']; let modo = 0;
  function parti(st) { voli = []; st.entra(); o.gag = o.richiesta = null; o.gagA = tic + 145; o.primo = true; o.volo = null; o.arrivo = { modo: MODI[modo++ % MODI.length], a: st.soglia() }; o.x = -9; o.y = TERRA; o.sx = false; }
  function arriva(st) {
    const { modo: come, a } = o.arrivo, q = Math.min(1, Math.max(0, (o.x + 9) / (a + 9))), y = luogo_cima(Math.max(0, o.x));
    if (o.x >= a) {
      if (come === 'razzo') voli.push({ tipo: come, x: o.x - 7, y: o.y - 7, vx: 3.5, vy: -.9, sopra: true });
      if (come === 'pianeta') voli.push({ tipo: come, x: o.x, y: 30, vx: 2.6, vy: 0, cade: 0, sopra: true });
      if (come === 'uccelli') for (const i of [-12, 4]) voli.push({ tipo: 'uccello', x: o.x + i, y: o.y - 34, vx: 2.2, vy: -.6, sopra: true });
      o.arrivo = null; if (come !== 'pianeta') o.y = y; st.arrivato(); if (come === 'pianeta' && (scheda === 'oggi' || scheda === 'grafici')) salta(o.x, terra(o.x), 3, 7); return inVolo() ? SALTO : st.agisci();
    }
    o.x = Math.min(a, o.x + 3); const k = tic & 3;
    if (come === 'pianeta') { o.y = y - 15; return { gambe: 'passo' + 'ABCD'[k], mani: [[-11, k & 2 ? -15 : -12], [9, k & 2 ? -12 : -15]], sottoPiedi: () => pianeta(o.x, y) }; } // in equilibrio su un pianeta che rotola
    if (come === 'razzo') { o.y = y - 6 - Math.round(Math.sin(q * Math.PI) * 6) - Math.round((1 - q) * 6); return { gambe: 'seduto', mani: [[-9, -19], [7, -20]], sottoPiedi: () => missile(o.x - 7, o.y - 7) }; }
    if (come === 'uccelli') { o.y = y - Math.round((1 - q) * 12); return { gambe: k & 2 ? 'salto' : 'passoA', guarda: [1, -1], mani: [[-10, -24], [8, -25]], sottoPiedi: () => { for (const i of [-15, 5]) vola(o.x + i, o.y - 33, false, luogo().casco); } }; }
    if (come === 'capriola') { o.y = y - 2; return { gambe: 'salto', mani: [[-8, -12], [6, -12]], ruota: tic >> 1 & 3 }; }
    const { su, posa } = andatura(); o.y = y - su; return { ...posa, sottoPiedi: () => { for (let n = 1; n < 4; n++) box(o.x - 6 - n * 4, y - 2 - (tic + n & 1) * 2, 4 - n, 4 - n, scuro ? 2 : 3); } };
  }
  function muovi(st) {
    const c = contesto();
    if (o.arrivo) return arriva(st);
    if (o.gag && o.gag.c !== c) chiudiGag();
    if (o.gag && o.richiesta && !o.volo) { const { su, y, a } = o.gag, qui = o.y, oltre = o.x > limite(); if (va(GAG[o.gag.nome]) && !va(GAG[o.richiesta]) && casa(c) !== undefined) { o.gag.fase = 'torna'; if (oltre) salta(a, y, 3, 10); } else { chiudiGag(); if (su > 2 || oltre) { o.y = qui; salta(oltre ? a : o.x, y, 0, 6); } } } // cambio a metà: se il nuovo evento è al suo posto, prima ci torna; se è per aria, prima scende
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
        if (inVolo()) return SALTO;
        if (o.fa === 'scrive') { if (--o.t < 0) { o.fa = 'cammina'; o.meta = 12 + Math.random() * (L - 24); const r = (luogo().mezzo || 8) + 10, m = osta() + r - 10; if (Math.abs(o.meta - m) < r) o.meta = m + (o.meta < m ? -r : r); o.sx = o.meta < o.x; salta(o.x, TERRA, 7, 8); } return scrive(); }
        if (festa) { const h = luogo().casco ? 1.5 : 1; festa = 0; salta(o.x, TERRA, 12 * h, 13 * h); return SALTO; }
        const verso = o.meta > o.x ? 1 : -1; o.sx = verso < 0;
        if (salto(verso, o.meta)) return SALTO;
        if (Math.abs(o.meta - o.x) < 2) { o.fa = 'scrive'; o.t = 46 + Math.random() * 30; return scrive(); }
        o.x += verso; const { su, posa } = andatura(); o.y = TERRA - su; return posa; // cammina saltellando
      },
      fermo: scrive,
    },
    corsi: {
      entra() { Object.assign(o, { x: banco() - 25, y: luogo_cima(0), sx: false, volo: null, t: 90 }); },
      soglia: () => Math.max(3, banco() - 46), arrivato() { salta(banco() - 25, luogo_cima(0), 10, 11); },
      sfondo() {
        const m = banco(), c = m - (luogo().sposta || 0), ombra = scuro ? 2 : 1, t = luogo_cima(m);
        box(0, 0, L, ALTA, tenui()[0]); luogo().fondo(c); passaggi(); if (!luogo().aperto) pavimento(); if (luogo().tappeto) tappeto(c + 6, luogo().tappeto);
        const ferro = scuro ? 3 : 2;
        if (luogo().sedia) luogo().sedia(m, t); else if (luogo().laptop) conBordo(() => { const l = scuro ? 2 : 3; box(m - 34, t - 19, 2, 19, l); box(m - 32, t - 7, 12, 2, l); box(m - 22, t - 5, 2, 5, l); }, 0); // una sedia di legno semplice, di un colore solo
        else if (luogo().schermo) { // la poltrona di comando: poggiatesta, imbottitura a spicchi, leva, colonna a gas e base a razze
          conBordo(() => { box(m - 38, t - 29, 3, 24, ferro); box(m - 37, t - 31, 5, 7, 5); box(m - 35, t - 22, 4, 14, 5); box(m - 36, t - 8, 17, 4, 5); box(m - 37, t - 4, 17, 1, ferro); box(m - 29, t - 3, 3, 2, 4); box(m - 37, t - 1, 19, 1, ferro); box(m - 31, t - 2, 7, 1, ferro); for (const x of [-38, -29, -20]) box(m + x, t, 3, 2, 6); }, 0);
          box(m - 38, t - 29, 1, 24, 4); box(m - 36, t - 30, 3, 1, 6); for (const y of [-19, -15, -11]) box(m - 35, t + y, 4, 1, 0); box(m - 35, t - 22, 1, 14, 6); box(m - 36, t - 5, 16, 1, 6); box(m - 28, t - 3, 1, 2, ferro); for (const x of [-37, -28, -19]) p(m + x, t + 1, 0); box(m - 39, t - 6, 3, 1, 6);
        } else { conBordo(() => { box(m - 36, t - 23, 2, 18, ferro); box(m - 34, t - 22, 3, 13, 5); box(m - 34, t - 7, 13, 3, 5); box(m - 34, t - 4, 13, 1, ferro); box(m - 30, t - 3, 3, 2, ferro); box(m - 34, t - 1, 11, 1, ferro); for (const x of [-34, -25]) box(m + x, t, 2, 1, 6); }, 0); for (const y of [-20, -16, -12]) p(m - 33, t + y, 6); } // la sedia girevole: schienale imbottito con le borchie, cuscino, rotelle
      },
      scrivania() {
        const m = banco(), [piano, ombra] = scuro ? [3, 2] : [2, 1];
        const d = m - 17, t = luogo_cima(m) - 15; // il tavolo visto un po' dall'alto, così la tastiera si vede tutta
        const [cx, cy] = video(m), lap = luogo().laptop, lt = lap ? 35 : luogo().schermo ? 52 : 45, aperto = dati.corso;
        if (luogo().tavolo) luogo().tavolo(d, t, cx, cy); else {
          const tavolo = () => { box(d, t, lt, 8, piano); box(d, t + 8, lt, 2, ombra); box(d + 3, t + 10, 3, 5, ombra); box(d + lt - 6, t + 10, 3, 5, ombra); }; if (lap) conBordo(tavolo, 0); else tavolo();
          if (!lap) box(cx + 9, t - 1, 8, 4, 0); if (!lap) { box(cx + 5, t + 2, 16, 2, 0); box(cx, cy, 26, 19, 0); box(cx + 1, cy + 1, 24, 17, scuro ? 2 : 3); }
        }
        const guscio = scuro ? 2 : 4, inclina = (j) => (lap ? 5 - j : 0), righe = lap ? 2 : 3; // il laptop: lo schermo sta sul bordo della tastiera, vista di tre quarti
        if (lap) conBordo(() => { box(cx + 2, cy + 2, 22, 14, guscio); for (let j = 0; j < 6; j++) box(d + 4 + inclina(j), t + j, 22, 1, j === 5 ? (scuro ? 1 : 3) : guscio); }, 0);
        if (lap) { box(cx + 3, cy + 3, 20, 12, 0); box(cx + 4, t, 18, 1, 0); } else { box(cx + 2, cy + 2, 22, 14, 0); p(cx + 21, cy + 17, aperto ? 6 : 5); p(cx + 22, cy + 17, aperto ? 6 : 5); }
        const s = aperto && { Matematica: 'matematica', 'Fisica classica': 'classica', 'Fisica moderna': 'moderna', 'Astrofisica e cosmologia': 'astro', Informatica: 'informatica', 'Tesi e tirocinio': 'tesi' }[aperto.categoria];
        const scrive_ = o.scrive; if (scrive_) o.tasti = (o.tasti || 0) + 1; const battute = (o.tasti || 0) >> 2; // se si allontana o dorme, tastiera e schermo si fermano
        const g_ = o.gag && !forzato && GAG[o.gag.nome].schermo; if (g_) g_(tic - o.gag.da, cx, cy); else if (o.testo && tic < o.finoA) { const t = o.testo.slice(-10); scritta(t.slice(0, 5), cx + 3, cy + 3, 4); scritta(t.slice(5), cx + 3, cy + 10, 4); if (tic & 4) box(cx + 3 + (t.length % 5) * 4, cy + (t.length < 5 ? 3 : 10), 1, 5, 6); } else { // quello che scrivi nei campi compare sullo schermo
        const largo = s ? 7 : 18, x0 = cx + (s ? 15 : 4); if (s) segno(s, cx + 3, cy + 8 - (SEGNI[s].length >> 1), 6); // il simbolo del corso aperto
        const g = Math.floor(battute / largo); // ogni battuta sulla tastiera è un segno in più sullo schermo
        for (let r = 0; r < 5; r++) { const n = g + r, fine = 3 + Math.floor(caso(n) * (largo - 3)), w = r === 4 ? battute % largo : fine; for (let i = 0; i < w; i++) if ((i + n) % 5) p(x0 + i, cy + 3 + r * 2, r === 4 ? 4 : 3); if (r === 4 && tic & 4) p(x0 + w, cy + 11, 6); }
        if (s) { box(cx + 3, cy + 14, 20, 1, 1); box(cx + 3, cy + 14, Math.round(20 * dati.corso.fatte), 1, 6); } } // le task fatte del corso
        const kx = d + 3, ky = t, tx = (i, r) => kx + 1 + i * 3 + (lap ? inclina(1 + r * 2) + 1 : r === 1 ? -1 : 0); if (!lap) { box(kx - 1, ky, 23, 8, 0); box(kx, ky + 1, 21, 6, 1); } // la tastiera, con i tasti
        for (let r = 0; r < righe; r++) for (let i = 0; i < 7; i++) box(tx(i, r), ky + 1 + r * 2, 2, 1, lap && !scuro ? 1 : 4);
        if (!scrive_) return;
        const tasto = Math.floor(caso(battute) * 7); box(tx(tasto, battute % righe), ky + 1 + battute % righe * 2, 2, 1, lap && !scuro ? 5 : 6); if (lap) return;
        const f = tic % 12 / 12; figura(LETTERE[tic < o.finoA && LETTERE[o.testo.at(-1)] ? o.testo.at(-1) : 'STUDIAMO'[Math.floor(tic / 12) % 8]], kx + 14 + f * 12, ky - 5 - Math.sin(f * Math.PI) * 12, { '#': scuro ? 6 : 1 }); // le lettere volano verso lo schermo
      },
      agisci() { o.x = banco() - 25; if (inVolo()) return { gambe: 'seduto', mani: [[-9, -20], [7, -21]] }; o.y = luogo_cima(o.x); if (festa) { festa = 0; salta(o.x, o.y, 5, 8); } return this.fermo(); },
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
        if (o.fa === 'scaffale') { if (o.x !== 29) { salta(29, TERRA, 9, 12); return SALTO; } o.sx = true; if (++o.prende < 14) return { sx: true, mani: [0, [8, -17 + (o.prende >> 2 & 1)]] }; o.fa = 'libro'; o.sx = false; }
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
        return { gambe: this.posto().q.steso ? 'steso' : 'seduto', chiusi: su > 2 || k < 16, mani: [[i - 1, -11 - su - al, 1], null], davanti: (a) => { tazza(a, i, -15 - su - al); }, fuma: su < 2 && [(i + 4) * this.posto().v, -18 - su], dx: this.posto().q.dondola ? -dondolio() : 0 };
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
        if (luogo().posa) return luogo().posa(); return tic % 150 < 50 ? { guarda: [2, -1], mani: [0, [8, -23]] } : this.fermo();
      },
      fermo: () => (luogo().posa ? luogo().posa() : { guarda: [2, 0], mani: [0, [10, -12]] }),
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
    const seduto = posa.gambe === 'seduto' || posa.gambe === 'steso' || posa.digita, testa = () => [o.x, o.y - 25 - (seduto ? 4 : 0) + (posa.giu || 0), scheda === 'corsi' ? banco() : Math.round(L * .5)];
    const [gag, k] = posa.gag || [];
    const dietro = scheda === 'timer' && st.seduto(), inGiro = st.scrivania && !posa.digita && !dietro, dietroLui = () => { if (gag && gag.dietro) gag.dietro(k, ...testa()); }; // se è davanti alla scrivania, anche il fascio dell'ufo
    if (!inGiro) dietroLui();
    if (posa.attesa && scheda !== 'corsi' && scheda !== 'timer') posa.attesa();
    if (posa.sottoPiedi && scheda !== 'corsi' && scheda !== 'timer') posa.sottoPiedi();
    o.scrive = posa.digita && !posa.dorme;
    if (posa.digita) { // il corpo sta dietro al tavolo, le mani sopra la tastiera
      omino(o.x, o.y, { sx: false, ...posa, mani: [null, null] }); st.scrivania();
      for (const [n, [i, j]] of posa.mani.entries()) braccioBordato([o.x + (n ? 1 : 3), o.y - (n ? 13 : 15)], [o.x + i, o.y + j], 16, [o.x + i, o.y + j, 4]); // prima il braccio lontano, poi quello vicino
    } else { // dietro ai mobili se è seduto, davanti se è in giro
      if (dietro) omino(o.x + (posa.dx || 0), o.y, { sx: st.posto().v < 0, ...posa });
      if (st.scrivania) { st.scrivania(...(posa.alTavolo || [-1])); if (posa.sottoPiedi) posa.sottoPiedi(); if (inGiro) dietroLui(); }
      if (!dietro) omino(o.x, o.y, { sx: o.sx, ...posa });
    }
    if (posa.attesa && (scheda === 'corsi' || scheda === 'timer')) posa.attesa(); // davanti ai mobili
    if (posa.avviso) { const [x, y] = testa(); allarme(x, y); }
    if (posa.fuma) fumo(o.x + posa.fuma[0] - 1, o.y + posa.fuma[1], scuro ? 4 : 1);
    if (gag && gag.davanti) gag.davanti(k, ...testa());
    passaggi(true); if (luogo().dopo) luogo().dopo();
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
    if (g.segue) { voli = [{ tipo: g.segue, x: o.x + (g.segue === 'papere' ? 44 : 14), y: 22, vx: 1, vy: 0, sopra: g.segue === 'papere' }]; componi(st, { ...st.fermo(), guarda: [2, -1] }); } else { const k = Math.round(g.dura * .55); if (va(g)) { o.x = o.gag.a = Math.round(Math.min(limite() - 2, L - 26, o.x + 14)); o.y = o.gag.y = terra(o.x); } const posa = va(g) ? g.posa(k) : { ...st.fermo(), ...g.posa(k) }; o.y -= o.gag.su; componi(st, { ...posa, gag: [g, k] }); }
    stampa(tela.getContext('2d'), 0, ALTA); o.gag = null; st.entra(); voli = [];
  }
  fasi.append(...Object.keys(FASI).map((n) => h('button', { type: 'button', 'data-f': n, onclick: () => { sceltaFase = n; if (tela.getBoundingClientRect().bottom < 170) scrollTo({ top: 0, behavior: calmo.matches ? 'auto' : 'smooth' }); cambiaFase(); } }, FASI[n])));
  function cambiaFase() { leggiToni(); segnaLuogo(); if (calmo.matches) quadro(true); }
  function segnaLuogo() {
    oraT.hidden = fasi.hidden = !luogo().vista; for (const b of fasi.children) b.setAttribute('aria-pressed', String(b.dataset.f === sceltaFase)); // dove non si vede fuori l'ora non conta
    tasto.textContent = luogo().nome; tasto.setAttribute('aria-label', `Luogo: ${luogo().nome}. Cambia`);
    if (menu.hidden) return;
    const foto = LUOGHI[scheda].map((_, i) => ritratto(i)), misto = document.createElement('canvas'), m = misto.getContext('2d'); misto.width = 104; misto.height = 48;
    const fetta = Math.ceil(104 / foto.length); foto.forEach((f, i) => m.drawImage(f, i * fetta, 0, fetta, 48, i * fetta, 0, fetta, 48)); // «A turno»: una striscia per luogo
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
