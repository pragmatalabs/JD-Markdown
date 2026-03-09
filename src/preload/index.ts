import { contextBridge, ipcRenderer } from 'electron'

export interface ElectronAPI {
  openFolderDialog: () => Promise<string | null>
  saveFileDialog: () => Promise<string | null>
  readDirectory: (dirPath: string) => Promise<any[]>
  readFile: (filePath: string) => Promise<string>
  writeFile: (filePath: string, content: string) => Promise<void>
  createFile: (dirPath: string, name: string) => Promise<string>
  createDirectory: (dirPath: string, name: string) => Promise<string>
  deleteFile: (filePath: string) => Promise<void>
  renameFile: (oldPath: string, newPath: string) => Promise<void>
  onFileChanged: (callback: (data: { event: string; path: string }) => void) => () => void
  onMenuAction: (callback: (action: string) => void) => () => void
}

const api: ElectronAPI = {
  openFolderDialog: () => ipcRenderer.invoke('dialog:openFolder'),
  saveFileDialog: () => ipcRenderer.invoke('dialog:saveFile'),
  readDirectory: (dirPath: string) => ipcRenderer.invoke('fs:readDirectory', dirPath),
  readFile: (filePath: string) => ipcRenderer.invoke('fs:readFile', filePath),
  writeFile: (filePath: string, content: string) =>
    ipcRenderer.invoke('fs:writeFile', filePath, content),
  createFile: (dirPath: string, name: string) =>
    ipcRenderer.invoke('fs:createFile', dirPath, name),
  createDirectory: (dirPath: string, name: string) =>
    ipcRenderer.invoke('fs:createDirectory', dirPath, name),
  deleteFile: (filePath: string) => ipcRenderer.invoke('fs:deleteFile', filePath),
  renameFile: (oldPath: string, newPath: string) =>
    ipcRenderer.invoke('fs:renameFile', oldPath, newPath),
  onFileChanged: (callback) => {
    const handler = (_: Electron.IpcRendererEvent, data: { event: string; path: string }) =>
      callback(data)
    ipcRenderer.on('fs:fileChanged', handler)
    return () => {
      ipcRenderer.removeListener('fs:fileChanged', handler)
    }
  },
  onMenuAction: (callback) => {
    const handler = (_: Electron.IpcRendererEvent, action: string) => callback(action)
    ipcRenderer.on('menu:action', handler)
    return () => {
      ipcRenderer.removeListener('menu:action', handler)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
