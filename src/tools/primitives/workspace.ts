import { createHash, randomUUID } from 'node:crypto'
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { isColorPrimitivePalette } from './color-primitive-palette.ts'
import { hexToOklchCss } from './engine/palette-engine.js'
import {
  colorCssName, declarations, modes, primitiveNames, readRadii, readThemes, roleVersion,
  themeColorCss, validScale, validShapes, validSmoothing, type ThemeColors,
} from '../token-css.ts'

function updateThemes(css: string, colors: ThemeColors, primitives: string[]) {
  const roles = readThemes(css)
  if (!colors || Object.keys(colors).length !== modes.length) throw new Error('Invalid modes')
  for (const { name, modeId } of modes) {
    const entries = colors[modeId]
    if (Object.keys(entries).length !== Object.keys(roles[modeId]).length) throw new Error('Invalid roles')
    const start = css.indexOf(`[data-theme="${name.toLowerCase()}"] {`)
    const end = css.indexOf('\n}', start)
    const changes = new Map<string, string>()
    for (const role of Object.keys(roles[modeId])) {
      const color = entries[role]
      if (!primitives.includes(color.primitive) || (color.opacity !== null &&
        (!Number.isInteger(color.opacity) || color.opacity < 0 || color.opacity > 100))) throw new Error('Invalid color')
      const previous = roles[modeId][role]
      if (previous.primitive !== color.primitive || (previous.opacity ?? 100) !== (color.opacity ?? 100)) {
        changes.set(colorCssName(role), themeColorCss(color))
      }
    }
    const block = css.slice(start, end).replace(/^(  (--blank-color-[a-z0-9-]+): )[^;]+;/gm,
      (line, prefix, key) => changes.has(key) ? `${prefix}${changes.get(key)};` : line)
    css = css.slice(0, start) + block + css.slice(end)
  }
  return css
}

function validRecipe(recipe: unknown) {
  return recipe && typeof recipe === 'object' && 'version' in recipe && recipe.version === 1
    && 'brand' in recipe && typeof recipe.brand === 'string' && /^#[a-f0-9]{6}$/i.test(recipe.brand)
}

function writeCss(file: string, css: string) {
  const pending = `${file}.${randomUUID()}.tmp`
  try {
    writeFileSync(pending, css)
    renameSync(pending, file)
  } finally {
    rmSync(pending, { force: true })
  }
}

// A palette commit changes two files. Finish an interrupted rename before
// serving any subsequent request, including after a dev server restart.
function finishPalette(directory: string) {
  const pending = directory + '/tools/settings.json.pending'
  if (!existsSync(pending)) return
  const css = directory + '/tokens/primitives.css'
  if (existsSync(css + '.pending')) renameSync(css + '.pending', css)
  renameSync(pending, directory + '/tools/settings.json')
}

export function primitivesWorkspace(): Plugin {
  return {
    name: 'blank-primitives-workspace',
    apply: 'serve',
    configureServer(server) {
      const directory = server.config.root + '/src'
      finishPalette(directory)
      server.middlewares.use(async (request, response, next) => {
        const path = request.url?.split('?')[0]
        const isRadii = request.url === '/api/primitivo/palette?collection=radii'
        const isThemes = request.url === '/api/primitivo/palette?collection=themes'
        if (path !== '/api/primitivo/palette') return next()

        function reply(status: number, value: unknown) {
          response.writeHead(status, {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
          })
          response.end(JSON.stringify(status >= 400 ? { error: value } : value))
        }

        const host = request.headers.host ?? ''
        const localHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host)
        const localPeer = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')
        const read = request.method === 'GET'
        const publish = request.method === 'POST' && request.headers.origin === `http://${host}`
          && request.headers['content-type'] === 'application/json'
        if (!localPeer || !localHost || (!read && !publish)) {
          reply(403, 'Workspace updates require the local Blank development page.')
          return
        }

        let body = ''
        if (publish) {
          try {
            for await (const chunk of request) {
              body += chunk
              if (body.length > 192_000) {
                reply(413, 'The publication is too large.')
                return
              }
            }
          } catch {
            reply(400, 'Could not read the publication.')
            return
          }
        }

        let value: unknown
        try {
          value = publish ? JSON.parse(body) : null
        } catch {
          reply(400, 'Invalid publication.')
          return
        }

        try {
          finishPalette(directory)
          const name = isRadii ? 'radii' : isThemes ? 'themes' : 'primitives'
          const file = `${directory}/tokens/${name}.css`
          const settingsFile = directory + '/tools/settings.json'
          const settings = JSON.parse(readFileSync(settingsFile, 'utf8'))
          function snapshot() {
            const css = readFileSync(file, 'utf8')
            const metadata = name === 'primitives' ? settings.primitives : {}
            const revision = createHash('sha256').update(css).update(JSON.stringify(metadata)).digest('hex')
            return { ...metadata, revision, css }
          }
          const current = snapshot()
          if (read) return reply(200, current)
          if (!value || typeof value !== 'object' || !('revision' in value)) return reply(400, 'Invalid publication.')
          if (value.revision !== current.revision) {
            return reply(409, 'Settings changed in another tab. Reset to load the latest version.')
          }
          if (isRadii) {
            const families = Object.keys(readRadii(current.css).shapes)
            if (!('shapes' in value) || !validShapes(value.shapes, families)) return reply(400, 'Invalid radii.')
            if (!('smoothing' in value) || !validSmoothing(value.smoothing)) return reply(400, 'Invalid smoothing.')
            if (!('scale' in value) || !validScale(value.scale)) return reply(400, 'Invalid radius scale.')
            const lines = Object.entries(declarations(value.shapes)).map(([key, mode]) => `  ${key}: ${mode};`)
            lines.unshift(`  --blank-radius-scale: ${value.scale};`, `  --blank-corner-smoothing: ${value.smoothing};`)
            writeCss(file, [':root {', ...lines, '}', ''].join('\n'))
          } else if (isThemes) {
            if (!('roleVersion' in value) || value.roleVersion !== roleVersion) {
              return reply(409, 'Theme roles changed. Reload Themes before publishing.')
            }
            if (!('colors' in value)) return reply(400, 'Invalid theme publication.')
            const primitives = primitiveNames(readFileSync(directory + '/tokens/primitives.css', 'utf8'))
            let css
            try {
              css = updateThemes(current.css, value.colors as ThemeColors, primitives)
            } catch {
              return reply(400, 'Invalid theme colors.')
            }
            writeCss(file, css)
          } else {
            if (!('palette' in value) || !isColorPrimitivePalette(value.palette)
              || !('recipe' in value) || !validRecipe(value.recipe)) {
              return reply(400, 'Invalid recipe or color primitives.')
            }
            const palette = new Map(Object.entries(value.palette).map(([key, color]) => [
              colorCssName(key), hexToOklchCss(color),
            ]))
            const css = current.css.replace(/^(  (--blank-color-[a-z0-9-]+): )[^;]+;/gm, (line: string, prefix: string, key: string) => {
              const color = palette.get(key)
              if (!color) return line
              palette.delete(key)
              return `${prefix}${color};`
            })
            const added = [...palette].map(([key, color]) => `  ${key}: ${color};\n`).join('')
            const activeRamps = [...new Set(Object.keys(value.palette).map(key => key.split('/')[1]))]
            settings.primitives = { recipe: value.recipe, activeRamps }
            writeCss(file + '.pending', css.replace(/}\n$/, `${added}}\n`))
            writeCss(settingsFile + '.pending', JSON.stringify(settings, null, 2) + '\n')
            finishPalette(directory)
          }
          reply(200, snapshot())
        } catch (error) {
          server.config.logger.error(String(error))
          reply(500, 'Could not update workspace tokens.')
        }
      })
    },
  }
}
