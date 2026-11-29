// Ponte della finestra del tavolo: riceve il contenuto e le impostazioni, manda i comandi della barra.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('finestraTavolo', {
  suContenuto: f => ipcRenderer.on('tavolo:contenuto', (e, h) => f(h)),
  suImpostazioni: f => ipcRenderer.on('tavolo:impostazioni', (e, x) => f(x)),
  comando: c => ipcRenderer.invoke('tavolo:comando', c),
});
