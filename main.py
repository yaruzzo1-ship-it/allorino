"""Sei volte al giorno: legge il 📒 Logbook studio, disegna i quattro grafici e li pubblica in «Grafici università»."""
import json
import os
import tempfile
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from dati import ore_fittizie, ore_totali, stato_giocatore, valide
from disegni import disegna
from notion import PAGINA_GRAFICI, Notion


def esegui(notion: Notion, oggi: date) -> bool:
    sessioni = valide(notion.sessioni())
    if not sessioni:
        print("Logbook vuoto: non tocco la pagina.")
        return False
    corsi = notion.corsi()
    stime = json.loads((Path(__file__).parent / "stime.json").read_text(encoding="utf-8"))
    fittizi = ore_fittizie(sessioni, corsi, stime=stime)
    with tempfile.TemporaryDirectory() as cartella:
        triennali = {c.nome for c in corsi if c.anno == "Triennale" or c.nome.startswith("[T]")}
        immagini = disegna(sessioni, Path(cartella), notion.esami(), ore_totali(sessioni, corsi, fittizi), triennali, oggi)
        notion.pubblica(PAGINA_GRAFICI, immagini, stato_giocatore(sessioni, oggi, fittizi))
    print(f"Fatto: {len(sessioni)} sessioni, {len(immagini)} grafici.")  # nei log nessun dato personale
    return True


if __name__ == "__main__":
    esegui(Notion(os.environ["NOTION_TOKEN"]), datetime.now(ZoneInfo("Europe/Rome")).date())
