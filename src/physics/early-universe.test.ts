import { describe, expect, it } from 'vitest'
import { COSMOLOGIES, cosmicTime, comovingDistance, comovingHorizonAt, horizonAngleAt, hubbleRateToday, particleHorizon, scaleFactorAtTemperature, solveExpansion } from './cosmology'

const our = COSMOLOGIES.find((c) => c.id === 'our')!
const radiation = COSMOLOGIES.find((c) => c.id === 'radiation')!
const SECONDS_PER_GYR = 3.15576e16

describe('the early universe in the model', () => {
  it('gives the age of the universe the expansion solver gives', () => {
    expect(cosmicTime(our, 1)).toBeCloseTo(solveExpansion(our).tToday, 2)
  })

  it('matches the radiation-only closed form t = a²/(2H₀) exactly', () => {
    for (const a of [1e-10, 1e-3, 0.5, 1]) expect(cosmicTime(radiation, a)).toBeCloseTo(a * a / (2 * hubbleRateToday(radiation)), 8)
  })

  it('puts the CMB at about 3000 K some 380 000 years in, and the first nuclei (10⁹ K) at a few minutes', () => {
    const cmb = cosmicTime(our, scaleFactorAtTemperature(3000)) * 1e9
    expect(cmb).toBeGreaterThan(3.3e5)
    expect(cmb).toBeLessThan(4.2e5)
    const nuclei = cosmicTime(our, scaleFactorAtTemperature(1e9)) * SECONDS_PER_GYR
    expect(nuclei).toBeGreaterThan(60)
    expect(nuclei).toBeLessThan(600)
  })

  it('shows the horizon problem: the horizon when the CMB left spans only about a degree of today’s sky', () => {
    const recombination = 1 / 1090.9
    expect(comovingHorizonAt(our, recombination) + comovingDistance(our, recombination)).toBeCloseTo(particleHorizon(our), 10)
    const angle = horizonAngleAt(our, recombination)
    expect(angle).toBeGreaterThan(0.8)
    expect(angle).toBeLessThan(2)
    // Light from later times comes from regions that had been in contact over a wider patch.
    expect(horizonAngleAt(our, 1 / 11)).toBeGreaterThan(10 * angle)
  })

  it('rejects temperatures below today’s and models with no radiation', () => {
    expect(() => scaleFactorAtTemperature(1)).toThrow(RangeError)
    expect(() => cosmicTime(COSMOLOGIES.find((c) => c.id === 'matter')!, 0.5)).toThrow(RangeError)
  })
})
