// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { getLocalizedModules } from '@/i18n/home-catalog'
import { translate } from '@/i18n/messages'
import { MODULES } from '@/modules'
import { PAGE_PATHS, renderPage, SITEMAP_PATHS } from './prerender'

window.matchMedia ??= ((query: string) => ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
window.scrollTo = (() => undefined) as typeof window.scrollTo

/** What the build writes for each address (src/prerender.ts, scripts/prerender.mjs). */
describe('pages written by the build', () => {
  it('are every page: home, the learning path, the teacher guide, the assessment pilot and every built experiment', () => {
    const experiments = MODULES.flatMap((module) => module.experiments).flatMap((experiment) => (experiment.path ? [experiment.path] : []))
    expect([...PAGE_PATHS].sort()).toEqual(['/', '/learning', '/teachers', '/assessment-pilot', ...experiments].sort())
    expect(SITEMAP_PATHS).toEqual(PAGE_PATHS)
  })

  it('hold the page in the language its address names, with links that keep it', async () => {
    const experiment = getLocalizedModules('ja').flatMap((module) => module.experiments).find((e) => e.path === '/relativity/moving-clocks')!
    const page = await renderPage('/relativity/moving-clocks', 'ja')
    expect(page.file).toBe('ja/relativity/moving-clocks/index.html')
    expect(page.lang).toBe('ja')
    expect(page.head.title).toBe(`${experiment.title} · Physica`)
    expect(page.head.description).toBe(experiment.summary)
    expect(page.html).toMatch(new RegExp(`<h1[^>]*>${experiment.title}</h1>`))
    expect(page.html).toContain('href="/ja/learning/"')
  })

  it('give pages that are not experiments their translated title', async () => {
    const page = await renderPage('/learning', 'id')
    expect(page.file).toBe('id/learning/index.html')
    expect(page.head.title).toBe(`${translate('id', 'page.title.learning')} · Physica`)
  })

  it('show the default address in English, with links that keep no language', async () => {
    const page = await renderPage('/', null)
    expect(page.file).toBe('index.html')
    expect(page.lang).toBe('en')
    expect(page.html).toContain('href="/learning/"')
    expect(page.html).not.toMatch(/href="\/(en|id|ja)\//)
  })
})
