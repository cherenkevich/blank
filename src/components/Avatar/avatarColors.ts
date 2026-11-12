import { paletteColors } from '../../tokens/paletteColors'

export function getAvatarColor(initials: string) {
  const letters = initials.trim()
  if (!/^[a-z]{1,2}$/i.test(letters)) return 'default'

  let index = 0
  for (const letter of letters.toUpperCase()) {
    index = (index * 31 + letter.charCodeAt(0) - 65) % paletteColors.length
  }
  return paletteColors[index]
}
