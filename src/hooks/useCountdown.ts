import { useCallback, useEffect, useState } from 'react'

/** Seconds remaining until a deadline; `restart(n)` starts a new n-second countdown. */
export function useCountdown(initialSeconds = 0) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + initialSeconds * 1000)
  const [now, setNow] = useState(() => Date.now())
  const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000))

  useEffect(() => {
    if (remaining <= 0) return
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [remaining])

  const restart = useCallback((seconds: number) => {
    const start = Date.now()
    setNow(start)
    setEndsAt(start + seconds * 1000)
  }, [])

  return { remaining, restart }
}
