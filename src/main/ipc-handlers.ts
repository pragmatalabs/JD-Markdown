import { ipcMain, dialog, BrowserWindow } from 'electron'
import { FileService } from './file-service'

export function registerIpcHandlers(fileService: FileService): void {
  ipcMain.handle('dialog:openFolder', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('dialog:saveFile', async () => {
    const result = await dialog.showSaveDialog({
      filters: [{ name: 'Markdown', extensions: ['md'] }]
    })
    return result.canceled ? null : result.filePath
  })

  ipcMain.handle('fs:readDirectory', async (_event, dirPath: string) => {
    return fileService.readDirectory(dirPath)
  })

  ipcMain.handle('fs:readFile', async (_event, filePath: string) => {
    return fileService.readFileContent(filePath)
  })

  ipcMain.handle('fs:writeFile', async (_event, filePath: string, content: string) => {
    return fileService.writeFileContent(filePath, content)
  })

  ipcMain.handle('fs:createFile', async (_event, dirPath: string, name: string) => {
    return fileService.createFile(dirPath, name)
  })

  ipcMain.handle('fs:createDirectory', async (_event, dirPath: string, name: string) => {
    return fileService.createDirectory(dirPath, name)
  })

  ipcMain.handle('fs:deleteFile', async (_event, filePath: string) => {
    return fileService.deleteFile(filePath)
  })

  ipcMain.handle('fs:renameFile', async (_event, oldPath: string, newPath: string) => {
    return fileService.renameFile(oldPath, newPath)
  })
}

export function setupFileWatcher(
  fileService: FileService,
  mainWindow: BrowserWindow,
  dirPath: string
): void {
  fileService.watchDirectory(dirPath, (event, path) => {
    mainWindow.webContents.send('fs:fileChanged', { event, path })
  })
}
