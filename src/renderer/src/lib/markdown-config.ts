import MarkdownIt from 'markdown-it'
import highlightjs from 'markdown-it-highlightjs'

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true
})

// Add syntax highlighting for code blocks
md.use(highlightjs, { auto: true, code: false })

// Custom fence renderer for mermaid blocks
const defaultFence = md.renderer.rules.fence!.bind(md.renderer.rules)

md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  const info = token.info.trim()

  if (info === 'mermaid') {
    return `<div class="mermaid">${md.utils.escapeHtml(token.content)}</div>`
  }

  // KaTeX math blocks using ```math
  if (info === 'math') {
    return `<div class="katex-block">${md.utils.escapeHtml(token.content)}</div>`
  }

  return defaultFence(tokens, idx, options, env, self)
}

// Inline math: $...$
const defaultInlineRender = md.renderer.rules.text || function (tokens, idx) {
  return tokens[idx].content
}

export function renderMarkdown(source: string): string {
  return md.render(source)
}

export default md
