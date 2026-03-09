import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Editor } from '@tiptap/react'
import { Grid3X3 } from 'lucide-react'
import ToolbarButton from './ToolbarButton'

const MAX_ROWS = 8
const MAX_COLS = 8

interface TableGridSelectorProps {
  editor: Editor
}

export default function TableGridSelector({ editor }: TableGridSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [hoveredRow, setHoveredRow] = useState(0)
  const [hoveredCol, setHoveredCol] = useState(0)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const drawerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLDivElement>(null)

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    const dropdownWidth = 200
    let left = rect.left
    if (left + dropdownWidth > window.innerWidth - 8) {
      left = window.innerWidth - dropdownWidth - 8
    }
    setPosition({
      top: rect.bottom + 4,
      left
    })
  }, [])

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        drawerRef.current &&
        !drawerRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen])

  const handleToggle = () => {
    if (!isOpen) {
      updatePosition()
      setHoveredRow(0)
      setHoveredCol(0)
    }
    setIsOpen(!isOpen)
  }

  const insertTable = (rows: number, cols: number) => {
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run()
    setIsOpen(false)
  }

  const dropdown = isOpen
    ? createPortal(
        <div
          ref={drawerRef}
          className="fixed z-[9999] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-2xl"
          style={{ top: position.top, left: position.left }}
        >
          <div
            className="grid gap-[3px] p-3"
            style={{ gridTemplateColumns: `repeat(${MAX_COLS}, 20px)` }}
            onMouseLeave={() => { setHoveredRow(0); setHoveredCol(0) }}
          >
            {Array.from({ length: MAX_ROWS * MAX_COLS }).map((_, idx) => {
              const row = Math.floor(idx / MAX_COLS) + 1
              const col = (idx % MAX_COLS) + 1
              const isHighlighted = hoveredRow > 0 && row <= hoveredRow && col <= hoveredCol
              return (
                <div
                  key={idx}
                  onMouseEnter={() => { setHoveredRow(row); setHoveredCol(col) }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => insertTable(row, col)}
                  className={`w-5 h-5 rounded-[2px] border transition-colors cursor-pointer
                    ${isHighlighted
                      ? 'bg-blue-500/25 border-blue-500 dark:bg-blue-400/25 dark:border-blue-400'
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300 dark:bg-gray-800 dark:border-gray-700 dark:hover:border-gray-600'
                    }`}
                />
              )
            })}
          </div>
          <div className="px-3 pb-2.5 text-center text-xs text-gray-500 dark:text-gray-400">
            {hoveredRow > 0 ? `${hoveredRow} x ${hoveredCol}` : 'Select size'}
          </div>
        </div>,
        document.body
      )
    : null

  return (
    <div ref={buttonRef}>
      <ToolbarButton
        onClick={handleToggle}
        isActive={isOpen}
        title="Insert Table"
      >
        <Grid3X3 size={16} />
      </ToolbarButton>
      {dropdown}
    </div>
  )
}
