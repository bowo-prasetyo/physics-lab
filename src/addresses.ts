import { isLocale, SITE_URL, SUPPORTED_LOCALES, type Locale } from '@/i18n/locales'

/**
 * Every page has an address in each language, and a default one
 * (docs/product/FAMILY.md, principle 6; docs/engineering/ADDRESSES.md):
 *
 *   /physics-lab/relativity/moving-clocks/      follows the learner's language
 *   /physics-lab/ja/relativity/moving-clocks/   always Japanese
 *
 * The build writes each address as a page of its own in its language, so a
 * search engine finds every page in every language. The router never sees
 * the language or the closing slash: `src/addressHistory.ts` adds them to the
 * browser's address and takes them away again, so routes, links and
 * `route.path` stay `/relativity/moving-clocks`.
 *
 * Paths here are relative to where Physica is published (Vite's base), and
 * start with a slash, as the router's do.
 */

/** A route's path, query and hash, split. */
function split(location: string): { path: string; rest: string } {
  const end = location.search(/[?#]/)
  return end < 0 ? { path: location, rest: '' } : { path: location.slice(0, end), rest: location.slice(end) }
}

/**
 * The address of a route in one language, or the default address with no
 * language: `/relativity/moving-clocks?level=advanced` in Japanese is
 * `/ja/relativity/moving-clocks/?level=advanced`. Page paths end with a slash, the
 * folder the build writes the page into.
 */
export function formatAddress(location: string, language: Locale | null): string {
  const { path, rest } = split(location)
  const parts = [language, path.replace(/^\/+|\/+$/g, '')].filter(Boolean)
  return parts.length ? `/${parts.join('/')}/${rest}` : `/${rest}`
}

/** The language an address names, and the route it shows. The inverse of formatAddress. */
export function parseAddress(address: string): { language: Locale | null; location: string } {
  const { path, rest } = split(address)
  const [first, ...others] = path.split('/').filter(Boolean)
  const language = isLocale(first) ? first : null
  const page = language ? others : [first, ...others].filter((part): part is string => Boolean(part))
  return { language, location: `/${page.join('/')}${rest}` }
}

/** Where an address in the browser starts, after Vite's base (`/physics-lab/`). */
export function withinBase(pathname: string, base: string): string {
  const root = base.replace(/\/$/, '')
  return pathname === root || pathname.startsWith(`${root}/`) ? pathname.slice(root.length) || '/' : pathname
}

/**
 * Physica's first addresses kept the page after `#` and the language in
 * `?lang=` (`/physics-lab/?lang=ja#/relativity/moving-clocks`). Links shared
 * that way, and old links from the sister apps, still open the right page in
 * the right language: this returns the address they now have, relative to the
 * base, or null when the address is already current.
 */
export function legacyAddress(url: URL, base: string): string | null {
  const lang = url.searchParams.get('lang')
  const hashRoute = url.hash.startsWith('#/') ? url.hash.slice(1) : null
  if (hashRoute === null && lang === null) return null

  const search = new URLSearchParams(url.searchParams)
  search.delete('lang')
  const current = parseAddress(withinBase(url.pathname, base))
  const language = current.language ?? (isLocale(lang) ? lang : null)
  if (hashRoute !== null) return formatAddress(hashRoute, language)

  const query = search.toString()
  return formatAddress(`${current.location}${query ? `?${query}` : ''}${url.hash}`, language)
}

/** The full published address of a page in one language, or its default address. */
export function pageAddress(path: string, language: Locale | null = null): string {
  return `${SITE_URL}${formatAddress(path, language).slice(1)}`
}

/** hreflang → address, for every language and the default (`x-default`). */
export function pageAlternates(path: string): ReadonlyArray<{ hreflang: string; href: string }> {
  return [
    ...SUPPORTED_LOCALES.map((language) => ({ hreflang: language, href: pageAddress(path, language) })),
    { hreflang: 'x-default', href: pageAddress(path) },
  ]
}

/** Every address of these pages, each with all its alternates, for search engines. */
export function sitemapXml(paths: readonly string[]): string {
  const entries = paths.flatMap((path) => {
    const links = pageAlternates(path).map(({ hreflang, href }) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`)
    return [null, ...SUPPORTED_LOCALES].map((language) => ['  <url>', `    <loc>${pageAddress(path, language)}</loc>`, ...links, '  </url>'].join('\n'))
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!-- Written by the build (src/addresses.ts): every page in every language (docs/engineering/ADDRESSES.md). -->',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}
