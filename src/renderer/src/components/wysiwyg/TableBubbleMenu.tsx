import { ReactNode, useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Editor } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import {
  ArrowUpToLine,
  ArrowDownToLine,
  ArrowLeftToLine,
  ArrowRightToLine,
  Rows3,
  Columns3,
  TableProperties,
  Trash2,
  Paintbrush,
  Ban
} from 'lucide-react'

const ROW_COLORS = [
  { name: 'None', value: '', swatch: '' },
  { name: 'Gray', value: '#f3f4f6', swatch: '#d1d5db' },
  { name: 'Blue', value: '#dbeafe', swatch: '#93c5fd' },
  { name: 'Green', value: '#dcfce7', swatch: '#86efac' },
  { name: 'Yellow', value: '#fef9c3', swatch: '#fde047' },
  { name: 'Orange', value: '#ffedd5', swatch: '#fdba74' },
  { name: 'Red', value: '#fee2e2', swatch: '#fca5a5' },
  { name: 'Purple', value: '#f3e8ff', swatch: '#c4b5fd' },
  { name: 'Pink', value: '#fce7f3', swatch: '#f9a8d4' },
  { name: 'Teal', value: '#ccfbf1', swatch: '#5eead4' }
]

interface TableBubbleMenuProps {
  editor: Editor
}

function BubbleButton({
  onClick,
  title,
  children,
  disabled,
  isActive,
  danger
}: {
  onClick: () => void
  title: string
  children: ReactNode
  disabled?: boolean
  isActive?: boolean
  danger?: boolean
}) {
  return (
    <button
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded transition-colors cursor-pointer
        ${isActive
          ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
          : danger
            ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
        }
        ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  )
}

function Separator() {
  return <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-0.5" />
}

function ColorPicker({ editor }: { editor: Editor }) {
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLDivElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    const drawerWidth = 180
    let left = rect.left + rect.width / 2 - drawerWidth / 2
    if (left + drawerWidth > window.innerWidth - 8) {
      left = window.innerWidth - drawerWidth - 8
    }
    if (left < 8) left = 8
    setPosition({
      top: rect.top - 8,
      left
    })
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        drawerRef.current && !drawerRef.current.contains(e.target as Node) &&
        buttonRef.current && !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen])

  const applyColor = (color: string) => {
    editor.chain().focus().setCellAttribute('background', color || null).run()
    setIsOpen(false)
  }

  const currentBg = editor.getAttributes('tableCell').background ||
    editor.getAttributes('tableHeader').background || ''

  const dropdown = isOpen
    ? createPortal(
        <div
          ref={drawerRef}
          className="fixed z-[9999] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-2xl w-[180px]"
          style={{ top: position.top, left: position.left, transform: 'translateY(-100%)' }}
        >
          <div className="px-3 pt-2.5 pb-1.5 text-xs font-medium text-gray-400 dark:text-gray-500">
            Cell Color
          </div>
          <div className="px-1.5 pb-2">
            {ROW_COLORS.map((c) => (
              <button
                key={c.name}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyColor(c.value)}
                className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md transition-colors cursor-pointer
                  ${currentBg === c.value
                    ? 'bg-blue-50 dark:bg-blue-900/30'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
              >
                {c.value ? (
                  <span
                    className={`w-5 h-5 rounded flex-shrink-0 border
                      ${currentBg === c.value
                        ? 'border-blue-500 dark:border-blue-400'
                        : 'border-gray-200 dark:border-gray-600'
                      }`}
                    style={{ background: c.swatch }}
                  />
                ) : (
                  <span className={`w-5 h-5 rounded flex-shrink-0 border flex items-center justify-center text-gray-400
                    ${currentBg === '' ? 'border-blue-500 dark:border-blue-400' : 'border-gray-200 dark:border-gray-600'}`}>
                    <Ban size={12} />
                  </span>
                )}
                <span className={`text-xs ${currentBg === c.value ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                  {c.name}
                </span>
              </button>
            ))}
          </div>
        </div>,
        document.body
      )
    : null

  return (
    <div ref={buttonRef}>
      <BubbleButton
        onClick={() => {
          if (!isOpen) updatePosition()
          setIsOpen(!isOpen)
        }}
        title="Cell background color"
        isActive={isOpen}
      >
        <Paintbrush size={15} />
      </BubbleButton>
      {dropdown}
    </div>
  )
}

export default function TableBubbleMenu({ editor }: TableBubbleMenuProps) {
  return (
    <BubbleMenu
      editor={editor}
      tippyOptions={{
        placement: 'top',
        offset: [0, 8],
        zIndex: 50
      }}
      shouldShow={({ editor }) => editor.isActive('table')}
    >
      <div className="flex items-center gap-0.5 px-1.5 py-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
        {/* Row operations */}
        <BubbleButton
          onClick={() => editor.chain().focus().addRowBefore().run()}
          title="Add row above"
          disabled={!editor.can().addRowBefore()}
        >
          <ArrowUpToLine size={15} />
        </BubbleButton>
        <BubbleButton
          onClick={() => editor.chain().focus().addRowAfter().run()}
          title="Add row below"
          disabled={!editor.can().addRowAfter()}
        >
          <ArrowDownToLine size={15} />
        </BubbleButton>
        <BubbleButton
          onClick={() => editor.chain().focus().deleteRow().run()}
          title="Delete row"
          disabled={!editor.can().deleteRow()}
        >
          <Rows3 size={15} />
        </BubbleButton>

        <Separator />

        {/* Column operations */}
        <BubbleButton
          onClick={() => editor.chain().focus().addColumnBefore().run()}
          title="Add column left"
          disabled={!editor.can().addColumnBefore()}
        >
          <ArrowLeftToLine size={15} />
        </BubbleButton>
        <BubbleButton
          onClick={() => editor.chain().focus().addColumnAfter().run()}
          title="Add column right"
          disabled={!editor.can().addColumnAfter()}
        >
          <ArrowRightToLine size={15} />
        </BubbleButton>
        <BubbleButton
          onClick={() => editor.chain().focus().deleteColumn().run()}
          title="Delete column"
          disabled={!editor.can().deleteColumn()}
        >
          <Columns3 size={15} />
        </BubbleButton>

        <Separator />

        {/* Cell background color */}
        <ColorPicker editor={editor} />

        {/* Header toggle */}
        <BubbleButton
          onClick={() => editor.chain().focus().toggleHeaderRow().run()}
          title="Toggle header row"
          isActive={editor.isActive('tableHeader')}
        >
          <TableProperties size={15} />
        </BubbleButton>

        <Separator />

        {/* Delete table */}
        <BubbleButton
          onClick={() => editor.chain().focus().deleteTable().run()}
          title="Delete table"
          danger
        >
          <Trash2 size={15} />
        </BubbleButton>
      </div>
    </BubbleMenu>
  )
}
