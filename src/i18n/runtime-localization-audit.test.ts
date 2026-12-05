// @vitest-environment jsdom
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createSSRApp, nextTick } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { describe, expect, it } from 'vitest'
import App from '@/App.vue'
import { router } from '@/router'
import { setLocale, SUPPORTED_LOCALES, type Locale } from './index'
import { IMPLEMENTED_EXPERIMENTS } from '@/modules'
import { useLevel } from '@/composables/useLevel'
import { markExplored, resetExplored } from '@/learning/session-progress'
import { isEnglishLike, isReviewed, REVIEWED_UNCHANGED_COPY } from './localization-review.testing'

const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/teachers', name: 'teachers' },
  { path: '/learning', name: 'learning' },
  // Every step unlocked at Advanced, so all practice questions and Apply-it problems render.
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ path: `/learning?module=${n}`, name: `learning-module-${n}-unlocked`, unlockAll: true })),
  { path: '/mechanics/newtonian', name: 'newtonian' },
  { path: '/space/space-vs-time', name: 'space-vs-time' },
  { path: '/relativity/moving-clocks', name: 'moving-clocks' },
  { path: '/relativity/two-perspectives', name: 'two-perspectives' },
  { path: '/gravity/clock-rates', name: 'gravity-clocks' },
  { path: '/mechanics/circular-orbits', name: 'circular-orbits' },
  { path: '/mechanics/circular-orbits?level=advanced', name: 'circular-orbits-advanced' },
  { path: '/gravity/geodesic-motion', name: 'geodesic-motion' },
  { path: '/gravity/geodesic-motion?level=advanced', name: 'geodesic-motion-advanced' },
  { path: '/cosmology/evolving-space', name: 'evolving-space' },
  { path: '/mechanics/projectile', name: 'projectile' },
  { path: '/time/pendulum', name: 'pendulum' },
  { path: '/time/comparing-clocks', name: 'comparing-clocks' },
  { path: '/time/comparing-clocks?level=advanced&temp=5&days=365&n=10&raised=1', name: 'comparing-clocks-advanced' },
  { path: '/space/displacement-3d', name: 'displacement-3d' },
  // Force Lab is audited at each instructional depth in every supported locale.
  { path: '/mechanics/force-lab?level=beginner', name: 'force-lab-beginner' },
  { path: '/mechanics/force-lab?level=intermediate', name: 'force-lab-intermediate' },
  { path: '/mechanics/force-lab?level=advanced', name: 'force-lab-advanced' },
  // Shared experiment links restore meaningful control settings. Render these
  // non-default states too so the audit sees the labels produced by them.
  { path: '/mechanics/newtonian?force=50&mass=1&time=5&level=advanced', name: 'newtonian-high-force-state' },
  { path: '/mechanics/projectile?level=advanced&v=30&angle=60&h=10&planet=mars&air=1', name: 'projectile-mars-drag-state' },
  { path: '/time/pendulum?level=advanced&L=2&amp=35&m=5&planet=mars', name: 'pendulum-mars-large-swing-state' },
] as const satisfies readonly { path: string; name: string; unlockAll?: boolean }[]

const REVIEWED_ATTRIBUTES = [
  'aria-label',
  'aria-description',
  'aria-valuetext',
  'alt',
  'title',
  'placeholder',
] as const

type CopyRecord = {
  route: string
  locale: Locale
  kind: 'visible-text' | 'accessibility-attribute'
  attribute?: string
  text: string
}

function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

/** Collect rendered copy, including labels that are not visible as text nodes. */
function collectRenderedCopy(markup: string, route: string, locale: Locale): CopyRecord[] {
  const container = document.createElement('div')
  container.innerHTML = markup
  const records: CopyRecord[] = []
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)

  while (walker.nextNode()) {
    const node = walker.currentNode
    const parent = node.parentElement
    if (!parent || parent.closest('script, style, pre, code, math')) continue
    const text = normalize(node.textContent ?? '')
    if (isEnglishLike(text)) records.push({ route, locale, kind: 'visible-text', text })
  }

  for (const element of Array.from(container.querySelectorAll<HTMLElement>('*'))) {
    if (element.closest('script, style, pre, code, math')) continue
    for (const attribute of REVIEWED_ATTRIBUTES) {
      const raw = element.getAttribute(attribute)
      if (!raw) continue
      const text = normalize(raw)
      if (isEnglishLike(text)) {
        records.push({ route, locale, kind: 'accessibility-attribute', attribute, text })
      }
    }
  }

  return records
}

/** Resolve the common accessible-name sources used by native and ARIA controls. */
function accessibleName(element: Element, container: HTMLElement): string {
  const explicit = normalize(element.getAttribute('aria-label') ?? '')
  if (explicit) return explicit

  const labelledBy = (element.getAttribute('aria-labelledby') ?? '')
    .split(/\\s+/)
    .filter(Boolean)
    .map((id) => Array.from(container.querySelectorAll<HTMLElement>('[id]')).find((candidate) => candidate.id === id)?.textContent ?? '')
    .map(normalize)
    .filter(Boolean)
    .join(' ')
  if (labelledBy) return labelledBy

  const title = normalize(element.getAttribute('title') ?? '')
  if (title) return title

  if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement) {
    const labels = Array.from(element.labels ?? []).map((label) => normalize(label.textContent ?? '')).filter(Boolean)
    if (labels.length) return labels.join(' ')
  }

  const wrappingLabel = element.closest('label')
  if (wrappingLabel) return normalize(wrappingLabel.textContent ?? '')

  const clone = element.cloneNode(true) as Element
  clone.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove())
  return normalize(clone.textContent ?? '')
}

function collectAccessibilityIssues(markup: string, route: string, locale: Locale): Array<{ route: string; locale: Locale; element: string }> {
  const container = document.createElement('div')
  container.innerHTML = markup
  const selectors = 'button, input:not([type="hidden"]), select, textarea, a[href], summary, [role="button"], [role="img"], svg[role="group"]'
  return Array.from(container.querySelectorAll(selectors))
    .filter((element) => !accessibleName(element, container))
    .map((element) => ({ route, locale, element: element.tagName.toLowerCase() + (element.getAttribute('role') ? '[role=' + element.getAttribute('role') + ']' : '') }))
}

/**
 * English function words that should never survive inside a translated
 * accessible label. A label that is entirely unchanged English is already a
 * candidate; this catches mixed strings such as "加速度 (m/s²) versus 合力 (N)",
 * which an exact comparison with the English page cannot see.
 */
const ENGLISH_GLUE = /\b(against|versus|and|the|of|with|from|into|is|are|graph|current|earlier|run)\b/i

function collectMixedEnglishLabels(markup: string, route: string, locale: Locale): Array<{ route: string; locale: Locale; attribute: string; text: string }> {
  if (locale === 'en') return []
  const container = document.createElement('div')
  container.innerHTML = markup
  const found: Array<{ route: string; locale: Locale; attribute: string; text: string }> = []
  for (const attribute of ['aria-label', 'title', 'alt']) {
    for (const element of Array.from(container.querySelectorAll(`[${attribute}]`))) {
      const text = normalize(element.getAttribute(attribute) ?? '')
      if (ENGLISH_GLUE.test(text)) found.push({ route, locale, attribute, text })
    }
  }
  return found
}

function candidateKey(record: Pick<CopyRecord, 'kind' | 'attribute' | 'text'>): string {
  return [record.kind, record.attribute ?? '', record.text].join('::')
}

describe('runtime localization audit', () => {
  it('renders every application route in every supported locale and reports unchanged English copy', async () => {
    document.body.innerHTML = ''
    window.matchMedia ??= ((media: string) => ({
      matches: false,
      media,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    })) as typeof window.matchMedia
    const root = document.createElement('div')
    document.body.append(root)

    const app = createSSRApp(App)
    app.use(router)
    await router.isReady()

    const snapshots = new Map<string, CopyRecord[]>()
    const accessibilityIssues: Array<{ route: string; locale: Locale; element: string }> = []
    const documentLanguageIssues: Array<{ route: string; locale: Locale; actual: string }> = []
    const mixedLabels: Array<{ route: string; locale: Locale; attribute: string; text: string }> = []
    let renderedPages = 0

    try {
      for (const route of ROUTES) {
        if ('unlockAll' in route) {
          for (const experiment of IMPLEMENTED_EXPERIMENTS) markExplored(experiment.path)
          useLevel().value = 'advanced'
        }
        await router.push(route.path)
        await nextTick()

        for (const locale of SUPPORTED_LOCALES) {
          setLocale(locale)
          await nextTick()
          if (document.documentElement.lang !== locale) {
            documentLanguageIssues.push({ route: route.name, locale, actual: document.documentElement.lang })
          }
          const markup = await renderToString(app)
          expect(markup.length, `Expected rendered markup for ${route.name} (${locale})`).toBeGreaterThan(0)
          snapshots.set(`${route.name}:${locale}`, collectRenderedCopy(markup, route.name, locale))
          accessibilityIssues.push(...collectAccessibilityIssues(markup, route.name, locale))
          mixedLabels.push(...collectMixedEnglishLabels(markup, route.name, locale))
          renderedPages += 1
        }
      }
    } finally {
      app.unmount()
      setLocale('en')
      resetExplored()
      useLevel().value = 'beginner'
      root.remove()
    }

    const candidates: Array<{
      route: string
      locale: Exclude<Locale, 'en'>
      kind: CopyRecord['kind']
      attribute?: string
      text: string
    }> = []

    for (const route of ROUTES) {
      const english = snapshots.get(`${route.name}:en`) ?? []
      const englishKeys = new Set(english.map(candidateKey))

      for (const locale of ['id', 'ja'] as const) {
        const localized = snapshots.get(`${route.name}:${locale}`) ?? []
        const seen = new Set<string>()

        for (const record of localized) {
          const key = candidateKey(record)
          if (!englishKeys.has(key) || seen.has(key)) continue
          seen.add(key)
          candidates.push({
            route: route.name,
            locale,
            kind: record.kind,
            ...(record.attribute ? { attribute: record.attribute } : {}),
            text: record.text,
          })
        }
      }
    }

    for (const reviewedFalsePositive of ['LEARNING_EFFECTIVENESS.md', '5.0 Gly', '5 Gly', 'Mars (g = 3.71 m/s²)']) {
      expect(candidates.some((candidate) => candidate.text === reviewedFalsePositive), reviewedFalsePositive).toBe(false)
    }

    // English left on a translated page fails, unless a person has reviewed it
    // (localization-review.testing.ts)…
    const unreviewed = candidates.filter((candidate) => !isReviewed(candidate.text, candidate.locale))
    expect(unreviewed, 'Translate this text, or review it in localization-review.testing.ts').toEqual([])
    // …and a reviewed entry the pages no longer show is removed from the list.
    const stale = REVIEWED_UNCHANGED_COPY.flatMap(({ text, locales }) =>
      locales.filter((locale) => !candidates.some((candidate) => candidate.text === text && candidate.locale === locale)).map((locale) => `${text} (${locale})`),
    )
    expect(stale, 'Remove reviewed entries that no longer appear').toEqual([])

    expect(documentLanguageIssues, 'The document language must follow the selected locale').toEqual([])
    // The detector catches the mixed labels that reached main twice (#83, #85)…
    expect(ENGLISH_GLUE.test('加速度 (m/s²) versus 合力 (N)')).toBe(true)
    expect(ENGLISH_GLUE.test('Posisi (m) against Waktu (s)')).toBe(true)
    // …and none may survive in a translated page.
    expect(mixedLabels, 'Translated accessible labels must not contain English words').toEqual([])
    expect(accessibilityIssues, 'Every interactive control and named graphic must expose an accessible name').toEqual([])

    const report = {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      scope: 'Rendered Vue application copy, SVG visualization labels, selected accessibility attributes, accessible names for interactive controls and named graphics, and the document language across default and shared-link experiment states in every supported locale.',
      locales: [...SUPPORTED_LOCALES],
      routes: ROUTES.map(({ path, name }) => ({ path, name })),
      summary: {
        renderedPages,
        routeCount: ROUTES.length,
        localeCount: SUPPORTED_LOCALES.length,
        unchangedEnglishCandidates: candidates.length,
        routesWithCandidates: new Set(candidates.map((item) => item.route)).size,
        unnamedInteractiveElements: accessibilityIssues.length,
        documentLanguageMismatches: documentLanguageIssues.length,
      },
      accessibility: {
        checkedRouteLocaleRendersForAccessibleNames: renderedPages,
        documentLanguage: 'The html lang attribute is checked against the selected locale on every route/state render.',
        accessibleNameRule: 'Buttons, form controls, links, summaries, and named graphics must expose a non-empty accessible name through ARIA, an associated label, title, or their text content.',
        unnamedElements: accessibilityIssues,
        documentLanguageMismatches: documentLanguageIssues,
      },
      interpretation: 'Every candidate must be translated or listed, with a reason, in src/i18n/localization-review.testing.ts; any other candidate fails the audit. Listed formula words are a known gap: by the family rule they are to become symbols defined in translated text.',
      limitations: [
        'The audit renders each route’s default state plus representative non-default states restored from supported experiment-link query parameters; it does not exhaustively click every control or advance every animation and prediction.',
        'Text drawn directly into Canvas or WebGL surfaces is not represented in the DOM and requires a separate visual review.',
        'Visible DOM and SVG text plus selected accessibility attributes are compared; text drawn directly into Canvas/WebGL and browser-native UI are outside the scan.',
      ],
      candidates,
    }

    const outputDir = resolve(process.cwd(), 'artifacts')
    await mkdir(outputDir, { recursive: true })
    await writeFile(resolve(outputDir, 'localization-runtime-audit.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8')

    const lines = [
      '# Runtime localization audit',
      '',
      `Generated: ${report.generatedAt}`,
      '',
      '## Summary',
      '',
      `- Route/state scenarios rendered: ${report.summary.routeCount}`,
      `- Locales checked: ${report.summary.localeCount}`,
      `- Route/locale renders: ${report.summary.renderedPages}`,
      `- Unchanged-English candidates: ${report.summary.unchangedEnglishCandidates}`,
      `- Routes containing candidates: ${report.summary.routesWithCandidates}`,
      `- Unnamed interactive/graphic elements: ${report.summary.unnamedInteractiveElements}`,
      `- Document language mismatches: ${report.summary.documentLanguageMismatches}`,
      '',
      '> Every candidate below has been reviewed in `src/i18n/localization-review.testing.ts`; any other candidate fails the audit.',
      '',
      '## Accessibility localization checks',
      '',
      `- Route/locale renders checked for accessible names: ${report.accessibility.checkedRouteLocaleRendersForAccessibleNames}`,
      `- Unnamed elements: ${report.accessibility.unnamedElements.length}`,
      `- Document language mismatches: ${report.accessibility.documentLanguageMismatches.length}`,
      '',
      '## Candidates',
      '',
    ]

    if (candidates.length === 0) lines.push('No unchanged-English candidates were found.')
    for (const candidate of candidates) {
      const detail = candidate.attribute ? ` (${candidate.attribute})` : ''
      lines.push(`- **${candidate.route} / ${candidate.locale}** — ${candidate.kind}${detail}: ${candidate.text}`)
    }
    lines.push('', '## Limitations', '', ...report.limitations.map((item) => `- ${item}`))
    await writeFile(resolve(outputDir, 'localization-runtime-audit.md'), `${lines.join('\n')}\n`, 'utf8')

    console.info('Runtime localization audit: ' + renderedPages + ' route/locale renders; ' + candidates.length + ' unchanged-English candidates across ' + report.summary.routesWithCandidates + ' routes.')
    expect(renderedPages).toBe(ROUTES.length * SUPPORTED_LOCALES.length)
  }, 120_000)
})
