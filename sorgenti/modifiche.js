// ============================================================ MODIFICHE: armi (cap. 7 §20.4), armature (§20.3) e mezzi (cap. 11 §4-5)
// Ogni modifica montata è un oggetto: { id, nome, abilita, cc, materiali, effetto, officina, add, toglie, danni, lesioni, res, ad, peso, spazi, e, nonConta,
//   custom, stato: 'lavoro' | 'fatta', chi, car, fretta, esiti[] }. Gli effetti contano solo quando è 'fatta'.
var ABIL_CRAFT = ['Fabbricare', 'Meccanica', 'Elettronica'];
function modDaDef(def) {
  var x = JSON.parse(JSON.stringify(def));
  return Object.assign(x, { id: 'md-' + uid(), custom: !!def.custom, stato: 'lavoro', chi: '', car: 'PRO', fretta: false, esiti: [] });
}
function modFatte(o) { return (o.mods || []).filter(function (x) { return x.stato === 'fatta'; }); }
function kitPer(md) { return md.officina ? ['Officina portatile'] : md.abilita === 'Elettronica' ? ['Kit da elettricista', 'Officina portatile'] : ['Cassetta degli attrezzi', 'Officina portatile']; }
function trovaKit(p, md) {
  var nomi = kitPer(md); if (!p || !p.inv) return null;
  return p.inv.filter(function (o) { return nomi.indexOf(o.nome) >= 0 && num(o.usi) > 0; }).sort(function (a, b) { return nomi.indexOf(a.nome) - nomi.indexOf(b.nome); })[0] || null;
}
function testoEffetti(md, tipo) {
  var t = [];
  if ((md.add || []).length) t.push('+ ' + md.add.join(', ')); if ((md.toglie || []).length) t.push('toglie ' + md.toglie.join(', '));
  if (num(md.danni)) t.push(sg(num(md.danni)) + ' danni'); if (num(md.lesioni)) t.push(sg(num(md.lesioni)) + ' lesioni');
  if (num(md.ad)) t.push(sg(num(md.ad)) + ' AD'); if (num(md.res)) t.push(sg(num(md.res)) + ' RES');
  if (tipo === 'armatura' && num(md.peso)) t.push('+' + fmt(num(md.peso)) + ' kg per unità');
  var e = md.e || {};
  if (tipo === 'mezzo') { if (e.str) t.push(sg(e.str) + ' Str'); if (e.res) t.push(sg(e.res) + ' RES'); if (e.instab) t.push(sg(e.instab) + ' Instabilità'); if (e.kml) t.push(sg(e.kml) + ' km/l'); if (e.casse) t.push(sg(e.casse) + ' casse'); if (num(md.peso)) t.push(fmt(num(md.peso)) + ' kg'); }
  return t.join(' · ');
}
// riquadro delle modifiche di un oggetto. cfg: { tipo, oggetto (ha .mods), ccOgg, catalogo() -> [{def, motivo}], conta, max, chiDefault, perdeRes(), dopo(), titolo, extra }
function htmlModifiche(cfg, chiave) {
  var o = cfg.oggetto, l = o.mods || [];
  return '<div class="stack" style="gap:6px">' +
    '<div class="riga" style="justify-content:space-between;align-items:center"><b>' + esc(cfg.titolo || 'Modifiche') + (cfg.max != null ? ' <span class="' + (cfg.conta > cfg.max ? 'ko' : 'nota') + '">' + cfg.conta + '/' + cfg.max + '</span>' : '') + '</b>' +
      '<span class="riga" style="gap:6px"><button class="btn picc" data-mnuova="' + chiave + '">+ Modifica</button><button class="btn picc" data-mcustom="' + chiave + '">+ Personalizzata</button></span></div>' + (cfg.extra || '') +
    (l.length ? l.map(function (md, i) {
      var lv = M.lavoroMod(md.cc, cfg.ccOgg, md.fretta);
      return '<div class="ogg' + (md.stato === 'fatta' ? ' on' : '') + '"><div class="riga" style="justify-content:space-between;align-items:center;gap:6px"><span><b>' + esc(md.nome) + '</b>' + (md.custom ? ' <span class="chip">personalizzata</span>' : '') + '</span>' +
        '<span class="chip" style="color:var(' + (md.stato === 'fatta' ? '--good' : '--warn') + ')">' + (md.stato === 'fatta' ? 'montata' : 'da fare') + '</span></div>' +
        '<div class="nota">' + esc(testoEffetti(md, cfg.tipo) || md.effetto || '') + '</div>' +
        '<div class="nota">' + esc(md.abilita) + ' · CC ' + lv.cc + ' · ' + lv.ore + ' ore · kit ' + lv.usi + ' utilizzi' + (md.officina ? ' · officina portatile' : '') + (md.materiali ? ' · ' + esc(md.materiali) : '') + '</div>' +
        '<div class="riga" style="gap:6px">' + (md.stato === 'fatta' ? '' : '<button class="btn picc prim" data-mlavoro="' + chiave + ':' + i + '">Lavora e tira</button>') + '<button class="btn picc" data-mtogli="' + chiave + ':' + i + '">' + (md.stato === 'fatta' ? 'Smonta' : 'Togli') + '</button></div></div>';
    }).join('') : '<p class="nota">Nessuna modifica.</p>') + '</div>';
}
function legaModifiche(box, cfgs) {
  var cf = function (s) { return cfgs[s.split(':')[0]]; }, mie = function (sel, att) { return $$(sel, box).filter(function (b) { return cf(b.dataset[att]); }); };
  mie('[data-mnuova]', 'mnuova').forEach(function (b) { b.onclick = function () { sceltaMod(cfgs[b.dataset.mnuova]); }; });
  mie('[data-mcustom]', 'mcustom').forEach(function (b) { b.onclick = function () { modPersonalizzata(cfgs[b.dataset.mcustom]); }; });
  mie('[data-mlavoro]', 'mlavoro').forEach(function (b) { b.onclick = function () { var c = cf(b.dataset.mlavoro); dialogoLavoro(c, c.oggetto.mods[+b.dataset.mlavoro.split(':')[1]]); }; });
  mie('[data-mtogli]', 'mtogli').forEach(function (b) { b.onclick = function () {
    var c = cf(b.dataset.mtogli), i = +b.dataset.mtogli.split(':')[1], md = c.oggetto.mods[i];
    c.oggetto.mods.splice(i, 1); salva(); c.dopo();
    toast(md.stato === 'fatta' ? 'Smontata: ' + Math.ceil(M.lavoroMod(md.cc, c.ccOgg).ore / 2) + ' ore, recuperi metà dei materiali' : 'Tolta');
  }; });
}
function sceltaMod(cfg) {
  var l = cfg.catalogo();
  dialogo('<div class="stack"><h2>Modifiche possibili</h2><div class="nota">Le modifiche che qui non si possono montare dicono il perché. Per tutto il resto c\'è «Personalizzata».</div><div class="lista" style="max-height:60vh;overflow:auto">' +
    l.map(function (x, i) { var lv = M.lavoroMod(x.def.cc, cfg.ccOgg);
      return '<button class="cliccabile" data-mi="' + i + '" style="padding:8px 10px;text-align:left"' + (x.motivo ? ' disabled' : '') + '><b>' + esc(x.def.nome) + '</b> <span class="nota">' + esc(x.def.abilita) + ' CC ' + lv.cc + ' · ' + lv.ore + ' ore' + (x.motivo ? ' — ' + esc(x.motivo) : '') + '</span><br><span class="nota">' + esc(x.def.effetto || '') + '</span></button>'; }).join('') +
    '</div><div><button class="btn" id="ms-no">Chiudi</button></div></div>', function () {
    $('#ms-no').onclick = chiudi;
    $$('[data-mi]').forEach(function (b) { b.onclick = function () { var md = modDaDef(l[+b.dataset.mi].def); md.chi = cfg.chiDefault || ''; cfg.oggetto.mods = cfg.oggetto.mods || []; cfg.oggetto.mods.push(md); salva(); chiudi(); cfg.dopo(); dialogoLavoro(cfg, md); }; });
  });
}
// lavoro: CC finale, chi lavora, grado e CC massimo, kit e test
function dialogoLavoro(cfg, md) {
  var disegna = function (esitoHtml) {
    var p = pgDa(md.chi), k = p ? kPG(p) : null, ab = k && k.abil[md.abilita], g = ab ? ab.grado : 0, max = M.ccMaxGrado(g), lv = M.lavoroMod(md.cc, cfg.ccOgg, md.fretta);
    var kit = p ? trovaKit(p, md) : null, val = p ? M.testAbilita(p, k, md.abilita, md.car || 'PRO') : null;
    var blocco = !p ? 'scegli chi lavora' : lv.cc > max ? 'serve almeno ' + M.NOMI_GRADI[Math.min(4, Math.ceil(lv.cc / 2) - 1)] + ' in ' + md.abilita + ' (CC ' + lv.cc + ', massimo ' + max + ')' : !kit ? 'serve ' + kitPer(md).join(' o ') + ' con utilizzi nell\'equipaggiamento' : num(kit.usi) < lv.usi ? 'il kit ha solo ' + kit.usi + ' utilizzi, ne servono ' + lv.usi : '';
    dialogo('<div class="stack"><h2>' + esc(md.nome) + '</h2><div class="nota">' + esc(md.effetto || testoEffetti(md, cfg.tipo)) + '</div>' +
      '<div class="striscia"><div><small>CC finale</small><b>' + lv.cc + '</b></div><div><small>Tempo</small><b>' + lv.ore + ' ore</b></div><div><small>Kit</small><b>' + lv.usi + ' util.</b></div></div>' +
      '<div class="nota">CC: il maggiore fra quello della modifica (' + num(md.cc) + ') e metà di quello dell\'oggetto (' + Math.ceil(num(cfg.ccOgg) / 2) + '). Materiali: ' + esc(md.materiali || '—') + (md.officina ? '. Serve l\'officina portatile.' : '.') + '</div>' +
      '<div class="riga" style="align-items:end"><label class="campo" style="flex:2 1 160px"><span>Chi lavora</span><select id="lv-chi"><option value="">—</option>' + S.pg.map(function (q) { return '<option value="' + q.id + '"' + (q.id === md.chi ? ' selected' : '') + '>' + esc(q.nome) + '</option>'; }).join('') + '</select></label>' +
        '<label class="campo" style="flex:1 1 100px"><span>Caratteristica</span><select id="lv-car">' + CAR.map(function (c) { return '<option' + (c === (md.car || 'PRO') ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label>' +
        '<label class="campo" style="flex:1 1 90px"><span>Mod. master</span><input type="number" id="lv-mod" value="0"></label></div>' +
      '<label class="nota"><input type="checkbox" id="lv-fretta"' + (md.fretta ? ' checked' : '') + '> in fretta: metà del tempo, ma anche un fallimento semplice toglie 1 RES massima</label>' +
      (p ? '<div class="nota">' + esc(p.nome) + ': ' + md.abilita + ' ' + M.NOMI_GRADI[g] + ' (CC massimo ' + max + ') · test ' + val + '%' + (kit ? ' · ' + esc(kit.nome) + ' ' + kit.usi + ' utilizzi' : '') + '</div>' : '') +
      (blocco ? '<div class="avviso">Non si può ancora: ' + esc(blocco) + '.</div>' : '') + (esitoHtml || '') +
      '<div class="riga"><button class="btn prim" id="lv-tira"' + (blocco ? ' disabled' : '') + '>Lavora ' + lv.ore + ' ore e tira</button><button class="btn" id="lv-fatta">Segna già fatta</button><button class="btn" id="lv-no">Chiudi</button></div>' +
      (md.esiti && md.esiti.length ? '<div class="nota">Tentativi: ' + md.esiti.map(esc).join(' · ') + '</div>' : '') + '</div>', function () {
      $('#lv-no').onclick = function () { chiudi(); cfg.dopo(); };
      $('#lv-chi').onchange = function () { md.chi = this.value; salva(); disegna(); };
      $('#lv-car').onchange = function () { md.car = this.value; salva(); disegna(); };
      $('#lv-fretta').onchange = function () { md.fretta = this.checked; salva(); disegna(); };
      $('#lv-fatta').onclick = function () { md.stato = 'fatta'; salva(); chiudi(); cfg.dopo(); toast(md.nome + ' montata'); };
      $('#lv-tira').onclick = function () {
        var v = val + num($('#lv-mod').value), t = M.d(100, R), es = M.esitoTest(v, t), ex = M.esitoLavoro(es, md.fretta);
        kit.usi = num(kit.usi) - lv.usi;
        if (ex.fatta) md.stato = 'fatta';
        if (ex.perdeRes) cfg.perdeRes();
        var nome = es.critico ? 'Successo critico' : es.fallCritico ? 'Fallimento critico' : es.riuscito ? 'Riuscito' : 'Fallito';
        md.esiti = (md.esiti || []).concat([p.nome + ' ' + pad(t) + ' su ' + v + '% ' + nome.toLowerCase()]);
        S.dadi.unshift(p.nome + ': ' + md.abilita + ' [' + (md.car || 'PRO') + '] ' + v + '% → ' + pad(t) + ' ' + nome.toLowerCase() + ' (' + md.nome + ')'); S.dadi = S.dadi.slice(0, 25);
        salva(); cfg.dopo();
        disegna('<div class="esito"><div class="grande">' + pad(t) + '</div><div><b class="' + (es.riuscito ? 'ok' : 'ko') + '">' + nome + '</b><div class="nota">' + (ex.fatta ? 'Modifica montata. ' : 'Non riesce: materiali e ore spesi, si può riprovare. ') + (ex.perdeRes ? 'L\'oggetto perde 1 RES massima. ' : '') + 'Kit: -' + lv.usi + ' utilizzi.</div></div></div>');
      };
    });
  };
  disegna();
}
// modifica personalizzata: campi diversi per arma, armatura e mezzo
function modPersonalizzata(cfg) {
  var q = cfg.tipo === 'arma' ? GD.qualita.map(function (x) { return x.nome + (x.x ? ' X' : ''); }) : GD.qualitaArmature, add = [], tog = [];
  var numCampo = function (id, lab, v) { return '<label class="campo" style="flex:1 1 80px"><span>' + lab + '</span><input type="number" step="any" id="' + id + '" value="' + (v || 0) + '"></label>'; };
  var selQ = function (id) { return '<div class="riga" style="gap:6px;align-items:end"><label class="campo" style="flex:2 1 160px"><span>' + (id === 'add' ? 'Qualità da dare' : 'Qualità da togliere') + '</span><select id="pc-q-' + id + '"><option value="">—</option>' + q.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</select></label>' + (cfg.tipo === 'arma' ? '<label class="campo" style="width:70px"><span>X</span><input type="number" min="1" id="pc-x-' + id + '" value="1"></label>' : '') + '<button class="btn picc" id="pc-ok-' + id + '">Aggiungi</button></div><div class="nota" id="pc-l-' + id + '"></div>'; };
  dialogo('<div class="stack"><h2>Modifica personalizzata</h2>' +
    '<label class="campo"><span>Nome</span><input type="text" id="pc-nome" placeholder="es. Lama seghettata"></label>' +
    '<div class="riga"><label class="campo" style="flex:1 1 120px"><span>Abilità</span><select id="pc-ab">' + ABIL_CRAFT.map(function (a) { return '<option' + (a === (cfg.tipo === 'mezzo' || cfg.tipo === 'arma' && /Fuoco/.test(cfg.abilOgg || '') ? 'Meccanica' : 'Fabbricare') ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' + numCampo('pc-cc', 'CC', 1) + '<label class="nota" style="flex:1 1 120px"><input type="checkbox" id="pc-off"> serve l\'officina</label></div>' +
    '<label class="campo"><span>Materiali</span><input type="text" id="pc-mat" placeholder="es. 1 metallo"></label><label class="campo"><span>Effetto (a parole)</span><input type="text" id="pc-eff"></label>' +
    (cfg.tipo === 'arma' ? selQ('add') + selQ('tog') + '<div class="riga">' + numCampo('pc-danni', 'Danni ±') + numCampo('pc-les', 'Lesioni ±') + numCampo('pc-res', 'RES ±') + '</div><label class="nota"><input type="checkbox" id="pc-conta" checked> conta nel massimo di modifiche</label>'
      : cfg.tipo === 'armatura' ? selQ('add') + '<div class="riga">' + numCampo('pc-ad', 'AD ±') + numCampo('pc-res', 'RES ±') + numCampo('pc-peso', 'kg per unità') + '</div>'
      : '<div class="riga">' + numCampo('pc-str', 'Str ±') + numCampo('pc-res', 'RES ±') + numCampo('pc-ins', 'Instabilità ±') + numCampo('pc-kml', 'km/l ±') + numCampo('pc-casse', 'Casse ±') + numCampo('pc-peso', 'Peso kg') + '</div><label class="nota"><input type="checkbox" id="pc-spazio" checked> occupa uno spazio di modifica</label>') +
    '<div class="riga"><button class="btn prim" id="pc-ok">Aggiungi</button><button class="btn" id="pc-no">Annulla</button></div></div>', function () {
    $('#pc-no').onclick = chiudi;
    ['add', 'tog'].forEach(function (id) {
      var lista = id === 'add' ? add : tog; if (!$('#pc-ok-' + id)) return;
      $('#pc-ok-' + id).onclick = function () { var n = $('#pc-q-' + id).value; if (!n) return; n = / X$/.test(n) ? n.replace(/ X$/, ' ' + (+$('#pc-x-' + id).value || 1)) : n; if (lista.indexOf(n) < 0) lista.push(n); $('#pc-l-' + id).textContent = lista.join(', '); };
    });
    $('#pc-ok').onclick = function () {
      var v = function (id) { return $('#' + id) ? num($('#' + id).value) : 0; }, nome = $('#pc-nome').value.trim(); if (!nome) { toast('Dai un nome alla modifica'); return; }
      var def = { nome: nome, custom: true, abilita: $('#pc-ab').value, cc: Math.max(1, v('pc-cc')), materiali: $('#pc-mat').value, effetto: $('#pc-eff').value, officina: $('#pc-off').checked, add: add, toglie: tog,
        danni: v('pc-danni'), lesioni: v('pc-les'), res: v('pc-res'), ad: v('pc-ad'), peso: v('pc-peso'), nonConta: $('#pc-conta') ? !$('#pc-conta').checked : false };
      if (cfg.tipo === 'mezzo') { def.spazi = $('#pc-spazio').checked ? 1 : 0; def.e = { str: v('pc-str'), res: v('pc-res'), instab: v('pc-ins'), kml: v('pc-kml'), casse: v('pc-casse') }; def.res = 0; }
      var md = modDaDef(def); md.chi = cfg.chiDefault || ''; cfg.oggetto.mods = cfg.oggetto.mods || []; cfg.oggetto.mods.push(md); salva(); chiudi(); cfg.dopo(); dialogoLavoro(cfg, md);
    };
  });
}

// ---------- armi: base del profilo + modifiche montate
function ccArma(a) { if (a.cc != null && a.cc !== '') return num(a.cc); var c = trovaCat(a.nome); return c ? num(c.campi.CC) : 1; }
function ricalcolaArma(a) {
  if (!(a.mods || []).length && !a.base) return a;
  if (!a.base) a.base = { danni: a.danni, qualita: a.qualita, lesioni: a.lesioni, resMax: a.resMax };
  var f = modFatte(a), som = function (k) { return f.reduce(function (s, x) { return s + num(x[k]); }, 0); }, b = a.base;
  a.qualita = M.applicaQualita(b.qualita, f); a.danni = M.danniPiu(b.danni, som('danni')); a.lesioni = Math.max(0, num(b.lesioni) + som('lesioni'));
  var nmax = Math.max(0, num(b.resMax) + som('res')); a.res = Math.max(0, Math.min(nmax, num(a.res) + nmax - num(a.resMax))); a.resMax = nmax;
  return a;
}
function cfgArma(p, a, dopo) {
  return { tipo: 'arma', oggetto: a, ccOgg: ccArma(a), abilOgg: a.abilita, conta: M.modContano(a), max: M.maxModArma(a.officina), chiDefault: p.id, titolo: 'Modifiche',
    extra: '<div class="riga" style="gap:10px"><label class="nota"><input type="checkbox" data-aoff="' + p.armi.indexOf(a) + '"' + (a.officina ? ' checked' : '') + '> fatte con l\'officina portatile (massimo 3)</label><label class="nota">già nel profilo <select data-aprof="' + p.armi.indexOf(a) + '" style="width:auto">' + [0, 1, 2].map(function (n) { return '<option' + (num(a.modProfilo) === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>' +
      (num(a.res) <= 0 && modFatte(a).length ? '<div class="avviso">L\'arma ha perso tutta la RES: le modifiche sono da rifare.</div>' : ''),
    catalogo: function () {
      var pieno = M.modContano(a) >= M.maxModArma(a.officina);
      return GD.modArmi.map(function (d) {
        var gia = (a.mods || []).some(function (x) { return x.nome === d.nome; });
        return { def: d, motivo: gia ? 'già montata' : M.limiteModArma(d.lim, a, a.mods) || (pieno && !d.nonConta ? 'massimo ' + M.maxModArma(a.officina) + ' modifiche' : '') };
      }).sort(function (x, y) { return (x.motivo ? 1 : 0) - (y.motivo ? 1 : 0); });
    },
    perdeRes: function () { ricalcolaArma(a); a.base.resMax = Math.max(0, num(a.base.resMax) - 1); ricalcolaArma(a); },
    dopo: function () { ricalcolaArma(a); salva(); dopo(); } };
}

// ---------- armature: per zona, base del catalogo + modifiche
function ccZona(z, i) { var c = trovaCat(z.arm); return (c ? num(c.campi.CC) : 1) + M.UNITA_ZONA[i] - 1; }
function ricalcolaZona(z) {
  var a = SD.armature.filter(function (x) { return x.nome === z.arm; })[0]; if (!a) return z;
  var f = modFatte(z), som = function (k) { return f.reduce(function (s, x) { return s + num(x[k]); }, 0); };
  var props = ['Morbida', 'Rigida', 'Rumorosa', 'Calda', 'Fragile'].filter(function (q) { return (a.campi.Note || '').indexOf(q) >= 0; });
  f.forEach(function (x) { (x.add || []).forEach(function (q) { if (props.indexOf(q) < 0) props.push(q); }); });
  if (props.indexOf('Rigida') >= 0) props = props.filter(function (q) { return q !== 'Morbida'; });
  z.ad = Math.max(0, num(a.campi.AD) + som('ad')); var nmax = Math.max(0, num(a.campi.RES) + som('res') - num(z.resPersa));
  z.res = Math.max(0, Math.min(nmax, num(z.res) + nmax - num(z.resMax))); z.resMax = nmax; z.prop = props.join(', ');
  return z;
}
function cfgZona(p, z, i, nomeZona, dopo) {
  return { tipo: 'armatura', oggetto: z, ccOgg: ccZona(z, i), chiDefault: p.id, titolo: nomeZona + ' · ' + z.arm.split(' (')[0],
    catalogo: function () { return GD.modArmature.map(function (d) { var gia = (z.mods || []).some(function (x) { return x.nome === d.nome; }); return { def: d, motivo: gia ? 'già montata' : M.limiteModArmatura(d.lim, z) }; }); },
    perdeRes: function () { z.resPersa = num(z.resPersa) + 1; ricalcolaZona(z); },
    dopo: function () { ricalcolaZona(z); salva(); dopo(); } };
}

// ---------- mezzi
function migraModMezzo(m) {
  if (!m.mods) m.mods = (m.modifiche || []).map(function (n) { if (typeof n !== 'string') return n; var d = GD.modifiche.filter(function (x) { return x.nome === n; })[0]; if (!d) return null; var md = modDaDef(d); md.stato = 'fatta'; return md; }).filter(Boolean);
  delete m.modifiche; delete m.modStato; return m;
}
function cfgMezzo(m, dopo) {
  migraModMezzo(m);
  var v = GD.veicoli.filter(function (x) { return x.nome === m.tipo; })[0] || {}, r = calcM(m), guida = m.passeggeri.filter(function (x) { return x.posto === 'guida' && x.pgId; })[0];
  return { tipo: 'mezzo', oggetto: m, ccOgg: num(v.cc), chiDefault: guida ? guida.pgId : (S.pg[0] || {}).id, titolo: 'Modifiche montate e da fare',
    catalogo: function () {
      var r2 = calcM(m);
      return GD.modifiche.map(function (d) {
        var gia = m.mods.some(function (x) { return x.nome === d.nome; }), dove = M.limiteModMezzo(d.dove, m.tipo);
        return { def: d, motivo: gia ? 'già montata (la stessa non si mette due volte)' : dove ? dove + ': ' + d.doveNota : d.spazi && r2.spaziUsati + d.spazi > r2.spazi ? 'spazi di modifica finiti' : '' };
      }).sort(function (x, y) { return (x.motivo ? 1 : 0) - (y.motivo ? 1 : 0); });
    },
    perdeRes: function () { m.resPersa = num(m.resPersa) + 1; },
    dopo: function () { var r2 = calcM(m); if (m.str != null) m.str = m.str === r.str ? r2.str : Math.min(m.str, r2.str); if (m.litri != null) m.litri = Math.min(m.litri, r2.serbatoio); r = r2; salva(); dopo(); } };
}
