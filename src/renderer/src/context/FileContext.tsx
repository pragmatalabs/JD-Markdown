import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react'

export type ViewMode = 'split' | 'wysiwyg'

interface FileContextValue {
  rootPath: string | null
  currentFile: string | null
  content: string
  isDirty: boolean
  fileTree: FileNode[]
  sidebarVisible: boolean
  previewVisible: boolean
  viewMode: ViewMode
  openFolder: () => Promise<void>
  openFile: (filePath: string) => Promise<void>
  setContent: (content: string) => void
  saveFile: () => Promise<void>
  saveFileAs: () => Promise<void>
  refreshTree: () => Promise<void>
  toggleSidebar: () => void
  togglePreview: () => void
  setViewMode: (mode: ViewMode) => void
  createNewFile: (dirPath: string, name: string) => Promise<void>
  deleteFileFromTree: (filePath: string) => Promise<void>
}

const FileContext = createContext<FileContextValue>({} as FileContextValue)

export function FileProvider({ children }: { children: ReactNode }) {
  const [rootPath, setRootPath] = useState<string | null>(null)
  const [currentFile, setCurrentFile] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [savedContent, setSavedContent] = useState('')
  const [fileTree, setFileTree] = useState<FileNode[]>([])
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [previewVisible, setPreviewVisible] = useState(true)
  const [viewMode, setViewModeState] = useState<ViewMode>(() => {
    const stored = localStorage.getItem('md-editor-view-mode')
    return (stored as ViewMode) || 'split'
  })

  const isDirty = content !== savedContent

  const setViewMode = useCallback((mode: ViewMode) => {
    setViewModeState(mode)
    localStorage.setItem('md-editor-view-mode', mode)
  }, [])

  const refreshTree = useCallback(async () => {
    if (!rootPath) return
    try {
      const tree = await window.api.readDirectory(rootPath)
      setFileTree(tree)
    } catch (err) {
      console.error('Failed to read directory:', err)
    }
  }, [rootPath])

  const openFolder = useCallback(async () => {
    const path = await window.api.openFolderDialog()
    if (path) {
      setRootPath(path)
      setCurrentFile(null)
      setContent('')
      setSavedContent('')
    }
  }, [])

  const openFile = useCallback(async (filePath: string) => {
    try {
      const fileContent = await window.api.readFile(filePath)
      setCurrentFile(filePath)
      setContent(fileContent)
      setSavedContent(fileContent)
    } catch (err) {
      console.error('Failed to read file:', err)
    }
  }, [])

  const saveFile = useCallback(async () => {
    if (!currentFile) return
    try {
      await window.api.writeFile(currentFile, content)
      setSavedContent(content)
    } catch (err) {
      console.error('Failed to save file:', err)
    }
  }, [currentFile, content])

  const saveFileAs = useCallback(async () => {
    try {
      const newPath = await window.api.saveFileDialog()
      if (!newPath) return
      await window.api.writeFile(newPath, content)
      setCurrentFile(newPath)
      setSavedContent(content)
      await refreshTree()
    } catch (err) {
      console.error('Failed to save file as:', err)
    }
  }, [content, refreshTree])

  const createNewFile = useCallback(
    async (dirPath: string, name: string) => {
      try {
        const newPath = await window.api.createFile(dirPath, name)
        await refreshTree()
        await openFile(newPath)
      } catch (err) {
        console.error('Failed to create file:', err)
      }
    },
    [refreshTree, openFile]
  )

  const deleteFileFromTree = useCallback(
    async (filePath: string) => {
      try {
        await window.api.deleteFile(filePath)
        if (currentFile === filePath) {
          setCurrentFile(null)
          setContent('')
          setSavedContent('')
        }
        await refreshTree()
      } catch (err) {
        console.error('Failed to delete file:', err)
      }
    },
    [currentFile, refreshTree]
  )

  const toggleSidebar = useCallback(() => setSidebarVisible((v) => !v), [])
  const togglePreview = useCallback(() => setPreviewVisible((v) => !v), [])

  // Load tree when rootPath changes
  useEffect(() => {
    if (rootPath) {
      refreshTree()
    }
  }, [rootPath, refreshTree])

  // Watch for file system changes
  useEffect(() => {
    const unsubscribe = window.api.onFileChanged(({ event, path }) => {
      if (event === 'change' && path === currentFile) {
        window.api.readFile(path).then((newContent) => {
          setContent(newContent)
          setSavedContent(newContent)
        })
      }
      refreshTree()
    })
    return unsubscribe
  }, [currentFile, refreshTree])

  // Listen for menu actions
  useEffect(() => {
    const unsubscribe = window.api.onMenuAction((action) => {
      switch (action) {
        case 'open-folder':
          openFolder()
          break
        case 'save':
          saveFile()
          break
        case 'save-as':
          saveFileAs()
          break
        case 'toggle-sidebar':
          toggleSidebar()
          break
        case 'toggle-preview':
          togglePreview()
          break
        case 'new-file':
          if (rootPath) {
            const name = prompt('File name:')
            if (name) createNewFile(rootPath, name)
          }
          break
        case 'set-view-split':
          setViewMode('split')
          break
        case 'set-view-wysiwyg':
          setViewMode('wysiwyg')
          break
      }
    })
    return unsubscribe
  }, [openFolder, saveFile, saveFileAs, toggleSidebar, togglePreview, rootPath, createNewFile, setViewMode])

  // Auto-save with debounce
  useEffect(() => {
    if (!isDirty || !currentFile) return
    const timer = setTimeout(() => {
      window.api.writeFile(currentFile, content).then(() => {
        setSavedContent(content)
      })
    }, 2000)
    return () => clearTimeout(timer)
  }, [content, currentFile, isDirty])

  return (
    <FileContext.Provider
      value={{
        rootPath,
        currentFile,
        content,
        isDirty,
        fileTree,
        sidebarVisible,
        previewVisible,
        viewMode,
        openFolder,
        openFile,
        setContent,
        saveFile,
        saveFileAs,
        refreshTree,
        toggleSidebar,
        togglePreview,
        setViewMode,
        createNewFile,
        deleteFileFromTree
      }}
    >
      {children}
    </FileContext.Provider>
  )
}

export function useFile() {
  return useContext(FileContext)
}
