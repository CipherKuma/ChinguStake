/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LIFF_ID_DEVELOP: string
  readonly VITE_LIFF_ID_REVIEW: string
  readonly VITE_LIFF_ID_PUBLISHED: string
  readonly VITE_APP_ENV: string
  readonly VITE_APP_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}