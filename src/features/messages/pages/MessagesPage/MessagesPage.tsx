import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MessageSquareText, PenLine, RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { FilterTabs } from '@/features/results/components/FilterTabs/FilterTabs'
import { fadeUp, stagger } from '@/lib/motion'
import { Conversation } from '../../components/Conversation/Conversation'
import { NewMessageDialog } from '../../components/NewMessageDialog/NewMessageDialog'
import { NotificationsPanel } from '../../components/NotificationsPanel/NotificationsPanel'
import { SecureNotice } from '../../components/SecureNotice/SecureNotice'
import { ThreadList } from '../../components/ThreadList/ThreadList'
import { useInbox } from '../../hooks/useInbox'
import { refreshUnread, useUnreadCounts } from '../../hooks/useUnreadCounts'
import type { TopicKey } from '../../model/types'
import styles from './MessagesPage.module.css'

type Tab = 'messages' | 'notifications'
const NOTIFICATIONS = 'notifications'

/** G46: secure conversations with the HELIXA team, and notifications. */
export function MessagesPage() {
  const { threadId } = useParams()
  const navigate = useNavigate()
  const tab: Tab = threadId === NOTIFICATIONS ? 'notifications' : 'messages'
  const openId = tab === 'messages' ? threadId : undefined
  const { state, retry, replace, refresh } = useInbox()
  const counts = useUnreadCounts()
  const [composing, setComposing] = useState(false)
  const [params, setParams] = useSearchParams()

  // /messages?compose=GENERAL&subject=… opens the New message window for that recipient (links from other pages).
  const compose = params.get('compose')
  const presetTopic: TopicKey | undefined =
    state.status === 'ready' ? state.data.topics.find((item) => item.key === compose)?.key : undefined
  const presetSubject = compose ? (params.get('subject')?.slice(0, 120) ?? undefined) : undefined
  const dialogOpen = composing || (Boolean(compose) && state.status === 'ready')
  const closeDialog = () => {
    setComposing(false)
    if (compose) setParams({}, { replace: true })
  }

  // Opening a conversation marks its replies read on the server; reflect that in the list at once.
  useEffect(() => {
    if (!openId || state.status !== 'ready') return
    const thread = state.data.threads.find((item) => item.id === openId)
    if (!thread?.unread) return
    replace({
      ...state.data,
      unread: Math.max(0, state.data.unread - thread.unread),
      threads: state.data.threads.map((item) => (item.id === openId ? { ...item, unread: 0 } : item)),
    })
  }, [openId, state, replace])

  const tabs = useMemo(
    () => [
      { value: 'messages' as const, label: 'Messages', count: counts.messages || undefined },
      { value: 'notifications' as const, label: 'Notifications', count: counts.notifications || undefined },
    ],
    [counts],
  )

  const threads = state.status === 'ready' ? state.data.threads : []
  const topics = state.status === 'ready' ? state.data.topics : []

  return (
    <motion.div
      className={styles.page}
      data-open={openId ? 'conversation' : undefined}
      variants={stagger(0.08, 0.04)}
      initial="hidden"
      animate="visible"
    >
      <title>{tab === 'notifications' ? 'Notifications · HELIXA' : 'Messages · HELIXA'}</title>

      <motion.header className={styles.header} variants={fadeUp}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Messages</h1>
          <p className={styles.lead}>Write securely to your HELIXA team, and keep up with updates about your care.</p>
        </div>
        <div className={styles.toolbar}>
          <FilterTabs
            options={tabs}
            value={tab}
            label="Messages and notifications"
            onChange={(value) => navigate(value === 'notifications' ? `/messages/${NOTIFICATIONS}` : '/messages')}
          />
          {tab === 'messages' && threads.length > 0 && (
            <Button size="sm" onClick={() => setComposing(true)} iconStart={<PenLine size={15} aria-hidden />}>
              New message
            </Button>
          )}
        </div>
      </motion.header>

      {tab === 'notifications' ? (
        <NotificationsPanel />
      ) : state.status === 'loading' ? (
        <div className={styles.panel} aria-busy="true" aria-label="Loading your messages">
          <div className={styles.listPane}>
            <div className={styles.skeletons}>
              <Skeleton height="4rem" radius="lg" />
              <Skeleton height="4rem" radius="lg" />
              <Skeleton height="4rem" radius="lg" />
            </div>
          </div>
          <div className={styles.detailPane} />
        </div>
      ) : state.status === 'error' ? (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      ) : threads.length === 0 && !openId ? (
        <Card tone="ivory" className={styles.empty}>
          <MessageSquareText size={24} strokeWidth={1.3} className={styles.emptyIcon} aria-hidden />
          <p className={styles.emptyTitle}>No messages yet</p>
          <p className={styles.emptyText}>
            Questions about your care, results, orders or voyage? Write to your HELIXA team here. Replies arrive in this
            page, and we'll let you know by email.
          </p>
          <Button onClick={() => setComposing(true)} iconStart={<PenLine size={16} aria-hidden />}>
            Write to your HELIXA team
          </Button>
          <SecureNotice className={styles.emptyNotice} />
        </Card>
      ) : (
        <motion.div className={styles.panel} variants={fadeUp}>
          <div className={styles.listPane}>
            <ThreadList threads={threads} activeId={openId} />
            <SecureNotice className={styles.listNotice} />
          </div>
          <div className={styles.detailPane}>
            {openId ? (
              <Conversation
                key={openId}
                threadId={openId}
                onSent={() => {
                  void refresh()
                  void refreshUnread()
                }}
              />
            ) : (
              <div className={styles.choose}>
                <MessageSquareText size={26} strokeWidth={1.2} aria-hidden />
                <p className={styles.chooseTitle}>Choose a conversation</p>
                <p className={styles.chooseText}>Or start a new one with your HELIXA team.</p>
                <Button variant="secondary" size="sm" onClick={() => setComposing(true)} iconStart={<PenLine size={15} aria-hidden />}>
                  New message
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      )}

      <NewMessageDialog
        key={compose ? `${compose}:${state.status}` : 'new'}
        open={dialogOpen}
        topics={topics}
        initialTopic={presetTopic}
        initialSubject={presetSubject}
        onClose={closeDialog}
        onCreated={() => {
          closeDialog()
          void refresh()
        }}
      />
    </motion.div>
  )
}
