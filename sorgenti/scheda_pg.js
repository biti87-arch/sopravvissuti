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
    armi: [], vest: { completo: '', accessori: [], contenitori: [], zaini: [] }, inv: [], round: { sa: 0, sr: 0 }, ritratto: '', presi: {},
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
  if (SCH.pg && pgAttivo()) { SCH.mezzo = null; SCH.rif = null; return schedaPG(); }
  if (SCH.mezzo && mezzoAttivo()) return schedaMezzo();
  if (SCH.rif && rifAttivo()) return schedaRifugio();
  SCH.pg = null; SCH.mezzo = null; SCH.rif = null; SCH.ctx = null;
  $('#main').innerHTML = '<div class="intest"><h1>Schede</h1><button class="btn prim" id="nuovo-pg">+ Nuovo personaggio</button><p>I personaggi restano su questo dispositivo. I numeri calcolati si aggiornano da soli.</p></div>' +
    '<div class="stack"><div class="griglia">' + (S.pg.length ? S.pg.map(function (p) {
      var k = kPG(p);
      return '<button class="cliccabile cr-card" data-pg="' + p.id + '"><div class="gr">' + esc((p.mestiere || 'Mestiere da scegliere') + ' · ' + p.livello + '° livello') + '</div><h3>' + esc(p.nome) + '</h3>' +
        '<div class="stat"><span>PF ' + (p.pf == null ? k.pfMax : p.pf) + '/' + k.pfMax + '</span><span>PS ' + (p.ps == null ? k.psMax : p.ps) + '/' + k.psMax + '</span><span>Str ' + k.strategia + '</span>' + (p.morbo.on ? '<span style="color:var(--bad)">Morbo</span>' : '') + '</div></button>';
    }).join('') : '<p class="vuoto">Nessun personaggio. Premi «Nuovo personaggio».</p>') + '</div>' +
    elencoGruppo() +
    '<details class="pann"><summary style="cursor:pointer;font-weight:600">Importa un personaggio</summary><div class="stack" style="margin-top:10px"><textarea id="imp-pg" placeholder="Incolla qui il testo copiato con «Esporta»"></textarea><div><button class="btn" id="imp-pg-ok">Importa</button></div></div></details></div>';
  $('#nuovo-pg').onclick = function () { var p = nuovoPG(); S.pg.push(p); salva(); SCH.pg = p.id; SCH.tab = 'pers'; vistaSchede(); };
  $$('[data-pg]').forEach(function (b) { b.onclick = function () { SCH.pg = b.dataset.pg; vistaSchede(); }; });
  legaElencoGruppo();
  $('#imp-pg-ok').onclick = function () {
    try { var p = JSON.parse($('#imp-pg').value); if (!p || !p.car || !p.abil) throw 0; p.id = 'pg-' + uid(); S.pg.push(Object.assign(nuovoPG(), p)); salva(); vistaSchede(); toast('Personaggio importato'); }
    catch (e) { toast('Il testo non è un personaggio di Sopravvissuti'); }
  };
}

var TABS_PG = [['pers', 'Personaggio'], ['abil', 'Abilità'], ['comb', 'Combattimento'], ['equip', 'Equipaggiamento'], ['zaino', 'Zaino'], ['cond', 'Condizione'], ['capa', 'Capacità e Doti'], ['storia', 'Storia']];
function schedaPG() {
  SCH.ctx = null; SCH.mezzo = null; SCH.rif = null;
  var p = pgAttivo(), k = kPG(p);
  if (p.pf == null) p.pf = k.pfMax; if (p.ps == null) p.ps = k.psMax;
  p.zone.forEach(function (z, i) { if (z.pr == null) z.pr = k.zone[i].pr; });
  $('#main').innerHTML = '<div class="stack"><div class="riga" style="justify-content:space-between"><button class="indietro" id="torna">← Schede</button>' +
    '<div class="riga"><button class="btn picc" id="pg-esporta">Esporta</button><button class="btn picc rischio" id="pg-elimina">Elimina</button></div></div><div id="pg-conf"></div>' +
    '<div class="pg-testa">' + (p.ritratto ? '<img class="pg-foto" src="' + p.ritratto + '" alt="">' : '') + '<div class="pg-id"><div class="gr">' + esc((p.mestiere || 'Mestiere') + ' · ' + (p.attitudine || 'Attitudine') + ' · ' + p.livello + '° livello') + '</div><h1 class="pg-nome">' + esc(p.nome) + '</h1></div>' +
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
  var p = pgAttivo(), k = kPG(p);
  var cont = function (nome, path, val, max, extra) {
    return '<div class="vit"><small>' + nome + '</small><div class="pf"><button class="tondo" data-v="' + path + ':-1" aria-label="Togli 1 ' + nome + '">−</button><b class="val">' + val + '<span class="nota">/' + max + '</span></b><button class="tondo" data-v="' + path + ':1" aria-label="Aggiungi 1 ' + nome + '">+</button></div>' + (extra || '') + '</div>';
  };
  var zero = p.pf <= 0 ? '<div class="nota ko" style="font-size:.72rem">' + (p.pf <= k.morteA ? 'Morto (-SAL)' : 'A 0 PF: Vigore ogni turno · successi <button class="tondo" data-succ="1" aria-label="Aggiungi un successo" style="width:22px;height:22px">' + (p.successi || 0) + '</button>/3' + ((p.successi || 0) >= 3 ? ' · stabile' : '')) + '</div>' : '';
  $('#pg-vitali').innerHTML = cont('PF', 'pf', p.pf, k.pfMax, zero) + cont('PS', 'ps', p.ps, k.psMax);
  if ($('#pg-vitali [data-succ]')) $('#pg-vitali [data-succ]').onclick = function () { p.successi = ((p.successi || 0) + 1) % 4; salva(); vitali(); };
  $$('#pg-vitali [data-v]').forEach(function (b) { b.onclick = function () { var x = b.dataset.v.split(':'); p[x[0]] += +x[1]; if (x[0] === 'ps') p.ps = Math.max(0, Math.min(k.psMax, p.ps)); if (x[0] === 'pf') { p.pf = Math.min(k.pfMax, p.pf); if (p.pf > 0) p.successi = 0; } salva(); vitali(); }; });
}

// ---------- campi generici legati al personaggio
function campo(label, path, opz) {
  opz = opz || {}; var p = ogAttivo(), v = getP(p, path);
  var attr = ' data-k="' + path + '"' + (opz.num ? ' data-num="1"' : '');
  var inp = opz.select ? '<select' + attr + '>' + opz.select.map(function (o) { var val = Array.isArray(o) ? o[0] : o, lab = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(val) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join('') + '</select>'
    : opz.area ? '<textarea' + attr + '>' + esc(v) + '</textarea>'
    : '<input type="' + (opz.num ? 'number' : 'text') + '"' + attr + ' value="' + esc(v == null ? '' : v) + '"' + (opz.ph ? ' placeholder="' + esc(opz.ph) + '"' : '') + (opz.min != null ? ' min="' + opz.min + '"' : '') + (opz.max != null ? ' max="' + opz.max + '"' : '') + '>';
  return '<label class="campo"' + (opz.flex ? ' style="flex:' + opz.flex + '"' : '') + '><span>' + label + '</span>' + inp + '</label>';
}
function legaCampi(box, dopo) {
  var p = ogAttivo();
  $$('[data-k]', box).forEach(function (el) {
    var ev = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(ev, function () {
      var v = el.type === 'checkbox' ? el.checked : el.dataset.vuoto && el.value === '' ? null : el.dataset.num ? num(el.value) : el.value;
      setP(p, el.dataset.k, v); salva(); if (dopo) dopo(el);
    });
  });
}
// elenco con righe modificabili: colonne [{k, label, num, w}]
function elenco(path, colonne, opz) {
  opz = opz || {}; var p = ogAttivo(), l = getP(p, path) || [];
  return '<div class="tbl elenco"><table><thead><tr>' + colonne.map(function (c) { return '<th' + (c.w ? ' style="width:' + c.w + '"' : '') + '>' + c.label + '</th>'; }).join('') + '<th style="width:36px"></th></tr></thead><tbody>' +
    l.map(function (r, i) {
      return '<tr>' + colonne.map(function (c) { return '<td><input ' + (c.num ? 'type="number" step="any" data-num="1"' : 'type="text"') + ' data-k="' + path + '.' + i + '.' + c.k + '" value="' + esc(r[c.k] == null ? '' : r[c.k]) + '" aria-label="' + c.label + '"></td>'; }).join('') +
        '<td><button class="tondo" data-via="' + path + ':' + i + '" aria-label="Togli riga">×</button></td></tr>';
    }).join('') + (l.length ? '' : '<tr><td colspan="' + (colonne.length + 1) + '" class="vuoto">Vuoto</td></tr>') + '</tbody></table></div>' +
    '<div class="riga" style="gap:6px"><button class="btn picc" data-agg="' + path + '">+ Riga</button>' + (opz.catalogo ? '<button class="btn picc" data-cat="' + path + '" data-tipi="' + esc(opz.catalogo) + '">+ Dall\'equipaggiamento</button>' : '') + '</div>';
}
function legaElenchi(box, ridisegna) {
  var p = ogAttivo();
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
  var daPortare = !pgAttivo().inv; eqInit(pgAttivo()); if (daPortare) salva();
  var box = $('#pg-corpo'), f = { pers: tabPers, abil: tabAbil, comb: tabComb, equip: tabEquip, zaino: tabZaino, cond: tabCond, capa: tabCapa, storia: tabStoria }[SCH.tab];
  f(box);
}
function aggiornaTutto() { var y = window.scrollY; schedaPG(); window.scrollTo(0, y); }

// ---------- Personaggio: intestazione, caratteristiche, attributi
function tabPers(box) {
  var p = pgAttivo(), k = kPG(p), mest = SD.mestieri.filter(function (m) { return m.nome === p.mestiere; })[0], att = SD.attitudini.filter(function (m) { return m.nome === p.attitudine; })[0];
  var liv = SD.livelli[p.livello + 1] || SD.livelli[String(p.livello + 1)];
  box.innerHTML = '<div class="pann stack"><div class="riga" style="align-items:center"><div class="ritratto">' + (p.ritratto ? '<img src="' + p.ritratto + '" alt="Ritratto">' : '<span class="nota">Ritratto</span>') + '</div><div class="stack" style="gap:6px"><label class="btn picc" style="cursor:pointer">Scegli un\'immagine<input type="file" accept="image/*" id="rit-file" hidden></label>' + (p.ritratto ? '<button class="btn picc" id="rit-via">Togli</button>' : '') + '</div></div><div class="riga">' + campo('Nome', 'nome', { flex: '2 1 200px' }) + campo('Giocatore', 'giocatore', { flex: '1 1 140px' }) + campo('Età', 'eta', { flex: '0 1 80px' }) + '</div>' +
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
  $('#rit-file').onchange = function () { if (this.files[0]) caricaRitratto(this.files[0], function (u) { p.ritratto = u; salva(); aggiornaTutto(); }); };
  if ($('#rit-via')) $('#rit-via').onclick = function () { p.ritratto = ''; salva(); aggiornaTutto(); };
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
// ritratto ridotto a 240 px, salvato nella scheda
function caricaRitratto(file, fatto) {
  var r = new FileReader();
  r.onload = function () { var img = new Image(); img.onload = function () { var s = Math.min(1, 240 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); fatto(c.toDataURL('image/jpeg', 0.82)); }; img.src = r.result; };
  r.readAsDataURL(file);
}
function tabAbil(box) {
  var p = M.ricalcolaGradi(pgAttivo()), k = kPG(p), ps = M.passiAbilita(p), lv1 = p.livello <= 1;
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
  var p = pgAttivo(), k = kPG(p);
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
  var p = pgAttivo(), k = kPG(p);
  var arm = SD.armature.map(function (a) { return a.nome; });
  var R0 = k.round, rd = p.round || (p.round = { sa: 0, sr: 0 });
  var tacche = function (tipo, max, usati) { var h = ''; for (var i = 1; i <= max; i++) h += '<button type="button" class="pallino' + (i > usati ? ' pieno' : '') + '" data-tacca="' + tipo + ':' + i + '" aria-label="' + tipo.toUpperCase() + ' ' + i + '"></button>'; return h || '<span class="nota">0</span>'; };
  box.innerHTML = '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><div class="riga" style="gap:18px">' +
    '<div class="campo"><span>SA ' + Math.max(0, R0.sa - rd.sa) + '/' + R0.sa + '</span><span class="gradi">' + tacche('sa', R0.sa, rd.sa) + '</span></div>' +
    '<div class="campo"><span>SR ' + Math.max(0, R0.sr - rd.sr) + '/' + R0.sr + '</span><span class="gradi">' + tacche('sr', R0.sr, rd.sr) + '</span></div></div>' +
    '<button class="btn picc" id="nuovo-round">Nuovo round</button></div>' + (R0.note.length ? '<div class="nota">Malus da ' + R0.note.join(', ') + ' già tolti (base 3 SA e 3 SR).</div>' : '') +
    '<div class="striscia" style="margin:0">' + [['Movimento', R0.mov + (R0.mov !== k.movimento ? ' <span class="nota">di ' + k.movimento + '</span>' : '')], ['AdO', '1/round'], ['Iniziativa', k.strategia + '+d10']].map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div>' +
    '<div class="tbl"><table><thead><tr><th>Tiro per colpire</th><th>%</th></tr></thead><tbody>' + ['Armi da Fuoco', 'Armi a Distanza', 'Armi da Mischia', 'Armi da Lotta'].map(function (a) { return '<tr><td>' + a + '</td><td class="mono"><b>' + M.testAbilita(p, k, a, 'PRO') + '%</b></td></tr>'; }).join('') + '</tbody></table></div>' +
    '<details style="margin-top:8px"><summary class="nota" style="cursor:pointer">Promemoria azioni</summary><ul class="nota" style="margin:6px 0;padding-left:18px"><li>Ritirata: 2 SA + 2 PS, nessun attacco di opportunità.</li><li>Disimpegno: Atletica [PRO], il margine diventa il malus all\'attacco di opportunità.</li><li>Azione preparata: 1 SA + 2 SR, oppure 1 SA + 2 PS.</li><li>Sulla difensiva: +10% a schivare e parare, -20% agli attacchi.</li><li>Difesa totale: 2 SA, poi -20/-15/-10% agli attacchi per ogni SR.</li><li>Ritirare un test: 1 PS (successo), 3 PS (fallimento), 5 PS (fallimento critico).</li><li>Il secondo attacco di opportunità nel round costa 2 PS in più.</li></ul></details></div>' +
    '<div class="pann stack"><h3 class="sez">Zone e armature</h3><div class="tbl"><table><thead><tr><th>d10</th><th>Zona</th><th>PR</th><th>Armatura</th><th>AD</th><th>RES</th></tr></thead><tbody>' +
    p.zone.map(function (z, i) {
      var max = k.zone[i].pr;
      return '<tr' + (z.pr <= 0 ? ' class="ko"' : '') + '><td class="mono">' + CIFRE_PG[i] + '</td><td>' + ZONE_PG[i] + (z.pr <= 0 ? '<div class="nota ko" style="font-size:.72rem">' + MALUS_ZONA[i] + '</div>' : '') + '</td>' +
        '<td><span class="pf"><button class="tondo" data-pr="' + i + ':-1" aria-label="Togli 1 PR">−</button><b class="val">' + z.pr + '/' + max + '</b><button class="tondo" data-pr="' + i + ':1" aria-label="Aggiungi 1 PR">+</button></span></td>' +
        '<td style="min-width:150px"><select data-arm="' + i + '" aria-label="Armatura ' + ZONE_PG[i] + '"><option value="">nessuna</option>' + arm.map(function (n) { return '<option' + (n === z.arm ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>' + (z.arm ? '<div class="nota" style="font-size:.72rem">' + (z.prop ? esc(z.prop) + ' · ' : '') + fmt((num((trovaCat(z.arm) || { campi: {} }).campi.Peso) + modFatte(z).reduce(function (s, x) { return s + num(x.peso); }, 0)) * M.UNITA_ZONA[i]) + ' kg' + (modFatte(z).length ? ' · ' + modFatte(z).length + ' mod.' : '') + '</div>' : '') + '</td>' +
        '<td class="mono">' + (z.ad || '—') + '</td><td>' + (z.resMax ? '<span class="pf"><button class="tondo" data-res="' + i + ':-1" aria-label="Togli 1 RES">−</button><b class="val">' + z.res + '/' + z.resMax + '</b><button class="tondo" data-res="' + i + ':1" aria-label="Aggiungi 1 RES">+</button></span>' : '—') + '</td></tr>';
    }).join('') + '</tbody></table></div><div class="nota">Bonus ai danni per zona: arti +1, torso +2, ventre +3, testa +4. Le armature scelte qui compaiono nell\'equipaggiamento con il loro peso.</div></div>' +
    (p.zone.some(function (z) { return z.arm; }) ? '<details class="pann" id="arm-mod"' + (SCH.armMod ? ' open' : '') + '><summary style="cursor:pointer"><b>Modifiche alle armature</b> <span class="nota">rinforzi, rivestimenti, personalizzate</span></summary><div class="stack" style="margin-top:8px">' +
      p.zone.map(function (z, i) { return z.arm ? '<div class="ogg">' + htmlModifiche(cfgZona(p, z, i, ZONE_PG[i], function () { tabComb(box); }), 'z' + i) + '</div>' : ''; }).join('') + '</div></details>' : '') +
    '<div class="pann stack"><div class="riga" style="justify-content:space-between"><h3 class="sez">Armi pronte</h3><div class="riga" style="gap:6px"><button class="btn picc" id="arma-cat">+ Dall\'equipaggiamento</button><button class="btn picc" id="arma-nuova">+ Arma</button></div></div><div id="armi" class="stack" style="gap:10px"></div>' +
    '<div class="nota">Rottura: quando la RES del bersaglio supera le lesioni dell\'arma, 1d10 ≤ differenza → -1 RES. Ogni RES persa dà -10% a colpire.</div></div>';
  $$('[data-pr]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.pr.split(':'); p.zone[+x[0]].pr += +x[1]; salva(); tabComb(box); }; });
  var cfgZ = {}; p.zone.forEach(function (z, i) { if (z.arm) cfgZ['z' + i] = cfgZona(p, z, i, ZONE_PG[i], function () { tabComb(box); }); }); legaModifiche(box, cfgZ);
  if ($('#arm-mod')) $('#arm-mod').ontoggle = function () { SCH.armMod = this.open; };
  $$('[data-tacca]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.tacca.split(':'), n = +x[1], max = R0[x[0]]; rd[x[0]] = rd[x[0]] === max - n + 1 ? max - n : max - n + 1; salva(); tabComb(box); }; });
  $('#nuovo-round').onclick = function () { p.round = { sa: 0, sr: 0 }; salva(); tabComb(box); };
  $$('[data-res]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.res.split(':'), z = p.zone[+x[0]]; z.res = Math.max(0, Math.min(z.resMax, z.res + +x[1])); salva(); tabComb(box); }; });
  $$('[data-arm]', box).forEach(function (s) { s.onchange = function () {
    var z = p.zone[+s.dataset.arm], a = SD.armature.filter(function (x) { return x.nome === s.value; })[0];
    z.arm = s.value; z.ad = a ? +a.campi.AD : 0; z.resMax = a ? +a.campi.RES : 0; z.res = z.resMax; z.mods = []; z.resPersa = 0;
    z.prop = a ? ['Morbida', 'Rigida', 'Rumorosa', 'Calda', 'Fragile'].filter(function (q) { return (a.campi.Note || '').indexOf(q) >= 0; }).join(', ') : '';
    salva(); tabComb(box);
  }; });
  $('#arma-nuova').onclick = function () { p.armi.push({ id: uid(), nome: '', abilita: 'Armi da Mischia', mod: 0, danni: '1d6', bonus: 'meta', lesioni: 1, tipo: '', gittata: '', caricatore: '', colpi: 0, res: 2, resMax: 2, utilizzo: 'Semplice', qualita: '', modifiche: '', taglia: 'M', peso: 0, dove: 'mano' }); salva(); disegnaArmi(); };
  $('#arma-cat').onclick = function () { sceltaCatalogo('Arma', function (it) { var a = armaDaCatalogo(it); a.id = uid(); p.armi.push(a); salva(); disegnaArmi(); toast(a.nome + ': anche nell\'equipaggiamento'); }); };
  disegnaArmi();
}
// ricarica dalle munizioni dell'inventario (cap. 8: gli SA del profilo se le munizioni sono in una casella [P], altrimenti +1 SA)
function ricarica(p, a, fatto) {
  var cap = parseInt(a.caricatore, 10) || 0, manca = cap - (a.colpi || 0), m = /\[(\w+)\]\s*(.*)$/.exec(a.caricatore || ''), chiave = M.normalizza(m ? m[2] : '').replace(/[^a-z0-9]/g, '');
  if (manca <= 0) { toast('Caricatore già pieno'); return; }
  var l = p.inv.filter(function (o) { return o.cat === 'Munizioni' && num(o.qta) > 0 && o.dove !== 'altrove' && !/^mezzo:/.test(o.dove || ''); });
  var adatta = function (o) { var n = M.normalizza(o.nome + ' ' + (o.note || '')).replace(/[^a-z0-9]/g, ''); return chiave && (n.indexOf(chiave) >= 0 || chiave.indexOf(M.normalizza(o.nome).replace(/[^a-z0-9]/g, '').slice(0, 5)) >= 0); };
  l.sort(function (x, y) { return (adatta(y) ? 1 : 0) - (adatta(x) ? 1 : 0); });
  if (!l.length) { toast('Nessuna munizione nell\'equipaggiamento'); return; }
  dialogo('<div class="stack"><h2>Ricarica · ' + esc(a.nome) + '</h2><div class="nota">' + esc(a.caricatore) + ' · mancano ' + manca + ' colpi.</div><div class="lista">' + l.map(function (o, i) { return '<button class="cliccabile" data-mun="' + i + '" style="padding:8px 10px;text-align:left"><b>' + esc(o.nome) + '</b> <span class="nota">' + o.qta + ' colpi · ' + esc(testoDove(p, o.dove)) + (adatta(o) ? ' · adatte' : '') + '</span></button>'; }).join('') + '</div><div><button class="btn" id="mun-no">Annulla</button></div></div>', function () {
    $('#mun-no').onclick = chiudi;
    $$('[data-mun]').forEach(function (b) { b.onclick = function () {
      var o = l[+b.dataset.mun], n = Math.min(manca, num(o.qta)); a.colpi = (a.colpi || 0) + n; o.qta = num(o.qta) - n;
      if (o.qta <= 0) p.inv = p.inv.filter(function (x) { return x !== o; });
      var sa = m && /^\d+$/.test(m[1]) ? +m[1] + (/^P:/.test(o.dove) ? 0 : 1) : null;
      salva(); chiudi(); fatto(); toast('+' + n + ' colpi' + (sa != null ? ' · ' + sa + ' SA' : m && m[1] === 'M' ? ' · un colpo per SA' : ''));
    }; });
  });
}
function disegnaArmi() {
  var p = pgAttivo(), k = kPG(p), box = $('#armi');
  box.innerHTML = p.armi.length ? p.armi.map(function (a, i) {
    var b = a.bonus === 'pieno' ? k.bonusCac : a.bonus === 'meta' ? k.bonusCacMeta : 0, danni = a.danni + (b ? (b > 0 ? '+' : '') + b : '');
    var base = 'armi.' + i + '.';
    return '<div class="arma"><div class="riga" style="align-items:center;justify-content:space-between"><b style="font-size:1.05rem">' + esc(a.nome || 'Arma') + '</b><span class="mono" style="font-size:1.2rem"><b>' + M.percArma(p, k, a) + '%</b> · ' + esc(danni) + ' · ' + a.lesioni + ' les.</span></div>' +
      '<div class="riga" style="align-items:end;gap:6px"><label class="campo" style="flex:1 1 220px"><span>Dove · ' + (/^P:/.test(a.dove) ? 'prenderla costa 1 SA' : /^zaino:/.test(a.dove) ? 'prenderla costa 2 SA' : (a.dove === 'altrove' || /^mezzo:/.test(a.dove || '')) ? 'non ce l\'hai con te' : 'in mano o addosso') + '</span>' + selDove(p, a, true, 'data-adove="' + i + '"') + '</label>' + (a.caricatore ? '<button class="btn picc" data-ricarica="' + i + '">Ricarica</button>' : '') + '</div>' +
      '<div class="riga">' + campo('Nome', base + 'nome', { flex: '2 1 160px' }) + campo('Abilità', base + 'abilita', { select: ['Armi da Fuoco', 'Armi a Distanza', 'Armi da Mischia', 'Armi da Lotta'], flex: '1 1 140px' }) + campo('Mod %', base + 'mod', { num: true, flex: '0 1 70px' }) + '</div>' +
      '<div class="riga">' + campo(a.base ? 'Danni del profilo' : 'Danni', (a.base ? base + 'base.' : base) + 'danni', { flex: '1 1 80px' }) + campo('Bonus FOR', base + 'bonus', { select: [['no', 'nessuno'], ['meta', 'metà'], ['pieno', 'pieno']], flex: '1 1 90px' }) + campo('Lesioni', (a.base ? base + 'base.' : base) + 'lesioni', { num: true, flex: '0 1 70px' }) + campo('Tipo', base + 'tipo', { flex: '1 1 90px' }) + campo('Gittata/Portata', base + 'gittata', { flex: '1 1 90px' }) + '</div>' +
      '<div class="riga" style="align-items:end">' + campo('Caricatore', base + 'caricatore', { flex: '1 1 120px' }) +
      '<div class="campo"><span>Colpi</span><span class="pf"><button class="tondo" data-colpi="' + i + ':-1" aria-label="Spara un colpo">−</button><b class="val">' + (a.colpi || 0) + '</b><button class="tondo" data-colpi="' + i + ':1" aria-label="Aggiungi un colpo">+</button></span></div>' +
      '<div class="campo"><span>RES</span><span class="pf"><button class="tondo" data-ares="' + i + ':-1" aria-label="Togli 1 RES">−</button><b class="val">' + a.res + '/' + a.resMax + '</b><button class="tondo" data-ares="' + i + ':1" aria-label="Aggiungi 1 RES">+</button></span></div>' +
      campo('RES max', (a.base ? base + 'base.' : base) + 'resMax', { num: true, flex: '0 1 70px' }) + campo('Utilizzo', base + 'utilizzo', { select: ['Semplice', 'Complesso', 'Ostico', ''], flex: '0 1 110px' }) + '</div>' +
      '<div class="riga">' + campo(a.base ? 'Qualità del profilo' : 'Qualità e proprietà', (a.base ? base + 'base.' : base) + 'qualita', { flex: '2 1 200px' }) + '<div class="campo" style="justify-content:end"><button class="btn picc rischio" data-togli-arma="' + i + '">Togli</button></div></div>' +
      (a.base ? '<div class="nota">Con le modifiche: <b>' + esc(a.danni) + '</b> · ' + a.lesioni + ' lesioni · RES ' + a.resMax + ' · ' + esc(a.qualita || 'nessuna qualità') + '</div>' : '') +
      '<div class="pann" style="padding:8px">' + htmlModifiche(cfgArma(p, a, disegnaArmi), 'a' + i) + '</div></div>';
  }).join('') : '<p class="vuoto">Nessuna arma pronta.</p>';
  legaCampi(box, function (el) { var x = /^armi\.(\d+)\.base\./.exec(el.dataset.k); if (x) { ricalcolaArma(p.armi[+x[1]]); salva(); } if (!/nome$|qualita$|modifiche$|tipo$|gittata$|caricatore$/.test(el.dataset.k)) disegnaArmi(); });
  var cfgs = {}; p.armi.forEach(function (a, i) { cfgs['a' + i] = cfgArma(p, a, disegnaArmi); }); legaModifiche(box, cfgs);
  $$('[data-aoff]', box).forEach(function (c) { c.onchange = function () { p.armi[+c.dataset.aoff].officina = c.checked; salva(); disegnaArmi(); }; });
  $$('[data-aprof]', box).forEach(function (s) { s.onchange = function () { p.armi[+s.dataset.aprof].modProfilo = +s.value; salva(); disegnaArmi(); }; });
  $$('[data-colpi]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.colpi.split(':'), a = p.armi[+x[0]]; a.colpi = Math.max(0, (a.colpi || 0) + +x[1]); salva(); disegnaArmi(); }; });
  $$('[data-ares]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.ares.split(':'), a = p.armi[+x[0]]; a.res = Math.max(0, Math.min(a.resMax, a.res + +x[1])); salva(); disegnaArmi(); }; });
  $$('[data-togli-arma]', box).forEach(function (b) { b.onclick = function () { p.armi.splice(+b.dataset.togliArma, 1); salva(); disegnaArmi(); }; });
  $$('[data-adove]', box).forEach(function (s) { s.onchange = function () { p.armi[+s.dataset.adove].dove = s.value; salva(); disegnaArmi(); }; });
  $$('[data-ricarica]', box).forEach(function (b) { b.onclick = function () { ricarica(p, p.armi[+b.dataset.ricarica], disegnaArmi); }; });
}

// ---------- Equipaggiamento: vestiario, caselle [P], zaini, inventario e peso (cap. 7 §2-3)
// Ogni oggetto ha "dove": 'mano' (addosso o in mano), 'zaino:<id>', 'P:<casella>' oppure 'altrove' (rifugio, mezzo: non pesa).
// Le armi stanno in p.armi (le stesse del Combattimento), le armature indossate si leggono dalle zone del corpo.
var CATEGORIE = ['Munizioni', 'Viveri', 'Kit', 'Medicinali', 'Oggetti vari', 'Materiali', 'Carburante', 'Armature di scorta'];
var NOMI_TAGLIA = { MP: 'molto piccola', P: 'piccola', M: 'media', G: 'grande', MG: 'molto grande' };
var RE_MEDICINALI = /antibiotic|antidolorific|adrenalina|vitamin|siero|atropina|ioduro|coagulante|pomata|bende|stecca|laccio|siringa|potabilizzanti|mascherine/i;
function trovaCat(n) { return n ? SD.catalogo.filter(function (x) { return x.nome === n; })[0] : null; }
function catDaVoce(it) {
  if (it.tipo === 'Munizioni') return 'Munizioni';
  if (it.tipo === 'Viveri') return 'Viveri';
  if (it.tipo === 'Kit') return 'Kit';
  if (it.tipo === 'Armatura') return 'Armature di scorta';
  if (/^Materiale/.test(it.tipo)) return 'Materiali';
  if (it.sezione === 'Carburante') return 'Carburante';
  if (RE_MEDICINALI.test(it.nome) || it.sezione === 'Veleni e antidoti') return 'Medicinali';
  return 'Oggetti vari';
}
function oggDaCatalogo(it) {
  var c = it.campi, o = { id: uid(), nome: it.nome, cat: catDaVoce(it), taglia: c.Taglia || 'M', peso: num(c.Peso), qta: 1, dove: 'mano', note: '' };
  if (o.cat === 'Munizioni') { o.conf = num(c['Quantità']) || 10; o.qta = o.conf; o.note = c.Armi || ''; }
  if (o.cat === 'Kit') { o.usi = 10; o.note = c['Abilità'] || ''; }
  if (o.cat === 'Viveri') { o.cibo = 'scatolame'; o.pulito = true; }
  if (o.cat === 'Carburante') { o.note = c['Quantità'] || ''; o.stoccato = ''; }
  if (it.tipo === 'Droga') o.note = (c.Dose || '') + (c['Dip.'] ? ' · dipendenza ' + c['Dip.'] : '');
  if (!o.note) o.note = c.Effetto || c.Note || '';
  return o;
}
function armaDaCatalogo(it) {
  var c = it.campi, sez = it.sezione.toLowerCase();
  var abil = c['Abilità'] ? (/lotta/i.test(c['Abilità']) ? 'Armi da Lotta' : 'Armi da Mischia') : /fuoco/.test(sez) ? 'Armi da Fuoco' : 'Armi a Distanza';
  var grande = c.Taglia === 'G' || c.Taglia === 'MG', car = String(c.Caricatore || '').replace(/\*/g, '');
  return { nome: it.nome, abilita: abil, mod: 0, danni: c.Danni || '', bonus: abil === 'Armi da Mischia' || abil === 'Armi da Lotta' ? (grande ? 'pieno' : 'meta') : 'no', lesioni: num(c.Les), tipo: c.Tipo || '',
    gittata: c['Gittata (m)'] || '', caricatore: car, colpi: parseInt(car, 10) || 0, res: num(c.Res), resMax: num(c.Res), cc: num(c.CC) || 1, utilizzo: c.Utilizzo || '', qualita: c.Speciale || '', modifiche: '',
    taglia: c.Taglia || 'M', peso: num(c.Peso), dove: 'mano' };
}
// porta le schede vecchie (elenchi a testo libero) al nuovo inventario
function eqInit(p) {
  if (!p.vest) {
    var zt = { 6: 'Piccolo (zainetto, borsa a tracolla)', 12: 'Medio (da scuola o da escursione)', 18: 'Grande (da trekking)', 24: 'Da spedizione (militare con telaio)' }[p.zainoTipo];
    p.vest = { completo: trovaCat(p.completo) ? p.completo : '', accessori: [], contenitori: [], zaini: zt ? [{ id: 'z1', nome: zt }] : [] };
  }
  if (!p.inv) {
    p.inv = [];
    var dz = p.vest.zaini[0] ? 'zaino:' + p.vest.zaini[0].id : 'mano';
    Object.keys(p.elenchi || {}).forEach(function (e) {
      (p.elenchi[e] || []).forEach(function (r) {
        if (!r.nome) return;
        if (e === 'Armi') { var v = trovaCat(r.nome); p.armi.push(v && v.tipo === 'Arma' ? armaDaCatalogo(v) : { nome: r.nome, abilita: 'Armi da Mischia', mod: 0, danni: '', bonus: 'meta', lesioni: 0, tipo: '', gittata: '', caricatore: '', colpi: 0, res: 1, resMax: 1, utilizzo: '', qualita: '', modifiche: '', taglia: 'M', peso: num(r.peso), dove: 'mano' }); return; }
        var cv = trovaCat(r.nome);
        p.inv.push({ id: uid(), nome: r.nome, cat: e === 'Armature' ? 'Armature di scorta' : CATEGORIE.indexOf(e) >= 0 ? e : 'Oggetti vari', taglia: cv ? cv.campi.Taglia : 'M', peso: num(r.peso), qta: r.qta == null || r.qta === '' ? 1 : num(r.qta), dove: 'mano', note: r.note || '' });
      });
    });
    (p.zaino || []).forEach(function (r) { if (r.ogg) p.inv.push({ id: uid(), nome: r.ogg, cat: 'Oggetti vari', taglia: r.taglia || 'M', peso: num(r.peso), qta: r.qta == null || r.qta === '' ? 1 : num(r.qta), dove: dz, note: r.note || '' }); });
    (p.portata || []).forEach(function (r) { if (r.ogg) p.inv.push({ id: uid(), nome: r.ogg, cat: 'Oggetti vari', taglia: 'P', peso: num(r.peso), qta: 1, dove: 'mano', note: r.cont ? 'era in: ' + r.cont : '' }); });
  }
  p.armi.forEach(function (a) { if (!a.dove) { var v = trovaCat(a.nome) || SD.catalogo.filter(function (x) { return x.tipo === 'Arma' && a.nome && x.nome.indexOf(a.nome) === 0; })[0]; a.dove = 'mano'; a.taglia = a.taglia || (v && v.campi.Taglia) || 'M'; if (a.peso == null) a.peso = v ? num(v.campi.Peso) : 0; } if (!a.id) a.id = uid(); });
  p.inv.forEach(function (o) { if (!o.id) o.id = uid(); });
  normalizzaDove(p);
  return p;
}
function slotsPG(p) { return M.slotP(p.vest, trovaCat, { trasportatore: p.capacita.indexOf('Trasportatore Eccelso') >= 0 }); }
function tuttiOgg(p) { return p.armi.map(function (a) { return { o: a, arma: true }; }).concat(p.inv.map(function (o) { return { o: o, arma: false }; })); }
function contenuto(p, dove, escluso) { return tuttiOgg(p).filter(function (x) { return x.o.dove === dove && x.o !== escluso; }).map(function (x) { return x.o; }); }
function normalizzaDove(p) {
  var chiavi = slotsPG(p).map(function (s) { return 'P:' + s.key; }), zaini = p.vest.zaini.map(function (z) { return 'zaino:' + z.id; });
  tuttiOgg(p).forEach(function (x) { var d = x.o.dove || 'mano'; if ((/^P:/.test(d) && chiavi.indexOf(d) < 0) || (/^zaino:/.test(d) && zaini.indexOf(d) < 0) || (/^mezzo:/.test(d) && !mezzoDa(d))) x.o.dove = 'mano'; });
}
function capZaino(z) { var v = trovaCat(z.nome); return v ? num(v.campi.Caselle) : 0; }
function usoZaino(p, z, escluso) { var l = contenuto(p, 'zaino:' + z.id, escluso); return { caselle: l.reduce(function (s, o) { return s + M.caselleOgg(o); }, 0), peso: l.reduce(function (s, o) { return s + num(o.peso) * (o.qta == null || o.qta === '' ? 1 : num(o.qta)); }, 0), n: l.length }; }
function nomeZaino(z, i) { return 'Zaino ' + (i + 1) + ' · ' + (z.nome || '').split(' (')[0].toLowerCase(); }
// motivo per cui l'oggetto non può andare lì ('' = può)
function motivoDove(p, o, arma, dove) {
  if (dove === 'mano' || dove === 'altrove' || dove === o.dove) return '';
  if (/^mezzo:/.test(dove)) { var mz = mezzoDa(dove); if (!mz) return 'non c\'è'; var lm = spazioLiberoMezzo(mz, o); return M.caselleOgg(o) > lm + 1e-9 ? 'casse piene (liberi ' + fmt(lm) + ')' : ''; }
  if (/^zaino:/.test(dove)) {
    var z = p.vest.zaini.filter(function (x) { return 'zaino:' + x.id === dove; })[0]; if (!z) return 'non c\'è';
    var lib = capZaino(z) - usoZaino(p, z, o).caselle; return M.caselleOgg(o) > lib + 1e-9 ? 'liberi ' + fmt(lib) + ', ne servono ' + fmt(M.caselleOgg(o)) : '';
  }
  var s = slotsPG(p).filter(function (x) { return 'P:' + x.key === dove; })[0]; if (!s) return 'non c\'è';
  return M.accettaP(s, o, arma, contenuto(p, dove, o));
}
function fmt(n) { return String(Math.round(n * 100) / 100).replace('.', ','); }
function testoDove(p, d) {
  if (!d || d === 'mano') return 'addosso';
  if (d === 'altrove') return 'altrove';
  if (/^mezzo:/.test(d)) { var mz = mezzoDa(d); return mz ? 'sul mezzo «' + mz.nome + '»' : 'addosso'; }
  if (/^zaino:/.test(d)) { var i = p.vest.zaini.map(function (z) { return 'zaino:' + z.id; }).indexOf(d); return i < 0 ? 'addosso' : nomeZaino(p.vest.zaini[i], i); }
  var sl = slotsPG(p), j = sl.map(function (s) { return 'P:' + s.key; }).indexOf(d); return j < 0 ? 'addosso' : '[P] ' + (j + 1) + ' · ' + contBreve(sl[j]);
}
function selDove(p, o, arma, attr) {
  var sl = slotsPG(p), opz = [['mano', 'Addosso o in mano', '']];
  p.vest.zaini.forEach(function (z, i) { var u = usoZaino(p, z, o); opz.push(['zaino:' + z.id, nomeZaino(z, i) + ' (' + fmt(capZaino(z) - u.caselle) + ' libere) · 2 SA', motivoDove(p, o, arma, 'zaino:' + z.id)]); });
  sl.forEach(function (s, j) { opz.push(['P:' + s.key, '[P] ' + (j + 1) + ' · ' + contBreve(s) + ' · 1 SA', motivoDove(p, o, arma, 'P:' + s.key)]); });
  (S.mezzi || []).forEach(function (m) { opz.push(['mezzo:' + m.id, 'Sul mezzo «' + m.nome + '»: non pesa', motivoDove(p, o, arma, 'mezzo:' + m.id)]); });
  opz.push(['altrove', 'Lasciato altrove (rifugio): non pesa', '']);
  return '<select ' + attr + ' aria-label="Dove">' + opz.map(function (x) { var sel = (o.dove || 'mano') === x[0]; return '<option value="' + esc(x[0]) + '"' + (sel ? ' selected' : '') + (x[2] && !sel ? ' disabled' : '') + '>' + esc(x[1] + (x[2] && !sel ? ' — ' + x[2] : '')) + '</option>'; }).join('') + '</select>';
}
// mette l'oggetto nel primo posto dove entra: lo zaino indicato, poi gli altri zaini, poi addosso
function sistema(p, o, arma, preferito) {
  var prova = [preferito].concat(p.vest.zaini.map(function (z) { return 'zaino:' + z.id; })).filter(Boolean);
  o.dove = 'mano';
  for (var i = 0; i < prova.length; i++) if (!motivoDove(p, o, arma, prova[i])) { o.dove = prova[i]; return true; }
  return false;
}
function pesoEquip(p) {
  var v = p.vest, w = { vest: 0, armature: 0, armi: 0, inv: 0, altrove: 0 };
  [v.completo].concat(v.accessori, v.contenitori, v.zaini.map(function (z) { return z.nome; })).forEach(function (n) { var c = trovaCat(n); if (c) w.vest += num(c.campi.Peso); });
  w.armature = M.pesoArmatura(p.zone, trovaCat).tot;
  var via = function (d) { return d === 'altrove' || /^mezzo:/.test(d || ''); };
  p.armi.forEach(function (a) { if (via(a.dove)) w.altrove += num(a.peso); else w.armi += num(a.peso); });
  p.inv.forEach(function (o) { var x = num(o.peso) * (o.qta == null || o.qta === '' ? 1 : num(o.qta)); if (via(o.dove)) w.altrove += x; else w.inv += x; });
  w.tot = Math.round((w.vest + w.armature + w.armi + w.inv) * 10) / 10;
  return w;
}
function pesoTotale(p) { eqInit(p); var w = pesoEquip(p); return { tot: w.tot, armature: w.armature }; }
// attributi con armature, peso, fatica e Morbo già applicati
function kPG(p) {
  var k = M.calcolaPG(p, SD.tabellaPF); if (!p.vest) return k;
  var ma = M.malusArmatura(p.zone, trovaCat);
  if (ma.rigida) ['Atletica', 'Furtività'].forEach(function (a) { if (k.abil[a]) k.abil[a].tot += ma.rigida; });
  var w = pesoTotale(p), ing = M.ingombro(w.tot, k.pesoMax + (p.capacita.indexOf('Trasportatore Eccelso') >= 0 ? 10 : 0), Math.max(0, w.armature - (p.capacita.indexOf('Trasportatore Eccelso') >= 0 ? 5 : 0)));
  var mb = p.morbo && p.morbo.on && !p.morbo.gestitoMaster ? M.morbo(p.car.SAL, p.morbo.ore || 0).stadio : 0;
  var gamba = p.zone.slice(2, 4).some(function (z) { return z.pr != null && z.pr <= 0; });
  k.round = M.azioniRound(k, { peso: ing.livello, fatica: (p.fatica || {}).liv || 0, morbo: mb, ingombroArm: ing.armatura, gambaKO: gamba });
  k.ing = ing; k.peso = w; k.malusArm = ma;
  if (p.capacita.indexOf('Trasportatore Eccelso') >= 0) k.pesoMax += 10;
  return k;
}

function tabEquip(box) {
  var p = eqInit(pgAttivo()), k = kPG(p), w = pesoEquip(p), sl = slotsPG(p), v = p.vest;
  var usateP = sl.filter(function (s) { return contenuto(p, 'P:' + s.key).length; }).length;
  var opzCat = function (tipo) { return SD.catalogo.filter(function (x) { return x.tipo === tipo; }); };
  var desc = function (x) { var c = x.campi; return x.nome + (c['Caselle [P]'] && c['Caselle [P]'] !== '0' ? ' · ' + c['Caselle [P]'] + ' [P]' : '') + (c.Caselle ? ' · ' + c.Caselle + ' caselle' : '') + (c.Peso && c.Peso !== '—' ? ' · ' + c.Peso + ' kg' : ''); };
  var chips = function (lista, chiave) { return lista.map(function (n, i) { return '<span class="seg"><button type="button" disabled>' + esc(n) + '</button><button type="button" data-via-v="' + chiave + ':' + i + '" aria-label="Togli ' + esc(n) + '">×</button></span>'; }).join(''); };
  var pac = SD.pacchetti && SD.pacchetti[p.mestiere];
  box.innerHTML = '<div class="pann"><div class="striscia">' +
      '<div><small>Peso trasportato</small><b class="' + (k.ing.livello ? 'ko' : '') + '">' + fmt(w.tot) + ' kg</b></div><div><small>Trasportabile</small><b>' + k.pesoMax + ' kg</b></div>' +
      '<div><small>Armature</small><b>' + fmt(w.armature) + ' kg</b></div><div><small>Caselle [P]</small><b>' + usateP + '/' + sl.length + '</b></div></div>' +
      (k.ing.livello ? '<div class="avviso">Troppo peso: ' + k.ing.testo + '.</div>' : '') +
      (k.ing.armatura ? '<div class="avviso">Ingombro delle armature: -' + k.ing.armatura + ' esagoni di Movimento e -' + k.ing.armatura * 10 + '% ai test fisici.</div>' : '') +
      (k.malusArm.rigida ? '<div class="nota">Armature rigide: ' + k.malusArm.rigida + '% ad Atletica e Furtività (già nei totali).</div>' : '') +
      (k.malusArm.rumorosa ? '<div class="nota">Armatura rumorosa: -10% a Furtività per muoversi.</div>' : '') +
      '<div class="nota">Vestiti ' + fmt(w.vest) + ' · armature ' + fmt(w.armature) + ' · armi ' + fmt(w.armi) + ' · oggetti ' + fmt(w.inv) + ' kg' + (w.altrove ? ' · sul mezzo o altrove ' + fmt(w.altrove) + ' kg (non contano)' : '') + '</div></div>' +
    (pac || !v.zaini.length ? '<details class="pann"' + (!p.inv.length && !p.armi.length ? ' open' : '') + '><summary style="cursor:pointer;font-weight:600">Equipaggiamento iniziale</summary><div class="stack" style="margin-top:8px">' +
      '<div class="nota">Dotazione base: un completo, zaino medio, 1 razione d\'acqua e 1 di cibo. Poi il pacchetto del Mestiere (12 modici) + 12 modici liberi, oppure 24 modici liberi. 1 modico = 2 irrisori; 2 modici = 1 ricercato; 4 modici = 1 costoso. Niente preziosi o rari al 1° livello.</div>' +
      (pac ? '<div><b>Pacchetto · ' + esc(p.mestiere) + '</b><div class="nota">' + esc(pac) + '</div></div>' : '') +
      '<div><button class="btn picc" id="dot-base">Aggiungi la dotazione base</button></div></div></details>' : '') +
    '<div class="pann stack"><h3 class="sez">Vestiario e contenitori</h3>' +
      '<label class="campo"><span>Completo</span><select id="v-completo"><option value="">nessuno</option>' + opzCat('Completo').map(function (x) { return '<option value="' + esc(x.nome) + '"' + (x.nome === v.completo ? ' selected' : '') + '>' + esc(desc(x)) + '</option>'; }).join('') + '</select></label>' +
      '<div class="campo"><span>Accessori (fino a 6)</span><div class="riga" style="gap:6px;align-items:center">' + chips(v.accessori, 'accessori') +
        (v.accessori.length < 6 ? '<select id="v-acc" style="width:auto"><option value="">+ Accessorio</option>' + opzCat('Accessorio').map(function (x) { return '<option value="' + esc(x.nome) + '">' + esc(desc(x)) + '</option>'; }).join('') + '</select>' : '') + '</div></div>' +
      '<div class="campo"><span>Contenitori a portata di mano</span><div class="riga" style="gap:6px;align-items:center">' + chips(v.contenitori, 'contenitori') +
        '<select id="v-cont" style="width:auto"><option value="">+ Contenitore</option>' + opzCat('Contenitore').map(function (x) { return '<option value="' + esc(x.nome) + '">' + esc(desc(x)) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="nota">Zaini e borse si scelgono nella scheda Zaino.</div></div>' +
    '<div class="pann stack"><h3 class="sez">Caselle [P] · a portata di mano</h3><div class="nota">Prendere un oggetto da una casella [P]: 1 SA. Ogni casella tiene 1 oggetto medio, 2 piccoli o 4 molto piccoli; fondina e fodero solo un\'arma, bandoliera solo munizioni, oggetti piccoli o un kit.</div>' +
      (sl.length ? '<div class="tbl"><table><thead><tr><th style="width:32px">N°</th><th>Contenitore</th><th>Oggetto</th><th style="width:52px">kg</th></tr></thead><tbody>' + sl.map(function (s, j) {
        var dentro = contenuto(p, 'P:' + s.key), occ = dentro.reduce(function (t, o) { return t + M.caselleOgg(o); }, 0);
        return '<tr><td class="mono">' + (j + 1) + '</td><td>' + esc(contBreve(s)) + '</td><td>' +
          (dentro.length ? dentro.map(function (o) { return '<span class="riga" style="gap:4px;align-items:center;flex-wrap:nowrap">' + esc((o.qta > 1 && !o.abilita ? o.qta + '× ' : '') + o.nome) + ' <button class="tondo" data-esci="' + esc(o.id) + '" aria-label="Togli ' + esc(o.nome) + '" title="Togli dalla casella">×</button></span>'; }).join('') : '') +
          (!dentro.length || (occ < 1 && s.tipo !== 'fondina' && s.tipo !== 'fodero') ? '<button class="btn picc" data-metti="' + esc(s.key) + '" style="margin-top:' + (dentro.length ? '4px' : '0') + '">' + (dentro.length ? '+ altro' : '+ Metti') + '</button>' : '') + '</td>' +
          '<td class="mono">' + fmt(dentro.reduce(function (t, o) { return t + num(o.peso) * (o.qta == null || o.qta === '' ? 1 : num(o.qta)); }, 0)) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="vuoto">Nessuna casella [P]: scegli un completo o un contenitore.</p>') + '</div>' +
    '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 class="sez">Armi</h3><button class="btn picc" id="eq-arma">+ Dall\'equipaggiamento</button></div>' +
      (p.armi.length ? '<div class="stack" style="gap:8px">' + p.armi.map(function (a, i) {
        return '<div class="ogg"><div class="riga" style="gap:6px;align-items:end"><div style="flex:2 1 160px;min-width:0"><b>' + esc(a.nome || 'Arma') + '</b><div class="nota">' + esc(a.abilita || '') + '</div></div>' +
          '<label class="campo" style="width:64px"><span>Taglia</span>' + selTaglia(a.taglia, 'data-arma-f="' + i + ':taglia"') + '</label><label class="campo" style="width:74px"><span>Peso</span><input type="number" step="any" data-arma-f="' + i + ':peso" value="' + esc(a.peso) + '"></label></div>' +
          '<label class="campo"><span>Dove</span>' + selDove(p, a, true, 'data-arma-dove="' + i + '"') + '</label></div>';
      }).join('') + '</div><div class="nota">Danni, colpi e RES delle armi sono nella scheda Combattimento.</div>' : '<p class="vuoto">Nessuna arma. Si aggiungono anche dal Combattimento.</p>') + '</div>' +
    '<div class="pann stack"><h3 class="sez">Armature indossate</h3>' + (function () { var a = M.pesoArmatura(p.zone, trovaCat); return a.righe.length ? '<div class="tbl"><table><thead><tr><th>Zona</th><th>Armatura</th><th>Unità</th><th>Peso</th></tr></thead><tbody>' + a.righe.map(function (r) { return '<tr><td>' + ZONE_PG[r.zona] + '</td><td>' + esc(r.nome) + '</td><td class="mono">' + r.unita + '</td><td class="mono">' + fmt(r.peso) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="vuoto">Nessuna armatura.</p>'; })() +
      '<div class="nota">Si scelgono per zona nella scheda Combattimento; il peso è per unità (braccio, testa, ventre 1 · gamba 2 · torso 3).</div></div>' +
    CATEGORIE.map(function (c) { var l = p.inv.filter(function (o) { return o.cat === c; }); return '<details class="pann" data-catp="' + esc(c) + '"' + (l.length || SCH.catAperta === c ? ' open' : '') + '><summary style="cursor:pointer;font-weight:600">' + c + ' (' + l.length + ')</summary><div class="stack" style="margin-top:8px;gap:6px">' + tabInv(p, l, c) + '</div></details>'; }).join('');
  var rifai = function () { var y = window.scrollY; salva(); tabEquip(box); window.scrollTo(0, y); };
  $('#v-completo').onchange = function () { v.completo = this.value; normalizzaDove(p); rifai(); };
  if ($('#v-acc')) $('#v-acc').onchange = function () { if (this.value) v.accessori.push(this.value); rifai(); };
  $('#v-cont').onchange = function () { if (this.value) v.contenitori.push(this.value); rifai(); };
  $$('[data-via-v]', box).forEach(function (b) { b.onclick = function () { var x = b.dataset.viaV.split(':'); v[x[0]].splice(+x[1], 1); normalizzaDove(p); rifai(); }; });
  $$('[data-esci]', box).forEach(function (b) { b.onclick = function () { var x = tuttiOgg(p).filter(function (y) { return y.o.id === b.dataset.esci; })[0]; if (x) { sistema(p, x.o, x.arma); toast(x.o.nome + ': ' + testoDove(p, x.o.dove)); } rifai(); }; });
  $$('[data-metti]', box).forEach(function (b) { b.onclick = function () { mettiInCasella(p, 'P:' + b.dataset.metti, rifai); }; });
  if ($('#dot-base')) $('#dot-base').onclick = function () {
    if (!v.zaini.length) v.zaini.push({ id: uid(), nome: 'Medio (da scuola o da escursione)' });
    if (!v.completo) v.completo = 'Abiti comuni';
    ['Razione d\'acqua', 'Razione di cibo'].forEach(function (n) { var o = oggDaCatalogo(trovaCat(n)); sistema(p, o, false); p.inv.push(o); });
    rifai(); toast('Dotazione base aggiunta');
  };
  $('#eq-arma').onclick = function () { sceltaCatalogo('Arma', function (it) { var a = armaDaCatalogo(it); a.id = uid(); p.armi.push(a); rifai(); toast(a.nome + ': ' + testoDove(p, a.dove)); }); };
  $$('[data-arma-dove]', box).forEach(function (s) { s.onchange = function () { p.armi[+s.dataset.armaDove].dove = s.value; rifai(); }; });
  $$('[data-arma-f]', box).forEach(function (s) { s.onchange = function () { var x = s.dataset.armaF.split(':'), a = p.armi[+x[0]]; a[x[1]] = x[1] === 'peso' ? num(s.value) : s.value; normalizzaDove(p); rifai(); }; });
  $$('details[data-catp]', box).forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) SCH.catAperta = d.dataset.catp; }); });
  legaInv(box, p, null, rifai);
}
function contBreve(s) { var n = s.cont.split(' o ')[0].replace(/ \((?:zainetto|da |militare)[^)]*\)/, ''); return n + (s.tipo !== 'gen' && n.toLowerCase().indexOf(M.NOMI_SLOT[s.tipo]) < 0 ? ' (' + M.NOMI_SLOT[s.tipo] + ')' : ''); }
function selTaglia(t, attr) { return '<select ' + attr + ' aria-label="Taglia">' + M.ORDINE_TAGLIE.map(function (x) { return '<option value="' + x + '"' + (x === t ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>'; }
// tabella dell'inventario di una categoria (o del contenuto di uno zaino)
function tabInv(p, l, cat, zaino) {
  var extra = function (o) {
    if (o.cat === 'Kit') return '<label class="campo" style="width:80px"><span>Utilizzi</span><input type="number" min="0" max="10" data-inv="' + o.id + ':usi" value="' + (o.usi == null ? 10 : o.usi) + '"></label>';
    if (o.cat === 'Munizioni') return '<label class="campo" style="width:90px"><span>Per confezione</span><input type="number" min="1" data-inv="' + o.id + ':conf" value="' + (o.conf || 10) + '"></label>';
    if (o.cat === 'Viveri') return '<label class="campo" style="width:150px"><span>Tipo</span><select data-inv="' + o.id + ':cibo">' + [['fresco', 'fresco (3 giorni)'], ['secco', 'secco o affumicato (1 mese)'], ['scatolame', 'scatolame o confezionato']].map(function (x) { return '<option value="' + x[0] + '"' + (o.cibo === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label><label class="nota" style="align-self:end"><input type="checkbox" data-inv="' + o.id + ':pulito"' + (o.pulito !== false ? ' checked' : '') + '> pulito</label>';
    if (o.cat === 'Carburante') return '<label class="campo" style="width:130px"><span>Stoccato dal</span><input type="text" data-inv="' + o.id + ':stoccato" value="' + esc(o.stoccato || '') + '" placeholder="giorno"></label>';
    return '';
  };
  return (l.length ? '<div class="stack inv" style="gap:8px">' + l.map(function (o) {
    return '<div class="ogg"><div class="riga" style="gap:6px;align-items:end">' +
      '<label class="campo" style="flex:2 1 160px"><span>Oggetto</span><input type="text" data-inv="' + o.id + ':nome" value="' + esc(o.nome) + '"></label>' +
      '<label class="campo" style="width:64px"><span>Taglia</span>' + selTaglia(o.taglia, 'data-inv="' + o.id + ':taglia"') + '</label>' +
      '<label class="campo" style="width:70px"><span>' + (o.cat === 'Munizioni' ? 'Colpi' : 'Q.tà') + '</span><input type="number" step="any" min="0" data-inv="' + o.id + ':qta" value="' + esc(o.qta) + '"></label>' +
      '<label class="campo" style="width:74px"><span>Peso cad.</span><input type="number" step="any" min="0" data-inv="' + o.id + ':peso" value="' + esc(o.peso) + '"></label>' + extra(o) + '</div>' +
      '<div class="riga" style="gap:6px;align-items:end"><label class="campo" style="flex:1 1 200px"><span>Dove · ' + fmt(M.caselleOgg(o)) + ' caselle</span>' + selDove(p, o, false, 'data-inv-dove="' + o.id + '"') + '</label>' +
      '<label class="campo" style="flex:2 1 160px"><span>Note</span><input type="text" data-inv="' + o.id + ':note" value="' + esc(o.note || '') + '"></label><button class="tondo" data-inv-via="' + o.id + '" aria-label="Togli ' + esc(o.nome) + '">×</button></div></div>';
  }).join('') + '</div>' : '<p class="vuoto">Vuoto.</p>') +
    '<div class="riga" style="gap:6px"><button class="btn picc" data-inv-cat="' + esc(cat || '') + '"' + (zaino ? ' data-inv-zaino="' + esc(zaino) + '"' : '') + '>+ Dall\'equipaggiamento</button><button class="btn picc" data-inv-nuovo="' + esc(cat || 'Oggetti vari') + '"' + (zaino ? ' data-inv-zaino="' + esc(zaino) + '"' : '') + '>+ Oggetto a mano</button></div>';
}
var FILTRO_CAT = { Munizioni: 'Munizioni', Viveri: 'Viveri', Kit: 'Kit', Materiali: 'Materiale (frammento grande)', 'Armature di scorta': 'Armatura' };
function legaInv(box, p, zaino, rifai) {
  var trova = function (id) { return p.inv.filter(function (o) { return o.id === id; })[0]; };
  $$('[data-inv]', box).forEach(function (el) { el.addEventListener('change', function () {
    var x = el.dataset.inv.split(':'), o = trova(x[0]); if (!o) return;
    o[x[1]] = el.type === 'checkbox' ? el.checked : /^(qta|peso|usi|conf)$/.test(x[1]) ? num(el.value) : el.value;
    if (/^(qta|taglia|conf)$/.test(x[1]) && o.dove !== 'mano' && o.dove !== 'altrove' && !/^mezzo:/.test(o.dove || '')) { var d = o.dove; o.dove = 'mano'; var mot = motivoDove(p, o, false, d); if (mot) toast('Non entra più: ' + mot + '. Spostato addosso.'); else o.dove = d; }
    rifai();
  }); });
  $$('[data-inv-dove]', box).forEach(function (s) { s.onchange = function () { var o = trova(s.dataset.invDove); if (o) o.dove = s.value; rifai(); }; });
  $$('[data-inv-via]', box).forEach(function (b) { b.onclick = function () { p.inv = p.inv.filter(function (o) { return o.id !== b.dataset.invVia; }); rifai(); }; });
  $$('[data-inv-nuovo]', box).forEach(function (b) { b.onclick = function () { var o = { id: uid(), nome: '', cat: b.dataset.invNuovo, taglia: 'P', peso: 0, qta: 1, dove: 'mano', note: '' }; sistema(p, o, false, b.dataset.invZaino); p.inv.push(o); rifai(); }; });
  $$('[data-inv-cat]', box).forEach(function (b) { b.onclick = function () {
    var c = b.dataset.invCat, z = b.dataset.invZaino;
    var filtro = c === 'Medicinali' ? 'tutti' : c === 'Carburante' ? 'Oggetto' : FILTRO_CAT[c] || (c ? 'Oggetto,Apparecchio,Droga' : 'tutti');
    sceltaCatalogo(filtro, function (it) {
      if (it.tipo === 'Arma') { var a = armaDaCatalogo(it); a.id = uid(); sistema(p, a, true, z); p.armi.push(a); rifai(); toast(a.nome + ': ' + testoDove(p, a.dove)); return; }
      var o = oggDaCatalogo(it); if (c && FILTRO_CAT[c] == null && c !== 'Oggetti vari') o.cat = c;
      var ok = sistema(p, o, false, z); p.inv.push(o); rifai();
      toast(o.nome + ': ' + testoDove(p, o.dove) + (z && !ok ? ' (nello zaino non c\'era posto)' : ''));
    });
  }; });
}
// sceglie fra gli oggetti che entrano in una casella [P]
function mettiInCasella(p, dove, fatto) {
  var l = tuttiOgg(p).filter(function (x) { return x.o.dove !== dove; }).map(function (x) { return { x: x, mot: motivoDove(p, x.o, x.arma, dove) }; });
  l.sort(function (a, b) { return (a.mot ? 1 : 0) - (b.mot ? 1 : 0); });
  dialogo('<div class="stack"><h2>' + esc(testoDove(p, dove)) + '</h2><div class="lista" style="max-height:55vh;overflow:auto">' + (l.map(function (y, i) { return '<button class="cliccabile" data-mi="' + i + '"' + (y.mot ? ' disabled' : '') + ' style="padding:8px 10px;text-align:left"><b>' + esc(y.x.o.nome || 'senza nome') + '</b> <span class="nota">' + NOMI_TAGLIA[y.x.o.taglia] + ' · ' + esc(testoDove(p, y.x.o.dove)) + (y.mot ? ' · ' + esc(y.mot) : '') + '</span></button>'; }).join('') || '<p class="vuoto">Nessun oggetto.</p>') + '</div><div><button class="btn" id="mi-no">Chiudi</button></div></div>', function () {
    $('#mi-no').onclick = chiudi;
    $$('[data-mi]').forEach(function (b) { b.onclick = function () { l[+b.dataset.mi].x.o.dove = dove; chiudi(); fatto(); }; });
  });
}
// ---------- Zaino (pagina 4): uno o più zaini e borse, con le caselle calcolate dalla taglia
function tabZaino(box) {
  var p = eqInit(pgAttivo()), zaini = SD.catalogo.filter(function (x) { return x.tipo === 'Zaino'; });
  var nonSist = p.inv.filter(function (o) { return o.dove === 'mano'; });
  box.innerHTML = (p.vest.zaini.length ? p.vest.zaini.map(function (z, i) {
    var u = usoZaino(p, z), cap = capZaino(z), perc = cap ? Math.min(100, u.caselle / cap * 100) : 0;
    var l = contenuto(p, 'zaino:' + z.id), armi = l.filter(function (o) { return o.abilita; }), ogg = p.inv.filter(function (o) { return o.dove === 'zaino:' + z.id; });
    return '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:end"><label class="campo" style="flex:1 1 220px"><span>' + esc(nomeZaino(z, i)) + '</span><select data-zt="' + i + '">' + zaini.map(function (x) { return '<option value="' + esc(x.nome) + '"' + (x.nome === z.nome ? ' selected' : '') + '>' + esc(x.nome + ' · ' + x.campi.Caselle + ' caselle · ' + x.campi.Peso + ' kg') + '</option>'; }).join('') + '</select></label><button class="btn picc rischio" data-zvia="' + i + '">Togli zaino</button></div>' +
      '<div class="striscia" style="margin:0"><div><small>Caselle</small><b class="' + (u.caselle > cap ? 'ko' : '') + '">' + fmt(u.caselle) + '/' + cap + '</b></div><div><small>Peso dentro</small><b>' + fmt(u.peso) + ' kg</b></div><div><small>Oggetti</small><b>' + u.n + '</b></div></div>' +
      '<div class="barra"><i style="width:' + perc + '%;background:' + (perc >= 100 ? 'var(--bad)' : perc > 75 ? 'var(--warn)' : 'var(--good)') + '"></i></div>' +
      (armi.length ? '<div class="nota">Armi: ' + armi.map(function (a) { return esc(a.nome); }).join(', ') + ' (si spostano da Equipaggiamento)</div>' : '') +
      tabInv(p, ogg, '', 'zaino:' + z.id) + '</div>';
  }).join('') : '<div class="pann"><p class="vuoto">Nessuno zaino.</p></div>') +
    '<div class="pann stack"><div class="riga" style="align-items:end"><label class="campo" style="flex:1 1 220px"><span>Aggiungi uno zaino o una borsa</span><select id="z-nuovo"><option value="">scegli…</option>' + zaini.map(function (x) { return '<option value="' + esc(x.nome) + '">' + esc(x.nome + ' · ' + x.campi.Caselle + ' caselle') + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="nota">Caselle per oggetto: molto piccolo ¼ · piccolo ½ · medio 1 · grande 2 · molto grande 4; le munizioni contano a confezioni (½ casella l\'una). Prendere dallo zaino: 2 SA. Gli zaini grandi e da spedizione aggiungono 2 caselle [P] esterne.</div>' +
    (nonSist.length ? '<div class="avviso">Addosso, fuori da zaini e tasche: ' + nonSist.map(function (o) { return esc(o.nome || 'senza nome'); }).join(', ') + '.</div>' : '') + '</div>';
  var rifai = function () { var y = window.scrollY; salva(); tabZaino(box); window.scrollTo(0, y); };
  $$('[data-zt]', box).forEach(function (s) { s.onchange = function () {
    var z = p.vest.zaini[+s.dataset.zt]; z.nome = s.value; normalizzaDove(p);
    var u = usoZaino(p, z), cap = capZaino(z); if (u.caselle > cap) toast('Lo zaino nuovo è troppo piccolo: ' + fmt(u.caselle) + ' caselle su ' + cap);
    rifai();
  }; });
  $$('[data-zvia]', box).forEach(function (b) { b.onclick = function () { var z = p.vest.zaini.splice(+b.dataset.zvia, 1)[0]; tuttiOgg(p).forEach(function (x) { if (x.o.dove === 'zaino:' + z.id) x.o.dove = 'mano'; }); normalizzaDove(p); rifai(); toast('Il contenuto è passato addosso'); }; });
  $('#z-nuovo').onchange = function () { if (this.value) { p.vest.zaini.push({ id: uid(), nome: this.value }); rifai(); } };
  legaInv(box, p, null, rifai);
}

// ---------- Condizione: bisogni, fine giornata, Morbo, malattie, irradiazione, dipendenze, ferite, fatica
var FATICA = [['Riposato', '—'], ['Stanco', '-10% test fisici'], ['Affaticato', '-20%, -1 SR'], ['Esausto', '-30% (-10% altri), -1 SA, -1 SR, niente corsa'], ['Sfinito', '-50% (-20% altri), -2 SA, -1 SR, solo camminare'], ['Collasso', 'svieni 1d4 ore']];
var STADI = ['', 'Incubazione: nessun malus', 'Febbre: -10%, -1 SR, Sete doppia, niente recupero', 'Agonia: -30%, -1 SA, Volontà ogni ora'];
function tabCond(box) {
  var p = pgAttivo(), k = kPG(p), mb = M.morbo(p.car.SAL, p.morbo.ore || 0);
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
      '<label><input type="checkbox" id="fg-consuma" checked> Togli le razioni dall\'equipaggiamento</label>' + '<div class="nota">Recupero: +' + r.ps + ' PS e +' + r.pf + ' PF (calcolati sui giorni già segnati e sul riposo ' + esc(p.riposo) + ').</div><div class="riga"><button class="btn prim" id="fg-ok">Applica</button><button class="btn" id="fg-no">Annulla</button></div></div>', function () {
      $('#fg-no').onclick = chiudi;
      $('#fg-ok').onclick = function () {
        var b = p.bisogni;
        b.fame = $('#fg-cibo').checked ? 0 : b.fame + 1; b.sete = $('#fg-acqua').checked ? 0 : b.sete + 1; b.sonno = $('#fg-sonno').checked ? 0 : b.sonno + 1;
        var mancano = [];
        [['fg-cibo', /cibo/i, 0.5], ['fg-acqua', /acqua/i, febbre ? 1 : 0.5]].forEach(function (r) {
          if (!$('#' + r[0]).checked || !$('#fg-consuma').checked) return;
          var o = p.inv.filter(function (x) { return x.cat === 'Viveri' && r[1].test(x.nome) && num(x.qta) > 0 && x.dove !== 'altrove'; })[0];
          if (!o) { mancano.push(r[0] === 'fg-cibo' ? 'cibo' : 'acqua'); return; }
          o.qta = Math.max(0, num(o.qta) - r[2]); if (o.qta <= 0) p.inv = p.inv.filter(function (x) { return x !== o; });
        });
        p.ps = Math.min(k.psMax, p.ps + r.ps); p.pf = Math.min(k.pfMax, p.pf + r.pf);
        if ($('#fg-sonno').checked) { p.fatica.liv = Math.max(0, p.fatica.liv - (p.fatica.sonno || 0)); p.fatica.sonno = 0; }
        salva(); chiudi(); vitali(); ridisegna(); toast('Giornata chiusa: +' + r.ps + ' PS, +' + r.pf + ' PF' + (mancano.length ? ' · nell\'equipaggiamento manca ' + mancano.join(' e ') : ''));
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
  var strisciaLiv = '<div class="pann stack"><h3 class="sez">Avanzamento</h3><div class="liv-striscia">' + Array.apply(null, Array(21)).map(function (_, n) {
    var l = n + 1, x = SD.livelli[l] || SD.livelli[String(l)] || {}, cosa = String(x.ottieni || '').replace(/\s*\+\s*abilit.*$/, '').replace('+1', '+');
    return '<label class="liv' + (l === p.livello ? ' ora' : '') + (l > p.livello ? ' poi' : '') + '"><small>' + l + '°</small><b>' + esc(cosa) + '</b><input type="checkbox" data-preso="' + l + '"' + ((p.presi || {})[l] ? ' checked' : '') + ' aria-label="Preso al ' + l + '° livello"></label>';
  }).join('') + '</div><div class="nota">C = capacità · D = Dote · + = 1 punto a una caratteristica. Ogni livello dal 2° dà anche 1 passo di abilità, +1 PS e i PF della tabella. Spunta quando l\'hai preso.</div></div>';
  box.innerHTML = strisciaLiv + '<div class="pann stack"><div class="riga" style="justify-content:space-between;align-items:center"><h3 class="sez">Capacità <span class="nota">' + p.capacita.length + ' di ' + attese + ' al ' + p.livello + '° livello</span></h3><button class="btn picc" id="cap-agg">+ Capacità</button></div>' +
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
  $$('[data-preso]', box).forEach(function (c) { c.onchange = function () { p.presi = p.presi || {}; p.presi[c.dataset.preso] = c.checked; salva(); }; });
}
// ---------- Storia e note
function tabStoria(box) {
  box.innerHTML = '<div class="pann stack">' + campo('Dov\'eri quando è iniziata l\'epidemia?', 'storia.dove', { area: true }) + campo('Chi hai perso?', 'storia.perso', { area: true }) + campo('Cosa cerchi?', 'storia.cerca', { area: true }) + campo('Aspetto e segni particolari', 'storia.aspetto', { area: true }) + '</div>' +
    '<div class="pann stack">' + campo('Note e compagni: debiti, accordi, luoghi saccheggiati, contatti', 'note', { area: true }) + '</div>';
  legaCampi(box);
}
