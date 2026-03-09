import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableHeader } from '@tiptap/extension-table-header'
import { TableCell } from '@tiptap/extension-table-cell'
import { Markdown } from 'tiptap-markdown'
import { common, createLowlight } from 'lowlight'
import { useEffect, useRef } from 'react'
import { useFile } from '@/context/FileContext'
import { useTheme } from '@/context/ThemeContext'
import WysiwygToolbar from './WysiwygToolbar'
import TableBubbleMenu from './TableBubbleMenu'

const lowlight = createLowlight(common)

const CustomTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      background: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-background') || null,
        renderHTML: (attributes) => {
          if (!attributes.background) return {}
          return {
            'data-background': attributes.background,
            style: `background-color: ${attributes.background}`
          }
        }
      }
    }
  }
})

const CustomTableHeader = TableHeader.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      background: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-background') || null,
        renderHTML: (attributes) => {
          if (!attributes.background) return {}
          return {
            'data-background': attributes.background,
            style: `background-color: ${attributes.background}`
          }
        }
      }
    }
  }
})

export default function WysiwygEditor() {
  const { content, setContent, currentFile } = useFile()
  const { isDark } = useTheme()

  // Track whether the last content change came from this editor
  const isInternalUpdate = useRef(false)
  // Track the file path to detect file switches
  const lastFileRef = useRef(currentFile)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false
      }),
      CodeBlockLowlight.configure({ lowlight }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-600 dark:text-blue-400 underline'
        }
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({
        resizable: true,
        handleWidth: 5,
        cellMinWidth: 80,
        lastColumnResizable: true,
        allowTableNodeSelection: true
      }),
      TableRow,
      CustomTableHeader,
      CustomTableCell,
      Markdown.configure({
        html: true,
        transformPastedText: true,
        transformCopiedText: true
      })
    ],
    content,
    onUpdate: ({ editor }) => {
      // Mark that this change is from the editor itself
      isInternalUpdate.current = true
      const md = editor.storage.markdown.getMarkdown()
      setContent(md)
    }
  })

  // Only sync content into TipTap when:
  // 1. A different file was opened (file switch)
  // 2. An external change happened (chokidar reload)
  // Do NOT sync when the change came from TipTap itself (user typing)
  useEffect(() => {
    if (!editor) return

    // If the update came from this editor, just reset the flag and skip
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false
      return
    }

    // External change or file switch — reload TipTap content
    editor.commands.setContent(content)
  }, [content, editor])

  // Detect file switches — always reload content for a new file
  useEffect(() => {
    if (!editor) return
    if (currentFile !== lastFileRef.current) {
      lastFileRef.current = currentFile
      editor.commands.setContent(content)
    }
  }, [currentFile, content, editor])

  if (!editor) return null

  return (
    <div className="h-full flex flex-col">
      <WysiwygToolbar editor={editor} />
      <div className="flex-1 overflow-y-auto p-6">
        <EditorContent
          editor={editor}
          className={`
            prose ${isDark ? 'prose-invert' : ''} prose-sm sm:prose-base max-w-none
            prose-headings:font-semibold
            prose-a:text-blue-600 dark:prose-a:text-blue-400
            prose-code:before:content-[''] prose-code:after:content-['']
            prose-code:bg-gray-100 dark:prose-code:bg-gray-800
            prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-sm
            min-h-full
          `}
        />
        <TableBubbleMenu editor={editor} />
      </div>
    </div>
  )
}
