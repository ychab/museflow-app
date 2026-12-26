interface ViteTypeOptions {
  // An unknown variable fails the type check.
  strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
  /** The origin of the MuseFlow API, without a trailing slash. */
  readonly VITE_API_URL: string;
}
