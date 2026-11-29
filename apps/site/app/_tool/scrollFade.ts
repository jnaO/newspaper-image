// The fade of the scroll demo: 0 while the figure's top is at or
// below 90% of the viewport height, 1 once it is at or above 10%.
export function scrollFade(top: number, viewport: number) {
  const start = viewport * 0.9
  const end = viewport * 0.1
  return Math.min(
    Math.max((start - top) / (start - end), 0),
    1
  )
}
