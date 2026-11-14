/**
 * After a new deploy, a tab still running the previous build can ask for page code that no longer
 * exists. Reloading once loads the new build; a short guard stops a reload loop if a file is really broken.
 */
const KEY = 'helixa.reloadedForUpdate'
const GUARD_MS = 30_000

const PATTERNS = [
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
  /Unable to preload CSS/i,
  /'text\/html' is not a valid JavaScript MIME type/i,
]

export function isStaleBuildError(error: unknown) {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  return PATTERNS.some((pattern) => pattern.test(message))
}

/** Reloads the page unless it already did so in the last 30 seconds. Returns whether it is reloading. */
export function reloadForNewBuild(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0)
    if (Date.now() - last < GUARD_MS) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}

/** Vite reports failed code or style preloads with this event; handle it the same way. */
export function listenForStaleBuild() {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadForNewBuild()) event.preventDefault()
  })
}
