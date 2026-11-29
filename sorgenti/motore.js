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

  var M = {
    d: d, tiraEspressione: tiraEspressione, esitoTest: esitoTest,
    ritrovamentiDaTest: ritrovamentiDaTest, voceDa: voceDa, quantita: quantita, tiraSpazzatura: tiraSpazzatura,
    tiraRitrovamento: tiraRitrovamento, saccheggia: saccheggia,
    parametro: parametro, STAZZE: STAZZE, GRADI_ABILITA: GRADI_ABILITA, prUmani: prUmani, zoneUmane: zoneUmane,
    calcolaCreatura: calcolaCreatura, percAttacco: percAttacco,
    tiraIniziativa: tiraIniziativa, ordinaIniziativa: ordinaIniziativa, zonaDaD10: zonaDaD10,
    normalizza: normalizza, cercaRegole: cercaRegole
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.Motore = M;
})(this);
