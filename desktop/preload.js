// Ponte fra la pagina principale e la finestra del tavolo: la pagina manda solo l'HTML già impaginato (mai PF delle creature).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('sopravvissutiDesktop', {
  tavolo: {
    stato: s => ipcRenderer.send('tavolo:stato', s),
    comando: c => ipcRenderer.invoke('tavolo:comando', c),
    suChiuso: f => ipcRenderer.on('tavolo:chiuso', () => f()),
  },
});
