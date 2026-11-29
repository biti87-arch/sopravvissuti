// Vista tavolo dell'iniziativa: la stessa impaginazione per la finestra di Windows, il riquadro mobile e lo schermo intero.
// Ai giocatori non mostra mai PF o PR delle creature: solo lo stato a parole. build.py la copia anche in www/tavolo.js.
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function statoParole(x) {
    if (x.stato === 'distrutto') return ['distrutto', 'morto'];
    if (x.stato === 'solo testa') return ['a pezzi', 'grave'];
    if (x.stato === 'a terra') return ['a terra', 'grave'];
    if (x.tipo === 'pg' || !x.pfMax) return ['', ''];
    var r = x.pf / x.pfMax;
    return r >= 1 ? ['illeso', 'ok'] : r > 0.5 ? ['ferito', 'ferito'] : ['ferito gravemente', 'grave'];
  }

  function htmlTavolo(sc) {
    var l = sc.lista || [], att = sc.round > 0 ? sc.turno : -1;
    if (!l.length) return '<div class="tv-vuoto">In attesa dello scontro</div>';
    var succ = -1;
    if (att >= 0) for (var k = 1; k <= l.length; k++) { var j = (att + k) % l.length; if (l[j].stato !== 'distrutto') { succ = j; break; } }
    var testa = sc.round > 0
      ? '<div class="tv-testa"><div class="tv-round"><small>Round</small><b>' + sc.round + '</b></div><div class="tv-ora"><small>Tocca a</small><b>' + esc(att >= 0 ? l[att].nome : '') + '</b>' +
        (succ >= 0 && succ !== att ? '<span>poi ' + esc(l[succ].nome) + '</span>' : '') + '</div></div>'
      : '<div class="tv-testa"><div class="tv-ora"><small>Iniziativa</small><b>Tirate i dadi</b></div></div>';
    var righe = l.map(function (x, i) {
      var s = statoParole(x);
      return '<li class="tv-riga' + (i === att ? ' tv-att' : '') + (x.tipo === 'pg' ? ' tv-pg' : '') + (s[1] === 'morto' ? ' tv-morto' : '') + '">' +
        '<span class="tv-n">' + (x.punteggio != null ? x.punteggio : '') + '</span><span class="tv-nome">' + esc(x.nome) + '</span>' +
        (s[0] ? '<span class="tv-stato tv-' + s[1] + '">' + s[0] + '</span>' : '<span></span>') + '</li>';
    }).join('');
    return '<div class="tv">' + testa + '<ol class="tv-lista">' + righe + '</ol></div>';
  }

  var CSS = [
    '.tv-box{position:relative;overflow:hidden;background:#141611;color:#E6E9DF;font-family:"IBM Plex Sans",system-ui,sans-serif;container-type:size}',
    '.tv-giro{position:absolute;left:50%;top:50%;transform-origin:50% 50%}',
    '.tv{height:100%;display:flex;flex-direction:column;gap:.5em;padding:.7em .8em;box-sizing:border-box;background:radial-gradient(120% 80% at 0% 0%,#232A1C 0%,#141611 60%);font-size:var(--tvu,16px)}',
    '.tv-testa{display:flex;gap:.7em;align-items:stretch}',
    '.tv-round{background:#E8814F;color:#1A0E07;border-radius:.3em;padding:.15em .6em;text-align:center;display:flex;flex-direction:column;justify-content:center}',
    '.tv-round small,.tv-ora small{font-size:.55em;letter-spacing:.18em;text-transform:uppercase;font-weight:600;display:block}',
    '.tv-round b{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-size:2em;line-height:1}',
    '.tv-ora{flex:1;min-width:0;border-bottom:2px solid #E8814F;padding-bottom:.15em}',
    '.tv-ora small{color:#E8814F}',
    '.tv-ora b{display:block;font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-size:1.9em;line-height:1.05;text-transform:uppercase;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.tv-ora span{font-size:.75em;color:#9AA391}',
    '.tv-lista{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.18em;flex:1;min-height:0;overflow:hidden}',
    '.tv-riga{display:grid;grid-template-columns:2.2em minmax(0,1fr) auto;align-items:center;gap:.5em;padding:.2em .5em;border-radius:.25em;background:rgba(255,255,255,.04)}',
    '.tv-n{font-family:"IBM Plex Mono",monospace;color:#9AA391;text-align:right;font-variant-numeric:tabular-nums}',
    '.tv-nome{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.tv-pg .tv-nome{color:#C9DAA6}',
    '.tv-att{background:#E8814F;color:#1A0E07}.tv-att .tv-n{color:#1A0E07}.tv-att .tv-nome{color:#1A0E07}',
    '.tv-stato{font-size:.7em;font-weight:600;text-transform:uppercase;letter-spacing:.08em;padding:.1em .45em;border-radius:.2em;border:1px solid currentColor}',
    '.tv-ok{color:#7CC48C}.tv-ferito{color:#E6AE5A}.tv-grave{color:#FF7A6E}.tv-morto{color:#8F8A7E}',
    '.tv-att .tv-stato{color:#1A0E07}',
    '.tv-riga.tv-morto{opacity:.45}.tv-riga.tv-morto .tv-nome{text-decoration:line-through}',
    '.tv-vuoto{height:100%;display:flex;align-items:center;justify-content:center;font-family:"Barlow Condensed",sans-serif;font-size:var(--tvu,16px);text-transform:uppercase;letter-spacing:.1em;color:#9AA391;background:#141611}'
  ].join('\n');

  // Gira (0/90/180/270) e adatta la dimensione del testo al riquadro e al numero di righe
  function adattaTavolo(box, rot) {
    var g = box.querySelector('.tv-giro'); if (!g) return;
    rot = rot || 0;
    var W = box.clientWidth, H = box.clientHeight, w = rot % 180 ? H : W, h = rot % 180 ? W : H;
    g.style.width = w + 'px'; g.style.height = h + 'px';
    g.style.transform = 'translate(-50%,-50%) rotate(' + rot + 'deg)';
    var n = g.querySelectorAll('.tv-riga').length || 4;
    var u = Math.max(9, Math.min(w / 18, h / (n * 2.2 + 7.2), 48));
    g.style.setProperty('--tvu', u.toFixed(1) + 'px');
  }

  var T = { htmlTavolo: htmlTavolo, CSS: CSS, adattaTavolo: adattaTavolo, statoParole: statoParole };
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else root.Tavolo = T;
})(this);
