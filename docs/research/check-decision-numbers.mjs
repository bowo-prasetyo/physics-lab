// Exact binomial sums quoted in EJP_MANUSCRIPT.md, computed independently of Quantica.
// Run: node docs/research/check-decision-numbers.mjs
const EPS = 1e-9
const lnFact = [0]
for (let i = 1; i <= 2000; i++) lnFact[i] = lnFact[i - 1] + Math.log(i)
const pmf = (n, k, p) =>
  p === 0 ? +(k === 0) : p === 1 ? +(k === n)
  : Math.exp(lnFact[n] - lnFact[k] - lnFact[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p))
const nearest = (x, right, wrong) => wrong.every((q) => Math.abs(x - right) < Math.abs(x - q) - EPS)

/** Equation (1): the chance that k/n lands strictly nearer p than every wrong option. */
function accuracy(n, p, wrong) {
  let sum = 0
  for (let k = 0; k <= n; k++) if (nearest(k / n, p, wrong)) sum += pmf(n, k, p)
  return sum
}
/** Table 1's rule: the smallest n from which the accuracy is at least 95 % whichever option is true, there and at every larger n. */
function required(options) {
  const others = (p) => options.filter((q) => q !== p)
  const t = Math.min(...options.flatMap((p) => others(p).map((q) => Math.abs(p - q)))) / 2
  let last = 0
  for (let n = 1; n <= Math.ceil(Math.log(40) / (2 * t * t)); n++) if (options.some((p) => accuracy(n, p, others(p)) < 0.95)) last = n
  return last + 1
}
const pc = (x) => `${(100 * x).toFixed(1)} %`
console.log('Table 1: rule, required, correct if the model is right, least over the options')
for (const [name, options] of Object.entries({
  'same axis': [1, 0.5, 0.75], '90°': [0.5, 1], 'z, x, z': [0.5, 1, 0.75], '60°': [0.75, 0.5], '180°': [0, 1, 0.5],
})) {
  const rule = required(options)
  const n = Math.max(20, rule)
  const each = options.map((p) => accuracy(n, p, options.filter((q) => q !== p)))
  console.log(`  ${name}: ${rule}, ${n}, ${pc(each[0])}, ${pc(Math.min(...each))}`)
}
for (const n of [44, 48]) console.log(`0.5 against 0.75 and 1, ${n} events: ${pc(accuracy(n, 0.5, [0.75, 1]))}`)
let allUp = 0
for (let k = 0; k <= 20; k++) if (nearest(k / 20, 1, [0.5, 0.75])) allUp += pmf(20, k, 0.75)
console.log(`20 atoms, truth 3/4, nearest "all up": ${(100 * allUp).toFixed(1)} %`)

// |S| from n pairs in each of four combinations with correlations of equal size e:
// S = (2K − 4n)/n, where K, the number of favourable pairs, is binomial(4n, (1 + e)/2).
function score(n, e, test) {
  let sum = 0
  for (let k = 0; k <= 4 * n; k++) if (test(Math.abs((2 * k - 4 * n) / n))) sum += pmf(4 * n, k, (1 + e) / 2)
  return sum
}
const q = 2 * Math.SQRT2
/** Whether |S| from n pairs lands nearest the true score, for each option in turn, at n and up to 3n. */
const scoreAccuracy = (n, options) => options.map((s) => score(n, s / 4, (x) => nearest(x, s, options.filter((o) => o !== s))))
for (const [name, options] of Object.entries({ 'entangled pairs': [q, 2, 4], 'hidden direction': [2, q, 0] })) {
  const holds = (n) => Math.min(...scoreAccuracy(n, options)) >= 0.95
  const beyond = Array.from({ length: 99 }, (_, i) => 49 + i).every(holds)
  console.log(`Bell score, ${name}: 49 pairs and beyond suffice: ${beyond}; 48 suffice: ${holds(48)}; correct at 49: ${scoreAccuracy(49, options).map(pc).join(', ')}`)
}

// The app draws the settings at random and waits for at least 49 pairs in every combination, so the
// four numbers of pairs differ. S is then a sum of four separately averaged correlations, and its
// distribution needs four separate binomials. Two of them are combined into one sorted table each.
const tables = new Map()
function pairTable(n1, n2, p) {
  const key = `${n1},${n2},${p}`
  if (!tables.has(key)) {
    const cells = []
    for (let i = 0; i <= n1; i++) for (let j = 0; j <= n2; j++) cells.push([(2 * i) / n1 + (2 * j) / n2 - 2, pmf(n1, i, p) * pmf(n2, j, p)])
    cells.sort((a, b) => a[0] - b[0])
    const below = [0]
    for (const [, w] of cells) below.push(below.at(-1) + w)
    tables.set(key, { value: cells.map((c) => c[0]), weight: cells.map((c) => c[1]), below })
  }
  return tables.get(key)
}
/** The chance that low < S < high, for counts n of pairs and equal correlations s/4. */
function between(n, s, low, high) {
  const p = (1 + s / 4) / 2
  const a = pairTable(n[0], n[1], p)
  const b = pairTable(n[2], n[3], p)
  const m = b.value.length
  let sum = 0
  let i = m // cells of b below high − a, and
  let j = m // cells of b at or below low − a: both fall as a rises
  for (let k = 0; k < a.value.length; k++) {
    while (i > 0 && b.value[i - 1] >= high - EPS - a.value[k]) i--
    while (j > 0 && b.value[j - 1] > low + EPS - a.value[k]) j--
    if (i > j) sum += a.weight[k] * (b.below[i] - b.below[j])
  }
  return sum
}
/** The chance that |S| lands strictly nearest s, for any counts n. */
function unequalAccuracy(n, s, options) {
  const low = Math.max(-1, ...options.filter((o) => o < s).map((o) => (o + s) / 2))
  const high = Math.min(9, ...options.filter((o) => o > s).map((o) => (o + s) / 2))
  return low < 0 ? between(n, s, -high, high) : between(n, s, low, high) + between(n, s, -high, -low)
}
const LAST = 64
for (const [name, options] of Object.entries({ 'entangled pairs': [q, 2, 4], 'hidden direction': [2, q, 0] })) {
  const agree = options.every((s, i) => Math.abs(unequalAccuracy([49, 49, 49, 49], s, options) - scoreAccuracy(49, options)[i]) < 1e-9)
  let least = [1]
  for (let a = 49; a <= LAST; a++) for (let b = a; b <= LAST; b++) for (let c = b; c <= LAST; c++) for (let d = c; d <= LAST; d++)
    for (const s of options) { const x = unequalAccuracy([a, b, c, d], s, options); if (x < least[0]) least = [x, [a, b, c, d], s] }
  console.log(`Bell score, ${name}, four separate binomials: equal counts agree with the single one: ${agree}; least over every set of counts from 49 to ${LAST}: ${(100 * least[0]).toFixed(2)} % at ${least[1].join(', ')} pairs, true score ${least[2].toFixed(2)}`)
}
// The app's own counts: pairs sent one at a time until every combination has 49 (a small seeded generator draws the settings).
let state = 1
const quarter = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state >>> 30 }
let over = 0
const draws = 1000
for (let r = 0; r < draws; r++) {
  const n = [0, 0, 0, 0]
  while (Math.min(...n) < 49) n[quarter()]++
  over += between(n, 2, 2, 9) + between(n, 2, -9, -2)
}
console.log(`Hidden direction, at least 49 per combination, as the app counts: |S| > 2: ${pc(over / draws)}`)
console.log(`Hidden direction, 49 per combination, |S| > 2: ${pc(score(49, 0.5, (s) => s > 2 + EPS))}`)
