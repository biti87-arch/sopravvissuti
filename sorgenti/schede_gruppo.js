// ============================================================ SCHEDE DI GRUPPO: mezzo (cap. 11) e rifugio (cap. 12)
var GD = DATI.gruppo;
S.mezzi = S.mezzi || []; S.rifugi = S.rifugi || [];
function mezzoAttivo() { return S.mezzi.filter(function (m) { return m.id === SCH.mezzo; })[0]; }
function rifAttivo() { return S.rifugi.filter(function (r) { return r.id === SCH.rif; })[0]; }
function ogAttivo() { return SCH.mezzo ? mezzoAttivo() : SCH.rif ? rifAttivo() : pgAttivo(); }
function mezzoDa(d) { var id = String(d).replace(/^mezzo:/, ""); return (S.mezzi || []).filter(function (m) { return m.id === id; })[0]; }
function pgDa(id) { return S.pg.filter(function (p) { return p.id === id; })[0]; }
function contatoreG(path, val, max, etich, min) {
  return '<div class="campo"><span>' + etich + '</span><span class="pf"><button class="tondo" data-cnt="' + path + ':-1:' + (min == null ? 0 : min) + ':' + (max == null ? '' : max) + '" aria-label="Togli 1 ' + etich + '">−</button><b class="val">' + val + (max != null ? '<span class="nota">/' + max + '</span>' : '') + '</b><button class="tondo" data-cnt="' + path + ':1:' + (min == null ? 0 : min) + ':' + (max == null ? '' : max) + '" aria-label="Aggiungi 1 ' + etich + '">+</button></span></div>';
}
function legaContatori(box, o, dopo) {
  $$('[data-cnt]', box).forEach(function (b) { b.onclick = function () {
    var x = b.dataset.cnt.split(':'), v = num(getP(o, x[0])) + +x[1], min = x[2] === '' ? -999 : +x[2], max = x[3] === '' ? 1e9 : +x[3];
    setP(o, x[0], Math.max(min, Math.min(max, v))); salva(); dopo();
  }; });
}
function testataGruppo(titolo, sotto, tabs, tabAtt, idElimina) {
  return '<div class="stack"><div class="riga" style="justify-content:space-between"><button class="indietro" id="torna">← Schede</button><button class="btn picc rischio" id="g-elimina">Elimina</button></div><div id="g-conf"></div>' +
    '<div class="pg-testa"><div class="pg-id"><div class="gr">' + esc(sotto) + '</div><h1 class="pg-nome">' + esc(titolo) + '</h1></div><div class="pg-vitali" id="g-vitali"></div></div>' +
    '<div class="seg pg-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" data-gtab="' + t[0] + '" aria-pressed="' + (tabAtt === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div><div id="g-corpo" class="stack"></div></div>';
}
function legaTestata(lista, o, ridisegna, corpo) {
  $('#torna').onclick = function () { SCH.mezzo = null; SCH.rif = null; vistaSchede(); };
  $('#g-elimina').onclick = function () {
    $('#g-conf').innerHTML = '<div class="avviso riga" style="align-items:center">Eliminare «' + esc(o.nome) + '»? Non si può annullare. <button class="btn picc rischio" id="si">Elimina</button><button class="btn picc" id="no">Annulla</button></div>';
    $('#si').onclick = function () { S[lista] = S[lista].filter(function (x) { return x !== o; }); SCH.mezzo = null; SCH.rif = null; salva(); vistaSchede(); toast('Eliminato'); };
    $('#no').onclick = function () { $('#g-conf').innerHTML = ''; };
  };
  $$('[data-gtab]').forEach(function (b) { b.onclick = function () { SCH.gtab = b.dataset.gtab; $$('[data-gtab]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); corpo(); }; });
}
function rifaiG(f) { var y = window.scrollY; salva(); f(); window.scrollTo(0, y); }

// ---------------------------------------------------------------- MEZZO
function nuovoMezzo() {
  return { id: 'mz-' + uid(), nome: 'Nuovo mezzo', tipo: 'Utilitaria', modello: '', carburante: 'benzina', posizione: '', rifugio: '', chiavi: true, chiaviChi: '', str: null, res: null, litri: null, benzinaEta: '',
    instabExtra: 0, guasti: [], finestrini: 'integri', modifiche: [], modStato: {}, rimorchio: '', agganciato: false, sediliAbbattuti: false, passeggeri: [], carico: [], casseDove: {}, note: '' };
}
// oggetti sul mezzo: quelli del mezzo e quelli che i personaggi ci hanno lasciato
function oggMezzo(m) {
  var l = m.carico.map(function (o) { return { o: o, pg: null }; });
  S.pg.forEach(function (p) { (p.inv || []).concat(p.armi || []).forEach(function (o) { if (o.dove === 'mezzo:' + m.id) l.push({ o: o, pg: p }); }); });
  return l;
}
function pesoPersona(x) { if (x.peso != null && x.peso !== '') return num(x.peso); var p = x.pgId && pgDa(x.pgId); return p ? 70 + pesoTotale(p).tot : 80; }
function calcM(m) {
  var guida = m.passeggeri.filter(function (x) { return x.posto === 'guida'; })[0], pg = guida && guida.pgId && pgDa(guida.pgId);
  var ha = function (n) { return !!pg && JSON.stringify((pg.capacita || []).concat(pg.doti || [])).indexOf(n) >= 0; };
  var merci = oggMezzo(m).reduce(function (s, x) { return s + num(x.o.peso) * (x.o.qta == null || x.o.qta === '' ? 1 : num(x.o.qta)); }, 0);
  var persone = m.passeggeri.reduce(function (s, x) { return s + pesoPersona(x); }, 0);
  var r = M.calcolaMezzo(Object.assign({}, m, { caricoBordo: Math.round(merci + persone) }), GD, { asfalto: ha('Asfalto Bruciato'), pilota: ha('Pilota Furioso') });
  if (r) { r.merci = Math.round(merci * 10) / 10; r.persone = Math.round(persone); r.guida = guida; r.casseR = M.riempiCasse(oggMezzo(m).map(function (x) { return x.o; }), Math.max(0, r.casse)); }
  return r;
}
function spazioLiberoMezzo(m, escluso) {
  var r = calcM(m); if (!r) return 0;
  return Math.max(0, r.casse) * M.CASELLE_CASSA - oggMezzo(m).filter(function (x) { return x.o !== escluso; }).reduce(function (s, x) { return s + M.caselleOgg(x.o); }, 0);
}
var TABS_MZ = [['mezzo', 'Mezzo'], ['carico', 'Carico e passeggeri'], ['casse', 'Foglio di carico'], ['mod', 'Modifiche'], ['note', 'Note']];
function schedaMezzo() {
  var m = mezzoAttivo(); SCH.ctx = mezzoAttivo; if (!SCH.gtab || !TABS_MZ.some(function (t) { return t[0] === SCH.gtab; })) SCH.gtab = 'mezzo';
  var r = calcM(m);
  $('#main').innerHTML = testataGruppo(m.nome, m.tipo + (m.modello ? ' · ' + m.modello : '') + (r ? ' · ' + r.km + ' km di autonomia' : ''), TABS_MZ, SCH.gtab);
  legaTestata('mezzi', m, schedaMezzo, corpoMezzo);
  vitaliMezzo(); corpoMezzo();
}
function vitaliMezzo() {
  var m = mezzoAttivo(), r = calcM(m); if (!r) return;
  if (m.str == null) m.str = r.str; if (m.litri == null) m.litri = r.serbatoio;
  $('#g-vitali').innerHTML = '<div class="vit"><small>STRUTTURA</small>' + contatoreG('str', m.str, r.str, 'Str', -r.str).replace('<div class="campo"><span>Str</span>', '<div>') + '</div>' +
    (r.serbatoio ? '<div class="vit"><small>LITRI</small>' + contatoreG('litri', m.litri, r.serbatoio, 'litri').replace('<div class="campo"><span>litri</span>', '<div>') + '</div>' : '') +
    '<div class="vit"><small>INSTABILITÀ</small>' + contatoreG('instabExtra', r.instabCorsa, 10, 'Instabilità', -r.instab).replace('<div class="campo"><span>Instabilità</span>', '<div>') + '</div>';
  legaContatori($('#g-vitali'), m, function () { vitaliMezzo(); corpoMezzo(); });
}
function corpoMezzo() { var box = $('#g-corpo'); ({ mezzo: tabMezzo, carico: tabCarico, casse: tabCasse, mod: tabMod, note: tabNoteMz })[SCH.gtab](box); }
function tabMezzo(box) {
  var m = mezzoAttivo(), r = calcM(m), v = r.base;
  var stato = m.str <= -r.str ? 'distrutto' : m.str <= 0 ? 'fermo: Struttura a 0' : r.instabCorsa >= 10 ? 'spento: Instabilità a 10' : r.fascia === 3 ? 'non parte: troppo carico' : '';
  box.innerHTML = (stato ? '<div class="avviso" style="border-color:var(--bad)">' + stato + '</div>' : '') + r.avvisi.map(function (a) { return '<div class="avviso">' + esc(a) + '</div>'; }).join('') +
    '<div class="pann stack"><div class="riga">' + campo('Nome del mezzo', 'nome', { flex: '2 1 180px' }) + campo('Tipo', 'tipo', { select: GD.veicoli.map(function (x) { return x.nome; }), flex: '1 1 180px' }) + '</div>' +
      '<div class="riga">' + campo('Modello', 'modello', { flex: '1 1 160px', ph: 'es. Fiat Panda 4x4' }) + (v.serbatoio ? campo('Carburante', 'carburante', { select: ['benzina', 'gasolio'], flex: '0 1 120px' }) : '') + '</div>' +
      '<div class="riga">' + campo('Dove si trova', 'posizione', { flex: '2 1 180px', ph: 'parcheggiato, nascosto in…' }) + campo('Al rifugio', 'rifugio', { select: [['', '—']].concat(S.rifugi.map(function (x) { return [x.id, x.nome]; })), flex: '1 1 140px' }) + '</div>' +
      '<div class="riga" style="align-items:end"><label class="nota"><input type="checkbox" data-k="chiavi"' + (m.chiavi ? ' checked' : '') + '> Abbiamo le chiavi</label>' + campo('Chi le tiene', 'chiaviChi', { flex: '1 1 140px' }) + '</div>' +
      (v.nome === 'Utilitaria' ? '<label class="nota"><input type="checkbox" data-k="sediliAbbattuti"' + (m.sediliAbbattuti ? ' checked' : '') + '> Sedili posteriori abbattuti (2 posti, 8 casse)</label>' : '') + '</div>' +
    '<div class="pann"><h3 class="sez">Profilo</h3><div class="striscia">' + [
      ['CC', v.cc], ['Velocità max', r.vel + ' km/h'], ['Metri a round', r.metriRound + ' m'], ['Struttura', r.str + (r.str !== v.str ? ' <span class="nota">(' + v.str + ')</span>' : '')], ['RES', r.res + (r.res !== v.res ? ' <span class="nota">(' + v.res + ')</span>' : '')],
      ['Instabilità base', r.instab], ['Serbatoio', v.serbatoio ? r.serbatoio + ' l' : '—'], ['Autonomia', v.kml ? r.kml + ' km/l' : '—'], ['Km percorribili', v.kml ? r.km + ' km' : '∞'], ['Investe', v.danni + ' · ' + v.les + ' les.'], ['Rumore', r.rumore], ['Posti', r.posti + (r.fortuna ? ' (+' + r.fortuna + ')' : '')],
      ['Carico utile', r.carico + ' kg'], ['Spazio', fmt(r.casse) + ' casse'], ['Spazi modifica', r.spaziUsati + '/' + r.spazi]
    ].map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div>' + (r.note.length ? '<div class="nota">Chi guida: ' + r.note.join(', ') + ' all\'Instabilità.</div>' : '') + '</div>' +
    '<div class="pann stack"><h3 class="sez">Stato</h3><div class="riga">' + campo('Benzina nel serbatoio dal', 'benzinaEta', { flex: '1 1 160px', ph: 'data' }) + campo('Finestrini', 'finestrini', { select: [['integri', 'integri'], ['rotti', 'rotti'], ['grate', 'con grate (RES 3, Str 3)']], flex: '1 1 140px' }) + '</div>' +
      '<div class="nota">Dopo circa un anno la benzina invecchia: test di Meccanica per partire o -5 km/l.</div>' +
      '<div class="campo"><span>Guasti</span></div>' + elenco('guasti', [{ k: 'nome', label: 'Guasto' }, { k: 'note', label: 'Note' }]) + '</div>' +
    '<details class="pann"><summary style="cursor:pointer;font-weight:600">Promemoria guida</summary><ul class="nota" style="margin:6px 0;padding-left:18px"><li>A ogni turno la velocità cambia di ⅓ del massimo; 40 m a round ogni 30 km/h.</li><li>-5% alle azioni fisiche di tutti a bordo per ogni punto di Instabilità (adesso -' + r.instabCorsa * 5 + '%).</li><li>+1 Instabilità per ogni punto di Struttura perso (già contato). A 10 il mezzo si spegne.</li><li>Investire: +2 Instabilità per 1 round, danni pieni da metà velocità, doppi alla massima.</li><li>Posti di fortuna: -10% alle azioni fisiche; se il mezzo sbanda o investe, Riflessi [PRO] o si cade.</li></ul></details>';
  legaCampi(box, function (el) { if (/^(tipo|sediliAbbattuti|rifugio)$/.test(el.dataset.k)) { if (el.dataset.k === 'tipo') { m.str = null; m.litri = null; m.instabExtra = 0; m.modifiche = []; } schedaMezzo(); } else if (el.dataset.k === 'nome') $('.pg-nome').textContent = m.nome; });
  legaElenchi(box, function () { rifaiG(function () { tabMezzo(box); }); });
}
function tabCarico(box) {
  var m = mezzoAttivo(), r = calcM(m), sedute = m.passeggeri.filter(function (x) { return x.posto !== 'fortuna'; }).length, fortuna = m.passeggeri.length - sedute;
  var liberi = S.pg.filter(function (p) { return !m.passeggeri.some(function (x) { return x.pgId === p.id; }); });
  var lib = Math.max(0, r.casse) * M.CASELLE_CASSA - r.casseR.usate;
  box.innerHTML = '<div class="pann"><div class="striscia">' +
      '<div><small>Carico a bordo</small><b class="' + (r.fascia ? 'ko' : '') + '">' + Math.round(r.caricoBordo) + '/' + r.carico + ' kg</b></div><div><small>Persone</small><b>' + r.persone + ' kg</b></div><div><small>Merci</small><b>' + fmt(r.merci) + ' kg</b></div>' +
      '<div><small>Spazio</small><b class="' + (r.casseR.fuori.length ? 'ko' : '') + '">' + fmt(r.casseR.usate / M.CASELLE_CASSA) + '/' + fmt(Math.max(0, r.casse)) + ' casse</b></div><div><small>Posti</small><b class="' + (sedute > r.posti || fortuna > r.fortuna ? 'ko' : '') + '">' + sedute + '/' + r.posti + (r.fortuna ? ' +' + fortuna + '/' + r.fortuna : '') + '</b></div></div>' +
      '<div class="' + (r.fascia ? 'avviso' : 'nota') + '">Sovraccarico: ' + M.FASCE_CARICO[r.fascia] + '.</div>' + (r.casseR.fuori.length ? '<div class="avviso">Non entra: ' + r.casseR.fuori.map(function (o) { return esc(o.nome); }).join(', ') + '. Lo spazio non si sfora.</div>' : '') + '</div>' +
    '<div class="pann stack"><h3 class="sez">Passeggeri</h3>' + (m.passeggeri.length ? '<div class="stack" style="gap:8px">' + m.passeggeri.map(function (x, i) {
      return '<div class="ogg"><div class="riga" style="gap:6px;align-items:end"><label class="campo" style="flex:2 1 150px"><span>' + (x.pgId ? 'Personaggio' : 'Persona') + '</span><input type="text" data-k="passeggeri.' + i + '.nome" value="' + esc(x.nome) + '"' + (x.pgId ? ' readonly' : '') + '></label>' +
        campo('Posto', 'passeggeri.' + i + '.posto', { select: [['guida', 'alla guida'], ['accanto', 'accanto'], ['dietro', 'dietro'], ['fortuna', 'di fortuna (cassone, vano)']], flex: '1 1 130px' }) +
        '<label class="campo" style="width:90px"><span>Peso kg</span><input type="number" data-k="passeggeri.' + i + '.peso" data-num="1" data-vuoto="1" value="' + esc(x.peso == null ? '' : x.peso) + '" placeholder="' + pesoPersona(Object.assign({}, x, { peso: null })) + '"></label><button class="tondo" data-via="passeggeri:' + i + '" aria-label="Fa scendere ' + esc(x.nome) + '">×</button></div></div>';
    }).join('') + '</div>' : '<p class="vuoto">Nessuno a bordo.</p>') +
      '<div class="riga" style="gap:6px">' + (liberi.length ? '<select id="sali-pg" style="width:auto"><option value="">+ Sale un personaggio</option>' + liberi.map(function (p) { return '<option value="' + p.id + '">' + esc(p.nome) + '</option>'; }).join('') + '</select>' : '') + '<button class="btn picc" id="sali-png">+ Altra persona (80 kg)</button></div>' +
      '<div class="nota">Il peso di un personaggio è 70 kg più quello che porta (dalla sua scheda); lascia vuoto per il calcolo automatico. Chi guida conta per Asfalto Bruciato e Pilota Furioso.</div></div>' +
    '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 class="sez">Merci a bordo</h3><span class="nota">' + fmt(lib) + ' caselle libere</span></div>' +
      (m.carico.length ? '<div class="stack" style="gap:8px">' + m.carico.map(function (o, i) {
        return '<div class="ogg"><div class="riga" style="gap:6px;align-items:end"><label class="campo" style="flex:2 1 150px"><span>Oggetto</span><input type="text" data-k="carico.' + i + '.nome" value="' + esc(o.nome) + '"></label>' +
          '<label class="campo" style="width:64px"><span>Taglia</span>' + selTaglia(o.taglia, 'data-k="carico.' + i + '.taglia"') + '</label><label class="campo" style="width:70px"><span>Q.tà</span><input type="number" step="any" data-num="1" data-k="carico.' + i + '.qta" value="' + esc(o.qta) + '"></label>' +
          '<label class="campo" style="width:74px"><span>Peso cad.</span><input type="number" step="any" data-num="1" data-k="carico.' + i + '.peso" value="' + esc(o.peso) + '"></label><button class="tondo" data-via="carico:' + i + '" aria-label="Togli">×</button></div>' +
          '<div class="nota">' + fmt(M.caselleOgg(o)) + ' caselle' + (o.note ? ' · ' + esc(o.note) : '') + '</div></div>';
      }).join('') + '</div>' : '<p class="vuoto">Vano vuoto.</p>') +
      '<div class="riga" style="gap:6px"><button class="btn picc" id="mz-cat">+ Dall\'equipaggiamento</button><button class="btn picc" data-agg="carico">+ Riga</button><button class="btn picc" id="mz-scorte">+ Taniche e razioni</button></div>' +
      (function () { var l = oggMezzo(m).filter(function (x) { return x.pg; }); return l.length ? '<div class="nota">Lasciati dai personaggi: ' + l.map(function (x) { return esc(x.o.nome) + ' (' + esc(x.pg.nome) + ')'; }).join(', ') + '. Si riprendono dalla loro scheda, Equipaggiamento → Dove.</div>' : '<div class="nota">I personaggi possono lasciare qui i loro oggetti dalla scheda: Equipaggiamento → Dove → sul mezzo.</div>'; })() + '</div>' +
    '<div class="pann stack"><h3 class="sez">Rimorchio</h3><div class="riga" style="align-items:end">' + campo('Rimorchio', 'rimorchio', { select: [['', 'nessuno']].concat(GD.rimorchi.map(function (x) { return [x.nome, x.nome + ' · ' + x.carico + ' kg · ' + x.casse + ' casse']; })), flex: '2 1 220px' }) +
      '<label class="nota"><input type="checkbox" data-k="agganciato"' + (m.agganciato ? ' checked' : '') + '> agganciato</label></div>' +
      (m.rimorchio ? '<div class="nota">' + esc((GD.rimorchi.filter(function (x) { return x.nome === m.rimorchio; })[0] || {}).effetto || '') + '. Il peso a vuoto non conta nel carico utile.</div>' : '') + '</div>';
  var rifai = function () { rifaiG(function () { tabCarico(box); vitaliMezzo(); }); };
  legaCampi(box, function (el) { if (!/\.nome$/.test(el.dataset.k)) rifai(); });
  legaElenchi(box, rifai);
  if ($('#sali-pg')) $('#sali-pg').onchange = function () { var p = pgDa(this.value); if (!p) return; m.passeggeri.push({ pgId: p.id, nome: p.nome, posto: m.passeggeri.some(function (x) { return x.posto === 'guida'; }) ? 'accanto' : 'guida', peso: null }); rifai(); };
  $('#sali-png').onclick = function () { m.passeggeri.push({ nome: 'Passeggero', posto: 'dietro', peso: 80 }); rifai(); };
  $('#mz-cat').onclick = function () { sceltaCatalogo('tutti', function (it) { var o = it.tipo === 'Arma' ? Object.assign(armaDaCatalogo(it), { id: uid() }) : oggDaCatalogo(it); o.dove = ''; m.carico.push(o); rifai(); toast(o.nome + ' caricato'); }); };
  $('#mz-scorte').onclick = function () {
    dialogo('<div class="stack"><h2>Scorte sfuse</h2><div class="riga">' + ['Taniche di benzina (5 l)', 'Razioni d\'acqua', 'Razioni di cibo', 'Materiali semplici', 'Materiali complessi'].map(function (n, i) { return '<label class="campo" style="flex:1 1 140px"><span>' + n + '</span><input type="number" min="0" id="sc-' + i + '" value="0"></label>'; }).join('') + '</div><div class="riga"><button class="btn prim" id="sc-ok">Carica</button><button class="btn" id="sc-no">Annulla</button></div></div>', function () {
      $('#sc-no').onclick = chiudi;
      $('#sc-ok').onclick = function () {
        [['Tanica di benzina (5 l)', 'G', 4, 'Carburante'], ['Razione d\'acqua', 'M', 1, 'Viveri'], ['Razione di cibo', 'M', 1, 'Viveri'], ['Materiali semplici', 'G', 4, 'Materiali'], ['Materiali complessi', 'G', 10, 'Materiali']].forEach(function (x, i) {
          var n = +$('#sc-' + i).value || 0; if (n > 0) m.carico.push({ id: uid(), nome: x[0], cat: x[3], taglia: x[1], peso: x[2], qta: n, note: '' });
        });
        chiudi(); rifai();
      };
    });
  };
}
var DOVE_CASSA = ['bagagliaio', 'cassone', 'vano', 'tetto', 'rimorchio'];
function tabCasse(box) {
  var m = mezzoAttivo(), r = calcM(m), C = r.casseR, base = r.base;
  var doveDefault = function (i) {
    var propri = base.casse + (m.sediliAbbattuti && base.nome === 'Utilitaria' ? 4 : 0), tetto = m.modifiche.some(function (n) { return /Portapacchi/.test(n); }) ? 2 : 0;
    if (i >= propri + tetto) return 'rimorchio'; if (i >= propri) return 'tetto';
    return /Furgone/.test(base.nome) ? 'vano' : /pick-up|Trattore|Quad/.test(base.nome) ? 'cassone' : 'bagagliaio';
  };
  var fogli = Math.max(1, Math.ceil(C.casse.length / 4)), ultima = -1;
  C.casse.forEach(function (c, i) { if (c.usate > 0) ultima = i; });
  box.innerHTML = '<div class="pann"><div class="striscia"><div><small>Casse usate</small><b>' + C.casse.filter(function (c) { return c.usate > 0; }).length + '/' + C.casse.length + '</b></div><div><small>Caselle</small><b>' + fmt(C.usate) + '/' + fmt(Math.max(0, r.casse) * M.CASELLE_CASSA) + '</b></div><div><small>Fogli</small><b>' + fogli + '</b></div></div>' +
      '<div class="nota">Una cassa è un\'unità di spazio da 24 caselle (circa 70 litri), come uno zaino da spedizione pieno. Gli oggetti si sistemano da soli, nell\'ordine in cui sono stati caricati; un oggetto grande o una grande quantità passa da una cassa all\'altra.</div></div>' +
    (C.casse.length ? C.casse.map(function (c, i) {
      var dove = (m.casseDove || {})[c.n] || doveDefault(i), sel = '<select data-cdove="' + c.n + '" style="width:auto">' + DOVE_CASSA.map(function (d) { return '<option' + (d === dove ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select>';
      if (i > ultima + 1) return (i === ultima + 2 ? '<details class="pann"><summary style="cursor:pointer;font-weight:600">Casse vuote ' + c.n + '–' + C.casse.length + ' (dove stanno)</summary><div class="stack" style="gap:4px;margin-top:8px">' : '') +
        '<div class="riga" style="justify-content:space-between;align-items:center"><span>Cassa ' + c.n + ' <span class="nota">' + (i % 4 === 0 ? '· foglio ' + (i / 4 + 1) : '') + '</span></span>' + sel + '</div>' + (i === C.casse.length - 1 ? '</div></details>' : '');
      return (i % 4 === 0 ? '<h3 class="sez" style="margin:6px 0 0">Foglio ' + (i / 4 + 1) + ' di ' + fogli + '</h3>' : '') +
        '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><b>Cassa ' + c.n + '</b>' + sel + '</div>' +
        '<div class="barra"><i style="width:' + Math.min(100, c.usate / c.cap * 100) + '%;background:' + (c.usate >= c.cap ? 'var(--warn)' : 'var(--good)') + '"></i></div>' +
        '<div class="nota">' + fmt(c.usate) + '/' + fmt(c.cap) + ' caselle · ' + fmt(Math.round(c.peso * 10) / 10) + ' kg</div>' +
        (c.ogg.length ? '<ul style="margin:0;padding-left:18px">' + c.ogg.map(function (o) { return '<li>' + esc((num(o.qta) > 1 ? o.qta + '× ' : '') + o.nome) + ' <span class="nota">' + fmt(M.caselleOgg(o)) + ' cas.</span></li>'; }).join('') + '</ul>' : '<span class="nota">vuota</span>') + '</div>';
    }).join('') : '<div class="pann"><p class="vuoto">Questo mezzo non ha spazio di carico.</p></div>') +
    (C.fuori.length ? '<div class="avviso">Non entra: ' + C.fuori.map(function (o) { return esc(o.nome); }).join(', ') + '.</div>' : '');
  $$('[data-cdove]', box).forEach(function (s) { s.onchange = function () { m.casseDove = m.casseDove || {}; m.casseDove[s.dataset.cdove] = s.value; salva(); }; });
}
function tabMod(box) {
  var m = mezzoAttivo(), r = calcM(m), sez = {};
  GD.modifiche.forEach(function (x) { (sez[x.sezione] = sez[x.sezione] || []).push(x); });
  box.innerHTML = '<div class="pann"><div class="striscia"><div><small>Spazi</small><b class="' + (r.spaziUsati > r.spazi ? 'ko' : '') + '">' + r.spaziUsati + '/' + r.spazi + '</b></div><div><small>Peso modifiche</small><b>' + r.pesoMod + ' kg</b></div><div><small>Carico utile</small><b>' + r.carico + ' kg</b></div></div>' +
      '<div class="nota">Crafting: tante ore quanto il CC, poi il test; CC massimo = doppio del grado in Meccanica (Fabbricare, Elettronica dove indicato); il kit consuma metà del CC in utilizzi. Saldature con l\'officina portatile. Il peso delle modifiche si toglie dal carico utile. Luci schermate, feritoie e interruttore nascosto non occupano spazio.</div></div>' +
    Object.keys(sez).map(function (s) {
      return '<div class="pann stack"><h3 class="sez">' + esc(s) + '</h3>' + sez[s].map(function (x) {
        var on = m.modifiche.indexOf(x.nome) >= 0, pieno = !on && x.spazi && r.spaziUsati + x.spazi > r.spazi;
        return '<div class="ogg' + (on ? ' on' : '') + '"><label class="riga" style="gap:8px;align-items:start"><input type="checkbox" data-mod="' + esc(x.nome) + '"' + (on ? ' checked' : '') + (pieno ? ' disabled' : '') + '><span><b>' + esc(x.nome) + '</b> <span class="nota">' + esc(x.abilita) + ' CC ' + x.cc + ' · ' + (x.peso ? x.peso + ' kg' : 'peso trascurabile') + (x.spazi ? '' : ' · nessuno spazio') + (pieno ? ' · spazi finiti' : '') + '</span><br><span class="nota">' + esc(x.effetto) + (x.consumo && x.consumo !== '—' ? ' · ' + esc(x.consumo) : '') + ' · materiali: ' + esc(x.materiali) + '</span></span></label>' +
          (on ? '<label class="campo"><span>RES o stato</span><input type="text" data-k="modStato.' + esc(x.nome) + '" value="' + esc((m.modStato || {})[x.nome] || '') + '" placeholder="integra"></label>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('');
  if (!m.modStato) m.modStato = {};
  legaCampi(box);
  $$('[data-mod]', box).forEach(function (c) { c.onchange = function () { var n = c.dataset.mod; m.modifiche = m.modifiche.filter(function (x) { return x !== n; }); if (c.checked) m.modifiche.push(n); var str0 = r.str, r2 = calcM(m); if (m.str != null) m.str = m.str === str0 ? r2.str : Math.min(m.str, r2.str); if (m.litri != null) m.litri = Math.min(m.litri, r2.serbatoio); rifaiG(function () { tabMod(box); vitaliMezzo(); }); }; });
}
function tabNoteMz(box) { box.innerHTML = '<div class="pann stack">' + campo('Note: dove si è fatto il pieno, strade bloccate, posti dove è stato nascosto', 'note', { area: true }) + '</div>'; legaCampi(box); }

// ---------------------------------------------------------------- RIFUGIO
function nuovoRifugio() {
  return { id: 'rf-' + uid(), nome: 'Nuovo rifugio', tipo: '', edificio: 'Casa in muratura', zona: 1, dal: '', indirizzo: '', vieFuga: '', ritrovo: '', mappa: '',
    accessi: [], perimetro: [], att: {}, ultimoD10: null, trappole: [], postazioni: [], occupanti: [], png: [], animali: '', letti: 0, riposo: 'sicuro', guardia: {},
    mag: { acquaPulita: 0, acquaSporca: 0, ciboFresco: 0, ciboSecco: 0, ciboScatola: 0, carburante: 0, benzinaEta: '', bombole: 0, medicinali: '', munizioni: '', matSemplici: 0, matComplessi: 0, altro: '' },
    fonti: { acqua: '', acquaResa: 0, cibo: '', ciboResa: 0, energia: '', generatoreOre: 0 }, lavori: [], registro: [] };
}
var TABS_RF = [['rif', 'Rifugio'], ['difese', 'Accessi e difese'], ['persone', 'Persone'], ['mag', 'Magazzino'], ['lavori', 'Lavori e registro']];
function valAtt(r) { var z = GD.zone[r.zona] || GD.zone[0]; return M.attenzione(z.base, GD.attenzione.map(function (a, i) { return r.att[i] ? a.mod : 0; })); }
function persone(r) { return r.occupanti.filter(function (id) { return pgDa(id); }).length + r.png.length; }
function schedaRifugio() {
  var r = rifAttivo(); SCH.ctx = rifAttivo; if (!SCH.gtab || !TABS_RF.some(function (t) { return t[0] === SCH.gtab; })) SCH.gtab = 'rif';
  $('#main').innerHTML = testataGruppo(r.nome, (r.tipo || 'Rifugio') + ' · ' + (GD.zone[r.zona] || GD.zone[0]).nome.split(',')[0], TABS_RF, SCH.gtab);
  legaTestata('rifugi', r, schedaRifugio, corpoRifugio);
  vitaliRif(); corpoRifugio();
}
function vitaliRif() {
  var r = rifAttivo(), a = valAtt(r), n = persone(r), au = M.autonomia(r.mag.acquaPulita, n), ac = M.autonomia(r.mag.ciboFresco + r.mag.ciboSecco + r.mag.ciboScatola, n);
  $('#g-vitali').innerHTML = '<div class="vit"><small>ATTENZIONE</small><div class="val mono" style="font-size:1.6rem;text-align:center">' + a + '</div></div>' +
    '<div class="vit"><small>PERSONE</small><div class="val mono" style="font-size:1.6rem;text-align:center">' + n + '</div></div>' +
    '<div class="vit"><small>GIORNI ACQUA · CIBO</small><div class="val mono" style="font-size:1.3rem;text-align:center">' + (au.giorni == null ? '—' : au.giorni) + ' · ' + (ac.giorni == null ? '—' : ac.giorni) + '</div></div>';
}
function corpoRifugio() { var box = $('#g-corpo'); ({ rif: tabRif, difese: tabDifese, persone: tabPersone, mag: tabMag, lavori: tabLavori })[SCH.gtab](box); }
function tabRif(box) {
  var r = rifAttivo(), a = valAtt(r), ed = GD.edifici.filter(function (x) { return x.nome === r.edificio; })[0];
  box.innerHTML = '<div class="pann stack"><div class="riga">' + campo('Nome', 'nome', { flex: '2 1 180px' }) + campo('Tipo di edificio', 'tipo', { flex: '1 1 160px', ph: 'casa, negozio, fattoria…' }) + '</div>' +
      '<div class="riga">' + campo('Struttura dell\'edificio', 'edificio', { select: GD.edifici.map(function (x) { return [x.nome, x.nome + ' · Str ' + x.str]; }), flex: '2 1 200px' }) + campo('Occupato dal', 'dal', { flex: '1 1 120px', ph: 'data' }) + '</div>' +
      '<div class="nota">Str dell\'edificio ' + (ed ? ed.str : '—') + ': serve per crolli, esplosioni, veicoli lanciati contro e incendi. Dopo una settimana con gli accessi barricati il rifugio conta come insediamento.</div>' +
      campo('Indirizzo o come arrivarci', 'indirizzo') + '<div class="riga">' + campo('Vie di fuga', 'vieFuga', { flex: '1 1 200px' }) + campo('Punto di ritrovo', 'ritrovo', { flex: '1 1 200px' }) + '</div>' +
      campo('Pianta e note sulla mappa (1 esagono = 1 m)', 'mappa', { area: true }) + '</div>' +
    '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 class="sez">Attenzione <span class="mono">' + a + '</span></h3><button class="btn prim picc" id="d10">Tira il d10 del giorno</button></div>' +
      (r.ultimoD10 ? '<div class="' + (r.ultimoD10.arriva ? 'avviso' : 'nota') + '">Ultimo tiro: ' + r.ultimoD10.n + ' su Attenzione ' + r.ultimoD10.att + (r.ultimoD10.arriva ? ': arriva qualcosa (zombi vaganti, un gruppo, predoni, sopravvissuti). Il master decide cosa.' : ': nessuna visita.') + '</div>' : '') +
      campo('Zona', 'zona', { select: GD.zone.map(function (z, i) { return [i, z.nome + ' (' + z.base + ')']; }) }) +
      GD.attenzione.map(function (x, i) { return '<label class="nota"><input type="checkbox" data-att="' + i + '"' + (r.att[i] ? ' checked' : '') + '> ' + esc(x.nome) + ' <b>' + (x.mod > 0 ? '+' : '') + x.mod + '</b></label>'; }).join('') +
      '<div class="nota">Ogni giorno (o notte) il master tira 1d10: con un risultato pari o inferiore all\'Attenzione arriva qualcosa.</div></div>';
  legaCampi(box, function (el) { if (el.dataset.k === 'zona') { r.zona = +el.value; salva(); } if (/^(zona|nome|tipo)$/.test(el.dataset.k)) { vitaliRif(); if (el.dataset.k === 'nome') $('.pg-nome').textContent = r.nome; } if (el.dataset.k === 'zona') rifaiG(function () { tabRif(box); }); });
  $$('[data-att]', box).forEach(function (c) { c.onchange = function () { r.att[c.dataset.att] = c.checked; rifaiG(function () { tabRif(box); vitaliRif(); }); }; });
  $('#d10').onclick = function () {
    var n = M.d(10, R), at = valAtt(r), arriva = n <= at; r.ultimoD10 = { n: n, att: at, arriva: arriva };
    if (arriva) r.registro.unshift({ data: new Date().toLocaleDateString('it-IT'), cosa: 'Visita (d10 = ' + n + ')', danni: '', perdite: '' });
    rifaiG(function () { tabRif(box); }); toast('d10 = ' + n + (arriva ? ': arriva qualcosa' : ': tranquillo'));
  };
}
// strati di un accesso dall'esterno: strato esterno, l'accesso (con puntelli e mobili), strato interno
function stratiAccesso(a) {
  var l = [], el = GD.elementi.filter(function (x) { return x.nome === a.elemento; })[0] || {};
  if (a.esterno && a.esterno.opera) l.push({ chiave: 'esterno', nome: a.esterno.opera, res: num(a.esterno.res), str: num(a.esterno.str), max: num(a.esterno.max) });
  l.push({ chiave: 'acc', nome: a.nome || a.elemento, res: num(a.res), str: num(a.str), max: num(a.strMax) + (a.puntelli ? 2 : 0) + num(a.mobili), noPressione: !!el.noPressione });
  if (a.interno && a.interno.opera) l.push({ chiave: 'interno', nome: a.interno.opera, res: num(a.interno.res), str: num(a.interno.str), max: num(a.interno.max) });
  return l;
}
function maxZombiAccesso(a) {
  var n = (a.elemento + ' ' + a.nome).toLowerCase(), t = GD.affollamento || [];
  var trova = function (re) { return (t.filter(function (x) { return re.test(x.accesso.toLowerCase()); })[0] || {}).max; };
  if (/serranda|saracinesca|vetrata|palizzata/.test(n)) return trova(/serranda/) || 60;
  if (/vetrina|cancello|recinzione|portone|doppia/.test(n)) return trova(/doppia/) || 35;
  return trova(/singola/) || 20;
}
var OPERE_STRATO = function () { return GD.opere.filter(function (o) { return o.res != null && !o.strPiu && !o.tratto; }); };
function tabDifese(box) {
  var r = rifAttivo();
  var selStrato = function (i, lato, s) { return '<select data-strato="' + i + ':' + lato + '"><option value="">nessuno</option>' + OPERE_STRATO().map(function (o) { return '<option' + (s && s.opera === o.nome ? ' selected' : '') + '>' + esc(o.nome) + '</option>'; }).join('') + '</select>'; };
  var cnt = function (i, ch, s) { return '<span class="pf"><button class="tondo" data-sstr="' + i + ':' + ch + ':-1" aria-label="Togli 1 Str">−</button><b class="val">' + s.str + '<span class="nota">/' + s.max + '</span></b><button class="tondo" data-sstr="' + i + ':' + ch + ':1" aria-label="Aggiungi 1 Str">+</button></span>'; };
  box.innerHTML = '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 class="sez">Accessi</h3><select id="acc-nuovo" style="width:auto"><option value="">+ Accesso</option>' + GD.elementi.map(function (e) { return '<option value="' + esc(e.nome) + '">' + esc(e.nome + ' · RES ' + e.res + ' Str ' + e.str) + '</option>'; }).join('') + '</select></div>' +
      '<div class="nota">Al massimo 2 strati oltre all\'accesso. Puntelli (+2 Str) e mobili (+1 Str l\'uno, fino a 3) non sono strati. A 0 Str è sfondato, a -Str iniziale distrutto.</div>' +
      (r.accessi.length ? r.accessi.map(function (a, i) {
        var st = stratiAccesso(a), z = num(a.zombi), mx = maxZombiAccesso(a), as = M.assedio(z, num(a.spingono), st.filter(function (s) { return s.str > -s.max; }), GD.pressione, mx);
        return '<div class="ogg"><div class="riga" style="gap:6px;align-items:end"><label class="campo" style="flex:2 1 150px"><span>Accesso</span><input type="text" data-k="accessi.' + i + '.nome" value="' + esc(a.nome) + '"></label><span class="nota" style="flex:1 1 120px">' + esc(a.elemento) + '</span><button class="tondo" data-via="accessi:' + i + '" aria-label="Togli accesso">×</button></div>' +
          '<div class="tbl"><table><thead><tr><th>Strato</th><th>RES</th><th>Str</th></tr></thead><tbody>' +
          '<tr><td>Esterno ' + selStrato(i, 'esterno', a.esterno) + '</td><td class="mono">' + (a.esterno && a.esterno.opera ? a.esterno.res : '—') + '</td><td>' + (a.esterno && a.esterno.opera ? cnt(i, 'esterno', st[0]) : '—') + (a.esterno && a.esterno.opera ? statoStrato(st[0]) : '') + '</td></tr>' +
          '<tr><td><b>' + esc(a.elemento) + '</b><div class="riga" style="gap:8px"><label class="nota"><input type="checkbox" data-k="accessi.' + i + '.puntelli"' + (a.puntelli ? ' checked' : '') + '> puntelli</label><label class="nota">mobili <select data-k="accessi.' + i + '.mobili" data-num="1" style="width:auto">' + [0, 1, 2, 3].map(function (n) { return '<option' + (num(a.mobili) === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><label class="nota"><input type="checkbox" data-k="accessi.' + i + '.feritoia"' + (a.feritoia ? ' checked' : '') + '> feritoia</label></div></td><td class="mono">' + a.res + '</td><td>' + cnt(i, 'acc', st.filter(function (s) { return s.chiave === 'acc'; })[0]) + statoStrato(st.filter(function (s) { return s.chiave === 'acc'; })[0]) + '</td></tr>' +
          '<tr><td>Interno ' + selStrato(i, 'interno', a.interno) + '</td><td class="mono">' + (a.interno && a.interno.opera ? a.interno.res : '—') + '</td><td>' + (a.interno && a.interno.opera ? cnt(i, 'interno', st[st.length - 1]) : '—') + (a.interno && a.interno.opera ? statoStrato(st[st.length - 1]) : '') + '</td></tr></tbody></table></div>' +
          '<div class="riga" style="gap:6px;align-items:end"><label class="campo" style="width:100px"><span>Zombi davanti</span><input type="number" min="0" data-k="accessi.' + i + '.zombi" data-num="1" value="' + (a.zombi || 0) + '"></label><label class="campo" style="width:100px"><span>Chi spinge</span><input type="number" min="0" max="4" data-k="accessi.' + i + '.spingono" data-num="1" value="' + (a.spingono || 0) + '"></label>' +
          (z ? '<button class="btn picc" data-minuto="' + i + '">Passa 1 minuto</button>' : '') + '</div>' +
          (z ? '<div class="' + (as.tot != null ? 'avviso' : 'nota') + '">Pressione ' + as.pressione + (z > mx ? ' (davanti ne stanno ' + mx + ')' : '') + ': ' + as.righe.map(function (x) { return esc(x.nome) + ' ' + (x.minuti == null ? 'regge' : x.minuti === 0 ? 'già sfondato' : 'cede in ' + x.minuti + ' min'); }).join(' → ') + (as.tot != null ? '. Entrano fra circa ' + as.tot + ' minuti.' : '.') + '</div>' : '') + '</div>';
      }).join('') : '<p class="vuoto">Aggiungi porte, finestre e cancelli.</p>') + '</div>' +
    '<div class="pann stack"><h3 class="sez">Perimetro</h3>' + elenco('perimetro', [{ k: 'opera', label: 'Opera' }, { k: 'tratti', label: 'Tratti 3 m', num: true, w: '80px' }, { k: 'res', label: 'RES', num: true, w: '60px' }, { k: 'str', label: 'Str', num: true, w: '60px' }, { k: 'danni', label: 'Danneggiati', num: true, w: '90px' }]) +
      '<select id="per-nuovo" style="width:auto"><option value="">+ Dall\'elenco delle opere</option>' + GD.opere.filter(function (o) { return o.tratto; }).concat(GD.elementi.filter(function (e) { return /tratto/.test(e.nome); }).map(function (e) { return { nome: e.nome, res: e.res, str: e.str }; })).map(function (o) { return '<option value="' + esc(o.nome) + '">' + esc(o.nome) + '</option>'; }).join('') + '</select></div>' +
    '<div class="pann stack"><h3 class="sez">Trappole e allarmi</h3>' + (r.trappole.length ? r.trappole.map(function (t, i) {
        var d = GD.trappole.filter(function (x) { return x.nome === t.tipo; })[0] || {};
        return '<div class="ogg"><div class="riga" style="gap:6px;align-items:end"><b style="flex:2 1 160px">' + esc(t.tipo) + '</b>' + campo('Dove', 'trappole.' + i + '.dove', { flex: '1 1 140px' }) + '<label class="nota"><input type="checkbox" data-k="trappole.' + i + '.armata"' + (t.armata ? ' checked' : '') + '> armata</label><button class="tondo" data-via="trappole:' + i + '" aria-label="Togli">×</button></div><div class="nota">' + esc(d.effetto || '') + ' · rumore: ' + esc(d.rumore || '') + '</div>' + (/elettric/i.test(t.tipo) ? campo('Batterie fino al', 'trappole.' + i + '.batterie', { ph: '1 settimana' }) : '') + '</div>';
      }).join('') : '<p class="vuoto">Nessuna.</p>') +
      '<select id="trap-nuova" style="width:auto"><option value="">+ Trappola o allarme</option>' + GD.trappole.map(function (t) { return '<option value="' + esc(t.nome) + '">' + esc(t.nome) + '</option>'; }).join('') + '</select></div>' +
    '<div class="pann stack"><h3 class="sez">Postazioni</h3>' + (r.postazioni.length ? r.postazioni.map(function (s, i) { return '<div class="riga" style="gap:6px;align-items:end">' + campo('Postazione', 'postazioni.' + i + '.nome', { flex: '2 1 160px', ph: 'tetto, feritoia, piattaforma' }) + campo('Copertura', 'postazioni.' + i + '.cop', { select: [['-25', '-25%'], ['-50', '-50%'], ['-70', '-70% (feritoia)']], flex: '1 1 110px' }) + '<button class="tondo" data-via="postazioni:' + i + '" aria-label="Togli">×</button></div>'; }).join('') : '<p class="vuoto">Nessuna.</p>') +
      '<div><button class="btn picc" data-agg="postazioni">+ Postazione</button></div></div>';
  var rifai = function () { rifaiG(function () { tabDifese(box); }); };
  legaCampi(box, function (el) { if (!/\.(nome|dove)$/.test(el.dataset.k)) rifai(); });
  legaElenchi(box, rifai);
  $('#acc-nuovo').onchange = function () { var e = GD.elementi.filter(function (x) { return x.nome === this.value; }, this)[0]; if (!e) return; r.accessi.push({ id: uid(), nome: e.nome.split(' (')[0], elemento: e.nome, res: e.res, str: e.str, strMax: e.str, esterno: null, interno: null, puntelli: false, mobili: 0, feritoia: false, zombi: 0, spingono: 0, minuti: 0 }); rifai(); };
  $$('[data-strato]', box).forEach(function (s) { s.onchange = function () { var x = s.dataset.strato.split(':'), a = r.accessi[+x[0]], o = GD.opere.filter(function (q) { return q.nome === s.value; })[0]; a[x[1]] = o ? { opera: o.nome, res: o.res, str: o.str, max: o.str } : null; rifai(); }; });
  $$('[data-sstr]', box).forEach(function (b) { b.onclick = function () {
    var x = b.dataset.sstr.split(':'), a = r.accessi[+x[0]], d = +x[2];
    if (x[1] === 'acc') { var st = stratiAccesso(a).filter(function (q) { return q.chiave === 'acc'; })[0]; a.str = Math.max(-st.max, Math.min(st.max, num(a.str) + d)); }
    else { var s = a[x[1]]; s.str = Math.max(-s.max, Math.min(s.max, num(s.str) + d)); }
    rifai();
  }; });
  $$('[data-minuto]', box).forEach(function (b) { b.onclick = function () {
    var a = r.accessi[+b.dataset.minuto], st = stratiAccesso(a), p = Math.max(0, M.pressioneDa(Math.min(num(a.zombi), maxZombiAccesso(a)), GD.pressione) - num(a.spingono));
    var s = st.filter(function (q) { return q.str > 0; })[0]; if (!s) { toast('Non c\'è più niente da sfondare'); return; }
    var perdita = s.noPressione ? 0 : p > s.res ? p - s.res : p === s.res && p > 0 ? ((a.minuti = (a.minuti || 0) + 1) % 10 === 0 ? 1 : 0) : p === 0 && s.res === 0 ? 1 : 0;
    if (s.chiave === 'acc') a.str = num(a.str) - perdita; else a[s.chiave].str = num(a[s.chiave].str) - perdita;
    rifai(); toast(perdita ? s.nome + ': -' + perdita + ' Str' : s.nome + ' regge' + (p === s.res && p > 0 ? ' (' + (a.minuti % 10) + '/10 minuti)' : ''));
  }; });
  $('#per-nuovo').onchange = function () { var n = this.value, o = GD.opere.filter(function (q) { return q.nome === n; })[0] || GD.elementi.filter(function (q) { return q.nome === n; })[0]; if (!o) return; r.perimetro.push({ opera: n, tratti: 1, res: o.res == null ? '' : o.res, str: o.str == null ? '' : o.str, danni: 0 }); rifai(); };
  $('#trap-nuova').onchange = function () { if (this.value) { r.trappole.push({ tipo: this.value, dove: '', armata: true, batterie: '' }); rifai(); } };
}
function statoStrato(s) { return s.str <= -s.max ? '<br><span class="chip" style="color:var(--bad)">distrutto</span>' : s.str <= 0 ? '<br><span class="chip" style="color:var(--warn)">sfondato</span>' : ''; }
function tabPersone(box) {
  var r = rifAttivo(), n = persone(r), occ = r.occupanti.map(pgDa).filter(Boolean);
  var nomi = occ.map(function (p) { return p.nome; }).concat(r.png.map(function (x) { return x.nome; })).filter(Boolean);
  var ore = ['22', '23', '24', '1', '2', '3', '4', '5'];
  var mezzi = S.mezzi.filter(function (m) { return m.rifugio === r.id; });
  box.innerHTML = '<div class="pann stack"><h3 class="sez">Occupanti</h3><div class="riga" style="gap:6px">' + S.pg.map(function (p) { var on = r.occupanti.indexOf(p.id) >= 0; return '<button type="button" class="chip-sc' + (on ? ' on' : '') + '" data-occ="' + p.id + '" aria-pressed="' + on + '">' + esc(p.nome) + '</button>'; }).join('') + '</div>' +
      (S.pg.length ? '' : '<p class="nota">I personaggi delle schede compaiono qui.</p>') +
      '<div class="campo"><span>Altri (PNG)</span></div>' + elenco('png', [{ k: 'nome', label: 'Nome' }, { k: 'ruolo', label: 'Ruolo' }]) +
      '<div class="riga">' + campo('Posti letto', 'letti', { num: true, flex: '0 1 120px' }) + campo('Animali', 'animali', { flex: '1 1 200px', ph: 'compagni animali, galline…' }) + '</div>' +
      (num(r.letti) && n > num(r.letti) ? '<div class="avviso">' + n + ' persone e ' + r.letti + ' posti letto.</div>' : '') + '</div>' +
    '<div class="pann stack"><h3 class="sez">Riposo</h3>' + campo('Riposo', 'riposo', { select: GD.riposi.map(function (x) { return [x.nome.toLowerCase(), x.nome + ': ' + x.effetto]; }) }) +
      '<div class="nota">' + esc((GD.riposi.filter(function (x) { return x.nome.toLowerCase() === r.riposo; })[0] || {}).condizioni || '') + '</div>' +
      (occ.length ? '<div><button class="btn picc" id="riposo-pg">Applica alle schede degli occupanti</button></div>' : '') + '</div>' +
    '<div class="pann stack"><h3 class="sez">Turni di guardia</h3><div class="liv-striscia" style="grid-template-columns:repeat(auto-fill,minmax(90px,1fr))">' + ore.map(function (h) { return '<label class="campo"><span>ore ' + h + '</span><select data-k="guardia.' + h + '"><option value="">—</option>' + nomi.map(function (x) { return '<option' + (r.guardia[h] === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>' +
      (function () { var c = {}; ore.forEach(function (h) { if (r.guardia[h]) c[r.guardia[h]] = (c[r.guardia[h]] || 0) + 1; }); var l = Object.keys(c).filter(function (k) { return c[k] > 4; }); return l.length ? '<div class="avviso">' + l.map(esc).join(', ') + ': oltre la quarta ora sveglio, -10% a Sensorialità.</div>' : ''; })() +
      '<div class="nota">Le 6 ore di sonno restano obbligatorie. Chi fa la guardia tira Sensorialità per notare chi si avvicina.</div></div>' +
    '<div class="pann stack"><h3 class="sez">Mezzi parcheggiati</h3>' + (mezzi.length ? mezzi.map(function (m) { return '<button class="cliccabile" data-apri-mz="' + m.id + '" style="padding:8px 10px;text-align:left"><b>' + esc(m.nome) + '</b> <span class="nota">' + esc(m.tipo) + '</span></button>'; }).join('') : '<p class="nota">Nella scheda di un mezzo scegli «Al rifugio».</p>') + '</div>';
  var rifai = function () { rifaiG(function () { tabPersone(box); vitaliRif(); }); };
  legaCampi(box, function (el) { if (/^(riposo|letti)$/.test(el.dataset.k) || /^guardia/.test(el.dataset.k)) rifai(); });
  legaElenchi(box, rifai);
  $$('[data-occ]', box).forEach(function (b) { b.onclick = function () { var id = b.dataset.occ; r.occupanti = r.occupanti.indexOf(id) >= 0 ? r.occupanti.filter(function (x) { return x !== id; }) : r.occupanti.concat([id]); rifai(); }; });
  if ($('#riposo-pg')) $('#riposo-pg').onclick = function () { occ.forEach(function (p) { p.riposo = r.riposo; }); salva(); toast('Riposo ' + r.riposo + ' per ' + occ.length + ' personaggi'); };
  $$('[data-apri-mz]', box).forEach(function (b) { b.onclick = function () { SCH.rif = null; SCH.mezzo = b.dataset.apriMz; SCH.gtab = 'mezzo'; vistaSchede(); }; });
}
function tabMag(box) {
  var r = rifAttivo(), g = r.mag, n = persone(r), cibo = num(g.ciboFresco) + num(g.ciboSecco) + num(g.ciboScatola), au = M.autonomia(num(g.acquaPulita), n), ac = M.autonomia(cibo, n);
  var c = function (k, etich) { return contatoreG('mag.' + k, num(g[k]), null, etich); };
  box.innerHTML = '<div class="pann"><div class="striscia"><div><small>Persone</small><b>' + n + '</b></div><div><small>Consumo al giorno</small><b>' + fmt(au.consumo) + ' + ' + fmt(ac.consumo) + '</b></div><div><small>Giorni d\'acqua</small><b class="' + (au.giorni != null && au.giorni < 3 ? 'ko' : '') + '">' + (au.giorni == null ? '—' : au.giorni) + '</b></div><div><small>Giorni di cibo</small><b class="' + (ac.giorni != null && ac.giorni < 3 ? 'ko' : '') + '">' + (ac.giorni == null ? '—' : ac.giorni) + '</b></div></div>' +
      '<div class="nota">Ogni persona, ogni 24 ore: ½ razione d\'acqua e ½ di cibo (1 razione = 1 kg, 1 litro). L\'acqua da depurare non conta finché non è bollita o filtrata.</div><div><button class="btn prim picc" id="fg-rif">Fine giornata del rifugio</button></div></div>' +
    '<div class="pann stack"><h3 class="sez">Acqua e cibo</h3><div class="riga" style="gap:14px">' + c('acquaPulita', 'Acqua pulita') + c('acquaSporca', 'Da depurare') + '<button class="btn picc" id="depura" style="align-self:end">Depura tutta</button></div>' +
      '<div class="riga" style="gap:14px">' + c('ciboFresco', 'Cibo fresco (3 giorni)') + c('ciboSecco', 'Secco (1 mese)') + c('ciboScatola', 'Scatolame (anni)') + '</div></div>' +
    '<div class="pann stack"><h3 class="sez">Altre scorte</h3><div class="riga" style="gap:14px">' + c('carburante', 'Carburante (l)') + c('bombole', 'Bombole di gas') + c('matSemplici', 'Materiali semplici') + c('matComplessi', 'Materiali complessi') + '</div>' +
      campo('Benzina stoccata dal', 'mag.benzinaEta', { ph: 'data' }) + campo('Medicinali', 'mag.medicinali', { area: true }) + campo('Munizioni', 'mag.munizioni', { area: true }) + campo('Altro', 'mag.altro', { area: true }) + '</div>' +
    '<div class="pann stack"><h3 class="sez">Fonti ed energia</h3><div class="riga">' + campo('Acqua: riserva e fonte', 'fonti.acqua', { flex: '2 1 200px', ph: 'grondaie, pozzo, fiume' }) + campo('Razioni per giorno di pioggia', 'fonti.acquaResa', { num: true, flex: '0 1 150px' }) + '</div>' +
      '<div class="riga">' + campo('Cibo: produzione', 'fonti.cibo', { flex: '2 1 200px', ph: 'orto, galline, caccia' }) + campo('Razioni al giorno', 'fonti.ciboResa', { num: true, flex: '0 1 150px' }) + '</div>' +
      '<div class="riga">' + campo('Energia e luce', 'fonti.energia', { flex: '2 1 200px', ph: 'generatore, pannelli, candele' }) + campo('Ore di generatore al giorno', 'fonti.generatoreOre', { num: true, flex: '0 1 150px' }) + '</div>' +
      '<div class="nota">Telo 3×3 m: 10 razioni per giorno di pioggia; grondaie: 50. 5 galline: 1 razione al giorno; un orto avviato: 1 al giorno per 2 mesi. Generatore: 1 l ogni 2 ore, Rumore Forte (+1 Attenzione se non insonorizzato).</div></div>';
  var rifai = function () { rifaiG(function () { tabMag(box); vitaliRif(); }); };
  legaCampi(box, function (el) { if (/Resa|Ore/.test(el.dataset.k)) {} });
  legaContatori(box, r, rifai);
  $('#depura').onclick = function () { g.acquaPulita = num(g.acquaPulita) + num(g.acquaSporca); g.acquaSporca = 0; rifai(); toast('Acqua bollita o filtrata'); };
  $('#fg-rif').onclick = function () {
    dialogo('<div class="stack"><h2>Fine giornata · ' + esc(r.nome) + '</h2><div class="nota">' + n + ' persone: ' + fmt(n * 0.5) + ' razioni d\'acqua e ' + fmt(n * 0.5) + ' di cibo.</div>' +
      '<label><input type="checkbox" id="fr-pioggia"> Ha piovuto (+' + num(r.fonti.acquaResa) + ' razioni d\'acqua)</label><label><input type="checkbox" id="fr-prod" checked> Produzione di cibo (+' + num(r.fonti.ciboResa) + ' razioni fresche)</label>' +
      '<label><input type="checkbox" id="fr-gen"' + (num(r.fonti.generatoreOre) ? ' checked' : '') + '> Generatore acceso ' + num(r.fonti.generatoreOre) + ' ore (-' + fmt(num(r.fonti.generatoreOre) / 2) + ' l)</label>' +
      '<div class="riga"><button class="btn prim" id="fr-ok">Applica</button><button class="btn" id="fr-no">Annulla</button></div></div>', function () {
      $('#fr-no').onclick = chiudi;
      $('#fr-ok').onclick = function () {
        var acqua = n * 0.5, cibo = n * 0.5, manca = [];
        if ($('#fr-pioggia').checked) g.acquaPulita = num(g.acquaPulita) + num(r.fonti.acquaResa);
        if ($('#fr-prod').checked) g.ciboFresco = num(g.ciboFresco) + num(r.fonti.ciboResa);
        if ($('#fr-gen').checked) g.carburante = Math.max(0, num(g.carburante) - num(r.fonti.generatoreOre) / 2);
        var a = Math.min(acqua, num(g.acquaPulita)); g.acquaPulita = num(g.acquaPulita) - a; if (a < acqua) manca.push('acqua');
        ['ciboFresco', 'ciboSecco', 'ciboScatola'].forEach(function (k) { var x = Math.min(cibo, num(g[k])); g[k] = num(g[k]) - x; cibo -= x; }); if (cibo > 1e-9) manca.push('cibo');
        chiudi(); rifai(); toast(manca.length ? 'Non basta: ' + manca.join(' e ') + '. Chi resta senza segna un giorno nel bisogno.' : 'Razioni scalate');
      };
    });
  };
}
function tabLavori(box) {
  var r = rifAttivo();
  box.innerHTML = '<div class="pann stack"><h3 class="sez">Lavori in corso</h3>' + (r.lavori.length ? r.lavori.map(function (l, i) {
      var o = GD.opere.filter(function (x) { return x.nome === l.opera; })[0];
      return '<div class="ogg"><div class="riga" style="gap:6px;align-items:end">' + campo('Opera', 'lavori.' + i + '.opera', { flex: '2 1 160px' }) + campo('Chi ci lavora', 'lavori.' + i + '.chi', { flex: '1 1 140px' }) + contatoreG('lavori.' + i + '.ore', num(l.ore), null, 'Ore che restano') +
        '<label class="nota"><input type="checkbox" data-k="lavori.' + i + '.materiali"' + (l.materiali ? ' checked' : '') + '> materiali tutti</label><button class="tondo" data-via="lavori:' + i + '" aria-label="Togli">×</button></div>' +
        (o ? '<div class="nota">' + esc(o.abilita) + ' CC ' + o.cc + ' · ' + esc(o.tempo) + ' · materiali: ' + esc(o.materiali) + ' · rumore ' + esc(o.rumore) + '. Fino a 4 persone: il tempo si divide.</div>' : '') + (num(l.ore) <= 0 ? '<div class="nota" style="color:var(--good)">Finito: manca solo il test.</div>' : '') + '</div>';
    }).join('') : '<p class="vuoto">Nessun lavoro.</p>') +
      '<select id="lav-nuovo" style="width:auto"><option value="">+ Opera dall\'elenco</option>' + GD.opere.map(function (o) { return '<option value="' + esc(o.nome) + '">' + esc(o.nome + ' · ' + o.tempo) + '</option>'; }).join('') + '</select> <button class="btn picc" data-agg="lavori">+ Altro lavoro</button></div>' +
    '<div class="pann stack"><h3 class="sez">Registro</h3>' + elenco('registro', [{ k: 'data', label: 'Data', w: '100px' }, { k: 'cosa', label: 'Cosa è arrivato' }, { k: 'danni', label: 'Danni' }, { k: 'perdite', label: 'Perdite' }]) + '</div>';
  var rifai = function () { rifaiG(function () { tabLavori(box); }); };
  legaCampi(box);
  legaElenchi(box, rifai);
  legaContatori(box, r, rifai);
  $('#lav-nuovo').onchange = function () { var o = GD.opere.filter(function (x) { return x.nome === this.value; }, this)[0]; if (o) { r.lavori.push({ opera: o.nome, chi: '', ore: o.ore || 1, materiali: false }); rifai(); } };
}
// elenco delle schede di gruppo nella vista Schede
function elencoGruppo() {
  return '<div class="griglia">' +
    '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 style="font-size:1.2rem">Mezzi</h3><button class="btn picc" id="nuovo-mz">+ Nuovo mezzo</button></div>' +
      (S.mezzi.length ? S.mezzi.map(function (m) { var r = calcM(m); return '<button class="cliccabile" data-mz="' + m.id + '" style="padding:8px 10px;text-align:left"><b>' + esc(m.nome) + '</b> <span class="nota">' + esc(m.tipo) + (r ? ' · Str ' + (m.str == null ? r.str : m.str) + '/' + r.str + (r.serbatoio ? ' · ' + (m.litri == null ? r.serbatoio : m.litri) + ' l' : '') : '') + '</span></button>'; }).join('') : '<p class="nota">Posti, carico utile, casse da 24 caselle, modifiche.</p>') + '</div>' +
    '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 style="font-size:1.2rem">Rifugi</h3><button class="btn picc" id="nuovo-rf">+ Nuovo rifugio</button></div>' +
      (S.rifugi.length ? S.rifugi.map(function (r) { return '<button class="cliccabile" data-rf="' + r.id + '" style="padding:8px 10px;text-align:left"><b>' + esc(r.nome) + '</b> <span class="nota">Attenzione ' + valAtt(r) + ' · ' + persone(r) + ' persone</span></button>'; }).join('') : '<p class="nota">Accessi con RES e Struttura, barricate, pressione dell\'orda, Attenzione, scorte.</p>') + '</div></div>';
}
function legaElencoGruppo() {
  $('#nuovo-mz').onclick = function () { var m = nuovoMezzo(); S.mezzi.push(m); salva(); SCH.mezzo = m.id; SCH.gtab = 'mezzo'; vistaSchede(); };
  $('#nuovo-rf').onclick = function () { var r = nuovoRifugio(); S.rifugi.push(r); salva(); SCH.rif = r.id; SCH.gtab = 'rif'; vistaSchede(); };
  $$('[data-mz]').forEach(function (b) { b.onclick = function () { SCH.mezzo = b.dataset.mz; SCH.gtab = 'mezzo'; vistaSchede(); }; });
  $$('[data-rf]').forEach(function (b) { b.onclick = function () { SCH.rif = b.dataset.rf; SCH.gtab = 'rif'; vistaSchede(); }; });
}
