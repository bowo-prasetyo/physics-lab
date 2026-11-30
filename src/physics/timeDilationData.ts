/**
 * Published measurements of time dilation for fast muons, for comparison with
 * the descriptions in “Space and time versus spacetime”. Each entry gives the
 * dilation factor the experiment's own analysis predicted from special
 * relativity, and the factor it measured, with their quoted uncertainties
 * (1σ unless stated). A Galilean description predicts a factor of 1 for both.
 * Sources are listed in docs/product/SCIENTIFIC_VALIDATION.md.
 */

/** Muon mean lifetime at rest (μs): 2.1969811 ± 0.0000022 μs (Particle Data Group). */
export const MUON_LIFETIME_AT_REST = 2.1969811

export interface TimeDilationMeasurement {
  readonly id: 'mount-washington' | 'cern-storage-ring'
  /** Short English label, translated on the page. */
  readonly label: string
  readonly year: number
  readonly reference: string
  /** Dilation factor predicted by special relativity for the experiment's conditions. */
  readonly predicted: number
  readonly predictedUncertainty: number
  /** Dilation factor measured. */
  readonly measured: number
  readonly measuredUncertainty: number
}

/** Bailey et al. 1977: μ⁺ lifetime 64.419 ± 0.058 μs at γ = 29.33, so a measured factor of 64.419 / 2.1969811. */
const CERN_LIFETIME = 64.419
const CERN_LIFETIME_UNCERTAINTY = 0.058

export const TIME_DILATION_MEASUREMENTS: readonly TimeDilationMeasurement[] = [
  {
    id: 'mount-washington',
    label: 'Atmospheric muons, Mount Washington',
    year: 1963,
    reference: 'Frisch and Smith 1963, American Journal of Physics 31, 342',
    // The relativistic factor averaged over the muons' slowing down between the summit and sea level.
    predicted: 8.4,
    predictedUncertainty: 2,
    measured: 8.8,
    measuredUncertainty: 0.8,
  },
  {
    id: 'cern-storage-ring',
    label: 'Muons in the CERN storage ring',
    year: 1977,
    reference: 'Bailey et al. 1977, Nature 268, 301',
    predicted: 29.33,
    predictedUncertainty: 0,
    measured: CERN_LIFETIME / MUON_LIFETIME_AT_REST,
    measuredUncertainty: CERN_LIFETIME_UNCERTAINTY / MUON_LIFETIME_AT_REST,
  },
]

/** Factor predicted by a Galilean description, where moving clocks keep the same rate. */
export const GALILEAN_DILATION_FACTOR = 1

/** How many standard deviations a measurement lies from a prediction, combining both uncertainties. */
export function discrepancy(m: TimeDilationMeasurement, prediction: number, predictionUncertainty = 0): number {
  const sigma = Math.hypot(m.measuredUncertainty, predictionUncertainty)
  if (!(sigma > 0)) throw new RangeError('a comparison needs a non-zero uncertainty')
  return Math.abs(m.measured - prediction) / sigma
}
