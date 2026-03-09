import { useRef, useState, useCallback } from 'react'
import { useFile } from '@/context/FileContext'
import Toolbar from './Toolbar'
import FileTree from '../sidebar/FileTree'
import MarkdownEditor from '../editor/MarkdownEditor'
import MarkdownPreview from '../preview/MarkdownPreview'
import WysiwygEditor from '../wysiwyg/WysiwygEditor'

export default function AppLayout() {
  const { sidebarVisible, previewVisible, rootPath, currentFile, viewMode } = useFile()
  const [sidebarWidth, setSidebarWidth] = useState(260)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef<'sidebar' | null>(null)

  const handleMouseDown = useCallback((pane: 'sidebar') => {
    dragging.current = pane
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current || !dragging.current) return
      const rect = containerRef.current.getBoundingClientRect()
      if (dragging.current === 'sidebar') {
        const newWidth = Math.max(180, Math.min(500, e.clientX - rect.left))
        setSidebarWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      dragging.current = null
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [])

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <Toolbar />
      <div ref={containerRef} className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {sidebarVisible && (
          <>
            <aside
              className="flex-shrink-0 border-r border-gray-200 dark:border-gray-800 overflow-y-auto bg-gray-50 dark:bg-gray-900"
              style={{ width: sidebarWidth }}
            >
              <FileTree />
            </aside>
            <div
              className="resize-handle"
              onMouseDown={() => handleMouseDown('sidebar')}
            />
          </>
        )}

        {/* Main content area */}
        {currentFile ? (
          viewMode === 'split' ? (
            <>
              {/* Split view: CodeMirror editor + preview */}
              <div className="flex-1 min-w-0 overflow-hidden">
                <MarkdownEditor />
              </div>
              {previewVisible && (
                <>
                  <div className="w-px bg-gray-200 dark:bg-gray-800 flex-shrink-0" />
                  <div className="flex-1 min-w-0 overflow-y-auto p-6">
                    <MarkdownPreview />
                  </div>
                </>
              )}
            </>
          ) : (
            /* WYSIWYG view: single rich text editor pane */
            <div className="flex-1 min-w-0 overflow-hidden">
              <WysiwygEditor />
            </div>
          )
        ) : (
          /* No file selected */
          <div className="flex-1 min-w-0 flex items-center justify-center text-gray-400 dark:text-gray-600">
            <div className="text-center">
              <p className="text-lg mb-2">
                {rootPath ? 'Select a file to start editing' : 'Open a folder to get started'}
              </p>
              <p className="text-sm">
                {rootPath ? 'Click a .md file in the sidebar' : 'Use File → Open Folder or ⌘O'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
