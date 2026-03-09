import { useState } from 'react'
import { useFile } from '@/context/FileContext'
import FileTreeItem from './FileTreeItem'
import { FolderOpen } from 'lucide-react'

export default function FileTree() {
  const { fileTree, rootPath, openFolder } = useFile()

  if (!rootPath) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-4 text-gray-400 dark:text-gray-600">
        <FolderOpen size={40} className="mb-3 opacity-50" />
        <p className="text-sm text-center mb-3">No folder open</p>
        <button
          onClick={openFolder}
          className="text-sm px-3 py-1.5 rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors"
        >
          Open Folder
        </button>
      </div>
    )
  }

  const folderName = rootPath.split('/').pop() || rootPath

  return (
    <div className="py-2">
      <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 truncate">
        {folderName}
      </div>
      <div className="mt-1">
        {fileTree.map((node) => (
          <FileTreeItem key={node.path} node={node} depth={0} />
        ))}
        {fileTree.length === 0 && (
          <p className="px-3 py-2 text-xs text-gray-400 dark:text-gray-600">
            No markdown files found
          </p>
        )}
      </div>
    </div>
  )
}
