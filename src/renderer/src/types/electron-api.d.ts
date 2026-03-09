interface FileNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileNode[]
}

interface ElectronAPI {
  openFolderDialog: () => Promise<string | null>
  saveFileDialog: () => Promise<string | null>
  readDirectory: (dirPath: string) => Promise<FileNode[]>
  readFile: (filePath: string) => Promise<string>
  writeFile: (filePath: string, content: string) => Promise<void>
  createFile: (dirPath: string, name: string) => Promise<string>
  createDirectory: (dirPath: string, name: string) => Promise<string>
  deleteFile: (filePath: string) => Promise<void>
  renameFile: (oldPath: string, newPath: string) => Promise<void>
  onFileChanged: (callback: (data: { event: string; path: string }) => void) => () => void
  onMenuAction: (callback: (action: string) => void) => () => void
}

interface Window {
  api: ElectronAPI
}
