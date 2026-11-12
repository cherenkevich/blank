export function dragCompression(overshoot: number) {
  const distance = Math.abs(overshoot)
  return 0.16 * distance / (distance + 24)
}
