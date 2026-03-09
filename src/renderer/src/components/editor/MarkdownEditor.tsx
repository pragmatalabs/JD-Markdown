import { useCallback } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'
import { useTheme } from '@/context/ThemeContext'
import { useFile } from '@/context/FileContext'

const baseExtensions = [
  markdown({ base: markdownLanguage, codeLanguages: languages }),
  EditorView.lineWrapping
]

export default function MarkdownEditor() {
  const { isDark } = useTheme()
  const { content, setContent } = useFile()

  const handleChange = useCallback(
    (value: string) => {
      setContent(value)
    },
    [setContent]
  )

  return (
    <div className="h-full">
      <CodeMirror
        value={content}
        onChange={handleChange}
        extensions={baseExtensions}
        theme={isDark ? oneDark : 'light'}
        height="100%"
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
          foldGutter: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: false,
          indentOnInput: true
        }}
        className="h-full text-[14px]"
      />
    </div>
  )
}
