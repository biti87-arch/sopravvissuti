// Sopravvissuti per Windows: finestra principale + finestra "tavolo" con l'ordine dei turni
// (sempre in primo piano, spostabile su un altro schermo, ridimensionabile, girabile di 90°/180°/270°).
const { app, BrowserWindow, shell, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const pos = require('./tv_posizione');
let principale = null, tavolo = null, stato = { bounds: null, bloccata: false, rot: 0 }, salvaT = null, ultimo = '';

function finestra() {
  principale = new BrowserWindow({
    width: 1200, height: 860, minWidth: 380, minHeight: 500,
    title: 'Sopravvissuti', icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true, backgroundColor: '#E9EBE4',
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') }
  });
  principale.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  principale.loadFile(path.join(__dirname, 'www', 'index.html'));
  // chiudendo la finestra principale si chiude anche il tavolo e l'app esce
  principale.on('closed', () => { principale = null; app.quit(); });
}

const file = () => path.join(app.getPath('userData'), 'tavolo.json');
function leggi() { try { const x = JSON.parse(fs.readFileSync(file(), 'utf8')); return { bounds: x.bounds || null, bloccata: !!x.bloccata, rot: pos.rotOk(x.rot) }; } catch (e) { return { bounds: null, bloccata: false, rot: 0 }; } }
function scrivi() {
  clearTimeout(salvaT);
  salvaT = setTimeout(() => { try { const f = file(), tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(stato, null, 1)); fs.renameSync(tmp, f); } catch (e) { /* facoltativo */ } }, 500);
}
const schermi = () => screen.getAllDisplays().map(d => ({ id: d.id, area: d.workArea }));
function invia() { if (tavolo && !tavolo.isDestroyed()) tavolo.webContents.send('tavolo:impostazioni', { rot: stato.rot, bloccata: stato.bloccata, schermi: screen.getAllDisplays().length }); }

function creaTavolo() {
  stato = leggi();
  const b = pos.iniziale(stato.bounds, schermi(), screen.getPrimaryDisplay().workArea), [mw, mh] = pos.minimo(stato.rot);
  tavolo = new BrowserWindow({
    ...b, minWidth: mw, minHeight: mh, show: false, frame: false, skipTaskbar: true, alwaysOnTop: true,
    resizable: !stato.bloccata, movable: !stato.bloccata, minimizable: false, maximizable: false, fullscreenable: false,
    title: 'Sopravvissuti - Turni', backgroundColor: '#141611', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload_tavolo.js') }
  });
  tavolo.setAlwaysOnTop(true, 'screen-saver'); // resta sopra anche ai programmi a schermo intero
  tavolo.loadFile(path.join(__dirname, 'tavolo.html'));
  tavolo.webContents.on('did-finish-load', () => { invia(); if (ultimo) tavolo.webContents.send('tavolo:contenuto', ultimo); });
  const ricorda = () => { if (tavolo && !tavolo.isDestroyed()) { stato.bounds = tavolo.getBounds(); scrivi(); } };
  tavolo.on('moved', ricorda); tavolo.on('resized', ricorda);
  tavolo.on('close', e => { if (principale) { e.preventDefault(); tavolo.hide(); avvisaChiuso(); } });
}
function avvisaChiuso() { if (principale) principale.webContents.send('tavolo:chiuso'); }
function sblocca(fn) { const era = stato.bloccata; if (era) { tavolo.setMovable(true); tavolo.setResizable(true); } fn(); if (era) { tavolo.setMovable(false); tavolo.setResizable(false); } }

app.whenReady().then(() => {
  ipcMain.on('tavolo:stato', (e, s) => {
    if (!tavolo || tavolo.isDestroyed()) return;
    ultimo = String(s.html || '');
    tavolo.webContents.send('tavolo:contenuto', ultimo);
    if (s.visibile && !tavolo.isVisible()) { tavolo.showInactive(); tavolo.setAlwaysOnTop(true, 'screen-saver'); }
    else if (!s.visibile && tavolo.isVisible()) tavolo.hide();
  });
  ipcMain.handle('tavolo:comando', (e, c) => {
    if (!tavolo) return { errore: 'finestra non disponibile' };
    const d = screen.getDisplayMatching(tavolo.getBounds());
    if (c === 'ruota') {
      stato.rot = pos.dopo(stato.rot);
      const [mw, mh] = pos.minimo(stato.rot); tavolo.setMinimumSize(mw, mh);
      sblocca(() => tavolo.setBounds(pos.ruota(tavolo.getBounds(), d.workArea)));
    } else if (c === 'blocca' || c === 'sblocca') {
      stato.bloccata = c === 'blocca'; tavolo.setMovable(!stato.bloccata); tavolo.setResizable(!stato.bloccata);
    } else if (c === 'sposta') {
      const r = pos.sposta(tavolo.getBounds(), schermi(), d.id);
      if (!r) return { errore: 'C\'è un solo schermo collegato' };
      sblocca(() => tavolo.setBounds(r.bounds));
    } else if (c === 'ripristina') {
      stato.bloccata = false; stato.rot = 0; tavolo.setMovable(true); tavolo.setResizable(true);
      const [mw, mh] = pos.minimo(0); tavolo.setMinimumSize(mw, mh); tavolo.setBounds(pos.predefinita(d.workArea));
    } else if (c === 'nascondi') { tavolo.hide(); avvisaChiuso(); }
    stato.bounds = tavolo.getBounds(); scrivi(); invia();
    return { ok: true, rot: stato.rot };
  });
  finestra();
  creaTavolo();
});
app.on('window-all-closed', () => app.quit());
