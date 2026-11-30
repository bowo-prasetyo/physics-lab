import type { Prediction } from '@/experiments/prediction'

/** One integrated orbit: its starting conditions and what the relativistic path did. */
export interface OrbitRun {
  readonly kind: 'orbit'
  /** Initial radius in Schwarzschild radii. */
  readonly radius: number
  /** Angular momentum as a multiple of the circular-orbit value. */
  readonly angular: number
  readonly radialVelocity: number
  readonly captured: boolean
  readonly periapses: number
  /** Mean periapsis advance per orbit in degrees, or null with fewer than two periapses. */
  readonly shiftPerOrbit: number | null
}

/** One spinning black hole measured in the “A spinning black hole” panel. */
export interface SpinRun {
  readonly kind: 'spin'
  /** Dimensionless spin χ = cJ/(GM²), from 0 to 0.99. */
  readonly spin: number
}

export type LabRun = OrbitRun | SpinRun

/** The spin from which the page's comparisons are decisive: close to the maximum. */
export const FAST_SPIN = 0.9

const orbits = (runs: readonly LabRun[]) => runs.filter((r): r is OrbitRun => r.kind === 'orbit')
const spins = (runs: readonly LabRun[]) => runs.filter((r): r is SpinRun => r.kind === 'spin')

const isCircularStart = (r: OrbitRun) => r.angular === 1 && r.radialVelocity === 0
/** A bound, non-circular orbit whose precession could be measured. */
const measured = (r: OrbitRun) => !r.captured && !isCircularStart(r) && r.shiftPerOrbit !== null

export function observedPerturbedOrbit(runs: readonly LabRun[]): boolean {
  return orbits(runs).some(measured)
}

export function observedCircularOrbit(runs: readonly LabRun[]): boolean {
  return orbits(runs).some((r) => isCircularStart(r) && !r.captured)
}

/** Any orbit run: the readouts then compare the accelerometers of the orbiting and the hovering spacecraft. */
export function observedAccelerometers(runs: readonly LabRun[]): boolean {
  return orbits(runs).length > 0
}

/** Two measured orbits whose starting radii differ by at least 3 r_s. */
export function observedDistanceTrend(runs: readonly LabRun[]): boolean {
  const all = orbits(runs)
  return all.some((a) => measured(a) && all.some((b) => measured(b) && Math.abs(a.radius - b.radius) >= 3))
}

/** A nearly circular measured orbit far from the mass. */
export function observedWeakField(runs: readonly LabRun[]): boolean {
  return orbits(runs).some((r) => measured(r) && r.radius >= 10 && Math.abs(r.angular - 1) <= 0.01 && r.radialVelocity === 0)
}

/** A hole spinning close to its maximum (χ ≥ 0.9) measured: its readouts sit beside the no-spin values. */
export function observedFastSpin(runs: readonly LabRun[]): boolean {
  return spins(runs).some((r) => r.spin >= FAST_SPIN)
}

export function fastSpinHint(runs: readonly LabRun[]): string | null {
  if (observedFastSpin(runs) || spins(runs).length === 0) return null
  return 'Turn the spin up to 0.9 or more and measure the hole again.'
}

export const PREDICTIONS: readonly Prediction<LabRun>[] = [
  {
    id: 'perturbed',
    minLevel: 'beginner',
    question: 'A spacecraft orbits a black hole at 8 rₛ, but with a little less angular momentum than a circular orbit needs. What does its path look like after several orbits?',
    task: 'Start at 8 rₛ or more with an angular momentum slightly different from 1 × L circular, run the experiment, and compare the two paths.',
    options: [
      { id: 'circle', label: 'A circle' },
      { id: 'ellipse', label: 'The same closed ellipse, traced again and again' },
      { id: 'precess', label: 'An ellipse whose closest point moves round a little each orbit' },
      { id: 'spiral', label: 'A spiral into the black hole' },
    ],
    correct: 'precess',
    explanation:
      'In Newtonian gravity the orbit is a closed ellipse that repeats exactly (the dashed path). In Schwarzschild spacetime the closest point, the periapsis, advances each orbit, so the path traces a rosette. Mercury’s orbit around the Sun does the same, very slowly; explaining that was one of the first successes of general relativity.',
    observed: observedPerturbedOrbit,
    hint: (runs) => {
      if (observedPerturbedOrbit(runs)) return null
      if (orbits(runs).some((r) => r.captured)) return 'That orbit was captured. Start farther out, at 8 rₛ or more.'
      if (orbits(runs).length > 0) return 'Change the angular momentum slightly away from 1 × L circular and run again.'
      return null
    },
  },
  {
    id: 'circular',
    minLevel: 'beginner',
    question: 'Now give the spacecraft exactly the angular momentum of a circular orbit, with no inward or outward speed. What path does it follow?',
    task: 'Set the angular momentum to 1.000 × L circular and the radial velocity to 0, then run the experiment.',
    options: [
      { id: 'circle', label: 'A circle' },
      { id: 'precess', label: 'A slowly turning ellipse' },
      { id: 'spiral', label: 'A spiral into the black hole' },
    ],
    correct: 'circle',
    explanation:
      'Circular orbits still exist in Schwarzschild spacetime: with exactly the right angular momentum and no radial motion, the radius never changes, so there is no periapsis to move. Precession only shows up when the orbit is not perfectly circular. Below 3 rₛ even circular orbits become unstable, and the smallest push sends the spacecraft in.',
    observed: observedCircularOrbit,
    hint: (runs) => (orbits(runs).length > 0 && !observedCircularOrbit(runs) ? 'Set the angular momentum to exactly 1.000 and the radial velocity to exactly 0.' : null),
  },
  {
    id: 'accelerometer',
    minLevel: 'beginner',
    question:
      'Two spacecraft each carry an accelerometer, the sensor a phone uses to tell which way is down. One orbits the black hole with its engines off. The other hovers at the same distance, firing its engines to stay in place. What do the two accelerometers read?',
    task: 'Run any orbit, then compare the two accelerometer readings under the orbit.',
    options: [
      { id: 'orbit-zero', label: 'The orbiting one reads zero; the hovering one does not' },
      { id: 'hover-zero', label: 'The hovering one reads zero, because it is not moving; the orbiting one does not' },
      { id: 'same', label: 'Both read about the same, because gravity is equally strong at the same distance' },
    ],
    correct: 'orbit-zero',
    explanation:
      'An accelerometer cannot feel gravity itself: it measures the push of everything else, such as a floor, a table or an engine. The orbiting spacecraft and everything inside it fall together, so its accelerometer reads zero, although gravity there is enormous and the path curves round the black hole. The hovering spacecraft is pushed by its engines, and reads a little more than the Newtonian pull GM/r², by a factor 1/√(1 − rₛ/r) that grows without limit near the horizon. This is the equivalence principle: in a small laboratory, falling freely cannot be told apart from floating far from any mass, and hovering cannot be told apart from accelerating in empty space. It holds only locally: across a large spacecraft, differences in gravity (tides) still stretch it.',
    observed: observedAccelerometers,
  },
  {
    id: 'distance',
    minLevel: 'intermediate',
    question: 'You move a slightly elliptical orbit farther from the black hole, from 5 rₛ to 12 rₛ. The periapsis shift per orbit…',
    task: 'Keep the angular momentum and radial velocity the same, and measure the shift per orbit at two starting radii at least 3 rₛ apart.',
    options: [
      { id: 'grows', label: 'Grows' },
      { id: 'shrinks', label: 'Shrinks' },
      { id: 'same', label: 'Stays the same' },
      { id: 'reverses', label: 'Reverses direction' },
    ],
    correct: 'shrinks',
    explanation:
      'The relativistic term −3L²/(2r⁴) in the radial equation falls off faster than the Newtonian −1/(2r²), so the farther out the orbit, the closer it is to a closed Newtonian ellipse. For nearly circular orbits the shift is about 360°·(1/√(1 − 3rₛ/r) − 1): roughly 210° per orbit at 5 rₛ but 56° at 12 rₛ. This is the Newtonian limit.',
    observed: observedDistanceTrend,
    hint: (runs) => {
      if (observedDistanceTrend(runs)) return null
      if (orbits(runs).some(measured)) return 'Now change only the starting radius, by at least 3 rₛ, and run again.'
      return null
    },
  },
  {
    id: 'mercury',
    minLevel: 'advanced',
    question: 'Far from the mass, the shift per orbit is about 3π rₛ/r radians. Mercury orbits about 2 × 10⁷ rₛ from the Sun. Its periapsis shift per orbit is roughly…',
    task: 'Check the weak-field estimate first: run a nearly circular orbit (angular momentum within 0.01 of 1, no radial velocity) at 10 rₛ or more, and compare the measured shift with the estimate.',
    options: [
      { id: 'arcsec', label: 'About 0.1 arcseconds' },
      { id: 'degree', label: 'About 1 degree' },
      { id: 'radian', label: 'About 0.5 radians' },
      { id: 'zero', label: 'Exactly zero: the Sun’s gravity is too weak for relativity' },
    ],
    correct: 'arcsec',
    explanation:
      '3π/(2 × 10⁷) ≈ 5 × 10⁻⁷ rad ≈ 0.1″ per orbit. Over a century Mercury completes about 415 orbits, giving 43″ per century: the anomaly that Newtonian gravity could not explain and that Einstein calculated in 1915. The same formula gives about 45° at 12 rₛ; there the exact near-circular result, about 56°, is already noticeably larger.',
    observed: observedWeakField,
    hint: (runs) => (orbits(runs).some(measured) && !observedWeakField(runs) ? 'Use a starting radius of 10 rₛ or more, an angular momentum within 0.01 of 1 and no radial velocity.' : null),
  },
  {
    id: 'spin-horizon',
    minLevel: 'intermediate',
    question: 'Real black holes spin. Keep the mass the same and spin the hole faster and faster, close to the maximum a black hole can have. Its horizon…',
    task: 'In “A spinning black hole”, turn the spin up to 0.9 or more, measure the hole, and compare its horizon with the one without spin.',
    options: [
      { id: 'shrinks', label: 'Shrinks, to about half the size without spin' },
      { id: 'grows', label: 'Grows: spinning things bulge outwards' },
      { id: 'same', label: 'Stays at rₛ = 2GM/c²: only the mass sets the horizon' },
    ],
    correct: 'shrinks',
    explanation:
      'The horizon of a spinning (Kerr) black hole lies at r₊ = (GM/c²)(1 + √(1 − χ²)), where χ measures the spin from 0 to a maximum of 1. Without spin this is the Schwarzschild radius rₛ = 2GM/c²; at the maximum it is half that. Spin carries energy and angular momentum that, like mass, shape spacetime, so the mass alone no longer settles the geometry. Astronomers estimate the spins of real black holes, many of them fast, from the light of the hot gas swirling into them.',
    observed: observedFastSpin,
    hint: fastSpinHint,
  },
  {
    id: 'spin-prograde',
    minLevel: 'intermediate',
    question: 'Without spin, no stable circular orbit lies closer than 3 rₛ: inside that, the smallest push sends a spacecraft in. Around a hole spinning close to its maximum, an orbit that goes round the same way as the spin…',
    task: 'Turn the spin up to 0.9 or more, measure the hole, and compare the innermost stable orbit with the spin against 3 rₛ.',
    options: [
      { id: 'closer', label: 'Can stay stable much closer, below 1 rₛ' },
      { id: 'farther', label: 'Must stay farther out: the spin flings it away' },
      { id: 'same', label: 'Still no closer than 3 rₛ: that limit is set by the mass' },
    ],
    correct: 'closer',
    explanation:
      'A spinning hole drags spacetime round with it, and an orbit going the same way is helped along: its innermost stable circular orbit moves in from 3 rₛ towards ½ rₛ as the spin approaches its maximum (Bardeen, Press and Teukolsky, 1972). Gas swirling in with the spin can therefore orbit far closer, grow far hotter and release a larger share of its energy as light, which is one way astronomers estimate how fast a black hole spins.',
    observed: observedFastSpin,
    hint: fastSpinHint,
  },
  {
    id: 'spin-retrograde',
    minLevel: 'advanced',
    question: 'Now an orbit that goes round against the spin of a hole spinning close to its maximum. Its innermost stable circular orbit is…',
    task: 'Turn the spin up to 0.9 or more, measure the hole, and compare the innermost stable orbits with and against the spin.',
    options: [
      { id: 'farther', label: 'Farther out than without spin: about 4.5 rₛ at the maximum' },
      { id: 'mirror', label: 'As close as an orbit with the spin: going the other way round changes nothing' },
      { id: 'same', label: 'Still 3 rₛ: only orbits with the spin are affected' },
    ],
    correct: 'farther',
    explanation:
      'Frame dragging works against an orbit going the other way, so it needs to stay farther out to remain stable: up to 9GM/c² = 4.5 rₛ at the maximum spin. With and against the spin, the innermost stable orbits differ by a factor of nine, while without spin both are 3 rₛ. Close to the hole, between the horizon and a surface called the ergosphere (at 1 rₛ in the equatorial plane), the dragging is so strong that nothing can stay still relative to the distant stars: everything there is carried round with the spin.',
    observed: observedFastSpin,
    hint: fastSpinHint,
  },
]
