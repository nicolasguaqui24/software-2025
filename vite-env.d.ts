/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_URL: string;
  // agregá más si tenés otras VITE_* variables
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}