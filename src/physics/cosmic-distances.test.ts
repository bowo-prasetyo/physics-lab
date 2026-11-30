import { describe, expect, it } from 'vitest'
import { COSMOLOGIES, comovingDistance, distanceAtEmission, eventHorizon, hubbleRateToday, particleHorizon, solveExpansion, type Cosmology } from './index'

const model = (id: Cosmology['id']) => COSMOLOGIES.find((c) => c.id === id)!
const hubbleDistance = (c: Cosmology) => 1 / hubbleRateToday(c) // Gly, with c = 1 Gly/Gyr

/**
 * Distances to light received today, and the two horizons, checked against
 * the exact solutions for single-component models (c = 1 Gly/Gyr):
 *   matter only:      χ(a) = 2 (c/H₀)(1 − √a), particle horizon 2c/H₀, no event horizon
 *   radiation only:   χ(a) = (c/H₀)(1 − a),    particle horizon c/H₀,  no event horizon
 *   dark energy only: χ(a) = (c/H₀)(1/a − 1), no particle horizon,    event horizon c/H₀
 */
describe('cosmic distances and horizons', () => {
  it('match the exact comoving distances of the single-component models', () => {
    for (const a of [0.9, 0.5, 0.1, 0.01]) {
      expect(comovingDistance(model('matter'), a)).toBeCloseTo(2 * hubbleDistance(model('matter')) * (1 - Math.sqrt(a)), 6)
      expect(comovingDistance(model('radiation'), a)).toBeCloseTo(hubbleDistance(model('radiation')) * (1 - a), 6)
      expect(comovingDistance(model('lambda'), a)).toBeCloseTo(hubbleDistance(model('lambda')) * (1 / a - 1), 4)
    }
  })

  it('match the exact horizons, and are infinite where the model has none', () => {
    expect(particleHorizon(model('matter'))).toBeCloseTo(2 * hubbleDistance(model('matter')), 3)
    expect(particleHorizon(model('radiation'))).toBeCloseTo(hubbleDistance(model('radiation')), 3)
    expect(particleHorizon(model('lambda'))).toBe(Number.POSITIVE_INFINITY)
    expect(eventHorizon(model('lambda'))).toBeCloseTo(hubbleDistance(model('lambda')), 5)
    expect(eventHorizon(model('matter'))).toBe(Number.POSITIVE_INFINITY)
    expect(eventHorizon(model('radiation'))).toBe(Number.POSITIVE_INFINITY)
  })

  it('give the standard ΛCDM values: an observable universe about 46 Gly in radius and an event horizon near 16.6 Gly', () => {
    const our = model('our')
    expect(particleHorizon(our)).toBeGreaterThan(45.5)
    expect(particleHorizon(our)).toBeLessThan(46.5)
    expect(eventHorizon(our)).toBeCloseTo(16.6, 1)
    // The cosmic microwave background (z ≈ 1100) left matter now about 45 Gly away, then only about 41 million light-years away.
    expect(comovingDistance(our, 1 / 1101)).toBeCloseTo(45.3, 1)
    expect(distanceAtEmission(our, 1 / 1101)).toBeCloseTo(0.041, 3)
  })

  it('for light 10 Gyr old: then ≈ 5.8 Gly < travelled 10 Gly < now ≈ 15.9 Gly, at z ≈ 1.7', () => {
    const our = model('our')
    const e = solveExpansion(our)
    const a = e.scaleFactorAt(e.tToday - 10)
    expect(1 / a - 1).toBeCloseTo(1.72, 2)
    expect(distanceAtEmission(our, a)).toBeCloseTo(5.84, 2)
    expect(comovingDistance(our, a)).toBeCloseTo(15.86, 2)
  })

  it('the distance when the light left peaks, near 5.8 Gly, and then falls for older light', () => {
    const our = model('our')
    const values = [0.9, 0.6, 0.4, 0.38, 0.36, 0.3, 0.1, 0.01].map((a) => distanceAtEmission(our, a))
    const peak = Math.max(...values)
    expect(peak).toBeGreaterThan(5.7)
    expect(peak).toBeLessThan(5.9)
    expect(values.at(-1)!).toBeLessThan(1)
  })

  it('rejects light from the future and invalid scale factors', () => {
    expect(() => comovingDistance(model('our'), 1.5)).toThrow(RangeError)
    expect(() => comovingDistance(model('our'), 0)).toThrow(RangeError)
    expect(comovingDistance(model('our'), 1)).toBe(0)
  })
})
