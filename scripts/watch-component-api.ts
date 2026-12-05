import { execFile } from 'node:child_process'
import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const generator = fileURLToPath(new URL('./generate-api.mjs', import.meta.url))

export function watchComponentApi(): Plugin {
  return {
    name: 'blank-component-api',
    apply: 'serve',
    configureServer(server) {
      let timer: ReturnType<typeof setTimeout> | undefined
      let running = false
      let pending = false
      let previousWarnings = ''

      function generate() {
        pending = true
        if (running) return

        pending = false
        running = true
        execFile(process.execPath, [generator], { cwd: root }, (error, _stdout, stderr) => {
          running = false
          if (error) {
            server.config.logger.error(`Component API generation failed\n${stderr.trim() || error.message}`)
          } else {
            const warnings = stderr.trim()
            if (warnings && warnings !== previousWarnings) server.config.logger.warn(warnings)
            previousWarnings = warnings
          }
          if (pending) queue()
        })
      }

      function queue() {
        clearTimeout(timer)
        timer = setTimeout(generate, 150)
      }

      const watcher = server.watcher
      watcher.add([
        fileURLToPath(new URL('../src', import.meta.url)),
        fileURLToPath(new URL('../docs/components', import.meta.url)),
        generator,
        fileURLToPath(new URL('../tsconfig.app.json', import.meta.url)),
      ])
      watcher.on('all', (_event, file) => {
        const path = relative(root, file).replaceAll('\\', '/')
        if (
          (/^src\/.*\.(?:tsx?|css)$/.test(path) && !/\.stories\.tsx?$/.test(path)) ||
          /^docs\/components\/[^/]+\.md$/.test(path) ||
          path === 'scripts/generate-api.mjs' ||
          path === 'tsconfig.app.json'
        ) queue()
      })
      generate()
    },
  }
}
