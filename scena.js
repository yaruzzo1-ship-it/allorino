// La scena in alto: un omino con gli occhiali, una stanza per ogni scheda, solo i sette toni della scheda aperta: cinque dello stesso colore, il rosso e il giallo.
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

  let L = 125, buf, strato, dove, toni = [], scuro = false, tic = 0;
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
  const vesti = () => { corpo = scuro ? { h: 1, b: 2, s: 4, o: 0, l: 4, giacca: 2, man: 3, magl: 4, jeans: 1, scarpe: 3, bordo: 3 } : { h: 0, b: 3, s: 4, o: 0, l: 4, giacca: 2, man: 1, magl: 4, jeans: 1, scarpe: 0, bordo: 0 }; };
  function omino(x, y, { sx = false, gambe = 'fermo', guarda = [1, 0], chiusi = false, mani = [[-6, -8], [4, -8]], giu = 0, dietro, davanti } = {}) {
    x = Math.round(x); y = Math.round(y);
    const c = corpo, su = gambe === 'seduto' ? -4 : 0; // seduto: busto e testa stanno più in alto, sulla sedia
    const P = (i, j, k) => p(x + (sx ? -i : i), y + j, k), B = (i, j, w, h, k) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) P(i + a, j + b, k); };
    const linea = (i0, j0, i1, j1, w, h, k) => { const n = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0), 1); for (let q = 0; q <= n; q++) B(Math.round(i0 + (i1 - i0) * q / n), Math.round(j0 + (j1 - j0) * q / n), w, h, k); };
    const conBordo = (disegna, colore) => { // prima il contorno, poi la figura
      strato.fill(255); dove = strato; disegna(); dove = buf;
      for (let b = 0; b < ALTA; b++) for (let a = 0; a < L; a++) { const q = b * L + a; if (strato[q] !== 255) buf[q] = strato[q]; else if ((a && strato[q - 1] !== 255) || (a < L - 1 && strato[q + 1] !== 255) || (b && strato[q - L] !== 255) || (b < ALTA - 1 && strato[q + L] !== 255)) buf[q] = colore; }
    };
    const mano = ([i, j], spalla) => { linea(spalla, -11 + giu + su, i, j - 1, 3, 2, c.man); B(i, j, 3, 2, c.s); };
    const dita = (i, j) => { B(i - 1, j - 1, 5, 4, 0); B(i, j, 3, 2, c.s); }; // una mano sopra un oggetto chiaro
    const attrezzi = { P, B, linea, dita, c };
    conBordo(() => {
      if (dietro) dietro(attrezzi);
      if (mani[0]) mano(mani[0], -5);
      if (gambe === 'seduto') { B(-3, -9, 8, 3, c.jeans); B(3, -7, 3, 5, c.jeans); B(3, -2, 4, 2, c.scarpe); } else {
        const f = { fermo: [[-4, 0], [1, 0]], passoA: [[-6, -1], [3, 0]], passoB: [[-3, 0], [0, -2]], passoC: [[3, 0], [-6, -1]], passoD: [[0, -2], [-3, 0]], salto: [[-6, -2], [3, -3]] }[gambe];
        f.forEach(([i, j], k) => { linea(k ? 1 : -4, -6, i, -4 + j, 3, 2, c.jeans); B(i, j - 2, 4, 2, c.scarpe); });
      }
      B(-4, -11 + giu + su, 8, 6 - giu, c.giacca); B(1, -11 + giu + su, 2, 6 - giu, c.magl); // la giacca aperta sulla maglietta
      TESTA.forEach((riga, b) => [...riga].forEach((k, a) => { if (k !== '.') P(a - 6, b - 25 + giu + su, c[k]); }));
      const y0 = -18 + giu + su, shut = chiusi || tic % 53 < 2; // gli occhi dentro le lenti
      for (const i of [-2, 3]) if (shut) { B(i, y0, 2, 1, c.s); B(i, y0 + 1, 2, 1, 0); } else B(i + (guarda[0] > 0 ? 1 : 0), y0 + (guarda[1] > 0 ? 1 : 0), 1, guarda[1] ? 1 : 2, 0);
    }, c.bordo);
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
        const l = 2 + (caso(n) > .6 ? 1 : 0), alto = Math.min(base - da - 2 - k * 10, 6 + Math.floor(caso(n + .5) * 3)), tinta = libri[Math.floor(caso(n + .3) * 6)];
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
  const tenui = () => (scuro ? [0, 1] : [4, 3]);
  function prato(metti, y0, y1, base) { // ciuffi, fiori e sassi
    const [f, r] = tenui();
    for (let y = y0; y < y1; y++) for (let x = 0; x < L; x++) metti(x, y, f);
    for (let n = 0; n < L * (y1 - y0) / 200; n++) { const x = Math.floor(caso(n + base) * L), y = y0 + 3 + Math.floor(caso(n * 1.7 + 9) * (y1 - y0 - 6)); (n % 4 === 0 ? [[0, -1], [-1, 0], [1, 0], [0, 1]] : n % 4 === 1 ? [[0, 0], [1, 0], [2, 0]] : [[-1, -1], [0, 0], [1, -1], [0, -1], [2, 0]]).forEach(([i, j]) => { if (x + i >= 0 && x + i < L) metti(x + i, y + j, r); }); }
  }
  function sfuma(da, sopra) { const [f] = tenui(); for (let y = da; y < ALTA; y++) for (let x = 0; x < L; x++) p(x, y, (y - da) / (ALTA - da) > [.15, .65, .9, .4][(x & 1) + (y & 1) * 2] ? f : sopra); } // il terreno si scioglie a punti nella pagina
  function lampada(x, lungo, acceso) { box(x, 18, 1, lungo, scuro ? 2 : 1); const y = 18 + lungo; box(x - 2, y, 5, 1, 0); box(x - 4, y + 1, 9, 2, scuro ? 3 : 1); box(x - 5, y + 3, 11, 1, scuro ? 3 : 1); if (acceso) { box(x - 2, y + 4, 5, 1, 6); if (scuro) for (let j = 1; j < 9; j++) for (let i = -4 - j; i <= 4 + j; i++) if ((i + j) % 4 === 0) p(x + i, y + 5 + j, 1); } }
  function pianta(x, y) { const v = scuro ? 3 : 1, l = scuro ? 4 : 2; box(x + 2, y - 5, 7, 5, scuro ? 2 : 0); box(x + 1, y - 6, 9, 2, scuro ? 2 : 0); [[5, 14], [2, 12], [8, 13], [0, 9], [10, 9]].forEach(([i, h], k) => { for (let j = 6; j < h; j++) p(x + 5 + (i - 5) * (j - 5) / (h - 5), y - j, v); box(x + i - 1, y - h - 1, 3, 3, v); p(x + i, y - h, l); }); }
  const UCCELLO = ['...ooo....', '..oyooo...', 'ggooooo...', '..ooooooo.', '..rroooooo', '..rrrooooo', '...rrooo..', '....o.o...'];
  function uccellino(x, y) { // saltella, becca e ogni tanto canta
    const k = tic % 96, su = k > 60 && k < 72 && k % 6 < 3 ? 2 : 0, giu = k > 80 && k % 6 < 3 ? 1 : 0, c = scuro ? 3 : 1;
    figura(UCCELLO, x, y - 8 - su + giu, { o: c, r: 5, g: 6, y: tic % 40 < 2 ? c : scuro ? 0 : 4 });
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

  // ---- le quattro stanze: `sfondo` disegna, `agisci` muove il ragazzo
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
  // il taccuino: la mano avanti lo regge, la matita corre
  const scrive = () => { const m = [0, 2, 4, 1, 3, 5][(tic >> 1) % 6], n = Math.max(1, Math.min(3, dati.aperte)), r = (tic >> 4) % n; return { guarda: [2, 1], mani: [[1, -7], null], davanti: ({ B, linea, dita }) => { B(5, -15, 10, 11, 4); B(5, -16, 10, 2, 1); for (let k = 0; k < n; k++) { B(6, -12 + k * 3, 1, 1, 5); B(8, -12 + k * 3, k === r ? 1 + m : 6, 1, 1); } linea(9 + m, -13 + r * 3, 12 + m, -18 + r * 3, 1, 1, 0); linea(2, -10, 9 + (m >> 1), -10 + r * 2, 2, 2, corpo.man); dita(9 + (m >> 1), -9 + r * 2); } }; };

  const STANZE = {
    oggi: {
      entra() { Object.assign(o, { x: L * .24, y: TERRA, sx: false, fa: 'cammina', t: 0, meta: L * .56, volo: null }); },
      sfondo() {
        const [cielo, nubi, monti, lontano, vicino] = scuro ? [0, 1, 1, 1, 2] : [4, 3, 3, 3, 2];
        box(0, 0, L, ALTA, cielo);
        // il sole (o la luna) sta dove sta davvero a quest'ora: a sinistra la mattina, a destra la sera
        const ora = new Date().getHours() + new Date().getMinutes() / 60, q = scuro ? .47 : Math.min(1, Math.max(0, (ora - 7) / 12));
        const sx = Math.round(14 + q * (L - 28)), sy = Math.round(38 - Math.sin(q * Math.PI) * 9);
        for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (Math.hypot(i, j) < 6.3) p(sx + i, sy + j, scuro ? (Math.hypot(i - 3, j + 2) < 5 ? cielo : 4) : Math.hypot(i, j) > 5.3 ? 2 : 6);
        if (!scuro) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + (tic >> 4) * .2; for (const r of [8, 9]) p(sx + Math.cos(a) * r, sy + Math.sin(a) * r, 2); }
        if (scuro) for (let i = 0; i < 20; i++) p(caso(i) * L, 20 + caso(i + 50) * 24, (tic >> 3) + i & 3 ? 3 : 6);
        const d = tic / 9; nube(((L * .3 + d) % (L + 40)) - 20, 22, nubi); nube(((L * .9 + d * .7) % (L + 40)) - 20, 29, nubi);
        for (let x = 0; x < L; x++) { const y = Math.round(50 - Math.abs((x + 12) % 46 - 23) * .55 + 3); box(x, y, 1, 30, monti); if (y < 44) box(x, y, 1, 2 + x % 2, scuro ? 3 : 4); } // i monti con la neve
        for (let x = 0; x < L; x++) box(x, Math.round(52 - 3 * Math.sin(x * .05 + 1) - 1.5 * Math.sin(x * .13)), 1, 20, lontano);
        const m = scuro ? { m: 2, l: 6 } : { m: 1, l: 4 }; // l'osservatorio sulla collina
        figura(OSSERVATORIO, Math.round(L * .67), 39, m);
        for (let x = 0; x < L; x++) box(x, Math.round(59 - 2 * Math.sin(x * .07 + 3)), 1, 15, vicino);
        if (!scuro) for (let k = 0; k < 3; k++) { const x = (L * 1.2 - tic * .5 - k * 9 + 9999 * L) % (L * 1.3), y = 25 + k * 3 + Math.sin(tic * .1 + k) * 2, a = tic + k * 2 >> 2 & 1; p(x, y, 1); p(x - 1, y - a, 1); p(x + 1, y - a, 1); p(x - 2, y - a * 2 + 1 - a, 1); p(x + 2, y - a * 2 + 1 - a, 1); } // le rondini
        alloro(Math.round(L * .03), TERRA, 1, 3, 21); alloro(Math.round(L * .89), TERRA, 1, 3, 23);
        const s = Math.round(L * .34), ferro = scuro ? 3 : 0; // panchina e lampione
        box(s, TERRA - 6, 17, 2, ferro); box(s, TERRA - 11, 17, 2, ferro); box(s, TERRA - 8, 17, 1, ferro); box(s + 1, TERRA - 4, 2, 4, ferro); box(s + 14, TERRA - 4, 2, 4, ferro);
        const l = Math.round(L * .22), palo = scuro ? 3 : 0; box(l, TERRA - 30, 2, 30, palo); box(l - 1, TERRA - 2, 4, 2, palo); box(l - 2, TERRA - 36, 6, 6, palo); box(l - 1, TERRA - 35, 4, 4, scuro ? 6 : 4); box(l - 3, TERRA - 37, 8, 1, palo);
        box(0, TERRA, L, 3, scuro ? 1 : 1); for (let x = 3; x < L; x += 9) box(x, TERRA + 1, 4, 1, 3); sfuma(TERRA + 3, scuro ? 1 : 2); // la strada, poi il prato
        for (let k = 0; k < 10; k++) { const x = Math.round(L * .06 + ((k * 3 + 5) % 10) * L * .095), su = k < dati.fatte; box(x, TERRA - (su ? 7 : 3), 1, su ? 7 : 3, scuro ? 3 : 1); if (su) { box(x - 2, TERRA - 10, 5, 3, 5); box(x - 1, TERRA - 11, 3, 5, 5); p(x, TERRA - 9, 6); p(x + 1, TERRA - 4, 3); } else p(x + 1, TERRA - 3, 3); } // ogni task fatta oggi è un germoglio che fiorisce
        const fx = L * .5 + Math.sin(tic * .05) * L * .3, fy = 46 + Math.sin(tic * .17) * 6; if (tic & 2) { box(fx - 2, fy - 1, 2, 3, 6); box(fx + 1, fy - 1, 2, 3, 6); } else { box(fx - 1, fy - 1, 1, 3, 6); box(fx + 1, fy - 1, 1, 3, 6); } p(fx, fy, 0); // la farfalla
      },
      agisci() {
        const panca = L * .34 + 8; // la salta quando ci arriva
        if (inVolo()) return SALTO;
        if (o.fa === 'scrive') { if (--o.t < 0) { o.fa = 'cammina'; o.meta = 12 + Math.random() * (L - 24); o.sx = o.meta < o.x; salta(o.x, TERRA, 7, 8); } return scrive(); }
        if (festa) { festa = 0; salta(o.x, TERRA, 12, 13); return SALTO; }
        const verso = o.meta > o.x ? 1 : -1; o.sx = verso < 0;
        const davanti = (panca - o.x) * verso;
        if (davanti > 15 && davanti < 18 && (o.meta - panca) * verso > 0) { salta(panca + verso * 17, TERRA, 13, 15); return SALTO; }
        if (Math.abs(o.meta - o.x) < 2) { o.fa = 'scrive'; o.t = 46 + Math.random() * 30; return scrive(); }
        o.x += verso; o.y = TERRA - (tic >> 1 & 1); // cammina saltellando
        const k = tic >> 1 & 3, b = [4, 0, -4, 0][k];
        return { gambe: 'passo' + 'ABCD'[k], mani: [[-6 - b, -8], [4 + b, -8]] };
      },
      fermo: scrive,
    },
    corsi: {
      entra() { Object.assign(o, { x: Math.round(L * .5) - 25, y: TERRA, sx: false, volo: null, t: 90 }); },
      sfondo() {
        const m = Math.round(L * .5), [piano, ombra] = scuro ? [3, 2] : [2, 1];
        box(0, 0, L, ALTA, tenui()[0]);
        scaffale(-2, m - 38, 35, TERRA, 1); scaffale(m + 40, L - m - 38, 35, TERRA, 4); globo(m - 53, 35); uccellino(m + 46, 35);
        lampada(m - 4, 5, true);
        quadretto(m + 14, 21, (x, y) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i, j) < 3.6) p(x + 7 + i, y + 5 + j, 6); for (let i = -6; i <= 6; i++) p(x + 7 + i, y + 5 - Math.round(i / 3), scuro ? 3 : 1); });
        box(0, TERRA, L, 1, ombra); box(0, TERRA + 1, L, ALTA, tenui()[1]); sfuma(TERRA + 2, tenui()[1]);
        box(m - 32, TERRA - 6, 14, 2, ombra); box(m - 32, TERRA - 19, 2, 14, ombra); box(m - 31, TERRA - 4, 2, 4, ombra); box(m - 21, TERRA - 4, 2, 4, ombra); // la sedia
        this.scrivania = () => {
          const d = m - 17, t = TERRA - 15; // il tavolo visto un po' dall'alto, così la tastiera si vede tutta
          box(d, t, 54, 8, piano); box(d, t + 8, 54, 2, ombra); box(d + 3, t + 10, 3, 5, ombra); box(d + 48, t + 10, 3, 5, ombra);
          const cx = d + 27, cy = t - 19, aperto = dati.corso;
          box(cx + 9, t - 1, 8, 4, 0); box(cx + 5, t + 2, 16, 2, 0); box(cx, cy, 26, 19, 0); box(cx + 1, cy + 1, 24, 17, scuro ? 2 : 3); box(cx + 2, cy + 2, 22, 14, 0); p(cx + 21, cy + 17, aperto ? 6 : 5); p(cx + 22, cy + 17, aperto ? 6 : 5);
          const s = aperto && { Matematica: 'matematica', 'Fisica classica': 'classica', 'Fisica moderna': 'moderna', 'Astrofisica e cosmologia': 'astro', Informatica: 'informatica', 'Tesi e tirocinio': 'tesi' }[aperto.categoria];
          const battute = tic >> 2;
          if (o.testo && tic < o.finoA) { const t = o.testo.slice(-10); scritta(t.slice(0, 5), cx + 3, cy + 3, 4); scritta(t.slice(5), cx + 3, cy + 10, 4); if (tic & 4) box(cx + 3 + (t.length % 5) * 4, cy + (t.length < 5 ? 3 : 10), 1, 5, 6); } else { // quello che scrivi nei campi compare sullo schermo
          const largo = s ? 7 : 18, x0 = cx + (s ? 15 : 4); if (s) segno(s, cx + 3, cy + 8 - (SEGNI[s].length >> 1), 6); // il simbolo del corso aperto
          const g = Math.floor(battute / largo); // ogni battuta sulla tastiera è un segno in più sullo schermo
          for (let r = 0; r < 5; r++) { const n = g + r, fine = 3 + Math.floor(caso(n) * (largo - 3)), w = r === 4 ? battute % largo : fine; for (let i = 0; i < w; i++) if ((i + n) % 5) p(x0 + i, cy + 3 + r * 2, r === 4 ? 4 : 3); if (r === 4 && tic & 4) p(x0 + w, cy + 11, 6); }
          if (s) { box(cx + 3, cy + 14, 20, 1, 1); box(cx + 3, cy + 14, Math.round(20 * dati.corso.fatte), 1, 6); } } // le task fatte del corso
          const kx = d + 3, ky = t; box(kx - 1, ky, 23, 8, 0); box(kx, ky + 1, 21, 6, scuro ? 1 : 1); // la tastiera, con i tasti
          for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) box(kx + 1 + i * 3 - (r === 1 ? 1 : 0), ky + 1 + r * 2, 2, 1, 4);
          const tasto = Math.floor(caso(battute) * 7); box(kx + 1 + tasto * 3, ky + 1 + battute % 3 * 2, 2, 1, 6);
          const f = tic % 12 / 12; figura(LETTERE[tic < o.finoA && LETTERE[o.testo.at(-1)] ? o.testo.at(-1) : 'STUDIAMO'[Math.floor(tic / 12) % 8]], kx + 14 + f * 12, ky - 5 - Math.sin(f * Math.PI) * 12, { '#': scuro ? 6 : 1 }); // le lettere volano verso lo schermo
        };
      },
      agisci() { o.x = Math.round(L * .5) - 25; if (inVolo()) return { gambe: 'seduto', mani: [[-9, -20], [7, -21]] }; o.y = TERRA; if (festa) { festa = 0; salta(o.x, TERRA, 5, 8); } return this.fermo(); },
      fermo() { const b = tic >> 2 & 1, k = Math.floor(caso(tic >> 2) * 4); return { gambe: 'seduto', digita: true, guarda: tic % 40 < 12 ? [2, 1] : [2, 0], mani: [[21 + k, -16 - (b ? 0 : 3)], [12 + k, -13 - (b ? 3 : 0)]] }; },
    },
    timer: {
      stato() { return !timer ? 'pronto' : document.getElementById('t-vivo').dataset.fase === 'pausa' ? 'pausa' : 'studio'; },
      entra() { const m = Math.round(L / 2), pausa = this.stato() === 'pausa', studio = this.stato() === 'studio'; Object.assign(o, { x: pausa || studio ? m : 29, y: studio ? SEDUTA : TERRA, sx: false, volo: null, t: studio ? 150 : 20, fa: '', prende: 0, legge: 0 }); },
      sfondo() {
        const m = Math.round(L / 2), [piano, ombra] = scuro ? [3, 2] : [2, 1], stato = this.stato();
        box(0, 0, L, ALTA, tenui()[0]);
        scaffale(-2, 21, 28, TERRA, 3); scaffale(L - 18, 20, 36, TERRA, 6); uccellino(L - 13, 36);
        // il cartello dice sempre che cosa sta succedendo
        const parola = { studio: 'STUDIO', pausa: 'PAUSA', pronto: { '40+5+40+10': '40+10', libero: 'LIBERO' }[modalitaScelta] || modalitaScelta }[stato], w = parola.length * 4 + 4, x = 21; box(x + 3, 18, 1, 4, ombra); box(x + w - 3, 18, 1, 4, ombra);
        const [carta, inch] = stato === 'pausa' ? [5, 4] : stato === 'studio' ? (scuro ? [3, 0] : [1, 4]) : (scuro ? [1, 4] : [3, 0]); box(x, 22, w + 1, 11, 0); box(x + 1, 23, w - 1, 9, carta); scritta(parola, x + 3, 25, inch);
        const h = new Date(), ox = m + 24, oy = 27; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const r = Math.hypot(i, j); if (r < 7.4) p(ox + i, oy + j, r > 5.6 ? (scuro ? 3 : 1) : 4); } // da fermo segna l'ora vera, con il timer si riempie come la barra sotto
        if (stato !== 'pronto') { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (Math.hypot(i, j) < 5.6 && (Math.atan2(i, -j) + Math.PI * 2) % (Math.PI * 2) <= dati.fase * Math.PI * 2) p(ox + i, oy + j, stato === 'pausa' ? 5 : 2); } else
        for (const [a, l] of [[(h.getHours() % 12 + h.getMinutes() / 60) / 6 * Math.PI, 3], [h.getMinutes() / 30 * Math.PI, 5]]) for (let k = 0; k <= l; k++) p(ox + Math.sin(a) * k, oy - Math.cos(a) * k, 0);
        box(0, TERRA, L, 1, ombra); box(0, TERRA + 1, L, ALTA, tenui()[1]); sfuma(TERRA + 2, tenui()[1]);
        if (stato === 'pausa') { // la poltrona, il tavolino e la pianta
          box(m - 14, TERRA - 26, 27, 25, 0); box(m - 13, TERRA - 25, 25, 23, scuro ? 1 : 2); box(m - 10, TERRA - 23, 19, 13, scuro ? 2 : 3); box(m - 13, TERRA - 8, 25, 6, scuro ? 1 : 2); box(m - 12, TERRA - 1, 4, 1, 0); box(m + 7, TERRA - 1, 4, 1, 0);
          box(m + 20, TERRA - 11, 15, 2, piano); box(m + 27, TERRA - 9, 2, 8, ombra); box(m + 24, TERRA - 1, 8, 1, ombra); box(m + 21, TERRA - 14, 12, 3, 0); box(m + 22, TERRA - 13, 11, 1, 4);
          pianta(m - 32, TERRA);
        } else { box(m - 9, TERRA - 25, 18, 14, ombra); box(m - 7, TERRA - 23, 14, 10, piano); } // lo schienale della sedia
      },
      // la scrivania vista di fronte: libro aperto, lampada e una pila che cresce con i blocchi di studio di oggi
      scrivania(giro, penna) {
        const m = Math.round(L / 2), t = TERRA - 15, [piano, ombra] = scuro ? [3, 2] : [2, 1], [dorso, riga] = scuro ? [1, 2] : [1, 2];
        box(m - 29, t, 58, 7, 0); box(m - 28, t + 1, 56, 5, piano); box(m - 28, t + 6, 56, 2, ombra); box(m - 12, t + 8, 24, 4, scuro ? 1 : 0); box(m - 26, t + 8, 14, 7, ombra); box(m + 12, t + 8, 14, 7, ombra); box(m - 21, t + 10, 4, 1, 4); box(m + 17, t + 10, 4, 1, 4);
        box(m - 13, t - 2, 27, 8, 0); box(m - 12, t - 2, 25, 7, dorso); box(m - 11, t - 3, 11, 7, 4); box(m + 1, t - 3, 11, 7, 4); box(m, t - 2, 1, 7, 0); // il libro
        for (let r = 0; r < 3; r++) { box(m - 10, t - 2 + r * 2, r === 2 ? 5 : 9, 1, riga); box(m + 2, t - 2 + r * 2, r === 1 ? 6 : 9, 1, riga); }
        if (giro >= 0) { const a = Math.cos(giro * Math.PI) * 11, su = Math.sin(giro * Math.PI) * 7, n = Math.max(1, Math.round(Math.abs(a))); for (let k = 0; k <= n; k++) { const x = m + Math.sign(a) * k, y = t - 3 - su * k / n; box(x, y, 1, 7, 4); p(x, y - 1, 0); if (k === n) box(x + Math.sign(a), y - 1, 1, 8, 0); } }
        for (let k = 0; k < Math.min(4, dati.blocchi); k++) { box(m - 27, t - 3 - k * 3, 12, 4, 0); box(m - 26 + k % 2, t - 2 - k * 3, 10 - k % 2, 2, k % 2 ? 4 : k === 2 ? 5 : scuro ? 2 : 1); }
        box(m + 19, t, 7, 2, 0); box(m + 22, t - 10, 1, 10, scuro ? 4 : 0); box(m + 16, t - 13, 9, 1, scuro ? 4 : 0); box(m + 15, t - 12, 10, 3, 5); box(m + 14, t - 9, 11, 1, scuro ? 4 : 0); box(m + 16, t - 8, 7, 1, 6); // la lampada, accesa
        const mano = (x, y) => { box(x - 1, y - 1, 5, 4, 0); box(x, y, 3, 2, corpo.s); }, via = o.x !== m || o.y !== SEDUTA; if (via) return;
        for (const [a, b] of [[m - 8, m - 13], [m + 6, m + 11]]) if (penna === undefined || a < m) for (const [g, c] of [[1, 0], [0, corpo.man]]) for (let q = 0; q <= 8; q++) box(a + (b - a) * q / 8 - g, t - 7 + q / 8 * 6 - g, 3 + g * 2, 2 + g * 2, c);
        mano(m - 13, t);
        if (penna === undefined) mano(m + 11, t); else { const px = m + 3 + penna % 6, py = t - 2 + (penna >> 3) % 3 * 2; for (const [g, c] of [[1, 0], [0, corpo.man]]) for (let q = 0; q <= 8; q++) box(m + 6 + (px + 2 - m - 6) * q / 8 - g, t - 7 + (py - t + 7) * q / 8 - g, 3 + g * 2, 2 + g * 2, c); mano(px + 1, py); for (let k = 0; k < 6; k++) p(px + k, py + 1 - k, k ? 5 : 0); }
      },
      agisci() {
        const stato = this.stato(), m = Math.round(L / 2), posto = [m, stato === 'studio' ? SEDUTA : TERRA];
        if (inVolo()) return o.fa === 'libro' || stato === 'pronto' ? { ...SALTO, ...sottoBraccio, gambe: 'salto' } : SALTO;
        if (stato === 'pausa') { o.fa = ''; if (o.x !== m || o.y !== TERRA) { salta(m, TERRA, 9, 12); return SALTO; } o.sx = false; return this.sorseggia(); }
        if (stato === 'pronto') { // aspetta: va di qua e di là con il libro sotto il braccio, davanti alla scrivania
          if (o.y !== TERRA) { salta(29, TERRA, 9, 12); return SALTO; }
          if (--o.t < 0 || festa) { festa = 0; o.t = 26; salta(o.x > m ? 29 : L - 28, TERRA, 26, 20); }
          return sottoBraccio;
        }
        if (o.fa === 'scaffale') { if (o.x !== 29) { salta(29, TERRA, 9, 12); return SALTO; } o.sx = true; if (++o.prende < 14) return { sx: true, mani: [[-6, -8], [8, -17 + (o.prende >> 2 & 1)]] }; o.fa = 'libro'; o.sx = false; }
        if (o.x !== m || o.y !== SEDUTA) { salta(...posto, 9, 13); return o.fa === 'libro' ? { ...SALTO, ...sottoBraccio, gambe: 'salto' } : SALTO; }
        o.fa = ''; o.sx = false; o.prende = 0;
        if (festa) { festa = 0; salta(...posto, 7, 9); return SALTO; }
        if (--o.t < 0) { o.t = 170 + Math.random() * 60; o.fa = 'scaffale'; salta(29, TERRA, 9, 13); return SALTO; } // ogni tanto rimbalza allo scaffale a prendere un libro
        return this.studia();
      },
      studia() { // legge riga per riga, gira la pagina, poi prende appunti
        const k = o.legge = ((o.legge || 0) + 1) % 78, giro = k >= 30 && k < 40 ? (k - 30) / 9 : -1, penna = k >= 44 ? k - 44 : undefined;
        return { alTavolo: [giro, penna], guarda: [penna !== undefined ? 1 : (k >> 3) % 2, 1], giu: 1, mani: [null, null] };
      },
      sorseggia() { // beve un sorso ogni tanto; sale il fumo
        const k = tic % 64, su = k > 44 ? Math.min(4, k - 44, 63 - k) : 0, i = 5 - (su >> 1);
        return { gambe: 'seduto', chiusi: su > 2 || k < 16, mani: [[1, -9 - su], null], davanti: (a) => { a.linea(1, -15, i, -11 - su, 2, 2, corpo.man); tazza(a, i, -15 - su); }, fuma: su < 2 && [i + 4, -18 - su] };
      },
      fermo() { return this.stato() === 'pausa' ? this.sorseggia() : this.stato() === 'studio' ? { alTavolo: [-1, undefined], guarda: [0, 1], giu: 1, mani: [null, null] } : sottoBraccio; },
    },
    grafici: {
      cima: (x) => Math.round(66 - 5 * Math.exp(-(((x - L * .3) / (L * .24)) ** 2))),
      entra() { const x = Math.round(L * .2); Object.assign(o, { x, y: this.cima(x), sx: false, volo: null, t: 60 }); },
      sfondo() {
        box(0, 0, L, ALTA, 0);
        for (let i = 0; i < 46; i++) { const x = caso(i) * L, y = 18 + caso(i + 90) * 42, b = (tic >> 2) + i * 5 & 15; p(x, y, b < 2 ? 4 : i % 3 ? 2 : i % 2 ? 3 : 6); if (i % 9 === 0 && b < 6) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p(x + a, y + c, 3); }
        const gx = Math.round(L * .72), gy = 36, arriva = Math.max(0, 8 - (tic - (o.cambiato ?? -99))), dy = -arriva * 4; // «Ultimamente» la luna, «Magistrale» il pianeta, «In tutto» la galassia
        if (dati.insieme === 'In tutto') galassia((x, y, c) => { if (c > 0) p(x, y + dy, c); }, gx, gy, 27, 13, tic * .05, 0);
        else if (dati.insieme === 'Ultimamente') { for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) if (Math.hypot(i, j) < 12.4) p(gx + i, gy + j + dy, Math.hypot(i + 4, j + 3) > 12 ? 2 : 4); for (const [i, j, w] of [[-5, -5, 4], [3, -2, 3], [-3, 4, 5], [5, 5, 2], [1, -8, 2], [-8, 1, 2]]) { box(gx + i, gy + j + dy, w, w - 1, 3); box(gx + i, gy + j + dy, w, 1, 2); } }
        else { for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) if (Math.hypot(i, j) < 11.4) p(gx + i, gy + j + dy, Math.hypot(i + 4, j + 3) > 12 ? 2 : (j + 20 + (i >> 3)) % 6 < 2 ? 3 : 5); for (let a = 0; a < 200; a++) { const u = a / 100 * Math.PI, i = Math.cos(u) * 21, j = Math.sin(u) * 5; if (j > 0 || Math.abs(i) > 11.5) { p(gx + i, gy + j - i * .25 + dy, 4); p(gx + i * .9, gy + j * .8 - i * .23 + dy, 2); } } }
        if (tic < (o.segnoFino || 0)) { const g = SEGNI[o.segno]; segno(o.segno, Math.round(L * .46) - (g[0].length >> 1), 30, tic & 8 ? 6 : 4); } // la materia toccata si accende come una costellazione
        const orsa = [[0, 0], [6, 2], [11, 1], [16, 3], [17, 7], [25, 6], [25, 2]], ax = Math.round(L * .7), ay = 54; orsa.forEach(([x, y], i) => { const [a, b] = orsa[i + 1] || orsa[3]; for (let k = 0; k <= 8; k += 1) if (k & 1) p(ax + x + (a - x) * k / 8, ay + y + (b - y) * k / 8, 2); }); orsa.forEach(([x, y]) => { p(ax + x, ay + y, 4); p(ax + x + 1, ay + y, 4); }); // l'Orsa maggiore
        const s = tic % 150; if (s < 14) for (let i = 0; i < 10; i++) p(L * .3 + s * 4 - i * 2, 20 + s * 1.4 - i * .7, i < 3 ? 4 : i < 6 ? 6 : 3); // la stella cadente
        for (let x = 0; x < L; x++) { const y = this.cima(x); box(x, y, 1, ALTA - y, 1); p(x, y, 2); if (x % 5 === 0) box(x, y - 1 - x % 2, 1, 2, 2); }
        sfuma(TERRA + 2, 1);
        const t = Math.round(L * .2) + 13, y = this.cima(t + 4); // il telescopio, con l'oculare all'altezza degli occhiali
        for (let k = 0; k < 15; k++) { p(t + 6 - k * .45, y - 15 + k, 3); p(t + 6 + k * .45, y - 15 + k, 3); } box(t + 5, y - 16, 3, 3, 3);
        for (let i = 0; i < 19; i++) box(t - 5 + i, y - 16 - (i >> 1), 1, i > 14 ? 7 : i > 2 ? 5 : 3, i > 14 ? 5 : i === 8 ? 2 : 4);
        alloro(Math.round(L * -.03), this.cima(3) + 1, 2, 3, 22);
        for (let k = 0; k < 5; k++) if ((tic >> 3) + k * 3 & 3) p(L * (.4 + k * .13) + Math.sin(tic * .06 + k * 2) * 5, 60 + Math.cos(tic * .05 + k) * 3, 6); // le lucciole
      },
      agisci() {
        const x = Math.round(L * .2), y = this.cima(x);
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
    prato(metti, 0, H, 4);
    c.putImageData(img, 0, 0);
    app.style.setProperty('--sotto', `url(${t.toDataURL()})`); app.style.setProperty('--sotto-l', `${L * PUNTO}px ${H * PUNTO}px`); app.style.setProperty('--sotto-y', ALTA * PUNTO + 'px');
  }

  let stanza = '';
  function quadro(statico) {
    const nome = scheda, st = STANZE[nome];
    if (nome !== stanza) { stanza = nome; leggiToni(); festa = 0; st.entra(); }
    if (statico || tic % 12 === 0) rileggi();
    dove = buf; st.sfondo();
    const posa = { ...(statico ? st.fermo() : st.agisci()) };
    if (tic < o.occhiata && !posa.chiusi) posa.guarda = [o.sx ? 2 - o.lato : o.lato, 1]; // guarda giù, verso quello che hai toccato
    if (posa.digita) { // il corpo sta dietro al tavolo, le mani sopra la tastiera
      omino(o.x, o.y, { sx: false, ...posa, mani: [null, null] }); st.scrivania();
      for (const [k, [i, j]] of posa.mani.entries()) { // prima il braccio lontano, poi quello vicino
        const x0 = o.x + (k ? 1 : 3), y0 = o.y - (k ? 13 : 15), x = o.x + i, y = o.y + j;
        for (const [g, c] of [[1, 0], [0, corpo.man]]) for (let q = 0; q <= 16; q++) box(x0 + (x - x0) * q / 16 - g, y0 + (y - y0) * q / 16 - g, 3 + g * 2, 2 + g * 2, c);
        box(x - 1, y - 1, 6, 4, 0); box(x, y, 4, 2, corpo.s);
      }
    } else if (nome === 'timer' && st.stato() !== 'pausa') { // dietro alla scrivania se studia, davanti se è in giro
      const seduto = o.y === SEDUTA && !o.volo; if (seduto) omino(o.x, o.y, { sx: false, ...posa });
      st.scrivania(...(posa.alTavolo || [-1])); if (!seduto) omino(o.x, o.y, { sx: o.sx, ...posa });
    } else omino(o.x, o.y, { sx: o.sx, ...posa });
    if (posa.fuma) fumo(o.x + posa.fuma[0] - 1, o.y + posa.fuma[1], scuro ? 4 : 1);
    const c = tela.getContext('2d'), img = c.createImageData(L, ALTA);
    for (let i = 0, q = 0; i < buf.length; i++, q += 4) { const t = toni[buf[i]]; img.data[q] = t[0]; img.data[q + 1] = t[1]; img.data[q + 2] = t[2]; img.data[q + 3] = 255; }
    c.putImageData(img, 0, 0);
    if (statico || tic % 3 === 0) disegnaLogo();
  }
  function leggiToni() {
    const s = getComputedStyle(document.documentElement);
    toni = [0, 1, 2, 3, 4, 5, 6].map((i) => { const n = parseInt(s.getPropertyValue('--t' + i).trim().slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; });
    scuro = s.getPropertyValue('--notte').trim() === '1';
    vesti(); sotto();
  }
  function misura() {
    const l = Math.ceil(app.clientWidth / PUNTO) || 125;
    if (buf && l === L) return; // è cambiata solo l'altezza della pagina
    L = l; tela.width = L; tela.height = ALTA; tela.style.width = L * PUNTO + 'px'; buf = new Uint8Array(L * ALTA); strato = new Uint8Array(L * ALTA); stanza = ''; quadro(true);
  }

  // ---- i legami con le sezioni sotto
  let toccato = null, siVede = true;
  app.addEventListener('pointerdown', (e) => {
    toccato = e.target.closest('li, button, .corso, .attr div') || e.target;
    if (e.target.closest('nav, header')) return;
    o.lato = e.clientX - app.getBoundingClientRect().left < app.clientWidth / 2 ? 0 : 2; o.occhiata = tic + 14;
    const riga = scheda === 'grafici' && e.target.closest('.attr div'), k = riga && riga.querySelector('.area').getAttribute('style').match(/--(\w+)\)/);
    if (k) { o.segno = { mat: 'matematica', cla: 'classica', mod: 'moderna', astro: 'astro', inf: 'informatica', tes: 'tesi' }[k[1]]; o.segnoFino = o.segno ? tic + 40 : 0; if (calmo.matches) quadro(true); }
  }, true);
  app.addEventListener('click', () => { rileggi(); if (calmo.matches) quadro(true); });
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
  const tema = () => { leggiToni(); quadro(true); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', tema);
  new MutationObserver(tema).observe(document.documentElement, { attributeFilter: ['data-tema'] });
  new IntersectionObserver(([e]) => { siVede = e.isIntersecting; }).observe(tela);
  setInterval(() => { if (!siVede || document.hidden || calmo.matches) return; tic++; quadro(false); }, 83);
}
