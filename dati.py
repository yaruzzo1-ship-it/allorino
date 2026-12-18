"""Le sessioni di studio e le cifre che ne escono: giorni, ore, medie con errore standard, livello e serie.

Regole (spec 2026-12-16): i minuti si spezzano a mezzanotte; le sessioni senza ora contano per giorno ma non per fascia;
le medie contano solo i giorni in cui il corso è stato studiato; le sessioni sotto 1 minuto si ignorano.
"""
import math
import statistics
from dataclasses import dataclass, replace
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

ROMA = ZoneInfo("Europe/Rome")
SOGLIA_SERIE = 20  # minuti in un giorno per entrare nella serie (anche in app/logic.js)
SOGLIA_SESSIONE = timedelta(minutes=29)  # due blocchi dello stesso corso con meno di 29 minuti in mezzo sono la stessa sessione (come app/logic.js)


@dataclass(frozen=True)
class Sessione:
    corso: str
    categoria: str | None
    inizio: datetime | date  # date se la riga non ha ore
    fine: datetime | None
    minuti: float


@dataclass(frozen=True)
class CorsoNoto:
    nome: str
    categoria: str | None
    stato: str  # «Fatto» = corso superato
    anno: str = ""  # «Triennale» per i corsi della triennale


TOP_FITTIZI = 5  # quanti corsi con più ore fanno la media


def ore_fittizie(sessioni, corsi, top: int = TOP_FITTIZI, stime: dict | None = None) -> dict:
    """Tempo mai registrato: i corsi superati (stato «Fatto») senza nessun timer contano come la media dei `top` corsi con più ore.
    `stime` (stime.json): «ore» fissa le ore totali di un corso al posto della media; «ore_in_piu» le aggiunge a quelle già registrate (e sostituisce la media). Le lezioni e gli appunti stimati non stanno qui:
    sono righe del Logbook con Origine «Stimata» (stimate.py). Vale per livello, XP, categorie e grafico delle ore totali; la serie resta sui minuti veri."""
    stime = stime or {}
    nomi = {c.nome for c in corsi}
    minuti: dict[str, float] = {}
    for s in sessioni:
        if s.corso in nomi:
            minuti[s.corso] = minuti.get(s.corso, 0.0) + s.minuti
    primi = sorted(minuti, key=lambda n: -minuti[n])[:top]
    media = statistics.fmean(minuti[n] for n in primi) if primi else 0.0
    ore_fisse = {n: o for n, o in stime.get("ore", {}).items() if n in nomi}
    ore_in_piu = {n: o for n, o in stime.get("ore_in_piu", {}).items() if n in nomi}
    senza = [c for c in corsi if c.stato == "Fatto" and minuti.get(c.nome, 0.0) <= 0 and c.nome not in ore_fisse and c.nome not in ore_in_piu] if media else []
    per_corso = {c.nome: media for c in senza}
    for nome, ore in ore_fisse.items():  # le ore che dici tu, meno quelle già registrate
        per_corso[nome] = max(ore * 60 - minuti.get(nome, 0.0), 0.0)
    for nome, ore in ore_in_piu.items():  # le ore che dici tu, oltre a quelle registrate
        per_corso[nome] = per_corso.get(nome, 0.0) + ore * 60
    categoria = {c.nome: c.categoria for c in corsi}
    per_categoria: dict[str, float] = {}
    for nome, m in per_corso.items():
        if categoria[nome]:
            per_categoria[categoria[nome]] = per_categoria.get(categoria[nome], 0.0) + m
    return {"media": media, "top": primi, "corsi": list(per_corso), "per_corso": per_corso, "totale": sum(per_corso.values()), "per_categoria": per_categoria}


def ore_totali(sessioni, corsi, fittizi: dict) -> list[dict]:
    """Ore di studio per ogni corso: quelle registrate più il tempo stimato in `fittizi` (`fittizio`: True, si segna con l'asterisco).
    I corsi in corso senza sessioni restano a 0."""
    minuti: dict[str, float] = {}
    for s in sessioni:
        minuti[s.corso] = minuti.get(s.corso, 0.0) + s.minuti
    stimati = fittizi["per_corso"]
    return [{"corso": c.nome, "categoria": c.categoria, "fittizio": c.nome in stimati,
             "ore": (minuti.get(c.nome, 0.0) + stimati.get(c.nome, 0.0)) / 60} for c in corsi]


def _tratti(s):
    """[(chiave del giorno, ora, secondi reali)] in cui cade la sessione, con l'ora locale di Roma."""
    a, b = s.inizio.astimezone(ROMA), s.fine.astimezone(ROMA)
    out, t = [], a
    while t < b:
        ora_dopo = t.replace(minute=0, second=0, microsecond=0) + timedelta(hours=1)
        # a cavallo del cambio d'ora l'aritmetica locale non basta: avanzo in UTC
        fine_ora = (t.astimezone(ZoneInfo("UTC")).replace(minute=0, second=0, microsecond=0) + timedelta(hours=1)).astimezone(ROMA)
        passo = min(fine_ora, b)
        out.append((t.date(), t.hour, (passo - t).total_seconds()))
        t = passo
    return out


def _totale(tratti):
    return sum(sec for _, _, sec in tratti)


def spezza_per_giorno(s: Sessione) -> dict[date, float]:
    if not isinstance(s.inizio, datetime) or s.fine is None:
        g = s.inizio.astimezone(ROMA).date() if isinstance(s.inizio, datetime) else s.inizio
        return {g: s.minuti}
    tratti = _tratti(s)
    tot = _totale(tratti) or 1
    out: dict[date, float] = {}
    for giorno, _, sec in tratti:
        out[giorno] = out.get(giorno, 0.0) + s.minuti * sec / tot
    return out


def minuti_per_ora(s: Sessione) -> dict[tuple[date, int], float]:
    if not isinstance(s.inizio, datetime) or s.fine is None:
        return {}
    tratti = _tratti(s)
    tot = _totale(tratti) or 1
    out: dict[tuple[date, int], float] = {}
    for giorno, ora, sec in tratti:
        out[(giorno, ora)] = out.get((giorno, ora), 0.0) + s.minuti * sec / tot
    return out


def raggruppa_sessioni(sessioni):
    """Le righe del Logbook sono blocchi di studio; la sessione è un gruppo di blocchi dello stesso corso a meno di 29 minuti l'uno dall'altro
    (la stessa regola di raggruppaSessioni in app/logic.js). Una riga senza ora di fine resta una sessione da sola; i minuti sono la somma dei blocchi."""
    def inizio(s):
        return s.inizio if isinstance(s.inizio, datetime) else datetime.combine(s.inizio, time(), tzinfo=ROMA)

    per_corso: dict[str, list[Sessione]] = {}
    for s in sessioni:
        per_corso.setdefault(s.corso, []).append(s)
    out: list[Sessione] = []
    for lista in per_corso.values():
        corrente = None
        for s in sorted(lista, key=inizio):
            if corrente and corrente.fine and s.fine and isinstance(s.inizio, datetime) and s.inizio - corrente.fine < SOGLIA_SESSIONE:
                corrente = replace(corrente, fine=max(corrente.fine, s.fine), minuti=corrente.minuti + s.minuti)
                out[-1] = corrente
            else:
                corrente = s
                out.append(corrente)
    return sorted(out, key=inizio)


def valide(sessioni):
    return [s for s in sessioni if s.minuti >= 1]


def giorni_di_studio(sessioni, corso: str | None = None) -> dict[date, float]:
    out: dict[date, float] = {}
    for s in sessioni:
        if corso is None or s.corso == corso:
            for g, m in spezza_per_giorno(s).items():
                out[g] = out.get(g, 0.0) + m
    return out


def media_sem(valori) -> tuple[float, float]:
    if not valori:
        return 0.0, 0.0
    media = statistics.fmean(valori)
    if len(valori) < 2:
        return media, 0.0
    return media, statistics.stdev(valori) / math.sqrt(len(valori))


def _fino_a(ok: set[date], giorno: date) -> int:
    n = 0
    while giorno in ok:
        n, giorno = n + 1, giorno - timedelta(days=1)
    return n


def serie(giorni: dict[date, float], oggi: date, soglia: float = SOGLIA_SERIE) -> tuple[int, int]:
    """(serie attuale, record). Se oggi non ha ancora raggiunto la soglia la serie si conta da ieri."""
    ok = {g for g, m in giorni.items() if m >= soglia}
    attuale = _fino_a(ok, oggi if oggi in ok else oggi - timedelta(days=1))
    record, corrente, prec = 0, 0, None
    for g in sorted(ok):
        corrente = corrente + 1 if prec is not None and (g - prec).days == 1 else 1
        record, prec = max(record, corrente), g
    return attuale, record


ORE_PER_LIVELLO = 4  # livello N a 4·N² ore, come app/logic.js: 3502 ore oggi = livello 29, ~5500 a fine magistrale = 36-37


def livello(ore: float) -> tuple[int, float]:
    q = max(ore, 0) / ORE_PER_LIVELLO
    n = int(math.sqrt(q))
    return n, (q - n * n) / ((n + 1) ** 2 - n * n)


def stato_giocatore(sessioni, oggi: date, fittizi: dict | None = None) -> dict:
    """Le cifre del giocatore. Quelle «fino a ieri» servono all'app, che ci somma i minuti di oggi in tempo reale."""
    sessioni = valide(sessioni)
    giorni = giorni_di_studio(sessioni)
    ieri = oggi - timedelta(days=1)
    prima = {g: m for g, m in giorni.items() if g < oggi}
    ok = {g for g, m in prima.items() if m >= SOGLIA_SERIE}
    fittizi = fittizi or {"media": 0, "top": [], "corsi": [], "per_corso": {}, "totale": 0, "per_categoria": {}}
    minuti_ieri = sum(prima.values()) + fittizi["totale"]
    totale = minuti_ieri + giorni.get(oggi, 0.0)
    liv, progresso = livello(totale / 60)
    ore_categoria: dict[str, float] = {}
    for s in sessioni:
        if s.categoria:
            ore_categoria[s.categoria] = ore_categoria.get(s.categoria, 0.0) + s.minuti / 60
    for cat, m in fittizi["per_categoria"].items():
        ore_categoria[cat] = ore_categoria.get(cat, 0.0) + m / 60
    attuale, record = serie(giorni, oggi)
    return {
        "minuti_fino_a_ieri": round(minuti_ieri, 2), "serie_fino_a_ieri": _fino_a(ok, ieri), "record": record,
        "ore_categoria": {k: round(v, 2) for k, v in ore_categoria.items()},
        "livello": liv, "progresso": round(progresso, 4), "minuti_totali": round(totale, 2), "serie": attuale,
        "minuti_fittizi": round(fittizi["totale"], 2), "media_fittizia": round(fittizi["media"], 2), "corsi_fittizi": fittizi["corsi"], "corsi_top": fittizi["top"],
        # minuti per giorno degli ultimi 45 giorni: l'app ne ricava «questa settimana» e «questo mese» (per gli ultimi 8 giorni usa le sessioni che ha)
        "minuti_per_giorno": {g.isoformat(): round(m, 1) for g, m in sorted(giorni.items()) if g >= oggi - timedelta(days=45)},
        "giorno": oggi.isoformat(), "minuti_giorno": round(giorni.get(oggi, 0.0), 2),  # l'app somma da sola le cifre di ieri dopo mezzanotte
        "aggiornato": datetime.now(ROMA).isoformat(timespec="minutes"),
    }
