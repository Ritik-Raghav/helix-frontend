import { Check, CheckCheck, CircleAlert, Clock3 } from 'lucide-react'
import { cx } from '@/lib/cx'
import { messageTime } from '../../model/format'
import type { Attachment, StaffPerson } from '../../model/types'
import { AttachmentChip } from '../AttachmentChip/AttachmentChip'
import styles from './MessageBubble.module.css'

interface MessageBubbleProps {
  from: 'guest' | 'staff'
  sender?: StaffPerson | null
  /** Show the sender's name (first message in a run from the team). */
  showSender?: boolean
  body: string
  sentAt: string
  readAt?: string | null
  attachments: Attachment[]
  status?: 'sent' | 'sending' | 'failed'
  error?: string
  onRetry?: () => void
  onDiscard?: () => void
}

/** One message: the guest's in deep teal on the right, the team's in white on the left. */
export function MessageBubble({
  from,
  sender,
  showSender = false,
  body,
  sentAt,
  readAt,
  attachments,
  status = 'sent',
  error,
  onRetry,
  onDiscard,
}: MessageBubbleProps) {
  const mine = from === 'guest'

  return (
    <li className={cx(styles.item, mine ? styles.mine : styles.theirs)} data-status={status}>
      {!mine && showSender && sender && (
        <p className={styles.sender}>
          {sender.name}
          {sender.title && <span className={styles.senderTitle}> · {sender.title}</span>}
        </p>
      )}
      <div className={styles.bubble}>
        {body && <p className={styles.body}>{body}</p>}
        {attachments.length > 0 && (
          <div className={styles.files}>
            {attachments.map((file) => (
              <AttachmentChip key={file.id} attachment={file} onTeal={mine} />
            ))}
          </div>
        )}
      </div>
      <p className={styles.meta}>
        {status === 'sending' ? (
          <>
            <Clock3 size={12} aria-hidden /> Sending…
          </>
        ) : status === 'failed' ? (
          <span className={styles.failed} role="alert">
            <CircleAlert size={12} aria-hidden /> {error ?? 'Not sent.'}
            <button type="button" className={styles.action} onClick={onRetry}>
              Try again
            </button>
            <button type="button" className={styles.action} onClick={onDiscard}>
              Delete
            </button>
          </span>
        ) : (
          <>
            <time dateTime={sentAt}>{messageTime(sentAt)}</time>
            {mine &&
              (readAt ? (
                <span className={styles.read}>
                  <CheckCheck size={13} aria-hidden /> Read
                </span>
              ) : (
                <span className={styles.delivered}>
                  <Check size={13} aria-hidden /> Sent
                </span>
              ))}
          </>
        )}
      </p>
    </li>
  )
}
