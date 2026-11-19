import type { PaletteColor } from '../../tokens/paletteColors'

// Keep the original hash slots. Yellow replaces Amber in its former slot.
const avatarColors = ['red', 'yellow', 'green', 'blue', 'orange', 'yellow', 'cyan', 'purple', 'pink'] as const satisfies readonly PaletteColor[]

export function getAvatarColor(initials: string) {
  const letters = initials.trim()
  if (!/^[a-z]{1,2}$/i.test(letters)) return 'default'

  let index = 0
  for (const letter of letters.toUpperCase()) {
    index = (index * 31 + letter.charCodeAt(0) - 65) % avatarColors.length
  }
  return avatarColors[index]
}
