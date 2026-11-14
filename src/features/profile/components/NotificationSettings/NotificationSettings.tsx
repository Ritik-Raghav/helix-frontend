import { useId, useState } from 'react'
import { Bell, Mail, MessageSquareText, Smartphone } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Alert } from '@/components/ui/Alert/Alert'
import { Switch } from '@/components/ui/Switch/Switch'
import { saveNotifications } from '../../api/profileApi'
import { messageFor } from '../../model/errors'
import type { NotificationChannels, Profile } from '../../model/types'
import { ProfileSection } from '../ProfileSection/ProfileSection'
import shared from '../shared/settings.module.css'
import styles from './NotificationSettings.module.css'

const CHANNELS = [
  { key: 'email', icon: Mail, title: 'Email', text: 'Appointment confirmations, delivery updates and reminders.' },
  { key: 'sms', icon: MessageSquareText, title: 'Text message', text: 'Short reminders before appointments and deliveries.' },
  { key: 'push', icon: Smartphone, title: 'App notifications', text: 'Alerts from the HELIXA app on your phone.' },
] as const

function ChannelRow({
  channel,
  on,
  busy,
  onChange,
}: {
  channel: (typeof CHANNELS)[number]
  on: boolean
  busy: boolean
  onChange: (on: boolean) => void
}) {
  const titleId = useId()
  const Icon = channel.icon
  return (
    <li className={shared.row}>
      <Icon size={18} strokeWidth={1.5} className={styles.icon} aria-hidden />
      <div className={shared.rowMain}>
        <p id={titleId} className={shared.rowTitle}>
          {channel.title}
        </p>
        <p className={shared.text}>{channel.text}</p>
      </div>
      <Switch checked={on} disabled={busy} aria-labelledby={titleId} onChange={(event) => onChange(event.target.checked)} />
    </li>
  )
}

interface NotificationSettingsProps {
  channels: NotificationChannels
  onSaved: (profile: Profile) => void
}

/** G47 notification channels. Saved on each switch; important safety messages are always sent (R-NOTIF-2). */
export function NotificationSettings({ channels, onSaved }: NotificationSettingsProps) {
  const [draft, setDraft] = useState(channels)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const change = async (key: keyof NotificationChannels, on: boolean) => {
    const next = { ...draft, [key]: on }
    setDraft(next)
    setBusy(true)
    setError(null)
    try {
      const profile = await saveNotifications(next)
      setDraft(profile.notifications)
      onSaved(profile)
    } catch (err) {
      setDraft(draft)
      setError(messageFor(err, "We couldn't save that change. Please try again."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ProfileSection
      id="notifications"
      icon={Bell}
      title="Notifications"
      description="Messages never include clinical details, only a note that something is waiting for you in HELIXA."
    >
      <ul className={shared.list}>
        {CHANNELS.map((channel) => (
          <ChannelRow
            key={channel.key}
            channel={channel}
            on={draft[channel.key]}
            busy={busy}
            onChange={(on) => void change(channel.key, on)}
          />
        ))}
      </ul>
      <Collapse show={Boolean(error)}>
        <Alert tone="error">{error}</Alert>
      </Collapse>
      <p className={shared.fine}>
        Notices inside HELIXA are always on. Important findings and changes to your onboard schedule are always sent, whatever
        you choose here.
      </p>
    </ProfileSection>
  )
}
