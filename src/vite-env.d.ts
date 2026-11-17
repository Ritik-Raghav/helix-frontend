/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_CONCIERGE_EMAIL?: string
  readonly VITE_CONCIERGE_PHONE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
