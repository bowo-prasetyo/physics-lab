import { describe, expect, it } from 'vitest'
import { LEVELS } from '@/levels'
import { STANDARD_FRAME, vec3, vectorInFrame, type Vec3 } from '@/physics'
import { localizeExperimentText } from '@/i18n/experiment-ui'
import {
  PREDICTIONS,
  diagonalHint,
  observedDiagonal,
  observedRotation,
  observedRoundTrip,
  observedShift,
  observedTriangle,
  rotationHint,
  roundTripHint,
  shiftHint,
} from './predictions'
import { PRESETS, type JourneySnapshot } from './useDisplacement3D'

const snap = (over: Partial<JourneySnapshot> & { displacement?: Vec3 }): JourneySnapshot => ({
  moves: 3,
  displacement: vec3(3, 4, 0),
  distance: 7,
  frame: STANDARD_FRAME,
  ...over,
})

describe('observation tests', () => {
  it('round trip: three or more moves, back at the start', () => {
    expect(observedRoundTrip([snap({ moves: 4, displacement: vec3(), distance: 14 })])).toBe(true)
    expect(observedRoundTrip([snap({ moves: 2, displacement: vec3(), distance: 6 })])).toBe(false)
    expect(observedRoundTrip([snap({})])).toBe(false)
    expect(roundTripHint([snap({})])).toMatch(/Round trip/)
  })

  it('diagonal: components 3, 4 and 12 in any order or sign', () => {
    expect(observedDiagonal([snap({ displacement: vec3(3, 4, 12) })])).toBe(true)
    expect(observedDiagonal([snap({ displacement: vec3(-12, 3, -4) })])).toBe(true)
    expect(observedDiagonal([snap({ displacement: vec3(3, 4, 11) })])).toBe(false)
    expect(diagonalHint([snap({})])).toMatch(/12 m along z/)
  })

  it('shift and rotation need a non-zero displacement seen in the changed frame', () => {
    const moved = { ...STANDARD_FRAME, origin: vec3(2, 0, 0) }
    const turned = { ...STANDARD_FRAME, yawDeg: 30 }
    expect(observedShift([snap({ frame: moved })])).toBe(true)
    expect(observedShift([snap({ frame: moved, displacement: vec3() })])).toBe(false)
    expect(observedRotation([snap({ frame: turned })])).toBe(true)
    expect(observedRotation([snap({ frame: moved })])).toBe(false)
    expect(shiftHint([snap({ frame: moved, displacement: vec3() })])).toMatch(/Make a journey/)
    expect(rotationHint([snap({})])).toMatch(/turn the second/)
  })

  it('triangle: two or more moves with distance clearly above |Δr|', () => {
    expect(observedTriangle([snap({ moves: 2, displacement: vec3(3, 4, 0), distance: 7 })])).toBe(true)
    expect(observedTriangle([snap({ moves: 2, displacement: vec3(7, 0, 0), distance: 7 })])).toBe(false)
  })

  it('the presets are what their names say', () => {
    const [round, diagonal] = PRESETS
    expect(observedRoundTrip([snap({ moves: (round?.points.length ?? 0) - 1, displacement: vec3(), distance: 1 })])).toBe(true)
    const end = diagonal?.points.at(-1)
    expect(end).toEqual(vec3(3, 4, 12))
  })

  it('every level adds at least one prediction, ids are unique, answers exist', () => {
    for (const level of LEVELS) expect(PREDICTIONS.some((p) => p.minLevel === level.id)).toBe(true)
    expect(new Set(PREDICTIONS.map((p) => p.id)).size).toBe(PREDICTIONS.length)
    for (const p of PREDICTIONS) expect(p.options.map((o) => o.id)).toContain(p.correct)
  })
})

describe('2D components and turned axes', () => {
  it('flat: a journey in the x–y plane with components 4 m and 3 m; its size is 5 m, not 7', async () => {
    const { observedFlat, flatHint } = await import('./predictions')
    expect(observedFlat([snap({ displacement: vec3(4, 3, 0) })])).toBe(true)
    expect(observedFlat([snap({ displacement: vec3(-3, 4, 0) })])).toBe(true)
    expect(observedFlat([snap({ displacement: vec3(4, 3, 1) })])).toBe(false)
    expect(observedFlat([snap({ displacement: vec3(4, 0, 3) })])).toBe(false)
    expect(Math.hypot(4, 3)).toBe(5)
    const preset = PRESETS.find((p) => p.id === 'flat')!
    expect(observedFlat([snap({ displacement: preset.points.at(-1)! })])).toBe(true)
    const hint = flatHint([snap({ displacement: vec3(1, 0, 0) })])!
    for (const locale of ['id', 'ja'] as const) expect(localizeExperimentText(hint, locale)).not.toBe(hint)
  })

  it('turned components: 4 m along x seen in axes turned +30° about z is (3.46, −2.00), checked against the engine', async () => {
    const { observedTurnedComponents, turnedComponentsHint } = await import('./predictions')
    const turned = { ...STANDARD_FRAME, yawDeg: 30 }
    expect(observedTurnedComponents([snap({ displacement: vec3(4, 0, 0), frame: turned })])).toBe(true)
    expect(observedTurnedComponents([snap({ displacement: vec3(4, 0, 0), frame: { ...turned, yawDeg: -30 } })])).toBe(false)
    expect(observedTurnedComponents([snap({ displacement: vec3(4, 0, 0), frame: { ...turned, pitchDeg: 10 } })])).toBe(false)
    expect(observedTurnedComponents([snap({ displacement: vec3(3, 0, 0), frame: turned })])).toBe(false)
    const primed = vectorInFrame(vec3(4, 0, 0), turned)
    expect(primed.x).toBeCloseTo(3.464, 3)
    expect(primed.y).toBeCloseTo(-2, 12)
    expect(Math.hypot(primed.x, primed.y, primed.z)).toBeCloseTo(4, 12)
    expect(turnedComponentsHint([snap({ displacement: vec3(1, 1, 0) })])).toMatch(/4 m east only/)
    expect(turnedComponentsHint([snap({ displacement: vec3(4, 0, 0) })])).toMatch(/\+30°/)
    for (const hint of [turnedComponentsHint([snap({ displacement: vec3(1, 1, 0) })])!, turnedComponentsHint([snap({ displacement: vec3(4, 0, 0) })])!])
      for (const locale of ['id', 'ja'] as const) expect(localizeExperimentText(hint, locale)).not.toBe(hint)
  })
})
