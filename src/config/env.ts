const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

if (!apiBaseUrl) {
  throw new Error('VITE_API_BASE_URL is not set. Add it to helix-frontend/.env (see .env.example).')
}

const optional = (value: string | undefined) => value?.trim() || null

export const env = {
  apiBaseUrl: apiBaseUrl.replace(/\/+$/, ''),
  /** Concierge Desk contact shown on /support; each is hidden when not set. */
  conciergeEmail: optional(import.meta.env.VITE_CONCIERGE_EMAIL),
  conciergePhone: optional(import.meta.env.VITE_CONCIERGE_PHONE),
  /** PayPal client id for the checkout buttons (public, not a secret). */
  paypalClientId: optional(import.meta.env.VITE_PAYPAL_CLIENT_ID),
} as const
