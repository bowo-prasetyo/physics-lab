/** Eras of the early universe for “How far back can we test it?”, each set by the temperature of its radiation. */

import type { EraId } from './useEvolvingSpace'

export type EvidenceKind = 'seen' | 'relic' | 'laboratory' | 'untested'

export interface Era {
  readonly id: EraId
  readonly label: string
  /** Temperature of the radiation (K). */
  readonly temperature: number
  readonly evidence: EvidenceKind
  readonly what: string
}

/** Boltzmann constant (eV/K), to convert a collider energy per particle into a temperature. */
const BOLTZMANN_EV = 8.617333262e-5

export const ERAS: readonly Era[] = [
  {
    id: 'cmb',
    label: 'The CMB’s light sets off',
    // Recombination: the CMB's light was released at about 3000 K (z ≈ 1090).
    temperature: 3000,
    evidence: 'seen',
    what: 'Seen directly: the cosmic microwave background is the light released then, when the universe first became transparent.',
  },
  {
    id: 'nuclei',
    label: 'The first nuclei',
    // Big-Bang nucleosynthesis: nuclei survive below about 10⁹ K (about 0.1 MeV).
    temperature: 1e9,
    evidence: 'relic',
    what: 'A relic: the helium and deuterium made then, which we measure today in the oldest gas. No light reaches us from this time.',
  },
  {
    id: 'colliders',
    label: 'As hot as the most energetic particle collisions',
    // About 1 TeV per particle, the scale probed at the Large Hadron Collider.
    temperature: 1e12 / BOLTZMANN_EV,
    evidence: 'laboratory',
    what: 'The laws of particle physics at these energies are tested in colliders, but the universe itself left no direct trace from this time.',
  },
  {
    id: 'planck',
    label: 'The Planck temperature',
    // Planck temperature (CODATA 2018): 1.416784 × 10³² K.
    temperature: 1.416784e32,
    evidence: 'untested',
    what: 'No tested physics: quantum effects of gravity should matter here, and classical general relativity, on which this model rests, can no longer be trusted.',
  },
]

export const EVIDENCE_LABELS: Record<EvidenceKind, string> = {
  seen: 'Observed directly',
  relic: 'Inferred from relics',
  laboratory: 'Laws tested in the laboratory',
  untested: 'Untested',
}
