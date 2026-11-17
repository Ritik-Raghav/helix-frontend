import { useCallback } from 'react'
import { useRemote } from '@/hooks/useRemote'
import { usePolling } from './usePolling'
import { getInbox } from '../api/messagesApi'
import { setUnread } from './useUnreadCounts'

const INBOX_POLL_MS = 30_000

/** The guest's conversations, refreshed quietly every 30 seconds while the page is visible. */
export function useInbox() {
  const remote = useRemote(getInbox, 'messages:inbox', "We couldn't load your messages. Please try again.")
  const { replace } = remote

  const refresh = useCallback(
    () =>
      getInbox()
        .then((inbox) => {
          replace(inbox)
          setUnread({ messages: inbox.unread })
        })
        .catch(() => undefined),
    [replace],
  )

  usePolling(refresh, INBOX_POLL_MS)
  return { ...remote, refresh }
}
