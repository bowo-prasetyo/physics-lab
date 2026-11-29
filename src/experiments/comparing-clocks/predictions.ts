/** Predict–observe–explain prompts for “Comparing clocks” (see experiments/prediction.ts). */

import type { Prediction } from '@/experiments/prediction'

/** One timing of the pendulum with the stopwatch: the learner's own presses, or a simulated person's. */
export interface TimingRun {
  readonly kind: 'timing'
  readonly mode: 'own' | 'simulated'
  /** Complete swings timed. */
  readonly swings: number
  /** Time on the stopwatch (s). */
  readonly total: number
  /** Period worked out from the timing, total ÷ swings (s). */
  readonly period: number
}

/** Three clocks left in a room at one temperature for a while. */
export interface RoomRun {
  readonly kind: 'room'
  /** Room temperature (°C). */
  readonly temperature: number
  /** How long the clocks ran (days). */
  readonly days: number
  /** Whether a second atomic clock was raised by 1 m. */
  readonly raised: boolean
}

export type ClockRun = TimingRun | RoomRun

/** The swing counts the stopwatch offers. */
export const SWING_CHOICES = [1, 10, 20] as const
/** The durations the room offers (days). */
export const DURATIONS = [1, 7, 30, 365] as const

const timings = (runs: readonly ClockRun[]) => runs.filter((r): r is TimingRun => r.kind === 'timing')
const rooms = (runs: readonly ClockRun[]) => runs.filter((r): r is RoomRun => r.kind === 'room')
const singles = (runs: readonly ClockRun[]) => timings(runs).filter((r) => r.swings === 1)
const many = (runs: readonly ClockRun[]) => timings(runs).filter((r) => r.swings >= 10)

/** One swing timed, and ten or more swings timed. */
export function observedOneOrTen(runs: readonly ClockRun[]): boolean {
  return singles(runs).length > 0 && many(runs).length > 0
}

export function oneOrTenHint(runs: readonly ClockRun[]): string | null {
  if (observedOneOrTen(runs)) return null
  if (singles(runs).length > 0) return 'Now time ten swings (choose 10) and compare the two periods with the true one.'
  if (many(runs).length > 0) return 'Now time a single swing (choose 1) and compare the two periods with the true one.'
  return null
}

/** A warm room (28 °C or more) for a week or longer. */
export function observedWarmWeek(runs: readonly ClockRun[]): boolean {
  return rooms(runs).some((r) => r.temperature >= 28 && r.days >= 7)
}

export function warmWeekHint(runs: readonly ClockRun[]): string | null {
  if (observedWarmWeek(runs)) return null
  const room = rooms(runs)
  if (room.some((r) => r.temperature >= 28)) return 'Run the warm room for a week or longer.'
  if (room.length > 0) return 'Warm the room to 30 °C (28 °C or more) and run the clocks for a week.'
  return null
}

/** A warm room (28 °C or more) for at least a day, so the pendulum's daily rate is shown. */
export function observedWarmDay(runs: readonly ClockRun[]): boolean {
  return rooms(runs).some((r) => r.temperature >= 28 && r.days >= 1)
}

export function warmDayHint(runs: readonly ClockRun[]): string | null {
  if (observedWarmDay(runs) || rooms(runs).length === 0) return null
  return 'Warm the room to 30 °C (28 °C or more), run the clocks, and read the pendulum clock’s rate.'
}

/** A cold room (10 °C or less) for at least a day. */
export function observedColdQuartz(runs: readonly ClockRun[]): boolean {
  return rooms(runs).some((r) => r.temperature <= 10 && r.days >= 1)
}

export function coldQuartzHint(runs: readonly ClockRun[]): string | null {
  if (observedColdQuartz(runs) || rooms(runs).length === 0) return null
  return 'Cool the room to 5 °C (10 °C or less), run the clocks, and read the quartz watch’s rate.'
}

/** Three or more single-swing timings and three or more timings of ten or more swings, so both spreads show. */
export function observedAverageOrMany(runs: readonly ClockRun[]): boolean {
  return singles(runs).length >= 3 && many(runs).length >= 3
}

export function averageOrManyHint(runs: readonly ClockRun[]): string | null {
  if (observedAverageOrMany(runs) || timings(runs).length === 0) return null
  if (singles(runs).length < 3) return 'Time a single swing at least three times (the simulated timer is quickest), and compare the spread of the periods.'
  return 'Now time ten swings at least three times, and compare the spread of the periods with the single swings.'
}

/** A second atomic clock raised by 1 m, run for a year. */
export function observedRaised(runs: readonly ClockRun[]): boolean {
  return rooms(runs).some((r) => r.raised && r.days >= 365)
}

export function raisedHint(runs: readonly ClockRun[]): string | null {
  if (observedRaised(runs)) return null
  if (rooms(runs).some((r) => r.raised)) return 'Run the clocks for a year, so the raised clock’s gain is large enough to read.'
  if (rooms(runs).length > 0) return 'Tick “Raise a second atomic clock by 1 m” and run the clocks for a year.'
  return null
}

export const PREDICTIONS: readonly Prediction<ClockRun>[] = [
  {
    id: 'one-or-ten',
    minLevel: 'beginner',
    question: 'You time one swing of a pendulum with a stopwatch. Then you time ten swings and divide by ten. Which gives a period closer to the true one?',
    task: 'Time one swing, then time ten swings, with your own presses or the simulated timer. Compare each period with the true period.',
    options: [
      { id: 'ten', label: 'Ten swings divided by ten' },
      { id: 'one', label: 'One swing: fewer swings, fewer chances to slip' },
      { id: 'same', label: 'Both are equally good: the stopwatch reads to 0.01 s' },
    ],
    correct: 'ten',
    explanation:
      'Your hand is the weak link, not the stopwatch. Each press comes a little late, by a reaction time that varies from press to press, so a start-and-stop timing is typically out by about 0.1 s, whatever the display shows. That error is the same whether you time one swing or ten, but dividing by ten shares it out: about 0.1 s in a 2 s period from one swing, about 0.01 s from ten. Any steady delay that is the same at the start and the stop cancels out altogether.',
    observed: observedOneOrTen,
    hint: oneOrTenHint,
  },
  {
    id: 'warm-room',
    minLevel: 'beginner',
    question: 'A pendulum clock, a quartz watch and an atomic clock all keep perfect time at 20 °C. The room warms to 30 °C. After a week, which clock is furthest from the correct time?',
    task: 'Warm the room to 30 °C (28 °C or more) and run the clocks for a week. Compare how far each clock is from the reference.',
    options: [
      { id: 'pendulum', label: 'The pendulum clock' },
      { id: 'quartz', label: 'The quartz watch: crystals are sensitive to heat' },
      { id: 'atomic', label: 'The atomic clock: the most precise clock is the most sensitive' },
      { id: 'same', label: 'They stay together: a clock measures time, not temperature' },
    ],
    correct: 'pendulum',
    explanation:
      'The pendulum’s steel rod grows longer when it is warm, and a longer pendulum swings more slowly: in a week it loses about half a minute. The quartz crystal changes too, but very little near its best temperature: about half a second in the week. The atomic clock counts the vibrations of caesium atoms, which do not depend on the room at all. That is why the second is defined by an atomic transition: the best clock is the one whose rhythm depends least on its surroundings.',
    observed: observedWarmWeek,
    hint: warmWeekHint,
  },
  {
    id: 'pendulum-rate',
    minLevel: 'intermediate',
    question: 'When the room is 10 °C warmer, the steel rod of the pendulum clock is 0.012% longer. The clock now…',
    task: 'Warm the room to 30 °C (28 °C or more), run the clocks, and read the pendulum clock’s rate.',
    options: [
      { id: 'loses-five', label: 'Loses about 5 seconds a day' },
      { id: 'loses-ten', label: 'Loses about 10 seconds a day: 0.012% of a day' },
      { id: 'gains-five', label: 'Gains about 5 seconds a day' },
      { id: 'same', label: 'Keeps time: only gravity and length set the period, and gravity has not changed' },
    ],
    correct: 'loses-five',
    explanation:
      'A longer pendulum is slower, so the clock loses time. But the period grows as the square root of the length, T = 2π√(L/g), so a 0.012% longer rod makes the period only about 0.006% longer: about 5 seconds a day, not 10. Clockmakers fought this with rods of wood or Invar, which expand far less, and with “gridiron” pendulums of two metals whose expansions cancel.',
    observed: observedWarmDay,
    hint: warmDayHint,
  },
  {
    id: 'quartz-cold',
    minLevel: 'intermediate',
    question: 'A quartz watch keeps its best time near 25 °C. In a cold room at 5 °C, it…',
    task: 'Cool the room to 5 °C (10 °C or less), run the clocks, and read the quartz watch’s rate.',
    options: [
      { id: 'slow', label: 'Runs slow' },
      { id: 'fast', label: 'Runs fast: the opposite of being warm' },
      { id: 'same', label: 'Keeps time: quartz is not affected by temperature' },
    ],
    correct: 'slow',
    explanation:
      'A watch crystal is a tiny quartz tuning fork, cut so that its frequency is highest near 25 °C. Away from that temperature it falls, by about 0.034 millionths for every degree squared: Δf/f ≈ −0.034 ppm × (T − 25 °C)². Colder or warmer, the watch runs slow: at 5 °C by about 1.2 seconds a day, as at 45 °C. Worn on a wrist, near 30 °C, temperature alone costs a quartz watch only about half a second a week.',
    observed: observedColdQuartz,
    hint: coldQuartzHint,
  },
  {
    id: 'average-or-many',
    minLevel: 'advanced',
    question: 'You time a single swing ten times and average the ten periods. Or you time ten swings at once and divide by ten. Which gives the more precise period?',
    task: 'Time a single swing at least three times and ten swings at least three times. Compare the spread of the periods each way.',
    options: [
      { id: 'many', label: 'Ten swings at once: about three times more precise' },
      { id: 'average', label: 'The average of ten timings: averaging always gives the best result' },
      { id: 'same', label: 'The same: both use ten swings' },
    ],
    correct: 'many',
    explanation:
      'If one start-and-stop timing has a random error σ (about 0.1 s for a person), the average of M separate timings has an uncertainty σ/√M, because random errors partly cancel. Timing N swings at once has the same σ in the total, but dividing by N shrinks it to σ/N. With ten swings, σ/10 = 0.01 s beats σ/√10 ≈ 0.03 s. Best of all is to do both: time many swings, several times, which gives σ/(N√M).',
    observed: observedAverageOrMany,
    hint: averageOrManyHint,
  },
  {
    id: 'raised',
    minLevel: 'advanced',
    question: 'Two identical atomic clocks agree side by side. You raise one by 1 m and leave both running for a year. What happens?',
    task: 'Tick “Raise a second atomic clock by 1 m” and run the clocks for a year.',
    options: [
      { id: 'raised-gains', label: 'The raised clock gains a few billionths of a second, and neither clock is faulty' },
      { id: 'lower-gains', label: 'The lower clock gains: it is closer to the Earth’s pull' },
      { id: 'faulty', label: 'The raised clock gains, because gravity disturbs its atoms less: it is now the faulty one' },
      { id: 'same', label: 'They stay together: atomic clocks are perfect' },
    ],
    correct: 'raised-gains',
    explanation:
      'Clocks higher in a gravitational field run faster: by gh/c² ≈ 1.1 × 10⁻¹⁶ for each metre, so about 3.4 billionths of a second in a year. Nothing is wrong with either clock: every kind of good clock shows the same difference, so it is a difference in the time that passes at each height. Here is a disagreement between clocks that is not a fault in the clock. It is about as large as the uncertainty of the best caesium clocks, so seeing it over a metre needs the newer optical clocks. “Gravity and clock rates” follows this effect from a mountain to a black hole.',
    observed: observedRaised,
    hint: raisedHint,
  },
]
