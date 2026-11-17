import { useCallback, useMemo, useState } from 'react'
import { useRemote } from '@/hooks/useRemote'
import { toApiError } from '@/lib/api/errors'
import { getConversation, sendMessage } from '../api/messagesApi'
import type { Attachment, Conversation, Message } from '../model/types'
import { usePolling } from './usePolling'
import { refreshUnread } from './useUnreadCounts'

const THREAD_POLL_MS = 15_000

export interface Outgoing {
  clientRef: string
  body: string
  attachments: Attachment[]
  createdAt: string
  status: 'sending' | 'failed'
  error?: string
}

function sendError(err: unknown) {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return "Not sent. Check your connection."
  if (error.status === 429 || (error.status && error.status < 500 && error.code !== 'VALIDATION_ERROR')) return error.message
  return 'Not sent. Please try again.'
}

const withMessage = (conversation: Conversation, message: Message): Conversation => ({
  ...conversation,
  thread: {
    ...conversation.thread,
    closed: false,
    lastMessageAt: message.sentAt,
    lastMessage: { preview: message.body, sentAt: message.sentAt, fromGuest: message.from === 'guest' },
  },
  messages: [...conversation.messages.filter((item) => item.id !== message.id), message],
})

/**
 * One conversation: loads it (marking the team's replies as read), checks for replies every 15 seconds,
 * and sends with an optimistic "Sending…" bubble that turns into "Not sent · Try again" on failure.
 */
export function useConversation(threadId: string, onSent: () => void) {
  const remote = useRemote(
    () =>
      getConversation(threadId).then((conversation) => {
        void refreshUnread()
        return conversation
      }),
    `messages:thread:${threadId}`,
    "We couldn't load this conversation. Please try again.",
    "This conversation isn't available.",
  )
  const { state, replace } = remote
  const [outgoing, setOutgoing] = useState<Outgoing[]>([])

  const refresh = useCallback(
    () =>
      getConversation(threadId)
        .then((conversation) => {
          replace(conversation)
          void refreshUnread()
        })
        .catch(() => undefined),
    [threadId, replace],
  )
  usePolling(refresh, THREAD_POLL_MS)

  const deliver = useCallback(
    async (item: Outgoing) => {
      setOutgoing((list) => [...list.filter((entry) => entry.clientRef !== item.clientRef), { ...item, status: 'sending', error: undefined }])
      try {
        const message = await sendMessage(threadId, {
          body: item.body,
          attachmentIds: item.attachments.map((file) => file.id),
          clientRef: item.clientRef,
        })
        setOutgoing((list) => list.filter((entry) => entry.clientRef !== item.clientRef))
        if (state.status === 'ready') replace(withMessage(state.data, message))
        else void refresh()
        onSent()
      } catch (err) {
        setOutgoing((list) =>
          list.map((entry) => (entry.clientRef === item.clientRef ? { ...entry, status: 'failed', error: sendError(err) } : entry)),
        )
      }
    },
    [threadId, state, replace, refresh, onSent],
  )

  const send = useCallback(
    (body: string, attachments: Attachment[]) =>
      deliver({ clientRef: crypto.randomUUID(), body, attachments, createdAt: new Date().toISOString(), status: 'sending' }),
    [deliver],
  )

  const resend = useCallback(
    (clientRef: string) => {
      const item = outgoing.find((entry) => entry.clientRef === clientRef)
      if (item) void deliver(item)
    },
    [outgoing, deliver],
  )

  const discard = useCallback(
    (clientRef: string) => setOutgoing((list) => list.filter((entry) => entry.clientRef !== clientRef)),
    [],
  )

  // A reply that arrived by polling may already contain a message still shown as sending.
  const pending = useMemo(() => {
    if (state.status !== 'ready') return outgoing
    const stored = new Set(state.data.messages.map((message) => message.clientRef).filter(Boolean))
    return outgoing.filter((item) => !stored.has(item.clientRef))
  }, [state, outgoing])

  return { ...remote, outgoing: pending, send, resend, discard }
}
