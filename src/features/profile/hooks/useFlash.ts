import { useCallback, useEffect, useState } from 'react'

const SHOW_MS = 5000

/** A confirmation that folds away by itself after a few seconds ("Your details are saved."). */
export function useFlash(ms = SHOW_MS) {
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(null), ms)
    return () => window.clearTimeout(timer)
  }, [message, ms])

  const clear = useCallback(() => setMessage(null), [])
  return [message, setMessage, clear] as const
}
