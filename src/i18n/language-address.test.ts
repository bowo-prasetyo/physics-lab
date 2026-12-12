// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { setLocale } from './index'
import { languageAddress, initialLocale, SUPPORTED_LOCALES } from './locales'
import { messages } from './messages'

/**
 * Each language has its own address, `?lang=id` (docs/product/FAMILY.md,
 * principle 6), so a link or a search engine can open Physica in that
 * language. index.html and public/sitemap.xml list the addresses for search
 * engines; this test keeps them, the start-up script and the app in step.
 */
const ROOT = resolve(__dirname, '../..')
const INDEX = readFileSync(resolve(ROOT, 'index.html'), 'utf8')
const SITEMAP = readFileSync(resolve(ROOT, 'public/sitemap.xml'), 'utf8')

/** hreflang → address, for every language and the default. */
const EXPECTED = new Map<string, string>([
  ...SUPPORTED_LOCALES.map((locale) => [locale, languageAddress(locale)] as [string, string]),
  ['x-default', languageAddress()],
])

function alternates(xml: string): Map<string, string> {
  return new Map([...xml.matchAll(/<(?:xhtml:)?link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1]!, m[2]!]))
}

describe('the language Physica opens in', () => {
  it('follows the address first, then the saved choice, then the browser, then English', () => {
    expect(initialLocale({ search: '?lang=ja', stored: 'id', languages: ['en-US'] })).toBe('ja')
    expect(initialLocale({ search: '', stored: 'id', languages: ['ja-JP'] })).toBe('id')
    expect(initialLocale({ search: '', stored: null, languages: ['ja-JP'] })).toBe('ja')
    expect(initialLocale({ search: '', stored: null, languages: ['de-DE'] })).toBe('en')
  })

  it('ignores a language it does not have', () => {
    expect(initialLocale({ search: '?lang=de', stored: 'id', languages: [] })).toBe('id')
  })

  /** Runs index.html's start-up script in a stub browser and returns the page language it sets. */
  function startUp(url: string, stored?: string): string {
    const script = /<script>([\s\S]*?)<\/script>/.exec(INDEX)![1]!
    const html = { lang: '', dataset: {} as Record<string, string> }
    const page = {
      location: new URL(url),
      localStorage: { getItem: (key: string) => (key === 'physica-locale' ? stored ?? null : null) },
      navigator: { languages: ['en-US'], language: 'en-US' },
      document: { documentElement: html },
      window: {},
    }
    new Function(...Object.keys(page), script)(...Object.values(page))
    return html.lang
  }

  it('is set by index.html before the first paint, in the same order', () => {
    expect(startUp(`${languageAddress('ja')}#/learning`, 'id')).toBe('ja')
    expect(startUp(languageAddress(), 'id')).toBe('id')
    expect(startUp(`${languageAddress()}?lang=de`)).toBe('en')
  })
})

describe('choosing a language', () => {
  afterEach(() => setLocale('en'))

  it('removes ?lang= from the address, keeping the page, so the choice sticks', () => {
    window.history.replaceState(null, '', '/?lang=ja#/learning')
    setLocale('id')
    expect(window.location.search).toBe('')
    expect(window.location.hash).toBe('#/learning')
  })

  it('translates the description search engines read', async () => {
    const meta = document.createElement('meta')
    meta.name = 'description'
    document.head.append(meta)
    // Starting from English, so each step is a change of language.
    for (const locale of [...SUPPORTED_LOCALES].reverse()) {
      setLocale(locale)
      await nextTick()
      expect(meta.content).toBe(messages[locale]['meta.description'])
    }
    meta.remove()
  })
})

describe('addresses for search engines', () => {
  it('index.html names the address of every language and the default', () => {
    expect(alternates(INDEX)).toEqual(EXPECTED)
  })

  it('index.html describes Physica in English, as the default address does at first', () => {
    expect(INDEX).toContain(`<meta name="description" content="${messages.en['meta.description']}" />`)
  })

  it('the sitemap lists every address, each with all the others', () => {
    const entries = [...SITEMAP.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]!)
    expect(entries.map((entry) => /<loc>([^<]+)<\/loc>/.exec(entry)![1]).sort()).toEqual([...EXPECTED.values()].sort())
    for (const entry of entries) expect(alternates(entry)).toEqual(EXPECTED)
  })
})
