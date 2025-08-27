/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LIFF_ID_PRODUCTION: string
  readonly VITE_LIFF_CHANNEL_ID: string
  readonly VITE_LIFF_ID_STAGING: string
  readonly VITE_API_URL: string
  readonly VITE_KAIA_RPC_URL: string
  readonly VITE_ENVIRONMENT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}