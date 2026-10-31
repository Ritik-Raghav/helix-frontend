import { useEffect, useState } from 'react'
import { CloudAlert, CloudCheck, LoaderCircle, ShieldCheck } from 'lucide-react'
import { useAssessment } from '../../hooks/useAssessment'
import styles from './AutosaveStatus.module.css'

function timeAgo(date: Date, now: number): string {
  const minutes = Math.floor((now - date.getTime()) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes === 1) return '1 min ago'
  if (minutes < 60) return `${minutes} min ago`
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** "Saved 2 min ago", "Saving…", or a calm warning when the server is unreachable. */
export function AutosaveStatus() {
  const { save } = useAssessment()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const content = {
    idle: { Icon: ShieldCheck, text: 'Answers save automatically' },
    saving: { Icon: LoaderCircle, text: 'Saving…' },
    saved: {
      Icon: CloudCheck,
      text: `Saved ${save.savedAt ? timeAgo(save.savedAt, now) : ''}`,
    },
    error: { Icon: CloudAlert, text: "Not saved yet. We'll keep trying." },
  }[save.state]

  return (
    <p className={styles.status} data-state={save.state} aria-live="polite">
      <content.Icon size={13} strokeWidth={2} className={styles.icon} aria-hidden />
      {content.text}
    </p>
  )
}
