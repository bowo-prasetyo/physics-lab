// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { formatAddress, legacyAddress, pageAddress, pageAlternates, parseAddress, sitemapXml } from '@/addresses'
import { applyDocumentHead, documentHead } from '@/documentHead'
import { router } from '@/router'
import { getLocalizedModules } from './home-catalog'
import { addressLanguage, locale, setLocale } from './index'
import { initialLocale, SITE_URL, SUPPORTED_LOCALES } from './locales'
import { messages } from './messages'

/**
 * Each page has an address in each language, and a default one that follows
 * the learner (docs/product/FAMILY.md, principle 6; docs/engineering/ADDRESSES.md).
 * This test keeps the addresses, the start-up script in index.html, the
 * router's history and the head search engines read in step.
 */
const INDEX = readFileSync(resolve(__dirname, '../..', 'index.html'), 'utf8')
const MOVING_CLOCKS = '/relativity/moving-clocks'

window.scrollTo = (() => undefined) as typeof window.scrollTo

describe('addresses', () => {
  it('put the language first and end each page with a slash, the folder the build writes it into', () => {
    expect(formatAddress('/', null)).toBe('/')
    expect(formatAddress('/', 'ja')).toBe('/ja/')
    expect(formatAddress(MOVING_CLOCKS, null)).toBe('/relativity/moving-clocks/')
    expect(formatAddress(`${MOVING_CLOCKS}?level=advanced#meaning`, 'id')).toBe('/id/relativity/moving-clocks/?level=advanced#meaning')
    expect(formatAddress('/?level=advanced', 'en')).toBe('/en/?level=advanced')
  })

  it('read back the language and the route the router knows', () => {
    for (const language of [null, ...SUPPORTED_LOCALES]) {
      for (const location of ['/', MOVING_CLOCKS, `${MOVING_CLOCKS}?level=advanced&seed=7#meaning`]) {
        expect(parseAddress(formatAddress(location, language))).toEqual({ language, location })
      }
    }
    // Without the closing slash, as a learner might type it.
    expect(parseAddress('/ja')).toEqual({ language: 'ja', location: '/' })
    expect(parseAddress('/relativity/moving-clocks')).toEqual({ language: null, location: MOVING_CLOCKS })
  })

  it('give each page its published address in every language', () => {
    expect(pageAddress(MOVING_CLOCKS, 'ja')).toBe(`${SITE_URL}ja/relativity/moving-clocks/`)
    expect(pageAddress('/')).toBe(SITE_URL)
    expect(pageAlternates('/')).toEqual([
      { hreflang: 'en', href: `${SITE_URL}en/` },
      { hreflang: 'id', href: `${SITE_URL}id/` },
      { hreflang: 'ja', href: `${SITE_URL}ja/` },
      { hreflang: 'x-default', href: SITE_URL },
    ])
  })

  it('keep old links working: a page after # and a language in ?lang=', () => {
    const base = '/physics-lab/'
    const old = (address: string) => legacyAddress(new URL(address, 'https://example.org'), base)
    expect(old('/physics-lab/?lang=ja#/relativity/moving-clocks?level=advanced')).toBe('/ja/relativity/moving-clocks/?level=advanced')
    expect(old('/physics-lab/#/mechanics/projectile')).toBe('/mechanics/projectile/')
    expect(old('/physics-lab/?lang=id')).toBe('/id/')
    expect(old('/physics-lab/relativity/moving-clocks/?lang=en')).toBe('/en/relativity/moving-clocks/')
    // A language Physica does not have is dropped; the page stays.
    expect(old('/physics-lab/?lang=de#/relativity/moving-clocks')).toBe('/relativity/moving-clocks/')
    // Current addresses, and an anchor within a page, are left alone.
    expect(old('/physics-lab/ja/relativity/moving-clocks/')).toBeNull()
    expect(old('/physics-lab/relativity/moving-clocks/#meaning')).toBeNull()
  })
})

describe('the language Physica opens in', () => {
  it('follows the address first, then the saved choice, then the browser, then English', () => {
    expect(initialLocale({ address: 'ja', stored: 'id', languages: ['en-US'] })).toBe('ja')
    expect(initialLocale({ address: null, stored: 'id', languages: ['ja-JP'] })).toBe('id')
    expect(initialLocale({ address: null, stored: null, languages: ['ja-JP'] })).toBe('ja')
    expect(initialLocale({ address: null, stored: 'de', languages: ['de-DE'] })).toBe('en')
  })

  /** Runs index.html's start-up script in a stub browser, as built for GitHub Pages, on a page the build wrote in `built`. */
  function startUp(url: string, stored?: string, built = 'en') {
    const script = /<script>([\s\S]*?)<\/script>/.exec(INDEX)![1]!.replace('%BASE_URL%', '/physics-lab/')
    const html = { lang: built, dataset: { prerendered: built } as Record<string, string> }
    const page = {
      location: new URL(url, 'https://bowo-prasetyo.github.io'),
      localStorage: { getItem: (key: string) => (key === 'physica-locale' ? stored ?? null : null) },
      navigator: { languages: ['en-US'], language: 'en-US' },
      document: { documentElement: html },
      window: {},
      setTimeout: () => 0,
    }
    new Function(...Object.keys(page), script)(...Object.values(page))
    return { lang: html.lang, hidden: 'relocalize' in html.dataset }
  }

  it('is set by index.html before the first paint, in the same order', () => {
    expect(startUp('/physics-lab/ja/relativity/moving-clocks/', 'id', 'ja').lang).toBe('ja')
    expect(startUp('/physics-lab/relativity/moving-clocks/', 'id').lang).toBe('id')
    expect(startUp('/physics-lab/?lang=ja#/relativity/moving-clocks', 'id').lang).toBe('ja')
    expect(startUp('/physics-lab/?lang=de').lang).toBe('en')
  })

  it('hides a page built in another language until the app shows it in the learner’s', () => {
    expect(startUp('/physics-lab/relativity/moving-clocks/', 'id')).toEqual({ lang: 'id', hidden: true })
    expect(startUp('/physics-lab/relativity/moving-clocks/')).toEqual({ lang: 'en', hidden: false })
    expect(startUp('/physics-lab/ja/', 'id', 'ja')).toEqual({ lang: 'ja', hidden: false })
  })
})

describe('the router', () => {
  afterEach(async () => {
    addressLanguage.value = null
    setLocale('en')
    await router.push('/')
  })

  it('shows the language in the address and in every link, and keeps it out of the routes', async () => {
    addressLanguage.value = 'ja'
    await router.push(`${MOVING_CLOCKS}?level=advanced`)
    expect(window.location.pathname + window.location.search).toBe('/ja/relativity/moving-clocks/?level=advanced')
    expect(router.currentRoute.value.path).toBe(MOVING_CLOCKS)
    expect(router.resolve('/time/pendulum').href).toBe('/ja/time/pendulum/')
  })

  it('moves an address that names a language to the one the learner chooses', async () => {
    addressLanguage.value = 'ja'
    await router.push(MOVING_CLOCKS)
    setLocale('id')
    await nextTick()
    expect(window.location.pathname).toBe('/id/relativity/moving-clocks/')
  })

  it('leaves a default address as it is when the learner chooses', async () => {
    await router.push(MOVING_CLOCKS)
    setLocale('ja')
    await nextTick()
    expect(window.location.pathname).toBe('/relativity/moving-clocks/')
    expect(addressLanguage.value).toBeNull()
  })

  it('takes the language from an address reached by going back', async () => {
    await router.push(MOVING_CLOCKS)
    addressLanguage.value = 'ja'
    await router.push('/')
    setLocale('en')
    await nextTick()
    // Back to an address in Indonesian.
    window.history.replaceState(window.history.state, '', '/id/')
    window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }))
    await nextTick()
    expect(addressLanguage.value).toBe('id')
    expect(locale.value).toBe('id')
  })
})

describe('the head search engines read', () => {
  it('describes each page in its language: an experiment by its summary, other pages as Physica', () => {
    for (const language of SUPPORTED_LOCALES) {
      expect(documentHead('/', 'home', language, language).description).toBe(messages[language]['meta.description'])
      const experiments = getLocalizedModules(language).flatMap((module) => module.experiments).filter((experiment) => experiment.path)
      expect(experiments.length).toBeGreaterThan(10)
      for (const experiment of experiments) {
        expect(documentHead(experiment.path!, undefined, language, language).description).toBe(experiment.summary)
      }
    }
  })

  it('names the page’s own address and its address in every language', () => {
    document.head.innerHTML = '<title>Physica</title><meta name="description" content="">'
    applyDocumentHead(document, documentHead(MOVING_CLOCKS, undefined, 'ja', 'ja'))
    expect(document.querySelector('link[rel="canonical"]')!.getAttribute('href')).toBe(pageAddress(MOVING_CLOCKS, 'ja'))
    const alternates = Array.from(document.querySelectorAll('link[rel="alternate"]')).map((link) => ({ hreflang: link.getAttribute('hreflang'), href: link.getAttribute('href') }))
    expect(alternates).toEqual(pageAlternates(MOVING_CLOCKS))
    // Applied again, it updates the same elements.
    applyDocumentHead(document, documentHead('/', 'home', 'id', null))
    expect(document.querySelectorAll('link').length).toBe(5)
    expect(document.querySelector('meta[name="description"]')!.getAttribute('content')).toBe(messages.id['meta.description'])
  })

  it('follows the page and the language in the app', async () => {
    document.head.innerHTML = '<title>Physica</title><meta name="description" content="">'
    await router.push(MOVING_CLOCKS)
    setLocale('ja')
    await nextTick()
    expect(document.title).toBe(documentHead(MOVING_CLOCKS, undefined, 'ja', null).title)
    expect(document.querySelector('meta[name="description"]')!.getAttribute('content')).toBe(documentHead(MOVING_CLOCKS, undefined, 'ja', null).description)
    expect(document.querySelector('link[rel="canonical"]')!.getAttribute('href')).toBe(pageAddress(MOVING_CLOCKS))
  })

  it('index.html leaves the addresses to the build, which writes them for each page', () => {
    expect(INDEX).not.toMatch(/hreflang|rel="canonical"/)
  })

  it('the sitemap lists every address of every page, each with all its alternates', () => {
    const xml = sitemapXml(['/', MOVING_CLOCKS])
    const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]!)
    expect(entries.map((entry) => /<loc>([^<]+)<\/loc>/.exec(entry)![1])).toEqual([
      ...[null, ...SUPPORTED_LOCALES].map((language) => pageAddress('/', language)),
      ...[null, ...SUPPORTED_LOCALES].map((language) => pageAddress(MOVING_CLOCKS, language)),
    ])
    for (const [index, entry] of entries.entries()) {
      const links = [...entry.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => ({ hreflang: m[1], href: m[2] }))
      expect(links).toEqual(pageAlternates(index < 4 ? '/' : MOVING_CLOCKS))
    }
  })
})
