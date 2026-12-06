// @vitest-environment jsdom
import { createApp, nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import App from '@/App.vue'
import { router } from '@/router'
import { setLocale } from '@/i18n'
import type { Locale } from '@/i18n/locales'
import { sisterAppUrl } from '@/family'
import comparingClocks from '@/experiments/comparing-clocks/ComparingClocksView.vue?raw'

// The footer links to both sister apps (docs/product/FAMILY.md) with plain
// addresses: Glass Qubit's carries only the learner's language, which it
// reads; Quantica's carries nothing, since it reads no parameter.
const EXPECTED: Record<Locale, { label: string; links: [string, string][] }> = {
  en: {
    label: 'Sister apps:',
    links: [
      ['Glass Qubit, how a quantum computer works', 'https://bowo-prasetyo.github.io/quantum-lab/?lang=en'],
      ['Quantica, the foundations of quantum physics', 'https://bowo-prasetyo.github.io/quantum-mechanics/'],
    ],
  },
  id: {
    label: 'Aplikasi saudara:',
    links: [
      ['Glass Qubit, cara kerja komputer kuantum', 'https://bowo-prasetyo.github.io/quantum-lab/?lang=id'],
      ['Quantica, dasar-dasar fisika kuantum', 'https://bowo-prasetyo.github.io/quantum-mechanics/'],
    ],
  },
  ja: {
    label: '姉妹アプリ：',
    links: [
      ['Glass Qubit（量子コンピューターのしくみ）', 'https://bowo-prasetyo.github.io/quantum-lab/?lang=ja'],
      ['Quantica（量子物理の基礎）', 'https://bowo-prasetyo.github.io/quantum-mechanics/'],
    ],
  },
}

describe('sister app links in the footer', () => {
  afterEach(() => { document.body.innerHTML = ''; setLocale('en') })

  it.each<Locale>(['en', 'id', 'ja'])('links to Glass Qubit and Quantica, in %s', async (locale) => {
    setLocale(locale)
    const root = document.createElement('div')
    document.body.append(root)
    const app = createApp(App)
    app.use(router)
    await router.push('/')
    await router.isReady()
    app.mount(root)
    await nextTick()

    const footer = root.querySelector('.sister-apps')!
    expect(footer.textContent).toContain(EXPECTED[locale].label)
    const links = Array.from(footer.querySelectorAll('a')).map((a) => [a.textContent, a.getAttribute('href')])
    expect(links).toEqual(EXPECTED[locale].links)
    app.unmount()
  })

  // Instruments, the page of all the product owner's apps (FAMILY.md, "How
  // they connect"): a plain link with no parameters, its label translated.
  it.each<[Locale, string]>([
    ['en', 'Instruments, all apps by Bowo Prasetyo'],
    ['id', 'Instruments, semua aplikasi Bowo Prasetyo'],
    ['ja', 'Instruments（Bowo Prasetyo のアプリ一覧）'],
  ])('links to Instruments, in %s', async (locale, label) => {
    setLocale(locale)
    const root = document.createElement('div')
    document.body.append(root)
    const app = createApp(App)
    app.use(router)
    await router.push('/')
    await router.isReady()
    app.mount(root)
    await nextTick()

    const link = root.querySelector('.instruments a')!
    expect(link.textContent?.trim()).toBe(label)
    expect(link.getAttribute('href')).toBe('https://bowo-prasetyo.github.io/projects/')
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    app.unmount()
  })
})

// The content bridge from Comparing clocks to Glass Qubit's interference
// lesson (FAMILY.md, "How they connect"). Glass Qubit's own tests check that
// the lesson still exists at #/lessons/interference.
describe('content bridge to Glass Qubit', () => {
  it('links Comparing clocks to the interference lesson, in the learner’s language', () => {
    expect(comparingClocks).toContain("sisterAppUrl(locale.value, 'interference')")
    expect(sisterAppUrl('ja', 'interference')).toBe('https://bowo-prasetyo.github.io/quantum-lab/?lang=ja#/lessons/interference')
  })
})
