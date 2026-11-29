// The fade of the scroll demo: 0 while the figure's top is at or
// below 90% of the viewport height, 1 once it is at or above the end.
// The end is 10% of the viewport, or lowest (the figure's top at the
// page's maximum scroll) when that is lower.
export function scrollFade(
  top: number,
  viewport: number,
  lowest = Number.NEGATIVE_INFINITY
) {
  const start = viewport * 0.9
  const end = Math.max(viewport * 0.1, lowest)
  if (top <= end) return 1
  return Math.min(
    Math.max((start - top) / (start - end), 0),
    1
  )
}

export interface ScrollView {
  // The scroller's top in client coordinates (0 for the window).
  top: number
  height: number
  scrollHeight: number
  scrollTop: number
}

// scrollFade for a figure whose client top is figureTop, inside a
// scroller (the window or an element).
export function scrollFadeWithin(
  figureTop: number,
  view: ScrollView
) {
  const top = figureTop - view.top
  const room =
    view.scrollHeight - view.height - view.scrollTop
  return scrollFade(top, view.height, top - room)
}
