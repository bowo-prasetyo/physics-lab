/** Predict–observe–explain prompts for “Evolving space” (see experiments/prediction.ts). */

import type { Prediction } from '@/experiments/prediction'
import { accelerationOnset, eventHorizon, recessionSpeed, solveExpansion } from '@/physics'
import { A_BREAKDOWN, CENTRE_GALAXY, cosmologyById, type ModelId, type SpaceRecord } from './useEvolvingSpace'

// Each model's solution never changes, so solve it once.
const solved = new Map<ModelId, ReturnType<typeof solveExpansion>>()
export function expansionOf(id: ModelId) {
  let e = solved.get(id)
  if (!e) solved.set(id, (e = solveExpansion(cosmologyById(id))))
  return e
}

const our = cosmologyById('our')
const ourExpansion = expansionOf('our')
/** Time (since the Big Bang) when our universe started speeding up. */
export const OUR_ACCELERATION_TIME = ourExpansion.timeAt(accelerationOnset(our) as number)

const span = (r: { tStart: number; tEnd: number }) => Math.abs(r.tEnd - r.tStart)

/** The shared prediction type passes a list; “Evolving space” keeps one combined record. */
const merged = (records: readonly SpaceRecord[]): SpaceRecord => ({
  runs: records.flatMap((r) => r.runs),
  snapshots: records.flatMap((r) => r.snapshots),
  hubbleCounts: records.flatMap((r) => r.hubbleCounts ?? []),
  lookbacks: records.flatMap((r) => r.lookbacks ?? []),
  fits: records.flatMap((r) => r.fits ?? []),
  eras: records.flatMap((r) => r.eras ?? []),
  horizons: records.flatMap((r) => r.horizons ?? []),
})

/** Fitted the matter-only model (Ωₘ = 1) to the supernovae. */
export function observedSupernovae(record: SpaceRecord): boolean {
  return (record.fits ?? []).some((m) => m >= 0.995)
}

export function supernovaeHint(record: SpaceRecord): string | null {
  if (observedSupernovae(record) || (record.fits ?? []).length === 0) return null
  return 'Set matter to 1.00 (no dark energy) and fit the model to the supernovae.'
}

/** Fitted a model with Ωₘ between 0.28 and 0.38, and compared it with one at least 0.1 away. */
export function observedMatterFraction(record: SpaceRecord): boolean {
  const fits = record.fits ?? []
  return fits.some((m) => m >= 0.28 && m <= 0.38 && fits.some((n) => Math.abs(n - m) >= 0.1))
}

export function matterFractionHint(record: SpaceRecord): string | null {
  if (observedMatterFraction(record) || (record.fits ?? []).length === 0) return null
  return 'Fit several matter fractions and find the one with the smallest misfit χ².'
}

/** Went back to the era of the first nuclei. */
export function observedFirstMinutes(record: SpaceRecord): boolean {
  return (record.eras ?? []).includes('nuclei')
}

export function firstMinutesHint(record: SpaceRecord): string | null {
  if (observedFirstMinutes(record) || (record.eras ?? []).length === 0) return null
  return 'Go back to “The first nuclei” and read what tests that era.'
}

/** Measured the horizon for the CMB's light (z ≥ 1000). */
export function observedHorizonProblem(record: SpaceRecord): boolean {
  return (record.horizons ?? []).some((z) => z >= 1000)
}

export function horizonProblemHint(record: SpaceRecord): string | null {
  if (observedHorizonProblem(record) || (record.horizons ?? []).length === 0) return null
  return 'Choose the CMB’s light (z = 1090) and measure the horizon.'
}

/** Our universe’s event horizon today (Gly): about 16.6. */
export const OUR_EVENT_HORIZON = eventHorizon(cosmologyById('our'))

/** Looked at light that left almost at the start: 13.5 billion years ago or more. */
export function observedOldestLight(record: SpaceRecord): boolean {
  return (record.lookbacks ?? []).some((lb) => lb >= 13.5)
}

export function oldestLightHint(record: SpaceRecord): string | null {
  if (observedOldestLight(record) || (record.lookbacks ?? []).length === 0) return null
  return 'Under “Light from a distant galaxy”, move the look-back time to the oldest light (13.5 billion years or more) and read its distance now.'
}

/** Looked at light that left about 10 billion years ago. */
export function observedTenBillion(record: SpaceRecord): boolean {
  return (record.lookbacks ?? []).some((lb) => lb >= 9.5 && lb <= 10.5)
}

export function tenBillionHint(record: SpaceRecord): string | null {
  if (observedTenBillion(record) || (record.lookbacks ?? []).length === 0) return null
  return 'Set the look-back time to 10 billion years and compare the three distances.'
}

/** Set the distant galaxy beyond our universe’s event horizon. */
export function observedBeyondHorizon(record: SpaceRecord): boolean {
  return record.snapshots.some((s) => s.target > OUR_EVENT_HORIZON)
}

export function beyondHorizonHint(record: SpaceRecord): string | null {
  if (observedBeyondHorizon(record) || record.snapshots.length === 0) return null
  return 'Move the distant galaxy to 20 billion light-years today, and read under “Light from a distant galaxy” whether a message sent now can reach it.'
}

/** Looked at a Hubble diagram of at least 16 galaxies. */
export function observedHubbleDiagram(record: SpaceRecord): boolean {
  return (record.hubbleCounts ?? []).some((n) => n >= 16)
}

export function hubbleDiagramHint(record: SpaceRecord): string | null {
  if (observedHubbleDiagram(record)) return null
  if ((record.hubbleCounts ?? []).length > 0) return 'Observe more galaxies: at least 16.'
  return null
}

/** Fitted H₀ with 8 galaxies or fewer, and with all 32. */
export function observedEstimateSettles(record: SpaceRecord): boolean {
  const counts = record.hubbleCounts ?? []
  return counts.some((n) => n <= 8) && counts.some((n) => n >= 32)
}

export function estimateHint(record: SpaceRecord): string | null {
  if (observedEstimateSettles(record)) return null
  const counts = record.hubbleCounts ?? []
  if (counts.some((n) => n >= 32)) return 'Press “Start again”, observe 8 galaxies and read the estimate, then observe all 32 again.'
  if (counts.length > 0) return 'Keep observing until the diagram holds all 32 galaxies, then compare the estimates.'
  return null
}

/** Ran the model for at least 2 Gyr after making another galaxy "home". */
export function observedNoCentre(record: SpaceRecord): boolean {
  return record.runs.some((r) => r.home !== CENTRE_GALAXY && span(r) >= 2)
}

export function noCentreHint(record: SpaceRecord): string | null {
  if (observedNoCentre(record)) return null
  if (record.runs.some((r) => r.home !== CENTRE_GALAXY)) return 'Run the model for longer (at least 2 billion years) to see the motion.'
  if (record.runs.length > 0) return 'Click a galaxy near the edge to make it “home”, then run the model again.'
  return null
}

/** Ran forwards or backwards through at least 5 Gyr. */
export function observedBound(record: SpaceRecord): boolean {
  return record.runs.some((r) => span(r) >= 5)
}

/** Looked at a galaxy receding faster than light. */
export function observedFasterThanLight(record: SpaceRecord): boolean {
  return record.snapshots.some((s) => {
    const a = expansionOf(s.model).scaleFactorAt(s.t)
    return a > 1e-6 && recessionSpeed(cosmologyById(s.model), a, s.target) >= 1
  })
}

export function fasterThanLightHint(record: SpaceRecord): string | null {
  if (observedFasterThanLight(record)) return null
  if (record.snapshots.length > 0) return 'Increase the distant galaxy’s distance (try 20 billion light-years) and watch its speed.'
  return null
}

/** Went back to the Big Bang in our universe. */
export function observedAge(record: SpaceRecord): boolean {
  return record.snapshots.some((s) => s.model === 'our' && s.t <= 0.5)
}

export function ageHint(record: SpaceRecord): string | null {
  if (observedAge(record)) return null
  if (record.snapshots.some((s) => s.model !== 'our')) return 'Choose “Our universe”, then press “Big Bang” or run it backwards to the start.'
  if (record.snapshots.length > 0) return 'Run our universe backwards all the way to the start (or press “Big Bang”) and read the time.'
  return null
}

/** Ran our universe through the moment it began speeding up. */
export function observedAccelerationOnset(record: SpaceRecord): boolean {
  return record.runs.some(
    (r) => r.model === 'our' && Math.min(r.tStart, r.tEnd) < OUR_ACCELERATION_TIME && Math.max(r.tStart, r.tEnd) > OUR_ACCELERATION_TIME,
  )
}

export function accelerationHint(record: SpaceRecord): string | null {
  if (observedAccelerationOnset(record)) return null
  if (record.runs.some((r) => r.model === 'our')) return 'Run our universe through the middle of its history (from about 4 to 12 billion years) and watch “Expansion is…”.'
  if (record.runs.length > 0) return 'Choose “Our universe” and run it from early times to today.'
  return null
}

/** Looked at a model with a Big Bang at a scale factor below the point where its readouts stop (a < 10⁻⁶). */
export function observedBreakdown(record: SpaceRecord): boolean {
  return record.snapshots.some((s) => expansionOf(s.model).hasBigBang && expansionOf(s.model).scaleFactorAt(s.t) < A_BREAKDOWN)
}

export function breakdownHint(record: SpaceRecord): string | null {
  if (observedBreakdown(record)) return null
  if (record.snapshots.length > 0) return 'Press “Big Bang” (or run a universe all the way back) and read the readouts.'
  return null
}

/** Looked at a moment when distances were about half of today’s, where the redshift readout applies. */
export function observedHalfSize(record: SpaceRecord): boolean {
  return record.snapshots.some((s) => {
    const a = expansionOf(s.model).scaleFactorAt(s.t)
    return a >= 0.45 && a <= 0.55
  })
}

export function halfSizeHint(record: SpaceRecord): string | null {
  if (observedHalfSize(record) || record.snapshots.length === 0) return null
  return 'Go back to when distances were half of today’s (press “Half today’s size”) and read the redshift.'
}

/** How far back each model was taken: matter and radiation to their Big Bang, dark energy at least 15 billion years before today. */
const reachedStart = (record: SpaceRecord, model: ModelId) =>
  record.snapshots.some((s) => s.model === model && (expansionOf(model).hasBigBang ? s.t <= 0.5 : s.t <= expansionOf(model).tToday - 15))

export function observedThreeHistories(record: SpaceRecord): boolean {
  return reachedStart(record, 'matter') && reachedStart(record, 'radiation') && reachedStart(record, 'lambda')
}

export function threeHistoriesHint(record: SpaceRecord): string | null {
  if (observedThreeHistories(record) || record.snapshots.length === 0) return null
  if (!reachedStart(record, 'matter')) return 'Choose “Matter only”, run it backwards to its start (or press “Big Bang”) and read the time.'
  if (!reachedStart(record, 'radiation')) return 'Choose “Radiation only”, run it backwards to its start (or press “Big Bang”) and read the time.'
  return 'Choose “Dark energy only”, run it backwards as far as it goes, and read the distances compared with today.'
}

export const PREDICTIONS: readonly Prediction<SpaceRecord>[] = [
  {
    id: 'centre',
    minLevel: 'beginner',
    question: 'Astronomers see distant galaxies moving away from us in every direction. Where is the centre of the expansion?',
    task: 'Click a galaxy near the edge to make it “home”, then run the model for at least 2 billion years. Watch the arrows.',
    options: [
      { id: 'us', label: 'Our own galaxy' },
      { id: 'far', label: 'A special point somewhere far away' },
      { id: 'none', label: 'There is no centre: every galaxy sees the others moving away' },
      { id: 'edge', label: 'At the edge of the universe' },
    ],
    correct: 'none',
    explanation:
      'From any comoving galaxy, the large-scale pattern is the same: other unbound comoving galaxies have increasing proper distances, ' +
      'with recession rate proportional to distance. The scale factor a(t) describes this change in the spacetime geometry; it is not a ' +
      'material space-stuff carrying galaxies apart. The Big Bang was not an explosion from a point into pre-existing empty space.',
    observed: (r) => observedNoCentre(merged(r)),
    hint: (r) => noCentreHint(merged(r)),
  },
  {
    id: 'bound',
    minLevel: 'beginner',
    question: 'As space expands, do galaxies themselves (and the Earth, and you) expand too?',
    task: 'Run the model forwards or backwards through at least 5 billion years. Compare the size of the galaxies with the gaps between them.',
    options: [
      { id: 'all', label: 'Yes: everything grows with the universe' },
      { id: 'bound', label: 'No: things held together by gravity or other forces keep their size' },
      { id: 'galaxies', label: 'Galaxies grow, but planets do not' },
      { id: 'shrink', label: 'They shrink as the gaps grow' },
    ],
    correct: 'bound',
    explanation:
      'The FLRW scale factor describes the changing proper distances between comoving objects on cosmological scales; it does not make ' +
      'bound objects expand. A galaxy is held together by gravity, an atom by electromagnetic interactions, and these systems are not ' +
      'simply carried along by the Hubble flow. The Milky Way, Solar System and you do not grow with the cosmic scale factor. Even our ' +
      'neighbour, the Andromeda galaxy, is approaching us.',
    observed: (r) => observedBound(merged(r)),
  },
  {
    id: 'hubble-diagram',
    minLevel: 'beginner',
    question: 'Astronomers measure the distance and the redshift of many nearby galaxies, and plot each galaxy’s recession speed against its distance. What do the points look like?',
    task: 'Under “Hubble diagram”, observe at least 16 nearby galaxies and look at the pattern.',
    options: [
      { id: 'scatter-line', label: 'They scatter around a straight line through the origin' },
      { id: 'exact-line', label: 'They lie exactly on a straight line' },
      { id: 'no-pattern', label: 'No clear pattern: galaxies move in all sorts of ways' },
      { id: 'level-off', label: 'A curve that levels off, because farther galaxies cannot recede any faster' },
    ],
    correct: 'scatter-line',
    explanation:
      'On average, speed grows in proportion to distance, v ≈ H₀d, the pattern that uniform expansion gives every observer. The points scatter because each galaxy also moves through space, pulled by its neighbours (a few hundred km/s), and because distances are hard to measure (here about 10 %). The trend only stands out with many galaxies: Hubble’s 1929 diagram had 24, and scattered far more. These galaxies are illustrative, generated from the model with realistic scatter, not a real catalogue.',
    observed: (r) => observedHubbleDiagram(merged(r)),
    hint: (r) => hubbleDiagramHint(merged(r)),
  },
  {
    id: 'redshift',
    minLevel: 'beginner',
    question: 'Light leaves a galaxy when distances between galaxies were half of what they are today. By the time it reaches us, its wavelength has…',
    task: 'Go back to when distances were half of today’s (press “Half today’s size”), and read the redshift of light sent then and seen today.',
    options: [
      { id: 'doubled', label: 'Doubled: the redshift is z = 1' },
      { id: 'half', label: 'Grown by half: the redshift is z = 0.5' },
      { id: 'same', label: 'Not changed: light keeps its wavelength as it crosses empty space' },
    ],
    correct: 'doubled',
    explanation:
      'As the light travels, the space it crosses expands, and its wavelength stretches with it, by the same factor as every distance between galaxies. Distances have doubled since it set out, so the wavelength has doubled too. Astronomers write this as 1 + z = λ_seen / λ_sent = a_today / a_then = 2, so z = 1. Measuring a galaxy’s redshift therefore tells us how much the universe has expanded since its light left, even though it does not by itself say when that was.',
    observed: (r) => observedHalfSize(merged(r)),
    hint: (r) => halfSizeHint(merged(r)),
  },
  {
    id: 'observable',
    minLevel: 'beginner',
    question: 'The universe is about 13.8 billion years old. How far away is the most distant matter whose light can have reached us, measured today?',
    task: 'Under “Light from a distant galaxy”, move the look-back time to the oldest light (13.5 billion years or more) and read how far away its source is now.',
    options: [
      { id: 'age', label: '13.8 billion light-years: light has had 13.8 billion years to travel' },
      { id: 'forty-six', label: 'About 46 billion light-years' },
      { id: 'no-limit', label: 'There is no limit: we can see infinitely far' },
    ],
    correct: 'forty-six',
    explanation:
      'Light can have travelled for at most 13.8 billion years, but while it travelled, the space behind it went on expanding, carrying its source much farther away. The oldest light we see, the cosmic microwave background, left matter that is now about 45 billion light-years away, and the limit for light from the very beginning, the particle horizon, is about 46 billion light-years. That is the radius of the observable universe. It does not mean anything travelled faster than light through space: the distances grew, as in Hubble’s law. What lies beyond is not seen, not necessarily absent.',
    observed: (r) => observedOldestLight(merged(r)),
    hint: (r) => oldestLightHint(merged(r)),
  },
  {
    id: 'three-histories',
    minLevel: 'intermediate',
    question: 'Three model universes expand at the same rate today: one holds only matter, one only radiation, one only dark energy. Run each one backwards. Which has the longest past?',
    task: 'Choose each of “Matter only”, “Radiation only” and “Dark energy only” in turn, run it backwards as far as it goes (or press “Big Bang”), and read the time.',
    options: [
      { id: 'lambda', label: 'Dark energy only: it has no Big Bang at all' },
      { id: 'matter', label: 'Matter only' },
      { id: 'radiation', label: 'Radiation only' },
      { id: 'same', label: 'All the same: they share today’s expansion rate' },
    ],
    correct: 'lambda',
    explanation:
      'Going back in time, matter and radiation become denser, and their gravity was slowing the expansion, so in the past it was faster than today and the Big Bang is closer than 1/H₀ (14.5 billion years): 2/3 of that, 9.6 billion years, with matter only, and 1/2, 7.2 billion years, with radiation only, which thins out faster and decelerates more strongly. Dark energy does not thin out as space grows, so it gives a steady rate: distances shrink by the same factor in every 14.5 billion years into the past and never reach zero. That model has no beginning. Our universe mixes all three, and its history follows whichever one dominated at the time.',
    observed: (r) => observedThreeHistories(merged(r)),
    hint: (r) => threeHistoriesHint(merged(r)),
  },
  {
    id: 'three-distances',
    minLevel: 'intermediate',
    question: 'Light from a galaxy set off 10 billion years ago and reaches us today. Which of these distances is the largest?',
    task: 'Under “Light from a distant galaxy”, set the look-back time to 10 billion years and compare the three distances.',
    options: [
      { id: 'then', label: 'The galaxy’s distance when the light left' },
      { id: 'travel', label: 'The distance the light travelled: 10 billion light-years' },
      { id: 'now', label: 'The galaxy’s distance now' },
      { id: 'same', label: 'All three are the same: 10 billion light-years' },
    ],
    correct: 'now',
    explanation:
      'When the light left, the galaxy was only about 5.8 billion light-years away. The light then travelled for 10 billion years, so it covered 10 billion light-years, but the space it crossed kept expanding, so the gap it had already crossed grew behind it. Meanwhile the galaxy, carried by the expansion, ended up about 16 billion light-years away. So “10 billion light-years away” is ambiguous: astronomers quote a redshift (here z ≈ 1.7) and say which distance they mean. Oddly, the farther back you look, the distance when the light left does not keep growing: it peaks near 5.8 billion light-years, because the universe was smaller then.',
    observed: (r) => observedTenBillion(merged(r)),
    hint: (r) => tenBillionHint(merged(r)),
  },
  {
    id: 'faster',
    minLevel: 'intermediate',
    question: 'Nothing can travel through space faster than light. Can a distant galaxy recede from us faster than light?',
    task: 'In our universe today, increase the distant galaxy’s distance until its recession speed reaches c.',
    options: [
      { id: 'never', label: 'No, never' },
      { id: 'yes', label: 'Yes, if it is far enough away, without breaking relativity' },
      { id: 'past', label: 'Only in the distant past' },
      { id: 'engines', label: 'Only if the galaxy is itself moving fast' },
    ],
    correct: 'yes',
    explanation:
      'The FLRW recession rate v = H d can exceed c beyond the Hubble distance c/H (about 14.5 billion light-years today). This is the ' +
      'rate of change of proper distance between widely separated comoving observers, not a local velocity measured as one galaxy passes ' +
      'the other. Locally, each observer still measures nearby light at c. We can nevertheless see some galaxies whose present recession ' +
      'rate exceeds c, using light they emitted long ago.',
    observed: (r) => observedFasterThanLight(merged(r)),
    hint: (r) => fasterThanLightHint(merged(r)),
  },
  {
    id: 'estimate',
    minLevel: 'intermediate',
    question: 'You estimate H₀ from the slope of the best straight line through your galaxies. As you add more galaxies, your estimate…',
    task: 'Read the estimate with 8 galaxies, then keep observing until all 32 are in the diagram, and compare the estimates and their uncertainties.',
    options: [
      { id: 'settles', label: 'Settles closer to the model’s value, with a smaller uncertainty' },
      { id: 'exact', label: 'Is right from the start: any two galaxies fix the line' },
      { id: 'grows', label: 'Keeps rising, because farther galaxies recede faster' },
    ],
    correct: 'settles',
    explanation:
      'Each galaxy’s scatter pulls the line a little; with more galaxies the pulls average out, and the uncertainty shrinks roughly as 1/√N: four times as many galaxies, half the uncertainty. Here 8 galaxies give about 73.5 ± 2.4 km/s/Mpc, more than two uncertainties from the model’s 67.7, and 32 give about 68.4 ± 1.2. Farther galaxies are faster, but in proportion, so the slope does not grow. Real measurements use thousands of galaxies and still disagree: about 67 km/s/Mpc from the early universe and about 73 from nearby supernovae, an unresolved “Hubble tension”.',
    observed: (r) => observedEstimateSettles(merged(r)),
    hint: (r) => estimateHint(merged(r)),
  },
  {
    id: 'age',
    minLevel: 'advanced',
    question:
      'The simple estimate of the age of our universe is 1/H₀ ≈ 14.5 billion years. What does the Friedmann equation give, including matter and dark energy?',
    task: 'Choose “Our universe” and go back to the Big Bang. Read the time today, measured from there.',
    options: [
      { id: 'same', label: 'Exactly 1/H₀: 14.5 billion years' },
      { id: 'planck', label: 'About 13.8 billion years' },
      { id: 'matter', label: 'About 9.6 billion years (2/3 of 1/H₀)' },
      { id: 'infinite', label: 'Infinitely old' },
    ],
    correct: 'planck',
    explanation:
      't₀ = ∫ da / (a H(a)) ≈ 13.8 billion years. Matter slowed the expansion (so it used to be faster, making the universe younger than ' +
      '1/H₀) and dark energy has since sped it up; the two nearly cancel. A matter-only universe would be only 9.6 billion years old, ' +
      'younger than the oldest stars, which was one early hint that something like dark energy was needed.',
    observed: (r) => observedAge(merged(r)),
    hint: (r) => ageHint(merged(r)),
  },
  {
    id: 'acceleration',
    minLevel: 'advanced',
    question: 'In our universe, when did the expansion switch from slowing down to speeding up?',
    task: 'Run our universe through the middle of its history and watch the “Expansion is…” readout and the deceleration q.',
    options: [
      { id: 'always', label: 'It has always been speeding up' },
      { id: 'six', label: 'About 6 billion years ago' },
      { id: 'never', label: 'It has not: it is still slowing down' },
      { id: 'start', label: 'Right at the Big Bang' },
    ],
    correct: 'six',
    explanation:
      'Radiation, matter and dark energy determine the switch. For this model, q = 0 gives Ωᵣ + (Ωₘ/2)a − ΩΛa⁴ = 0; including radiation, ' +
      'a ≈ 0.609, redshift z ≈ 0.642, about 6.14 billion years ago. If radiation is neglected, this reduces to ρ_matter = 2ρ_Λ. ' +
      'The acceleration was discovered in 1998 from distant supernovae, and earned the 2011 ' +
      'Nobel Prize in Physics.',
    observed: (r) => observedAccelerationOnset(merged(r)),
    hint: (r) => accelerationHint(merged(r)),
  },
  {
    id: 'breakdown',
    minLevel: 'advanced',
    question: 'Run a universe backwards towards the Big Bang, where the scale factor a approaches 0. What does the model tell you about that moment?',
    task: 'Press “Big Bang” (or run a universe all the way back) and read the readouts.',
    options: [
      { id: 'breaks', label: 'Nothing reliable: the model stops being trustworthy before a reaches 0' },
      { id: 'point', label: 'That all the matter started at a single point in empty space' },
      { id: 'before', label: 'What came before it: a contracting universe that bounced' },
    ],
    correct: 'breaks',
    explanation:
      'As a approaches 0 the model’s density and temperature grow without limit, and its readouts stop: here at a = 10⁻⁶, earlier than the model formally ends. Classical general relativity predicts its own failure there; quantum effects of gravity should matter long before a = 0. The Big Bang in the model is not an explosion from a point into empty space: the model describes all of space being denser everywhere at once, and it says nothing about what, if anything, came before. Bounces and other beginnings are proposals, not results of this model.',
    observed: (r) => observedBreakdown(merged(r)),
    hint: (r) => breakdownHint(merged(r)),
  },
  {
    id: 'event-horizon',
    minLevel: 'advanced',
    question: 'A galaxy is 20 billion light-years away today. We send it a radio message now. Will the message ever arrive?',
    task: 'Move the distant galaxy to more than 17 billion light-years today, and read under “Light from a distant galaxy” whether a message sent now can reach it.',
    options: [
      { id: 'yes', label: 'Yes, eventually: light always gets there in the end' },
      { id: 'no', label: 'No, never: the speeding-up expansion carries it away too fast' },
      { id: 'twenty', label: 'Yes, in 20 billion years' },
    ],
    correct: 'no',
    explanation:
      'In our universe the expansion is speeding up, driven by dark energy. Light we send now can only ever reach galaxies that are closer than about 16.6 billion light-years today: the event horizon. Beyond it, the space between us and the galaxy grows so fast, for ever, that the message never catches up. By the same argument, nothing that happens there now will ever be seen here. In a universe whose expansion keeps slowing down, there is no event horizon: every message arrives in the end. This is a prediction of the ΛCDM model, which assumes dark energy stays constant into the far future.',
    observed: (r) => observedBeyondHorizon(merged(r)),
    hint: (r) => beyondHorizonHint(merged(r)),
  },
  {
    id: 'supernovae',
    minLevel: 'intermediate',
    question: 'Some exploding stars, Type Ia supernovae, all reach nearly the same peak brightness, so how bright one looks tells you how far away it is. Compared with a universe whose expansion has only ever slowed down (matter only), supernovae about 5 billion light-years away look…',
    task: 'In “Measured: distant supernovae”, set matter to 1.00 (no dark energy), fit the model, and compare it with the measured supernovae at large redshift.',
    options: [
      { id: 'fainter', label: 'Fainter: they are farther away than a slowing universe allows' },
      { id: 'brighter', label: 'Brighter: gravity has pulled them closer' },
      { id: 'same', label: 'Just as bright as a slowing universe predicts' },
    ],
    correct: 'fainter',
    explanation:
      'Matched to the nearby supernovae, the matter-only model predicts supernovae near redshift 0.5 about 0.3 magnitudes brighter than they are measured: they are about a quarter fainter, and so about 15% farther away. Their light has travelled for longer than a slowing universe allows, because the expansion has sped up. Two teams found this in 1998 (Riess et al.; Perlmutter et al.), and it earned the 2011 Nobel Prize in Physics. These points are 1 580 real supernovae from the Pantheon+ compilation, grouped by redshift.',
    observed: (r) => observedSupernovae(merged(r)),
    hint: (r) => supernovaeHint(merged(r)),
  },
  {
    id: 'matter-fraction',
    minLevel: 'advanced',
    question: 'Assume the universe is flat and contains only matter and dark energy. Fit that model to the supernovae. The best fit has matter making up…',
    task: 'Fit several matter fractions, including one between 0.28 and 0.38, and compare their misfit χ².',
    options: [
      { id: 'third', label: 'About a third, with dark energy the other two thirds' },
      { id: 'all', label: 'All of it: dark energy only adds a small correction' },
      { id: 'none', label: 'Almost none: the supernovae need dark energy alone' },
    ],
    correct: 'third',
    explanation:
      'The misfit is smallest near Ωₘ ≈ 0.33. The published Pantheon+ analysis, with all the correlations and systematic uncertainties this panel leaves out, finds Ωₘ = 0.334 ± 0.018; the cosmic microwave background, a completely different measurement, gives 0.315 ± 0.007 (Planck 2018). This is inference: a parameter is the value that makes a model agree best with data, and it is only as good as the model’s assumptions. Here those are a flat universe, a dark energy that stays constant, and supernovae that are as alike at large distances as nearby.',
    observed: (r) => observedMatterFraction(merged(r)),
    hint: (r) => matterFractionHint(merged(r)),
  },
  {
    id: 'first-minutes',
    minLevel: 'intermediate',
    question: 'Cosmologists are confident about what happened when the universe was only a few minutes old. What evidence reaches back that far?',
    task: 'In “How far back can we test it?”, go back to “The first nuclei” and read what tests that era.',
    options: [
      { id: 'elements', label: 'The amounts of helium and deuterium made then, which we measure today' },
      { id: 'light', label: 'Light from that time, which telescopes see directly' },
      { id: 'none', label: 'None: everything before the first stars is extrapolation' },
    ],
    correct: 'elements',
    explanation:
      'No light reaches us from the first minutes: the universe was opaque until about 380 000 years, when the light we now see as the cosmic microwave background set off. The evidence from the first minutes is a relic. In about three minutes, at around a billion degrees, protons and neutrons fused into the lightest nuclei, and the model predicts how much: about a quarter of the mass in helium, and a few deuterium nuclei for every 100 000 hydrogen. The oldest gas we can measure matches. Earlier still, the laws are tested in particle colliders but the universe itself leaves no direct trace; near the Planck temperature, no tested physics applies at all.',
    observed: (r) => observedFirstMinutes(merged(r)),
    hint: (r) => firstMinutesHint(merged(r)),
  },
  {
    id: 'horizon-problem',
    minLevel: 'advanced',
    question: 'The cosmic microwave background has the same temperature in every direction, to about 1 part in 100 000. In the model with no inflation, how far apart on our sky could two spots be and still have exchanged any signal before that light left?',
    task: 'In “The horizon problem”, choose the CMB’s light (z = 1090) and measure the horizon.',
    options: [
      { id: 'degree', label: 'About a degree: far smaller than the sky' },
      { id: 'whole', label: 'Any distance: everything was together at the Big Bang' },
      { id: 'half', label: 'About half the sky' },
    ],
    correct: 'degree',
    explanation:
      'By the time the CMB’s light left, light could have crossed only a region that now spans about a degree of our sky. Spots farther apart had never been in contact, yet they have the same temperature: the horizon problem. The Big Bang was not one point that everything left together; in the model, all of space was already there, just denser. Inflation proposes a very brief, very fast accelerating expansion before the hot early universe, which would have taken one small region in contact and stretched it across everything we see. It also predicts a nearly flat universe and fluctuations of almost equal strength on all scales, as measured (Planck 2018: nₛ = 0.965 ± 0.004). Its other clear prediction, primordial gravitational waves, has not yet been seen, and other proposals exist: inflation is the leading explanation, not established physics.',
    observed: (r) => observedHorizonProblem(merged(r)),
    hint: (r) => horizonProblemHint(merged(r)),
  },
]
