/**
 * Expanding universes: the Friedmann–Lemaître–Robertson–Walker (FLRW) models.
 *
 * Units: time in Gyr (billions of years), distances in Gly (billions of
 * light-years). Then c = 1 Gly/Gyr, so a recession speed in Gly/Gyr is
 * directly a fraction of the speed of light. The Hubble constant is given in
 * the astronomers' unit km/s/Mpc and converted.
 *
 * The scale factor a(t) has a = 1 today. In the FLRW description, the proper
 * distance between comoving, unbound galaxies is d(t) = a(t) d₀. This is a
 * statement about spacetime geometry, not a material medium stretching or
 * carrying galaxies through space.
 */

/** 1 km/s/Mpc expressed in 1/Gyr. */
export const KM_S_MPC_PER_GYR = (3.15576e16 /* s per Gyr */ / 3.0856775814913673e19) /* km per Mpc */
/** Temperature of the cosmic microwave background today (K): 2.7255 ± 0.0006 K (Fixsen 2009, ApJ 707, 916). */
export const CMB_TEMPERATURE_TODAY = 2.7255

export interface Cosmology {
  readonly id: 'our' | 'matter' | 'radiation' | 'lambda'
  readonly name: string
  /** Hubble constant today (km/s/Mpc). */
  readonly h0: number
  /** Density parameters today: radiation, matter, dark energy (Λ). Curvature Ω_k = 1 − their sum. */
  readonly omegaR: number
  readonly omegaM: number
  readonly omegaL: number
}

// Planck 2018 results VI, TT,TE,EE+lowE+lensing+BAO (A&A 641, A6, 2020, Table 2): H₀ = 67.66 ± 0.42 km/s/Mpc, Ωₘ = 0.3111 ± 0.0056.
const H0_PLANCK = 67.66
// Radiation (photons and three massless neutrino species) derived from T_CMB: Ωᵣh² ≈ 4.2 × 10⁻⁵, about 9 × 10⁻⁵ for h = 0.6766.
const OMEGA_R_PLANCK = 9.2e-5
const OMEGA_M_PLANCK = 0.3111

export const COSMOLOGIES: readonly Cosmology[] = [
  // Planck 2018 (flat ΛCDM).
  { id: 'our', name: 'Our universe (ΛCDM, Planck 2018)', h0: H0_PLANCK, omegaR: OMEGA_R_PLANCK, omegaM: OMEGA_M_PLANCK, omegaL: 1 - OMEGA_M_PLANCK - OMEGA_R_PLANCK },
  { id: 'matter', name: 'Matter only', h0: H0_PLANCK, omegaR: 0, omegaM: 1, omegaL: 0 },
  { id: 'radiation', name: 'Radiation only', h0: H0_PLANCK, omegaR: 1, omegaM: 0, omegaL: 0 },
  { id: 'lambda', name: 'Dark energy only (de Sitter)', h0: H0_PLANCK, omegaR: 0, omegaM: 0, omegaL: 1 },
]

/** Reject invalid model parameters before they can silently propagate NaN or complex values. */
function validateCosmology(c: Cosmology): void {
  if (!(Number.isFinite(c.h0) && c.h0 > 0)) throw new RangeError('H₀ must be finite and positive')
  for (const [name, value] of [['Ωᵣ', c.omegaR], ['Ωₘ', c.omegaM], ['ΩΛ', c.omegaL]] as const) {
    if (!(Number.isFinite(value) && value >= 0)) throw new RangeError(`${name} must be finite and non-negative`)
  }
}

function validateScaleFactor(a: number): void {
  if (!(Number.isFinite(a) && a > 0)) throw new RangeError('scale factor must be finite and positive')
}

/** H₀ in 1/Gyr. */
export function hubbleRateToday(c: Cosmology): number {
  validateCosmology(c)
  return c.h0 * KM_S_MPC_PER_GYR
}

/** E(a) = H(a)/H₀ from the Friedmann equation. */
export function expansionFactor(c: Cosmology, a: number): number {
  validateCosmology(c)
  validateScaleFactor(a)
  const omegaK = 1 - c.omegaR - c.omegaM - c.omegaL
  return Math.sqrt(c.omegaR / a ** 4 + c.omegaM / a ** 3 + omegaK / a ** 2 + c.omegaL)
}

/** Hubble rate H(a) in 1/Gyr. */
export function hubbleRate(c: Cosmology, a: number): number {
  return hubbleRateToday(c) * expansionFactor(c, a)
}

/** Convert a rate in 1/Gyr to km/s/Mpc. */
export function toKmSMpc(ratePerGyr: number): number {
  return ratePerGyr / KM_S_MPC_PER_GYR
}

/**
 * Deceleration parameter q = −a ä / ȧ². Positive: the expansion is slowing;
 * negative: it is speeding up.
 */
export function deceleration(c: Cosmology, a: number): number {
  validateCosmology(c)
  validateScaleFactor(a)
  const e2 = expansionFactor(c, a) ** 2
  return (c.omegaR / a ** 4 + c.omegaM / (2 * a ** 3) - c.omegaL) / e2
}

/**
 * Scale factor at which the expansion switches from deceleration to acceleration.
 *
 * For radiation, pressureless matter, curvature and a cosmological constant,
 * q = 0 when Ωᵣ + (Ωₘ / 2) a − ΩΛ a⁴ = 0. Curvature does not appear because
 * it affects H² but not ä/a. For non-negative radiation/matter densities and
 * ΩΛ > 0 this equation has one positive root whenever radiation or matter is
 * present. Bisection avoids assuming radiation is negligible.
 */
export function accelerationOnset(c: Cosmology): number | null {
  validateCosmology(c)
  if (c.omegaL <= 0 || (c.omegaR <= 0 && c.omegaM <= 0)) return null

  const numerator = (a: number) =>
    c.omegaR + 0.5 * c.omegaM * a - c.omegaL * a ** 4

  let low = 0
  let high = 1
  // The transition can lie in the future when Λ is small.
  while (numerator(high) > 0) {
    high *= 2
    if (!Number.isFinite(high)) return null
  }

  // The numerator is positive at a = 0 and eventually negative. Its unique
  // positive zero is the deceleration-to-acceleration transition.
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2
    if (numerator(mid) > 0) low = mid
    else high = mid
  }
  return (low + high) / 2
}

/** Cosmological redshift of light emitted when the scale factor was a and received today. */
export function redshift(a: number): number {
  validateScaleFactor(a)
  return 1 / a - 1
}

/** Background radiation temperature when the scale factor was a (K). */
export function cmbTemperature(a: number): number {
  validateScaleFactor(a)
  return CMB_TEMPERATURE_TODAY / a
}

/**
 * Recession speed (fraction of c) of a galaxy whose distance today is d₀ (Gly),
 * at the moment the scale factor is a: v = H d = H(a) · a · d₀.
 */
export function recessionSpeed(c: Cosmology, a: number, d0: number): number {
  validateScaleFactor(a)
  if (!(Number.isFinite(d0) && d0 >= 0)) throw new RangeError('comoving distance must be finite and non-negative')
  return hubbleRate(c, a) * a * d0
}

const A_MIN = 1e-8
const A_MAX = 60
const STEPS = 8000

/** A tabulated solution a(t) of the Friedmann equation. */
export interface Expansion {
  readonly cosmology: Cosmology
  /** True if a → 0 at a finite time in the past (a Big Bang). */
  readonly hasBigBang: boolean
  /**
   * The time coordinate used: time since the Big Bang if there was one,
   * otherwise time relative to today. Today is at `tToday`.
   */
  readonly tToday: number
  readonly tMin: number
  readonly tMax: number
  scaleFactorAt(t: number): number
  timeAt(a: number): number
}

/**
 * Integrate dt = d(ln a) / H(a) on a fine grid in ln a and tabulate t(a).
 * The integrand is smooth in ln a for all four models, including near a = 0,
 * so the trapezoid rule on 8 000 steps is accurate to better than 10⁻⁶.
 */
export function solveExpansion(c: Cosmology, futureGyr = 30): Expansion {
  validateCosmology(c)
  if (!(Number.isFinite(futureGyr) && futureGyr >= 0)) throw new RangeError('future duration must be finite and non-negative')
  const xMin = Math.log(A_MIN)
  const xMax = Math.log(A_MAX)
  const dx = (xMax - xMin) / STEPS
  const xs = new Float64Array(STEPS + 1)
  const ts = new Float64Array(STEPS + 1)
  const integrand = (x: number) => 1 / hubbleRate(c, Math.exp(x))
  xs[0] = xMin
  ts[0] = 0
  for (let i = 1; i <= STEPS; i++) {
    const x0 = xMin + (i - 1) * dx
    xs[i] = x0 + dx
    ts[i] = (ts[i - 1] as number) + 0.5 * dx * (integrand(x0) + integrand(x0 + dx))
  }

  const hasBigBang = c.omegaM > 0 || c.omegaR > 0
  // With a Big Bang, the time before A_MIN is negligible (< 10⁻¹⁰ Gyr here), so
  // the table's t is time since the Big Bang. Without one, measure from today.
  const offset = hasBigBang ? 0 : -interpolate(xs, ts, 0)
  for (let i = 0; i <= STEPS; i++) ts[i] = (ts[i] as number) + offset

  const tToday = interpolate(xs, ts, 0)
  const tMin = hasBigBang ? 0 : -20
  const tMax = Math.min(tToday + futureGyr, ts[STEPS] as number)

  return {
    cosmology: c,
    hasBigBang,
    tToday,
    tMin,
    tMax,
    scaleFactorAt(t: number): number {
      if (hasBigBang && t <= 0) return 0
      return Math.exp(interpolate(ts, xs, t))
    },
    timeAt(a: number): number {
      if (a <= 0) return hasBigBang ? 0 : -Infinity
      return interpolate(xs, ts, Math.log(a))
    },
  }
}

/** Linear interpolation of y(x) in a table with increasing xs. */
function interpolate(xs: Float64Array, ys: Float64Array, x: number): number {
  const n = xs.length
  if (x <= (xs[0] as number)) return ys[0] as number
  if (x >= (xs[n - 1] as number)) return ys[n - 1] as number
  let lo = 0
  let hi = n - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if ((xs[mid] as number) <= x) lo = mid
    else hi = mid
  }
  const x0 = xs[lo] as number
  const x1 = xs[hi] as number
  const f = (x - x0) / (x1 - x0)
  return (ys[lo] as number) * (1 - f) + (ys[hi] as number) * f
}

/**
 * Simpson's rule for ∫ f(x) dx on [x0, x1] with n (even) intervals. The
 * distance integrands below are smooth in x = ln a, so a few thousand
 * intervals are accurate to well under 10⁻⁶ of the result.
 */
function simpson(f: (x: number) => number, x0: number, x1: number, n = 4000): number {
  const h = (x1 - x0) / n
  let sum = f(x0) + f(x1)
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(x0 + i * h)
  return (sum * h) / 3
}

/**
 * Comoving distance (Gly) to a source whose light, emitted when the scale
 * factor was a, reaches us today: χ = c ∫ₐ¹ da′ / (a′² H(a′)), written as
 * ∫ d(ln a′) / (a′ H(a′)). It is the source's proper distance today.
 */
export function comovingDistance(c: Cosmology, a: number): number {
  validateCosmology(c)
  validateScaleFactor(a)
  if (a > 1) throw new RangeError('light received today was emitted at a ≤ 1')
  if (a === 1) return 0
  return simpson((x) => 1 / (Math.exp(x) * hubbleRate(c, Math.exp(x))), Math.log(a), 0)
}

/** Proper distance (Gly) of the same source when the light left it: a χ. */
export function distanceAtEmission(c: Cosmology, a: number): number {
  return a * comovingDistance(c, a)
}

/** Scale factor below which the horizon integrals' remaining contribution is negligible (< 10⁻⁴ Gly here). */
const A_HORIZON = 1e-10

/**
 * Particle horizon today (Gly): the comoving distance light can have covered
 * since a = 0, so the present distance of the farthest matter whose light can
 * have reached us. Infinite in a model without a Big Bang.
 */
export function particleHorizon(c: Cosmology): number {
  validateCosmology(c)
  if (c.omegaR <= 0 && c.omegaM <= 0) return Number.POSITIVE_INFINITY
  return comovingDistance(c, A_HORIZON)
}

/**
 * Event horizon today (Gly): c ∫₁^∞ da / (a² H(a)). Light we send now can
 * reach only galaxies closer than this; light they send now can reach us only
 * from inside it. Finite only when a cosmological constant makes the
 * expansion accelerate for ever; infinite otherwise.
 */
export function eventHorizon(c: Cosmology): number {
  validateCosmology(c)
  if (c.omegaL <= 0) return Number.POSITIVE_INFINITY
  // Beyond x = 40 (a ≈ 2 × 10¹⁷) the integrand e^(−x)/H is below 10⁻¹⁷ of its value today.
  return simpson((x) => 1 / (Math.exp(x) * hubbleRate(c, Math.exp(x))), 0, 40, 8000)
}

/** Scale factor below which radiation alone sets the expansion closely enough for the closed form t = a²/(2H₀√Ωᵣ). */
const A_RADIATION_ONLY = 1e-8

/**
 * Time since a = 0 (Gyr) when the scale factor was a: t = ∫₀ᵃ da′ / (a′ H(a′)).
 * Below a = 10⁻⁸ the expansion is radiation-dominated and the integral is the
 * closed form a²/(2H₀√Ωᵣ). The model keeps today's particle content, so times
 * before about a second are indicative only.
 */
export function cosmicTime(c: Cosmology, a: number): number {
  validateCosmology(c)
  validateScaleFactor(a)
  if (c.omegaR <= 0) throw new RangeError('the early-time closed form needs radiation (Ωᵣ > 0)')
  const h0 = hubbleRateToday(c)
  const early = Math.min(a, A_RADIATION_ONLY)
  const closed = early ** 2 / (2 * h0 * Math.sqrt(c.omegaR))
  if (a <= A_RADIATION_ONLY) return closed
  return closed + simpson((x) => 1 / hubbleRate(c, Math.exp(x)), Math.log(A_RADIATION_ONLY), Math.log(a))
}

/** Scale factor when the background radiation had temperature T (K): a = T₀/T. */
export function scaleFactorAtTemperature(temperature: number): number {
  if (!(Number.isFinite(temperature) && temperature >= CMB_TEMPERATURE_TODAY)) throw new RangeError('temperature must be at least today’s')
  return CMB_TEMPERATURE_TODAY / temperature
}

/**
 * The horizon problem. Comoving distance light could cover from a = 0 until
 * the scale factor a (Gly), in a model without inflation.
 */
export function comovingHorizonAt(c: Cosmology, a: number): number {
  return particleHorizon(c) - comovingDistance(c, a)
}

/**
 * Angle on our sky today (degrees) of the horizon at the moment light left a
 * source at scale factor a: θ = χ_h(a)/χ(a) in a flat model. Two points on
 * that light's sky farther apart than this had never been in contact by then,
 * unless something like inflation preceded the model's early history.
 */
export function horizonAngleAt(c: Cosmology, a: number): number {
  return (comovingHorizonAt(c, a) / comovingDistance(c, a)) * (180 / Math.PI)
}
