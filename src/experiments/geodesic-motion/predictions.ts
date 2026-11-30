import type { Prediction } from '@/experiments/prediction'
import { chirpMass, SOLAR_MASS, timeToCoalescence } from '@/physics'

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

/** Two equal black holes spiralling together, from the “Two black holes spiral together” panel. */
export interface InspiralRun {
  readonly kind: 'inspiral'
  /** Mass of each black hole (solar masses). */
  readonly mass: number
}

/** A ball of dust collapsing from rest, from the “A star collapses” panel. */
export interface CollapseRun {
  readonly kind: 'collapse'
  /** Starting radius (Schwarzschild radii). */
  readonly start: number
}

export type LabRun = OrbitRun | SpinRun | InspiralRun | CollapseRun

/** Time (s) the waves of two equal black holes of `mass` solar masses each take to rise from 35 Hz to 150 Hz. */
export function chirpDuration(mass: number): number {
  const mc = chirpMass(mass, mass) * SOLAR_MASS
  return timeToCoalescence(mc, 35) - timeToCoalescence(mc, 150)
}

/** The run's 35–150 Hz rise lasts close to GW150914's measured 0.2 s: between 0.15 s and 0.25 s. */
export const matchesGw150914 = (mass: number) => {
  const duration = chirpDuration(mass)
  return duration >= 0.15 && duration <= 0.25
}

/** The spin from which the page's comparisons are decisive: close to the maximum. */
export const FAST_SPIN = 0.9

const orbits = (runs: readonly LabRun[]) => runs.filter((r): r is OrbitRun => r.kind === 'orbit')
const spins = (runs: readonly LabRun[]) => runs.filter((r): r is SpinRun => r.kind === 'spin')
const inspirals = (runs: readonly LabRun[]) => runs.filter((r): r is InspiralRun => r.kind === 'inspiral')
const collapses = (runs: readonly LabRun[]) => runs.filter((r): r is CollapseRun => r.kind === 'collapse')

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

/** Any inspiral: the chart then shows the frequency rising. */
export function observedChirp(runs: readonly LabRun[]): boolean {
  return inspirals(runs).length > 0
}

/** An inspiral whose 35–150 Hz rise matches GW150914's. */
export function observedGw150914(runs: readonly LabRun[]): boolean {
  return inspirals(runs).some((r) => matchesGw150914(r.mass))
}

export function gw150914Hint(runs: readonly LabRun[]): string | null {
  if (observedGw150914(runs) || inspirals(runs).length === 0) return null
  return 'Change the masses until the rise from 35 Hz to 150 Hz takes close to LIGO’s measured 0.2 s.'
}

/** Two inspirals, one with black holes at least 1.9 times as heavy as the other's. */
export function observedHeavier(runs: readonly LabRun[]): boolean {
  const all = inspirals(runs)
  return all.some((a) => all.some((b) => b.mass >= 1.9 * a.mass))
}

export function heavierHint(runs: readonly LabRun[]): string | null {
  if (observedHeavier(runs) || inspirals(runs).length === 0) return null
  return 'Now double the mass of each black hole and let them spiral in again.'
}

/** Any collapse: the chart then shows what the telescope sees. */
export function observedCollapse(runs: readonly LabRun[]): boolean {
  return collapses(runs).length > 0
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
  {
    id: 'chirp',
    minLevel: 'intermediate',
    question: 'Two black holes orbit each other. Their orbit sends out gravitational waves, ripples in spacetime that carry energy away. As the pair loses energy, the frequency of the waves…',
    task: 'In “Two black holes spiral together”, choose any masses, let them spiral in, and watch how the frequency changes.',
    options: [
      { id: 'rises', label: 'Rises, faster and faster, until they merge' },
      { id: 'falls', label: 'Falls, as the orbit runs down like a clock losing its spring' },
      { id: 'steady', label: 'Stays the same: the waves only carry energy away, not speed' },
    ],
    correct: 'rises',
    explanation:
      'Losing energy makes an orbit smaller, and a smaller orbit is faster, as for satellites and planets. So the black holes draw closer and circle faster, the waves (at twice the orbital frequency) rise in pitch, and the closer they get the faster they lose energy: a “chirp”, f ∝ τ^(−3/8), where τ is the time left before they merge. Einstein predicted gravitational waves in 1916; the first binary pulsar showed an orbit shrinking at the predicted rate (found by Hulse and Taylor in 1974), and in 2015 LIGO heard the chirp itself.',
    observed: observedChirp,
  },
  {
    id: 'gw150914',
    minLevel: 'intermediate',
    question: 'On 14 September 2015 the LIGO detectors recorded waves that rose from 35 Hz to 150 Hz in about 0.2 seconds, in about 8 cycles. If the two black holes were equally heavy, roughly how heavy was each?',
    task: 'Let two black holes spiral in, then change their masses until the rise from 35 Hz to 150 Hz takes about 0.2 s, as LIGO measured.',
    options: [
      { id: 'thirty', label: 'About 30 times the mass of the Sun' },
      { id: 'one', label: 'About the mass of the Sun: black holes from dying stars' },
      { id: 'million', label: 'About a million times the mass of the Sun: only giant black holes are loud enough' },
    ],
    correct: 'thirty',
    explanation:
      'How fast the frequency rises depends almost only on one combination of the masses, the chirp mass. Matching the 0.2 s rise needs two black holes of about 35 Suns each in this model; LIGO’s full analysis found 36 and 29 Suns, which merged into one of 62 Suns, about 1.3 billion light-years away. The missing 3 Suns of mass left as the energy of the waves. Lighter pairs, like two neutron stars, chirp for far longer, which is what LIGO and Virgo saw in 2017. This is how much of astronomy works: a model, fitted to a measurement, tells us what we cannot see directly.',
    observed: observedGw150914,
    hint: gw150914Hint,
  },
  {
    id: 'heavier',
    minLevel: 'advanced',
    question: 'You double the mass of both black holes. Starting from the same 35 Hz, the time left before they merge…',
    task: 'Let two black holes spiral in, then double the mass of each and let them spiral in again. Compare the time from 35 Hz to the merger.',
    options: [
      { id: 'third', label: 'Is about a third as long' },
      { id: 'double', label: 'Is about twice as long: there is more mass to move' },
      { id: 'same', label: 'Stays the same: the frequency alone sets how long is left' },
    ],
    correct: 'third',
    explanation:
      'At leading order the time left from a frequency f is τ = (5/256)(G𝓜/c³)^(−5/3)(πf)^(−8/3), where 𝓜 is the chirp mass. Doubling both masses doubles 𝓜, so τ falls by 2^(−5/3) ≈ 0.31. Heavier pairs radiate far more strongly, so at a given frequency they are much nearer the end. The formula is a guide only up to about the innermost stable orbit, marked on the chart; the merger itself needs computer solutions of the field equations, numerical relativity.',
    observed: observedHeavier,
    hint: heavierHint,
  },
  {
    id: 'frozen',
    minLevel: 'intermediate',
    question: 'A star too heavy to hold itself up collapses to a black hole. Through a telescope far away, you watch a clock on its surface. What do you see?',
    task: 'In “A star collapses”, let the star collapse, and follow the reading of the surface clock as the telescope sees it.',
    options: [
      { id: 'freezes', label: 'The clock slows, its light reddens and fades, and it seems to stop just outside the horizon' },
      { id: 'vanishes', label: 'It falls through the horizon in a moment and vanishes' },
      { id: 'wall', label: 'It stops at the horizon, because the horizon is a solid surface it lands on' },
    ],
    correct: 'freezes',
    explanation:
      'Light from the surface has to climb out of a deepening gravitational well, and the surface is falling away from you ever faster. Each tick arrives later and more stretched than the last: the stretch grows without limit as the surface nears the horizon, so the image slows, reddens, dims and seems to stop, never quite reaching the reading the clock has as it crosses. For a star of ten Suns the image fades from view within about a millisecond. Nothing stops at the horizon: it is not a surface, only the boundary from which light can no longer escape.',
    observed: observedCollapse,
  },
  {
    id: 'collapse-time',
    minLevel: 'advanced',
    question: 'Now ride on the surface of the collapsing star. By the surface clock, how long does the fall from rest to the centre take?',
    task: 'Let the star collapse, and compare the surface clock’s readings at the horizon and at the centre with Newton’s free-fall time.',
    options: [
      { id: 'newton', label: 'A finite time: exactly Newton’s free-fall time, (π/2)√(R³/2GM)' },
      { id: 'forever', label: 'Forever: the surface never gets past the horizon, as the telescope shows' },
      { id: 'longer', label: 'A finite time, but much longer than Newton’s, because time on the surface slows' },
    ],
    correct: 'newton',
    explanation:
      'For the surface clock nothing special happens at the horizon: it passes it at a definite reading and reaches the centre soon after, in a proper time π√(R³/8GM), exactly the Newtonian time for a fall from rest to a point mass. Both answers, “frozen at the horizon” and “gone in a few milliseconds”, are true; they belong to different clocks. Oppenheimer and Snyder worked this out in 1939. At the centre the density becomes infinite and the model stops making sense: the singularity marks where general relativity can no longer be trusted, not something it describes.',
    observed: observedCollapse,
  },
]
