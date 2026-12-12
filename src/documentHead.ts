import { pageAddress, pageAlternates } from '@/addresses'
import { getLocalizedModules } from '@/i18n/home-catalog'
import type { Locale } from '@/i18n/locales'
import { translate, type MessageKey } from '@/i18n/messages'

const BRAND = 'Physica'

/** Pages that are not experiments, by route name. */
const PAGE_TITLE_KEYS: Readonly<Record<string, MessageKey>> = {
  learning: 'page.title.learning',
  teachers: 'page.title.teachers',
  'assessment-pilot': 'page.title.assessmentPilot',
}

function experimentAt(path: string, locale: Locale) {
  for (const module of getLocalizedModules(locale)) {
    const experiment = module.experiments.find((e) => e.path === path)
    if (experiment) return experiment
  }
  return undefined
}

/**
 * The browser-tab title for a route in one language. Experiment pages use
 * their title from the localized catalogue, so the tab always matches the
 * home page and the learning path; other pages use a translated message.
 */
export function documentTitle(path: string, routeName: unknown, locale: Locale): string {
  const experiment = experimentAt(path, locale)
  if (experiment) return `${experiment.title} · ${BRAND}`
  const key = typeof routeName === 'string' ? PAGE_TITLE_KEYS[routeName] : undefined
  return key ? `${translate(locale, key)} · ${BRAND}` : BRAND
}

/**
 * The description search engines show for a path in one language: an
 * experiment's summary from the localized catalogue, else Physica's.
 */
export function pageDescription(path: string, locale: Locale): string {
  return experimentAt(path, locale)?.summary ?? translate(locale, 'meta.description')
}

/**
 * The page's head, as the build writes it into each page (scripts/prerender.mjs)
 * and as the app keeps it while the learner moves between pages: title,
 * description, the page's own address (canonical) and its address in every
 * language (hreflang). `language` is the one the address names, or null at
 * the default address.
 */
export function documentHead(path: string, routeName: unknown, locale: Locale, language: Locale | null) {
  return {
    title: documentTitle(path, routeName, locale),
    description: pageDescription(path, locale),
    canonical: pageAddress(path, language),
    alternates: pageAlternates(path),
  }
}
/** Write the head into the document, adding the address links the first time. */
export function applyDocumentHead(document: Document, head: ReturnType<typeof documentHead>): void {
  document.title = head.title
  headElement(document, 'meta[name="description"]', 'meta', { name: 'description' }).setAttribute('content', head.description)
  headElement(document, 'link[rel="canonical"]', 'link', { rel: 'canonical' }).setAttribute('href', head.canonical)
  for (const { hreflang, href } of head.alternates) {
    headElement(document, `link[rel="alternate"][hreflang="${hreflang}"]`, 'link', { rel: 'alternate', hreflang }).setAttribute('href', href)
  }
}

function headElement(document: Document, selector: string, tag: string, attributes: Record<string, string>): Element {
  const existing = document.head.querySelector(selector)
  if (existing) return existing
  const element = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  document.head.append(element)
  return element
}
