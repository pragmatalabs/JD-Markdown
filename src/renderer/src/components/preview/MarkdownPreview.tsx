import { useMemo, useEffect, useRef } from 'react'
import { useFile } from '@/context/FileContext'
import { useTheme } from '@/context/ThemeContext'
import { renderMarkdown } from '@/lib/markdown-config'

// Import highlight.js styles
import 'highlight.js/styles/github.css'

export default function MarkdownPreview() {
  const { content } = useFile()
  const { isDark } = useTheme()
  const containerRef = useRef<HTMLDivElement>(null)

  const html = useMemo(() => renderMarkdown(content), [content])

  // Post-render: process mermaid diagrams and KaTeX blocks
  useEffect(() => {
    if (!containerRef.current) return

    // Handle mermaid diagrams
    const mermaidElements = containerRef.current.querySelectorAll('.mermaid')
    if (mermaidElements.length > 0) {
      import('mermaid').then(({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          securityLevel: 'loose'
        })
        mermaidElements.forEach(async (el, i) => {
          try {
            const id = `mermaid-${Date.now()}-${i}`
            const { svg } = await mermaid.render(id, el.textContent || '')
            el.innerHTML = svg
          } catch {
            el.innerHTML = `<pre class="text-red-500 text-sm">Mermaid diagram error</pre>`
          }
        })
      })
    }

    // Handle KaTeX blocks
    const katexBlocks = containerRef.current.querySelectorAll('.katex-block')
    if (katexBlocks.length > 0) {
      import('katex').then(({ default: katex }) => {
        katexBlocks.forEach((el) => {
          try {
            el.innerHTML = katex.renderToString(el.textContent || '', {
              displayMode: true,
              throwOnError: false
            })
          } catch {
            el.innerHTML = `<pre class="text-red-500 text-sm">KaTeX error</pre>`
          }
        })
      })
    }

    // Handle inline math $...$
    const walker = document.createTreeWalker(
      containerRef.current,
      NodeFilter.SHOW_TEXT,
      null
    )
    const textNodes: Text[] = []
    let node: Text | null
    while ((node = walker.nextNode() as Text)) {
      if (node.textContent && /\$[^$]+\$/.test(node.textContent)) {
        textNodes.push(node)
      }
    }

    if (textNodes.length > 0) {
      import('katex').then(({ default: katex }) => {
        textNodes.forEach((textNode) => {
          const text = textNode.textContent || ''
          const parts = text.split(/(\$[^$]+\$)/g)
          if (parts.length <= 1) return

          const fragment = document.createDocumentFragment()
          parts.forEach((part) => {
            if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
              const mathContent = part.slice(1, -1)
              const span = document.createElement('span')
              try {
                span.innerHTML = katex.renderToString(mathContent, {
                  displayMode: false,
                  throwOnError: false
                })
              } catch {
                span.textContent = part
              }
              fragment.appendChild(span)
            } else {
              fragment.appendChild(document.createTextNode(part))
            }
          })
          textNode.parentNode?.replaceChild(fragment, textNode)
        })
      })
    }
  }, [html, isDark])

  return (
    <div
      ref={containerRef}
      className="markdown-preview prose dark:prose-invert prose-sm sm:prose-base max-w-none
        prose-headings:font-semibold
        prose-a:text-blue-600 dark:prose-a:text-blue-400
        prose-code:before:content-[''] prose-code:after:content-['']
        prose-code:bg-gray-100 dark:prose-code:bg-gray-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-sm"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
