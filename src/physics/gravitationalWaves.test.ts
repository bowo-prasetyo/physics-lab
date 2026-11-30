import { describe, expect, it } from 'vitest'
import { G, SOLAR_MASS } from './gravity'
import { SPEED_OF_LIGHT } from './relativity'
import { chirpMass, GW150914, gwCycles, gwFrequencyBeforeCoalescence, iscoGwFrequency, timeToCoalescence } from './gravitationalWaves'

const c = SPEED_OF_LIGHT

describe('a binary spiralling in (leading-order gravitational waves)', () => {
  it('has the chirp mass of two equal masses m: 2^(−1/5) m', () => {
    expect(chirpMass(10, 10)).toBeCloseTo(10 * 2 ** -0.2, 12)
    expect(chirpMass(36, 29)).toBeCloseTo(28.1, 1)
  })

  it('matches Peters’ orbital decay: a circular orbit shrinks to nothing in a⁴/(4β), β = (64/5)G³m₁m₂M/c⁵', () => {
    const m1 = 30 * SOLAR_MASS
    const m2 = 20 * SOLAR_MASS
    const total = m1 + m2
    for (const f of [20, 35, 60]) {
      // Gravitational waves at twice the orbital frequency: Ω = πf, and Kepler's law gives the separation.
      const a = Math.cbrt((G * total) / (Math.PI * f) ** 2)
      const beta = (64 / 5) * G ** 3 * m1 * m2 * total / c ** 5
      expect(timeToCoalescence(chirpMass(m1, m2), f) / (a ** 4 / (4 * beta))).toBeCloseTo(1, 10)
    }
  })

  it('inverts: the frequency a time τ before coalescence gives back τ', () => {
    const mc = chirpMass(10, 10) * SOLAR_MASS
    for (const tau of [0.01, 0.5, 30]) expect(timeToCoalescence(mc, gwFrequencyBeforeCoalescence(mc, tau))).toBeCloseTo(tau, 9)
  })

  it('counts cycles as the integral of f dt', () => {
    const mc = chirpMass(30, 30) * SOLAR_MASS
    const f1 = 35
    const f2 = 150
    const steps = 200_000
    const t1 = timeToCoalescence(mc, f1)
    const t2 = timeToCoalescence(mc, f2)
    let sum = 0
    for (let i = 0; i < steps; i++) {
      const tau = t1 - (i + 0.5) * (t1 - t2) / steps
      sum += gwFrequencyBeforeCoalescence(mc, tau) * (t1 - t2) / steps
    }
    expect(gwCycles(mc, f1, f2) / sum).toBeCloseTo(1, 6)
  })

  it('reproduces GW150914 from its measured chirp mass: 35 to 150 Hz in about 0.2 s and about 8 cycles', () => {
    const duration = timeToCoalescence(GW150914.chirpMass, 35) - timeToCoalescence(GW150914.chirpMass, 150)
    expect(duration).toBeGreaterThan(0.15)
    expect(duration).toBeLessThan(0.2)
    expect(gwCycles(GW150914.chirpMass, 35, 150)).toBeCloseTo(8.7, 1)
  })

  it('scales as 𝓜^(−5/3): doubling both masses leaves about a third of the time', () => {
    const t = (m: number) => timeToCoalescence(chirpMass(m, m) * SOLAR_MASS, 35)
    expect(t(20) / t(10)).toBeCloseTo(2 ** (-5 / 3), 12)
  })

  it('puts the innermost stable orbit of 1 solar mass at about 4.4 kHz', () => {
    expect(iscoGwFrequency(SOLAR_MASS)).toBeCloseTo(4397, 0)
    expect(iscoGwFrequency(69 * SOLAR_MASS)).toBeCloseTo(63.7, 1)
  })

  it('rejects masses and frequencies that are not positive', () => {
    expect(() => chirpMass(0, 1)).toThrow(RangeError)
    expect(() => timeToCoalescence(SOLAR_MASS, -1)).toThrow(RangeError)
    expect(() => gwCycles(SOLAR_MASS, 100, 50)).toThrow(RangeError)
  })
})
