import type { MeResponse } from '@/features/auth/model/types'

/**
 * The signed-in guest for this browser tab, so a reload shows the app at once while GET /auth/me
 * re-checks in the background (it still signs the guest out if the session has ended). Tab-only
 * (sessionStorage), and cleared on sign-in, sign-up and sign-out.
 */
const KEY = 'helixa.me'

export function readCachedMe(): MeResponse | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as MeResponse) : null
  } catch {
    return null
  }
}

export function writeCachedMe(me: MeResponse) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(me))
  } catch {
    // Storage unavailable (private mode): the app simply waits for the check as before.
  }
}

export function clearCachedMe() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Nothing stored.
  }
}
