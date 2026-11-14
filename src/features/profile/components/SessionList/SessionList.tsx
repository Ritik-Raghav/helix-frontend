import { Laptop, Smartphone, TabletSmartphone } from 'lucide-react'
import { Button } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { formatMoment } from '../../model/format'
import type { SignedInSession } from '../../model/types'
import shared from '../shared/settings.module.css'
import styles from './SessionList.module.css'

const ICONS = { app: TabletSmartphone, phone: Smartphone, computer: Laptop, unknown: Laptop }

interface SessionListProps {
  sessions: SignedInSession[]
  busyId: string | null
  onEnd: (sessionId: string) => void
}

/** Devices signed in to this account, newest activity first; the current one is marked and can't be ended here. */
export function SessionList({ sessions, busyId, onEnd }: SessionListProps) {
  return (
    <ul className={shared.list}>
      {sessions.map((session) => {
        const Icon = ICONS[session.device.kind]
        return (
          <li key={session.id} className={shared.row}>
            <Icon size={18} strokeWidth={1.5} className={styles.icon} aria-hidden />
            <div className={shared.rowMain}>
              <p className={shared.rowTitle}>
                {session.device.label}
                {session.current && (
                  <Chip tone="success" dot className={styles.current}>
                    This device
                  </Chip>
                )}
              </p>
              <p className={shared.fine}>
                Signed in {formatMoment(session.signedInAt)} · last active {formatMoment(session.lastActiveAt)}
                {session.ipAddress ? ` · ${session.ipAddress}` : ''}
              </p>
            </div>
            {!session.current && (
              <Button size="sm" variant="ghost" loading={busyId === session.id} onClick={() => onEnd(session.id)}>
                Sign out
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
