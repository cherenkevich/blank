import { readdir, readFile, realpath } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve } from 'node:path'
import type { StorybookConfig } from '@storybook/react-vite'
import type { Plugin } from 'vite'
import { documentationExport, documentationSources, documentationTitle } from '../src/storybook/documentation-paths.ts'

const root = join(import.meta.dirname, '..')
const folder = join(root, 'docs')
const markdownFile = /[/\\](?:docs[/\\].+|README|DESIGN)\.md$/
const documentPath = (file: string) => relative(folder, file).replaceAll('\\', '/')
const rootDocuments = [join(root, 'README.md'), join(root, 'DESIGN.md')]

async function linkedSources() {
  const documents = (await readdir(folder, { recursive: true }))
    .filter(file => file.endsWith('.md')).map(file => join(folder, file))
  const sources = new Map<string, string>()

  for (const file of [...rootDocuments, ...documents]) {
    const content = (await readFile(file, 'utf8')).replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*$/gm, '')
    for (const [, destination] of content.matchAll(/\]\((<[^>]+>|[^\s)]+)\)/g)) {
      const link = destination.replace(/^<|>$/g, '')
      if (/^(?:[a-z][a-z\d+.-]*:|[/#])/i.test(link)) continue
      const source = resolve(dirname(file), decodeURIComponent(link.split(/[?#]/, 1)[0]))
      const path = relative(root, source).replaceAll('\\', '/')
      if (!/^(?:src|public|scripts)\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.(?:css|ts|tsx|mjs|json|svg|md)$/.test(path)) continue
      // Only publish linked files inside the repository, including after symlink resolution.
      if (await realpath(source) !== source) throw new Error(`Documentation source is a symlink: ${path}`)
      sources.set(`${documentationSources}/${path}.txt`, source)
    }
  }
  return sources
}

export const documentationIndexers: StorybookConfig['experimental_indexers'] = entries => [
  {
    test: markdownFile,
    async createIndex(file, { makeTitle }) {
      const path = documentPath(file)
      return [{
        type: 'story',
        exportName: documentationExport,
        name: basename(file),
        title: makeTitle(documentationTitle(path)),
      }]
    },
  },
  ...(entries ?? []),
]

export function documentationPages(): Plugin {
  let building = false
  return {
    name: 'blank-documentation-pages',
    enforce: 'pre',
    configResolved(config) {
      building = config.command === 'build'
    },
    async buildStart() {
      if (!building) return
      for (const [fileName, path] of await linkedSources()) {
        this.emitFile({ type: 'asset', fileName, source: await readFile(path) })
      }
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const path = request.url?.split('?', 1)[0]
        if (!path?.startsWith(`/${documentationSources}/`)) return next()
        try {
          const source = (await linkedSources()).get(decodeURIComponent(path.slice(1)))
          if (!source) return next()
          response.setHeader('Content-Type', 'text/plain; charset=utf-8')
          response.end(await readFile(source))
        } catch (error) {
          next(error)
        }
      })
    },
    async load(file) {
      if (!(rootDocuments.includes(file) || file.startsWith(folder + '/')) || !markdownFile.test(file)) return
      const path = documentPath(file)
      const content = await readFile(file, 'utf8')
      // Present each Markdown source as a single CSF story in the sidebar.
      return `
        import { jsx } from 'react/jsx-runtime'
        import { Documentation } from '/src/storybook/Documentation.tsx'
        export default {
          title: ${JSON.stringify(documentationTitle(path))},
          parameters: { layout: 'fullscreen', showPreviewTheme: false },
        }
        export const ${documentationExport} = {
          name: ${JSON.stringify(basename(file))},
          render: () => jsx(Documentation, ${JSON.stringify({ path, content })}),
        }
      `
    },
  }
}
