// Figure 3 of the family paper (figure 2 of the EJP manuscript): events
// needed to decide a prediction, computed with Quantica's own
// eventsToDistinguish (the exact binomial rule, from version 1.1.0), so the
// figure matches the rule the app uses.
//
// Run from a Quantica checkout (Node 22 or later):
//   node --experimental-strip-types path/to/make-figure-3.mjs path/to/quantum-mechanics > figure-3.svg
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const repo = resolve(process.argv[2] ?? '.')
const { eventsToDistinguish } = await import(pathToFileURL(resolve(repo, 'src/physics/statistics.ts')).href)

const P = 0.5 // the predicted probability
const gaps = []
for (let g = 0.02; g <= 0.5 + 1e-9; g += 0.0025) gaps.push(Math.round(g * 10000) / 10000)
const points = gaps.map((g) => ({ gap: g, n: eventsToDistinguish(P, P + g) }))
const examples = [
  { gap: 0.25, n: eventsToDistinguish(P, 0.75), label: (n) => `0.5 or 0.75: ${n} events` },
  { gap: 0.5, n: eventsToDistinguish(P, 1), label: (n) => `0.5 or certainty: ${n} events`, below: true },
]
const MIN_ATOMS = 20 // src/experiments/stern-gerlach/predictions.ts

const W = 720, H = 450, L = 84, R = 28, T = 28, B = 72
const ink = '#191919', ink2 = '#666666', grid = '#e7e7e7', axis = '#c2c2c2', series = '#257de0'
const font = 'system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif'
const yMin = 1, yMax = 10000
const x = (g) => L + (g / 0.5) * (W - L - R)
const y = (n) => T + (1 - (Math.log10(n) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin))) * (H - T - B)
const fmt = (n) => n.toLocaleString('en-US')

const out = []
out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${font}" role="img" aria-labelledby="t d">`)
out.push(`<title id="t">Events needed to decide a prediction</title>`)
out.push(`<desc id="d">Events needed to tell a predicted probability of 0.5 from an alternative, against the gap between them, on a logarithmic scale. ${points.map((p) => `Gap ${p.gap}: ${p.n}`).join('; ')}.</desc>`)
out.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`)
for (const n of [1, 10, 100, 1000, 10000]) {
  out.push(`<line x1="${L}" x2="${W - R}" y1="${y(n)}" y2="${y(n)}" stroke="${n === 1 ? axis : grid}" stroke-width="1"/>`)
  out.push(`<text x="${L - 10}" y="${y(n) + 4}" text-anchor="end" font-size="12" fill="${ink2}" style="font-variant-numeric: tabular-nums">${fmt(n)}</text>`)
}
for (const g of [0, 0.1, 0.2, 0.3, 0.4, 0.5]) {
  out.push(`<text x="${x(g)}" y="${H - B + 20}" text-anchor="middle" font-size="12" fill="${ink2}">${g.toFixed(1)}</text>`)
}
out.push(`<text x="${(L + W - R) / 2}" y="${H - 22}" text-anchor="middle" font-size="13" fill="${ink2}">Gap between the predicted probability (0.5) and the alternative</text>`)
out.push(`<text transform="translate(22 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" font-size="13" fill="${ink2}">Events needed (logarithmic scale)</text>`)
// The Stern–Gerlach page's floor
out.push(`<line x1="${L}" x2="${W - R}" y1="${y(MIN_ATOMS)}" y2="${y(MIN_ATOMS)}" stroke="${ink2}" stroke-width="1" stroke-dasharray="4 4"/>`)
out.push(`<text x="${L + 8}" y="${y(MIN_ATOMS) - 8}" text-anchor="start" font-size="12" fill="${ink2}">Stern–Gerlach page: at least ${MIN_ATOMS} atoms</text>`)
// The curve
const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.gap).toFixed(1)} ${y(p.n).toFixed(1)}`).join(' ')
out.push(`<path d="${d}" fill="none" stroke="${series}" stroke-width="2" stroke-linejoin="round"/>`)
for (const e of examples) {
  out.push(`<circle cx="${x(e.gap)}" cy="${y(e.n)}" r="5" fill="${series}" stroke="#ffffff" stroke-width="2"/>`)
  const right = e.gap < 0.4
  out.push(`<text x="${x(e.gap) + (right ? 12 : -12)}" y="${e.below ? y(e.n) + 24 : y(e.n) - 10}" text-anchor="${right ? 'start' : 'end'}" font-size="13" fill="${ink}">${e.label(e.n)}</text>`)
}
out.push(`</svg>`)
process.stdout.write(out.join('\n') + '\n')
