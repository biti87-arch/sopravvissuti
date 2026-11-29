# Regole delle creature

Sostituisce le regole generali del Cap. 15 di *Nameless Land Apocalypse* (NLA), "Bestie del Domani" (pp. 312-316), per un mondo normale dove l'unico elemento anomalo sono gli zombi. Vale per gli animali (*Animali.md*), per i PNG umani (*PNG umani.md*) e, più avanti, per gli zombi, che personalizzerà il master. Testo di riferimento: *02 Riferimento regole/Regole NLA - Riferimento.md* §14 e il PDF originale.

## Legenda
- ✅ tenuto com'è in NLA (o già confermato in altri file)
- ✏️ adattato
- 🆕 nuovo (confermato da Massy)
- ❌ tolto

**Stato (29/11/2026):** ✅ **Confermato da Massy** (29/11/2026), comprese tutte le parti nuove (🆕).

## Indice
1. Come si legge un profilo
2. Sottotipi
3. Come si calcolano i numeri
4. Punti Ferita delle creature
5. Stazza e macellazione
6. Livelli delle creature
7. Bottino
8. Addestrare un animale e Compagno Animale
9. Capacità generiche
10. Animali e zombi (rimandato)
11. Stato

---

# 1. Come si legge un profilo ✅

Il formato è quello di NLA (esempio: Corroso, p. 319):
- **Statistiche**: tipologia e sottotipi (con misure e stazza), caratteristiche, abilità (bonus della competenza: Addestrato +5%, Esperto +20%, Specialista +35%, Leggendario +50%), **Ribellione** (solo animali, per l'addestramento), equipaggiamento, bottino.
- **Combattimento**: Strategia e Movimento; PF con l'aumento per livello tra parentesi quadre ([+2L] = +2 PF per ogni livello oltre il primo); AD naturale; PR per zona (per le creature non umane, quali cifre del d10 corrispondono a quale zona); attacchi con abilità, valore del test, danni, lesioni e proprietà.
- **Capacità speciali**.

Una voce segnata **[n]** (attacco, equipaggiamento o capacità) c'è solo dal livello *n* in su.

---

# 2. Sottotipi

- ✅ **Aggressivo**: attacca chi non è della sua specie. "Necessità" vuol dire solo quando è territoriale, affamato o minacciato.
- ✅ **Animalesco**: non parla.
- ❌ **Corrotto, Instabile, Mutante, Oltrebestia, Macchina**: tolti (mutazioni, radiazioni diffuse, Oltremondo e automi non esistono).
- ✏️ **Umano vivo** 🆕: il sottotipo dei PNG umani. Serve alle capacità e alle Doti che valgono "contro gli umani vivi" e non contro gli zombi.
- **Zombi**: regole in *Zombi - base.md* §1 (✅ confermato 29/11/2026).

---

# 3. Come si calcolano i numeri ✏️

NLA non lo dice in chiaro, ma i suoi profili seguono queste formule (ricavate e controllate su kondor, kreeko, scafox, staver e sui PNG di *Minaccia umana*). Le ho usate per tutti i profili nuovi:

| Valore | Formula | Esempio (cane medio, PRO 14) |
|---|---|---|
| **Strategia** | PRO × 3 | 42 |
| **Movimento** | Movimento della stazza (§5) + parametro PRO | 4 + 2 = 6 |
| **Test di attacco** | PRO × 2 + bonus dell'abilità + Preciso (5% × X) | 28 + 20 = 48% |
| **Abilità non posseduta** | -10% (Inesperto) | |
| **Danni dei colpi naturali** (morsi, artigli, calci) | dado base + metà del parametro FOR | |
| **Danni delle armi da mischia** | come per i PG: + parametro FOR (armi grandi), + metà (medie o piccole); con FOR 15+ le armi grandi fanno +1 lesione | |

- I valori di attacco nei profili sono **già calcolati** per il livello indicato.
- Ai PNG umani si applica anche il **requisito di maneggiamento** delle armi (FOR minima: Semplice 5, Complesso 12; -20% per categoria mancante), che NLA nei suoi profili non contava. Se manca, il profilo lo scrive.
- Le proprietà delle armi (Rumoroso, Lacerante, Accurata...) sono quelle di *Equipaggiamento* §8; solo Preciso cambia il numero del test.

---

# 4. Punti Ferita delle creature 🆕

**Il problema.** In NLA i PG hanno SAL × 3 PF e le creature sono tarate su quel valore (kondor 40 PF, staver 50, i PNG umani 30-42). Con il nuovo sistema i PG hanno **SAL + bonus della tabella** (17 PF al 1° livello con SAL 14), cioè meno della metà. Se le creature tenessero i PF di NLA, ogni scontro durerebbe il doppio dei round e ucciderebbe molto di più.

**Regola.** Le creature seguono la stessa logica dei PG:

- **Animali**: PF = **valore di Salute + bonus della stazza**; per ogni livello oltre il primo, il bonus per livello.
- **PNG umani**: PF = **valore di Salute + 3** (come un PG di 1° livello); **+3 PF** per ogni livello del profilo oltre il primo.

| Stazza | Bonus ai PF | Per livello |
|---|---|---|
| Minuscola | +0 | +0 |
| Minuta | +1 | +1 |
| Normale | +3 | +2 |
| Grossa | +8 | +4 |
| Imponente | +15 | +6 |
| Gigante | +25 | +10 |

*Confronto*: kondor di NLA (SAL 14, normale) 40 PF → 17; staver (SAL 17, grosso) 50 → 25; un PNG Assassino (SAL 10) 33 → 13. In tutti i casi circa il 40-50% di NLA, cioè lo stesso rapporto che c'è tra i PF vecchi e nuovi dei PG.

- I **danni** degli attacchi restano quelli di NLA: il gioco resta letale come voluto.
- I **Punti Robustezza** per zona restano come in NLA (anche per i PG non sono cambiati).
- **A 0 PF** le creature e i PNG muoiono o crollano, come in NLA ("di norma la morte a -SAL non si applica ai PNG"); il master può usare per un PNG importante le regole dei PG (*Regole modificate* §4).

---

# 5. Stazza e macellazione ✅

| Stazza | Attacchi contro | Movimento | Razioni al giorno | Cibo ricavabile | Esempi |
|---|---|---|---|---|---|
| Minuscola | -15% | ½ | ⅙ | 1 | ratto, vipera, gallina |
| Minuta | -5% | 2 | ¼ | 5 | gatto, volpe, cane piccolo, falco |
| Normale | — | 4 | ½ | 15 | cane, lupo, cinghiale, umano |
| Grossa | +5% | 7 | 1 | 25 | cavallo, mucca, orso, cervo |
| Imponente | +15% | 10 | 5 | 40 | elefante, ippopotamo, rinoceronte |
| Gigante | +30% | 13 | 10 | 60 | — |

- ✅ **Macellare**: 1 ora e un test di Survivalismo; 5 razioni se riesce, 2 se fallisce (ogni fallimento toglie 3 razioni al massimo ricavabile, la colonna "Cibo ricavabile"). Pelli e altre parti richiedono test separati e tempi decisi dal master.
- ✅ **Razioni al giorno**: quanto mangia l'animale. Un compagno animale va nutrito (NLA), con cibo o scarti.
- ❌ Tolta dalla tabella la colonna "dado bottino" (vedi §7).
- 🧟 La carne di un animale morso dagli zombi: rimandato al bestiario degli zombi (§10).

---

# 6. Livelli delle creature ✅

- Ogni profilo ha **3 livelli**. Per ogni livello oltre il primo: **+10%** a tutti i test di caratteristica e di abilità posseduta, i PF aumentano del valore tra parentesi quadre, e (PNG) +1 pezzo di armatura e +1 arma o oggetto dove il profilo scrive (+1L).
- 🆕 **Equivalenza indicativa con i PG**: livello 1 della creatura ≈ PG di 1°-4° livello; livello 2 ≈ 5°-8°; livello 3 ≈ 9° e oltre. È solo un'indicazione per il master che costruisce gli scontri.

---

# 7. Bottino ✏️

La tabella del "Bottino cruento" di NLA (colonne Bestia, Automa, Ferale e Umanoide, con OG, OS, VV, AC, ST) non si usa più: in un mondo normale un animale non porta oggetti, e per gli umani ci sono già le tabelle di saccheggio.

- 🆕 **Animali**: nessun oggetto. Si ricava cibo con la **macellazione** (§5) e, con test separati, pelli, ossa, tendini o veleno (vipera).
- 🆕 **PNG umani**: si prende tutto il loro **equipaggiamento** (armi, armature, zaino), più le **tasche**: tira il numero di d6 scritto nel profilo (+1 dado per livello oltre il primo, come in NLA) e per ogni dado guarda la tabella.

| d6 | Nelle tasche |
|---|---|
| 1 | 1 tiro sulla tabella della **spazzatura** (*Tabelle di saccheggio* §3) |
| 2 | 1 tiro sulla tabella **Casa o appartamento** |
| 3 | ½ razione di cibo o d'acqua |
| 4 | 1d6 munizioni per una delle sue armi (o 1d4 frecce o dardi); se non ha armi a distanza, 1 tiro sulla spazzatura |
| 5 | 1 tiro sulla tabella **Farmacia** (un farmaco, un'erba, una dose di droga) |
| 6 | 1 tiro sulla tabella della zona più adatta al personaggio (un militare *Caserma*, un cacciatore *Armeria*, un meccanico *Stazione di servizio*...) |

- ✅ **Cianfrusaglie (N)**: come in NLA, il numero di PS che i giocatori possono spendere per prendere altrettanti oggetti irrisori (*Mani nel pattume*).
- ✅ Le **munizioni** delle armi da fuoco dei PNG sono a discrezione del master; i profili pronti ne danno un'indicazione.

---

# 8. Addestrare un animale e Compagno Animale ✅

**Regole di NLA (*Addestrare una belva*, p. 316), invariate:**
- L'animale non deve essere già addestrato, deve essere isolato dai suoi simili e deve vederti e sentirti.
- **Avvicinarlo**: 5 minuti e un test di Bestialismo con malus pari alla sua **Ribellione**. Se fallisce, l'animale può fuggire o attaccare.
- **Farsi riconoscere come padrone**: altri 5 minuti e un altro test di Bestialismo con lo stesso malus. Se riesce, l'animale ti segue.
- **Periodo di fiducia**: +15% al range di fallimento critico dei test con l'animale, che cala di 1% al giorno.
- **Dare ordini**: 1 SR e un test di Bestialismo (fino a -30% per compiti continuativi, come "fai la guardia alla cassa"). Un ordine pericoloso o contro la sua indole può essere rifiutato; con un fallimento l'animale può reagire male, con un fallimento critico fugge e va riaddestrato.
- L'animale va **nutrito** e trattato bene, o se ne va.

🆕 **Grado minimo di Bestialismo** (dalla descrizione dell'abilità, NLA §1.2), per avvicinare e addestrare:

| Animale | Ribellione tipica | Grado minimo |
|---|---|---|
| Domestico (cane, gatto, cavallo, asino, mucca) | 5-25% | Inesperto |
| Selvatico (volpe, cinghiale, lupo, cervo) | 30-45% | Esperto |
| Grande predatore adulto (orso, grande felino) | 60% | Leggendario |
| Vipera, sciame di ratti | — | non addestrabili |

Un cucciolo cresciuto da piccolo conta come domestico, con Ribellione dimezzata.

**Compagno Animale** (capacità di grado I, ✅ già confermata): il PG ha già addestrato un animale comune scelto con il master. 🆕 Elenco: **cane piccolo, cane medio, cane da guardia, gatto, cavallo, asino o mulo, falco o poiana**. Altri animali (un lupo o un cinghiale cresciuti da cuccioli) a discrezione del master. Le capacità legate al compagno (*Intesa col Compagno*, *Seguace Esemplare*, *Amico Sincero*, *Bestia Feroce*, *Carota e Bastone*) si applicano ai profili come scritto; *Carota e Bastone* toglie 10% alla Ribellione di ogni creatura.

---

# 9. Capacità generiche

Capacità che molti profili hanno in comune; nei profili c'è solo il nome.

✅ **Da NLA:**
- **Presa Lacerante (attacco)**: se l'attacco indicato infligge danni, la creatura può tentare la colluttazione; se riesce, il bersaglio subisce metà di quei danni a ogni suo turno finché resta afferrato.
- **Resistenza Naturale (X)**: pelle, pelliccia o corazza naturale con Resistenza X che non cala mai; l'AD è scritto nel profilo.
- **Volo (X)**: vola con Movimento X; con un'ala a 0 PR non vola più.

🆕 **Nuove**:
- **Branco**: +5% agli attacchi per ogni altro membro del branco adiacente allo stesso bersaglio (massimo +15%).
- **Cavalcatura**: porta un cavaliere (o due leggeri, a metà Movimento). Si cavalca con **Bestialismo [PRO]**: al passo e al trotto non serve tiro; galoppo nel bosco, salti e combattimento in sella chiedono un test, come la Guida per i veicoli. In sella: +10% in mischia contro chi è a piedi; le armi a due mani hanno -20%; se la cavalcatura cade, test di Atletica [PRO] o 1d4 danni e a terra.
- **Da Soma**: Peso Trasportabile = FOR × 4 (stazza normale) o FOR × 8 (stazza grossa). Basto o due bisacce: 16 caselle. Un carretto porta il doppio del carico, ma solo su strada o sterrato.
- **Fiuto**: +20% ai test di Sensorialità che usano l'olfatto; segue una pista con Sensorialità [PER] anche dove non ci sono tracce visibili (la pioggia forte la cancella). Sente l'odore di carne marcia: che cosa sente degli zombi, e da quanto lontano, lo dirà il bestiario degli zombi.
- **Fuga**: quando scende a metà dei PF o meno, o vede cadere metà del suo gruppo, al suo turno scappa, salvo che difenda i piccoli o la tana o sia messo all'angolo. Un compagno animale resta se il padrone spende 1 SR e riesce un test di Bestialismo.
- **Occhi nel Buio**: il Buio conta per lui come Penombra e la Penombra come Luce (*Buio, paura e ustioni* §1).
- **Ombroso**: davanti a spari, fuoco, esplosioni, uno zombi a meno di 10 m o una ferita, chi lo monta o lo conduce fa un test di Bestialismo [PRO]. Se fallisce l'animale si imbizzarrisce per 1 round: chi è in sella fa Atletica [PRO] o cade (danni di una caduta da 2 m).
- **Sciame**: tanti animali piccoli che contano come una creatura in un esagono. Può entrare negli esagoni occupati e attacca tutti quelli che ci sono. Non ha zone né PR e non si può afferrare né schivare del tutto (la schivata riuscita dimezza i danni). Le armi che colpiscono un solo bersaglio gli fanno metà danni; fuoco, esplosioni e armi a Getto danni pieni. A metà PF si disperde.
- **Sentinella**: finché è sveglio, quando qualcuno o qualcosa si avvicina al gruppo l'animale fa un test di Sensorialità con il malus della Furtività di chi arriva; se riesce si agita o abbaia e nessuno del gruppo è sorpreso. Un cane che abbaia fa rumore **Forte** (*Costruzioni e rifugi* §7); un ordine (1 SR e Bestialismo) lo fa tacere. Con gli zombi funziona come con chiunque altro, salvo diverse regole del loro bestiario.

---

# 10. Animali e zombi 🧟 (rimandato)

Restano per il bestiario degli zombi, come già scritto in *Infezione, malattie e cure* §11 e *Controllo di coerenza* §7:
- se gli animali morsi si ammalano o si rialzano, e se la loro carne è sicura;
- se gli zombi attaccano gli animali o li ignorano;
- che cosa fiutano i cani (distanza, tipi di zombi) e se l'abbaiare attira gli zombi più del rumore Forte.

Regole in *Zombi - base.md* §10 (✅ confermato 29/11/2026).

---

# 11. Stato

✅ **Confermato da Massy** (29/11/2026): tutto il file, comprese le parti segnate 🆕. Restano rimandati al bestiario degli zombi il contagio degli animali e il rapporto fra animali e zombi (*Regole delle creature* §10).
