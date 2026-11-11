export const avatarColors = ['red', 'amber', 'green', 'blue', 'orange', 'yellow', 'cyan', 'purple', 'pink'] as const

export function getAvatarColor(initials: string) {
  const letters = initials.trim()
  if (!/^[a-z]{1,2}$/i.test(letters)) return 'default'

  let index = 0
  for (const letter of letters.toUpperCase()) {
    index = (index * 31 + letter.charCodeAt(0) - 65) % avatarColors.length
  }
  return avatarColors[index]
}
