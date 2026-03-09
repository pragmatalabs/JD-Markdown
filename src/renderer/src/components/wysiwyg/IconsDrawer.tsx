import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Editor } from '@tiptap/react'
import { SmilePlus, Plus, X } from 'lucide-react'
import ToolbarButton from './ToolbarButton'

const CUSTOM_ICONS_KEY = 'md-editor-custom-icons'

function loadCustomIcons(): string[] {
  try {
    const stored = localStorage.getItem(CUSTOM_ICONS_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveCustomIcons(icons: string[]) {
  localStorage.setItem(CUSTOM_ICONS_KEY, JSON.stringify(icons))
}

const builtInCategories = [
  {
    name: 'Smileys',
    icon: '😀',
    items: [
      '😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍',
      '🥰', '😘', '😋', '😎', '🤩', '🥳', '😏', '😢', '😭', '😤', '🤔', '🤗',
      '😱', '😴', '🤮', '🥺', '😈', '💀', '🤡', '👻'
    ]
  },
  {
    name: 'Hands',
    icon: '👋',
    items: [
      '👋', '🤚', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🫰', '🤙', '👍',
      '👎', '👊', '✊', '🤛', '🤜', '👏', '🙌', '🫶', '🤝', '🙏', '💪', '🫵'
    ]
  },
  {
    name: 'Objects',
    icon: '💡',
    items: [
      '💡', '🔥', '⭐', '🌟', '✨', '💫', '🎯', '🏆', '🎪', '🎨', '🎬', '🎵',
      '🔔', '📌', '📎', '✏️', '📝', '📚', '💻', '⌨️', '🖥️', '📱', '🔒', '🔑',
      '⚙️', '🔧', '🛠️', '📦', '🗂️', '📊', '📈', '📉'
    ]
  },
  {
    name: 'Nature',
    icon: '🌿',
    items: [
      '🌞', '🌙', '⭐', '🌈', '☁️', '⛈️', '❄️', '🌊', '🌿', '🍀', '🌸', '🌺',
      '🌻', '🌲', '🍁', '🍂', '🐶', '🐱', '🦊', '🐻', '🐼', '🐨', '🦁', '🐸'
    ]
  },
  {
    name: 'Arrows',
    icon: '→',
    items: [
      '→', '←', '↑', '↓', '↔', '↕', '⇒', '⇐', '⇑', '⇓', '⇔', '⟹',
      '⟸', '↗', '↘', '↙', '↖', '⤴️', '⤵️', '↩️', '↪️', '➡️', '⬅️', '⬆️'
    ]
  },
  {
    name: 'Math',
    icon: '∑',
    items: [
      '±', '×', '÷', '≠', '≈', '≤', '≥', '∞', '∑', '∏', '√', '∫',
      '∂', '∆', 'π', 'θ', 'α', 'β', 'γ', 'λ', 'μ', 'σ', 'φ', 'ω'
    ]
  },
  {
    name: 'Symbols',
    icon: '©',
    items: [
      '©', '®', '™', '§', '¶', '†', '‡', '•', '…', '‰', '°', '′',
      '″', '¢', '£', '€', '¥', '₿', '♠', '♣', '♥', '♦', '♩', '✓',
      '✗', '★', '☆', '◆', '◇', '■', '□', '▲'
    ]
  },
  {
    name: 'Status',
    icon: '✅',
    items: [
      '✅', '❌', '⚠️', '❓', '❗', '💬', '💭', '🔴', '🟠', '🟡', '🟢', '🔵',
      '🟣', '⚪', '⚫', '🟤', '🔶', '🔷', '🔸', '🔹', '▪️', '▫️', '🏳️', '🚩'
    ]
  }
]

interface IconsDrawerProps {
  editor: Editor
}

export default function IconsDrawer({ editor }: IconsDrawerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState(0)
  const [search, setSearch] = useState('')
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [customIcons, setCustomIcons] = useState<string[]>(loadCustomIcons)
  const [isAddingCustom, setIsAddingCustom] = useState(false)
  const [newIconInput, setNewIconInput] = useState('')
  const drawerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLDivElement>(null)
  const addInputRef = useRef<HTMLInputElement>(null)

  // Build categories with custom at the end
  const categories = [
    ...builtInCategories,
    {
      name: 'Custom',
      icon: '⚡',
      items: customIcons
    }
  ]

  // Focus the add input when it appears
  useEffect(() => {
    if (isAddingCustom && addInputRef.current) {
      addInputRef.current.focus()
    }
  }, [isAddingCustom])

  // Position the dropdown relative to the button
  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    const drawerWidth = 340
    // Ensure it doesn't overflow the right edge
    let left = rect.left
    if (left + drawerWidth > window.innerWidth - 8) {
      left = window.innerWidth - drawerWidth - 8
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
        setSearch('')
        setIsAddingCustom(false)
        setNewIconInput('')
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
        if (isAddingCustom) {
          setIsAddingCustom(false)
          setNewIconInput('')
        } else {
          setIsOpen(false)
          setSearch('')
        }
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, isAddingCustom])

  const handleToggle = () => {
    if (!isOpen) {
      updatePosition()
    } else {
      setSearch('')
      setIsAddingCustom(false)
      setNewIconInput('')
    }
    setIsOpen(!isOpen)
  }

  const insertIcon = (icon: string) => {
    editor.chain().focus().insertContent(icon).run()
  }

  const addCustomIcon = () => {
    const trimmed = newIconInput.trim()
    if (!trimmed) return
    // Add each character/emoji as a separate icon if multiple were pasted
    const newIcons = [...new Set([...customIcons, ...Array.from(trimmed)])]
    setCustomIcons(newIcons)
    saveCustomIcons(newIcons)
    setNewIconInput('')
  }

  const removeCustomIcon = (icon: string) => {
    const updated = customIcons.filter((i) => i !== icon)
    setCustomIcons(updated)
    saveCustomIcons(updated)
  }

  const isCustomCategory = activeCategory === categories.length - 1

  const filteredCategories = search.trim()
    ? [
        {
          name: 'Results',
          icon: '🔍',
          items: categories.flatMap((c) => c.items).filter((item) =>
            item.includes(search)
          )
        }
      ]
    : categories

  const dropdown = isOpen
    ? createPortal(
        <div
          ref={drawerRef}
          className="fixed z-[9999] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-2xl w-[340px]"
          style={{ top: position.top, left: position.left }}
        >
          {/* Search */}
          <div className="p-2 border-b border-gray-200 dark:border-gray-700">
            <input
              type="text"
              placeholder="Search emojis & symbols..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onMouseDown={(e) => e.stopPropagation()}
              className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 dark:focus:border-blue-400"
              autoFocus
            />
          </div>

          {/* Category tabs */}
          {!search.trim() && (
            <div className="flex px-1 pt-1 gap-0.5 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
              {categories.map((cat, i) => (
                <button
                  key={cat.name}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setActiveCategory(i)
                    setIsAddingCustom(false)
                    setNewIconInput('')
                  }}
                  className={`px-2 py-1.5 text-sm rounded-t-md transition-colors flex-shrink-0
                    ${
                      activeCategory === i
                        ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                        : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                  title={cat.name}
                >
                  {cat.icon}
                </button>
              ))}
            </div>
          )}

          {/* Icons grid */}
          <div className="p-2 max-h-[220px] overflow-y-auto">
            {(search.trim() ? filteredCategories : [categories[activeCategory]]).map((cat) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <div className="text-xs font-medium text-gray-400 dark:text-gray-500">
                    {cat.name}
                  </div>
                  {/* Add button — only visible on Custom tab and not searching */}
                  {isCustomCategory && !search.trim() && cat.name === 'Custom' && (
                    <button
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setIsAddingCustom(!isAddingCustom)}
                      className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 transition-colors cursor-pointer"
                      title="Add custom icon"
                    >
                      <Plus size={12} />
                      Add
                    </button>
                  )}
                </div>

                {/* Add custom icon input */}
                {isAddingCustom && isCustomCategory && cat.name === 'Custom' && (
                  <div className="flex gap-1.5 mb-2">
                    <input
                      ref={addInputRef}
                      type="text"
                      placeholder="Paste emoji or symbol..."
                      value={newIconInput}
                      onChange={(e) => setNewIconInput(e.target.value)}
                      onMouseDown={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addCustomIcon()
                        }
                      }}
                      className="flex-1 px-2 py-1 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 dark:focus:border-blue-400"
                    />
                    <button
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={addCustomIcon}
                      className="px-2.5 py-1 text-xs font-medium rounded-md bg-blue-500 hover:bg-blue-600 text-white transition-colors cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-8 gap-0.5">
                  {cat.items.map((item, idx) => (
                    <div key={`${item}-${idx}`} className="relative group">
                      <button
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => insertIcon(item)}
                        className="w-9 h-9 flex items-center justify-center text-lg rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                        title={item}
                      >
                        {item}
                      </button>
                      {/* Remove button — only on custom icons when in Custom tab */}
                      {isCustomCategory && !search.trim() && cat.name === 'Custom' && (
                        <button
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) => {
                            e.stopPropagation()
                            removeCustomIcon(item)
                          }}
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 hover:bg-red-600 text-white items-center justify-center text-[10px] leading-none hidden group-hover:flex transition-colors cursor-pointer"
                          title="Remove"
                        >
                          <X size={10} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {cat.items.length === 0 && (
                  <p className="text-xs text-gray-400 dark:text-gray-600 py-4 text-center">
                    {cat.name === 'Custom'
                      ? 'No custom icons yet. Click "+ Add" to add your own!'
                      : 'No matches found'}
                  </p>
                )}
              </div>
            ))}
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
        title="Emojis & Symbols"
      >
        <SmilePlus size={16} />
      </ToolbarButton>
      {dropdown}
    </div>
  )
}
