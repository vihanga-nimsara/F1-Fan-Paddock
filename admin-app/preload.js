"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  getConfig: () => ipcRenderer.invoke("config:get"),
  saveConfig: (cfg) => ipcRenderer.invoke("config:save", cfg),
  login: (creds) => ipcRenderer.invoke("auth:login", creds),
  authStatus: () => ipcRenderer.invoke("auth:status"),
  logout: () => ipcRenderer.invoke("auth:logout"),
  listPosts: () => ipcRenderer.invoke("posts:list"),
  savePost: (post) => ipcRenderer.invoke("posts:save", post),
  deletePost: (id) => ipcRenderer.invoke("posts:delete", id),
  pickImage: () => ipcRenderer.invoke("image:pick"),
  uploadImage: (payload) => ipcRenderer.invoke("image:upload", payload),
  openExternal: (url) => ipcRenderer.invoke("shell:open", url),
  windowControl: (action) => ipcRenderer.invoke("window:control", action),
});
