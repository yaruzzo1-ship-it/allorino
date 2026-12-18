"""I quattro grafici in PNG, nello stile dei grafici di Notion (sfondo scuro), con barre di errore sulle medie.

Le medie contano solo i giorni in cui il corso è stato studiato. Il codice di stile viene da anteprima/grafici_esempio.py.
"""
import math
import textwrap
from datetime import date, timedelta
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.dates as mdates  # noqa: E402
import matplotlib.pyplot as plt  # noqa: E402
import matplotlib.ticker  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib.colors import LinearSegmentedColormap, to_rgb  # noqa: E402
from matplotlib.patches import Rectangle  # noqa: E402

from dati import giorni_di_studio, media_sem, minuti_per_ora, raggruppa_sessioni, valide  # noqa: E402

BG, TEXT, MUTED, GRID = "#171717", "#f1ede4", "#8d8a83", "#2a2927"
ORO, ROSA, GRIGIO = "#f0b63a", "#ff7a90", "#9c9c9c"
plt.rcParams.update({"font.family": "DejaVu Sans", "text.color": TEXT, "xtick.color": MUTED, "ytick.color": MUTED,
                     "axes.edgecolor": GRID, "savefig.facecolor": BG})
SERIF = {"family": "DejaVu Serif", "weight": "bold"}
GIORNI = ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"]
MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"]
CATEGORIE = {"Matematica": "#5b9bff", "Fisica classica": "#4cc38a", "Fisica moderna": "#a78bfa",
             "Astrofisica e cosmologia": "#ff9f43", "Informatica": "#f472b6", "Tesi e tirocinio": "#c4d65a"}
GIALLO = "#ffd400"  # la linea «oggi» e il contorno delle due immagini riassuntive
GIALLO_TRIENNALE = "#ffc933"  # i corsi della triennale: nome giallo e in corsivo, riga con uno sfondo giallo appena visibile
SFONDO_TRIENNALE = 0.07  # quanto è visibile quello sfondo (0-1)
TRIENNALI: set[str] = set()  # lo imposta disegna()
TRIENNALE_FINE = date(2026, 12, 10)  # il grafico della triennale finisce qui
TESTA = 1.9  # pollici sopra il grafico: titolo, sottotitolo, legenda


def virgola(x, d=1):
    return f"{x:.{d}f}".replace(".", ",")


def corto(nome):
    return "\n".join(textwrap.wrap(nome, 30))


# ------------------------------------------------------------------ dati per i grafici
def _per_categoria(corsi):
    """[(corso, categoria)] nell'ordine delle categorie e, dentro, alfabetico."""
    ordine = list(CATEGORIE)
    return sorted(corsi, key=lambda c: (ordine.index(c[1]) if c[1] in ordine else len(ordine), c[0]))


def _corsi(sessioni):
    return {(s.corso, s.categoria) for s in sessioni}


def righe_ore(sessioni):
    out = []
    for corso, cat in _per_categoria(_corsi(sessioni)):
        giorni = list(giorni_di_studio(sessioni, corso).values())
        media, errore = media_sem([m / 60 for m in giorni])
        out.append({"corso": corso, "categoria": cat, "media": media, "errore": errore, "giorni": len(giorni)})
    return out


def righe_fasce(sessioni):
    """Per corso, i minuti medi in ogni ora (24 valori) sui giorni di studio che hanno l'ora. Senza ora il corso non c'è."""
    out = []
    for corso, cat in _per_categoria(_corsi(sessioni)):
        per_giorno: dict[date, np.ndarray] = {}
        for s in sessioni:
            if s.corso != corso:
                continue
            for (g, h), m in minuti_per_ora(s).items():
                per_giorno.setdefault(g, np.zeros(24))[h] += m
        if per_giorno:
            out.append({"corso": corso, "categoria": cat, "medie": np.mean(list(per_giorno.values()), axis=0), "giorni": len(per_giorno)})
    return out


def _colori(righe):
    """Una tinta per categoria, più chiara per ogni corso in più della stessa categoria."""
    visti, out = {}, {}
    for r in righe:
        k = visti.get(r["categoria"], 0)
        visti[r["categoria"]] = k + 1
        base = np.array(to_rgb(CATEGORIE.get(r["categoria"], GRIGIO)))
        out[r["corso"]] = tuple(base + (1 - base) * min(0.18 * k, 0.7))
    return out


# ------------------------------------------------------------------ disegno
def tela(h, titolo, sotto, categorie):
    fig = plt.figure(figsize=(12, h), dpi=90, facecolor=BG)  # 1080 pixel di larghezza: leggera da caricare sul telefono
    fig.text(0.045, 1 - 0.45 / h, titolo, fontsize=21, va="bottom", **SERIF)
    fig.text(0.045, 1 - 0.78 / h, sotto, fontsize=10.5, color=MUTED, va="bottom")
    x, y = 0.045, 1.22
    for c in categorie:
        larg = 0.014 + 0.0060 * len(c)
        if x + larg > 0.96:
            x, y = 0.045, y + 0.22
        fig.patches.append(Rectangle((x, 1 - y / h), 0.009, 0.1 / h, transform=fig.transFigure, color=CATEGORIE.get(c, GRIGIO)))
        fig.text(x + 0.014, 1 - y / h, c, fontsize=9, color=TEXT, va="bottom")
        x += larg + 0.016
    return fig


def asse(fig, rect, griglia=None):
    ax = fig.add_axes(rect)
    ax.set_facecolor(BG)
    for lato in ("top", "right", "left", "bottom"):
        ax.spines[lato].set_visible(False)
    ax.tick_params(length=0, labelsize=10.5, pad=8)
    if griglia:
        ax.grid(axis=griglia, color=GRID, lw=0.9)
        ax.set_axisbelow(True)
    return ax


def posizioni(righe):
    """Una riga per corso, con più aria tra una categoria e l'altra."""
    y, out, prec = 0.0, [], None
    for r in righe:
        if prec is not None and r["categoria"] != prec:
            y += 0.55
        out.append(y)
        y, prec = y + 1, r["categoria"]
    return out


def _categorie(righe):
    return [c for c in CATEGORIE if any(r["categoria"] == c for r in righe)]


def _spazio(ys):
    return TESTA + 0.55 + 0.42 * (max(ys) + 1.4)


def _colora_etichette(ax, righe):
    """Nomi dei corsi: quelli della triennale in giallo e corsivo, con la loro riga su uno sfondo giallo molto tenue."""
    for t, r, y in zip(ax.get_yticklabels(), righe, ax.get_yticks()):
        triennale = r["corso"] in TRIENNALI
        t.set_color(GIALLO_TRIENNALE if triennale else TEXT)
        t.set_fontstyle("italic" if triennale else "normal")
        if triennale:
            ax.axhspan(y - 0.5, y + 0.5, color=GIALLO_TRIENNALE, alpha=SFONDO_TRIENNALE, lw=0, zorder=0)


def _etichette(ax, righe, ys):
    ax.set_yticks(ys, [corto(r["corso"]) for r in righe])
    _colora_etichette(ax, righe)
    ax.set_ylim(max(ys) + 0.7, -0.7)


def ore_per_corso(sessioni, out):
    righe = righe_ore(sessioni)
    ys = posizioni(righe)
    h = _spazio(ys)
    top = max(righe, key=lambda r: r["media"])
    fig = tela(h, f"{top['corso']}: {virgola(top['media'])} ore nei giorni in cui lo studi",
               "Media dei soli giorni in cui hai aperto quel corso. La barra è l'errore standard.", _categorie(righe))
    ax = asse(fig, [0.30, 0.55 / h, 0.50, 1 - (TESTA + 0.55) / h], "x")
    colori = _colori(righe)
    for r, y in zip(righe, ys):
        col = colori[r["corso"]]
        ax.hlines(y, 0, r["media"], color=col, lw=2, alpha=0.35)
        ax.errorbar(r["media"], y, xerr=r["errore"], fmt="o", color=col, ecolor=TEXT, ms=8.5, capsize=4, lw=1.5, zorder=3, mec=BG, mew=1.2)
        ax.text(1.03, y, f"{virgola(r['media'])} h su {r['giorni']} giorni", va="center", fontsize=9.5, color=MUTED, transform=ax.get_yaxis_transform())
    _etichette(ax, righe, ys)
    ax.set_xlim(0, max(4, math.ceil(max(r["media"] + r["errore"] for r in righe)) + 1))
    ax.xaxis.set_major_locator(matplotlib.ticker.MaxNLocator(integer=True))
    ax.xaxis.set_major_formatter(matplotlib.ticker.FormatStrFormatter("%d h"))
    fig.savefig(out)
    plt.close(fig)


def ore_totali_per_corso(righe, out):
    ordine = list(CATEGORIE)
    righe = sorted(righe, key=lambda r: (ordine.index(r["categoria"]) if r["categoria"] in ordine else len(ordine), r["corso"]))
    ys = posizioni(righe)
    h = _spazio(ys)
    fig = tela(h, f"{virgola(sum(r['ore'] for r in righe), 0)} ore di studio in tutto (minimo)",
               "Ore per corso. L'asterisco (*) è tempo stimato: corso senza timer, vale la media dei corsi con più ore. Gli altri corsi senza ore sono a zero.", _categorie(righe))
    ax = asse(fig, [0.30, 0.55 / h, 0.50, 1 - (TESTA + 0.55) / h], "x")
    colori = _colori(righe)
    massimo = max(r["ore"] for r in righe)
    for r, y in zip(righe, ys):
        ax.barh(y, r["ore"], height=0.62, color=colori[r["corso"]], alpha=0.4 if r["fittizio"] else 0.95)
        ax.text(r["ore"] + massimo * 0.015, y, f"{virgola(r['ore'])} h{'*' if r['fittizio'] else ''}", va="center", fontsize=9.5, color=MUTED)
    ax.set_yticks(ys, [corto(r["corso"]) + ("*" if r["fittizio"] else "") for r in righe])
    _colora_etichette(ax, righe)
    ax.set_ylim(max(ys) + 0.7, -0.7)
    ax.set_xlim(0, max(massimo * 1.15, 1))
    ax.xaxis.set_major_formatter(matplotlib.ticker.FormatStrFormatter("%d h"))
    fig.savefig(out)
    plt.close(fig)


def fasce_orarie(sessioni, out):
    righe = righe_fasce(sessioni)
    if not righe:  # nessuna sessione ha l'ora: un grafico con il solo avviso, il resto non si ferma
        fig = tela(2.6, "Fasce orarie di studio", "Nessuna sessione ha l'ora di inizio e di fine.", [])
        fig.savefig(out)
        plt.close(fig)
        return
    ys = posizioni(righe)
    alto_in = 0.36 * (max(ys) + 1)
    h = TESTA + 0.55 + alto_in + 1.9
    giorni_ora: dict[date, np.ndarray] = {}
    for s in sessioni:
        for (g, o), m in minuti_per_ora(s).items():
            giorni_ora.setdefault(g, np.zeros(24))[o] += m
    tutti = np.array(list(giorni_ora.values())) if giorni_ora else np.zeros((1, 24))
    picco = int(tutti.mean(axis=0).argmax())
    fig = tela(h, f"Studi soprattutto tra le {picco} e le {picco + 1}",
               "Minuti medi in ogni ora, sui giorni di studio di ciascun corso. Ogni riga ha il colore della sua categoria.", _categorie(righe))
    ax = fig.add_axes([0.30, (0.55 + 1.9) / h, 0.50, alto_in / h])
    ax.set_facecolor(BG)
    for lato in ax.spines.values():
        lato.set_visible(False)
    colori = _colori(righe)
    for r, y in zip(righe, ys):
        rampa = LinearSegmentedColormap.from_list("c", ["#25221a" if r["corso"] in TRIENNALI else "#201f1c", colori[r["corso"]]])
        ax.imshow(np.clip(np.array([r["medie"]]) / 40, 0, 1), aspect="auto", cmap=rampa, vmin=0, vmax=1, extent=(0, 24, y + 0.47, y - 0.47))
    ax.set_xlim(0, 24)
    ax.set_ylim(max(ys) + 0.7, -0.7)
    for x in range(25):
        ax.axvline(x, color=BG, lw=1.4)
    ax.set_yticks(ys, [corto(r["corso"]) for r in righe])
    ax.set_xticks([])
    ax.tick_params(length=0, labelsize=10, pad=8)
    _colora_etichette(ax, righe)
    for r, y in zip(righe, ys):
        ax.text(1.01, y, f"{r['giorni']} giorni", va="center", fontsize=9, color=MUTED, transform=ax.get_yaxis_transform())
    bx = asse(fig, [0.30, 0.95 / h, 0.50, 1.05 / h], "y")
    media = tutti.mean(axis=0)
    errore = [media_sem([float(x) for x in tutti[:, o]])[1] for o in range(24)]
    _media_con_errore(bx, np.arange(24) + 0.5, media, errore)
    bx.set_xlim(0, 24)
    bx.set_xticks(np.arange(24) + 0.5, [str(o) for o in range(24)], fontsize=9)
    bx.tick_params(axis="y", labelsize=9)
    bx.yaxis.set_major_formatter(matplotlib.ticker.FormatStrFormatter("%d min"))
    bx.set_xlabel("ora del giorno. In basso tutti i corsi insieme: la media con l'errore standard della media", color=MUTED, fontsize=9.5, labelpad=8)
    fig.savefig(out)
    plt.close(fig)


def _media_con_errore(ax, x, media, errore):
    """Barre della media con l'errore standard della media ben visibile: barre spente, baffo oro spesso sopra e sotto la cima.
    Dove la media è zero non c'è niente da misurare e non si disegna nulla."""
    media, errore = np.asarray(media, dtype=float), np.asarray(errore, dtype=float)
    ax.bar(x, media, 0.78, color=TEXT, alpha=0.5, zorder=2)
    pieno = media > 0
    ax.errorbar(np.asarray(x)[pieno], media[pieno], yerr=errore[pieno], fmt="none", ecolor=ORO, elinewidth=2.4, capsize=4.5, capthick=2.4, zorder=5)
    ax.set_ylim(0, float((media + errore).max()) * 1.2 or 1)


def righe_settimana(sessioni):
    """Per corso, i minuti medi in ogni giorno della settimana (7 valori, lunedì primo) sui giorni di studio di quel giorno."""
    out = []
    for corso, cat in _per_categoria(_corsi(sessioni)):
        per_giorno = giorni_di_studio(sessioni, corso)
        medie = np.zeros(7)
        for k in range(7):
            valori = [m for g, m in per_giorno.items() if g.weekday() == k]
            medie[k] = float(np.mean(valori)) if valori else 0.0
        out.append({"corso": corso, "categoria": cat, "medie": medie, "giorni": len(per_giorno)})
    return out


def giorni_settimana(sessioni, out):
    righe = righe_settimana(sessioni)
    ys = posizioni(righe)
    alto_in = 0.36 * (max(ys) + 1)
    h = TESTA + 0.55 + alto_in + 1.9
    tutti = giorni_di_studio(sessioni)
    primo, ultimo = min(tutti), max(tutti)
    per_giorno: list[list[float]] = [[] for _ in range(7)]  # il totale di ogni singolo giorno del periodo, anche quelli senza studio
    g = primo
    while g <= ultimo:
        per_giorno[g.weekday()].append(tutti.get(g, 0.0))
        g += timedelta(days=1)
    media = np.array([np.mean(v) if v else 0.0 for v in per_giorno])
    picco = int(media.argmax())
    fig = tela(h, f"Studi soprattutto il {GIORNI[picco].capitalize()}",
               "Minuti medi in ogni giorno della settimana, sui giorni di studio di ciascun corso. Ogni riga ha il colore della sua categoria.", _categorie(righe))
    ax = fig.add_axes([0.30, (0.55 + 1.9) / h, 0.50, alto_in / h])
    ax.set_facecolor(BG)
    for lato in ax.spines.values():
        lato.set_visible(False)
    colori = _colori(righe)
    massimo = max(60.0, max(float(r["medie"].max()) for r in righe))
    for r, y in zip(righe, ys):
        rampa = LinearSegmentedColormap.from_list("c", ["#25221a" if r["corso"] in TRIENNALI else "#201f1c", colori[r["corso"]]])
        ax.imshow(np.clip(np.array([r["medie"]]) / massimo, 0, 1), aspect="auto", cmap=rampa, vmin=0, vmax=1, extent=(0, 7, y + 0.47, y - 0.47))
    ax.set_xlim(0, 7)
    ax.set_ylim(max(ys) + 0.7, -0.7)
    for x in range(8):
        ax.axvline(x, color=BG, lw=1.4)
    ax.set_yticks(ys, [corto(r["corso"]) for r in righe])
    ax.set_xticks([])
    ax.tick_params(length=0, labelsize=10, pad=8)
    _colora_etichette(ax, righe)
    for r, y in zip(righe, ys):
        ax.text(1.01, y, f"{r['giorni']} giorni", va="center", fontsize=9, color=MUTED, transform=ax.get_yaxis_transform())
    bx = asse(fig, [0.30, 0.95 / h, 0.50, 1.05 / h], "y")
    errore = [media_sem(v)[1] for v in per_giorno]
    _media_con_errore(bx, np.arange(7) + 0.5, media, errore)
    bx.set_xlim(0, 7)
    bx.set_xticks(np.arange(7) + 0.5, [n[:3].capitalize() for n in GIORNI], fontsize=9)
    bx.tick_params(axis="y", labelsize=9)
    bx.yaxis.set_major_formatter(matplotlib.ticker.FormatStrFormatter("%d min"))
    bx.set_xlabel("giorno della settimana. In basso tutti i corsi insieme: la media con l'errore standard della media", color=MUTED, fontsize=9.5, labelpad=8)
    fig.savefig(out)
    plt.close(fig)


def durata_sessioni(sessioni, out):
    sessioni = raggruppa_sessioni(sessioni)  # un puntino per sessione, non per blocco di studio
    righe = righe_ore(sessioni)
    durate = {r["corso"]: np.array([s.minuti for s in sessioni if s.corso == r["corso"]], dtype=float) for r in righe}
    ys = posizioni(righe)
    h = _spazio(ys)
    top = max(righe, key=lambda r: durate[r["corso"]].mean())
    fig = tela(h, f"Le sessioni più lunghe sono di {top['corso']}: {durate[top['corso']].mean():.0f} minuti",
               "Ogni puntino è una sessione. Il cerchio pieno è la media, con l'errore standard.", _categorie(righe))
    ax = asse(fig, [0.30, 0.55 / h, 0.50, 1 - (TESTA + 0.55) / h], "x")
    colori, rng = _colori(righe), np.random.default_rng(3)
    for r, y in zip(righe, ys):
        d, col = durate[r["corso"]], colori[r["corso"]]
        media, errore = media_sem([float(x) for x in d])
        ax.scatter(d, y + rng.uniform(-0.24, 0.24, len(d)), s=9, color=col, alpha=0.35, lw=0)
        ax.errorbar(media, y, xerr=errore, fmt="o", color=col, ecolor=TEXT, ms=9.5, capsize=5, lw=1.8, zorder=3, mec=BG, mew=1.4)
        ax.text(1.03, y, f"{media:.0f} min su {len(d)} sessioni", va="center", fontsize=9.5, color=MUTED, transform=ax.get_yaxis_transform())
    _etichette(ax, righe, ys)
    ax.set_xlim(0, max(215, float(max(d.max() for d in durate.values())) * 1.05))
    ax.xaxis.set_major_formatter(matplotlib.ticker.FormatStrFormatter("%d min"))
    fig.savefig(out)
    plt.close(fig)


# Da questo giorno sono di nuovo attento al timer di studio: sul grafico del periodo c'è una linea; la spiegazione sta in fondo alla pagina (notion.py).
TIMER_DAL = date(2026, 12, 17)


def periodo(sessioni, out, esami=None, titolo="Quando hai studiato ogni corso", fine=None, oggi=None):
    """`fine`: ultimo giorno mostrato (per la triennale); senza, il grafico arriva all'ultimo giorno di studio o all'esame.
    `oggi`: la linea gialla di oggi, se cade nel grafico (la triennale finisce prima di oggi e non ce l'ha)."""
    esami = {c: d for c, d in (esami or {}).items() if c in {s.corso for s in sessioni}}
    righe = righe_ore(sessioni)
    giorni = {r["corso"]: sorted(giorni_di_studio(sessioni, r["corso"])) for r in righe}
    righe.sort(key=lambda r: (giorni[r["corso"]][0], r["corso"]))  # per inizio dello studio
    ys = [float(i) for i in range(len(righe))]
    h = _spazio(ys)
    fig = tela(h, titolo, "Dal primo all'ultimo giorno di studio. Ogni tacca è un giorno studiato, il rombo è l'esame.", _categorie(righe))
    ax = asse(fig, [0.30, 0.55 / h, 0.50, 1 - (TESTA + 0.55) / h], "x")
    colori = _colori(righe)
    for r, y in zip(righe, ys):
        gg, col = giorni[r["corso"]], colori[r["corso"]]
        ax.barh(y, (gg[-1] - gg[0]).days + 1, left=mdates.date2num(gg[0]), height=0.55, color=col, alpha=0.13)
        ax.vlines([mdates.date2num(g) for g in gg], y - 0.24, y + 0.24, color=col, lw=1.5)
        if r["corso"] in esami:
            ax.plot(mdates.date2num(esami[r["corso"]]), y, "D", color=TEXT, ms=8, mec=col, mew=2, zorder=4)
        ax.text(1.02, y, f"{len(gg)} giorni studiati in {(gg[-1] - gg[0]).days + 1}", va="center", fontsize=9.5, color=MUTED, transform=ax.get_yaxis_transform())
    _etichette(ax, righe, ys)
    primo, ultimo = min(g[0] for g in giorni.values()), max(g[-1] for g in giorni.values())
    ax.xaxis_date()
    mesi = max(1, math.ceil(((ultimo - primo).days / 30) / 8))  # al massimo 8 etichette
    ax.xaxis.set_major_locator(mdates.MonthLocator(interval=mesi))
    ax.xaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda x, _: f"{MESI[mdates.num2date(x).month - 1]} {mdates.num2date(x).year % 100}"))
    destra_ = fine + timedelta(days=1) if fine else max(ultimo, *esami.values(), primo) + timedelta(days=10)
    ax.set_xlim(mdates.date2num(primo - timedelta(days=5)), mdates.date2num(destra_))
    sinistra, destra = ax.get_xlim()
    if sinistra <= mdates.date2num(TIMER_DAL) <= destra:
        ax.axvline(mdates.date2num(TIMER_DAL), color=MUTED, lw=1, ls=(0, (7, 3, 1.5, 3)), alpha=0.7, zorder=1)
    if oggi and sinistra <= mdates.date2num(oggi) <= destra:
        ax.axvline(mdates.date2num(oggi), color=GIALLO, lw=2, zorder=2)
    fig.savefig(out)
    plt.close(fig)


def disegna(sessioni, cartella: Path, esami: dict[str, date] | None = None, ore_corsi: list[dict] | None = None,
            triennali: set[str] | None = None, oggi: date | None = None) -> list[Path]:
    """Due insiemi di grafici: «magistrale» (solo i corsi della magistrale) e «tutto» (tutti i dati). Il nome del file comincia con l'insieme:
    l'app mostra un insieme alla volta e la pagina Notion li mette uno dopo l'altro (le didascalie vengono dai nomi, notion.py)."""
    sessioni = valide(sessioni)
    if not sessioni:
        return []
    # senza l'elenco dal Notion, i corsi della triennale sono quelli col nome che comincia per [T]
    TRIENNALI.clear()
    TRIENNALI.update(triennali if triennali is not None else {s.corso for s in sessioni if s.corso.startswith("[T]")})
    cartella.mkdir(parents=True, exist_ok=True)
    out = []
    magistrale = [s for s in sessioni if s.corso not in TRIENNALI]
    if magistrale:
        out += _insieme("magistrale", magistrale, cartella, esami, [r for r in (ore_corsi or []) if r["corso"] not in TRIENNALI], oggi)
    out += _insieme("tutto", sessioni, cartella, esami, ore_corsi, oggi)
    return out


def _insieme(nome, sessioni, cartella: Path, esami, ore_corsi, oggi) -> list[Path]:
    out = []

    def nuovo(parte):
        out.append(cartella / f"{nome}-{parte}.png")
        return out[-1]
    if ore_corsi:
        ore_totali_per_corso(ore_corsi, nuovo("0-ore-totali"))
    for parte, f in (("1-ore-per-corso", ore_per_corso), ("2-fasce-orarie", fasce_orarie), ("2b-giorni-settimana", giorni_settimana), ("3-durata-sessioni", durata_sessioni)):
        f(sessioni, nuovo(parte))
    # il grafico del periodo: nell'insieme «tutto» due (la triennale, che finisce il 10 dicembre, e la magistrale), nella magistrale uno solo
    for parte, titolo, giusti, fine in (("4a-periodo-triennale", "Quando hai studiato ogni corso: triennale", True, TRIENNALE_FINE),
                                        ("4b-periodo-magistrale", "Quando hai studiato ogni corso: magistrale", False, None)):
        if nome == "magistrale" and giusti:
            continue
        gruppo = [s for s in sessioni if (s.corso in TRIENNALI) == giusti]
        if gruppo:
            periodo(gruppo, nuovo(parte), esami, titolo, fine, oggi)
    return out
