export const DEFAULT_LOCALE = 'en' as const

export const SUPPORTED_LOCALES = ['en', 'id', 'ja'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string; nativeLabel: string }> = [
  { value: 'en', label: 'English', nativeLabel: 'English' },
  { value: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia' },
  { value: 'ja', label: 'Japanese', nativeLabel: '日本語' },
]

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && SUPPORTED_LOCALES.some((locale) => locale === value)
}

/** Resolve browser language preferences to one of the locales shipped by Physica. */
export function detectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const normalized = language.toLowerCase()
    if (normalized === 'id' || normalized.startsWith('id-')) return 'id'
    if (normalized === 'ja' || normalized.startsWith('ja-')) return 'ja'
    if (normalized === 'en' || normalized.startsWith('en-')) return 'en'
  }
  return DEFAULT_LOCALE
}

/**
 * Where Physica is published. Each language has its own address, `?lang=id`
 * (docs/product/FAMILY.md, principle 6), so a link or a search engine can open
 * Physica in that language; the address with no `lang` follows the learner's
 * saved or browser language. index.html lists these addresses for search
 * engines (hreflang), as does public/sitemap.xml; a test checks both.
 */
export const SITE_URL = 'https://bowo-prasetyo.github.io/physics-lab/'

/** Physica's address in one language, or with no language for the default. */
export function languageAddress(locale?: Locale): string {
  return locale ? `${SITE_URL}?lang=${locale}` : SITE_URL
}

/** The language named by an address's `?lang=`, if Physica supports it. */
export function addressLocale(search: string): Locale | null {
  const value = new URLSearchParams(search).get('lang')
  return isLocale(value) ? value : null
}

/**
 * The language Physica opens in: the address's `?lang=`, else the learner's
 * saved choice, else the browser's languages, else English. index.html runs
 * the same order before the first paint.
 */
export function initialLocale(options: { search: string; stored: unknown; languages: readonly string[] }): Locale {
  return addressLocale(options.search) ?? (isLocale(options.stored) ? options.stored : detectLocale(options.languages))
}
