// Motore di calcolo di Sopravvissuti: funzioni pure, testate da test_motore.js.
// Ogni funzione che tira dadi riceve rnd() (0 <= x < 1), così i test sono ripetibili.
(function (root) {
  'use strict';

  function d(n, rnd) { return Math.floor(rnd() * n) + 1; }

  // "2d6+3", "1d4-1", "d100", "3" → {tot, dadi:[...], mod, testo}
  function tiraEspressione(espr, rnd) {
    var s = String(espr).replace(/\s+/g, '').toLowerCase().replace(/^\+/, '');
    if (!/^([+-]?(\d*d\d+|\d+))+$/.test(s)) return null;
    var parti = s.match(/[+-]?(\d*d\d+|\d+)/g), tot = 0, dadi = [], mod = 0;
    parti.forEach(function (p) {
      var segno = p[0] === '-' ? -1 : 1; p = p.replace(/^[+-]/, '');
      var m = p.match(/^(\d*)d(\d+)$/);
      if (m) {
        var n = m[1] ? parseInt(m[1], 10) : 1, f = parseInt(m[2], 10);
        for (var i = 0; i < Math.min(n, 100); i++) { var v = d(f, rnd); dadi.push(segno * v); tot += segno * v; }
      } else { mod += segno * parseInt(p, 10); tot += segno * parseInt(p, 10); }
    });
    return { tot: tot, dadi: dadi, mod: mod, testo: s };
  }

  // Test d100 (cap. 2 §6): riesce se tiro <= valore.
  // Critico: 01-02, o 01-05 se riuscito comunque; fallimento critico 99-100, o 96-100 se fallito comunque.
  function esitoTest(valore, tiro) {
    var ok = tiro <= valore;
    var critico = tiro <= 2 || (ok && tiro <= 5);
    var fallCritico = tiro >= 99 || (!ok && tiro >= 96);
    if (critico) ok = true;
    if (fallCritico) ok = false;
    var margine = Math.abs(valore - tiro);
    return { riuscito: ok, critico: critico, fallCritico: fallCritico, margine: margine, gradi: Math.floor(margine / 10) };
  }

  // ---------------------------------------------------------------- saccheggio (cap. 13)
  function ritrovamentiDaTest(es) { return es.riuscito ? 1 + es.gradi : 0; }

  function voceDa(tabella, n) {
    for (var i = 0; i < tabella.length; i++) if (n >= tabella[i].da && n <= tabella[i].a) return tabella[i];
    return null;
  }

  // Tira le quantità tra parentesi: "(1d4 razioni)" → [{espr:'1d4', tot:3}]
  function quantita(testo, rnd) {
    var out = [], re = /(\d*d\d+(?:[+-]\d+)?)/g, m;
    while ((m = re.exec(testo))) { var t = tiraEspressione(m[1], rnd); if (t) out.push({ espr: m[1], tot: t.tot }); }
    return out;
  }

  function tiraSpazzatura(sacc, zona, rnd) {
    var n = d(100, rnd), v = voceDa(sacc.spazzatura, n);
    var doppio = n % 11 === 0 || n === 100;
    var r = { tipo: 'spazzatura', d100: n, testo: v ? v.testo : '?', rarita: v ? v.rarita : '', quantita: [] };
    if (doppio && sacc.tipica[zona]) {
      var k = d(6, rnd);
      r.doppio = true; r.d6 = k; r.testo = sacc.tipica[zona][k - 1]; r.rarita = 'tipica della zona';
    }
    return r;
  }

  // Un ritrovamento. scorte: 'Intatto' | 'Toccato' | 'Saccheggiato' | 'Spogliato'
  function tiraRitrovamento(sacc, zona, scorte, rnd) {
    if (scorte === 'Spogliato') { var s = tiraSpazzatura(sacc, zona, rnd); s.motivo = 'luogo spogliato'; return s; }
    var z = null;
    for (var i = 0; i < sacc.zone.length; i++) if (sacc.zone[i].nome === zona) z = sacc.zone[i];
    if (!z) return null;
    var n = d(100, rnd), v = voceDa(z.voci, n);
    var r = { tipo: 'voce', d100: n, testo: v.testo, rarita: v.rarita, quantita: quantita(v.testo, rnd) };
    if (v.spazzatura) { var sp = tiraSpazzatura(sacc, zona, rnd); sp.da = r; sp.motivo = 'voce Spazzatura'; return sp; }
    if (scorte === 'Saccheggiato' && (v.rarita === 'Raro' || v.rarita === 'Molto raro')) {
      var sp2 = tiraSpazzatura(sacc, zona, rnd); sp2.da = r; sp2.motivo = 'qualcuno è passato prima (' + v.rarita.toLowerCase() + ')'; return sp2;
    }
    return r;
  }

  // Tutta la ricerca: n ritrovamenti; con Intatto e successo critico ogni ritrovamento ha due tiri tra cui scegliere.
  function saccheggia(sacc, zona, scorte, n, critico, rnd) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var a = tiraRitrovamento(sacc, zona, scorte, rnd);
      if (scorte === 'Intatto' && critico) out.push({ scelta: [a, tiraRitrovamento(sacc, zona, scorte, rnd)] });
      else out.push({ scelta: [a] });
    }
    return out;
  }

  // ---------------------------------------------------------------- creature (Regole delle creature, Format)
  function parametro(v) { return Math.ceil(v / 2) - 5; }

  var STAZZE = {
    minuscola: { attacchi: -15, mov: 0.5, pf: 0, pfL: 0 },
    minuta: { attacchi: -5, mov: 2, pf: 1, pfL: 1 },
    normale: { attacchi: 0, mov: 4, pf: 3, pfL: 2 },
    grossa: { attacchi: 5, mov: 7, pf: 8, pfL: 4 },
    imponente: { attacchi: 15, mov: 10, pf: 15, pfL: 6 },
    gigante: { attacchi: 30, mov: 13, pf: 25, pfL: 10 }
  };
  var GRADI_ABILITA = { inesperto: -10, addestrato: 5, esperto: 20, specialista: 35, leggendario: 50 };

  // PR di umani e zombi: base 5/5/7/4/3; ogni punto di parametro SAL aggiunge (o toglie) 1 nell'ordine braccia → gambe → torso → ventre → testa.
  function prUmani(sal) {
    var pr = { Braccia: 5, Gambe: 5, Torso: 7, Ventre: 4, Testa: 3 }, ord = ['Braccia', 'Gambe', 'Torso', 'Ventre', 'Testa'];
    var p = parametro(sal), segno = p < 0 ? -1 : 1;
    for (var i = 0; i < Math.abs(p); i++) pr[ord[i % 5]] = Math.max(0, pr[ord[i % 5]] + segno);
    return pr;
  }
  function zoneUmane(sal) {
    var pr = prUmani(sal);
    return [['Braccio sx', '1', 'Braccia'], ['Braccio dx', '2', 'Braccia'], ['Gamba sx', '3', 'Gambe'], ['Gamba dx', '4', 'Gambe'],
      ['Torso', '5-7', 'Torso'], ['Ventre', '8-9', 'Ventre'], ['Testa', '0', 'Testa']].map(function (z) { return { nome: z[0], cifre: z[1], pr: pr[z[2]] }; });
  }

  // c: {tipo:'animale'|'umano'|'zombi', stazza, FOR, PRO, SAL, INT, PER, livello}
  function calcolaCreatura(c) {
    var st = STAZZE[c.stazza] || STAZZE.normale, lv = Math.max(1, Math.min(3, c.livello || 1));
    var pPRO = parametro(c.PRO), pFOR = parametro(c.FOR);
    var mov;
    if (c.tipo === 'animale') mov = c.stazza === 'minuscola' ? 0.5 : st.mov + pPRO;
    else mov = 4 + pPRO;
    // zombi: per livello come gli umani (+3), o di più con la stazza (Bruto grosso +4)
    var pfL = c.tipo === 'umano' ? 3 : c.tipo === 'zombi' ? Math.max(3, st.pfL) : st.pfL;
    var pf = c.SAL + (c.tipo === 'umano' ? 3 : st.pf) + pfL * (lv - 1);
    return {
      parametri: { FOR: pFOR, PRO: pPRO, SAL: parametro(c.SAL), INT: parametro(c.INT), PER: parametro(c.PER) },
      strategia: c.PRO * 3, movimento: Math.max(0.5, mov), pf: pf, pfL: pfL,
      bonusLivello: 10 * (lv - 1),
      zone: c.tipo === 'animale' ? null : zoneUmane(c.SAL),
      attaccatoCon: st.attacchi,
      danniNaturali: Math.trunc(pFOR / 2)
    };
  }

  // Test di attacco = PRO × 2 + abilità + Preciso (5% × X) + 10% per livello oltre il 1°; -20% se manca la FOR del requisito.
  function percAttacco(c, a) {
    var req = { semplice: 5, complesso: 12, ostico: 16 }[a.requisito || ''] || 0;
    var v = c.PRO * 2 + (a.abilita || 0) + 5 * (a.preciso || 0) + 10 * ((c.livello || 1) - 1);
    if (req && c.FOR < req) v -= 20;
    return v;
  }

  // ---------------------------------------------------------------- iniziativa (cap. 8 §3)
  // Ordine: Strategia + 1d10; pari: Strategia, poi Percezione, poi un dado (spareggio).
  // perGruppo: le creature con lo stesso "gruppo" (es. tutti gli zombi comuni) tirano un solo d10 e restano vicine nell'ordine
  function tiraIniziativa(lista, rnd, perGruppo) {
    var tiri = {};
    return lista.map(function (x) {
      var k = perGruppo && x.gruppo ? x.gruppo : null, t = k && tiri[k];
      if (!t) { t = { dado: x.dadoFisso ? x.dado : d(10, rnd), sp: rnd() }; if (k) tiri[k] = t; }
      return Object.assign({}, x, { dado: t.dado, punteggio: (x.strategia || 0) + t.dado, spareggio: t.sp });
    });
  }
  function ordinaIniziativa(lista) {
    return lista.slice().sort(function (a, b) {
      return (b.punteggio - a.punteggio) || ((b.strategia || 0) - (a.strategia || 0)) || ((b.per || 0) - (a.per || 0)) || ((b.spareggio || 0) - (a.spareggio || 0)) || ((a.n || 0) - (b.n || 0));
    });
  }

  // Zona colpita su d10 (0 = 10 sul dado → cifra 0)
  function zonaDaD10(zone, n) {
    var cifra = n % 10;
    for (var i = 0; i < zone.length; i++) {
      var c = zone[i].cifre.split('-').map(Number), lo = c[0], hi = c.length > 1 ? c[1] : c[0];
      if (cifra >= lo && cifra <= hi) return i;
    }
    return -1;
  }

  // Normalizza per la ricerca: minuscole, senza accenti
  function normalizza(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'");
  }
  // Ricerca nelle sezioni delle regole: tutte le parole devono comparire. Punteggio: titolo vale di più.
  function cercaRegole(regole, domanda, gruppi) {
    var parole = normalizza(domanda).split(/\s+/).filter(function (p) { return p.length > 1; });
    if (!parole.length) return [];
    var out = [];
    regole.forEach(function (c) {
      if (gruppi && gruppi.indexOf(c.gruppo) < 0) return;
      c.sezioni.forEach(function (s) {
        var tit = normalizza(s.titolo), txt = normalizza(s.testo), punti = 0;
        for (var i = 0; i < parole.length; i++) {
          var p = parole[i], inT = tit.indexOf(p) >= 0, n = txt.split(p).length - 1;
          if (!inT && !n) return;
          punti += (inT ? 20 : 0) + Math.min(n, 4);
        }
        var frase = parole.join(' ');
        if (parole.length > 1) { if (tit.indexOf(frase) >= 0) punti += 40; punti += 8 * Math.min(txt.split(frase).length - 1, 2); }
        // parola chiave in grassetto (definizione): vale come il titolo
        var ch = normalizza(s.chiavi || '');
        if (ch.indexOf(frase) >= 0) punti += 30;
        if (normalizza(c.titolo).indexOf(parole[0]) >= 0) punti += 5;
        if (c.gruppo === 'manuale') punti += 1;
        out.push({ capitolo: c.id, sezione: s.id, punti: punti });
      });
    });
    return out.sort(function (a, b) { return b.punti - a.punti; });
  }


  // ---------------------------------------------------------------- scheda del personaggio (cap. 2-4, Scheda del personaggio)
  var GRADI = [-10, 5, 20, 35, 50], NOMI_GRADI = ['Inesperto', 'Addestrato', 'Esperto', 'Specialista', 'Leggendario'];
  var TS = ['Vigore', 'Riflessi', 'Volontà'], TETTO_TS = { 2: 4, 1: 3, 0: 1 };
  var CASELLE_TAGLIA = { MP: 0.25, P: 0.5, M: 1, G: 2, MG: 4 };
  // grado massimo di un'abilità: creazione Esperto, Specialista dal 6°, Leggendario dal 12°; tiri salvezza fermi alla predisposizione al 1° e poi al tetto
  function gradoMassimo(abilita, livello, pred) {
    var m = livello >= 12 ? 4 : livello >= 6 ? 3 : 2;
    if (TS.indexOf(abilita) >= 0) { var p = pred == null ? 0 : pred; return livello <= 1 ? p : Math.min(m, TETTO_TS[p]); }
    return m;
  }
  function pfTabella(tab, sal, livello) {
    var riga = tab[livello] || tab[String(livello)]; if (!riga) return 3;
    var p = Math.max(-4, Math.min(5, parametro(sal)));
    return riga[p + 4];
  }
  // pg: {livello, car:{FOR,PRO,SAL,PER,INT}, abil:{nome:{g,mod,temp}}, pred:{Vigore,Riflessi,Volontà}, zone:[{pr}], fatica:{liv}}
  function calcolaPG(pg, tabPF) {
    var c = pg.car, lv = Math.max(1, Math.min(21, pg.livello || 1)), P = {};
    ['FOR', 'PRO', 'SAL', 'PER', 'INT'].forEach(function (k) { P[k] = parametro(c[k]); });
    var abil = {};
    Object.keys(pg.abil || {}).forEach(function (n) {
      var a = pg.abil[n] || {}, g = Math.max(0, Math.min(4, a.g || 0));
      abil[n] = { grado: g, valore: GRADI[g], tot: GRADI[g] + (+a.mod || 0) + (+a.temp || 0), max: gradoMassimo(n, lv, (pg.pred || {})[n]) };
    });
    var sal = c.SAL;
    return {
      parametri: P, livello: lv,
      pfMax: sal + pfTabella(tabPF, sal, lv), psMax: c.PER + 3 + (lv - 1),
      strategia: c.PRO * 3, movimento: 4 + P.PRO, bonusCac: P.FOR, bonusCacMeta: Math.trunc(P.FOR / 2),
      colpiMirati: P.PER * 5, pesoMax: c.FOR * 4, addestramento: 8 + P.INT,
      limiti: { fame: sal, sete: Math.ceil(sal / 5), sonno: Math.ceil(sal / 2) },
      recuperoPF: Math.max(1, 2 + P.SAL), zone: zoneUmane(sal), abil: abil,
      oreMorbo: sal, morteA: -sal
    };
  }
  // valore di un test: abilità = CAR × 2 + abilità + livello + modificatori; caratteristica = CAR × 5 + livello
  function testAbilita(pg, k, nome, car) { var a = k.abil[nome] || { tot: -10 }; return pg.car[car] * 2 + a.tot + k.livello; }
  function testCaratteristica(pg, k, car) { return pg.car[car] * 5 + k.livello; }
  // arma: PRO × 2 + abilità + livello + mod dell'arma, -10% per ogni RES persa
  function percArma(pg, k, arma) {
    var a = k.abil[arma.abilita] || { tot: -10 };
    var persa = Math.max(0, (+arma.resMax || 0) - (+arma.res || 0));
    return pg.car.PRO * 2 + a.tot + k.livello + (+arma.mod || 0) - 10 * persa;
  }
  // ingombro: oltre il Peso Trasportabile fino a 1,5× -2 SA e -10% PRO; fino a 2× in più -1 SA -1 SR -20% PRO; oltre non ti muovi
  function ingombro(peso, pesoMax, pesoArmature) {
    var liv = peso <= pesoMax ? 0 : peso <= pesoMax * 1.5 ? 1 : peso <= pesoMax * 2 ? 2 : 3;
    return { livello: liv, testo: ['', '-2 SA, -10% ai test su PRO', '-3 SA, -1 SR, -20% su PRO, niente azioni fisiche complesse', 'non ti muovi'][liv],
      armatura: Math.floor((pesoArmature || 0) / 15) };
  }
  // Morbo: ore per stadio = SAL; stadio 1 Incubazione, 2 Febbre, 3 Agonia
  function morbo(sal, ore) {
    var st = Math.min(3, 1 + Math.floor(ore / sal));
    return { stadio: st, restano: st < 3 ? sal - (ore % sal) : null, amputazione: ore < 1 };
  }
  // fine giornata: PS = recupera 6 - giorni segnati nei bisogni (min 0), riposo precario -2, comodo +1 (+2 PF); niente PF con la febbre
  function fineGiornata(k, stato, riposo, febbre) {
    var segnati = (stato.fame || 0) + (stato.sete || 0) + (stato.sonno || 0);
    var ps = Math.max(0, 6 - segnati + (riposo === 'precario' ? -2 : riposo === 'comodo' ? 1 : 0));
    var pf = febbre ? 0 : k.recuperoPF + (riposo === 'comodo' ? 2 : 0);
    return { ps: ps, pf: pf };
  }

  // ---------------------------------------------------------------- passi di abilità (cap. 3 §1, §7-8; cap. 4 §5)
  // Mestiere: 2 passi su 2 delle sue 3 abilità. Attitudine: 2 passi su 2 delle sue 4 voci (una voce può offrire più abilità).
  // Liberi: 8 + parametro INT alla creazione (mai su Vigore, Riflessi, Volontà) + 1 per ogni livello dal 2°.
  var ARMI = ['Armi a Distanza', 'Armi da Fuoco', 'Armi da Lotta', 'Armi da Mischia'];
  function vociAbilita(testo) {
    return String(testo || '').split(/,\s*/).map(function (v) { return v.trim(); }).filter(Boolean).map(function (v) {
      if (/^una abilit. di Armi/i.test(v)) return ARMI.slice();
      var m = v.match(/^(\S+)\s+(.+?)\s+o\s+((?:da|a)\s.+)$/);
      return m ? [m[1] + ' ' + m[2], m[1] + ' ' + m[3]] : [v];
    });
  }
  function passiLiberiTotali(pg) { return 8 + parametro((pg.car || {}).INT || 10) + Math.max(0, (pg.livello || 1) - 1); }
  function gradoFisso(pg, nome) {
    var base = TS.indexOf(nome) >= 0 ? ((pg.pred || {})[nome] || 0) : 0;
    var m = (pg.sceltaM || []).indexOf(nome) >= 0 ? 1 : 0, sa = pg.sceltaA || {};
    var a = Object.keys(sa).some(function (k) { return sa[k] === nome; }) ? 1 : 0;
    return Math.min(4, base + Math.min(2, m + a));
  }
  // ricalcola i gradi dai passi; le schede vecchie (senza sp) diventano passi liberi
  function ricalcolaGradi(pg) {
    Object.keys(pg.abil || {}).forEach(function (n) {
      var x = pg.abil[n], f = gradoFisso(pg, n);
      if (x.sp == null) x.sp = Math.max(0, (x.g || 0) - f);
      x.g = Math.min(4, f + x.sp);
    });
    return pg;
  }
  function passiAbilita(pg) {
    var usati = 0; Object.keys(pg.abil || {}).forEach(function (n) { usati += pg.abil[n].sp || 0; });
    var tot = passiLiberiTotali(pg);
    return { liberi: tot, usati: usati, restano: tot - usati, mestiere: (pg.sceltaM || []).length, attitudine: Object.keys(pg.sceltaA || {}).length };
  }

  // ---------------------------------------------------------------- equipaggiamento (cap. 7 §2-3)
  // Caselle [P]: tasche del completo, accessori (tasca nascosta), contenitori a portata di mano, tasche esterne degli zaini.
  // Ogni casella [P] vale 1 casella (1 medio, 2 piccoli o 4 molto piccoli); niente oggetti grandi, salvo il fodero.
  var ORDINE_TAGLIE = ['MP', 'P', 'M', 'G', 'MG'];
  function tagliaN(t) { var i = ORDINE_TAGLIE.indexOf(t); return i < 0 ? 2 : i; }
  function numero(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
  function qtaDi(o) { return o.qta == null || o.qta === '' ? 1 : numero(o.qta); }
  // caselle occupate da una riga: le munizioni contano a confezioni (ogni confezione è un oggetto piccolo)
  function caselleOgg(o) {
    if (o.cat === 'Munizioni') return Math.ceil(qtaDi(o) / Math.max(1, numero(o.conf) || 10)) * CASELLE_TAGLIA.P;
    return (CASELLE_TAGLIA[o.taglia] || 1) * Math.max(0, qtaDi(o));
  }
  function tipoContenitore(nome, note) {
    var s = (nome + ' ' + (note || '')).toLowerCase();
    if (/fondina/.test(s)) return 'fondina';
    if (/fodero|aggancio da schiena/.test(s)) return 'fodero';
    if (/bandoliera|cartucciera/.test(s)) return 'band';
    if (/tasca nascosta/.test(s)) return 'nasc';
    return 'gen';
  }
  var NOMI_SLOT = { gen: 'tasca', fondina: 'fondina', fodero: 'fodero', band: 'bandoliera', nasc: 'tasca nascosta' };
  // v = { completo, accessori[], contenitori[], zaini[{id, nome}] }, trova(nome) -> voce del catalogo
  function slotP(v, trova, extra) {
    var out = [], agg = function (chiave, cont, tipo, n) { for (var j = 0; j < n; j++) out.push({ key: chiave + ':' + j, cont: cont, tipo: tipo }); };
    var c = v.completo && trova(v.completo);
    if (c) {
      agg('completo', c.nome, 'gen', numero(c.campi['Caselle [P]']));
      if (/fondina/i.test(c.campi.Note || '')) agg('completo-fondina', c.nome, 'fondina', 1);
    }
    (v.accessori || []).forEach(function (n, i) { var a = trova(n); if (a && /\[P\]/.test(a.campi.Effetto || '')) agg('acc' + i, a.nome, tipoContenitore(a.nome), 1); });
    (v.contenitori || []).forEach(function (n, i) { var a = trova(n); if (a) agg('cont' + i, a.nome, tipoContenitore(a.nome, a.campi.Note), numero(a.campi['Caselle [P]'])); });
    (v.zaini || []).forEach(function (z) { var a = trova(z.nome); var m = a && /(\d+)\s*\[P\]/.exec(a.campi.Note || ''); if (m) agg('zest-' + z.id, 'Zaino ' + a.nome.split(' (')[0].toLowerCase() + ' (tasca esterna)', 'gen', +m[1]); });
    if (extra && extra.trasportatore && (c || (v.accessori || []).length)) agg('te', 'Trasportatore Eccelso', 'gen', 1);
    return out;
  }
  // '' se l'oggetto entra nella casella [P], altrimenti il motivo. dentro = oggetti già nella casella (escluso questo)
  function accettaP(slot, o, arma, dentro) {
    var t = tagliaN(o.taglia), occ = (dentro || []).reduce(function (s, x) { return s + caselleOgg(x); }, 0);
    if (slot.tipo === 'fondina') { if (!arma) return 'solo armi'; if (t > 2) return 'arma troppo grande'; return dentro.length ? 'già occupata' : ''; }
    if (slot.tipo === 'fodero') { if (!arma) return 'solo armi'; if (t > 3) return 'arma troppo grande'; return dentro.length ? 'già occupato' : ''; }
    if (slot.tipo === 'band') {
      if (o.cat === 'Kit') return dentro.length ? 'già occupata' : '';
      if (o.cat !== 'Munizioni' && t > 1) return 'solo munizioni, oggetti piccoli o 1 kit';
      if (dentro.some(function (x) { return x.cat === 'Kit'; })) return 'c\'è già un kit';
    }
    if (slot.tipo === 'nasc' && t > 1) return 'solo oggetti piccoli';
    if (t > 2) return 'troppo grande per una tasca';
    if (occ + caselleOgg(o) > 1) return occ ? 'non c\'è abbastanza posto' : 'occupa più di una casella';
    return '';
  }
  // armatura indossata: unità per zona (braccia 1, gambe 2, torso 3, ventre 1, testa 1)
  var UNITA_ZONA = [1, 1, 2, 2, 3, 1, 1];
  function modFatte(o) { return (o.mods || []).filter(function (x) { return x.stato === 'fatta'; }); }
  function pesoArmatura(zone, trova) {
    var tot = 0, righe = [];
    (zone || []).forEach(function (z, i) { var a = z.arm && trova(z.arm); if (!a) return; var w = (numero(a.campi.Peso) + modFatte(z).reduce(function (s, x) { return s + numero(x.peso); }, 0)) * UNITA_ZONA[i]; tot += w; righe.push({ zona: i, nome: a.nome, unita: UNITA_ZONA[i], peso: w }); });
    return { tot: Math.round(tot * 10) / 10, righe: righe };
  }
  // malus delle armature: Rigida -5% Atletica e Furtività per zona coperta oltre la seconda (max -15%); Rumorosa -10% Furtività per muoversi
  function malusArmatura(zone, trova) {
    var rig = 0, rum = false;
    (zone || []).forEach(function (z) { var a = z.arm && trova(z.arm); if (!a) return; var n = (a.campi.Note || '') + ' ' + modFatte(z).map(function (x) { return (x.add || []).join(' '); }).join(' '); if (/Rigida/.test(n)) rig++; if (/Rumorosa/.test(n)) rum = true; });
    return { rigida: -Math.min(15, Math.max(0, rig - 2) * 5), rumorosa: rum ? -10 : 0 };
  }
  // SA, SR e Movimento del round con i malus di peso, fatica, Morbo e armature
  function azioniRound(k, opz) {
    var sa = 3, sr = 3, note = [];
    var pes = [[0, 0], [2, 0], [3, 1], [3, 1]][opz.peso || 0]; sa -= pes[0]; sr -= pes[1]; if (opz.peso) note.push('peso');
    var fat = [[0, 0], [0, 0], [0, 1], [1, 1], [2, 1], [3, 3]][opz.fatica || 0]; sa -= fat[0]; sr -= fat[1]; if (fat[0] || fat[1]) note.push('fatica');
    if (opz.morbo === 2) { sr -= 1; note.push('Morbo'); } if (opz.morbo === 3) { sa -= 1; note.push('Morbo'); }
    var mov = k.movimento - (opz.ingombroArm || 0);
    if (opz.gambaKO || opz.peso === 3) mov = opz.peso === 3 ? 0 : Math.floor(mov / 2);
    return { sa: Math.max(0, sa), sr: Math.max(0, sr), mov: Math.max(0, mov), note: note };
  }

  // ---------------------------------------------------------------- mezzi (cap. 7 §17, cap. 11)
  // m = { tipo, modifiche[nomi], rimorchio, agganciato, str, instab, carico (kg a bordo), sediliAbbattuti }; G = DATI.gruppo
  var CASELLE_CASSA = 24;
  function calcolaMezzo(m, G, opz) {
    opz = opz || {};
    var v = (G.veicoli || []).filter(function (x) { return x.nome === m.tipo; })[0]; if (!v) return null;
    var tutte = (m.modifiche || []).map(function (n) {
      if (typeof n === 'string') { var c = G.modifiche.filter(function (x) { return x.nome === n || x.breve === n; })[0]; return c && { def: c, fatta: true }; }
      var d = n.custom ? n : G.modifiche.filter(function (x) { return x.nome === n.nome || x.breve === n.nome; })[0]; return d && { def: d, fatta: n.stato === 'fatta' };
    }).filter(Boolean);
    var mods = tutte.filter(function (x) { return x.fatta; }).map(function (x) { return x.def; });
    var r = { base: v, str: v.str, res: v.res, instab: v.instab, kml: v.kml, vel: v.vel, serbatoio: v.serbatoio, posti: v.posti, fortuna: v.fortuna, casse: v.casse,
      carico: v.carico, spazi: v.spazi, spaziUsati: 0, pesoMod: 0, rumore: v.rumore, grate: false, gancio: false, letti: 0, copertura: 0, note: [], avvisi: [] };
    if (m.sediliAbbattuti && v.nome === 'Utilitaria') { r.posti = 2; r.fortuna = 0; r.casse = 8; }
    mods.forEach(function (x) {
      var e = x.e || {}; r.pesoMod += numero(x.peso);
      if (e.str) r.str += e.str; if (e.res) r.res += e.res; if (e.instab) r.instab += e.instab; if (e.kml) r.kml += e.kml;
      if (e.vel) r.vel = Math.round(r.vel * e.vel); if (e.serbatoio) r.serbatoio = Math.round(r.serbatoio * e.serbatoio);
      if (e.casse) r.casse += e.casse; if (e.occupaCasse) r.casse -= e.occupaCasse; if (e.rumore) r.rumore = e.rumore;
      if (e.grate) r.grate = true; if (e.gancio) r.gancio = true; if (e.letti) r.letti += e.letti; if (e.copertura) r.copertura = e.copertura;
    });
    tutte.forEach(function (x) { r.spaziUsati += numero(x.def.spazi); });
    if (r.spaziUsati > r.spazi) r.avvisi.push('Spazi di modifica superati: ' + r.spaziUsati + ' su ' + r.spazi);
    r.carico = Math.max(0, r.carico - r.pesoMod);
    var rim = m.rimorchio && m.agganciato ? (G.rimorchi || []).filter(function (x) { return x.nome === m.rimorchio; })[0] : null;
    if (rim) {
      var bici = /bici/i.test(rim.nome);
      if (!bici && !r.gancio) r.avvisi.push('Per il rimorchio serve il gancio di traino');
      if (/solo trattore o fuoristrada/.test(rim.nome) && !/Trattore|Fuoristrada/.test(v.nome)) r.avvisi.push('Questo rimorchio lo tirano solo trattore o fuoristrada');
      r.carico += rim.carico; r.casse += rim.casse; r.instab += rim.instab; r.kml += rim.kml; if (rim.vel) r.vel = Math.min(r.vel, rim.vel); r.letti += rim.letti;
    }
    r.rimorchio = rim;
    // chi guida: Asfalto Bruciato -2 Instabilità, Pilota Furioso -1
    if (opz.asfalto) { r.instab -= 2; r.note.push('Asfalto Bruciato -2'); }
    if (opz.pilota) { r.instab -= 1; r.note.push('Pilota Furioso -1'); }
    // sovraccarico (cap. 11 §3)
    var c = m.caricoBordo || 0, f = c <= r.carico ? 0 : c <= r.carico * 1.5 ? 1 : c <= r.carico * 2 ? 2 : 3;
    r.fascia = f; r.caricoBordo = c;
    if (f === 1) { r.instab += 1; r.kml -= 1; r.vel = Math.round(r.vel * 0.75); }
    if (f === 2) { r.instab += 2; r.kml -= 2; r.vel = Math.round(r.vel / 2); }
    r.instab = Math.max(0, r.instab); r.kml = v.kml ? Math.max(1, r.kml) : 0;
    r.strAtt = m.str == null ? r.str : m.str;
    r.instabCorsa = Math.min(10, r.instab + Math.max(0, r.str - r.strAtt) + (m.instabExtra || 0));
    r.km = Math.round((m.litri == null ? r.serbatoio : m.litri) * r.kml);
    r.metriRound = Math.round(r.vel / 30 * 40);
    return r;
  }
  var FASCE_CARICO = ['normale', 'fino a +50%: +1 Instabilità, -1 km/l, velocità -¼', 'fino al doppio: +2 Instabilità, -2 km/l, velocità dimezzata, guasti ai test di Guida falliti', 'oltre il doppio: non parte'];
  // riempie le casse da 24 caselle nell'ordine (primo che entra)
  function riempiCasse(ogg, nCasse) {
    var casse = []; for (var i = 0; i < Math.ceil(nCasse); i++) casse.push({ n: i + 1, cap: Math.min(CASELLE_CASSA, (nCasse - i) * CASELLE_CASSA), usate: 0, peso: 0, ogg: [] });
    var fuori = [];
    ogg.forEach(function (o) {
      var c = caselleOgg(o), w = numero(o.peso) * qtaDi(o), k = casse.filter(function (x) { return x.cap - x.usate >= c - 1e-9; })[0];
      if (!k && c > CASELLE_CASSA) { // oggetti grandi o in quantità: si dividono fra le casse
        var resto = c; casse.forEach(function (x) { if (resto <= 0) return; var q = Math.min(resto, x.cap - x.usate); if (q > 0) { x.usate += q; x.peso += w * q / c; x.ogg.push(o); resto -= q; } });
        if (resto > 1e-9) fuori.push(o); return;
      }
      if (!k) { fuori.push(o); return; }
      k.usate += c; k.peso += w; k.ogg.push(o);
    });
    return { casse: casse, fuori: fuori, usate: casse.reduce(function (s, x) { return s + x.usate; }, 0) };
  }

  // ---------------------------------------------------------------- rifugio (cap. 12)
  function pressioneDa(zombi, tabella) {
    var p = 0; (tabella || []).forEach(function (r) { if (zombi >= r[0]) p = r[1]; }); return zombi > 0 ? p : 0;
  }
  // minuti per sfondare uno strato: null = regge
  function minutiStrato(pressione, res, str, noPressione) {
    if (noPressione || str <= 0) return str <= 0 ? 0 : null;
    if (pressione === 0) return res === 0 ? str : null;
    if (pressione > res) return Math.ceil(str / (pressione - res));
    if (pressione === res) return str * 10;
    return null;
  }
  // strati dall'esterno all'interno: [{nome, res, str, noPressione}] -> minuti totali e cedimento per strato
  function assedio(zombi, persone, strati, tabella, maxAccesso) {
    var z = Math.min(zombi, maxAccesso || zombi), p = Math.max(0, pressioneDa(z, tabella) - (persone || 0)), tot = 0, righe = [];
    for (var i = 0; i < strati.length; i++) {
      var s = strati[i], min = minutiStrato(p, s.res, s.str, s.noPressione);
      righe.push({ nome: s.nome, minuti: min });
      if (min == null) return { pressione: p, zombi: z, righe: righe, tot: null, regge: s.nome };
      tot += min;
    }
    return { pressione: p, zombi: z, righe: righe, tot: tot, regge: null };
  }
  function attenzione(base, mods) { return Math.max(0, Math.min(6, base + (mods || []).reduce(function (s, x) { return s + x; }, 0))); }

  // ---------------------------------------------------------------- modifiche e crafting (cap. 7 §20, cap. 11 §4)
  // CC massimo = doppio del grado: Inesperto 2, Addestrato 4, Esperto 6, Specialista 8, Leggendario 10
  function ccMaxGrado(g) { return 2 * ((g == null ? 0 : g) + 1); }
  // CC finale di una modifica: il maggiore fra quello della modifica e metà di quello dell'oggetto; ore = CC (metà in fretta); kit = metà del CC
  function lavoroMod(cc, ccOggetto, fretta) {
    var c = Math.max(numero(cc), Math.ceil(numero(ccOggetto) / 2));
    return { cc: c, ore: fretta ? Math.ceil(c / 2) : c, usi: Math.ceil(c / 2) };
  }
  function esitoLavoro(es, fretta) { return { fatta: !!es.riuscito, perdeRes: !!es.fallCritico || (!!fretta && !es.riuscito) }; }
  var OPPOSTE = { Bilanciata: 'Sbilanciata', Sbilanciata: 'Bilanciata', Calibrata: 'Imprecisa', Imprecisa: 'Calibrata', Preciso: 'Deviazione', Deviazione: 'Preciso', Silenziosa: 'Rumoroso', Rumoroso: 'Silenziosa' };
  var CUMULABILI = { Bilanciata: 2 };
  function leggiQualita(testo) {
    return String(testo || '').split(/\s*[,;]\s*/).filter(Boolean).map(function (t) {
      var m = /^([A-ZÀ-Ý][A-Za-zÀ-ÿ' ]*?)(?:\s+(\d+))?$/.exec(t.trim());
      return m ? { nome: m[1], x: m[2] ? +m[2] : null } : { nome: null, testo: t.trim() };
    });
  }
  function scriviQualita(l) { return l.map(function (q) { return q.nome ? q.nome + (q.x != null ? ' ' + q.x : '') : q.testo; }).join(', '); }
  // qualità dopo le modifiche: le opposte si annullano, la stessa non si somma (Bilanciata fino a 2)
  function applicaQualita(base, mods) {
    var l = leggiQualita(base), trova = function (n) { for (var i = 0; i < l.length; i++) if (l[i].nome === n) return i; return -1; };
    (mods || []).forEach(function (md) {
      (md.toglie || []).forEach(function (q) { var Q = leggiQualita(q)[0], i = Q && trova(Q.nome); if (!Q || i < 0) return; if (l[i].x != null && Q.x != null && l[i].x > Q.x) l[i].x -= Q.x; else l.splice(i, 1); });
      (md.add || []).forEach(function (q) {
        var Q = leggiQualita(q)[0]; if (!Q || !Q.nome) return;
        var j = OPPOSTE[Q.nome] ? trova(OPPOSTE[Q.nome]) : -1;
        if (j >= 0) {
          if (l[j].x != null && Q.x != null) { var r = Math.min(l[j].x, Q.x); l[j].x -= r; Q.x -= r; if (l[j].x <= 0) l.splice(j, 1); if (Q.x <= 0) return; }
          else { l.splice(j, 1); return; }
        }
        var i = trova(Q.nome);
        if (i >= 0) { if (CUMULABILI[Q.nome] && Q.x != null) l[i].x = Math.min(CUMULABILI[Q.nome], (l[i].x || 0) + Q.x); return; }
        l.push(Q);
      });
    });
    return scriviQualita(l);
  }
  function danniPiu(d, n) {
    n = numero(n); if (!n) return d;
    var m = /^(\d*d\d+)([+-]\d+)?$/.exec(String(d || '').replace(/\s/g, ''));
    if (!m) return d + (n > 0 ? ' +' : ' ') + n;
    var k = (m[2] ? +m[2] : 0) + n; return m[1] + (k > 0 ? '+' + k : k < 0 ? String(k) : '');
  }
  // dove si monta una modifica d'arma: '' = va bene, altrimenti il motivo
  function limiteModArma(lim, a, mods) {
    var ab = a.abilita || '', tipo = a.tipo || '', nome = a.nome || '', mis = /Mischia|Lotta/.test(ab), fuoco = ab === 'Armi da Fuoco';
    var pallet = /pompa|cal\. ?1[02]|pallettoni/i.test(nome) && !/Doppietta/i.test(nome);
    var ok = {
      mischia: [mis, 'solo armi da mischia o improprie'],
      lama: [mis && /taglio|affondo/i.test(tipo), 'solo lame (taglio o affondo)'],
      impatto: [mis && /impatto/i.test(tipo), 'solo armi da impatto'],
      nonP: [mis && a.taglia !== 'P', 'non su armi di taglia P'],
      contrappeso: [mis && (/Bilanciata/.test(a.qualita || '') || (mods || []).some(function (x) { return /^Impugnatura/.test(x.nome); })), 'serve prima l\'impugnatura o Bilanciata 1'],
      fuoco: [fuoco, 'solo armi da fuoco'],
      fucCarab: [fuoco && /Fucile/.test(tipo), 'fucili e carabine'],
      pistFucBal: [(fuoco && /Pistola|Fucile/.test(tipo)) || /Balestra/i.test(nome), 'pistole, fucili, balestre'],
      fucPM: [fuoco && (/Fucile/.test(tipo) || /Pistola mitragliatrice|Mitraglietta/i.test(nome)), 'fucili e pistole mitragliatrici'],
      pallettoni: [fuoco && pallet, 'fucili a pallettoni (la doppietta ha la sua regola)'],
      fucMitra: [fuoco && (/Fucile/.test(tipo) || /^Mitragliatrice/i.test(nome)), 'fucili e mitragliatrice'],
      pistCarab: [fuoco && (/Pistola/.test(tipo) || /Carabina/i.test(nome)) && !pallet, 'pistole e carabine, non armi a pallettoni'],
      fucile: [fuoco && /Fucile/.test(tipo), 'solo fucili'],
      arco: [/Arco/i.test(nome), 'solo archi'],
      frecce: [/Arco|Balestra/i.test(nome), 'frecce e dardi: archi e balestre'],
      ordigno: [/Molotov|Ordigno/i.test(nome), 'molotov e ordigni artigianali'],
      ascia: [mis && /ascia|accetta/i.test(nome), 'solo asce']
    }[lim];
    return !ok || ok[0] ? '' : ok[1];
  }
  function limiteModArmatura(lim, z) {
    if (lim === 'adMax3' && numero(z.ad) + 1 > 3) return 'massimo AD 3';
    if (lim === 'antiproiettile' && !/Antiproiettile/.test(z.arm || '')) return 'solo su Antiproiettile';
    if (lim === 'motoLamiera' && !/moto|Lamiera/i.test(z.arm || '')) return 'su protezioni da moto o lamiera';
    return '';
  }
  function limiteModMezzo(dove, veicolo) {
    var v = veicolo || '';
    var ok = { motore: v !== 'Bicicletta', nomoto: !/^(Bicicletta|Moto)$/.test(v), chiuso: !/^(Bicicletta|Moto|Quad)$/.test(v), cassone: /pick-up|Furgone/.test(v), vano: /Furgone/.test(v) }[dove];
    return ok === false ? 'non su questo mezzo' : '';
  }
  function maxModArma(officina) { return officina ? 3 : 2; }
  function modContano(a) { return (a.mods || []).filter(function (x) { return !x.nonConta; }).length + numero(a.modProfilo); }

  function autonomia(scorte, persone) { var c = persone * 0.5; return { consumo: c, giorni: c ? Math.floor(scorte / c) : null }; }

  var M = {
    d: d, tiraEspressione: tiraEspressione, esitoTest: esitoTest,
    ritrovamentiDaTest: ritrovamentiDaTest, voceDa: voceDa, quantita: quantita, tiraSpazzatura: tiraSpazzatura,
    tiraRitrovamento: tiraRitrovamento, saccheggia: saccheggia,
    parametro: parametro, STAZZE: STAZZE, GRADI_ABILITA: GRADI_ABILITA, prUmani: prUmani, zoneUmane: zoneUmane,
    calcolaCreatura: calcolaCreatura, percAttacco: percAttacco,
    tiraIniziativa: tiraIniziativa, ordinaIniziativa: ordinaIniziativa, zonaDaD10: zonaDaD10,
    normalizza: normalizza, cercaRegole: cercaRegole,
    GRADI: GRADI, NOMI_GRADI: NOMI_GRADI, TS: TS, TETTO_TS: TETTO_TS, CASELLE_TAGLIA: CASELLE_TAGLIA, gradoMassimo: gradoMassimo, pfTabella: pfTabella,
    calcolaPG: calcolaPG, testAbilita: testAbilita, testCaratteristica: testCaratteristica, percArma: percArma, ingombro: ingombro, morbo: morbo, fineGiornata: fineGiornata,
    ARMI: ARMI, vociAbilita: vociAbilita, passiLiberiTotali: passiLiberiTotali, gradoFisso: gradoFisso, ricalcolaGradi: ricalcolaGradi, passiAbilita: passiAbilita,
    ORDINE_TAGLIE: ORDINE_TAGLIE, caselleOgg: caselleOgg, tipoContenitore: tipoContenitore, NOMI_SLOT: NOMI_SLOT, slotP: slotP, accettaP: accettaP, UNITA_ZONA: UNITA_ZONA, pesoArmatura: pesoArmatura, malusArmatura: malusArmatura, azioniRound: azioniRound,
    CASELLE_CASSA: CASELLE_CASSA, calcolaMezzo: calcolaMezzo, FASCE_CARICO: FASCE_CARICO, riempiCasse: riempiCasse, pressioneDa: pressioneDa, minutiStrato: minutiStrato, assedio: assedio, attenzione: attenzione, autonomia: autonomia,
    ccMaxGrado: ccMaxGrado, lavoroMod: lavoroMod, esitoLavoro: esitoLavoro, leggiQualita: leggiQualita, applicaQualita: applicaQualita, danniPiu: danniPiu, limiteModArma: limiteModArma, limiteModArmatura: limiteModArmatura, limiteModMezzo: limiteModMezzo, maxModArma: maxModArma, modContano: modContano
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.Motore = M;
})(this);
