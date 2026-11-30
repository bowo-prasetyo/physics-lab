import { describe, expect, it } from 'vitest'
import { kerrErgosphereEquatorialRadius, kerrHorizonRadius, kerrIscoRadius } from './kerr'

describe('Kerr black holes (closed-form equatorial results)', () => {
  it('reduce to Schwarzschild without spin: horizon 1 rₛ, innermost stable orbit 3 rₛ either way', () => {
    expect(kerrHorizonRadius(0)).toBe(1)
    expect(kerrIscoRadius(0, 'prograde')).toBeCloseTo(3, 12)
    expect(kerrIscoRadius(0, 'retrograde')).toBeCloseTo(3, 12)
  })

  it('reach the extreme-Kerr limits at χ = 1: horizon ½ rₛ, innermost orbits ½ rₛ with the spin and 4.5 rₛ against it', () => {
    expect(kerrHorizonRadius(1)).toBe(0.5)
    expect(kerrIscoRadius(1, 'prograde')).toBeCloseTo(0.5, 12)
    expect(kerrIscoRadius(1, 'retrograde')).toBeCloseTo(4.5, 12)
  })

  it('move monotonically with spin, and keep every orbit outside the horizon', () => {
    let previous = { horizon: 2, pro: 4, retro: 0 }
    for (let s = 0; s <= 0.999; s += 0.111) {
      const now = { horizon: kerrHorizonRadius(s), pro: kerrIscoRadius(s, 'prograde'), retro: kerrIscoRadius(s, 'retrograde') }
      expect(now.horizon).toBeLessThanOrEqual(previous.horizon)
      expect(now.pro).toBeLessThanOrEqual(previous.pro)
      expect(now.retro).toBeGreaterThanOrEqual(previous.retro)
      expect(now.pro).toBeGreaterThan(now.horizon)
      previous = now
    }
  })

  it('give the values the page quotes at χ = 0.99, and an ergosphere edge fixed at 1 rₛ', () => {
    expect(kerrHorizonRadius(0.99)).toBeCloseTo(0.571, 3)
    expect(kerrIscoRadius(0.99, 'prograde')).toBeCloseTo(0.727, 3)
    expect(kerrIscoRadius(0.99, 'retrograde')).toBeCloseTo(4.49, 2)
    expect(kerrErgosphereEquatorialRadius(0.5)).toBe(1)
  })

  it('rejects spins outside 0 to 1', () => {
    expect(() => kerrHorizonRadius(1.01)).toThrow(RangeError)
    expect(() => kerrIscoRadius(-0.1, 'prograde')).toThrow(RangeError)
  })
})
