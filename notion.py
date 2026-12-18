"""Lettura del Logbook e dei Corsi, e pubblicazione dei grafici su Notion. Stesso ritmo di pesetto/grafici/notion.py."""
import json
import time
from datetime import date, datetime
from zoneinfo import ZoneInfo

from dati import CorsoNoto, Sessione

API, VERSION = "https://api.notion.com/v1", "2022-06-28"
ROMA = ZoneInfo("Europe/Rome")
NOTA_TIMER = "La linea tratto-puntata indica che da quel giorno sono tornato a stare attento al timer di studio."

DB_LOGBOOK = "438625121aa181738c71d93414f9d754"
DB_CORSI = "429625121aa181cc8197d147f181f3d3"
PAGINA_GRAFICI = "438625121aa1819bb9f4d078a68f3cd0"  # «Grafici università»


def _plain(parti):
    return "".join(t.get("plain_text", "") for t in parti or [])


def _quando(testo):
    """Data con ora -> datetime di Roma; solo data -> date."""
    if not testo:
        return None
    if "T" not in testo:
        return date.fromisoformat(testo)
    return datetime.fromisoformat(testo).astimezone(ROMA)


def didascalia(percorso) -> str:
    """«Magistrale: ore per corso» / «In tutto: ore per corso», dal nome del file (magistrale-1-ore-per-corso.png). L'app filtra le immagini da qui."""
    insieme, _, resto = percorso.stem.partition("-")
    parti = resto.split("-")
    nome = " ".join(parti[1:]) if parti and parti[0][:1].isdigit() else resto.replace("-", " ")
    return f"{'Magistrale' if insieme == 'magistrale' else 'In tutto' if insieme == 'tutto' else insieme}: {nome}"


class Notion:
    def __init__(self, token, sessione=None, passo=0.34):
        if sessione is None:
            import requests  # solo qui: i test girano senza rete

            sessione = requests.Session()
            sessione.headers.update({"Authorization": f"Bearer {token}", "Notion-Version": VERSION})
        self.s, self.passo, self._ultima = sessione, passo, 0.0

    def _req(self, metodo, percorso, **kw):
        for _ in range(6):
            time.sleep(max(0.0, self._ultima + self.passo - time.monotonic()))  # al massimo 3 al secondo
            self._ultima = time.monotonic()
            r = self.s.request(metodo, API + percorso, timeout=60, **kw)
            if r.status_code != 429:
                break
            time.sleep(float(r.headers.get("Retry-After", 2)))
        if r.status_code >= 400:
            raise RuntimeError(f"Notion {metodo} {percorso} -> HTTP {r.status_code}: {r.text[:200]}")
        return r.json() if r.content else {}

    def righe(self, database, **corpo):
        out, cursore = [], None
        while True:
            body = {**corpo, "page_size": 100, **({"start_cursor": cursore} if cursore else {})}
            j = self._req("POST", f"/databases/{database}/query", json=body)
            out += j.get("results", [])
            if not j.get("has_more"):
                return out
            cursore = j["next_cursor"]

    def _corsi(self):
        return {p["id"]: p["properties"] for p in self.righe(DB_CORSI)}

    def esami(self) -> dict[str, date]:
        out = {}
        for pr in self._corsi().values():
            d = (pr.get("Data esame") or {}).get("date")
            if d:
                out[_plain(pr["Corso"]["title"])] = date.fromisoformat(d["start"][:10])
        return out

    def corsi(self) -> list[CorsoNoto]:
        return [CorsoNoto(_plain(pr["Corso"]["title"]), ((pr.get("Categoria") or {}).get("select") or {}).get("name"),
                          ((pr.get("Stato") or {}).get("status") or {}).get("name", ""),
                          ((pr.get("Anno") or {}).get("select") or {}).get("name", "")) for pr in self._corsi().values()]

    def sessioni(self) -> list[Sessione]:
        corsi = self._corsi()
        out = []
        for p in self.righe(DB_LOGBOOK):
            pr = p["properties"]
            d = (pr.get("Data") or {}).get("date")
            if not d:
                continue
            rel = (pr.get("Corso") or {}).get("relation") or []
            if rel and rel[0]["id"] in corsi:
                c = corsi[rel[0]["id"]]
                nome, cat = _plain(c["Corso"]["title"]), ((c.get("Categoria") or {}).get("select") or {}).get("name")
            else:
                nome, cat = _plain((pr.get("Nome Boosted") or {}).get("rich_text")) or "Senza corso", None
            out.append(Sessione(nome, cat, _quando(d["start"]), _quando(d.get("end")), float((pr.get("Minuti") or {}).get("number") or 0)))
        return out

    # ---------------------------------------------------------------- pagina dei grafici
    def _carica(self, percorso):
        f = self._req("POST", "/file_uploads", json={"filename": percorso.name, "content_type": "image/png"})
        self._req("POST", f"/file_uploads/{f['id']}/send", files={"file": (percorso.name, percorso.read_bytes(), "image/png")})
        return f["id"]

    def pubblica(self, pagina, immagini, stato):
        """Rifà callout, immagini e blocco JSON della pagina. Prima carica i nuovi: se fallisce restano i vecchi."""
        caricate = [self._carica(p) for p in immagini]
        testo = (f"Livello {stato['livello']}, {int(stato['minuti_totali'])} XP, serie di {stato['serie']} giorni, "
                 f"record {stato['record']}. Aggiornati il {datetime.now(ROMA):%d/%m/%Y %H:%M}")
        figli = [{"type": "callout", "callout": {"rich_text": [{"type": "text", "text": {"content": testo}}],
                                                 "icon": {"type": "emoji", "emoji": "🕹️"}, "color": "yellow_background"}}]
        figli += [{"type": "image", "image": {"type": "file_upload", "file_upload": {"id": i}, "caption": [{"type": "text", "text": {"content": didascalia(p)}}]}}
                  for i, p in zip(caricate, immagini)]
        figli.append({"type": "paragraph", "paragraph": {"rich_text": [{"type": "text", "text": {"content": NOTA_TIMER}}], "color": "gray"}})   # in fondo ai grafici
        figli.append({"type": "code", "code": {"language": "json", "rich_text": [{"type": "text", "text": {"content": json.dumps(stato, ensure_ascii=False)}}]}})
        vecchi = [b["id"] for b in self._blocchi(pagina) if b["type"] in ("callout", "image", "code")
                  or (b["type"] == "paragraph" and "".join(t.get("plain_text", "") for t in b["paragraph"]["rich_text"]) == NOTA_TIMER)]
        self._req("PATCH", f"/blocks/{pagina}/children", json={"children": figli})
        for id_ in vecchi:
            self._req("DELETE", f"/blocks/{id_}")

    def _blocchi(self, blocco):
        out, cursore = [], None
        while True:
            q = {"page_size": 100, **({"start_cursor": cursore} if cursore else {})}
            j = self._req("GET", f"/blocks/{blocco}/children", params=q)
            out += j.get("results", [])
            if not j.get("has_more"):
                return out
            cursore = j["next_cursor"]
