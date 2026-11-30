import { describe, expect, it } from 'vitest'
import { bestFlatFit, emptyLuminosityDistance, fitFlatModel, flatLuminosityDistance, PANTHEON_PLUS_BINS } from './supernovae'

describe('fitting flat models to Pantheon+ supernovae', () => {
  it('computes luminosity distances that match the closed forms', () => {
    // Matter only (Einstein–de Sitter): D = 2(1 + z)(1 − 1/√(1 + z)).
    for (const z of [0.1, 0.5, 1.4]) {
      expect(flatLuminosityDistance(z, 1)).toBeCloseTo(2 * (1 + z) * (1 - 1 / Math.sqrt(1 + z)), 10)
      // Dark energy only (de Sitter): D = z(1 + z).
      expect(flatLuminosityDistance(z, 0)).toBeCloseTo(z * (1 + z), 10)
    }
    // Every model agrees with Hubble's law, D ≈ z, at small z.
    for (const m of [0, 0.3, 1]) expect(flatLuminosityDistance(1e-4, m) / 1e-4).toBeCloseTo(1, 3)
    expect(emptyLuminosityDistance(0.5)).toBeCloseTo(0.625, 12)
  })

  it('holds 1 580 supernovae in redshift order', () => {
    expect(PANTHEON_PLUS_BINS.reduce((s, b) => s + b.count, 0)).toBe(1580)
    for (let i = 1; i < PANTHEON_PLUS_BINS.length; i++) expect(PANTHEON_PLUS_BINS[i]!.z).toBeGreaterThan(PANTHEON_PLUS_BINS[i - 1]!.z)
  })

  it('finds matter about a third of a flat universe, as the published analysis does (0.334 ± 0.018)', () => {
    const best = bestFlatFit()
    expect(best.omegaM).toBeGreaterThan(0.3)
    expect(best.omegaM).toBeLessThan(0.37)
    // A good fit: χ² close to the 10 degrees of freedom of 12 bins with two fitted numbers.
    expect(best.chiSquare).toBeLessThan(15)
  })

  it('rules out a universe whose expansion is only slowing down (matter only), by far', () => {
    expect(fitFlatModel(1).chiSquare).toBeGreaterThan(50 * bestFlatFit().chiSquare)
    // Distant supernovae are fainter (larger μ) than matter only predicts once both are matched nearby.
    const nearby = fitFlatModel(1)
    const far = PANTHEON_PLUS_BINS.find((b) => b.z > 0.4 && b.z < 0.5)!
    expect(far.mu - (5 * Math.log10(flatLuminosityDistance(far.z, 1)) + nearby.offset)).toBeGreaterThan(0.1)
  })

  it('rejects matter fractions outside 0 to 1', () => {
    expect(() => flatLuminosityDistance(0.5, 1.2)).toThrow(RangeError)
    expect(() => flatLuminosityDistance(-1, 0.3)).toThrow(RangeError)
  })
})
