export type VerificationChannel = 'phone' | 'email'

/** A code box under the phone or email field: nothing sent yet, a code sent, or the value proved. */
export type CodeVerificationState =
  | { status: 'idle' }
  | { status: 'sent'; target: string; sentTo: string }
  | { status: 'verified'; target: string; token: string }

export const IDLE_VERIFICATION: CodeVerificationState = { status: 'idle' }

/** Editing the number or address after sending or verifying a code starts again for the new value. */
export const stateFor = (state: CodeVerificationState, target: string | null): CodeVerificationState =>
  state.status !== 'idle' && state.target !== target ? IDLE_VERIFICATION : state

/** The address as it will be saved, or null until it looks complete enough to send a code to. */
export function completeEmail(value: string | undefined) {
  const email = (value ?? '').trim().toLowerCase()
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null
}
