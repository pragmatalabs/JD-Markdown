import {
  FolderOpen,
  Sun,
  Moon,
  PanelLeft,
  PanelRight,
  FilePlus,
  Circle,
  Columns2,
  PenLine
} from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useFile } from '@/context/FileContext'

export default function Toolbar() {
  const { isDark, toggleTheme } = useTheme()
  const {
    currentFile,
    isDirty,
    rootPath,
    sidebarVisible,
    previewVisible,
    viewMode,
    openFolder,
    toggleSidebar,
    togglePreview,
    setViewMode,
    saveFile,
    createNewFile
  } = useFile()

  const fileName = currentFile?.split('/').pop() || 'Julian Own Markdown Editor'

  const handleNewFile = () => {
    if (!rootPath) return
    const name = prompt('New file name:')
    if (name) createNewFile(rootPath, name)
  }

  return (
    <header className="h-12 flex items-center px-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 app-region-drag flex-shrink-0">
      {/* Left spacer for traffic lights */}
      <div className="w-16 flex-shrink-0" />

      {/* Left controls */}
      <div className="flex items-center gap-1 app-region-no-drag">
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          title="Toggle Sidebar (⌘B)"
        >
          <PanelLeft size={18} />
        </button>
        <button
          onClick={openFolder}
          className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          title="Open Folder (⌘O)"
        >
          <FolderOpen size={18} />
        </button>
        {rootPath && (
          <button
            onClick={handleNewFile}
            className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="New File (⌘N)"
          >
            <FilePlus size={18} />
          </button>
        )}
      </div>

      {/* Center: filename */}
      <div className="flex-1 text-center text-sm font-medium truncate px-4 flex items-center justify-center gap-2">
        <span className="truncate">{fileName}</span>
        {isDirty && (
          <Circle size={8} fill="currentColor" className="text-orange-500 flex-shrink-0" />
        )}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-1 app-region-no-drag">
        {/* View mode toggle */}
        {currentFile && (
          <div className="flex items-center bg-gray-200 dark:bg-gray-800 rounded-lg p-0.5 mr-1">
            <button
              onClick={() => setViewMode('split')}
              className={`p-1 rounded-md transition-colors ${
                viewMode === 'split'
                  ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
              title="Split View (⌘1)"
            >
              <Columns2 size={16} />
            </button>
            <button
              onClick={() => setViewMode('wysiwyg')}
              className={`p-1 rounded-md transition-colors ${
                viewMode === 'wysiwyg'
                  ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
              title="WYSIWYG View (⌘2)"
            >
              <PenLine size={16} />
            </button>
          </div>
        )}

        {/* Toggle Preview - only in split mode */}
        {currentFile && viewMode === 'split' && (
          <button
            onClick={togglePreview}
            className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="Toggle Preview (⌘⇧P)"
          >
            <PanelRight size={18} />
          </button>
        )}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          title="Toggle Theme (⌘⇧T)"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  )
}
