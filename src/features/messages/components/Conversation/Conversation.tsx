import { Fragment, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { useConversation } from '../../hooks/useConversation'
import { dayLabel, sameDay } from '../../model/format'
import { ConversationAside } from '../ConversationAside/ConversationAside'
import { Composer } from '../Composer/Composer'
import { MessageBubble } from '../MessageBubble/MessageBubble'
import { ThreadAvatar } from '../ThreadAvatar/ThreadAvatar'
import styles from './Conversation.module.css'

interface ConversationProps {
  threadId: string
  /** Called after a message is sent, so the thread list can update. */
  onSent: () => void
}

const NEAR_BOTTOM_PX = 160

/** The open conversation: header, messages grouped by day, the composer, and "About" on wide screens. */
export function Conversation({ threadId, onSent }: ConversationProps) {
  const { state, retry, outgoing, send, resend, discard } = useConversation(threadId, onSent)
  const scroller = useRef<HTMLDivElement>(null)
  const seen = useRef({ count: 0, pending: 0 })

  const count = state.status === 'ready' ? state.data.messages.length : 0

  // Open at the latest message; afterwards follow new ones only when the guest is already near the bottom
  // or has just sent something.
  useLayoutEffect(() => {
    const node = scroller.current
    if (!node || state.status !== 'ready') return
    const first = seen.current.count === 0
    const sentByGuest = outgoing.length > seen.current.pending
    const nearBottom = node.scrollHeight - node.scrollTop - node.clientHeight < NEAR_BOTTOM_PX
    if (first || sentByGuest || nearBottom) node.scrollTop = node.scrollHeight
    seen.current = { count: Math.max(count, 1), pending: outgoing.length }
  }, [state.status, count, outgoing.length])

  if (state.status === 'loading') {
    return (
      <section className={styles.pane} aria-busy="true" aria-label="Loading the conversation">
        <div className={styles.header}>
          <Skeleton width="2.5rem" height="2.5rem" radius="pill" />
          <Skeleton width="12rem" height="1.25rem" />
        </div>
        <div className={styles.loading}>
          <Skeleton width="60%" height="4rem" radius="lg" />
          <Skeleton width="45%" height="3rem" radius="lg" className={styles.loadingMine} />
          <Skeleton width="55%" height="5rem" radius="lg" />
        </div>
      </section>
    )
  }

  if (state.status === 'error') {
    return (
      <section className={styles.pane}>
        <div className={styles.errorBox}>
          <Alert tone="error">{state.message}</Alert>
          <div className={styles.errorActions}>
            <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
              Try again
            </Button>
            <Link to={ROUTES.messages} className={styles.backLink}>
              Back to messages
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const { thread, messages } = state.data

  return (
    <div className={styles.layout}>
      <section className={styles.pane} aria-label={`Conversation with ${thread.staff?.name ?? thread.title}`}>
        <header className={styles.header}>
          <Link to={ROUTES.messages} className={styles.back} aria-label="Back to all messages">
            <ArrowLeft size={18} aria-hidden />
          </Link>
          <ThreadAvatar topic={thread.topic} staff={thread.staff} />
          <div className={styles.heading}>
            <h2 className={styles.title}>{thread.staff?.name ?? thread.title}</h2>
            <p className={styles.subtitle}>
              {[thread.staff ? thread.title : null, thread.subject].filter(Boolean).join(' · ') || thread.about.description}
            </p>
          </div>
        </header>

        <div ref={scroller} className={styles.scroll} tabIndex={0} aria-label="Messages">
          <ol className={styles.messages}>
            {messages.map((message, index) => {
              const previous = messages[index - 1]
              const newDay = !previous || !sameDay(previous.sentAt, message.sentAt)
              const showSender = message.from === 'staff' && (newDay || previous?.from !== 'staff')
              return (
                <Fragment key={message.id}>
                  {newDay && (
                    <li className={styles.day} aria-hidden={false}>
                      <span>{dayLabel(message.sentAt)}</span>
                    </li>
                  )}
                  <MessageBubble {...message} showSender={showSender} />
                </Fragment>
              )
            })}
            {outgoing.map((item) => (
              <MessageBubble
                key={item.clientRef}
                from="guest"
                body={item.body}
                sentAt={item.createdAt}
                attachments={item.attachments}
                status={item.status}
                error={item.error}
                onRetry={() => resend(item.clientRef)}
                onDiscard={() => discard(item.clientRef)}
              />
            ))}
          </ol>
          {thread.closed && (
            <p className={styles.closed}>This conversation was closed by the HELIXA team. Writing again reopens it.</p>
          )}
        </div>

        <Composer onSend={send} placeholder={`Message ${thread.staff?.name ?? thread.title}`} />
      </section>
      <ConversationAside thread={thread} />
    </div>
  )
}
