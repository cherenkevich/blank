import { declarations, validShapes, validSmoothing } from '../radii/model.ts'
import { randomUUID } from 'node:crypto'
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { isColorPrimitivePalette } from './color-primitive-palette.ts'
import { hexToOklchCss } from './engine/palette-engine.js'
import { colorCssName, defaultThemeColor, parseThemes, themeColorCss, themes, type ThemeColors } from '../themes/color-roles.ts'
import architecture from '../themes/color-roles.json' with { type: 'json' }

const revisionMarker = '\n/* Blank editor revision: '

function readPublication(file: string) {
  const [base, publication] = readFileSync(file, 'utf8').split(revisionMarker)
  return { base, saved: publication ? JSON.parse(publication.split('\n', 1)[0].slice(0, -3)) : null }
}

function revisionComment(saved: object) {
  const metadata = JSON.stringify(saved).replaceAll('*', '\\u002a')
  return `${revisionMarker}${metadata} */\n`
}

type ThemeDefaults = Record<string, Record<string, string>>

function updateThemeCss(css: string, colors: ThemeColors, previous: ThemeDefaults = {}) {
  const defaults: ThemeDefaults = {}
  for (const { name, modeId } of themes.modes) {
    const selector = `[data-theme="${name.toLowerCase()}"] {`
    const start = css.indexOf(selector)
    const end = css.indexOf('\n}', start)
    if (start < 0 || end < 0) throw new Error(`Missing ${name} declarations`)

    const oldDefaults = previous[modeId] ?? {}
    const modeDefaults: Record<string, string> = {}
    const changes = new Map(Object.entries(colors[modeId] ?? {}).map(([role, color]) => [
      colorCssName(role), themeColorCss(color, defaultThemeColor(role, modeId)),
    ]))
    const block = css.slice(start, end).replace(/^(  (--blank-[a-z0-9-]+): )([^;]+);/gm,
      (line, prefix: string, token: string, value: string) => {
        const original = oldDefaults[token] ?? value
        const changed = changes.get(token)
        if (changed === undefined) return original === value ? line : `${prefix}${original};`
        changes.delete(token)
        modeDefaults[token] = original
        return `${prefix}${changed};`
      })
    if (changes.size) throw new Error(`Missing ${name} color roles: ${[...changes.keys()].join(', ')}`)
    if (Object.keys(modeDefaults).length) defaults[modeId] = modeDefaults
    css = css.slice(0, start) + block + css.slice(end)
  }
  return { css, defaults }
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

export function primitivesWorkspace(): Plugin {
  return {
    name: 'blank-primitives-workspace',
    apply: 'serve',
    configureServer(server) {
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
          const directory = `${server.config.root}/src/tokens`
          const file = `${directory}/${isRadii ? 'radii' : isThemes ? 'themes' : 'primitives'}.css`
          const { base, saved: current } = readPublication(file)
          if (read) {
            if (isThemes && current) {
              const { revision, colors, roleVersion } = current
              return reply(200, { revision, colors, roleVersion })
            }
            return reply(200, current)
          }
          if (!value || typeof value !== 'object' || !('revision' in value)) {
            return reply(400, 'Invalid publication.')
          }
          if (value.revision !== (current?.revision ?? null)) {
            return reply(409, 'Settings changed in another tab. Reset to load the latest version.')
          }
          if (isRadii) {
            if (!('shapes' in value) || !validShapes(value.shapes)) return reply(400, 'Invalid radii.')
            if (!('smoothing' in value) || !validSmoothing(value.smoothing)) return reply(400, 'Invalid smoothing.')
            const saved = { revision: randomUUID(), shapes: value.shapes, smoothing: value.smoothing }
            const lines = Object.entries(declarations(saved.shapes)).map(([key, mode]) => `  ${key}: ${mode};`)
            lines.unshift(`  --blank-corner-smoothing: ${saved.smoothing};`)
            writeCss(file, [':root {', ...lines, '}', ''].join('\n') + revisionComment(saved))
            return reply(200, saved)
          }
          if (isThemes) {
            if (!('roleVersion' in value) || value.roleVersion !== architecture.roleVersion) {
              return reply(409, 'Theme roles changed. Reload Themes before publishing.')
            }
            if (!('colors' in value)) return reply(400, 'Invalid theme publication.')
            let saved
            try {
              saved = parseThemes({ colors: value.colors, revision: randomUUID() }, true)
            } catch {
              return reply(400, 'Invalid theme colors.')
            }
            const publication = { ...saved, roleVersion: architecture.roleVersion }
            const { css, defaults } = updateThemeCss(base, saved.colors, current?.defaults)
            writeCss(file, css + revisionComment({ ...publication, defaults }))
            reply(200, publication)
          } else {
            if (!('palette' in value) || !isColorPrimitivePalette(value.palette)
              || !('recipe' in value) || !validRecipe(value.recipe)) {
              return reply(400, 'Invalid recipe or color primitives.')
            }
            const declarations = new Map(Object.entries(value.palette).map(([name, color]) => [
              colorCssName(name), hexToOklchCss(color),
            ]))
            const css = base.replace(/^(  (--blank-[a-z0-9-]+): )[^;]+;/gm, (line, prefix, name) => {
              const color = declarations.get(name)
              if (!color) return line
              declarations.delete(name)
              return `${prefix}${color};`
            })
            const added = [...declarations].map(([name, color]) => `  ${name}: ${color};\n`).join('')
            const saved = { revision: randomUUID(), recipe: value.recipe, palette: value.palette }
            writeCss(file, css.replace(/}\n$/, `${added}}\n`) + revisionComment(saved))
            reply(200, saved)
          }
        } catch (error) {
          server.config.logger.error(String(error))
          reply(500, 'Could not update workspace tokens.')
        }
      })
    },
  }
}
