/**
 * Gravitational waves from two bodies spiralling together, at leading
 * (quadrupole) order: Peters and Mathews 1963; Peters 1964.
 *
 * Two masses on a circular orbit radiate gravitational waves at twice the
 * orbital frequency. The waves carry energy away, so the orbit shrinks and the
 * frequency rises ever faster: a "chirp". At leading order everything depends
 * on one combination of the masses, the chirp mass
 *
 *   𝓜 = (m₁ m₂)^(3/5) / (m₁ + m₂)^(1/5),
 *
 * and, with τ_𝓜 = G𝓜/c³, a wave of frequency f is reached a time
 *
 *   τ = (5/256) τ_𝓜^(−5/3) (π f)^(−8/3)
 *
 * before the bodies would coalesce. The number of wave cycles between two
 * frequencies is N = τ_𝓜^(−5/3) (f₁^(−5/3) − f₂^(−5/3)) / (32 π^(8/3)).
 *
 * The leading-order formulas describe the slow inspiral. Near the innermost
 * stable circular orbit of the total mass, and in the merger itself, they are
 * only a guide; the merger needs numerical relativity.
 */

import { G, SOLAR_MASS } from './gravity'
import { SPEED_OF_LIGHT } from './relativity'

const C3 = SPEED_OF_LIGHT ** 3

function positive(name: string, value: number) {
  if (!(Number.isFinite(value) && value > 0)) throw new RangeError(`${name} must be finite and positive`)
}

/** Chirp mass (m₁m₂)^(3/5)/(m₁ + m₂)^(1/5), in the units of the masses. */
export function chirpMass(m1: number, m2: number): number {
  positive('m1', m1)
  positive('m2', m2)
  return (m1 * m2) ** 0.6 / (m1 + m2) ** 0.2
}

/** G𝓜/c³ (s) for a chirp mass in kilograms. */
function chirpTime(chirpMassKg: number): number {
  positive('chirp mass', chirpMassKg)
  return (G * chirpMassKg) / C3
}

/** Time (s) from a gravitational-wave frequency f (Hz) to coalescence, at leading order. */
export function timeToCoalescence(chirpMassKg: number, frequency: number): number {
  positive('frequency', frequency)
  return (5 / 256) * chirpTime(chirpMassKg) ** (-5 / 3) * (Math.PI * frequency) ** (-8 / 3)
}

/** Gravitational-wave frequency (Hz) a time τ (s) before coalescence, at leading order. */
export function gwFrequencyBeforeCoalescence(chirpMassKg: number, timeLeft: number): number {
  positive('time left', timeLeft)
  return (1 / Math.PI) * (5 / (256 * timeLeft)) ** (3 / 8) * chirpTime(chirpMassKg) ** (-5 / 8)
}

/** Number of wave cycles as the frequency rises from f₁ to f₂ (Hz), at leading order. */
export function gwCycles(chirpMassKg: number, f1: number, f2: number): number {
  positive('f1', f1)
  positive('f2', f2)
  if (!(f2 >= f1)) throw new RangeError('f2 must not be below f1')
  return chirpTime(chirpMassKg) ** (-5 / 3) * (f1 ** (-5 / 3) - f2 ** (-5 / 3)) / (32 * Math.PI ** (8 / 3))
}

/**
 * Gravitational-wave frequency (Hz) of a circular orbit at the innermost stable
 * orbit of a non-spinning mass M (kg), r = 6GM/c²: f = c³/(6^(3/2) π G M).
 * Beyond it the leading-order chirp is only a guide.
 */
export function iscoGwFrequency(totalMassKg: number): number {
  positive('total mass', totalMassKg)
  return C3 / (6 ** 1.5 * Math.PI * G * totalMassKg)
}

/** Measured values of GW150914, the first detected gravitational wave (Abbott et al. 2016, PRL 116, 061102). */
export const GW150914 = {
  /** The signal rose from 35 Hz to 150 Hz… */
  fromFrequency: 35,
  toFrequency: 150,
  /** …in about 0.2 s… */
  duration: 0.2,
  /** …and about 8 cycles. */
  cycles: 8,
  /** Chirp mass from the frequency evolution, about 30 solar masses (detector frame). */
  chirpMass: 30 * SOLAR_MASS,
} as const
