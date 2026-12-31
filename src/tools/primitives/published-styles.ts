const stylesheetUrl = '/api/primitivo/palette?format=css'
let stylesheet = document.querySelector<HTMLLinkElement>(`link[href="${stylesheetUrl}"]`)
let pending = false
let publicationQueued = false

export function refreshPublishedStyles(afterPublication = false) {
  if (import.meta.env.DEV) return
  if (pending) {
    publicationQueued ||= afterPublication
    return
  }
  pending = true
  const next = document.createElement('link')
  next.rel = 'stylesheet'
  next.href = stylesheetUrl
  function finish() {
    pending = false
    if (publicationQueued) {
      publicationQueued = false
      refreshPublishedStyles()
    }
  }

  next.onload = () => {
    stylesheet?.remove()
    stylesheet = next
    finish()
  }
  next.onerror = () => {
    next.remove()
    finish()
  }
  document.head.append(next)
}

export function watchPublishedStyles() {
  if (!import.meta.env.VITE_PUBLISHED_TOKENS) void import('../../tokens/radii.css')
  if (import.meta.env.DEV) return
  if (!stylesheet) refreshPublishedStyles()
  window.addEventListener('focus', () => refreshPublishedStyles())
  window.setInterval(() => {
    if (!document.hidden) refreshPublishedStyles()
  }, 30_000)
}
