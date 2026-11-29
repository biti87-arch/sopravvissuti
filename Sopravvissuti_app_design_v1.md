# Sopravvissuti — progetto dell'app (v1, proposta)

**Stato (29/11/2026):** A ✅ confermata da Massy (un'app con due modalità). Repository creato da Massy: `biti87-arch/sopravvissuti-`. Il resto è 💡 proposta finché Massy non prova la pagina.

**Passo 1 fatto (29/11/2026):** pagina di prova con Regole (ricerca, segnalibri, rimandi cliccabili), Saccheggio, Bestiario (42 creature + creature nuove), Iniziativa (PF, PR per zona, zombi che crollano e si rialzano), Dadi, PIN del master.

---

# 1. Proposta in breve

**A. Una sola app con due modalità**, "Giocatore" e "Master", invece di due app separate.
- Le due parti usano gli stessi dati (capacità, Doti, armi, armature, oggetti, regole): con un'app sola si aggiornano una volta.
- Un solo repository, una sola installazione, un solo APK e un solo .exe.
- Al primo avvio si sceglie la modalità; si cambia dal menu. La modalità Master si può nascondere con un PIN (facoltativo), così i giocatori non sbirciano il bestiario.

**B. Funziona tutta offline.** I dati restano sul dispositivo. Per passare una scheda dal telefono al PC (o al master) si esporta e importa un file.

**C. Stessa strada dell'altro progetto:** Markdown del manuale → JSON → una pagina HTML → Android (Capacitor) e Windows (Electron), con APK ed .exe pubblicati da GitHub nelle Releases a ogni aggiornamento. Prima di ogni versione nativa, Massy prova la pagina web.

**D. Repository:** `biti87-arch/sopravvissuti-` (pubblico, creato da Massy). Nome dell'app: **Sopravvissuti**. Pacchetto Android: `it.collana.sopravvissuti` (come le altre app di Massy). File: `Sopravvissuti-N.apk`, `Sopravvissuti-1.0.N-portatile.exe` e `-installazione.exe`.

**E. Cartella sul PC:** nuova `Desktop\Sopravvissuti\08 App` (questo documento, APK, .exe).

---

# 2. Modalità Giocatore

**F. Scheda del personaggio** (dalla scheda confermata, 4 pagine → 4 schede dell'app):
- valori calcolati da soli (parametri, ×5, ×2, PF, PS, Strategia, Movimento, Peso Trasportabile, limiti dei bisogni, ingombro, % per colpire);
- blocchi della creazione (niente oltre Esperto, tetti dei TS, una ♦ per grado, capacità del Compagno Animale nascoste senza di essa, limite modifiche armi);
- contatori a tocco: PF, PS, SA/SR, colpi nel caricatore, utilizzi dei kit, RES di armi e armature, Fame/Sete/Sonno, Fatica, successi a 0 PF;
- zaino a tabella (24 caselle) e contenitori, con oggetti scelti dall'elenco dell'Equipaggiamento: peso e caselle libere sempre visibili;
- capacità, Doti, qualità delle armi e proprietà delle armature con la spiegazione al tocco;
- Morbo con timer degli stadi e avviso per l'amputazione (oppure "lo gestisce il master", che lo nasconde);
- pulsante **Fine giornata**: consumi, recupero di PS e PF secondo il riposo, promemoria dei test delle malattie;
- creazione guidata (Mestiere + Attitudine) facoltativa;
- più personaggi salvati, esportazione/importazione, stampa nel formato della scheda stampabile.

**G. Scheda del mezzo** con foglio di carico (casse da 24 caselle, posti, carico utile, sovraccarico, spazi di modifica).

**H. Scheda del rifugio** (RES e Struttura degli accessi, barricate, Attenzione, rumore, scorte, riposo).

**I. Dadi:** d100 con gradi di successo (inserendo il valore da battere), d10 zona colpita, dadi dei danni.

---

# 3. Modalità Master

**J. Regole:** i 14 capitoli divisi per paragrafo, con ricerca a testo libero (anche parole parziali), segnalibri, rimandi tra capitoli cliccabili.

**K. Strumenti richiesti:**
- **Saccheggio:** si sceglie la zona e le Scorte, si inserisce il margine del test di Rovistare (o si tira); l'app calcola i ritrovamenti, tira sul d100, applica Saccheggiato/Spogliato/Intatto, tira le quantità tra parentesi e la spazzatura; cronologia dei ritrovamenti.
- **Bestiario:** animali, PNG umani, zombi base e varianti, con ricerca e filtri (sottotipo, stazza, livello). **Creature nuove** col Format nuova creatura: l'app fa i calcoli della guida rapida (Strategia, Movimento, test, PF, PR per zona) mentre si compila; le creature del master si possono esportare e importare.
- **Iniziativa:** si aggiungono PG e creature (anche "5 × zombi comune"), Strategia + 1d10 con gli spareggi (Strategia, Percezione, dado), azione scatenante, turno corrente, round, SA/SR.

**L. Strumenti in più che propongo** (si possono togliere):
1. **Tracciamento in combattimento:** ogni creatura in iniziativa ha PF e PR per zona; un tocco tira la zona sul d10 e scala i danni; zombi a 0 PF "crolla e si rialza in 1d6 round" con promemoria.
2. **Orda e rifugio:** pressione dell'orda (numero di zombi → 0-6) contro la RES della porta, ogni minuto; rumore × densità → zombi attirati; visita al rifugio col d10 e l'Attenzione.
3. **Contagio dei PG:** timer degli stadi per ogni personaggio, se il master preferisce gestirlo lui.
4. **Tempo di gioco:** giorno e ora della campagna, con l'avanzare delle ore (ricerca 1 ora per zona, riposo, stadi del Morbo).
5. **Note di sessione** e un **generatore di nomi** per PNG.

---

# 4. Ordine dei lavori proposto

1. Ossatura dell'app + modalità Master: regole con ricerca, saccheggio, bestiario, iniziativa (i dati ci sono già tutti).
2. Scheda del personaggio (la parte più grande).
3. Schede del mezzo e del rifugio.
4. Strumenti in più (L) che Massy conferma.

Ogni passo: pagina di prova per Massy, poi APK e Windows.

**Bestiario zombi completo:** resta l'ultimo lavoro del progetto; l'app legge gli zombi dal file del bestiario, quindi quando il bestiario cambia basta rigenerare.
