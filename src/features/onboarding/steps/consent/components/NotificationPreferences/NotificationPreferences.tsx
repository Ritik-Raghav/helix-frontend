import { useId, useState } from 'react'
import { Bell, Mail, MessageSquare, type LucideIcon } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Switch } from '@/components/ui/Switch/Switch'
import type { NotificationChannel, NotificationPreferences as Preferences } from '../../model/types'
import styles from './NotificationPreferences.module.css'

const CHANNELS: ReadonlyArray<{ channel: NotificationChannel; title: string; description: string; Icon: LucideIcon }> = [
  { channel: 'email', title: 'Email', description: 'Results ready, appointment updates and messages from your care team.', Icon: Mail },
  { channel: 'sms', title: 'SMS', description: 'Appointment reminders and delivery updates.', Icon: MessageSquare },
  { channel: 'push', title: 'Browser notifications', description: 'Alerts while you have HELIXA open in this browser.', Icon: Bell },
]

interface NotificationPreferencesProps {
  value: Preferences
  onChange: (channel: NotificationChannel, enabled: boolean) => void
}

/** Optional notification channels. Safety-critical messages are always sent (R-NOTIF-2). */
export function NotificationPreferences({ value, onChange }: NotificationPreferencesProps) {
  const id = useId()
  const [pushBlocked, setPushBlocked] = useState(false)

  // Browser notifications need the browser's own permission first.
  const handleChange = async (channel: NotificationChannel, enabled: boolean) => {
    if (channel === 'push' && enabled) {
      if (!('Notification' in window)) return setPushBlocked(true)
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') return setPushBlocked(true)
    }
    setPushBlocked(false)
    onChange(channel, enabled)
  }

  return (
    <div className={styles.wrapper}>
      <ul className={styles.list}>
        {CHANNELS.map(({ channel, title, description, Icon }) => {
          const labelId = `${id}-${channel}`
          return (
            <li key={channel} className={styles.row} data-on={value[channel] || undefined}>
              <span className={styles.icon} aria-hidden>
                <Icon size={16} strokeWidth={1.7} />
              </span>
              <span className={styles.text}>
                <span id={labelId} className={styles.title}>
                  {title}
                </span>
                <span className={styles.description}>{description}</span>
              </span>
              <Switch
                aria-labelledby={labelId}
                checked={value[channel]}
                onChange={(event) => void handleChange(channel, event.target.checked)}
              />
            </li>
          )
        })}
      </ul>
      <Collapse show={pushBlocked}>
        <p className={styles.blocked} role="status">
          Your browser blocked notifications. You can allow them in your browser settings and try again.
        </p>
      </Collapse>
    </div>
  )
}
