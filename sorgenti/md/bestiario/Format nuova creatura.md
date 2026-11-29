# Format nuova creatura

Modello da compilare per creare un **animale**, un **PNG umano** o uno **zombi** nuovo, con tutto quello che serve per calcolare i numeri. È lo stesso formato dei profili di *Animali*, *PNG umani* e *Zombi - base*. C'è anche la versione PDF compilabile: **Format nuova creatura - compilabile.pdf** (stessa cartella).

**Stato (29/11/2026):** ✅ **Confermato da Massy** (29/11/2026), comprese le parti nuove (🆕). Le voci 🎲 restano scelte del master.

---

# 1. Guida rapida ai calcoli

Copia questa parte una volta sola: serve per riempire il modello.

**Parametro** di una caratteristica:

| Valore | 1-2 | 3-4 | 5-6 | 7-8 | 9-10 | 11-12 | 13-14 | 15-16 | 17-18 | 19-20 | 21-22 | 23-24 | 25-26 | 27-28 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Parametro | -4 | -3 | -2 | -1 | 0 | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 |

**Formule** (*Regole delle creature* §3-4):

| Voce | Come si calcola |
|---|---|
| Strategia | PRO × 3 |
| Movimento | Movimento della stazza + parametro PRO (minuscola: sempre ½). Umani e zombi: 4 + parametro PRO |
| Test di abilità | caratteristica × 2 + bonus dell'abilità (gli attacchi usano PRO) |
| Bonus delle abilità | Inesperto -10%, Addestrato +5%, Esperto +20%, Specialista +35%, Leggendario +50% |
| Test di attacco | PRO × 2 + abilità dell'arma + Preciso (5% × X); -20% se manca la FOR del requisito (Semplice 5, Complesso 12, Ostico 16) |
| Danni naturali (morsi, artigli, calci, pugni) | dado + metà del parametro FOR (arrotondato verso lo zero) |
| Danni armi da mischia | dado dell'arma + parametro FOR (armi grandi) o metà (medie e piccole); FOR 15+: +1 lesione con le armi grandi |
| PF animali e zombi | Salute + bonus della stazza |
| PF umani | Salute + 3 |
| Livelli 2 e 3 | +10% a test di caratteristica e abilità possedute; PF + il valore per livello; PNG: +1 pezzo d'armatura e +1 arma |

**Stazza** (*Regole delle creature* §5):

| Stazza | Attacchi contro | Movimento | Bonus PF | PF per livello | Razioni al giorno | Cibo ricavabile |
|---|---|---|---|---|---|---|
| Minuscola | -15% | ½ | +0 | +0 | ⅙ | 1 |
| Minuta | -5% | 2 | +1 | +1 | ¼ | 5 |
| Normale | — | 4 | +3 | +2 | ½ | 15 |
| Grossa | +5% | 7 | +8 | +4 | 1 | 25 |
| Imponente | +15% | 10 | +15 | +6 | 5 | 40 |
| Gigante | +30% | 13 | +25 | +10 | 10 | 60 |

**PR per zona**:
- **Umani e zombi**: braccia 5, gambe 5, torso 7, ventre 4, testa 3; ogni punto di parametro SAL positivo (o negativo) aggiunge (o toglie) 1 nell'ordine braccia → gambe → torso → ventre → testa.
- **Animali**: a scelta, prendendo come modello un profilo di taglia simile (cane medio 3/3/5/3/2, cavallo 6/6/8/6/4, orso 6/6/9/6/5).
- **Zone sul d10**: umani 1 braccio sx, 2 braccio dx, 3 gamba sx, 4 gamba dx, 5-7 torso, 8-9 ventre, 0 testa. Per gli animali si scrive quali cifre vanno a ogni zona (es. zampe ant. 1-2, zampe post. 3-4).

**Livello della creatura e livello dei PG** (indicativo): livello 1 ≈ PG 1°-4°; livello 2 ≈ 5°-8°; livello 3 ≈ 9° e oltre.

**Ribellione** (solo animali): domestici 5-25%, selvatici 30-45%, grandi predatori 60%, oppure "non addestrabile".

**Sottotipi**: Aggressivo (o "necessità"), Animalesco, Umano vivo, Zombi.

**Capacità generiche** (basta scrivere il nome): Presa Lacerante, Resistenza Naturale (X), Volo (X), Branco, Cavalcatura, Da Soma, Fiuto, Fuga, Occhi nel Buio, Ombroso, Sciame, Sentinella.

---

# 2. Modello da compilare

Copia da qui in giù e sostituisci i campi tra parentesi quadre.

```markdown
### [Nome della creatura]

*[Descrizione in una o due frasi: che cos'è, dove si trova, come si comporta.]*

*Costruzione* (solo PNG): stile [ ], livello [ ], ramo [ ].

**Statistiche**

- **Tipologia**: [Animale / Umano vivo / Umano morto] ([misure: altezza, lunghezza, peso], stazza [ ]); [sottotipi].
- **Caratteristiche**: Forza [ ], Prontezza [ ], Salute [ ], Intelligenza [ ], Percezione [ ].
- **Abilità**: [abilità +X%, abilità +X%, ...].
- **Ribellione** (animali): [X% / non addestrabile].
- **Equipaggiamento** (PNG e zombi): [armatura per zona; armi; oggetti] [(+1L) per quello che aumenta col livello].
- **Bottino**: [macellazione / equipaggiamento + tasche Nd6 / ...]; cianfrusaglie ([N]).

**Combattimento**

- Strategia [PRO × 3]; Movimento [ ] [(volo X)] [(in acqua X)].
- **[ ] PF** [+[ ]L]; AD [ ] [Resistenza Naturale (X)].
- [Zona (cifre d10) PR, Zona (cifre) PR, ...].
- [n] **[Attacco]**: [Lotta / Mischia / Distanza / Fuoco] [ ]%; [dado+bonus] danni da [tipo] e [N] lesion[e/i]; [proprietà]; [Contagioso (certo / -40%), solo per gli zombi].

**Capacità speciali**

- [n] **[Nome]**: [effetto in una o due frasi, con costo in SA/SR/PS e durata].

**Solo zombi**: pressione [1 / 3 / 0,5]; si arrampica [sì/no]; sensi [come il comune / olfatto acuto: ignora Passo tra i Morti III]; ceppo del Morbo [base / diverso: ...].

**Note per il master**: [dove si incontra, quanti insieme, tattica, cosa succede se...].
```

---

# 3. Controllo finale

Prima di usare la creatura al tavolo, verifica:
- [ ] Strategia = PRO × 3; Movimento = stazza + parametro PRO.
- [ ] Ogni attacco = PRO × 2 + abilità (+ Preciso, - requisito); i danni hanno il bonus di FOR giusto.
- [ ] PF secondo la stazza (o Salute + 3 per gli umani) e aumento per livello scritto.
- [ ] PR di tutte le zone, con le cifre del d10 se non è umana.
- [ ] Voci [2] e [3] solo per quello che arriva ai livelli alti.
- [ ] Zombi: quali attacchi contagiano e quanto conta nella pressione.
- [ ] Niente mutanti, poteri strani o tecnologia fantascientifica (regola del progetto).
