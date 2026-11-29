/** Predict–observe–explain prompts for “Gravity and clock rates” (see experiments/prediction.ts). */

import type { Prediction } from '@/experiments/prediction'
import { schwarzschildRadius } from '@/physics'
import { bodyById, type GravityRun } from './useGravityClocks'

/** Far-away days a run needs before it counts as an observation. */
export const MIN_DAYS = 1

const longEnough = (run: GravityRun) => run.tEnd >= MIN_DAYS
const clockRuns = (runs: readonly GravityRun[]) => runs.filter((r) => r.mode === 'clocks')
const gpsRuns = (runs: readonly GravityRun[]) => runs.filter((r) => r.mode === 'gps')

/** Two Earth clocks at least 1 km apart in height, run for a day or more. */
export function observedMountain(runs: readonly GravityRun[]): boolean {
  return clockRuns(runs).some((r) => r.body === 'earth' && Math.abs(r.altitudeB - r.altitudeA) >= 1000 && longEnough(r))
}

export function mountainHint(runs: readonly GravityRun[]): string | null {
  if (observedMountain(runs)) return null
  const earth = clockRuns(runs).filter((r) => r.body === 'earth' && r.tEnd > 0)
  if (earth.some((r) => !longEnough(r))) return 'Let the clocks run for at least one day of time-lapse.'
  if (earth.length > 0) return 'Put one clock at sea level and the other on Everest (use the buttons), then run the clocks.'
  if (runs.some((r) => r.tEnd > 0)) return 'Choose the Earth, put clock A at sea level and clock B on Everest, then run the clocks.'
  return null
}

export function observedGps(runs: readonly GravityRun[]): boolean {
  return gpsRuns(runs).some(longEnough)
}

export function gpsHint(runs: readonly GravityRun[]): string | null {
  if (observedGps(runs)) return null
  if (gpsRuns(runs).some((r) => r.tEnd > 0)) return 'Let it run for at least one day.'
  if (runs.some((r) => r.tEnd > 0)) return 'Switch to “GPS satellite” at the top of the experiment, then start the clocks.'
  return null
}

export function observedUncorrectedGps(runs: readonly GravityRun[]): boolean {
  return gpsRuns(runs).some((r) => !r.correction && longEnough(r))
}

export function uncorrectedGpsHint(runs: readonly GravityRun[]): string | null {
  if (observedUncorrectedGps(runs)) return null
  if (gpsRuns(runs).some((r) => r.correction && r.tEnd > 0)) return 'The correction was on. Switch it off and run for at least one day.'
  if (runs.some((r) => r.tEnd > 0)) return 'Switch to “GPS satellite”, turn the relativity correction off, and run for at least one day.'
  return null
}

/** A clock within 0.01 r_s of a black hole's horizon, run for a day or more. */
export function observedNearHorizon(runs: readonly GravityRun[]): boolean {
  const rs = schwarzschildRadius(bodyById('black-hole').mass)
  return clockRuns(runs).some((r) => r.body === 'black-hole' && Math.min(r.altitudeA, r.altitudeB) <= 0.0100001 * rs && longEnough(r))
}

export function nearHorizonHint(runs: readonly GravityRun[]): string | null {
  if (observedNearHorizon(runs)) return null
  if (clockRuns(runs).some((r) => r.body === 'black-hole' && r.tEnd > 0)) return 'Move clock A closer: 0.01 r_s above the horizon or less (use the buttons).'
  if (runs.some((r) => r.tEnd > 0)) return 'Choose the black hole, put clock A at 0.01 r_s or closer to the horizon, and run the clocks.'
  return null
}

/** Any two static clocks at different heights, run for a day or more (the signal readouts are shown at Advanced). */
export function observedSignals(runs: readonly GravityRun[]): boolean {
  return clockRuns(runs).some((r) => r.altitudeA !== r.altitudeB && longEnough(r))
}

/** Black-hole clocks, one within 0.1 r_s of the horizon and 5 r_s or more apart in r, run once (the ruler readout shows at Advanced). */
export function observedRulerDistance(runs: readonly GravityRun[]): boolean {
  const rs = schwarzschildRadius(bodyById('black-hole').mass)
  return clockRuns(runs).some(
    (r) => r.body === 'black-hole' && Math.min(r.altitudeA, r.altitudeB) <= 0.1 * rs && Math.abs(r.altitudeB - r.altitudeA) >= 5 * rs && r.tEnd > 0,
  )
}

export function rulerDistanceHint(runs: readonly GravityRun[]): string | null {
  if (observedRulerDistance(runs)) return null
  if (clockRuns(runs).some((r) => r.body === 'black-hole' && r.tEnd > 0)) return 'Put clock A at 0.01 r_s and clock B at 10 r_s (use the buttons), then run the clocks.'
  if (runs.some((r) => r.tEnd > 0)) return 'Choose the black hole, put clock A at 0.01 r_s and clock B at 10 r_s, and run the clocks.'
  return null
}

const onSurface = (runs: readonly GravityRun[], body: GravityRun['body']) =>
  clockRuns(runs).some((r) => r.body === body && Math.min(r.altitudeA, r.altitudeB) === 0 && r.tEnd > 0)

/** Clocks run with one on the Sun’s surface and, separately, one on the surface of the white dwarf. */
export function observedCompactStar(runs: readonly GravityRun[]): boolean {
  return onSurface(runs, 'sun') && onSurface(runs, 'white-dwarf')
}

export function compactStarHint(runs: readonly GravityRun[]): string | null {
  if (observedCompactStar(runs)) return null
  if (onSurface(runs, 'sun')) return 'Now choose the white dwarf, put a clock on its surface, run the clocks and compare how much it is slowed.'
  if (onSurface(runs, 'white-dwarf')) return 'Now choose the Sun, put a clock on its surface, run the clocks and compare how much it is slowed.'
  if (runs.some((r) => r.tEnd > 0)) return 'Choose the Sun, put clock A on the surface and run the clocks; then do the same on the white dwarf.'
  return null
}

/** Two Earth clocks less than a metre apart in height (try 33 cm), run for a day or more. */
export function observedSmallHeight(runs: readonly GravityRun[]): boolean {
  return clockRuns(runs).some((r) => r.body === 'earth' && Math.abs(r.altitudeB - r.altitudeA) > 0 && Math.abs(r.altitudeB - r.altitudeA) <= 1 && longEnough(r))
}

export function smallHeightHint(runs: readonly GravityRun[]): string | null {
  if (observedSmallHeight(runs)) return null
  const earth = clockRuns(runs).filter((r) => r.body === 'earth' && r.tEnd > 0)
  if (earth.some((r) => Math.abs(r.altitudeB - r.altitudeA) > 0 && Math.abs(r.altitudeB - r.altitudeA) <= 1)) return 'Let the clocks run for at least one day of time-lapse.'
  if (earth.length > 0) return 'Put clock A at sea level and clock B at 33 cm (use the buttons), then run the clocks for a day.'
  if (runs.some((r) => r.tEnd > 0)) return 'Choose the Earth, put clock A at sea level and clock B at 33 cm, then run the clocks for a day.'
  return null
}

export const PREDICTIONS: readonly Prediction<GravityRun>[] = [
  {
    id: 'mountain',
    minLevel: 'beginner',
    question: 'One clock sits at sea level, an identical one on top of Mount Everest, 8.8 km higher. After a while, which has counted more time?',
    task: 'With the Earth selected, put clock A at sea level and clock B on Everest, then run the clocks for at least one day.',
    options: [
      { id: 'sea', label: 'The sea-level clock' },
      { id: 'everest', label: 'The clock on Everest' },
      { id: 'same', label: 'Neither: they stay in step' },
      { id: 'depends', label: 'It depends on who is looking' },
    ],
    correct: 'everest',
    explanation:
      'Clocks deeper in a gravitational field run slower. On Everest the clock gains about 83 nanoseconds per day on sea level: about ' +
      '2 milliseconds over a lifetime. Everything up there runs at the same faster rate, including heartbeats and chemistry, so nobody ' +
      'feels it. Only comparing clocks reveals it.',
    observed: observedMountain,
    hint: mountainHint,
  },
  {
    id: 'gps',
    minLevel: 'beginner',
    question: 'GPS satellites orbit 20 200 km up at about 3.9 km/s. Compared with clocks on the ground, their clocks…',
    task: 'Switch to “GPS satellite” and run the clocks for at least one day.',
    options: [
      { id: 'fast', label: 'Run fast, by about 38 microseconds per day' },
      { id: 'slow', label: 'Run slow, because they move so fast' },
      { id: 'same', label: 'Tick at exactly the same rate' },
      { id: 'second', label: 'Run fast, by about 1 second per day' },
    ],
    correct: 'fast',
    explanation:
      'Two effects compete. Being higher up, in weaker gravity, makes the satellite clock gain about 45.7 μs per day. Its orbital speed ' +
      'makes it lose about 7.2 μs per day (the time dilation of “Different clocks”). Gravity wins: a net gain of about 38.5 μs per day.',
    observed: observedGps,
    hint: gpsHint,
  },
  {
    id: 'uncorrected',
    minLevel: 'intermediate',
    question: 'GPS works out your position from how long signals take to arrive. If engineers ignored relativity, how fast would positions drift?',
    task: 'In “GPS satellite”, switch the relativity correction off and run for at least one day.',
    options: [
      { id: 'metre', label: 'About 1 metre per day' },
      { id: 'km', label: 'About 10 kilometres per day' },
      { id: 'mm', label: 'About 1 millimetre per day' },
      { id: 'none', label: 'Not at all: the effect is far too small' },
    ],
    correct: 'km',
    explanation:
      'Light travels about 300 m in a microsecond, so a clock error of 38.5 μs per day becomes a ranging error of about 11.5 km per day. ' +
      'In practice, the satellite clocks are set before launch to tick at 10.22999999543 MHz instead of 10.23 MHz, so that once in orbit ' +
      'they run at the right rate as seen from the ground.',
    observed: observedUncorrectedGps,
    hint: uncorrectedGpsHint,
  },
  {
    id: 'compact',
    minLevel: 'intermediate',
    question: 'The white dwarf Sirius B has about the Sun’s mass, squeezed into a ball the size of the Earth. Compared with a clock on the Sun’s surface, a clock on its surface is slowed (relative to a clock far away)…',
    task: 'Choose the Sun, put a clock on its surface and run the clocks. Then do the same on the white dwarf, and compare how much each surface clock is slowed.',
    options: [
      { id: 'same', label: 'By the same amount: the two masses are about the same' },
      { id: 'more', label: 'More than 100 times as much: its surface is much closer to the centre' },
      { id: 'unknown', label: 'There is no way to tell without knowing what the star is made of inside' },
    ],
    correct: 'more',
    explanation:
      'Outside a spherical, non-rotating mass, the Schwarzschild solution depends on only two things: the mass and the distance r from the centre. A surface clock is slowed by about GM/(rc²): about 2 parts in a million on the Sun, but 2.6 parts in 10 000 on Sirius B, whose surface is 120 times closer to the centre. What the star is made of makes no difference outside it, but the solution says nothing about the inside, where the matter is. It also leaves out rotation and any departure from a sphere, which are tiny for the Sun and for this white dwarf.',
    observed: observedCompactStar,
    hint: compactStarHint,
  },
  {
    id: 'horizon',
    minLevel: 'advanced',
    question: 'A clock is lowered slowly towards a black hole’s event horizon. Compared with a far-away clock, what happens to its rate as it gets very close?',
    task: 'Choose the black hole, put clock A at 0.01 r_s above the horizon or closer, and run the clocks.',
    options: [
      { id: 'zero', label: 'It approaches zero' },
      { id: 'half', label: 'It drops to one half, then stays there' },
      { id: 'backwards', label: 'It runs backwards' },
      { id: 'faster', label: 'It speeds up' },
    ],
    correct: 'zero',
    explanation:
      'A clock held at rest at radius r runs at √(1 − r_s/r) of the far-away rate, which tends to zero at the horizon. Its signals reach ' +
      'far-away observers ever more redshifted. This does not mean time stops for the clock: a clock that falls in freely ticks normally ' +
      'and crosses the horizon in a finite time on its own dial. “Time stops at the horizon” describes a comparison with distant clocks.',
    observed: observedNearHorizon,
    hint: nearHorizonHint,
  },
  {
    id: 'agree',
    minLevel: 'advanced',
    question:
      'In “Different clocks”, each moving observer found the other’s clock slow. Here, do the observers at the lower and upper clocks agree about which clock is slow?',
    task: 'Run any two clocks at different heights for at least one day, and compare the “signals received” readouts.',
    options: [
      { id: 'agree', label: 'Yes: both find the lower clock slow' },
      { id: 'mutual', label: 'No: each finds the other’s clock slow' },
      { id: 'unknowable', label: 'Neither can tell' },
      { id: 'frame', label: 'It depends on the frame of reference' },
    ],
    correct: 'agree',
    explanation:
      'They agree. Ticks sent upwards arrive slowed (redshifted) and ticks sent downwards arrive sped up (blueshifted), by exactly inverse ' +
      'factors, so the upper observer sees the lower clock run slow and the lower observer sees the upper clock run fast. Unlike two ' +
      'clocks in uniform relative motion, the situation is not symmetric: one clock really is deeper in the gravitational well.',
    observed: observedSignals,
  },
  {
    id: 'ruler',
    minLevel: 'advanced',
    question:
      'Near a 10-solar-mass black hole, clock A hangs at r = 1.01 rₛ and clock B at r = 10 rₛ, so r_B − r_A = 8.99 rₛ ≈ 266 km. Rulers laid end to end from A to B measure…',
    task: 'Choose the black hole, put clock A at 0.01 r_s and clock B at 10 r_s, run the clocks, and compare “Ruler distance A to B” with “Difference in r, B − A”.',
    options: [
      { id: 'longer', label: 'More than 266 km' },
      { id: 'equal', label: 'Exactly 266 km: the difference in r is the distance' },
      { id: 'shorter', label: 'Less than 266 km: strong gravity squeezes the rulers' },
    ],
    correct: 'longer',
    explanation:
      'The rulers measure about 328 km, 24 % more. In Schwarzschild spacetime r is defined by the area of a sphere, 4πr², not by distances measured inwards: near the mass each step dr corresponds to a ruler length dr/√(1 − rₛ/r), so there is more room between two spheres than their radii suggest. Space itself is curved, and the effect grows towards the horizon. Far from the mass the two agree, as in Newtonian gravity.',
    observed: observedRulerDistance,
    hint: rulerDistanceHint,
  },
  {
    id: 'established',
    minLevel: 'advanced',
    question: 'In 2010, two optical clocks, one 33 cm above the other, were found to tick at different rates, as this model predicts. What does that measurement establish?',
    task: 'On the Earth, put clock A at sea level and clock B at 33 cm, and run the clocks for at least one day.',
    options: [
      { id: 'rates', label: 'That identical clocks at different heights tick at different rates, by the amount general relativity predicts' },
      { id: 'flows', label: 'That time itself is something that flows faster higher up' },
      { id: 'curved', label: 'That spacetime is a real, curved object, beyond any doubt' },
      { id: 'faulty', label: 'That gravity disturbs the lower clock’s atoms, so it is faulty' },
    ],
    correct: 'rates',
    explanation:
      'The clocks measured a rate difference of about 4 parts in 10¹⁷, matching gh/c² for 33 cm: about 3 picoseconds (trillionths of a second) a day. That is the demonstrated effect, and it holds for every kind of good clock, which is why it is not a fault in one clock. Whether time “flows”, or whether curved spacetime is a real object rather than a description that predicts the measurements, are questions of interpretation: the measurement agrees with general relativity but does not decide them. Keep the two apart: what was measured, and what we take it to mean.',
    observed: observedSmallHeight,
    hint: smallHeightHint,
  },
]
