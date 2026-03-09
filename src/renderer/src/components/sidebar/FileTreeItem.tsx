import { useState } from 'react'
import { ChevronRight, ChevronDown, FileText, Folder, FolderOpen, Trash2 } from 'lucide-react'
import { useFile } from '@/context/FileContext'

interface FileTreeItemProps {
  node: FileNode
  depth: number
}

export default function FileTreeItem({ node, depth }: FileTreeItemProps) {
  const [expanded, setExpanded] = useState(depth === 0)
  const [showActions, setShowActions] = useState(false)
  const { currentFile, openFile, deleteFileFromTree } = useFile()

  const isActive = currentFile === node.path
  const paddingLeft = 12 + depth * 16

  const handleClick = () => {
    if (node.type === 'directory') {
      setExpanded(!expanded)
    } else {
      openFile(node.path)
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm(`Delete "${node.name}"?`)) {
      deleteFileFromTree(node.path)
    }
  }

  return (
    <div>
      <div
        className={`flex items-center py-1 px-2 cursor-pointer text-sm transition-colors group
          ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
        style={{ paddingLeft }}
        onClick={handleClick}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        {node.type === 'directory' ? (
          <>
            {expanded ? (
              <ChevronDown size={14} className="mr-1 flex-shrink-0 text-gray-400" />
            ) : (
              <ChevronRight size={14} className="mr-1 flex-shrink-0 text-gray-400" />
            )}
            {expanded ? (
              <FolderOpen size={15} className="mr-1.5 flex-shrink-0 text-yellow-500" />
            ) : (
              <Folder size={15} className="mr-1.5 flex-shrink-0 text-yellow-500" />
            )}
          </>
        ) : (
          <>
            <span className="w-[14px] mr-1 flex-shrink-0" />
            <FileText size={15} className="mr-1.5 flex-shrink-0 text-gray-400" />
          </>
        )}
        <span className="truncate flex-1">{node.name}</span>
        {showActions && node.type === 'file' && (
          <button
            onClick={handleDelete}
            className="ml-1 p-0.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-colors"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
      {node.type === 'directory' && expanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeItem key={child.path} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
