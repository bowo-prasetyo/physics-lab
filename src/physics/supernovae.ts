/**
 * Inferring cosmological parameters from real measurements: Type Ia
 * supernovae from the Pantheon+ compilation (Scolnic et al. 2022, ApJ 938,
 * 113; Brout et al. 2022, ApJ 938, 110), whose distance moduli
 * μ = 5 log₁₀(d_L / 10 pc) were measured from their brightness.
 *
 * The 1 580 supernovae with z ≥ 0.01 that are not Cepheid calibrators are
 * binned by redshift here (scripts/bin-pantheon-plus.py): each bin's z and μ
 * are inverse-variance-weighted means with the diagonal uncertainties.
 * Correlations between supernovae, duplicate observations and systematic
 * uncertainties are ignored, so the fit's uncertainty is too small; the
 * published analysis uses the full covariance and finds Ωₘ = 0.334 ± 0.018
 * for a flat universe.
 *
 * A model's luminosity distance is d_L = (c/H₀) D(z), with, for a flat
 * universe of matter and dark energy (radiation is negligible at these
 * redshifts),
 *
 *   D(z) = (1 + z) ∫₀ᶻ dz′ / √(Ωₘ(1 + z′)³ + 1 − Ωₘ).
 *
 * H₀ and the supernovae's absolute brightness only shift every μ by the same
 * amount, so each fit includes a free offset: the data constrain Ωₘ through
 * the shape of μ(z), not its level.
 */

export interface SupernovaBin {
  /** Supernovae in the bin. */
  readonly count: number
  /** Weighted mean redshift. */
  readonly z: number
  /** Weighted mean distance modulus (mag). */
  readonly mu: number
  /** Its uncertainty from the diagonal errors (mag). */
  readonly error: number
}

/** Pantheon+ supernovae binned by redshift (bin edges 0.01, 0.02, 0.035, 0.06, 0.1, 0.15, 0.22, 0.3, 0.4, 0.55, 0.75, 1, 2.3). */
export const PANTHEON_PLUS_BINS: readonly SupernovaBin[] = [
  { count: 144, z: 0.0156, mu: 34.0658, error: 0.0225 },
  { count: 279, z: 0.0271, mu: 35.2443, error: 0.0126 },
  { count: 134, z: 0.0448, mu: 36.3727, error: 0.0162 },
  { count: 63, z: 0.0734, mu: 37.4913, error: 0.0239 },
  { count: 85, z: 0.1284, mu: 38.7915, error: 0.0195 },
  { count: 178, z: 0.1869, mu: 39.6629, error: 0.0136 },
  { count: 203, z: 0.2579, mu: 40.4532, error: 0.014 },
  { count: 186, z: 0.3401, mu: 41.1621, error: 0.014 },
  { count: 140, z: 0.4623, mu: 41.9198, error: 0.0174 },
  { count: 120, z: 0.6367, mu: 42.7341, error: 0.0217 },
  { count: 23, z: 0.7997, mu: 43.3228, error: 0.0505 },
  { count: 25, z: 1.3852, mu: 44.8692, error: 0.0624 },
]

function validateMatter(omegaM: number) {
  if (!(Number.isFinite(omegaM) && omegaM >= 0 && omegaM <= 1)) throw new RangeError('Ωₘ must be between 0 and 1')
}

/** Dimensionless luminosity distance D(z) = d_L H₀/c of a flat universe with matter Ωₘ and dark energy 1 − Ωₘ. */
export function flatLuminosityDistance(z: number, omegaM: number): number {
  validateMatter(omegaM)
  if (!(Number.isFinite(z) && z >= 0)) throw new RangeError('redshift must be finite and not negative')
  if (z === 0) return 0
  const n = 400
  const h = z / n
  const f = (x: number) => 1 / Math.sqrt(omegaM * (1 + x) ** 3 + 1 - omegaM)
  let sum = f(0) + f(z)
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(i * h)
  return (1 + z) * (sum * h) / 3
}

/** Dimensionless luminosity distance of an empty universe (no matter, no dark energy): z(1 + z/2). */
export function emptyLuminosityDistance(z: number): number {
  if (!(Number.isFinite(z) && z >= 0)) throw new RangeError('redshift must be finite and not negative')
  return z * (1 + z / 2)
}

export interface SupernovaFit {
  readonly omegaM: number
  /** χ² of the binned data against the model with its best offset. */
  readonly chiSquare: number
  /** Best offset (mag): μ = 5 log₁₀ D(z) + offset. */
  readonly offset: number
}

/** Fit a flat model with matter Ωₘ to binned supernovae, with a free offset. */
export function fitFlatModel(omegaM: number, bins: readonly SupernovaBin[] = PANTHEON_PLUS_BINS): SupernovaFit {
  const shape = bins.map((b) => 5 * Math.log10(flatLuminosityDistance(b.z, omegaM)))
  const weights = bins.map((b) => 1 / b.error ** 2)
  const total = weights.reduce((s, w) => s + w, 0)
  const offset = bins.reduce((s, b, i) => s + weights[i]! * (b.mu - shape[i]!), 0) / total
  const chiSquare = bins.reduce((s, b, i) => s + weights[i]! * (b.mu - shape[i]! - offset) ** 2, 0)
  return { omegaM, chiSquare, offset }
}

/** The flat model that fits best, by a fine search over Ωₘ (0 to 1 in steps of 0.001). */
export function bestFlatFit(bins: readonly SupernovaBin[] = PANTHEON_PLUS_BINS): SupernovaFit {
  let best = fitFlatModel(0, bins)
  for (let i = 1; i <= 1000; i++) {
    const fit = fitFlatModel(i / 1000, bins)
    if (fit.chiSquare < best.chiSquare) best = fit
  }
  return best
}
