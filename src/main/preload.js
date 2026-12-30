'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const on = (channel, callback) => ipcRenderer.on(channel, (_event, value) => callback(value));

contextBridge.exposeInMainWorld('desktop', {
  setPinned: (value) => ipcRenderer.send('window:pin', Boolean(value)),
  setOpacity: (value) => ipcRenderer.send('window:opacity', Number(value)),
  setSize: (percent) => ipcRenderer.send('window:size', Number(percent)),
  moveToCorner: (corner) => ipcRenderer.send('window:corner', String(corner)),
  grip: (corner) => ipcRenderer.send('window:grip', corner),
  gripMove: () => ipcRenderer.send('window:grip-move'),
  onSize: (callback) => on('window:size', callback),
  hideToTray: () => ipcRenderer.send('window:hide'),
  quit: () => ipcRenderer.send('app:quit'),
  reportMuted: (value) => ipcRenderer.send('audio:muted', Boolean(value)),
  pickMusic: () => ipcRenderer.invoke('music:pick'),
  update: {
    version: ipcRenderer.sendSync('app:version'),
    check: (quiet) => ipcRenderer.send('update:check', Boolean(quiet)),
    install: (version) => ipcRenderer.send('update:install', String(version)),
    onState: (callback) => on('update:state', callback)
  },
  onSetMuted: (callback) => on('audio:set-muted', callback),
  onSetPinned: (callback) => on('window:set-pinned', callback),
  onVisibility: (callback) => on('window:visibility', callback)
});
