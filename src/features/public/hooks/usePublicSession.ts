import { useEffect, useState } from 'react'
import { readCachedMe } from '@/features/app/session/meCache'
import { getMe } from '@/features/auth/api/authApi'
import { landingPathFor } from '@/features/auth/model/landing'
import type { MeResponse } from '@/features/auth/model/types'

export type PublicSession =
  | { status: 'checking' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; registered: boolean; home: string; firstName: string }

const toSession = (me: MeResponse): PublicSession => ({
  status: 'signed-in',
  registered: me.onboarding.currentStep === 'complete',
  home: landingPathFor(me.onboarding),
  firstName: me.user.fullName.split(/\s+/)[0] ?? '',
})

/** Public pages (Support, Privacy, Terms) work signed in or out: this only adjusts their actions. Never redirects. */
export function usePublicSession(): PublicSession {
  const [session, setSession] = useState<PublicSession>(() => {
    const cached = readCachedMe()
    return cached ? toSession(cached) : { status: 'checking' }
  })

  useEffect(() => {
    let active = true
    getMe()
      .then((me) => active && setSession(toSession(me)))
      .catch(() => active && setSession({ status: 'signed-out' }))
    return () => {
      active = false
    }
  }, [])

  return session
}
