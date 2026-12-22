// Exact binomial sums quoted in EJP_MANUSCRIPT.md that Quantica does not compute.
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
/** The smallest n from which the accuracy is at least 95 %, there and at every larger n. */
function required(p, wrong) {
  const t = Math.min(...wrong.map((q) => Math.abs(p - q))) / 2
  let last = 0
  for (let n = 1; n <= Math.ceil(Math.log(40) / (2 * t * t)); n++) if (accuracy(n, p, wrong) < 0.95) last = n
  return last + 1
}
console.log('Table 1: equation (1), then the symmetric rule')
for (const [name, options] of Object.entries({
  'same axis': [1, 0.5, 0.75], '90°': [0.5, 1], 'z, x, z': [0.5, 1, 0.75], '60°': [0.75, 0.5], '180°': [0, 1, 0.5],
})) {
  const each = options.map((p) => required(p, options.filter((q) => q !== p)))
  console.log(`  ${name}: ${each[0]}, ${Math.max(...each)}`)
}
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
const pc = (x) => `${(100 * x).toFixed(1)} %`
const q = 2 * Math.SQRT2
console.log(`Entangled pairs, 40 per combination, correct: ${pc(score(40, Math.SQRT1_2, (s) => nearest(s, q, [2, 4])))}`)
console.log(`Hidden direction, 60 per combination, correct: ${pc(score(60, 0.5, (s) => nearest(s, 2, [q, 0])))}`)
console.log(`Hidden direction, 60 per combination, |S| > 2: ${pc(score(60, 0.5, (s) => s > 2 + EPS))}`)
