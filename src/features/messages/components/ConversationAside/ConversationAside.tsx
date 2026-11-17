import { Clock3, LockKeyhole, UsersRound } from 'lucide-react'
import { REPLY_TIME } from '../../model/visuals'
import type { Conversation } from '../../model/types'
import { ThreadAvatar } from '../ThreadAvatar/ThreadAvatar'
import { SecureNotice } from '../SecureNotice/SecureNotice'
import styles from './ConversationAside.module.css'

/** "About this conversation": who answers, how quickly, and who can see it. */
export function ConversationAside({ thread }: { thread: Conversation['thread'] }) {
  return (
    <aside className={styles.aside} aria-label="About this conversation">
      <p className={styles.eyebrow}>About this conversation</p>
      <div className={styles.who}>
        <ThreadAvatar topic={thread.topic} staff={thread.staff} size="md" />
        <div>
          <p className={styles.name}>{thread.staff?.name ?? thread.about.title}</p>
          <p className={styles.role}>{thread.staff?.title ?? 'HELIXA team'}</p>
        </div>
      </div>
      <p className={styles.description}>{thread.about.description}</p>
      <ul className={styles.facts}>
        <li>
          <Clock3 size={15} aria-hidden />
          {REPLY_TIME}
        </li>
        <li>
          <UsersRound size={15} aria-hidden />
          {thread.staff ? `${thread.staff.name} and the ${thread.about.title} team can read this.` : 'Only authorised HELIXA staff can read this.'}
        </li>
        <li>
          <LockKeyhole size={15} aria-hidden />
          Messages and files are encrypted.
        </li>
      </ul>
      <SecureNotice className={styles.notice} />
    </aside>
  )
}
