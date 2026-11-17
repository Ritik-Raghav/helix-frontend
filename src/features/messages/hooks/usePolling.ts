import { useEffect, useRef } from 'react'

/** Calls `task` every `intervalMs` while the tab is visible, and once when it becomes visible again. */
export function usePolling(task: () => Promise<unknown>, intervalMs: number) {
  const taskRef = useRef(task)
  useEffect(() => {
    taskRef.current = task
  }, [task])

  useEffect(() => {
    let busy = false
    const run = () => {
      if (busy || document.visibilityState !== 'visible') return
      busy = true
      void taskRef.current().finally(() => {
        busy = false
      })
    }
    const timer = window.setInterval(run, intervalMs)
    document.addEventListener('visibilitychange', run)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', run)
    }
  }, [intervalMs])
}
