/* ============================================================ SCHEDE DEL GIOCATORE: PERSONAGGIO
   Inserito da build.py dentro lo script principale (usa $, $$, esc, S, salva, toast, M, DATI, R). */
var SD = DATI.scheda, CAR = ['FOR', 'PRO', 'SAL', 'PER', 'INT'];
var NOMI_CAR = { FOR: 'Forza', PRO: 'Prontezza', SAL: 'Salute', PER: 'Percezione', INT: 'Intelligenza' };
var SCH = { pg: null, tab: 'pers', tiroCar: null };
if (!S.pg) S.pg = [];

function nuovoPG() {
  var abil = {}; SD.abilita.forEach(function (a) { abil[a] = { g: 0, mod: 0, temp: 0 }; });
  abil.Vigore.g = 2; abil.Riflessi.g = 1; SD.abilita.forEach(function (a) { abil[a].sp = 0; });
  return { id: 'pg-' + uid(), nome: 'Nuovo sopravvissuto', giocatore: '', eta: '', mestiere: '', specialita: '', attitudine: '', debolezza: '', sangue: '',
    livello: 1, pc: 0, car: { FOR: 12, PRO: 12, SAL: 12, PER: 12, INT: 12 }, pf: null, ps: null, successi: 0,
    pred: { Vigore: 2, Riflessi: 1, 'Volontà': 0 }, abil: abil,
    zone: [0, 1, 2, 3, 4, 5, 6].map(function () { return { pr: null, arm: '', ad: 0, res: 0, resMax: 0, prop: '' }; }),
    armi: [], completo: '', accessori: '', contenitori: '', portata: [], zainoTipo: 12, zaino: [],
    elenchi: { Armature: [], Armi: [], Munizioni: [], Viveri: [], Kit: [], Medicinali: [], 'Oggetti vari': [], Materiali: [], Carburante: [] },
    bisogni: { fame: 0, sete: 0, sonno: 0 }, riposo: 'sicuro', morbo: { on: false, ore: 0, zona: '', gestitoMaster: false },
    malattie: [], irr: { contaminato: '', livelli: 0, settimane: 0 }, dipendenze: [], ferite: '', fatica: { liv: 0, sonno: 0 },
    capacita: [], doti: [], animale: { nome: '', specie: '', pf: '', mov: '', strategia: '', attacchi: '', ordini: '', nutrito: false },
    storia: { dove: '', perso: '', cerca: '', aspetto: '' }, note: '' };
}
function pgAttivo() { return S.pg.filter(function (p) { return p.id === SCH.pg; })[0]; }
function getP(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
function setP(o, path, v) { var p = path.split('.'), l = p.pop(); var t = p.reduce(function (a, k) { return a[k]; }, o); t[l] = v; }
function sg(n) { return n > 0 ? '+' + n : String(n); }
function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; }

function vistaSchede() {
  if (SCH.pg && pgAttivo()) return schedaPG();
  SCH.pg = null;
  $('#main').innerHTML = '<div class="intest"><h1>Schede</h1><button class="btn prim" id="nuovo-pg">+ Nuovo personaggio</button><p>I personaggi restano su questo dispositivo. I numeri calcolati si aggiornano da soli.</p></div>' +
    '<div class="stack"><div class="griglia">' + (S.pg.length ? S.pg.map(function (p) {
      var k = M.calcolaPG(p, SD.tabellaPF);
      return '<button class="cliccabile cr-card" data-pg="' + p.id + '"><div class="gr">' + esc((p.mestiere || 'Mestiere da scegliere') + ' · ' + p.livello + '° livello') + '</div><h3>' + esc(p.nome) + '</h3>' +
        '<div class="stat"><span>PF ' + (p.pf == null ? k.pfMax : p.pf) + '/' + k.pfMax + '</span><span>PS ' + (p.ps == null ? k.psMax : p.ps) + '/' + k.psMax + '</span><span>Str ' + k.strategia + '</span>' + (p.morbo.on ? '<span style="color:var(--bad)">Morbo</span>' : '') + '</div></button>';
    }).join('') : '<p class="vuoto">Nessun personaggio. Premi «Nuovo personaggio».</p>') + '</div>' +
    '<div class="griglia">' + [['Mezzo', 'Posti, carico utile, casse da 24 caselle, modifiche.'], ['Rifugio', 'Accessi con RES e Struttura, barricate, Attenzione, scorte.']].map(function (x) {
      return '<div class="pann"><h3 style="font-size:1.2rem">' + x[0] + '</h3><p class="nota">' + x[1] + '</p><span class="chip" style="color:var(--warn)">In arrivo</span></div>';
    }).join('') + '</div>' +
    '<details class="pann"><summary style="cursor:pointer;font-weight:600">Importa un personaggio</summary><div class="stack" style="margin-top:10px"><textarea id="imp-pg" placeholder="Incolla qui il testo copiato con «Esporta»"></textarea><div><button class="btn" id="imp-pg-ok">Importa</button></div></div></details></div>';
  $('#nuovo-pg').onclick = function () { var p = nuovoPG(); S.pg.push(p); salva(); SCH.pg = p.id; SCH.tab = 'pers'; vistaSchede(); };
  $$('[data-pg]').forEach(function (b) { b.onclick = function () { SCH.pg = b.dataset.pg; vistaSchede(); }; });
  $('#imp-pg-ok').onclick = function () {
    try { var p = JSON.parse($('#imp-pg').value); if (!p || !p.car || !p.abil) throw 0; p.id = 'pg-' + uid(); S.pg.push(Object.assign(nuovoPG(), p)); salva(); vistaSchede(); toast('Personaggio importato'); }
    catch (e) { toast('Il testo non è un personaggio di Sopravvissuti'); }
  };
}

var TABS_PG = [['pers', 'Personaggio'], ['abil', 'Abilità'], ['comb', 'Combattimento'], ['equip', 'Equipaggiamento'], ['zaino', 'Zaino'], ['cond', 'Condizione'], ['capa', 'Capacità e Doti'], ['storia', 'Storia']];
function schedaPG() {
  var p = pgAttivo(), k = M.calcolaPG(p, SD.tabellaPF);
  if (p.pf == null) p.pf = k.pfMax; if (p.ps == null) p.ps = k.psMax;
  p.zone.forEach(function (z, i) { if (z.pr == null) z.pr = k.zone[i].pr; });
  $('#main').innerHTML = '<div class="stack"><div class="riga" style="justify-content:space-between"><button class="indietro" id="torna">← Schede</button>' +
    '<div class="riga"><button class="btn picc" id="pg-esporta">Esporta</button><button class="btn picc rischio" id="pg-elimina">Elimina</button></div></div><div id="pg-conf"></div>' +
    '<div class="pg-testa"><div class="pg-id"><div class="gr">' + esc((p.mestiere || 'Mestiere') + ' · ' + (p.attitudine || 'Attitudine') + ' · ' + p.livello + '° livello') + '</div><h1 class="pg-nome">' + esc(p.nome) + '</h1></div>' +
    '<div class="pg-vitali" id="pg-vitali"></div></div>' +
    '<div class="seg pg-tabs" role="tablist">' + TABS_PG.map(function (t) { return '<button type="button" data-tab="' + t[0] + '" aria-pressed="' + (SCH.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div id="pg-corpo" class="stack"></div></div>';
  $('#torna').onclick = function () { SCH.pg = null; vistaSchede(); };
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { SCH.tab = b.dataset.tab; $$('[data-tab]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); corpoPG(); }; });
  $('#pg-esporta').onclick = function () {
    var t = JSON.stringify(p);
    $('#pg-conf').innerHTML = '<div class="pann stack"><textarea id="pg-exp" style="font-family:var(--f-mono);font-size:.75rem">' + esc(t) + '</textarea><div class="nota">Incolla questo testo in «Importa un personaggio» su un altro dispositivo.</div></div>';
    copia(t, $('#pg-exp'));
  };
  $('#pg-elimina').onclick = function () {
    $('#pg-conf').innerHTML = '<div class="avviso riga" style="align-items:center">Eliminare «' + esc(p.nome) + '»? Non si può annullare. <button class="btn picc rischio" id="si">Elimina</button><button class="btn picc" id="no">Annulla</button></div>';
    $('#si').onclick = function () { S.pg = S.pg.filter(function (x) { return x.id !== p.id; }); salva(); SCH.pg = null; vistaSchede(); toast('Personaggio eliminato'); };
    $('#no').onclick = function () { $('#pg-conf').innerHTML = ''; };
  };
  vitali(); corpoPG();
}
// PF e PS sempre in alto, con tocco rapido
function vitali() {
  var p = pgAttivo(), k = M.calcolaPG(p, SD.tabellaPF);
  var cont = function (nome, path, val, max, extra) {
    return '<div class="vit"><small>' + nome + '</small><div class="pf"><button class="tondo" data-v="' + path + ':-1" aria-label="Togli 1 ' + nome + '">−</button><b class="val">' + val + '<span class="nota">/' + max + '</span></b><button class="tondo" data-v="' + path + ':1" aria-label="Aggiungi 1 ' + nome + '">+</button></div>' + (extra || '') + '</div>';
  };
  var zero = p.pf <= 0 ? '<div class="nota ko" style="font-size:.72rem">' + (p.pf <= k.morteA ? 'Morto (-SAL)' : 'A 0 PF: Vigore ogni turno · successi ' + p.successi + '/3') + '</div>' : '';
  $('#pg-vitali').innerHTML = cont('PF', 'pf', p.pf, k.pfMax, zero) + cont('PS', 'ps', p.ps, k.psMax);
  $$('#pg-vitali [data-v]').forEach(function (b) { b.onclick = function () { var x = b.dataset.v.split(':'); p[x[0]] += +x[1]; if (x[0] === 'ps') p.ps = Math.max(0, Math.min(k.psMax, p.ps)); if (x[0] === 'pf') p.pf = Math.min(k.pfMax, p.pf); salva(); vitali(); }; });
}

// ---------- campi generici legati al personaggio
function campo(label, path, opz) {
  opz = opz || {}; var p = pgAttivo(), v = getP(p, path);
  var attr = ' data-k="' + path + '"' + (opz.num ? ' data-num="1"' : '');
  var inp = opz.select ? '<select' + attr + '>' + opz.select.map(function (o) { var val = Array.isArray(o) ? o[0] : o, lab = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(val) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('') + '</select>'
    : opz.area ? '<textarea' + attr + '>' + esc(v) + '</textarea>'
    : '<input type="' + (opz.num ? 'number' : 'text') + '"' + attr + ' value="' + esc(v == null ? '' : v) + '"' + (opz.ph ? ' placeholder="' + esc(opz.ph) + '"' : '') + (opz.min != null ? ' min="' + opz.min + '"' : '') + (opz.max != null ? ' max="' + opz.max + '"' : '') + '>';
  return '<label class="campo"' + (opz.flex ? ' style="flex:' + opz.flex + '"' : '') + '><span>' + label + '</span>' + inp + '</label>';
}
function legaCampi(box, dopo) {
  var p = pgAttivo();
  $$('[data-k]', box).forEach(function (el) {
    var ev = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(ev, function () {
      var v = el.type === 'checkbox' ? el.checked : el.dataset.num ? num(el.value) : el.value;
      setP(p, el.dataset.k, v); salva(); if (dopo) dopo(el);
    });
  });
}
// elenco con righe modificabili: colonne [{k, label, num, w}]
function elenco(path, colonne, opz) {
  opz = opz || {}; var p = pgAttivo(), l = getP(p, path) || [];
  return '<div class="tbl elenco"><table><thead><tr>' + colonne.map(function (c) { return '<th' + (c.w ? ' style="width:' + c.w + '"' : '') + '>' + c.label + '</th>'; }).join('') + '<th style="width:36px"></th></tr></thead><tbody>' +
    l.map(function (r, i) {
      return '<tr>' + colonne.map(function (c) { return '<td><input ' + (c.num ? 'type="number" step="any" data-num="1"' : 'type="text"') + ' data-k="' + path + '.' + i + '.' + c.k + '" value="' + esc(r[c.k] == null ? '' : r[c.k]) + '" aria-label="' + c.label + '"></td>'; }).join('') +
        '<td><button class="tondo" data-via="' + path + ':' + i + '" aria-label="Togli riga">×</button></td></tr>';
    }).join('') + (l.length ? '' : '<tr><td colspan="' + (colonne.length + 1) + '" class="vuoto">Vuoto</td></tr>') + '</tbody></table></div>' +
    '<div class="riga" style="gap:6px"><button class="btn picc" data-agg="' + path + '">+ Riga</button>' + (opz.catalogo ? '<button class="btn picc" data-cat="' + path + '" data-tipi="' + esc(opz.catalogo) + '">+ Dall\'equipaggiamento</button>' : '') + '</div>';
}
function legaElenchi(box, ridisegna) {
  var p = pgAttivo();
  $$('[data-agg]', box).forEach(function (b) { b.onclick = function () { getP(p, b.dataset.agg).push({}); salva(); ridisegna(); }; });
  $$('[data-via]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.via.split(':'); getP(p, x[0]).splice(+x[1], 1); salva(); ridisegna(); }; });
  $$('[data-cat]', box).forEach(function (b) { b.onclick = function () { sceltaCatalogo(b.dataset.tipi, function (it) { getP(p, b.dataset.cat).push(rigaDaCatalogo(it, b.dataset.cat)); salva(); ridisegna(); }); }; });
}
function rigaDaCatalogo(it, path) {
  var c = it.campi, peso = num(c.Peso);
  if (path === 'zaino') { var t = c.Taglia || 'M'; return { ogg: it.nome, taglia: t, caselle: M.CASELLE_TAGLIA[t] || 1, qta: 1, peso: peso, note: '' }; }
  if (path === 'portata') return { cont: '', ogg: it.nome, peso: peso };
  return { nome: it.nome, qta: 1, peso: peso, note: c.Note || c.Effetto || c['Usi principali'] || '' };
}
// scelta dal catalogo dell'equipaggiamento (cap. 7), con ricerca
function sceltaCatalogo(tipi, fatto) {
  var t = tipi && tipi !== 'tutti' ? tipi.split(',') : null, lista = SD.catalogo.filter(function (x) { return !t || t.indexOf(x.tipo) >= 0; });
  dialogo('<div class="stack"><h2>Equipaggiamento</h2><input type="search" id="cat-q" placeholder="Cerca per nome o sezione"><div id="cat-l" class="lista" style="max-height:55vh;overflow:auto"></div><div><button class="btn" id="cat-no">Chiudi</button></div></div>', function () {
    var disegna = function () {
      var q = M.normalizza($('#cat-q').value.trim());
      var l = lista.filter(function (x) { return !q || M.normalizza(x.nome + ' ' + x.sezione).indexOf(q) >= 0; }).slice(0, 80);
      $('#cat-l').innerHTML = l.map(function (x) { var i = lista.indexOf(x), c = x.campi; return '<button class="cliccabile" data-i="' + i + '" style="padding:8px 10px"><b>' + esc(x.nome) + '</b> <span class="nota">' + esc(x.sezione) + ' · ' + esc(c.Peso) + ' kg' + (c.Taglia ? ' · ' + c.Taglia : '') + (c.Danni ? ' · ' + c.Danni : '') + (c.AD ? ' · AD ' + c.AD + ' RES ' + c.RES : '') + '</span></button>'; }).join('') || '<p class="vuoto">Niente.</p>';
      $$('#cat-l [data-i]').forEach(function (b) { b.onclick = function () { chiudi(); fatto(lista[+b.dataset.i]); }; });
    };
    $('#cat-q').oninput = disegna; $('#cat-no').onclick = chiudi; disegna(); $('#cat-q').focus();
  });
}

function corpoPG() {
  var box = $('#pg-corpo'), f = { pers: tabPers, abil: tabAbil, comb: tabComb, equip: tabEquip, zaino: tabZaino, cond: tabCond, capa: tabCapa, storia: tabStoria }[SCH.tab];
  f(box);
}
function aggiornaTutto() { var y = window.scrollY; schedaPG(); window.scrollTo(0, y); }

// ---------- Personaggio: intestazione, caratteristiche, attributi
function tabPers(box) {
  var p = pgAttivo(), k = M.calcolaPG(p, SD.tabellaPF), mest = SD.mestieri.filter(function (m) { return m.nome === p.mestiere; })[0], att = SD.attitudini.filter(function (m) { return m.nome === p.attitudine; })[0];
  var liv = SD.livelli[p.livello + 1] || SD.livelli[String(p.livello + 1)];
  box.innerHTML = '<div class="pann stack"><div class="riga">' + campo('Nome', 'nome', { flex: '2 1 200px' }) + campo('Giocatore', 'giocatore', { flex: '1 1 140px' }) + campo('Età', 'eta', { flex: '0 1 80px' }) + '</div>' +
    '<div class="riga">' + campo('Mestiere', 'mestiere', { select: [['', '—']].concat(SD.mestieri.map(function (m) { return m.nome; })).concat([['personalizzato', 'Personalizzato']]), flex: '1 1 200px' }) +
    campo('Attitudine', 'attitudine', { select: [['', '—']].concat(SD.attitudini.map(function (m) { return m.nome; })), flex: '1 1 200px' }) + '</div>' +
    (mest ? '<div class="nota">Abilità del Mestiere (2 su 3): <b>' + esc(mest.abilita) + '</b></div>' : '') + (att ? '<div class="nota">Abilità dell\'Attitudine (2 su 4): <b>' + esc(att.abilita) + '</b></div>' : '') +
    campo('Specialità del Mestiere', 'specialita', { area: true }) +
    '<div class="riga">' + campo('Debolezza', 'debolezza', { flex: '2 1 200px' }) + campo('Gruppo sanguigno', 'sangue', { flex: '1 1 100px' }) + campo('Livello', 'livello', { num: true, min: 1, max: 21, flex: '0 1 90px' }) + campo('Punti Crescita', 'pc', { num: true, flex: '0 1 110px' }) + '</div>' +
    (liv ? '<div class="nota">Prossimo livello (' + (p.livello + 1) + '°): ' + (liv.pc ? liv.pc + ' PC · ' : '') + esc(liv.ottieni) + '</div>' : '') + '</div>' +
    '<div class="pann stack"><h3 class="sez">Caratteristiche</h3><div class="tbl"><table><thead><tr><th></th><th>Valore</th><th>Param.</th><th>×5</th><th>×2</th></tr></thead><tbody>' +
    CAR.map(function (c) { return '<tr><td><b>' + NOMI_CAR[c] + '</b></td><td style="width:90px"><input type="number" min="1" max="20" data-k="car.' + c + '" data-num="1" value="' + p.car[c] + '" aria-label="' + NOMI_CAR[c] + '"></td><td class="mono">' + sg(k.parametri[c]) + '</td><td class="mono">' + (p.car[c] * 5 + k.livello) + '%</td><td class="mono">' + p.car[c] * 2 + '</td></tr>'; }).join('') +
    '</tbody></table></div><div class="nota">Test di caratteristica = CAR ×5 + livello (già sommato) · test di abilità = CAR ×2 + abilità + livello.</div></div>' +
    '<div class="pann"><h3 class="sez">Attributi</h3><div class="striscia">' + [['PF max', k.pfMax], ['PS max', k.psMax], ['Strategia', k.strategia], ['Movimento', k.movimento + ' es.'], ['Danni CaC', sg(k.bonusCac) + ' / ' + sg(k.bonusCacMeta)], ['Colpi Mirati', sg(k.colpiMirati) + '%'], ['Peso Trasp.', k.pesoMax + ' kg'], ['Addestramento', k.addestramento]].map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div>' +
    '<div class="nota">Danni CaC: pieno con armi grandi, metà con medie e piccole. Iniziativa: Strategia + 1d10.</div></div>';
  legaCampi(box, function (el) { if (/^car\.|^livello$|^mestiere$|^attitudine$/.test(el.dataset.k)) { if (el.dataset.k === 'mestiere') { var m = SD.mestieri.filter(function (x) { return x.nome === p.mestiere; })[0]; if (m && !p.specialita) p.specialita = m.specialita; p.sceltaM = []; M.ricalcolaGradi(p); salva(); } if (el.dataset.k === 'attitudine') { p.sceltaA = {}; M.ricalcolaGradi(p); salva(); } if (/^car\.INT|^livello$/.test(el.dataset.k)) { M.ricalcolaGradi(p); salva(); } aggiornaTutto(); } else if (el.dataset.k === 'nome') $('.pg-nome').textContent = p.nome; });
}

// ---------- Abilità
function vociMestiere(p) {
  if (p.mestiere === 'personalizzato') return SD.abilita.filter(function (a) { return M.TS.indexOf(a) < 0 && a !== 'Conoscenza Infetti'; }).map(function (a) { return [a]; });
  var m = SD.mestieri.filter(function (x) { return x.nome === p.mestiere; })[0];
  return m ? M.vociAbilita(m.abilita) : [];
}
function vociAttitudine(p) { var a = SD.attitudini.filter(function (x) { return x.nome === p.attitudine; })[0]; return a ? M.vociAbilita(a.abilita) : []; }
function contatore(etich, n, tot, nota) {
  var cl = n > tot ? 'ko' : n === tot ? 'ok' : '';
  return '<div class="conta ' + cl + '"><small>' + etich + '</small><b class="mono">' + n + '/' + tot + '</b>' + (nota ? '<span>' + nota + '</span>' : '') + '</div>';
}
function tabAbil(box) {
  var p = M.ricalcolaGradi(pgAttivo()), k = M.calcolaPG(p, SD.tabellaPF), ps = M.passiAbilita(p), lv1 = p.livello <= 1;
  p.sceltaM = p.sceltaM || []; p.sceltaA = p.sceltaA || {};
  var vm = vociMestiere(p), va = vociAttitudine(p);
  var chipM = vm.length ? vm.map(function (v) { var voceUsata = v.some(function (a) { return p.sceltaM.indexOf(a) >= 0; }); return v.map(function (a) { var on = p.sceltaM.indexOf(a) >= 0; return '<button type="button" class="chip-sc' + (on ? ' on' : '') + '" data-sm="' + esc(a) + '"' + (!on && !voceUsata && p.sceltaM.length >= 2 ? ' disabled' : '') + ' aria-pressed="' + on + '">' + esc(a) + '</button>'; }).join(v.length > 1 ? '<span class="nota">o</span>' : ''); }).join(p.mestiere === 'personalizzato' ? '' : '<span class="sep-sc"></span>') : '<span class="nota">Scegli il Mestiere nella scheda Personaggio.</span>';
  var chipA = va.length ? va.map(function (v, i) { return v.map(function (a) { var on = p.sceltaA[i] === a, piena = Object.keys(p.sceltaA).length >= 2 && p.sceltaA[i] == null; return '<button type="button" class="chip-sc att' + (on ? ' on' : '') + '" data-sa="' + i + '|' + esc(a) + '"' + (piena ? ' disabled' : '') + ' aria-pressed="' + on + '">' + esc(a) + '</button>'; }).join(v.length > 1 ? '<span class="nota">o</span>' : ''); }).join('<span class="sep-sc"></span>') : '<span class="nota">Scegli l\'Attitudine nella scheda Personaggio.</span>';
  box.innerHTML = '<div class="pann stack"><div class="conte">' +
      contatore('Mestiere', ps.mestiere, 2) + contatore('Attitudine', ps.attitudine, 2) +
      contatore('Passi liberi', ps.usati, ps.liberi, (8 + k.parametri.INT) + ' alla creazione (8 ' + (k.parametri.INT < 0 ? '−' : '+') + ' ' + Math.abs(k.parametri.INT) + ' INT)' + (p.livello > 1 ? ' + ' + (p.livello - 1) + ' dai livelli' : '')) + '</div>' +
      (ps.restano < 0 ? '<div class="avviso">Hai assegnato ' + (-ps.restano) + ' passi in più di quelli disponibili: togline qualcuno.</div>' : '') +
      '<div class="stack" style="gap:6px"><span class="campo"><span>Passi del Mestiere' + (p.mestiere && p.mestiere !== 'personalizzato' ? ' · ' + esc(p.mestiere) : '') + ' (2 su ' + (p.mestiere === 'personalizzato' ? '3 concordate' : '3') + ')</span></span><div class="riga" style="gap:6px;align-items:center">' + chipM + '</div></div>' +
      '<div class="stack" style="gap:6px"><span class="campo"><span>Passi dell\'Attitudine' + (p.attitudine ? ' · ' + esc(p.attitudine) : '') + ' (2 su 4, uno per voce)</span></span><div class="riga" style="gap:6px;align-items:center">' + chipA + '</div></div>' +
      '<div class="nota">Mestiere e Attitudine sulla stessa abilità: due gradi, fino a Esperto. Passi liberi mai su Vigore, Riflessi e Volontà al 1° livello. Massimo Esperto; Specialista dal 6°, Leggendario dal 12°. Tocca il nome per tirare.</div></div>' +
    '<div class="pann stack"><div class="riga" style="align-items:end">' + M.TS.map(function (t) { return campo('Pred. ' + t, 'pred.' + t, { select: [['2', '2 (tetto Leggendario)'], ['1', '1 (tetto Specialista)'], ['0', '0 (tetto Addestrato)']], flex: '1 1 150px' }); }).join('') + '</div>' +
    '<div class="legenda nota"><span class="pallino fisso pieno"></span> Mestiere, Attitudine, predisposizione <span class="pallino pieno"></span> passo libero o di livello</div>' +
    '<div class="tbl"><table class="abil"><thead><tr><th>Abilità</th><th>Grado</th><th>Mod</th><th>Temp</th><th>Tot</th></tr></thead><tbody>' +
    SD.abilita.map(function (a) {
      var x = p.abil[a] || (p.abil[a] = { g: 0, sp: 0, mod: 0, temp: 0 }), c = k.abil[a] || { max: 2, tot: -10 }, f = M.gradoFisso(p, a), ts = M.TS.indexOf(a) >= 0;
      var daM = p.sceltaM.indexOf(a) >= 0, daA = Object.keys(p.sceltaA).some(function (i) { return p.sceltaA[i] === a; });
      var tetto = ts && lv1 ? f : Math.min(c.max, x.g + Math.max(0, ps.restano));
      return '<tr' + (ts ? ' class="ts"' : '') + '><td><button class="link-abil" data-tira="' + esc(a) + '">' + esc(a) + '</button>' +
        (daM ? ' <span class="tag-sc" title="Passo del Mestiere">M</span>' : '') + (daA ? ' <span class="tag-sc att" title="Passo dell\'Attitudine">A</span>' : '') + '</td><td><span class="gradi">' + [1, 2, 3, 4].map(function (g) {
        var fisso = g <= f, blocca = !fisso && g > x.g && g > tetto;
        var tit = fisso ? (ts && g <= ((p.pred || {})[a] || 0) ? 'Predisposizione' : 'Mestiere o Attitudine') : blocca ? (g > c.max ? 'Oltre il limite per livello o predisposizione' : ts && lv1 ? 'Al 1° livello i tiri salvezza hanno solo la predisposizione' : 'Passi finiti') : M.NOMI_GRADI[g];
        return '<button type="button" class="pallino' + (x.g >= g ? ' pieno' : '') + (fisso ? ' fisso' : '') + (blocca ? ' oltre' : '') + '" data-g="' + esc(a) + ':' + g + '"' + (blocca || fisso ? ' disabled' : '') + ' title="' + tit + '" aria-label="' + esc(a) + ' ' + M.NOMI_GRADI[g] + '"></button>';
      }).join('') + '<span class="nota" style="margin-left:4px">' + M.NOMI_GRADI[x.g] + '</span></span></td>' +
        '<td style="width:64px"><input type="number" data-k="abil.' + esc(a) + '.mod" data-num="1" value="' + (x.mod || 0) + '" aria-label="Modificatore ' + esc(a) + '"></td><td style="width:64px"><input type="number" data-k="abil.' + esc(a) + '.temp" data-num="1" value="' + (x.temp || 0) + '" aria-label="Temporaneo ' + esc(a) + '"></td><td class="mono"><b>' + sg(c.tot) + '%</b></td></tr>';
    }).join('') + '</tbody></table></div><div id="tiro-abil"></div></div>';
  var rifai = function () { M.ricalcolaGradi(p); salva(); tabAbil(box); };
  legaCampi(box, function (el) { if (/^pred\./.test(el.dataset.k)) { var t = el.dataset.k.slice(5); p.pred[t] = +el.value; rifai(); } else tabAbil(box); });
  $$('[data-sm]', box).forEach(function (b) { b.onclick = function () { var a = b.dataset.sm, i = p.sceltaM.indexOf(a), voce = vm.filter(function (v) { return v.indexOf(a) >= 0; })[0] || [a];
      if (i >= 0) p.sceltaM.splice(i, 1); else { p.sceltaM = p.sceltaM.filter(function (x) { return voce.indexOf(x) < 0; }); if (p.sceltaM.length < 2) p.sceltaM.push(a); } rifai(); }; });
  $$('[data-sa]', box).forEach(function (b) { b.onclick = function () { var v = b.dataset.sa.split('|'), i = v[0]; if (p.sceltaA[i] === v[1]) delete p.sceltaA[i]; else p.sceltaA[i] = v[1]; rifai(); }; });
  $$('[data-g]', box).forEach(function (b) { b.onclick = function () {
    var v = b.dataset.g.split(':'), x = p.abil[v[0]], g = +v[1], f = M.gradoFisso(p, v[0]);
    var nuovo = x.g === g ? g - 1 : g, sp = Math.max(0, nuovo - f);
    if (sp - (x.sp || 0) > M.passiAbilita(p).restano) { toast('Passi di abilità finiti'); return; }
    x.sp = sp; rifai();
  }; });
  $$('[data-tira]', box).forEach(function (b) { b.onclick = function () { tiroAbilita(b.dataset.tira); }; });
}
function tiroAbilita(a) {
  var p = pgAttivo(), k = M.calcolaPG(p, SD.tabellaPF);
  dialogo('<div class="stack"><h2>' + esc(a) + '</h2><div class="nota">Con quale caratteristica? Dipende da cosa fai.</div><div class="seg" id="t-car">' + CAR.map(function (c) { return '<button type="button" data-c="' + c + '">' + c + ' ' + M.testAbilita(p, k, a, c) + '%</button>'; }).join('') + '</div>' +
    '<label class="campo"><span>Modificatore del master</span><input type="number" id="t-mod" value="0"></label><div id="t-es"></div><div><button class="btn" id="t-chiudi">Chiudi</button></div></div>', function () {
    $('#t-chiudi').onclick = chiudi;
    $$('#t-car button').forEach(function (b) { b.onclick = function () {
      var v = M.testAbilita(p, k, a, b.dataset.c) + num($('#t-mod').value), t = M.d(100, R), es = M.esitoTest(v, t);
      var nome = es.critico ? 'Successo critico' : es.fallCritico ? 'Fallimento critico' : es.riuscito ? 'Riuscito' : 'Fallito';
      $('#t-es').innerHTML = '<div class="esito"><div class="grande">' + pad(t) + '</div><div><b class="' + (es.riuscito ? 'ok' : 'ko') + '">' + nome + '</b><div class="nota">' + esc(a) + ' [' + b.dataset.c + '] su ' + v + '% · margine ' + es.margine + ' · ' + es.gradi + ' gradi</div></div></div>';
      S.dadi.unshift(p.nome + ': ' + a + ' [' + b.dataset.c + '] ' + v + '% → ' + pad(t) + ' ' + nome.toLowerCase()); S.dadi = S.dadi.slice(0, 25); salva();
    }; });
  });
}

// ---------- Combattimento: SA/SR, zone e armature, armi pronte
var ZONE_PG = ['Braccio sx', 'Braccio dx', 'Gamba sx', 'Gamba dx', 'Torso', 'Ventre', 'Testa'], CIFRE_PG = ['1', '2', '3', '4', '5-7', '8-9', '0'];
var MALUS_ZONA = ['braccio inutilizzabile', 'braccio inutilizzabile', 'gamba inutilizzabile, niente corsa, Peso e Movimento dimezzati', 'gamba inutilizzabile, niente corsa, Peso e Movimento dimezzati', 'PF max dimezzati', '3 danni diretti ogni ora', '-30% a tutto'];
function tabComb(box) {
  var p = pgAttivo(), k = M.calcolaPG(p, SD.tabellaPF);
  var arm = SD.armature.map(function (a) { return a.nome; });
  box.innerHTML = '<div class="pann"><div class="striscia">' + [['SA', 3], ['SR', 3], ['Movimento', k.movimento], ['AdO', '1/round'], ['Iniziativa', k.strategia + '+d10']].map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div>' +
    '<div class="tbl"><table><thead><tr><th>Tiro per colpire</th><th>%</th></tr></thead><tbody>' + ['Armi da Fuoco', 'Armi a Distanza', 'Armi da Mischia', 'Armi da Lotta'].map(function (a) { return '<tr><td>' + a + '</td><td class="mono"><b>' + M.testAbilita(p, k, a, 'PRO') + '%</b></td></tr>'; }).join('') + '</tbody></table></div>' +
    '<details style="margin-top:8px"><summary class="nota" style="cursor:pointer">Promemoria azioni</summary><ul class="nota" style="margin:6px 0;padding-left:18px"><li>Ritirata: 2 SA + 2 PS, nessun attacco di opportunità.</li><li>Disimpegno: Atletica [PRO], il margine diventa il malus all\'attacco di opportunità.</li><li>Azione preparata: 1 SA + 2 SR, oppure 1 SA + 2 PS.</li><li>Sulla difensiva: +10% a schivare e parare, -20% agli attacchi.</li><li>Difesa totale: 2 SA, poi -20/-15/-10% agli attacchi per ogni SR.</li><li>Ritirare un test: 1 PS (successo), 3 PS (fallimento), 5 PS (fallimento critico).</li><li>Il secondo attacco di opportunità nel round costa 2 PS in più.</li></ul></details></div>' +
    '<div class="pann stack"><h3 class="sez">Zone e armature</h3><div class="tbl"><table><thead><tr><th>d10</th><th>Zona</th><th>PR</th><th>Armatura</th><th>AD</th><th>RES</th></tr></thead><tbody>' +
    p.zone.map(function (z, i) {
      var max = k.zone[i].pr;
      return '<tr' + (z.pr <= 0 ? ' class="ko"' : '') + '><td class="mono">' + CIFRE_PG[i] + '</td><td>' + ZONE_PG[i] + (z.pr <= 0 ? '<div class="nota ko" style="font-size:.72rem">' + MALUS_ZONA[i] + '</div>' : '') + '</td>' +
        '<td><span class="pf"><button class="tondo" data-pr="' + i + ':-1" aria-label="Togli 1 PR">−</button><b class="val">' + z.pr + '/' + max + '</b><button class="tondo" data-pr="' + i + ':1" aria-label="Aggiungi 1 PR">+</button></span></td>' +
        '<td style="min-width:150px"><select data-arm="' + i + '" aria-label="Armatura ' + ZONE_PG[i] + '"><option value="">nessuna</option>' + arm.map(function (n) { return '<option' + (n === z.arm ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>' + (z.prop ? '<div class="nota" style="font-size:.72rem">' + esc(z.prop) + '</div>' : '') + '</td>' +
        '<td class="mono">' + (z.ad || '—') + '</td><td>' + (z.resMax ? '<span class="pf"><button class="tondo" data-res="' + i + ':-1" aria-label="Togli 1 RES">−</button><b class="val">' + z.res + '/' + z.resMax + '</b><button class="tondo" data-res="' + i + ':1" aria-label="Aggiungi 1 RES">+</button></span>' : '—') + '</td></tr>';
    }).join('') + '</tbody></table></div><div class="nota">Bonus ai danni per zona: arti +1, torso +2, ventre +3, testa +4.</div></div>' +
    '<div class="pann stack"><div class="riga" style="justify-content:space-between"><h3 class="sez">Armi pronte</h3><div class="riga" style="gap:6px"><button class="btn picc" id="arma-cat">+ Dall\'equipaggiamento</button><button class="btn picc" id="arma-nuova">+ Arma</button></div></div><div id="armi" class="stack" style="gap:10px"></div>' +
    '<div class="nota">Rottura: quando la RES del bersaglio supera le lesioni dell\'arma, 1d10 ≤ differenza → -1 RES. Ogni RES persa dà -10% a colpire.</div></div>';
  $$('[data-pr]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.pr.split(':'); p.zone[+x[0]].pr += +x[1]; salva(); tabComb(box); }; });
  $$('[data-res]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.res.split(':'), z = p.zone[+x[0]]; z.res = Math.max(0, Math.min(z.resMax, z.res + +x[1])); salva(); tabComb(box); }; });
  $$('[data-arm]', box).forEach(function (s) { s.onchange = function () {
    var z = p.zone[+s.dataset.arm], a = SD.armature.filter(function (x) { return x.nome === s.value; })[0];
    z.arm = s.value; z.ad = a ? +a.campi.AD : 0; z.resMax = a ? +a.campi.RES : 0; z.res = z.resMax;
    z.prop = a ? ['Morbida', 'Rigida', 'Rumorosa', 'Calda', 'Fragile'].filter(function (q) { return (a.campi.Note || '').indexOf(q) >= 0; }).join(', ') : '';
    salva(); tabComb(box);
  }; });
  $('#arma-nuova').onclick = function () { p.armi.push({ nome: '', abilita: 'Armi da Mischia', mod: 0, danni: '1d6', bonus: 'meta', lesioni: 1, tipo: '', gittata: '', caricatore: '', colpi: 0, res: 2, resMax: 2, utilizzo: 'Semplice', qualita: '', modifiche: '' }); salva(); disegnaArmi(); };
  $('#arma-cat').onclick = function () { sceltaCatalogo('Arma', function (it) { p.armi.push(armaDaCatalogo(it)); salva(); disegnaArmi(); }); };
  disegnaArmi();
}
function armaDaCatalogo(it) {
  var c = it.campi, sez = it.sezione.toLowerCase();
  var abil = c['Abilità'] ? (/lotta/i.test(c['Abilità']) ? 'Armi da Lotta' : 'Armi da Mischia') : /fuoco/.test(sez) ? 'Armi da Fuoco' : 'Armi a Distanza';
  var grande = c.Taglia === 'G' || c.Taglia === 'MG';
  return { nome: it.nome, abilita: abil, mod: 0, danni: c.Danni || '', bonus: abil === 'Armi da Mischia' || abil === 'Armi da Lotta' ? (grande ? 'pieno' : 'meta') : 'no', lesioni: num(c.Les), tipo: c.Tipo || '',
    gittata: c['Gittata (m)'] || '', caricatore: c.Caricatore || '', colpi: 0, res: num(c.Res), resMax: num(c.Res), utilizzo: c.Utilizzo || '', qualita: c.Speciale || '', modifiche: '' };
}
function disegnaArmi() {
  var p = pgAttivo(), k = M.calcolaPG(p, SD.tabellaPF), box = $('#armi');
  box.innerHTML = p.armi.length ? p.armi.map(function (a, i) {
    var b = a.bonus === 'pieno' ? k.bonusCac : a.bonus === 'meta' ? k.bonusCacMeta : 0, danni = a.danni + (b ? (b > 0 ? '+' : '') + b : '');
    var base = 'armi.' + i + '.';
    return '<div class="arma"><div class="riga" style="align-items:center;justify-content:space-between"><b style="font-size:1.05rem">' + esc(a.nome || 'Arma') + '</b><span class="mono" style="font-size:1.2rem"><b>' + M.percArma(p, k, a) + '%</b> · ' + esc(danni) + ' · ' + a.lesioni + ' les.</span></div>' +
      '<div class="riga">' + campo('Nome', base + 'nome', { flex: '2 1 160px' }) + campo('Abilità', base + 'abilita', { select: ['Armi da Fuoco', 'Armi a Distanza', 'Armi da Mischia', 'Armi da Lotta'], flex: '1 1 140px' }) + campo('Mod %', base + 'mod', { num: true, flex: '0 1 70px' }) + '</div>' +
      '<div class="riga">' + campo('Danni', base + 'danni', { flex: '1 1 80px' }) + campo('Bonus FOR', base + 'bonus', { select: [['no', 'nessuno'], ['meta', 'metà'], ['pieno', 'pieno']], flex: '1 1 90px' }) + campo('Lesioni', base + 'lesioni', { num: true, flex: '0 1 70px' }) + campo('Tipo', base + 'tipo', { flex: '1 1 90px' }) + campo('Gittata/Portata', base + 'gittata', { flex: '1 1 90px' }) + '</div>' +
      '<div class="riga" style="align-items:end">' + campo('Caricatore', base + 'caricatore', { flex: '1 1 120px' }) +
      '<div class="campo"><span>Colpi</span><span class="pf"><button class="tondo" data-colpi="' + i + ':-1" aria-label="Spara un colpo">−</button><b class="val">' + (a.colpi || 0) + '</b><button class="tondo" data-colpi="' + i + ':1" aria-label="Aggiungi un colpo">+</button></span></div>' +
      '<div class="campo"><span>RES</span><span class="pf"><button class="tondo" data-ares="' + i + ':-1" aria-label="Togli 1 RES">−</button><b class="val">' + a.res + '/' + a.resMax + '</b><button class="tondo" data-ares="' + i + ':1" aria-label="Aggiungi 1 RES">+</button></span></div>' +
      campo('RES max', base + 'resMax', { num: true, flex: '0 1 70px' }) + campo('Utilizzo', base + 'utilizzo', { select: ['Semplice', 'Complesso', 'Ostico', ''], flex: '0 1 110px' }) + '</div>' +
      '<div class="riga">' + campo('Qualità e proprietà', base + 'qualita', { flex: '2 1 200px' }) + campo('Modifiche (max 2)', base + 'modifiche', { flex: '1 1 160px' }) + '<div class="campo" style="justify-content:end"><button class="btn picc rischio" data-togli-arma="' + i + '">Togli</button></div></div></div>';
  }).join('') : '<p class="vuoto">Nessuna arma pronta.</p>';
  legaCampi(box, function (el) { if (!/nome$|qualita$|modifiche$|tipo$|gittata$|caricatore$/.test(el.dataset.k)) disegnaArmi(); });
  $$('[data-colpi]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.colpi.split(':'), a = p.armi[+x[0]]; a.colpi = Math.max(0, (a.colpi || 0) + +x[1]); salva(); disegnaArmi(); }; });
  $$('[data-ares]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.ares.split(':'), a = p.armi[+x[0]]; a.res = Math.max(0, Math.min(a.resMax, a.res + +x[1])); salva(); disegnaArmi(); }; });
  $$('[data-togli-arma]', box).forEach(function (b) { b.onclick = function () { p.armi.splice(+b.dataset.togliArma, 1); salva(); disegnaArmi(); }; });
}

// ---------- Equipaggiamento e ingombro
function pesoTotale(p) {
  var t = 0, arm = 0;
  Object.keys(p.elenchi).forEach(function (e) { p.elenchi[e].forEach(function (r) { var w = num(r.peso) * (r.qta == null || r.qta === '' ? 1 : num(r.qta)); t += w; if (e === 'Armature') arm += w; }); });
  p.portata.forEach(function (r) { t += num(r.peso); });
  p.zaino.forEach(function (r) { t += num(r.peso) * (r.qta == null || r.qta === '' ? 1 : num(r.qta)); });
  return { tot: Math.round(t * 10) / 10, armature: arm };
}
function tabEquip(box) {
  var p = pgAttivo(), k = M.calcolaPG(p, SD.tabellaPF), w = pesoTotale(p), ing = M.ingombro(w.tot, k.pesoMax, w.armature);
  var col = [{ k: 'nome', label: 'Nome' }, { k: 'qta', label: 'Q.tà', num: true, w: '70px' }, { k: 'peso', label: 'Peso', num: true, w: '80px' }, { k: 'note', label: 'Note' }];
  var cat = { Armature: 'Armatura', Armi: 'Arma', Viveri: 'Viveri', Kit: 'Kit', 'Oggetti vari': 'Oggetto,Apparecchio,Accessorio', Materiali: 'Materiale (frammento grande),Oggetto' };
  box.innerHTML = '<div class="pann"><div class="striscia"><div><small>Peso trasportato</small><b>' + w.tot + ' kg</b></div><div><small>Peso Trasportabile</small><b>' + k.pesoMax + ' kg</b></div><div><small>Ingombro armature</small><b>' + (ing.armatura ? '-' + ing.armatura + ' es., -' + ing.armatura * 10 + '%' : '—') + '</b></div></div>' +
    (ing.livello ? '<div class="avviso">Troppo peso: ' + ing.testo + '.</div>' : '<div class="nota">Il peso comprende elenchi, oggetti a portata di mano e zaino.</div>') + '</div>' +
    '<div class="pann stack"><h3 class="sez">Vestiario e portata di mano [P]</h3><div class="riga">' + campo('Completo', 'completo', { flex: '1 1 200px' }) + campo('Contenitori', 'contenitori', { flex: '1 1 200px', ph: 'fondina, marsupio, gilet...' }) + '</div>' + campo('Accessori (fino a 6)', 'accessori') +
    '<div class="nota">Oggetti a portata di mano: 1 SA per prenderli.</div>' + elenco('portata', [{ k: 'cont', label: 'Contenitore', w: '130px' }, { k: 'ogg', label: 'Oggetto' }, { k: 'peso', label: 'Peso', num: true, w: '80px' }], { catalogo: 'tutti' }) + '</div>' +
    Object.keys(p.elenchi).map(function (e) { return '<details class="pann"' + (p.elenchi[e].length ? ' open' : '') + '><summary style="cursor:pointer;font-weight:600">' + e + ' (' + p.elenchi[e].length + ')</summary><div class="stack" style="margin-top:8px;gap:6px">' + elenco('elenchi.' + e, col, { catalogo: cat[e] || 'tutti' }) + '</div></details>'; }).join('');
  legaCampi(box, function (el) { if (/peso$|qta$/.test(el.dataset.k)) { var w2 = pesoTotale(p); $('.striscia b', box).textContent = w2.tot + ' kg'; } });
  legaElenchi(box, function () { tabEquip(box); });
}
// ---------- Zaino (pagina 4)
function tabZaino(box) {
  var p = pgAttivo(), usate = p.zaino.reduce(function (s, r) { return s + num(r.caselle) * (r.qta == null || r.qta === '' ? 1 : num(r.qta)); }, 0);
  var peso = p.zaino.reduce(function (s, r) { return s + num(r.peso) * (r.qta == null || r.qta === '' ? 1 : num(r.qta)); }, 0);
  box.innerHTML = '<div class="pann stack"><div class="riga" style="align-items:end">' + campo('Zaino', 'zainoTipo', { select: [[6, 'Piccolo (6)'], [12, 'Medio (12)'], [18, 'Grande (18)'], [24, 'Da spedizione (24)']], flex: '1 1 160px' }) +
    '<div class="striscia" style="flex:2 1 240px;margin:0"><div><small>Caselle</small><b class="' + (usate > p.zainoTipo ? 'ko' : '') + '">' + usate + '/' + p.zainoTipo + '</b></div><div><small>Peso zaino</small><b>' + Math.round(peso * 10) / 10 + ' kg</b></div></div></div>' +
    '<div class="nota">Caselle per oggetto: molto piccolo ¼ · piccolo ½ · medio 1 · grande 2 · molto grande 4. Prendere dallo zaino: 2 SA.</div>' +
    elenco('zaino', [{ k: 'ogg', label: 'Oggetto' }, { k: 'taglia', label: 'Taglia', w: '64px' }, { k: 'caselle', label: 'Cas.', num: true, w: '64px' }, { k: 'qta', label: 'Q.tà', num: true, w: '64px' }, { k: 'peso', label: 'Peso', num: true, w: '72px' }, { k: 'note', label: 'Note' }], { catalogo: 'tutti' }) + '</div>';
  legaCampi(box, function (el) { if (/caselle$|qta$|peso$|zainoTipo/.test(el.dataset.k)) { if (el.dataset.k === 'zainoTipo') p.zainoTipo = +el.value; var y = window.scrollY; tabZaino(box); window.scrollTo(0, y); } });
  legaElenchi(box, function () { tabZaino(box); });
}

// ---------- Condizione: bisogni, fine giornata, Morbo, malattie, irradiazione, dipendenze, ferite, fatica
var FATICA = [['Riposato', '—'], ['Stanco', '-10% test fisici'], ['Affaticato', '-20%, -1 SR'], ['Esausto', '-30% (-10% altri), -1 SA, -1 SR, niente corsa'], ['Sfinito', '-50% (-20% altri), -2 SA, -1 SR, solo camminare'], ['Collasso', 'svieni 1d4 ore']];
var STADI = ['', 'Incubazione: nessun malus', 'Febbre: -10%, -1 SR, Sete doppia, niente recupero', 'Agonia: -30%, -1 SA, Volontà ogni ora'];
function tabCond(box) {
  var p = pgAttivo(), k = M.calcolaPG(p, SD.tabellaPF), mb = M.morbo(p.car.SAL, p.morbo.ore || 0);
  var caselle = function (path, n, lim) { var v = getP(p, path) || 0, h = ''; for (var i = 1; i <= Math.max(n, v); i++) h += '<button type="button" class="pallino' + (i <= v ? ' pieno' : '') + (lim && i >= lim ? ' oltre-lim' : '') + '" data-cas="' + path + ':' + i + '" aria-label="' + i + '"></button>'; return '<span class="gradi">' + h + '</span>'; };
  box.innerHTML = '<div class="pann stack"><h3 class="sez">Bisogni</h3><div class="tbl"><table><thead><tr><th>Bisogno</th><th>Giorni</th><th>Limite</th><th>Ogni 24 ore</th></tr></thead><tbody>' +
    [['Fame', 'fame', '½ razione di cibo'], ['Sete', 'sete', '½ razione d\'acqua'], ['Sonno', 'sonno', '6 ore']].map(function (b) { return '<tr><td>' + b[0] + '</td><td>' + caselle('bisogni.' + b[1], k.limiti[b[1]], k.limiti[b[1]]) + '</td><td class="mono">' + k.limiti[b[1]] + '</td><td class="nota">' + b[2] + '</td></tr>'; }).join('') +
    '</tbody></table></div><div class="riga" style="align-items:end">' + campo('Riposo stanotte', 'riposo', { select: [['precario', 'Precario (-2 PS)'], ['sicuro', 'Sicuro'], ['comodo', 'Comodo (+1 PS, +2 PF)']], flex: '1 1 180px' }) + '<button class="btn prim" id="fine-gg">Fine giornata</button></div>' +
    '<div class="nota">Fine giornata: recuperi 6 PS meno i giorni segnati nei bisogni e ' + k.recuperoPF + ' PF (2 + parametro SAL), secondo il riposo. Con la febbre del Morbo niente PF.</div></div>' +
    '<div class="pann stack morbo' + (p.morbo.on ? ' attivo' : '') + '"><div class="riga" style="justify-content:space-between;align-items:center"><h3 class="sez">Morbo</h3><label class="nota"><input type="checkbox" data-k="morbo.gestitoMaster"' + (p.morbo.gestitoMaster ? ' checked' : '') + '> lo gestisce il master</label></div>' +
    (p.morbo.gestitoMaster ? '<p class="nota">Il master tiene il conto in segreto.</p>' :
      '<label class="nota"><input type="checkbox" data-k="morbo.on"' + (p.morbo.on ? ' checked' : '') + '> Contagiato</label>' +
      (p.morbo.on ? '<div class="riga">' + campo('Zona del morso', 'morbo.zona', { select: [''].concat(ZONE_PG), flex: '1 1 140px' }) + '<div class="campo"><span>Ore dal morso</span><span class="pf"><button class="tondo" data-ore="-1" aria-label="Togli un\'ora">−</button><b class="val">' + (p.morbo.ore || 0) + '</b><button class="tondo" data-ore="1" aria-label="Aggiungi un\'ora">+</button><button class="btn picc" data-ore="6">+6</button></span></div></div>' +
        '<div class="striscia"><div><small>Stadio</small><b>' + mb.stadio + '</b></div><div><small>Ore per stadio</small><b>' + k.oreMorbo + '</b></div><div><small>Restano</small><b>' + (mb.restano == null ? '—' : mb.restano + ' h') + '</b></div></div><div class="avviso">' + STADI[mb.stadio] + '</div>' +
        (mb.amputazione && /Braccio|Gamba/.test(p.morbo.zona) ? '<div class="avviso" style="border-color:var(--bad)">Entro 1 ora dal morso: l\'amputazione dell\'arto può fermare il contagio.</div>' : '') : '')) + '</div>' +
    '<div class="pann stack"><h3 class="sez">Fatica</h3><div class="seg" id="fatica">' + FATICA.map(function (f, i) { return '<button type="button" data-fat="' + i + '" aria-pressed="' + (p.fatica.liv === i) + '">' + i + ' ' + f[0] + '</button>'; }).join('') + '</div><div class="nota">' + FATICA[p.fatica.liv][1] + '</div>' +
    '<div class="riga">' + campo('Di cui dal Sonno', 'fatica.sonno', { num: true, min: 0, max: 5, flex: '0 1 140px' }) + '</div></div>' +
    '<div class="pann stack"><h3 class="sez">Malattie, veleni e ferite infette</h3>' + elenco('malattie', [{ k: 'nome', label: 'Nome' }, { k: 'fase', label: 'Fase', w: '110px' }, { k: 'effetti', label: 'Effetti' }, { k: 'restano', label: 'Restano', w: '80px' }, { k: 'sf', label: 'Vigore succ./fall.', w: '90px' }, { k: 'cura', label: 'Cura' }]) + '</div>' +
    '<div class="pann stack"><h3 class="sez">Irradiazione</h3><div class="riga">' + campo('Contaminato fino a', 'irr.contaminato', { flex: '1 1 160px' }) + campo('Livelli (-10% l\'uno)', 'irr.livelli', { num: true, min: 0, max: 5, flex: '0 1 140px' }) + campo('Settimane pulite', 'irr.settimane', { num: true, min: 0, max: 4, flex: '0 1 140px' }) + '</div></div>' +
    '<div class="pann stack"><h3 class="sez">Dipendenze</h3>' + elenco('dipendenze', [{ k: 'nome', label: 'Droga' }, { k: 'perc', label: 'Dipendenza %', num: true, w: '110px' }, { k: 'giorni', label: 'Giorni senza dose', num: true, w: '120px' }]) + '</div>' +
    '<div class="pann stack"><h3 class="sez">Ferite permanenti</h3>' + campo('Zone recise, amputazioni, cicatrici e malus', 'ferite', { area: true }) + '</div>';
  var ridisegna = function () { var y = window.scrollY; tabCond(box); window.scrollTo(0, y); };
  legaCampi(box, function (el) { if (/^morbo\.|^fatica|riposo/.test(el.dataset.k)) ridisegna(); });
  legaElenchi(box, ridisegna);
  $$('[data-cas]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.cas.split(':'), v = +x[1]; setP(p, x[0], (getP(p, x[0]) === v ? v - 1 : v)); salva(); ridisegna(); }; });
  $$('[data-ore]', box).forEach(function (b) { b.onclick = function () { p.morbo.ore = Math.max(0, (p.morbo.ore || 0) + +b.dataset.ore); salva(); ridisegna(); }; });
  $$('[data-fat]', box).forEach(function (b) { b.onclick = function () { p.fatica.liv = +b.dataset.fat; salva(); ridisegna(); }; });
  $('#fine-gg').onclick = function () {
    var febbre = p.morbo.on && !p.morbo.gestitoMaster && M.morbo(p.car.SAL, p.morbo.ore || 0).stadio >= 2;
    var r = M.fineGiornata(k, p.bisogni, p.riposo, febbre);
    dialogo('<div class="stack"><h2>Fine giornata</h2><div class="nota">Spunta quello che il personaggio ha fatto oggi. Quello che manca segna un giorno nel bisogno.</div>' +
      '<label><input type="checkbox" id="fg-cibo" checked> Ha mangiato ½ razione di cibo</label><label><input type="checkbox" id="fg-acqua" checked> Ha bevuto ½ razione d\'acqua' + (febbre ? ' (con la febbre ne serve il doppio)' : '') + '</label><label><input type="checkbox" id="fg-sonno" checked> Ha dormito 6 ore</label>' +
      '<div class="nota">Recupero: +' + r.ps + ' PS e +' + r.pf + ' PF (calcolati sui giorni già segnati e sul riposo ' + esc(p.riposo) + ').</div><div class="riga"><button class="btn prim" id="fg-ok">Applica</button><button class="btn" id="fg-no">Annulla</button></div></div>', function () {
      $('#fg-no').onclick = chiudi;
      $('#fg-ok').onclick = function () {
        var b = p.bisogni;
        b.fame = $('#fg-cibo').checked ? 0 : b.fame + 1; b.sete = $('#fg-acqua').checked ? 0 : b.sete + 1; b.sonno = $('#fg-sonno').checked ? 0 : b.sonno + 1;
        p.ps = Math.min(k.psMax, p.ps + r.ps); p.pf = Math.min(k.pfMax, p.pf + r.pf);
        if ($('#fg-sonno').checked) { p.fatica.liv = Math.max(0, p.fatica.liv - (p.fatica.sonno || 0)); p.fatica.sonno = 0; }
        salva(); chiudi(); vitali(); ridisegna(); toast('Giornata chiusa: +' + r.ps + ' PS, +' + r.pf + ' PF');
        var morte = ['fame', 'sete', 'sonno'].filter(function (x) { return b[x] >= k.limiti[x]; });
        if (morte.length) toast('Attenzione: ' + morte.join(', ') + ' al limite');
      };
    });
  };
}

// ---------- Capacità e Doti, con i blocchi della creazione
function tabCapa(box) {
  var p = pgAttivo(), conta = { I: 0, II: 0, III: 0 }, forti = { I: 0, II: 0, III: 0 };
  var dati = p.capacita.map(function (n) { return SD.capacita.filter(function (c) { return c.nome === n; })[0] || { nome: n, grado: '?', testo: '' }; });
  dati.forEach(function (c) { if (conta[c.grado] != null) { conta[c.grado]++; if (c.forte) forti[c.grado]++; } });
  var haAnimale = p.capacita.indexOf('Compagno Animale') >= 0;
  var attese = 1 + Math.floor((p.livello - 1) / 2), doteAttese = Math.floor(p.livello / 2);
  box.innerHTML = '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 class="sez">Capacità <span class="nota">' + p.capacita.length + ' di ' + attese + ' al ' + p.livello + '° livello</span></h3><button class="btn picc" id="cap-agg">+ Capacità</button></div>' +
    '<div class="nota">1 alla creazione, poi al 3° e ogni 2 livelli. Grado II: servono 2 di grado I; grado III: 2 di grado II. Una sola ♦ per grado.</div>' +
    (dati.length ? '<div class="lista">' + dati.map(function (c, i) { return '<div class="cap"><div class="riga" style="justify-content:space-between;align-items:baseline"><b>' + esc(c.nome) + (c.forte ? ' ♦' : '') + ' <span class="chip" style="color:var(--olive)">' + c.grado + '</span></b><button class="tondo" data-tc="' + i + '" aria-label="Togli">×</button></div><div class="nota">' + esc(c.testo) + '</div></div>'; }).join('') + '</div>' : '<p class="vuoto">Nessuna capacità.</p>') + '</div>' +
    '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 class="sez">Doti <span class="nota">' + p.doti.length + ' di ' + doteAttese + '</span></h3><button class="btn picc" id="dote-agg">+ Dote</button></div>' +
    '<div class="nota">Al 2° livello e ogni 2 livelli: grado I di una Dote nuova o il grado successivo di una che hai. Controlla i prerequisiti di abilità.</div>' +
    (p.doti.length ? '<div class="lista">' + p.doti.map(function (d, i) { var x = SD.doti.filter(function (y) { return y.nome === d.nome; })[0] || { gradi: {}, prerequisiti: '' }; return '<div class="cap"><div class="riga" style="justify-content:space-between;align-items:baseline"><b>' + esc(d.nome) + '</b><span class="riga" style="gap:4px"><select data-dg="' + i + '" aria-label="Grado">' + ['I', 'II', 'III'].map(function (g) { return '<option' + (g === d.grado ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select><button class="tondo" data-td="' + i + '" aria-label="Togli">×</button></span></div><div class="nota">Prerequisiti: ' + esc(x.prerequisiti) + '</div>' + ['I', 'II', 'III'].filter(function (g) { return ['I', 'II', 'III'].indexOf(g) <= ['I', 'II', 'III'].indexOf(d.grado); }).map(function (g) { return '<div class="nota"><b>[' + g + ']</b> ' + esc(x.gradi[g] || '') + '</div>'; }).join('') + '</div>'; }).join('') + '</div>' : '<p class="vuoto">Nessuna Dote.</p>') + '</div>' +
    (haAnimale ? '<div class="pann stack"><h3 class="sez">Compagno animale</h3><div class="riga">' + campo('Nome', 'animale.nome', { flex: '1 1 120px' }) + campo('Specie', 'animale.specie', { flex: '1 1 120px', ph: 'es. Cane medio' }) + campo('PF', 'animale.pf', { flex: '0 1 80px' }) + campo('Mov', 'animale.mov', { flex: '0 1 70px' }) + campo('Strategia', 'animale.strategia', { flex: '0 1 90px' }) + '</div>' +
      campo('Attacchi', 'animale.attacchi') + campo('Ordini che conosce', 'animale.ordini') + '<label class="nota"><input type="checkbox" data-k="animale.nutrito"' + (p.animale.nutrito ? ' checked' : '') + '> Nutrito oggi</label><div class="nota">Profili pronti nel bestiario (Animali, domestici e compagni).</div></div>' : '');
  var ridisegna = function () { var y = window.scrollY; tabCapa(box); window.scrollTo(0, y); };
  legaCampi(box);
  $$('[data-tc]', box).forEach(function (b) { b.onclick = function () { p.capacita.splice(+b.dataset.tc, 1); salva(); ridisegna(); }; });
  $$('[data-td]', box).forEach(function (b) { b.onclick = function () { p.doti.splice(+b.dataset.td, 1); salva(); ridisegna(); }; });
  $$('[data-dg]', box).forEach(function (s) { s.onchange = function () { p.doti[+s.dataset.dg].grado = s.value; salva(); ridisegna(); }; });
  $('#cap-agg').onclick = function () {
    var motivo = function (c) {
      if (p.capacita.indexOf(c.nome) >= 0) return 'già presa';
      if (c.requisito === 'Compagno Animale' && !haAnimale) return 'serve Compagno Animale';
      if (c.grado === 'II' && conta.I < 2) return 'servono 2 capacità di grado I';
      if (c.grado === 'III' && conta.II < 2) return 'servono 2 capacità di grado II';
      if (c.forte && forti[c.grado] >= 1) return 'hai già una ♦ di grado ' + c.grado;
      return '';
    };
    dialogo('<div class="stack"><h2>Capacità</h2><div class="riga"><input type="search" id="cq" placeholder="Cerca" style="flex:1 1 140px"><div class="seg" id="cg">' + ['I', 'II', 'III'].map(function (g) { return '<button type="button" aria-pressed="' + (g === 'I') + '">' + g + '</button>'; }).join('') + '</div></div><div id="cl" class="lista" style="max-height:55vh;overflow:auto"></div><div><button class="btn" id="cno">Chiudi</button></div></div>', function () {
      var g = 'I';
      var dis = function () {
        var q = M.normalizza($('#cq').value.trim());
        $('#cl').innerHTML = SD.capacita.filter(function (c) { return c.grado === g && (!q || M.normalizza(c.nome + ' ' + c.testo).indexOf(q) >= 0); }).map(function (c) {
          var m = motivo(c); return '<button class="cliccabile" data-cn="' + esc(c.nome) + '"' + (m ? ' disabled style="opacity:.55;cursor:default"' : '') + '><b>' + esc(c.nome) + (c.forte ? ' ♦' : '') + '</b>' + (m ? ' <span class="chip" style="color:var(--warn)">' + m + '</span>' : '') + '<div class="nota">' + esc(c.testo) + '</div></button>';
        }).join('');
        $$('#cl [data-cn]').forEach(function (b) { if (!b.disabled) b.onclick = function () { p.capacita.push(b.dataset.cn); salva(); chiudi(); ridisegna(); }; });
      };
      $$('#cg button').forEach(function (b) { b.onclick = function () { g = b.textContent; $$('#cg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); dis(); }; });
      $('#cq').oninput = dis; $('#cno').onclick = chiudi; dis();
    });
  };
  $('#dote-agg').onclick = function () {
    dialogo('<div class="stack"><h2>Doti</h2><div id="dl" class="lista" style="max-height:60vh;overflow:auto"></div><div><button class="btn" id="dno">Chiudi</button></div></div>', function () {
      $('#dl').innerHTML = SD.doti.map(function (d) { var gia = p.doti.some(function (x) { return x.nome === d.nome; }); return '<button class="cliccabile" data-dn="' + esc(d.nome) + '"' + (gia ? ' disabled style="opacity:.55"' : '') + '><b>' + esc(d.nome) + '</b>' + (gia ? ' <span class="chip" style="color:var(--warn)">già presa: alza il grado</span>' : '') + '<div class="nota">Prerequisiti: ' + esc(d.prerequisiti) + '</div><div class="nota">[I] ' + esc(d.gradi.I || '') + '</div></button>'; }).join('');
      $$('#dl [data-dn]').forEach(function (b) { if (!b.disabled) b.onclick = function () { p.doti.push({ nome: b.dataset.dn, grado: 'I' }); salva(); chiudi(); ridisegna(); }; });
      $('#dno').onclick = chiudi;
    });
  };
}
// ---------- Storia e note
function tabStoria(box) {
  box.innerHTML = '<div class="pann stack">' + campo('Dov\'eri quando è iniziata l\'epidemia?', 'storia.dove', { area: true }) + campo('Chi hai perso?', 'storia.perso', { area: true }) + campo('Cosa cerchi?', 'storia.cerca', { area: true }) + campo('Aspetto e segni particolari', 'storia.aspetto', { area: true }) + '</div>' +
    '<div class="pann stack">' + campo('Note e compagni: debiti, accordi, luoghi saccheggiati, contatti', 'note', { area: true }) + '</div>';
  legaCampi(box);
}
