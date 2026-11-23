import type { PaletteColor } from '../paletteColors'

// Keep the original hash slots so only retired colors are reassigned.
const avatarColors = ['red', 'yellow', 'green', 'blue', 'orange', 'yellow', 'green', 'blue', 'red'] as const satisfies readonly PaletteColor[]

export function getAvatarColor(initials: string) {
  const letters = initials.trim()
  if (!/^[a-z]{1,2}$/i.test(letters)) return 'default'

  let index = 0
  for (const letter of letters.toUpperCase()) {
    index = (index * 31 + letter.charCodeAt(0) - 65) % avatarColors.length
  }
  return avatarColors[index]
}
