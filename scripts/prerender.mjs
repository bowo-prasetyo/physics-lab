import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { JSDOM } from 'jsdom'
import { createServer } from 'vite'

/**
 * A Vite plugin that writes every page in every language after the build
 * (docs/engineering/ADDRESSES.md). It loads src/prerender.ts through Vite, in a
 * DOM from jsdom, renders each page at each of its addresses, and writes it
 * into a copy of the built index.html with the page's language, title,
 * description, canonical address and hreflang alternates. It also writes
 * sitemap.xml, and 404.html: the app with no page, which GitHub Pages serves
 * for any other address, so the router can send it home.
 */
export function prerender() {
  let config
  return {
    name: 'prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved
    },
    async closeBundle() {
      const outDir = resolve(config.root, config.build.outDir)
      const template = await readFile(join(outDir, 'index.html'), 'utf8')
      installDom(new JSDOM(template, { url: `http://localhost${config.base}`, pretendToBeVisual: true }).window)

      const server = await createServer({
        configFile: config.configFile,
        root: config.root,
        base: config.base,
        mode: config.mode,
        logLevel: 'error',
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, ws: false },
      })
      try {
        const entry = await server.ssrLoadModule('/src/prerender.ts')
        await writeFile(join(outDir, '404.html'), template)
        let pages = 0
        for (const path of entry.PAGE_PATHS) {
          for (const language of entry.ADDRESS_LANGUAGES) {
            const page = await entry.renderPage(path, language)
            const dom = new JSDOM(template)
            const { document } = dom.window
            document.documentElement.lang = page.lang
            document.documentElement.dataset.prerendered = page.lang
            entry.applyDocumentHead(document, page.head)
            document.getElementById('app').innerHTML = page.html
            const file = join(outDir, page.file)
            await mkdir(dirname(file), { recursive: true })
            await writeFile(file, dom.serialize())
            pages++
          }
        }
        await writeFile(join(outDir, 'sitemap.xml'), entry.sitemapXml(entry.SITEMAP_PATHS))
        config.logger.info(`prerendered ${pages} pages (${entry.PAGE_PATHS.length} pages × ${entry.ADDRESS_LANGUAGES.length} addresses), sitemap.xml and 404.html`)
      } finally {
        await server.close()
      }
    },
  }
}

/** Make jsdom's window the global one, as Vitest's jsdom environment does, for code that reads `window` or `document`. */
function installDom(window) {
  window.matchMedia ??= (query) => ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })
  window.scrollTo = () => undefined
  for (const key of Object.getOwnPropertyNames(window)) {
    if (key in globalThis && !['navigator', 'location', 'history', 'localStorage', 'sessionStorage', 'document'].includes(key)) continue
    try {
      Object.defineProperty(globalThis, key, { configurable: true, enumerable: false, writable: true, value: window[key] })
    } catch {
      // A few of Node's own globals cannot be replaced; the app does not need them.
    }
  }
}
