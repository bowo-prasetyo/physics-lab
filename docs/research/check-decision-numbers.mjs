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

// A bound for EVERY set of counts from 49 upwards. [49, ∞) is cut into blocks. For each block, an
// "envelope" takes, at every value, the largest chance that any count in the block gives of a measured
// correlation at least that high, so it lies stochastically above all of them; the sum of four
// independent envelopes then lies above the score. Values are rounded up to a grid, which only raises
// the bound. The last block has no upper end and uses Chernoff's bound. A set of blocks whose bound is
// not below ACCEPT is split; what is left as four single counts is summed exactly.
const G = 2048
const ACCEPT = 0.0491
const FIRST = 49
const leaves = []
for (let n = FIRST; n <= 110; n++) leaves.push([n, n])
for (let n = 111; n < 2000;) { const to = Math.min(1999, n + Math.floor(n * (n < 300 ? 0.05 : 0.2))); leaves.push([n, to]); n = to + 1 }
leaves.push([2000, Infinity])
/** The envelope of one leaf: T[i] bounds the chance that the correlation, rounded up, is at grid point i or above. */
function leafEnvelope([from, to], p) {
  const T = new Float64Array(G + 2)
  if (to === Infinity) {
    const term = (x, y) => (x <= 0 ? 0 : x * Math.log(x / y))
    for (let i = 0; i <= G; i++) { const f = (i - 1) / G; T[i] = f <= p ? 1 : Math.exp(-from * (term(f, p) + term(1 - f, 1 - p))) }
    return T
  }
  for (let n = from; n <= to; n++) {
    const t = new Float64Array(G + 2)
    for (let k = 0; k <= n; k++) t[Math.ceil((k * G) / n)] += pmf(n, k, p)
    for (let i = G - 1; i >= 0; i--) t[i] += t[i + 1]
    for (let i = 0; i <= G; i++) T[i] = Math.max(T[i], t[i])
  }
  return T
}
/** A bound on the chance that the sum of four correlations is at least `threshold`, for any count in each block of leaves. */
function upperTail(p, threshold) {
  const envelopes = new Map()
  const pairs = new Map()
  function envelope([a, b]) {
    const key = a * 1000 + b
    if (!envelopes.has(key)) {
      const middle = (a + b) >> 1
      const [x, y] = a === b ? [leafEnvelope(leaves[a], p)] : [envelope([a, middle]), envelope([middle + 1, b])]
      envelopes.set(key, y ? x.map((v, i) => Math.max(v, y[i])) : x)
    }
    return envelopes.get(key)
  }
  function pair(x, y) {
    const key = `${x},${y}`
    if (!pairs.has(key)) {
      const [tx, ty] = [envelope(x), envelope(y)]
      const mass = new Float64Array(2 * G + 1)
      for (let i = 0; i <= G; i++) { const w = tx[i] - tx[i + 1]; if (w > 0) for (let j = 0; j <= G; j++) mass[i + j] += w * (ty[j] - ty[j + 1]) }
      const above = mass.slice()
      for (let i = 2 * G - 1; i >= 0; i--) above[i] += above[i + 1]
      pairs.set(key, { mass, above })
    }
    return pairs.get(key)
  }
  const cut = Math.ceil(((threshold + 4) * G) / 2 - EPS)
  return ([w, x, y, z]) => {
    const { mass } = pair(w, x)
    const { above } = pair(y, z)
    let sum = 0
    for (let i = Math.max(0, cut - 2 * G); i <= 2 * G; i++) sum += mass[i] * above[Math.max(0, cut - i)]
    return sum
  }
}
const mid = (2 + q) / 2
// Each true score with the nearest options of either prediction on both sides; a true score of 4 never misses.
for (const [name, s, low, high, options] of [
  ['2', 2, 1, mid, [0, 2, q]], ['2√2', q, mid, (q + 4) / 2, [2, q, 4]], ['0', 0, -1, 1, [0, 2, q]],
]) {
  const p = (1 + s / 4) / 2
  const [over, under] = [upperTail(p, high), upperTail(1 - p, -low)]
  const whole = [0, leaves.length - 1]
  const queue = [[whole, whole, whole, whole]]
  const seen = new Set()
  let bounded = 0
  let largest = 0
  let exact = [0]
  while (queue.length) {
    const box = queue.pop().sort((x, y) => x[0] - y[0] || x[1] - y[1])
    if (seen.has(box.join())) continue
    seen.add(box.join())
    const error = over(box) + under(box)
    if (error < ACCEPT) { bounded++; largest = Math.max(largest, error); continue }
    const width = Math.max(...box.map(([a, b]) => b - a))
    if (width === 0) {
      const counts = box.map(([a]) => leaves[a])
      if (counts.some(([a, b]) => a !== b)) throw new Error(`Not settled: ${counts.join(' | ')}`)
      const n = counts.map(([a]) => a)
      const miss = 1 - unequalAccuracy(n, s, options)
      if (miss > exact[0]) exact = [miss, n]
      continue
    }
    const at = box.findIndex(([a, b]) => b - a === width)
    const [a, b] = box[at]
    for (const half of [[a, (a + b) >> 1], [((a + b) >> 1) + 1, b]]) queue.push(box.map((x, i) => (i === at ? half : x)))
  }
  console.log(`Every set of counts from ${FIRST} up, true score ${name}: error below ${(100 * largest).toFixed(2)} % on ${bounded} sets of blocks${exact[1] ? `; summed exactly elsewhere, at most ${(100 * exact[0]).toFixed(3)} % at ${exact[1].join(', ')}` : ''}`)
}
for (const [name, options] of Object.entries({ 'entangled pairs': [q, 2, 4], 'hidden direction': [2, q, 0] })) {
  console.log(`Bell score, ${name}, 49 each: four separate binomials agree with the single one: ${options.every((s, i) => Math.abs(unequalAccuracy([49, 49, 49, 49], s, options) - scoreAccuracy(49, options)[i]) < 1e-9)}`)
}

// The bound holds for counts that do not depend on the results. Someone who watches the score and
// chooses when to stop does worse: how often is the estimate wrong at some look, from the first moment
// every combination has 49 pairs? Pairs are sent one at a time (mulberry32, seeded).
let state = 1
const uniform = () => {
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const RUNS = 100000
const PAIRS = 1500
for (const [name, s, low, high] of [['entangled pairs', q, mid, (q + 4) / 2], ['hidden direction', 2, 1, mid]]) {
  let first = 0
  let ever = 0
  let above2 = 0
  let beyond64 = 0
  for (let r = 0; r < RUNS; r++) {
    const n = [0, 0, 0, 0]
    const k = [0, 0, 0, 0]
    let ready = 0
    let looked = false
    for (let t = 0; t < PAIRS; t++) {
      const c = Math.floor(4 * uniform())
      n[c]++
      if (uniform() < (1 + s / 4) / 2) k[c]++
      if (n[c] === FIRST) ready++
      if (ready < 4) continue
      const size = Math.abs(2 * (k[0] / n[0] + k[1] / n[1] + k[2] / n[2] + k[3] / n[3]) - 4)
      const wrong = size <= low || size >= high
      if (!looked) { looked = true; first += wrong; above2 += size > 2 + EPS; beyond64 += Math.max(...n) > 64 }
      if (wrong) { ever++; break }
    }
  }
  console.log(`Simulated, ${name}: wrong when the card unlocks ${pc(first / RUNS)}; at some look within ${PAIRS} pairs ${pc(ever / RUNS)}; |S| > 2 when it unlocks ${pc(above2 / RUNS)}; a count above 64 ${pc(beyond64 / RUNS)}`)
}
console.log(`Hidden direction, 49 per combination, |S| > 2: ${pc(score(49, 0.5, (s) => s > 2 + EPS))}`)
