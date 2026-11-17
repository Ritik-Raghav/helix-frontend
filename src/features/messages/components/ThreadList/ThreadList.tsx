import { Link } from 'react-router-dom'
import { cx } from '@/lib/cx'
import { listTime } from '../../model/format'
import type { ThreadSummary } from '../../model/types'
import { ThreadAvatar } from '../ThreadAvatar/ThreadAvatar'
import styles from './ThreadList.module.css'

interface ThreadListProps {
  threads: ThreadSummary[]
  activeId?: string
}

/** Conversations, newest first. Unread ones are bold with a teal count. */
export function ThreadList({ threads, activeId }: ThreadListProps) {
  return (
    <ul className={styles.list} aria-label="Conversations">
      {threads.map((thread) => {
        const unread = thread.unread > 0
        const preview = thread.lastMessage
          ? `${thread.lastMessage.fromGuest ? 'You: ' : ''}${thread.lastMessage.preview}`
          : 'No messages yet'
        return (
          <li key={thread.id}>
            <Link
              to={`/messages/${thread.id}`}
              className={cx(styles.row, unread && styles.unread)}
              aria-current={thread.id === activeId ? 'page' : undefined}
            >
              <ThreadAvatar topic={thread.topic} staff={thread.staff} />
              <span className={styles.body}>
                <span className={styles.top}>
                  <span className={styles.title}>{thread.staff?.name ?? thread.title}</span>
                  <time className={styles.time} dateTime={thread.lastMessageAt}>
                    {listTime(thread.lastMessageAt)}
                  </time>
                </span>
                <span className={styles.subject}>
                  {thread.staff ? thread.title : null}
                  {thread.staff && thread.subject ? ' · ' : null}
                  {thread.subject}
                  {thread.closed && <span className={styles.closed}> · Closed</span>}
                </span>
                <span className={styles.bottom}>
                  <span className={styles.preview}>{preview}</span>
                  {unread && (
                    <span className={styles.count} aria-label={`${thread.unread} unread`}>
                      {thread.unread}
                    </span>
                  )}
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
