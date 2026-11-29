import { describe, expect, it } from 'vitest'
import { launchOrbit, EARTH_GM } from './circularOrbits'
import { exactRange, exactState } from './projectile'
import { fitHubbleConstant } from './observationalCosmology'

/** Independent analytic checks for numerical data consumed by learner-facing graphs. */
describe('graph data: independent physical invariants', () => {
  it('keeps the circular-orbit plot on the requested radius', () => {
    const radius=7_000_000
    const orbit=launchOrbit({gm:EARTH_GM,planetRadius:6_371_000,radius,speedFactor:1},radius*1.01,180)
    expect(orbit.outcome).toBe('circle')
    expect(orbit.points.length).toBeGreaterThan(100)
    for (const point of orbit.points) expect(Math.hypot(point.x,point.y)).toBeCloseTo(radius,5)
    expect(orbit.energy).toBeCloseTo(-EARTH_GM/(2*radius),7)
  })
  it('keeps elliptical orbit points on the conic defined by launch speed', () => {
    const radius=7_000_000, factor=1.1
    const orbit=launchOrbit({gm:EARTH_GM,planetRadius:6_371_000,radius,speedFactor:factor},radius*3,180)
    const p=radius*factor*factor
    for (const point of orbit.points) {
      const theta=Math.atan2(point.y,point.x)
      const expected=p/(1+(factor*factor-1)*Math.cos(theta))
      expect(Math.hypot(point.x,point.y)).toBeCloseTo(expected,5)
    }
  })
  it('matches the analytic vacuum projectile trajectory used by position graphs', () => {
    const parameters={speed:20,angleDeg:45,height:0,g:9.81,k:0}
    const state=exactState(parameters,1)
    expect(state.x).toBeCloseTo(14.1421356237,8)
    expect(state.y).toBeCloseTo(9.2371356237,8)
    expect(exactRange(parameters)).toBeCloseTo(400/9.81,8)
  })
  it('recovers the exact slope of a noiseless Hubble diagram', () => {
    const fit=fitHubbleConstant([{distance:10,speed:700},{distance:20,speed:1400},{distance:30,speed:2100},{distance:40,speed:2800}])
    expect(fit.h0).toBeCloseTo(70,12)
    expect(fit.standardError).toBeCloseTo(0,12)
  })
})
