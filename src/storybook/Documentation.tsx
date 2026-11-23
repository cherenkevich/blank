import { useEffect } from 'react'
import { toId } from 'storybook/internal/csf'
import ReactMarkdown from 'react-markdown'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { Markdown } from '../components/Markdown/Markdown'
import { documentationExport, documentationSources, documentationTitle } from './documentation-paths'
import './Documentation.css'

const folder = '/docs/'

function resolveLink(href: string, path: string) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return { href, target: '_blank' }

  const target = new URL(href, 'https://blank.invalid' + folder + path.split('/').map(encodeURIComponent).join('/'))
  const rootDocument = target.pathname === '/README.md' || target.pathname === '/DESIGN.md'
  if (rootDocument || (target.pathname.startsWith(folder) && target.pathname.endsWith('.md'))) {
    const destination = rootDocument ? '..' + target.pathname : decodeURIComponent(target.pathname.slice(folder.length))
    if (destination === path && target.hash) return { href: target.hash, target: '_self' }

    const id = toId(documentationTitle(destination), documentationExport)
    const standalone = window.parent === window
    const url = new URL(standalone ? 'iframe.html' : './', window.location.href)
    if (standalone) {
      url.searchParams.set('id', id)
      url.searchParams.set('viewMode', 'story')
    } else {
      url.searchParams.set('path', '/story/' + id)
    }
    url.hash = target.hash
    return { href: url.href, target: standalone ? '_self' : '_top' }
  }
  const source = new URL(`./${documentationSources}${target.pathname}.txt`, window.location.href)
  source.search = target.search
  source.hash = target.hash
  return { href: source.href, target: '_blank' }
}

export function Documentation({ path, content }: { path: string; content: string }) {
  useEffect(() => {
    const manager = window.parent !== window && document.referrer &&
      new URL(document.referrer).origin === window.location.origin
      ? window.parent
      : null

    function scrollToAnchor(hash: string) {
      const anchor = hash.slice(1)
      if (!anchor) return
      const headings = document.querySelectorAll('.blank-documentation [id]')
      Array.from(headings).find(heading => encodeURI(heading.id) === anchor)?.scrollIntoView()
    }

    // The manager owns the URL, while the heading lives in the preview iframe.
    const onManagerHashChange = () => scrollToAnchor(manager?.location.hash ?? '')
    manager?.addEventListener('hashchange', onManagerHashChange)
    scrollToAnchor(window.location.hash || manager?.location.hash || '')

    return () => manager?.removeEventListener('hashchange', onManagerHashChange)
  }, [path])

  return (
    <Markdown className="blank-documentation">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={{
          a: ({ href, children }) => <a {...(href && resolveLink(href, path))} rel="noreferrer">{children}</a>,
          table: ({ children }) => (
            <div className="blank-documentation-table"><table>{children}</table></div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </Markdown>
  )
}
