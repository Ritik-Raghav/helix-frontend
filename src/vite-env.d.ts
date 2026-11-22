/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_CONCIERGE_EMAIL?: string
  readonly VITE_CONCIERGE_PHONE?: string
  /** PayPal REST app client id (public); the payment step needs it when the backend has PayPal switched on. */
  readonly VITE_PAYPAL_CLIENT_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
