import { describe, expect, it } from 'vitest'
import { LEVELS } from '@/levels'
import { BODIES, schwarzschildRadius } from '@/physics'
import {
  PREDICTIONS,
  gpsHint,
  mountainHint,
  nearHorizonHint,
  observedGps,
  observedMountain,
  observedNearHorizon,
  observedSignals,
  observedUncorrectedGps,
  uncorrectedGpsHint,
} from './predictions'
import { altitudeFromSlider, bodyById, clampAltitude, sliderFromAltitude, type GravityRun } from './useGravityClocks'
import { formatDuration, formatLength, formatNumber, formatSlowdown } from './format'

const run = (over: Partial<GravityRun>): GravityRun => ({
  mode: 'clocks',
  body: 'earth',
  altitudeA: 0,
  altitudeB: 8848,
  correction: true,
  tEnd: 2,
  ...over,
})
const rs = schwarzschildRadius(bodyById('black-hole').mass)

describe('observation tests', () => {
  it('mountain: Earth clocks at least 1 km apart, for a day or more', () => {
    expect(observedMountain([run({})])).toBe(true)
    expect(observedMountain([run({ altitudeB: 22.5 })])).toBe(false)
    expect(observedMountain([run({ tEnd: 0.5 })])).toBe(false)
    expect(observedMountain([run({ body: 'sun' })])).toBe(false)
    expect(mountainHint([run({ tEnd: 0.5 })])).toMatch(/one day/)
    expect(mountainHint([run({ altitudeB: 22.5 })])).toMatch(/Everest/)
  })

  it('GPS: any GPS run of a day; uncorrected needs the correction off', () => {
    expect(observedGps([run({ mode: 'gps' })])).toBe(true)
    expect(observedGps([run({})])).toBe(false)
    expect(gpsHint([run({})])).toMatch(/GPS satellite/)
    expect(observedUncorrectedGps([run({ mode: 'gps' })])).toBe(false)
    expect(observedUncorrectedGps([run({ mode: 'gps', correction: false })])).toBe(true)
    expect(uncorrectedGpsHint([run({ mode: 'gps' })])).toMatch(/correction was on/)
  })

  it('horizon: a black-hole clock within 0.01 r_s', () => {
    expect(observedNearHorizon([run({ body: 'black-hole', altitudeA: 0.01 * rs, altitudeB: 9 * rs })])).toBe(true)
    expect(observedNearHorizon([run({ body: 'black-hole', altitudeA: 0.5 * rs, altitudeB: 9 * rs })])).toBe(false)
    expect(nearHorizonHint([run({ body: 'black-hole', altitudeA: 0.5 * rs })])).toMatch(/closer/)
  })

  it('signals: any two clocks at different heights', () => {
    expect(observedSignals([run({ body: 'neutron-star', altitudeA: 0, altitudeB: 1000 })])).toBe(true)
    expect(observedSignals([run({ altitudeA: 5, altitudeB: 5 })])).toBe(false)
  })

  it('every level adds at least one prediction, ids are unique, answers exist', () => {
    for (const level of LEVELS) expect(PREDICTIONS.some((p) => p.minLevel === level.id)).toBe(true)
    expect(new Set(PREDICTIONS.map((p) => p.id)).size).toBe(PREDICTIONS.length)
    for (const p of PREDICTIONS) expect(p.options.map((o) => o.id)).toContain(p.correct)
  })
})

describe('height slider', () => {
  it('round-trips heights within one slider step, and keeps exact zero on surfaces', () => {
    for (const body of BODIES) {
      for (const p of [0, 1, 250, 500, 999, 1000]) {
        const h = altitudeFromSlider(body, p)
        expect(sliderFromAltitude(body, h)).toBe(body.hasSurface || p > 0 ? p : 0)
      }
    }
    expect(altitudeFromSlider(bodyById('earth'), 0)).toBe(0)
    expect(altitudeFromSlider(bodyById('black-hole'), 0)).toBeGreaterThan(0)
  })

  it('clamps heights from links into the slider range', () => {
    expect(clampAltitude(bodyById('earth'), -5)).toBe(0)
    expect(clampAltitude(bodyById('earth'), 1e20)).toBe(100 * bodyById('earth').radius)
    expect(clampAltitude(bodyById('black-hole'), 0)).toBeGreaterThan(0)
    expect(clampAltitude(bodyById('earth'), Number.NaN)).toBe(0)
  })
})

describe('formatting', () => {
  it('picks readable units', () => {
    expect(formatDuration(83.4e-9)).toBe('83.4 ns')
    expect(formatDuration(38.5e-6)).toBe('38.5 μs')
    expect(formatDuration(3 * 86400)).toBe('3 days')
    expect(formatDuration(0)).toBe('0 s')
    expect(formatDuration(10_700)).toBe('2.97 h')
    expect(formatLength(0.33)).toBe('33 cm')
    expect(formatLength(8848)).toBe('8.85 km')
    expect(formatLength(2.019e7)).toBe('20,190 km')
    expect(formatNumber(6.96e-10)).toBe('6.96 × 10⁻¹⁰')
    expect(formatSlowdown(0.9123)).toBe('91.2%')
    expect(formatSlowdown(6.96e-10)).toBe('6.96 × 10⁻¹⁰')
  })
})

describe('the ruler-distance prediction', () => {
  it('needs black-hole clocks near the horizon and far apart, run once; the explanation’s numbers match the engine', async () => {
    const { observedRulerDistance, rulerDistanceHint } = await import('./predictions')
    const { properRadialDistance } = await import('@/physics')
    const mass = bodyById('black-hole').mass
    const rs = schwarzschildRadius(mass)
    const ok = run({ body: 'black-hole', altitudeA: 0.01 * rs, altitudeB: 9 * rs, tEnd: 0.1 })
    expect(observedRulerDistance([ok])).toBe(true)
    expect(observedRulerDistance([{ ...ok, tEnd: 0 }])).toBe(false)
    expect(observedRulerDistance([{ ...ok, altitudeB: 2 * rs }])).toBe(false)
    expect(rulerDistanceHint([{ ...ok, altitudeB: 2 * rs }])).toMatch(/10 r_s/)
    const proper = properRadialDistance(mass, 1.01 * rs, 10 * rs)
    expect(Math.round(proper / 1000)).toBe(328)
    expect(Math.round((8.99 * rs) / 1000)).toBe(266)
    expect(Math.round(100 * (proper / (8.99 * rs) - 1))).toBe(24)
  })
})

describe('inside a planet: matter as the source of curvature', () => {
  const inner = (position: number, radius: number): GravityRun => ({ mode: 'interior', body: 'earth', altitudeA: 0, altitudeB: 0, correction: true, tEnd: 1, interior: { position, radius } })

  it('squeeze: the same outside clock at full size and squeezed; its rate does not change', async () => {
    const { observedSqueeze, squeezeHint } = await import('./predictions')
    const { uniformBodyClockDeficit } = await import('@/physics')
    const { localizeExperimentText } = await import('@/i18n/experiment-ui')
    expect(observedSqueeze([inner(1.5, 1), inner(1.5, 0.5)])).toBe(true)
    expect(observedSqueeze([inner(1.5, 1), inner(1.5, 0.8)])).toBe(false)
    expect(observedSqueeze([inner(0.5, 1), inner(0.5, 0.5)])).toBe(false)
    expect(observedSqueeze([run({}), run({})])).toBe(false)
    const earth = BODIES.find((b) => b.id === 'earth')!
    const r = 1.5 * earth.radius
    expect(uniformBodyClockDeficit(earth.mass, 0.5 * earth.radius, r)).toBe(uniformBodyClockDeficit(earth.mass, earth.radius, r))
    // The squeezed planet's own surface clock is slowed twice as much.
    expect(uniformBodyClockDeficit(earth.mass, 0.5 * earth.radius, 0.5 * earth.radius) / uniformBodyClockDeficit(earth.mass, earth.radius, earth.radius)).toBeCloseTo(2, 8)
    const hint = squeezeHint([inner(1.5, 1)])!
    for (const locale of ['id', 'ja'] as const) expect(localizeExperimentText(hint, locale)).not.toBe(hint)
  })

  it('centre: a clock at the centre, where g = 0, is slower than the surface clock', async () => {
    const { observedCentre, centreHint } = await import('./predictions')
    const { uniformBodyClockDeficit, uniformBodyGravity } = await import('@/physics')
    const { localizeExperimentText } = await import('@/i18n/experiment-ui')
    expect(observedCentre([inner(0, 1)])).toBe(true)
    expect(observedCentre([inner(0.05, 1)])).toBe(false)
    const earth = BODIES.find((b) => b.id === 'earth')!
    expect(uniformBodyGravity(earth.mass, earth.radius, 0)).toBe(0)
    expect(uniformBodyClockDeficit(earth.mass, earth.radius, 0)).toBeGreaterThan(uniformBodyClockDeficit(earth.mass, earth.radius, earth.radius))
    const hint = centreHint([inner(1, 1)])!
    for (const locale of ['id', 'ja'] as const) expect(localizeExperimentText(hint, locale)).not.toBe(hint)
  })
})
