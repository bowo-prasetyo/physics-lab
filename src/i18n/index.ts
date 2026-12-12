import { ref, watch } from 'vue'
import { legacyAddress, parseAddress, withinBase } from '@/addresses'
import { DEFAULT_LOCALE, initialLocale, type Locale } from './locales'
import { translate, type MessageKey } from './messages'

const STORAGE_KEY = 'physica-locale'

/** The language the page's address names, if any (src/addresses.ts). Old `#/` and `?lang=` addresses count too. */
function readAddressLanguage(): Locale | null {
  if (typeof window === 'undefined') return null
  const base = import.meta.env.BASE_URL
  const url = new URL(window.location.href)
  return parseAddress(legacyAddress(url, base) ?? withinBase(url.pathname, base)).language
}

/**
 * The language the address names, or null at a page's default address. The
 * router's history (src/addressHistory.ts) keeps it in step with the address.
 */
export const addressLanguage = ref<Locale | null>(readAddressLanguage())

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return addressLanguage.value ?? DEFAULT_LOCALE

  let stored: string | null = null
  try {
    stored = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage can be unavailable in private browsing or restricted environments.
  }

  return initialLocale({
    address: addressLanguage.value,
    stored,
    languages: window.navigator.languages?.length ? window.navigator.languages : [window.navigator.language],
  })
}

export const locale = ref<Locale>(readInitialLocale())

// An address in another language, reached by going back, brings its language.
watch(addressLanguage, (language) => {
  if (language) locale.value = language
})

// The page's language follows the language. Its title and description follow
// the page too, so the router sets them (src/documentHead.ts).
watch(locale, (nextLocale) => {
  if (typeof document !== 'undefined') document.documentElement.lang = nextLocale
}, { immediate: true })

/**
 * The learner chose a language: switch to it and remember it. At an address
 * that names a language, the address moves to the chosen one, so it keeps
 * naming the language the page is in; a default address stays as it is.
 */
export function setLocale(nextLocale: Locale): void {
  locale.value = nextLocale
  if (addressLanguage.value) addressLanguage.value = nextLocale
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(STORAGE_KEY, nextLocale)
  } catch {
    // The selected language remains active for this session.
  }
}

export function t(key: MessageKey): string {
  return translate(locale.value, key)
}

export { DEFAULT_LOCALE, LOCALE_OPTIONS, SUPPORTED_LOCALES, isLocale } from './locales'
export type { Locale } from './locales'
export type { MessageKey } from './messages'
