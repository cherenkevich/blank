import { execFileSync } from 'node:child_process'
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { isColorPrimitivePalette } from '../src/tokens/color-primitive-palette.ts'
import type { ColorPrimitivePalette } from '../src/tokens/color-primitive-palette.ts'

type Variable = {
  id: string
  name: string
  type: string
  scopes: string[]
  description?: string
  valuesByMode: Record<string, unknown>
}

type Collection = { name: string; defaultModeId: string; variables: Variable[] }

export function applyWorkspacePalette(root: string, palette: ColorPrimitivePalette) {
  const snapshotPath = `${root}/src/tokens/figma.variables.json`
  const pendingPath = `${snapshotPath}.primitivo-tmp`
  const original = readFileSync(snapshotPath, 'utf8')
  const snapshot = JSON.parse(original) as { collections: Collection[] }
  const primitives = snapshot.collections.find(collection => collection.name === 'Primitives')
  if (!primitives) throw new Error('The Primitives collection is missing.')
  const existing = new Map(primitives.variables.map(variable => [variable.name, variable]))

  for (const [name, hex] of Object.entries(palette)) {
    const [r, g, b] = [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255)
    const value = { r, g, b, a: 1 }
    const variable = existing.get(name)
    if (variable) {
      if (variable.type !== 'COLOR') throw new Error(`Token ${name} is reserved.`)
      variable.valuesByMode[primitives.defaultModeId] = value
    } else {
      primitives.variables.push({
        id: `VariableID:Primitivo:${name}`,
        name,
        type: 'COLOR',
        scopes: [],
        valuesByMode: { [primitives.defaultModeId]: value },
      })
    }
  }

  writeFileSync(pendingPath, JSON.stringify(snapshot, null, 2) + '\n')
  try {
    renameSync(pendingPath, snapshotPath)
    try {
      execFileSync(process.execPath, ['scripts/generate-tokens.mjs'], { cwd: root, stdio: 'pipe' })
    } catch (error) {
      writeFileSync(pendingPath, original)
      renameSync(pendingPath, snapshotPath)
      throw error
    }
  } finally {
    rmSync(pendingPath, { force: true })
  }
}

export function primitivoWorkspace(): Plugin {
  return {
    name: 'blank-primitivo-workspace',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/primitivo/apply', async (request, response) => {
        function reply(status: number, message: string) {
          response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
          response.end(message)
        }
        const host = request.headers.host ?? ''
        const localHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host)
        const localPeer = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')
        if (request.method !== 'POST' || !localPeer || !localHost ||
          request.headers.origin !== `http://${host}` || request.headers['content-type'] !== 'application/json') {
          reply(403, 'Workspace updates require the local Blank development page.')
          return
        }

        let body = ''
        let palette: unknown
        try {
          for await (const chunk of request) {
            body += chunk
            if (body.length > 96_000) {
              reply(413, 'The palette is too large.')
              return
            }
          }
          palette = JSON.parse(body)
        } catch {
          reply(400, 'Invalid palette.')
          return
        }
        if (!isColorPrimitivePalette(palette)) {
          reply(400, 'Invalid color primitives.')
          return
        }
        try {
          applyWorkspacePalette(server.config.root, palette)
          reply(200, 'Applied.')
        } catch (error) {
          server.config.logger.error(String(error))
          reply(500, 'Could not update workspace tokens.')
        }
      })
    },
  }
}
