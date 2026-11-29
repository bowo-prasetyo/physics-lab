import { describe, expect, it } from 'vitest'
import { LEVELS } from '@/levels'
import { HAND_TIMING_SIGMA, SECONDS_PER_DAY, clockError, clockRateError, periodUncertainty, raisedClockRateGain } from '@/physics'
import {
  PREDICTIONS,
  averageOrManyHint,
  coldQuartzHint,
  observedAverageOrMany,
  observedColdQuartz,
  observedOneOrTen,
  observedRaised,
  observedWarmDay,
  observedWarmWeek,
  oneOrTenHint,
  raisedHint,
  warmDayHint,
  warmWeekHint,
  type ClockRun,
  type RoomRun,
  type TimingRun,
} from './predictions'

const timing = (swings: number, over: Partial<TimingRun> = {}): TimingRun => ({ kind: 'timing', mode: 'simulated', swings, total: 2 * swings, period: 2, ...over })
const room = (over: Partial<RoomRun>): RoomRun => ({ kind: 'room', temperature: 20, days: 7, raised: false, ...over })

describe('Comparing clocks predictions', () => {
  it('has a question at every level, unique ids, and a valid answer for each', () => {
    for (const level of LEVELS) expect(PREDICTIONS.some((p) => p.minLevel === level.id), level.id).toBe(true)
    expect(new Set(PREDICTIONS.map((p) => p.id)).size).toBe(PREDICTIONS.length)
    for (const p of PREDICTIONS) expect(p.options.map((o) => o.id)).toContain(p.correct)
  })

  it('one or ten: needs a single swing and ten or more swings timed', () => {
    expect(observedOneOrTen([timing(1), timing(10)])).toBe(true)
    expect(observedOneOrTen([timing(1), timing(1)])).toBe(false)
    expect(oneOrTenHint([timing(1)])).toMatch(/ten swings/)
    expect(oneOrTenHint([timing(20)])).toMatch(/single swing/)
  })

  it('warm room: 28 °C or more for a week; the pendulum drifts most', () => {
    expect(observedWarmWeek([room({ temperature: 30, days: 7 })])).toBe(true)
    expect(observedWarmWeek([room({ temperature: 30, days: 1 })])).toBe(false)
    expect(observedWarmWeek([room({ temperature: 25, days: 30 })])).toBe(false)
    expect(warmWeekHint([room({ temperature: 30, days: 1 })])).toMatch(/week/)
    const week = 7 * SECONDS_PER_DAY
    const drift = (clock: 'pendulum' | 'quartz' | 'atomic') => Math.abs(clockError(clockRateError(clock, 30), week))
    expect(drift('pendulum')).toBeGreaterThan(30)
    expect(drift('quartz')).toBeLessThan(1)
    expect(drift('atomic')).toBe(0)
  })

  it('pendulum rate: a warm day; it loses about 5 s a day, half the naive 0.012% of a day', () => {
    expect(observedWarmDay([room({ temperature: 30, days: 1 })])).toBe(true)
    expect(observedWarmDay([room({ temperature: 20, days: 1 })])).toBe(false)
    expect(warmDayHint([room({ temperature: 20 })])).toMatch(/30 °C/)
    expect(clockError(clockRateError('pendulum', 30), SECONDS_PER_DAY)).toBeCloseTo(-5.2, 1)
    expect(1.2e-4 * SECONDS_PER_DAY).toBeCloseTo(10.4, 1)
  })

  it('quartz in the cold: 10 °C or less; slow by about 1.2 s a day, the same as at 45 °C', () => {
    expect(observedColdQuartz([room({ temperature: 5, days: 1 })])).toBe(true)
    expect(observedColdQuartz([room({ temperature: 15, days: 1 })])).toBe(false)
    expect(coldQuartzHint([room({})])).toMatch(/5 °C/)
    expect(clockError(clockRateError('quartz', 5), SECONDS_PER_DAY)).toBeCloseTo(-1.18, 2)
    expect(clockRateError('quartz', 45)).toBeCloseTo(clockRateError('quartz', 5), 15)
    // Worn near 30 °C: about half a second a week.
    expect(clockError(clockRateError('quartz', 30), 7 * SECONDS_PER_DAY)).toBeCloseTo(-0.51, 2)
  })

  it('averaging or many: three single and three ten-swing timings; σ/10 beats σ/√10 by about three', () => {
    const runs: ClockRun[] = [timing(1), timing(1), timing(1), timing(10), timing(10), timing(10)]
    expect(observedAverageOrMany(runs)).toBe(true)
    expect(observedAverageOrMany(runs.slice(1))).toBe(false)
    expect(averageOrManyHint([timing(1)])).toMatch(/three times/)
    expect(averageOrManyHint([timing(1), timing(1), timing(1)])).toMatch(/ten swings/)
    expect(periodUncertainty(HAND_TIMING_SIGMA, 1, 10) / periodUncertainty(HAND_TIMING_SIGMA, 10)).toBeCloseTo(3.16, 2)
  })

  it('raised clock: raised by 1 m for a year; about 3.4 ns ahead', () => {
    expect(observedRaised([room({ raised: true, days: 365 })])).toBe(true)
    expect(observedRaised([room({ raised: true, days: 30 })])).toBe(false)
    expect(observedRaised([room({ days: 365 })])).toBe(false)
    expect(raisedHint([room({ raised: true, days: 30 })])).toMatch(/year/)
    expect(raisedHint([room({})])).toMatch(/Raise a second atomic clock/)
    expect(clockError(raisedClockRateGain(1, 9.81), 365 * SECONDS_PER_DAY) * 1e9).toBeCloseTo(3.4, 1)
  })
})
