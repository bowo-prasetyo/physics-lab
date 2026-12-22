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
console.log(`Hidden direction, 49 per combination, |S| > 2: ${pc(score(49, 0.5, (s) => s > 2 + EPS))}`)
