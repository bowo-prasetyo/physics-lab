import { describe, expect, it } from 'vitest'
import {
  BODIES,
  PLANETS,
  calculateForceLab,
  dragConstant,
  exactPeriod,
  exactRange,
  directionAngles,
  gamma,
  redshift,
  simulateFlight,
  smallAnglePeriod,
  specificEnergy,
  staticClockDeficit,
  vec3,
  workOnForceLabBlock,
  type ForceLabInput,
} from '@/physics'
import { localizeExperimentText } from '@/i18n/experiment-ui'
import { localizeForceLabText } from './force-lab/copy'
import * as displacement from './displacement3d/predictions'
import * as pendulum from './pendulum/predictions'
import * as projectile from './projectile/predictions'
import * as force from './force-lab/predictions'
import * as twoPerspectives from './two-perspectives/predictions'
import * as gravity from './gravity-clocks/predictions'
import * as space from './evolving-space/predictions'
import { STANDARD_FRAME } from '@/physics'
import type { JourneySnapshot } from './displacement3d/useDisplacement3D'
import type { PeriodMeasurement } from './pendulum/usePendulum'
import type { Throw } from './projectile/useProjectile'
import type { GravityRun } from './gravity-clocks/useGravityClocks'
import type { SpaceRecord, SpaceSnapshot } from './evolving-space/useEvolvingSpace'

/**
 * Predictions added so that every learning outcome in the vision has one
 * (docs/product/OUTCOME_MAP.md). Each test builds runs the learner could make,
 * checks that only the decisive run reveals the explanation, and checks the
 * numbers the explanation quotes against the physics engine.
 */

const g = PLANETS.find((p) => p.id === 'earth')!.g

/** Every hint a prediction can give must be translated, or the learner reads English. */
function expectTranslated(hint: string | null, localize: (text: string, locale: 'id' | 'ja') => string | undefined = localizeExperimentText) {
  expect(hint).not.toBeNull()
  for (const locale of ['id', 'ja'] as const) expect(localize(hint as string, locale), `${locale}: ${hint}`).not.toBe(hint)
}

describe('1.5 · the angle with an axis from the dot product', () => {
  const snap = (x: number, y: number, z: number): JourneySnapshot => ({ moves: 3, displacement: vec3(x, y, z), distance: x + y + z, frame: STANDARD_FRAME })

  it('needs 12 m along z with 3 m and 4 m across', () => {
    expect(displacement.observedAngleWithZ([snap(3, 4, 12)])).toBe(true)
    expect(displacement.observedAngleWithZ([snap(-4, 3, 12)])).toBe(true)
    expect(displacement.observedAngleWithZ([snap(12, 4, 3)])).toBe(false)
    expect(displacement.observedAngleWithZ([snap(3, 4, -12)])).toBe(false)
    expectTranslated(displacement.angleWithZHint([snap(12, 4, 3)]))
    expectTranslated(displacement.angleWithZHint([snap(1, 0, 0)]))
  })

  it('the readout gives about 23°, and the wrong options are the complement and the distance slip', () => {
    const angles = directionAngles(vec3(3, 4, 12))!
    expect(angles[2]).toBeCloseTo(22.62, 2)
    expect(90 - angles[2]).toBeCloseTo(67.38, 2)
    expect((Math.acos(12 / 19) * 180) / Math.PI).toBeCloseTo(50.8, 1)
  })
})

describe('2.2 and 2.4 · frequency and the small-swing limit', () => {
  const m = (over: Partial<PeriodMeasurement>): PeriodMeasurement => ({ length: 0.5, mass: 1, amplitude: 10, planet: 'earth', period: 1.42, ...over })

  it('frequency is tested by the same 4 : 1 lengths as the period, and halves', () => {
    const card = pendulum.PREDICTIONS.find((p) => p.id === 'frequency')!
    expect(card.observed([m({ length: 0.5 }), m({ length: 2 })])).toBe(true)
    expect(1 / smallAnglePeriod(2, g) / (1 / smallAnglePeriod(0.5, g))).toBeCloseTo(0.5, 12)
  })

  it('the small-swing limit needs about 20–25° and 40° or more on the same pendulum', () => {
    expect(pendulum.observedSmallAngleLimit([m({ amplitude: 22 }), m({ amplitude: 45 })])).toBe(true)
    expect(pendulum.observedSmallAngleLimit([m({ amplitude: 22 }), m({ amplitude: 45, length: 1 })])).toBe(false)
    expect(pendulum.observedSmallAngleLimit([m({ amplitude: 10 }), m({ amplitude: 45 })])).toBe(false)
    expectTranslated(pendulum.smallAngleLimitHint([m({ amplitude: 22 })]))
    expectTranslated(pendulum.smallAngleLimitHint([m({ amplitude: 5 })]))
  })

  it('the formula is within 1% up to about 23°, and about 3% out at 40°', () => {
    const error = (deg: number) => exactPeriod(1, g, (deg * Math.PI) / 180) / smallAnglePeriod(1, g) - 1
    expect(error(20)).toBeLessThan(0.01)
    expect(error(23)).toBeCloseTo(0.01, 3)
    expect(error(25)).toBeGreaterThan(0.01)
    expect(error(40)).toBeCloseTo(0.03, 2)
  })
})

describe('3.5 and 3.7 · launch speed, launch height and energy lost to air', () => {
  const t = (over: Partial<Throw>): Throw => ({
    speed: 10, angle: 30, height: 0, planet: 'earth', drag: false, frame: 'ground', trainSpeed: 0, companion: false, completed: true, range: 0, flightTime: 0, ...over,
  })
  const ranged = (over: Partial<Throw>): Throw => {
    const throwIt = t(over)
    return { ...throwIt, range: exactRange({ speed: throwIt.speed, angleDeg: throwIt.angle, height: throwIt.height, g, k: 0 }) }
  }

  it('double speed: same angle, exactly twice the speed, four times the range', () => {
    expect(projectile.observedDoubleSpeed([t({ speed: 10 }), t({ speed: 20 })])).toBe(true)
    expect(projectile.observedDoubleSpeed([t({ speed: 10 }), t({ speed: 20, angle: 40 })])).toBe(false)
    expect(projectile.observedDoubleSpeed([t({ speed: 10 }), t({ speed: 20, drag: true })])).toBe(false)
    expect(ranged({ speed: 20 }).range / ranged({ speed: 10 }).range).toBeCloseTo(4, 10)
    expectTranslated(projectile.doubleSpeedHint([t({ speed: 10 })]))
  })

  it('cliff: from 20 m at 15 m/s, 35° goes about 2 m further than 45°', () => {
    const high = ranged({ speed: 15, angle: 45, height: 20 })
    const low = ranged({ speed: 15, angle: 35, height: 20 })
    expect(low.range - high.range).toBeCloseTo(2.1, 1)
    expect(projectile.observedCliffAngle([high, low])).toBe(true)
    // From the ground 45° wins, so the same pair of angles shows nothing.
    expect(projectile.observedCliffAngle([ranged({ speed: 15, angle: 45 }), ranged({ speed: 15, angle: 35 })])).toBe(false)
    expectTranslated(projectile.cliffAngleHint([ranged({ speed: 15, angle: 45 })]))
    expectTranslated(projectile.cliffAngleHint([high]))
  })

  it('drag energy: a fast throw with air lands with less energy per kilogram', () => {
    expect(projectile.observedDragEnergy([t({ drag: true, speed: 25, angle: 45 })])).toBe(true)
    expect(projectile.observedDragEnergy([t({ drag: false, speed: 25, angle: 45 })])).toBe(false)
    expectTranslated(projectile.dragEnergyHint([t({ speed: 25 })]))
    const flight = simulateFlight({ speed: 25, angleDeg: 45, height: 0, g, k: dragConstant(1.225) })
    expect(specificEnergy(flight.at(-1)!, g)).toBeLessThan(specificEnergy(flight[0]!, g))
  })
})

describe('3.11 and 3.12 · net work and the drop in height', () => {
  const trial = (over: Partial<ForceLabInput>): force.ForceTrial => {
    const input: ForceLabInput = { scenario: 'horizontal', mass: 5, appliedForce: 30, staticFrictionCoefficient: 0.4, kineticFrictionCoefficient: 0.2, inclineAngle: 0, duration: 2, ...over }
    const r = calculateForceLab(input)
    return { ...input, frictionRegime: r.frictionRegime, frictionForce: r.frictionForce, normalForce: r.normalForce, netForce: r.netForce, acceleration: r.acceleration, displacement: r.displacement, frictionWork: workOnForceLabBlock(r, input.mass).friction }
  }

  it('net work: a pushed, sliding block against friction; ΔK is the push’s work plus friction’s', () => {
    expect(force.observedNetWork([trial({})])).toBe(true)
    expect(force.observedNetWork([trial({ appliedForce: 10 })])).toBe(false)
    expect(force.observedNetWork([trial({ kineticFrictionCoefficient: 0 })])).toBe(false)
    const input: ForceLabInput = { scenario: 'horizontal', mass: 5, appliedForce: 30, staticFrictionCoefficient: 0.4, kineticFrictionCoefficient: 0.2, inclineAngle: 0, duration: 2 }
    const w = workOnForceLabBlock(calculateForceLab(input), 5)
    expect(w.applied + w.friction).toBeCloseTo(w.finalKineticEnergy, 9)
    expect(w.applied).toBeGreaterThan(w.finalKineticEnergy)
    expectTranslated(force.netWorkHint([trial({ appliedForce: 10 })]), localizeForceLabText)
    expectTranslated(force.netWorkHint([trial({ kineticFrictionCoefficient: 0 })]), localizeForceLabText)
  })

  it('height drop: gravity’s work on a block sliding down is mg times the drop in height', () => {
    const input: ForceLabInput = { scenario: 'incline', mass: 5, appliedForce: 0, staticFrictionCoefficient: 0.2, kineticFrictionCoefficient: 0.1, inclineAngle: 30, duration: 2 }
    const r = calculateForceLab(input)
    const drop = -r.displacement * Math.sin(Math.PI / 6)
    expect(workOnForceLabBlock(r, 5).gravity).toBeCloseTo(5 * g * drop, 9)
    expect(force.observedHeightDrop([trial(input)])).toBe(true)
    expect(force.observedHeightDrop([trial({ ...input, appliedForce: 60 })])).toBe(false) // pushed up the slope
    expect(force.observedHeightDrop([trial({ ...input, staticFrictionCoefficient: 0.8, kineticFrictionCoefficient: 0.5 })])).toBe(false) // held
    expectTranslated(force.heightDropHint([trial({ ...input, appliedForce: 60 })]), localizeForceLabText)
    expectTranslated(force.heightDropHint([trial({ ...input, staticFrictionCoefficient: 0.8, kineticFrictionCoefficient: 0.5 })]), localizeForceLabText)
    expectTranslated(force.heightDropHint([trial({})]), localizeForceLabText)
  })
})

describe('4.7 · momentum near c', () => {
  const momentum = (beta: number) => ({ scenario: 'momentum' as const, beta })

  it('needs about 0.90c and 0.99c; the momentum more than triples', () => {
    expect(twoPerspectives.observedMomentumNearC([momentum(0.9), momentum(0.99)])).toBe(true)
    expect(twoPerspectives.observedMomentumNearC([momentum(0.5), momentum(0.99)])).toBe(false)
    expect(twoPerspectives.observedMomentumNearC([momentum(0.9), momentum(0.95)])).toBe(false)
    expect((gamma(0.99) * 0.99) / (gamma(0.9) * 0.9)).toBeCloseTo(3.4, 1)
    expect(gamma(0.9999) * 0.9999).toBeCloseTo(70.7, 1)
    for (const runs of [[momentum(0.99)], [momentum(0.9)], [{ scenario: 'light' as const, beta: 0.5 }]]) expectTranslated(twoPerspectives.momentumNearCHint(runs))
  })
})

describe('5.3 and 5.6 · what the exterior solution says, and what a measurement establishes', () => {
  const run = (over: Partial<GravityRun>): GravityRun => ({ mode: 'clocks', body: 'earth', altitudeA: 0, altitudeB: 8848, correction: true, tEnd: 2, ...over })

  it('compact star: surface clocks on the Sun and the white dwarf; the white dwarf’s is slowed over 100 times more', () => {
    expect(gravity.observedCompactStar([run({ body: 'sun', altitudeB: 1e6 }), run({ body: 'white-dwarf', altitudeB: 1e6 })])).toBe(true)
    expect(gravity.observedCompactStar([run({ body: 'sun', altitudeB: 1e6 })])).toBe(false)
    expect(gravity.observedCompactStar([run({ body: 'sun', altitudeA: 1000, altitudeB: 1e6 }), run({ body: 'white-dwarf', altitudeB: 1e6 })])).toBe(false)
    const sun = BODIES.find((b) => b.id === 'sun')!
    const dwarf = BODIES.find((b) => b.id === 'white-dwarf')!
    const ratio = staticClockDeficit(dwarf.mass, dwarf.radius) / staticClockDeficit(sun.mass, sun.radius)
    expect(ratio).toBeGreaterThan(100)
    expect(staticClockDeficit(sun.mass, sun.radius)).toBeCloseTo(2.1e-6, 7)
    expect(staticClockDeficit(dwarf.mass, dwarf.radius)).toBeCloseTo(2.6e-4, 5)
    for (const runs of [[run({ body: 'sun' })], [run({ body: 'white-dwarf' })], [run({})]]) expectTranslated(gravity.compactStarHint(runs))
  })

  it('established: two Earth clocks under a metre apart, run for a day', () => {
    expect(gravity.observedSmallHeight([run({ altitudeB: 0.33 })])).toBe(true)
    expect(gravity.observedSmallHeight([run({ altitudeB: 0.33, tEnd: 0.5 })])).toBe(false)
    expect(gravity.observedSmallHeight([run({ altitudeB: 22.5 })])).toBe(false)
    for (const runs of [[run({ altitudeB: 0.33, tEnd: 0.5 })], [run({})], [run({ body: 'sun' })]]) expectTranslated(gravity.smallHeightHint(runs))
    // gh/c² for 33 cm: about 4 parts in 10¹⁷, or about 3 ps per day.
    const shift = (g * 0.33) / 299792458 ** 2
    expect(shift).toBeCloseTo(3.6e-17, 18)
    expect(shift * 86400 * 1e12).toBeCloseTo(3.1, 1)
  })
})

describe('6.2 and 6.4 · redshift and three model histories', () => {
  const record = (snapshots: Partial<SpaceSnapshot>[]): SpaceRecord => ({ runs: [], snapshots: snapshots.map((s) => ({ model: 'our', t: 13.8, target: 10, ...s })) })
  const card = (id: string) => space.PREDICTIONS.find((p) => p.id === id)!

  it('redshift: looking at half today’s size, where z = 1', () => {
    const halfway = space.expansionOf('our').timeAt(0.5)
    expect(card('redshift').observed([record([{ t: halfway }])])).toBe(true)
    expect(card('redshift').observed([record([{ t: 13.8 }])])).toBe(false)
    expect(redshift(0.5)).toBeCloseTo(1, 12)
    expectTranslated(space.halfSizeHint(record([{ t: 13.8 }])))
  })

  it('three histories: matter and radiation back to their Big Bang, dark energy far back without one', () => {
    const lambda = space.expansionOf('lambda')
    const all = record([{ model: 'matter', t: 0 }, { model: 'radiation', t: 0 }, { model: 'lambda', t: lambda.tMin }])
    expect(card('three-histories').observed([all])).toBe(true)
    expect(card('three-histories').observed([record([{ model: 'matter', t: 0 }, { model: 'radiation', t: 0 }])])).toBe(false)
    expect(space.expansionOf('matter').tToday).toBeCloseTo(9.6, 1)
    expect(space.expansionOf('radiation').tToday).toBeCloseTo(7.2, 1)
    expect(lambda.hasBigBang).toBe(false)
    expect(lambda.scaleFactorAt(lambda.tMin)).toBeGreaterThan(0)
    for (const snapshots of [[{ model: 'our' as const }], [{ model: 'matter' as const, t: 0 }], [{ model: 'matter' as const, t: 0 }, { model: 'radiation' as const, t: 0 }]])
      expectTranslated(space.threeHistoriesHint(record(snapshots)))
  })
})
