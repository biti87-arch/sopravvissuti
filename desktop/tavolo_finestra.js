// Finestra del tavolo (Electron): mostra l'HTML che arriva dalla pagina principale, con la stessa impaginazione del riquadro.
const box = document.getElementById('box'), giro = document.getElementById('giro'), F = window.finestraTavolo;
document.getElementById('css').textContent = Tavolo.CSS;
let rot = 0;
const adatta = () => Tavolo.adattaTavolo(box, rot);
F.suContenuto(h => { if (giro.innerHTML !== h) { giro.innerHTML = h; adatta(); } });
F.suImpostazioni(x => {
  rot = x.rot || 0; document.body.classList.toggle('bloccata', !!x.bloccata);
  document.getElementById('b-blocca').textContent = x.bloccata ? 'Sblocca' : 'Blocca';
  document.getElementById('b-sposta').hidden = x.schermi < 2;
  adatta();
});
function avviso(t) { const a = document.getElementById('avviso'); a.textContent = t; a.hidden = false; setTimeout(() => { a.hidden = true; }, 2500); }
const cmd = c => F.comando(c).then(r => { if (r && r.errore) avviso(r.errore); });
document.getElementById('b-ruota').onclick = () => cmd('ruota');
document.getElementById('b-sposta').onclick = () => cmd('sposta');
document.getElementById('b-blocca').onclick = () => cmd(document.body.classList.contains('bloccata') ? 'sblocca' : 'blocca');
document.getElementById('b-ripristina').onclick = () => cmd('ripristina');
document.getElementById('b-nascondi').onclick = () => cmd('nascondi');
window.addEventListener('resize', adatta);
if (document.fonts) document.fonts.ready.then(adatta);
