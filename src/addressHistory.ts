import { watch, type Ref } from 'vue'
import { createWebHistory, type RouterHistory } from 'vue-router'
import type { Locale } from '@/i18n/locales'
import { formatAddress, legacyAddress, parseAddress } from '@/addresses'

/**
 * The router's history, with the language kept in the address
 * (src/addresses.ts). The router works with `/relativity/moving-clocks`; the browser
 * shows `/physics-lab/ja/relativity/moving-clocks/` while `language` is
 * Japanese, and `/physics-lab/relativity/moving-clocks/` while it is null.
 * Links the router writes (`href`) carry the same language, so a search
 * engine that reads the Japanese pages follows Japanese links.
 *
 * `language` follows the address: going back to an address in another
 * language sets it. Setting it moves the current address to that language
 * without a navigation.
 */
export function createLanguageHistory(base: string, language: Ref<Locale | null>): RouterHistory {
  const legacy = legacyAddress(new URL(window.location.href), base)
  if (legacy) window.history.replaceState(window.history.state, '', `${base.replace(/\/$/, '')}${legacy}`)

  const browser = createWebHistory(base)
  const outward = (location: string) => formatAddress(location, language.value)
  const inward = (address: string) => parseAddress(address).location

  watch(language, () => {
    const address = outward(inward(browser.location))
    if (address !== browser.location) browser.replace(address)
  })

  return {
    get base() {
      return browser.base
    },
    get location() {
      return inward(browser.location)
    },
    get state() {
      return browser.state
    },
    push: (to, data) => browser.push(outward(to), data),
    replace: (to, data) => browser.replace(outward(to), data),
    go: (delta, triggerListeners) => browser.go(delta, triggerListeners),
    createHref: (location) => browser.createHref(outward(location)),
    listen: (callback) =>
      browser.listen((to, from, information) => {
        language.value = parseAddress(to).language
        callback(inward(to), inward(from), information)
      }),
    destroy: () => browser.destroy(),
  }
}
