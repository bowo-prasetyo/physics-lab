import { describe, expect, it } from 'vitest'
import {
  CAESIUM_UNCERTAINTY,
  HAND_TIMING_SIGMA,
  clockError,
  clockRateError,
  meanAndSpread,
  pendulumRateError,
  periodFromTiming,
  periodUncertainty,
  quartzRateError,
  raisedClockRateGain,
  simulatedTimingError,
} from './clocks'
import { SECONDS_PER_DAY, smallAnglePeriod } from './index'

const C = 299_792_458

describe('clock rates', () => {
  it('each clock keeps perfect time where it was set (the zero-change limit)', () => {
    expect(pendulumRateError(20)).toBe(0)
    expect(quartzRateError(25)).toBe(-0)
    expect(clockRateError('atomic', -10)).toBe(0)
  })

  it('a warm steel pendulum runs slow by the √L law, checked against the period formula itself', () => {
    const L0 = 1
    const L = L0 * (1 + 1.2e-5 * 10)
    const independent = smallAnglePeriod(L0, 9.81) / smallAnglePeriod(L, 9.81) - 1
    expect(pendulumRateError(30)).toBeCloseTo(independent, 15)
    // About 5.2 s a day slow for 10 °C warmer; about half the naive 10.4 s from the length change.
    expect(clockError(pendulumRateError(30), SECONDS_PER_DAY)).toBeCloseTo(-5.18, 2)
    expect(pendulumRateError(10)).toBeGreaterThan(0)
  })

  it('quartz runs slow on both sides of its turnover, by the square of the distance', () => {
    expect(quartzRateError(5)).toBeCloseTo(-13.6e-6, 12)
    expect(quartzRateError(45)).toBeCloseTo(quartzRateError(5), 15)
    expect(clockError(quartzRateError(5), SECONDS_PER_DAY)).toBeCloseTo(-1.175, 3)
  })

  it('in a room 10 °C warmer, the pendulum drifts far more in a week than the quartz watch', () => {
    const week = 7 * SECONDS_PER_DAY
    expect(Math.abs(clockError(pendulumRateError(30), week))).toBeCloseTo(36.3, 1)
    expect(Math.abs(clockError(quartzRateError(30), week))).toBeCloseTo(0.514, 3)
  })

  it('a clock raised by 1 m gains g h / c², about 3.4 ns a year, comparable to a caesium standard’s uncertainty', () => {
    const gain = raisedClockRateGain(1, 9.81)
    expect(gain).toBeCloseTo((9.81 * 1) / C ** 2, 25)
    expect(gain * 365.25 * SECONDS_PER_DAY * 1e9).toBeCloseTo(3.44, 2)
    expect(gain / CAESIUM_UNCERTAINTY).toBeGreaterThan(1)
    expect(gain / CAESIUM_UNCERTAINTY).toBeLessThan(2)
  })

  it('rejects inputs outside the models’ domains', () => {
    expect(() => pendulumRateError(Number.NaN)).toThrow(RangeError)
    expect(() => pendulumRateError(-1e6)).toThrow(RangeError)
    expect(() => clockError(1e-6, -1)).toThrow(RangeError)
    expect(() => periodFromTiming(10, 0)).toThrow(RangeError)
    expect(() => periodUncertainty(-0.1, 10)).toThrow(RangeError)
    expect(() => periodUncertainty(0.1, 10, 1.5)).toThrow(RangeError)
    expect(() => meanAndSpread([])).toThrow(RangeError)
    expect(() => simulatedTimingError(-1)).toThrow(RangeError)
  })
})

describe('hand timing', () => {
  it('timing N periods at once divides the error by N; averaging M timings divides it by √M', () => {
    expect(periodFromTiming(40.6, 20)).toBeCloseTo(2.03, 12)
    expect(periodUncertainty(0.1, 1)).toBeCloseTo(0.1, 15)
    expect(periodUncertainty(0.1, 10)).toBeCloseTo(0.01, 15)
    expect(periodUncertainty(0.1, 1, 10)).toBeCloseTo(0.0316, 4)
    expect(periodUncertainty(0.1, 25)).toBeCloseTo(0.004, 15)
  })

  it('sample mean and spread use n − 1', () => {
    expect(meanAndSpread([1, 2, 3])).toEqual({ mean: 2, spread: 1 })
    expect(meanAndSpread([4])).toEqual({ mean: 4, spread: null })
  })

  it('the simulated timer is reproducible, and a Monte Carlo run agrees with σ/N and σ/√M', () => {
    expect(simulatedTimingError(3)).toBe(simulatedTimingError(3))
    expect(simulatedTimingError(3)).not.toBe(simulatedTimingError(4))
    const n = 20000
    const errors = Array.from({ length: n }, (_, k) => simulatedTimingError(k, 7))
    const { mean, spread } = meanAndSpread(errors)
    expect(Math.abs(mean)).toBeLessThan(0.005)
    expect(spread!).toBeCloseTo(HAND_TIMING_SIGMA, 2)
    // Ten swings timed at once: the spread of the period is σ/10.
    const tenAtOnce = meanAndSpread(errors.slice(0, 2000).map((e) => e / 10)).spread!
    expect(tenAtOnce).toBeCloseTo(periodUncertainty(HAND_TIMING_SIGMA, 10), 3)
    // Ten single timings averaged: the spread of the mean is σ/√10.
    const averages = Array.from({ length: 2000 }, (_, k) => meanAndSpread(errors.slice(10 * k, 10 * k + 10)).mean)
    expect(meanAndSpread(averages).spread!).toBeCloseTo(periodUncertainty(HAND_TIMING_SIGMA, 1, 10), 2)
  })
})
