# Sopravvissuti

App per il GDR **Sopravvissuti** (sopravvivenza a zombi, da *Nameless Land Apocalypse*). Un'app sola con due modalità:
- **Master**: regole con ricerca, saccheggio, bestiario con creature nuove, iniziativa, dadi (PIN facoltativo).
- **Giocatore**: schede di personaggio, mezzo e rifugio (in arrivo), regole, dadi.

## Scaricare l'app
Nella pagina **Releases**:
- **Android**: `Sopravvissuti-N.apk` (release `v1.0.N`).
- **Windows**: release `win-1.0.N`, versione *portatile* o *installazione*.

Le app si ricompilano da sole a ogni aggiornamento del ramo `main`.

## Come si aggiorna quando cambia il manuale
1. Copia i Markdown aggiornati in `sorgenti/md/manuale/` (capitoli 01-14 di *07 Manuale finale*) e `sorgenti/md/bestiario/` (file di *05 Bestiario*).
2. `pip install markdown` (una volta), poi `python3 sorgenti/parse_sopravvissuti.py` → `sorgenti/sopravvissuti.json` (stampa le segnalazioni sui testi)
3. `node sorgenti/test_motore.js` → test del motore
4. `python3 sorgenti/build.py` → `www/index.html` (con un percorso come argomento scrive anche la versione web)

## Struttura
- `sorgenti/motore.js`: calcoli (test d100, saccheggio, creature, iniziativa, ricerca).
- `sorgenti/template.html`: interfaccia; `build.py` inserisce motore e dati.
- Dati dell'utente nel dispositivo (`localStorage`, chiave `sopravvissuti-v1`).

## Decisioni di design
Vedi `Sopravvissuti_app_design_v1.md`.
