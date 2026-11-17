import { PractitionerAvatar } from '@/features/consultations/components/PractitionerAvatar/PractitionerAvatar'
import { cx } from '@/lib/cx'
import { TOPIC_ICONS, TOPIC_TONE } from '../../model/visuals'
import type { StaffPerson, TopicKey } from '../../model/types'
import styles from './ThreadAvatar.module.css'

interface ThreadAvatarProps {
  topic: TopicKey
  staff?: StaffPerson | null
  size?: 'sm' | 'md'
}

/** The team member's portrait when they have a public one, otherwise the topic's icon in a disc. */
export function ThreadAvatar({ topic, staff, size = 'sm' }: ThreadAvatarProps) {
  if (staff?.photoUrl) return <PractitionerAvatar photoUrl={staff.photoUrl} size={size} />
  const Icon = TOPIC_ICONS[topic]
  return (
    <span className={cx(styles.disc, styles[size])} data-tone={TOPIC_TONE[topic]} aria-hidden>
      <Icon strokeWidth={1.6} />
    </span>
  )
}
