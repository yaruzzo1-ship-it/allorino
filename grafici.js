// Schermata Grafici: la scheda del giocatore (livello, XP, serie, un livello per categoria) e i quattro grafici di Notion.
function iniziaGrafici() {}

function disegnaGrafici() {
  const radice = $('s-grafici');
  const g = giocatore(grafici && grafici.stato, minutiDiOggi(), vista() && vista().oggi);
  const blocchi = (pieni, tot, cls = '') => h('div', { class: cls }, Array.from({ length: tot }, (_, i) => h('i', { class: i < pieni ? 'p' : '' })));
  const oreCat = (grafici && grafici.stato && grafici.stato.ore_categoria) || {};
  const attr = Object.keys(COLORE_CAT).map((nome) => {
    const min = (oreCat[nome] || 0) * 60, l = livelloDa(min);
    const mancano = Math.ceil((60 * ORE_PER_LIVELLO * (l.livello + 1) ** 2 - min) / 60); // ore al prossimo livello della categoria
    return h('div', { title: `Mancano ${mancano} ore al livello ${l.livello + 1} di ${nome}` }, h('i', { class: 'area', style: `background:var(${COLORE_CAT[nome]})` }), nome, h('em', { style: `color:var(${COLORE_CAT[nome]})` }, `LV ${l.livello}`),
      h('span', { class: 'mini', style: `--c:var(${COLORE_CAT[nome]})` }, Array.from({ length: 6 }, (_, i) => h('i', { class: i < Math.round(l.progresso * 6) ? 'p' : '' }))),
      h('small', { class: 'manca' }, `-${mancano} h`));
  });
  const oggiMin = minutiDiOggi();
  const v = vista(), perGiorno = (grafici && grafici.stato && grafici.stato.minuti_per_giorno) || {};
  const settimana = v ? minutiDal(lunediDi(v.oggi), v.oggi, v.sessioni, perGiorno) : 0, mese = v ? minutiDal(primoDelMese(v.oggi), v.oggi, v.sessioni, perGiorno) : 0;
  // un insieme di grafici alla volta: «Ultimamente» (gli ultimi 30 giorni), «Magistrale» (solo i corsi della magistrale) o «In tutto» (tutti i dati); così si caricano meno immagini
  const insieme = carica('insieme', 'Magistrale');
  const didascalie = (grafici && grafici.didascalie) || [];
  const mostrati = grafici ? grafici.immagini.map((src, i) => ({ src, nome: didascalie[i] || '' })).filter((x) => !didascalie.some(Boolean) || x.nome.startsWith(insieme + ':')) : [];
  const pulsanti = h('div', { class: 'insiemi', role: 'group', 'aria-label': 'Quali grafici vedere' }, ['Ultimamente', 'Magistrale', 'In tutto'].map((nome) => h('button', { type: 'button', 'aria-pressed': nome === insieme,
    onclick: () => { salva('insieme', nome); disegnaGrafici(); } }, nome)));
  const totaleOre = grafici && grafici.stato ? Math.round((grafici.stato.minuti_fino_a_ieri + oggiMin) / 60) : 0;
  radice.replaceChildren(
    h('div', { class: 'hud' },
      h('div', { class: 'alto' },
        h('div', { class: 'medaglia' }, icona('<svg aria-hidden="true"><use href="#esa"/></svg>'), h('b', {}, g.livello)),
        h('div', {}, h('div', { class: 'titolo' }, g.titolo),
          h('div', { class: 'sotto' }, h('span', { class: 'px' }, `${totaleOre} ore`), ' di studio in tutto'),
          h('div', { class: 'sotto tempi' }, h('span', {}, 'Oggi ', h('b', { class: 'px' }, ore(oggiMin))), h('span', {}, 'Questa settimana ', h('b', { class: 'px' }, ore(settimana))),
            h('span', {}, 'Questo mese ', h('b', { class: 'px' }, ore(mese))))),
        v && v.curriculum ? h('a', { class: 'cv', href: v.curriculum, target: '_blank', rel: 'noopener', 'aria-label': 'Apri il curriculum' }, icona(CURRICULUM), 'CV') : null), // il collegamento arriva dallo script, come quelli di Drive: nel codice non c'è
      blocchi(Math.round(g.progresso * 24), 24, 'xp'),
      h('div', { class: 'xpnum' }, h('span', {}, `XP ${g.xp} su ${g.xpProssimo}`), h('span', {}, `Mancano ${Math.max(0, Math.ceil((g.xpProssimo - g.xp) / 60))} ore al livello ${g.livello + 1}`)),
      h('div', { class: 'serie' }, icona('<svg aria-hidden="true"><use href="#fiamma"/></svg>'), h('b', {}, g.serie), h('span', {}, 'giorni di fila', h('br'), `record ${g.record}`)),
      h('div', { class: 'attr' }, attr)),
    pulsanti,
    grafici && grafici.immagini.length && !mostrati.length
      ? h('p', { class: 'vuoto' }, `Per «${insieme}» non ci sono ancora grafici: arrivano al prossimo aggiornamento.`)
      : grafici && grafici.immagini.length
      ? h('div', {}, mostrati.map((x, i) => h('img', { class: 'grafico', src: x.src, alt: x.nome || `Grafico ${i + 1}`, loading: 'lazy', decoding: 'async', tabindex: 0, onclick: () => ingrandisci(x.src) })),
        h('p', { class: 'tenue', style: 'margin:8px 2px' }, `Aggiornati il ${grafici.aggiornati}`),
        insieme === 'Ultimamente' ? null : h('p', { class: 'nota-g' }, 'La linea tratto-puntata indica che da quel giorno sono tornato a stare attento al timer di studio.'))
      : h('p', { class: 'vuoto' }, grafici && grafici.stato ? 'Non ci sono ancora grafici.' : 'I grafici arrivano dopo il primo aggiornamento.'));
}
