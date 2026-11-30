/** Predict–observe–explain prompts for the 3D displacement experiment (see experiments/prediction.ts). */

import type { Prediction } from '@/experiments/prediction'
import { norm } from '@/physics'
import type { JourneySnapshot } from './useDisplacement3D'

const shifted = (s: JourneySnapshot) => norm(s.frame.origin) > 0
const turned = (s: JourneySnapshot) => s.frame.yawDeg !== 0 || s.frame.pitchDeg !== 0

/** A journey of at least three moves that ends where it started. */
export function observedRoundTrip(ss: readonly JourneySnapshot[]): boolean {
  return ss.some((s) => s.moves >= 3 && norm(s.displacement) < 1e-9 && s.distance > 0)
}

export function roundTripHint(ss: readonly JourneySnapshot[]): string | null {
  if (observedRoundTrip(ss) || ss.length === 0) return null
  return 'Make at least three moves and come back to where you started (or load “Round trip”).'
}

/** Displacement components 3, 4 and 12 (in any order and direction). */
export function observedDiagonal(ss: readonly JourneySnapshot[]): boolean {
  return ss.some((s) => {
    const c = [s.displacement.x, s.displacement.y, s.displacement.z].map(Math.abs).sort((a, b) => a - b)
    return Math.abs((c[0] as number) - 3) < 1e-9 && Math.abs((c[1] as number) - 4) < 1e-9 && Math.abs((c[2] as number) - 12) < 1e-9
  })
}

export function diagonalHint(ss: readonly JourneySnapshot[]): string | null {
  if (observedDiagonal(ss) || ss.length === 0) return null
  return 'From the start, move 3 m along x, 4 m along y and 12 m along z (or load “3, 4, 12 diagonal”).'
}

/** Looked at a non-zero displacement with the origin moved. */
export function observedShift(ss: readonly JourneySnapshot[]): boolean {
  return ss.some((s) => shifted(s) && norm(s.displacement) > 0)
}

export function shiftHint(ss: readonly JourneySnapshot[]): string | null {
  if (observedShift(ss) || ss.length === 0) return null
  if (ss.some(shifted)) return 'Make a journey (so the displacement is not zero) while the origin is moved.'
  return 'Make a journey, then move the second coordinate system’s origin with the sliders.'
}

/** Looked at a non-zero displacement with the axes turned. */
export function observedRotation(ss: readonly JourneySnapshot[]): boolean {
  return ss.some((s) => turned(s) && norm(s.displacement) > 0)
}

export function rotationHint(ss: readonly JourneySnapshot[]): string | null {
  if (observedRotation(ss) || ss.length === 0) return null
  if (ss.some(turned)) return 'Make a journey (so the displacement is not zero) while the axes are turned.'
  return 'Make a journey, then turn the second coordinate system’s axes and compare the two sets of numbers.'
}

/** A journey of two or more moves whose distance clearly exceeds the size of its displacement. */
export function observedTriangle(ss: readonly JourneySnapshot[]): boolean {
  return ss.some((s) => s.moves >= 2 && s.distance - norm(s.displacement) > 0.5)
}

/** A displacement of 12 m along z with 3 m and 4 m along x and y (either way round, either direction). */
export function observedAngleWithZ(ss: readonly JourneySnapshot[]): boolean {
  return ss.some((s) => {
    const xy = [Math.abs(s.displacement.x), Math.abs(s.displacement.y)].sort((a, b) => a - b)
    return Math.abs(s.displacement.z - 12) < 1e-9 && Math.abs((xy[0] as number) - 3) < 1e-9 && Math.abs((xy[1] as number) - 4) < 1e-9
  })
}

export function angleWithZHint(ss: readonly JourneySnapshot[]): string | null {
  if (observedAngleWithZ(ss) || ss.length === 0) return null
  if (observedDiagonal(ss)) return 'Put the 12 m along z (up), with 3 m along x and 4 m along y, then read the angle with the z-axis.'
  return 'From the start, move 3 m along x, 4 m along y and 12 m up along z (or load “3, 4, 12 diagonal”), then read the angle with the z-axis.'
}

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9

/** A journey in the flat x–y plane whose displacement has components 4 m and 3 m (either way round, either direction). */
export function observedFlat(ss: readonly JourneySnapshot[]): boolean {
  return ss.some((s) => {
    const c = [Math.abs(s.displacement.x), Math.abs(s.displacement.y)].sort((a, b) => a - b)
    return close(s.displacement.z, 0) && close(c[0] as number, 3) && close(c[1] as number, 4)
  })
}

export function flatHint(ss: readonly JourneySnapshot[]): string | null {
  if (observedFlat(ss) || ss.length === 0) return null
  return 'Stay on the ground (no moves along z): move 4 m east and 3 m north, or load “4 east, 3 north”, and use the “From above” view.'
}

/** A displacement of exactly 4 m along +x, seen in axes turned by +30° about z (and not tilted). */
export function observedTurnedComponents(ss: readonly JourneySnapshot[]): boolean {
  return ss.some((s) => close(s.displacement.x, 4) && close(s.displacement.y, 0) && close(s.displacement.z, 0) && s.frame.yawDeg === 30 && s.frame.pitchDeg === 0)
}

export function turnedComponentsHint(ss: readonly JourneySnapshot[]): string | null {
  if (observedTurnedComponents(ss) || ss.length === 0) return null
  const along = ss.some((s) => close(s.displacement.x, 4) && close(s.displacement.y, 0) && close(s.displacement.z, 0))
  if (!along) return 'From the start, move 4 m east only (four moves along +x), so the displacement is 4 m along x.'
  return 'Now turn the second coordinate system’s axes by +30° about z (no tilt) and read Δr′.'
}

export const PREDICTIONS: readonly Prediction<JourneySnapshot>[] = [
  {
    id: 'round-trip',
    minLevel: 'beginner',
    question: 'A drone flies 3 m east, 4 m north and 2 m up, then straight back to where it took off. What is its displacement? (In the lab, east is +x, north is +y and up is +z.)',
    task: 'Make a journey of at least three moves that returns to its start (or load “Round trip”), and read the displacement.',
    options: [
      { id: 'zero', label: 'Zero' },
      { id: 'nine', label: '9 m' },
      { id: 'eighteen', label: 'About 14.4 m (the whole flight)' },
      { id: 'five', label: '5.4 m' },
    ],
    correct: 'zero',
    explanation:
      'Displacement only compares where you end with where you started, and the drone ends where it began, so its displacement is zero. ' +
      'The distance it flew is not zero: 3 + 4 + 2 m out and √29 ≈ 5.4 m back, about 14.4 m. Distance is the length of the path; displacement ' +
      'is the straight arrow from start to finish.',
    observed: observedRoundTrip,
    hint: roundTripHint,
  },
  {
    id: 'flat',
    minLevel: 'beginner',
    question: 'On flat ground you walk 4 m east, then 3 m north. How far are you from where you started, in a straight line?',
    task: 'Without moving up or down, move 4 m east and 3 m north (or load “4 east, 3 north”). Use the “From above” view to see the flat x–y plane, and read the size of the displacement.',
    options: [
      { id: 'seven', label: '7 m: 4 + 3' },
      { id: 'five', label: '5 m' },
      { id: 'one', label: '1 m: 4 − 3' },
    ],
    correct: 'five',
    explanation:
      'The two moves are at right angles, so they are the two short sides of a right-angled triangle, and the straight line back is its longest side: √(4² + 3²) = √25 = 5 m. The displacement’s components are 4 m along x and 3 m along y; its size comes from Pythagoras, not from adding them. You walked 7 m, but that is the distance travelled, not the displacement. In three dimensions the same idea adds a third square, as in “3, 4, 12 diagonal”.',
    observed: observedFlat,
    hint: flatHint,
  },
  {
    id: 'turned-components',
    minLevel: 'intermediate',
    question: 'Your displacement is 4 m along x. You turn the second coordinate system’s axes by 30° about z. What are its components along the new axes, (x′, y′)?',
    task: 'Move 4 m east only, so Δr = (4, 0, 0). Turn the second system’s axes by +30° about z, with no tilt, and read Δr′. The “From above” view shows both sets of axes in the plane.',
    options: [
      { id: 'cos-sin', label: '(3.46, −2.00) m' },
      { id: 'unchanged', label: '(4.00, 0) m: the arrow has not moved' },
      { id: 'swapped', label: '(2.00, −3.46) m' },
      { id: 'sign', label: '(3.46, +2.00) m' },
    ],
    correct: 'cos-sin',
    explanation:
      'Each new component is the part of the arrow along a new axis: x′ = 4 cos 30° ≈ 3.46 m and y′ = −4 sin 30° = −2.00 m. The y′ component is negative because turning the axes anticlockwise makes the arrow point clockwise of the new x′ axis. Swapping cos and sin, or forgetting the minus sign, are the usual slips. Nothing about the arrow itself changed: its length is still √(3.46² + 2.00²) = 4 m. The components are a description that depends on the axes; the displacement does not.',
    observed: observedTurnedComponents,
    hint: turnedComponentsHint,
  },
  {
    id: 'diagonal',
    minLevel: 'beginner',
    question: 'You move 3 m along x, then 4 m along y, then 12 m along z. How far is the end from the start, in a straight line?',
    task: 'Make exactly that journey (or load “3, 4, 12 diagonal”) and read the size of the displacement.',
    options: [
      { id: 'nineteen', label: '19 m' },
      { id: 'thirteen', label: '13 m' },
      { id: 'twelve', label: '12 m' },
      { id: 'seventeen', label: 'About 17 m' },
    ],
    correct: 'thirteen',
    explanation:
      'Pythagoras works in three dimensions too: |Δr| = √(3² + 4² + 12²) = √169 = 13 m. You can see it in two steps: across the floor ' +
      '√(3² + 4²) = 5 m, then up, √(5² + 12²) = 13 m. The 19 m is the distance travelled along the edges.',
    observed: observedDiagonal,
    hint: diagonalHint,
  },
  {
    id: 'shift',
    minLevel: 'intermediate',
    question: 'You move the origin of the coordinate system somewhere else. What happens to the object’s displacement?',
    task: 'Make a journey, then move the second coordinate system’s origin and compare the two sets of numbers.',
    options: [
      { id: 'unchanged', label: 'It stays exactly the same' },
      { id: 'shifted', label: 'It changes by the amount the origin moved' },
      { id: 'zero', label: 'It becomes zero' },
      { id: 'grows', label: 'It gets longer' },
    ],
    correct: 'unchanged',
    explanation:
      'Moving the origin changes every position, by the same amount, but a displacement is a difference of two positions, so the shift ' +
      'cancels: Δr′ = (r_end − O) − (r_start − O) = Δr. Where you put the origin is a choice; how far and which way something moved is not.',
    observed: observedShift,
    hint: shiftHint,
  },
  {
    id: 'rotation',
    minLevel: 'intermediate',
    question: 'You turn the coordinate axes by 30°. Which of these stays the same?',
    task: 'Make a journey, then turn the second coordinate system’s axes and compare the two sets of numbers.',
    options: [
      { id: 'x', label: 'The x-component of the displacement' },
      { id: 'length', label: 'The length of the displacement, |Δr|' },
      { id: 'all', label: 'All three components' },
      { id: 'none', label: 'Nothing: everything changes' },
    ],
    correct: 'length',
    explanation:
      'Turning the axes reshuffles the components (Δx′, Δy′, Δz′ all change), but the arrow itself is untouched, so its length is the same: ' +
      'Δx′² + Δy′² + Δz′² = Δx² + Δy² + Δz². Quantities that every coordinate system agrees on are called invariants. “Different clocks” and “Space and time versus spacetime” ' +
      'meet a spacetime version of the same idea: the interval.',
    observed: observedRotation,
    hint: rotationHint,
  },
  {
    id: 'triangle',
    minLevel: 'advanced',
    question: 'Can the distance you travel ever be shorter than the size of your displacement?',
    task: 'Make journeys of two or more moves that do not lie along one straight line, and compare the distance with |Δr|.',
    options: [
      { id: 'shortcut', label: 'Yes, if you take a shortcut' },
      { id: 'never', label: 'No, never: the straight line is the shortest path' },
      { id: 'curved', label: 'Only if the path is curved' },
      { id: 'three-d', label: 'Only in three dimensions' },
    ],
    correct: 'never',
    explanation:
      'The triangle inequality, |Δr₁ + Δr₂| ≤ |Δr₁| + |Δr₂|, says the straight line is the shortest route between two points in Euclidean ' +
      'space, so distance ≥ |displacement|, with equality only for a straight journey. Spacetime turns this upside down: there, the ' +
      'straight worldline between two events has the longest proper time. That reversed inequality is why the travelling twin comes home ' +
      'younger.',
    observed: observedTriangle,
  },
  {
    id: 'angle-z',
    minLevel: 'advanced',
    question: 'Your displacement is 3 m along x, 4 m along y and 12 m up along z, so |Δr| = 13 m. What angle does it make with the z-axis?',
    task: 'Make that journey (or load “3, 4, 12 diagonal”) with the 12 m along z, and read the angles the displacement makes with the axes.',
    options: [
      { id: 'twenty-three', label: 'About 23°' },
      { id: 'sixty-seven', label: 'About 67°' },
      { id: 'fifty-one', label: 'About 51°' },
    ],
    correct: 'twenty-three',
    explanation:
      'The dot product of two vectors is a · b = |a||b| cos θ, and also the sum of the products of their components. With the unit vector along z, Δr · ẑ = Δz = 12 m, so cos θ = 12/13 and θ ≈ 22.6°: the displacement points mostly upwards. About 67° is the angle with the horizontal x–y plane, its complement. About 51° comes from dividing by the distance 3 + 4 + 12 = 19 m instead of the size of the displacement. A rotation of the axes changes the components but not a · b, which is why lengths and angles do not depend on the coordinates.',
    observed: observedAngleWithZ,
    hint: angleWithZHint,
  },
]
