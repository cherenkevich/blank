import { isColorPrimitivePalette } from './color-primitive-palette'
import type { ColorPrimitivePalette } from './color-primitive-palette'

const storageKey = 'blank:applied-color-primitives'
let stylesheet: HTMLStyleElement | undefined

function renderPalette(palette: ColorPrimitivePalette) {
  stylesheet ??= document.head.appendChild(document.createElement('style'))
  const declarations = Object.entries(palette).map(([name, hex]) => `--blank-${name.replaceAll('/', '-')}: ${hex};`)
  stylesheet.textContent = `:root { ${declarations.join(' ')} }`
}

export function applyColorPrimitives(palette: ColorPrimitivePalette) {
  if (!isColorPrimitivePalette(palette)) throw new Error('Invalid color primitives.')
  localStorage.setItem(storageKey, JSON.stringify(palette))
  renderPalette(palette)
}

export function loadAppliedColorPrimitives() {
  function update() {
    try {
      const palette: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
      if (isColorPrimitivePalette(palette)) renderPalette(palette)
      else stylesheet?.replaceChildren()
    } catch {
      stylesheet?.replaceChildren()
    }
  }

  update()
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) update()
  })
}
