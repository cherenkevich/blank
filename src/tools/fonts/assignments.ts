import { readAssignment, writeAssignment } from './cache'

export const roles = ['Display', 'Body', 'Accent', 'Mono'] as const
export type Role = typeof roles[number]
export const defaults = {
  Display: [400, 700], Body: [400, 500, 500], Accent: [500], Mono: [400],
}
export type Choice = { id: string; weight: number }
export type Assignment = {
  key: string
  name: string
  choices: Choice[]
  preview?: string
  features: string[]
  files: Record<string, ArrayBuffer>
}
export const current = new Map<Role, Assignment>()
const installed = new Map<Role, FontFace[]>()

async function install(role: Role, value: Assignment, persist = false) {
  const root = document.documentElement.style
  const family = '--blank-font-family-' + role.toLowerCase()
  const faces = await Promise.all(value.choices.map(async ({ id, weight }, index) => {
    const face = new FontFace('Blank' + role + (index === 2 ? 2 : 0), value.files[id], {
      weight: String(weight), variationSettings: '"wght" ' + weight, featureSettings: value.features.map(tag => '"' + tag + '"').join(', ') || 'normal',
    })
    return face.load()
  }))
  if (persist) await writeAssignment(role, value)
  installed.get(role)?.forEach(face => document.fonts.delete(face))
  faces.forEach(face => document.fonts.add(face))
  installed.set(role, faces)
  current.set(role, value)
  root.setProperty(family, faces[0].family)
  const prefix = role === 'Display' ? 'heading' : role.toLowerCase()
  const sizes = role === 'Accent' ? [''] : role === 'Mono' ? [] : ['-l', '-m', '-s', '-xs']
  function set(token: string, index: number, emphasis = false) {
    const base = '--blank-typography-' + token + '-font-'
    if (!emphasis) root.setProperty(base + 'family', faces[index].family)
    root.setProperty(base + 'weight' + (emphasis ? '-emphasis' : ''), String(value.choices[index].weight))
  }
  for (const size of sizes) {
    set(prefix + size, 0)
    if (size) set(prefix + size, 1, true)
  }
  if (role === 'Body') {
    for (const size of ['l', 'm', 's']) set('label-' + size, 2)
  }
}

export const ready = Promise.all(roles.map(async role => {
  const value = await readAssignment<Assignment>(role)
  if (value) await install(role, value)
})).catch(error => console.warn('Could not restore local fonts', error))

export const apply = (role: Role, value: Assignment) => install(role, value, true)
