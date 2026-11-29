/**
 * Comparing clocks: how fast a clock runs, and how precisely a time can be measured.
 *
 * Every clock counts a repeating process. A clock's fractional rate error is
 * r = (rate shown) / (true rate) − 1, so after a true time t it reads
 * (1 + r) t and is wrong by r t. A negative r means the clock runs slow.
 *
 * Three clocks, each with one stated model (see docs/product/SCIENTIFIC_VALIDATION.md
 * for every value's source):
 *
 * - A pendulum clock with a steel rod, calibrated at a reference temperature.
 *   Its rod length is L = L₀(1 + αΔT), and its period T ∝ √L, so its rate is
 *   1/√(1 + αΔT) times the calibrated rate: warmer means longer and slower.
 * - A quartz watch: a 32 768 Hz tuning-fork crystal whose frequency follows a
 *   parabola, Δf/f = −k (T − T₀)², with its best (turnover) temperature T₀.
 *   It runs slow on both sides of T₀.
 * - An atomic clock, which defines the second. It is treated as exact; its
 *   real fractional uncertainty (about 10⁻¹⁶ for a caesium primary standard)
 *   is stated, not modelled.
 *
 * Effects these models leave out (ageing, air pressure, escapement errors,
 * the rod's own mass) are named on the page, not simulated.
 *
 * Hand timing: each press of a stopwatch is late by a reaction time that
 * varies from press to press. For a start-and-stop timing the random error
 * has a standard deviation σ (about 0.10 s for a person). Timing N periods at
 * once and dividing by N gives a period with uncertainty σ/N; averaging M
 * separate timings of one period gives σ/√M.
 */

import { weakFieldShift } from './gravity'

/** Linear expansion coefficient of the steel pendulum rod (per K): a rounded teaching value. */
export const STEEL_EXPANSION = 1.2e-5
/** Temperature at which the pendulum clock was set to keep perfect time (°C). */
export const PENDULUM_CALIBRATION_TEMPERATURE = 20
/** Parabolic temperature coefficient of a 32 768 Hz tuning-fork crystal (per K²): −0.034 ppm/K². */
export const QUARTZ_COEFFICIENT = 0.034e-6
/** Turnover temperature of the crystal, where it runs fastest and is set to keep perfect time (°C). */
export const QUARTZ_TURNOVER_TEMPERATURE = 25
/** Frequency of a watch crystal (Hz): 2¹⁵, so 15 halvings give one tick per second. */
export const QUARTZ_FREQUENCY = 32768
/** Fractional systematic uncertainty of a caesium primary standard (NIST-F2, about 1 × 10⁻¹⁶). */
export const CAESIUM_UNCERTAINTY = 1e-16
/** Standard deviation of the error in a hand-timed start-and-stop measurement (s). */
export const HAND_TIMING_SIGMA = 0.1
export type ClockId = 'pendulum' | 'quartz' | 'atomic'

function finite(name: string, value: number) {
  if (!Number.isFinite(value)) throw new RangeError(`${name} must be finite`)
}

/** Pendulum clock's fractional rate error at a temperature (°C): 1/√(1 + αΔT) − 1. */
export function pendulumRateError(temperature: number, expansion = STEEL_EXPANSION, calibration = PENDULUM_CALIBRATION_TEMPERATURE): number {
  finite('temperature', temperature)
  const stretch = 1 + expansion * (temperature - calibration)
  if (!(stretch > 0)) throw new RangeError('the rod length must stay positive')
  return 1 / Math.sqrt(stretch) - 1
}

/** Quartz watch's fractional rate error at a temperature (°C): −k (T − T₀)². */
export function quartzRateError(temperature: number, coefficient = QUARTZ_COEFFICIENT, turnover = QUARTZ_TURNOVER_TEMPERATURE): number {
  finite('temperature', temperature)
  return -coefficient * (temperature - turnover) ** 2
}

/** Fractional rate error of each clock at a temperature (°C). The atomic clock is the reference. */
export function clockRateError(clock: ClockId, temperature: number): number {
  if (clock === 'pendulum') return pendulumRateError(temperature)
  if (clock === 'quartz') return quartzRateError(temperature)
  finite('temperature', temperature)
  return 0
}

/** How far a clock with fractional rate error r is from the true time after a true time t (s): r t. */
export function clockError(rateError: number, elapsed: number): number {
  finite('rate error', rateError)
  if (!(elapsed >= 0 && Number.isFinite(elapsed))) throw new RangeError('elapsed time must be finite and not negative')
  return rateError * elapsed
}

/** Fractional rate by which a clock raised by h (m) runs faster than one below it: g h / c² (weak field). */
export function raisedClockRateGain(height: number, g: number): number {
  finite('height', height)
  finite('g', g)
  return weakFieldShift(g, height)
}

/** The period found by timing N periods at once: total ÷ N. */
export function periodFromTiming(total: number, periods: number): number {
  if (!(Number.isInteger(periods) && periods >= 1)) throw new RangeError('the number of periods must be a positive integer')
  finite('total', total)
  return total / periods
}

/**
 * Uncertainty of a period found by timing N periods at once, repeated M times
 * and averaged, when each start-and-stop timing has a random error σ: σ / (N √M).
 */
export function periodUncertainty(sigma: number, periods: number, repeats = 1): number {
  if (!(sigma >= 0 && Number.isFinite(sigma))) throw new RangeError('sigma must be finite and not negative')
  if (!(Number.isInteger(periods) && periods >= 1)) throw new RangeError('the number of periods must be a positive integer')
  if (!(Number.isInteger(repeats) && repeats >= 1)) throw new RangeError('the number of repeats must be a positive integer')
  return sigma / (periods * Math.sqrt(repeats))
}

/** Sample mean and standard deviation (n − 1 in the denominator); the spread is null for fewer than two values. */
export function meanAndSpread(values: readonly number[]): { mean: number; spread: number | null } {
  if (values.length === 0) throw new RangeError('at least one value is needed')
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  if (values.length < 2) return { mean, spread: null }
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1)
  return { mean, spread: Math.sqrt(variance) }
}

/** A small seeded generator (mulberry32), so a simulated timer is the same on every run. */
function seeded(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * A simulated person timing with a stopwatch: the k-th timing's random error
 * (s), drawn from a normal distribution with standard deviation σ (Box–Muller).
 * Deterministic in (seed, k), so the same timing gives the same error.
 */
export function simulatedTimingError(index: number, seed = 2019, sigma = HAND_TIMING_SIGMA): number {
  if (!(Number.isInteger(index) && index >= 0)) throw new RangeError('index must be a non-negative integer')
  const random = seeded(seed + 7919 * index)
  const u1 = Math.max(random(), Number.MIN_VALUE)
  const u2 = random()
  return sigma * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}
