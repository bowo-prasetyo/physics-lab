// @vitest-environment jsdom
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { describe, expect, it } from 'vitest'
import { router } from '@/router'
import { useLevel } from '@/composables/useLevel'

/**
 * The Advanced "best angle" readout answers two predictions (launching from a
 * height, and with air resistance). It must not be on the page before the
 * learner has launched the current settings, in the readouts or the maths.
 */
window.matchMedia ??= ((query: string) => ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
window.scrollTo = (() => {}) as typeof window.scrollTo

async function render(path: string): Promise<string> {
  await router.push(path)
  await router.isReady()
  const component = router.currentRoute.value.matched.at(-1)?.components?.default
  const resolved = typeof component === 'function' ? (await (component as () => Promise<{ default: unknown }>)()).default : component
  const app = createSSRApp({ render: () => h(resolved as never) })
  app.use(router)
  return renderToString(app)
}

describe('Projectile launcher: best angle only after a launch', () => {
  it('shows no best angle at Advanced before any launch, with or without air', async () => {
    for (const path of ['/mechanics/projectile?level=advanced&h=20&v=15', '/mechanics/projectile?level=advanced&drag=1&v=30']) {
      const html = await render(path)
      expect(useLevel().value).toBe('advanced')
      expect(html).not.toContain('Best angle for these settings')
      expect(html).not.toContain('Best angle for your settings')
    }
    useLevel().value = 'beginner'
  })
})
