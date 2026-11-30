// Test del motore: stampa solo errori e conteggi. Uso: node sorgenti/test_motore.js
var M = require('./motore.js'), D = require('./sopravvissuti.json');
var ok = 0, err = 0;
function eq(a, b, cosa) { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { err++; console.log('ERRORE', cosa, 'atteso', JSON.stringify(b), 'ottenuto', JSON.stringify(a)); } }
function seq(arr) { var i = 0; return function () { return arr[i++ % arr.length]; }; }

// parametri
eq([1, 2, 9, 10, 11, 20, 28].map(M.parametro), [-4, -4, 0, 0, 1, 5, 9], 'parametro');
// test e critici
eq(M.esitoTest(50, 3).critico, true, 'critico 03 riuscito'); eq(M.esitoTest(2, 2).critico, true, 'critico 02');
eq(M.esitoTest(3, 4).critico, false, 'nessun critico se fallito'); eq(M.esitoTest(97, 97).fallCritico, false, '97 riuscito');
eq(M.esitoTest(50, 97).fallCritico, true, 'fallimento critico 97'); eq(M.esitoTest(53, 21).gradi, 3, 'gradi');
eq(M.esitoTest(150, 99).riuscito, false, '99 fallisce sempre');
eq(M.ritrovamentiDaTest(M.esitoTest(60, 31)), 3, 'ritrovamenti 1 + gradi');
// espressioni
eq(M.tiraEspressione('2d6+3', seq([0, 0.99])).tot, 1 + 6 + 3, 'espressione');
eq(M.tiraEspressione('ciao', Math.random), null, 'espressione errata');

// confronto con i profili del bestiario (Regole delle creature)
function prof(nome) { return D.bestiario.filter(function (b) { return b.nome === nome; })[0]; }
var z = M.calcolaCreatura({ tipo: 'zombi', stazza: 'normale', FOR: 12, PRO: 8, SAL: 12, INT: 1, PER: 10 });
eq([z.strategia, z.movimento, z.pf, z.pfL], [24, 3, 15, 3], 'zombi comune'); eq(z.zone.map(function (x) { return x.pr; }), prof('Zombi comune').zone.map(function (x) { return x.pr; }), 'PR zombi comune');
var b = M.calcolaCreatura({ tipo: 'zombi', stazza: 'grossa', FOR: 18, PRO: 8, SAL: 18, INT: 1, PER: 10 });
eq([b.pf, b.pfL], [26, 4], 'bruto'); eq(b.zone.map(function (x) { return x.pr; }), prof('Bruto').zone.map(function (x) { return x.pr; }), 'PR bruto');
var cane = M.calcolaCreatura({ tipo: 'animale', stazza: 'normale', FOR: 12, PRO: 14, SAL: 12, INT: 7, PER: 15 });
eq([cane.strategia, cane.movimento, cane.pf], [42, 6, 15], 'cane medio');
eq(M.percAttacco({ PRO: 14, FOR: 12 }, { abilita: 20 }), 48, 'morso cane medio');
var civ = M.calcolaCreatura({ tipo: 'umano', stazza: 'normale', FOR: 10, PRO: 10, SAL: 10, INT: 11, PER: 10 });
eq([civ.strategia, civ.movimento, civ.pf], [30, 4, 13], 'civile');

// saccheggio: tabelle complete e regole delle Scorte
eq(D.saccheggio.zone.length, 14, 'zone');
var sacc = D.saccheggio, casa = 'Casa o appartamento';
var r = M.tiraRitrovamento(sacc, casa, 'Toccato', seq([0.0]));          // d100 = 1: gioielli, molto raro
eq([r.d100, r.rarita], [1, 'Molto raro'], 'casa 01');
r = M.tiraRitrovamento(sacc, casa, 'Saccheggiato', seq([0.0, 0.5]));    // molto raro → spazzatura
eq([r.tipo, r.da.d100], ['spazzatura', 1], 'saccheggiato');
r = M.tiraRitrovamento(sacc, casa, 'Toccato', seq([0.05, 0.0]));        // 06 = voce Spazzatura → tabella spazzatura 01
eq([r.tipo, r.d100], ['spazzatura', 1], 'voce spazzatura');
r = M.tiraSpazzatura(sacc, casa, seq([0.21, 0.0]));                      // 22 doppio → tipica d6 = 1
eq([r.doppio, r.testo], [true, sacc.tipica[casa][0]], 'spazzatura doppia');
eq(M.tiraRitrovamento(sacc, casa, 'Spogliato', seq([0.5])).tipo, 'spazzatura', 'spogliato');
eq(M.saccheggia(sacc, casa, 'Intatto', 3, true, Math.random).map(function (x) { return x.scelta.length; }), [2, 2, 2], 'intatto critico');
eq(M.quantita('Razioni (1d4 razioni)', seq([0.99]))[0].tot, 4, 'quantità');
var mille = 0; for (var i = 0; i < 1000; i++) if (M.tiraRitrovamento(sacc, 'Supermercato', 'Toccato', Math.random)) mille++;
eq(mille, 1000, 'mille tiri senza errori');

// iniziativa
var ord = M.ordinaIniziativa([{ nome: 'a', punteggio: 30, strategia: 25, per: 10 }, { nome: 'b', punteggio: 30, strategia: 25, per: 12 }, { nome: 'c', punteggio: 31, strategia: 21 }]);
eq(ord.map(function (x) { return x.nome; }), ['c', 'b', 'a'], 'spareggi');
eq(M.zonaDaD10(prof('Zombi comune').zone, 10), 6, 'd10 0 = testa'); eq(M.zonaDaD10(prof('Cane medio').zone, 2), 0, 'zampe ant.');

var g = M.tiraIniziativa([{ nome: 'z1', strategia: 24, gruppo: 'z', n: 1 }, { nome: 'p', strategia: 24 }, { nome: 'z2', strategia: 24, gruppo: 'z', n: 2 }, { nome: 'z3', strategia: 24, gruppo: 'z', n: 3 }], seq([0.1, 0.5, 0.9, 0.3]), true);
eq([g[0].dado, g[2].dado, g[3].dado, g[1].dado], [2, 2, 2, 10], 'un tiro per gruppo');
var og = M.ordinaIniziativa(g).map(function (x) { return x.nome; }); eq(og, ['p', 'z1', 'z2', 'z3'], 'gruppo unito e in ordine');
// scheda: esempio del manuale (SAL 14: 17 PF al 1°, 38 al 10°; Atletica PRO 15 Esperto 3° = 53%)
var tab = D.scheda.tabellaPF, pg = { livello: 1, car: { FOR: 12, PRO: 15, SAL: 14, PER: 13, INT: 11 }, abil: { Atletica: { g: 2 } }, pred: { Vigore: 2, Riflessi: 1, 'Volontà': 0 } };
var k = M.calcolaPG(pg, tab); eq([k.pfMax, k.psMax, k.strategia, k.movimento, k.pesoMax, k.addestramento], [17, 16, 45, 7, 48, 9], 'attributi PG');
pg.livello = 10; eq(M.calcolaPG(pg, tab).pfMax, 38, 'PF al 10°'); pg.livello = 3; eq(M.testAbilita(pg, M.calcolaPG(pg, tab), 'Atletica', 'PRO'), 53, 'test Atletica');
eq([M.gradoMassimo('Vigore', 1, 2), M.gradoMassimo('Volontà', 8, 0), M.gradoMassimo('Riflessi', 14, 1), M.gradoMassimo('Atletica', 1), M.gradoMassimo('Atletica', 6), M.gradoMassimo('Atletica', 12)], [2, 1, 3, 2, 3, 4], 'tetti');
eq([k.limiti.fame, k.limiti.sete, k.limiti.sonno], [14, 3, 7], 'limiti bisogni');
eq(M.morbo(14, 15).stadio, 2, 'morbo stadio 2'); eq(M.morbo(14, 0).amputazione, true, 'amputazione');
eq(M.percArma(pg, M.calcolaPG(pg, tab), { abilita: 'Atletica', res: 2, resMax: 3 }), 53 - 10, 'arma danneggiata');
eq(M.fineGiornata(k, { fame: 1 }, 'comodo', false), { ps: 6, pf: 6 }, 'fine giornata');
// passi di abilità
eq(M.vociAbilita('Armi da Fuoco o da Mischia, Imbroglio'), [['Armi da Fuoco', 'Armi da Mischia'], ['Imbroglio']], 'voci con o');
eq(M.vociAbilita('una abilità di Armi, Natura')[0].length, 4, 'una abilità di Armi');
var pp = { car: { INT: 14 }, livello: 1, pred: { Vigore: 2, Riflessi: 1, 'Volontà': 0 }, sceltaM: ['Guida'], sceltaA: { 1: 'Guida' }, abil: { Guida: { g: 0, sp: 1 }, Vigore: { g: 0, sp: 0 }, Atletica: { g: 3 } } };
M.ricalcolaGradi(pp);
eq(pp.abil.Guida.g, 3, 'mestiere + attitudine + libero'); eq(pp.abil.Vigore.g, 2, 'predisposizione'); eq(pp.abil.Atletica.sp, 3, 'scheda vecchia: gradi come passi liberi');
eq(M.passiAbilita(pp), { liberi: 10, usati: 4, restano: 6, mestiere: 1, attitudine: 1 }, 'conteggio passi');
pp.livello = 4; eq(M.passiAbilita(pp).liberi, 13, 'un passo per livello dal 2°');
// equipaggiamento
var CAT = D.scheda.catalogo, trova = function (n) { return CAT.filter(function (x) { return x.nome === n; })[0]; };
var sl = M.slotP({ completo: 'Divisa', accessori: ['Tasca nascosta'], contenitori: ['Fodero o aggancio da schiena', 'Bandoliera o cartucciera'], zaini: [{ id: 'a', nome: 'Grande (da trekking)' }] }, trova, {});
eq(sl.length, 4 + 1 + 1 + 1 + 2 + 2, 'caselle [P] da completo, accessori, contenitori, zaino');
var tipo = function (t) { return sl.filter(function (s) { return s.tipo === t; })[0]; };
eq(M.accettaP(tipo('fondina'), { taglia: 'M' }, true, []), '', 'pistola in fondina');
eq(M.accettaP(tipo('fondina'), { taglia: 'P', cat: 'Oggetti vari' }, false, []) !== '', true, 'niente oggetti in fondina');
eq(M.accettaP(tipo('fodero'), { taglia: 'G' }, true, []), '', 'arma grande nel fodero');
eq(M.accettaP(tipo('gen'), { taglia: 'G' }, true, []) !== '', true, 'niente oggetti grandi in tasca');
eq(M.accettaP(tipo('gen'), { taglia: 'P' }, false, [{ taglia: 'P' }]), '', 'due piccoli in una casella');
eq(M.accettaP(tipo('gen'), { taglia: 'P' }, false, [{ taglia: 'M' }]) !== '', true, 'casella piena');
eq(M.accettaP(tipo('nasc'), { taglia: 'M' }, false, []) !== '', true, 'tasca nascosta solo piccoli');
eq(M.accettaP(tipo('band'), { cat: 'Kit', taglia: 'M' }, false, []), '', 'un kit nella bandoliera');
eq(M.caselleOgg({ cat: 'Munizioni', qta: 25, conf: 10 }), 1.5, 'munizioni a confezioni');
eq(M.pesoArmatura([{}, {}, {}, {}, { arm: 'Antiproiettile' }], trova).tot, 6, 'antiproiettile sul torso 6 kg');
eq(M.azioniRound({ movimento: 5 }, { peso: 1, fatica: 3, morbo: 0, ingombroArm: 1 }), { sa: 0, sr: 2, mov: 4, note: ['peso', 'fatica'] }, 'SA e SR del round');
// mezzi e rifugio
var G = D.gruppo;
eq(G.veicoli.length, 9, 'nove veicoli'); eq(G.modifiche.length, 19, 'diciannove modifiche');
var mz = M.calcolaMezzo({ tipo: 'Fuoristrada o pick-up', modifiche: ['Rostro spartizombi', 'Lamiere sulla carrozzeria', 'Gancio di traino'], rimorchio: G.rimorchi[1].nome, agganciato: true, str: 7, caricoBordo: 1100 }, G, { asfalto: true });
eq([mz.str, mz.res, mz.fascia, mz.avvisi.length], [9, 4, 0, 0], 'pick-up con rostro, lamiere e rimorchio');
var sov = M.calcolaMezzo({ tipo: 'Utilitaria', caricoBordo: 2000 }, G);
eq(sov.fascia, 3, 'oltre il doppio non parte');
var mezza = M.calcolaMezzo({ tipo: 'Utilitaria', caricoBordo: Math.round(M.calcolaMezzo({ tipo: 'Utilitaria' }, G).carico * 1.8) }, G);
eq(mezza.fascia, 2, 'quasi il doppio: seconda fascia');
eq(M.calcolaMezzo({ tipo: 'Utilitaria', rimorchio: G.rimorchi[1].nome, agganciato: true }, G).avvisi.length > 0, true, 'rimorchio senza gancio');
var rc = M.riempiCasse([{ taglia: 'MG', qta: 3 }, { taglia: 'P', qta: 1 }, { cat: 'Munizioni', qta: 40, conf: 20 }], 2);
eq(rc.fuori.length, 0, 'casse: tutto dentro');
eq(M.pressioneDa(25, G.pressione), 4, 'pressione di 25 zombi');
eq(M.minutiStrato(4, 2, 6), 3, '4 contro RES 2: 2 Str al minuto');
eq(M.minutiStrato(2, 2, 6), 60, 'pressione pari: 1 Str ogni 10 minuti');
eq(M.minutiStrato(1, 2, 6), null, 'regge');
var as = M.assedio(25, 1, [{ nome: 'Barricata', res: 2, str: 4 }, { nome: 'Porta', res: 1, str: 6 }], G.pressione, 20);
eq([as.zombi, as.pressione, as.tot], [20, 2, 46], 'assedio: 20 al massimo sull\'accesso, uno spinge');
eq(M.attenzione(5, [2, 2]), 6, 'Attenzione al massimo 6');
eq(M.autonomia(10, 4).giorni, 5, 'scorte per 4 persone');
// modifiche
eq(M.applicaQualita('Lenta 1', [{ add: ['Bilanciata 1'] }, { add: ['Bilanciata 1'] }, { add: ['Bilanciata 1'] }]), 'Lenta 1, Bilanciata 2', 'Bilanciata fino a 2');
eq(M.applicaQualita('Sbilanciata 1, Rumoroso', [{ add: ['Bilanciata 1'] }, { add: ['Imprecisa'], toglie: ['Rumoroso'] }]), 'Imprecisa', 'opposte si annullano');
eq(M.danniPiu('1d6+1', 1), '1d6+2', 'danni +1'); eq(M.lavoroMod(1, 6).cc, 3, 'CC: metà di quello dell oggetto');
eq(M.ccMaxGrado(1), 4, 'Addestrato CC 4'); eq(M.esitoLavoro({ riuscito: false }, true).perdeRes, true, 'in fretta: fallimento toglie RES');
eq(M.limiteModArma('lama', { abilita: 'Armi da Mischia', tipo: 'impatto' }) !== '', true, 'affilatura solo sulle lame');
eq(M.limiteModMezzo('vano', 'Utilitaria') !== '', true, 'cuccette solo nel furgone');
eq(M.calcolaMezzo({ tipo: 'Furgone', modifiche: [{ nome: 'Rostro spartizombi', stato: 'lavoro' }, { custom: true, nome: 'X', spazi: 1, peso: 50, e: { str: 2 }, stato: 'fatta' }] }, G).str, M.calcolaMezzo({ tipo: 'Furgone' }, G).str + 2, 'solo le modifiche montate contano');
// ricerca
var ris = M.cercaRegole(D.regole, 'azione scatenante');
eq(ris.length > 0 && ris[0].capitolo, 'c8', 'ricerca azione scatenante');
eq(M.cercaRegole(D.regole, 'capacita').length > 0, true, 'ricerca senza accenti');

console.log('test ok', ok, 'errori', err);
if (err) process.exit(1);
