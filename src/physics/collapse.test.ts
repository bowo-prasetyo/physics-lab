import { describe, expect, it } from 'vitest'
import {
  collapseArrivalTime, collapseCoordinateTime, collapseHorizonParameter, collapseProperTime, collapseRadius, collapseReadingSeenAt,
  collapseRedshift, collapseTimeToCentre, collapseTimeToHorizon, newtonianFreeFallTime,
} from './collapse'

const derivative = (f: (x: number) => number, x: number, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h)

describe('a collapsing ball of dust (Oppenheimer–Snyder)', () => {
  it('starts at rest at R, crosses the horizon at 1 rₛ and reaches the centre', () => {
    expect(collapseRadius(5, 0)).toBe(5)
    expect(collapseRadius(5, collapseHorizonParameter(5))).toBeCloseTo(1, 12)
    expect(collapseRadius(5, Math.PI)).toBeCloseTo(0, 12)
  })

  it('takes exactly the Newtonian free-fall time on the surface clock, (π/2)√(R³/2GM)', () => {
    for (const R of [1.5, 5, 20]) expect(collapseTimeToCentre(R)).toBeCloseTo(newtonianFreeFallTime(R), 12)
    expect(collapseTimeToHorizon(5)).toBeLessThan(collapseTimeToCentre(5))
  })

  it('follows the radial geodesic: (dr/dτ)² = E² − (1 − rₛ/r) and dt/dτ = E/(1 − rₛ/r), E² = 1 − rₛ/R', () => {
    const R = 5
    const E = Math.sqrt(1 - 1 / R)
    for (const eta of [0.3, 0.9, 1.5]) {
      const r = collapseRadius(R, eta)
      const dtau = derivative((e) => collapseProperTime(R, e), eta)
      const drdtau = derivative((e) => collapseRadius(R, e), eta) / dtau
      expect(drdtau ** 2).toBeCloseTo(E * E - (1 - 1 / r), 8)
      expect(derivative((e) => collapseCoordinateTime(R, e), eta) / dtau).toBeCloseTo(E / (1 - 1 / r), 7)
    }
  })

  it('stretches the escaping light by du/dτ, starting at a static clock’s 1/√(1 − rₛ/R)', () => {
    const R = 5
    expect(collapseRedshift(R, 0)).toBeCloseTo(1 / Math.sqrt(1 - 1 / R), 12)
    for (const eta of [0.3, 0.9]) {
      const du = derivative((e) => collapseArrivalTime(R, e), eta) / derivative((e) => collapseProperTime(R, e), eta)
      expect(du).toBeCloseTo(collapseRedshift(R, eta), 6)
    }
  })

  it('looks frozen from far away: the image never shows the clock past its reading at the horizon', () => {
    const R = 5
    const horizonReading = collapseTimeToHorizon(R)
    const etaH = collapseHorizonParameter(R)
    expect(collapseRedshift(R, etaH * (1 - 1e-6))).toBeGreaterThan(1e4)
    let previous = 0
    for (const arrival of [1, 10, 20, 30, 40]) {
      const seen = collapseReadingSeenAt(R, arrival)
      expect(seen).toBeGreaterThan(previous)
      expect(seen).toBeLessThan(horizonReading)
      previous = seen
    }
    expect(collapseReadingSeenAt(R, 200)).toBeLessThanOrEqual(horizonReading)
    expect(horizonReading - collapseReadingSeenAt(R, 60)).toBeLessThan(1e-3)
    expect(() => collapseCoordinateTime(R, etaH * (1 + 1e-9))).toThrow(RangeError)
  })

  it('rejects a start at or inside the horizon', () => {
    expect(() => collapseTimeToCentre(1)).toThrow(RangeError)
    expect(() => collapseReadingSeenAt(5, -1)).toThrow(RangeError)
  })
})
