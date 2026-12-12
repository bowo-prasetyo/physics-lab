import { createSSRApp, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from '@/App.vue'
import { router } from '@/router'
import { addressLanguage, locale } from '@/i18n'
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from '@/i18n/locales'
import { formatAddress } from '@/addresses'
import { documentHead } from '@/documentHead'

/**
 * Renders every page in every language when the site is built
 * (scripts/prerender.mjs; docs/engineering/ADDRESSES.md), so each address
 * holds its page as HTML for search engines and for the first paint. The
 * app then mounts over it, in the learner's language. Not part of the app
 * bundle: only the build loads it, with a DOM from jsdom.
 */

/** Every page the router has: home, the learning path, the teacher guide, the assessment pilot and each experiment. */
export const PAGE_PATHS: readonly string[] = router
  .getRoutes()
  .filter((route) => !route.redirect && !route.path.includes(':'))
  .map((route) => route.path)

/** The pages search engines are told about: all of them. */
export const SITEMAP_PATHS: readonly string[] = PAGE_PATHS

/** Each page's addresses: the default one, then one per language. */
export const ADDRESS_LANGUAGES: readonly (Locale | null)[] = [null, ...SUPPORTED_LOCALES]

const app = createSSRApp(App).use(router)

/** One page at one address: where the build writes it, its language, its head and its HTML. */
export async function renderPage(path: string, language: Locale | null) {
  addressLanguage.value = language
  // The default address shows English until the app knows the learner's language.
  locale.value = language ?? DEFAULT_LOCALE
  await router.push(path)
  await router.isReady()
  await nextTick()
  const route = router.currentRoute.value
  return {
    file: `${formatAddress(path, language).slice(1)}index.html`,
    lang: locale.value,
    head: documentHead(route.path, route.name, locale.value, language),
    html: await renderToString(app),
  }
}

export { applyDocumentHead } from '@/documentHead'
export { sitemapXml } from '@/addresses'
