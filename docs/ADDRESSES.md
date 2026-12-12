# Addresses: a page per page, in every language

Every page of Physica (home, the learning path, the teacher guide, the assessment pilot and each experiment) has an address of its own in each language, and the build writes each address as a page of its own. A search engine can therefore find each page in English, Indonesian and Japanese, and a link can open any page in any language. This note explains the design; [the family document](product/FAMILY.md) (principle 6) records the rule, and [the internationalization guide](internationalization.md) how the language is chosen.

## The addresses

| Address | Shows |
|---|---|
| `https://bowo-prasetyo.github.io/physics-lab/relativity/moving-clocks/` | the default address: the page in the learner's saved or browser language |
| `…/physics-lab/en/relativity/moving-clocks/` | the page in English |
| `…/physics-lab/id/relativity/moving-clocks/` | the page in Indonesian |
| `…/physics-lab/ja/relativity/moving-clocks/` | the page in Japanese |

The home page is `…/physics-lab/`, `…/en/`, `…/id/` and `…/ja/`; the learning path `…/learning/`, `…/ja/learning/` and so on. The old `/problem-solving` address still opens the learning path. A shared setup keeps its parameters after the page: `…/ja/relativity/moving-clocks/?level=advanced&beta=0.8&frame=ship`. Every page address ends with a slash, because the build writes each one as a folder with an `index.html`.

Links inside the app keep the language of the address they are on: the Japanese pages link to Japanese pages, so a search engine that reads one language finds the others in that language too. The default address links to default addresses.

Choosing a language in the menu saves the choice, as before. On an address that names a language, the address moves to the chosen one (from `/ja/…` to `/id/…`), so it keeps naming the language the page is in; a default address stays as it is. Going back to an address in another language brings that language back.

## Old links

Physica's addresses used to keep the page after `#` and the language in `?lang=`: `…/physics-lab/?lang=ja#/relativity/moving-clocks`. Links shared that way, bookmarks, and links from the sister apps still work: the app replaces such an address with its new form before it starts (`legacyAddress` in `src/addresses.ts`), without a new history entry. Quantica and Glass Qubit may keep linking with `?lang=`.

## How it works

- **`src/addresses.ts`** holds the address rules: `formatAddress` and `parseAddress` between a route (`/relativity/moving-clocks?level=advanced`) and its address in a language, `legacyAddress` for old links, `pageAddress` and `pageAlternates` for the published addresses, and `sitemapXml`.
- **`src/addressHistory.ts`** wraps vue-router's web history. The router only ever sees routes without a language or closing slash, so routes, `RouterLink`s and every comparison with `route.path` are unchanged; the wrapper adds the language and the slash to the browser's address and to every link (`href`), and takes them away again. The language the address names is `addressLanguage` in `src/i18n/index.ts`.
- **`src/documentHead.ts`** gives each page its head in one language: the title, the description (an experiment's catalogue summary, or Physica's description on other pages), the page's own address (`rel="canonical"`) and its address in every language (`hreflang`, with the default address as `x-default`). The router keeps the head up to date as the learner moves around; the build writes it into each page.
- **The build** (`scripts/prerender.mjs`, a Vite plugin run after `vite build`) loads `src/prerender.ts` through Vite in a DOM from jsdom and renders every route at each of its four addresses, as the runtime localization audit already renders every page. Each page is written into a copy of the built `index.html` with its language, head and content. The default addresses are written in English. The build also writes `sitemap.xml` (every address of every page, each with its alternates) and `404.html`, the app with no page, which GitHub Pages serves for any other address; the router then opens the home page.
- **In the browser** the app mounts over the written page; it does not hydrate it, so nothing about the learner (level, saved language, theme, remembered progress) has to match the build. If the learner's language differs from the language a page was written in (a default address, for a learner who chose Indonesian), the start-up script in `index.html` hides the page until the app has shown it in their language, for 3 seconds at most, so the wrong language never flashes.

## Where Physica is published

Page addresses mean the build must know where the site lives: `vite.config.ts` builds for `/physics-lab/`, as on GitHub Pages. To publish somewhere else, such as a school server, build with `BASE_PATH`, for example `BASE_PATH=/ npm run build` for a domain root or `BASE_PATH=/physics/quantica/ npm run build` for a folder. The hash addresses worked from any folder unchanged; this is the price of findable pages. `SITE_URL` in `src/i18n/locales.ts` is the published address that canonical links and the sitemap name.

The development server and the tests run at `/`. `npm run preview` serves a build where it was built for: `http://127.0.0.1:4173/physics-lab/`.

## Tests

- `src/i18n/language-address.test.ts`: the address rules, old links, the order of languages, the start-up script in `index.html` (including hiding a page written in another language), the router's history, the head and the sitemap.
- `src/prerender.test.ts`: which pages the build writes, and that a page at a language's address is written in that language, with its title and links that keep it.
- `scripts/browser-smoke.mjs` (CI's browser job) opens every experiment at its address, and checks a language's address, a default address with a saved choice, and two old links in Chromium. `scripts/browser-performance.mjs` uses the same addresses.

## Search engines

The build gives search engines everything they need from the site itself. Two steps are outside the repository: submitting `https://bowo-prasetyo.github.io/physics-lab/sitemap.xml` in Google Search Console and Bing Webmaster Tools, and, if wanted, a `robots.txt` at the root of `bowo-prasetyo.github.io` that names the sitemap. A `robots.txt` inside `/physics-lab/` would be ignored.
