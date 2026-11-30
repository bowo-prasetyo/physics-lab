import { describe, expect, it } from 'vitest'
import { GALILEAN_DILATION_FACTOR, MUON_LIFETIME_AT_REST, TIME_DILATION_MEASUREMENTS, discrepancy, gamma } from './index'

const byId = (id: string) => TIME_DILATION_MEASUREMENTS.find((m) => m.id === id)!

describe('published time-dilation measurements', () => {
  it('reproduce the CERN factor from the quoted lifetimes, and γ = 29.33 corresponds to 0.99942c', () => {
    const cern = byId('cern-storage-ring')
    expect(cern.measured).toBeCloseTo(64.419 / 2.1969811, 12)
    expect(cern.measured).toBeCloseTo(29.32, 2)
    expect(cern.measuredUncertainty).toBeCloseTo(0.026, 3)
    expect(gamma(Math.sqrt(1 - 1 / 29.33 ** 2))).toBeCloseTo(29.33, 9)
    expect(MUON_LIFETIME_AT_REST * cern.predicted).toBeCloseTo(64.44, 2)
  })

  it('agree with relativity within their uncertainties and rule out the Galilean factor of 1', () => {
    for (const m of TIME_DILATION_MEASUREMENTS) {
      expect(discrepancy(m, m.predicted, m.predictedUncertainty), m.id).toBeLessThan(1)
      expect(discrepancy(m, GALILEAN_DILATION_FACTOR), m.id).toBeGreaterThan(9)
    }
    // CERN agrees to about 0.1 %.
    const cern = byId('cern-storage-ring')
    expect(Math.abs(cern.measured / cern.predicted - 1)).toBeLessThan(0.001)
  })

  it('rejects a comparison with no uncertainty at all', () => {
    expect(() => discrepancy({ ...byId('cern-storage-ring'), measuredUncertainty: 0 }, 29.33)).toThrow(RangeError)
  })
})
