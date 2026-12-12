import { ref, watch } from 'vue'
import { DEFAULT_LOCALE, initialLocale, type Locale } from './locales'
import { translate, type MessageKey } from './messages'

const STORAGE_KEY = 'physica-locale'

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE

  let stored: string | null = null
  try {
    stored = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage can be unavailable in private browsing or restricted environments.
  }

  return initialLocale({
    search: window.location.search,
    stored,
    languages: window.navigator.languages?.length ? window.navigator.languages : [window.navigator.language],
  })
}

export const locale = ref<Locale>(readInitialLocale())

// The page's language and its description for search engines follow the
// language. The title is Physica's name, which is not translated.
watch(locale, (nextLocale) => {
  if (typeof document === 'undefined') return
  document.documentElement.lang = nextLocale
  document.querySelector('meta[name="description"]')?.setAttribute('content', translate(nextLocale, 'meta.description'))
}, { immediate: true })

/**
 * The learner chose a language: switch to it and remember it. A `?lang=` in
 * the address would override that choice on the next visit, so it is removed,
 * keeping the rest of the address and the route.
 */
export function setLocale(nextLocale: Locale): void {
  locale.value = nextLocale
  if (typeof window === 'undefined') return

  const url = new URL(window.location.href)
  if (url.searchParams.has('lang')) {
    url.searchParams.delete('lang')
    window.history.replaceState(window.history.state, '', url)
  }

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
