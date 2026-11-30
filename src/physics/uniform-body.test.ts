import { describe, expect, it } from 'vitest'
import { BODIES, G, SECONDS_PER_DAY, enclosedMassFraction, schwarzschildRadius, staticClockDeficit, uniformBodyClockDeficit, uniformBodyGravity } from './gravity'

const earth = BODIES.find((b) => b.id === 'earth')!
const neutron = BODIES.find((b) => b.id === 'neutron-star')!
const C2 = 299_792_458 ** 2

describe('clocks inside and outside a uniform body (interior and exterior Schwarzschild solutions)', () => {
  it('matches the exterior solution at the surface and outside, whatever the radius', () => {
    expect(uniformBodyClockDeficit(earth.mass, earth.radius, earth.radius)).toBeCloseTo(staticClockDeficit(earth.mass, earth.radius), 20)
    const r = 1.5 * earth.radius
    // Outside, only the total mass matters: squeezing the body leaves the rate unchanged (Birkhoff's theorem).
    expect(uniformBodyClockDeficit(earth.mass, 0.5 * earth.radius, r)).toBe(uniformBodyClockDeficit(earth.mass, earth.radius, r))
    // Continuity just inside the surface.
    expect(uniformBodyClockDeficit(earth.mass, earth.radius, earth.radius * (1 - 1e-9))).toBeCloseTo(staticClockDeficit(earth.mass, earth.radius), 17)
  })

  it('reduces to the Newtonian potential inside a weak-field body: GM(3R² − r²)/(2R³c²)', () => {
    for (const f of [0, 0.3, 0.7, 1]) {
      const r = f * earth.radius
      const newtonian = (G * earth.mass * (3 * earth.radius ** 2 - r ** 2)) / (2 * earth.radius ** 3 * C2)
      expect(uniformBodyClockDeficit(earth.mass, earth.radius, r) / newtonian).toBeCloseTo(1, 8)
    }
  })

  it('puts the centre clock deepest: 1.5 times the surface slowdown, about 30 μs a day behind the surface for a uniform Earth', () => {
    const centre = uniformBodyClockDeficit(earth.mass, earth.radius, 0)
    const surface = uniformBodyClockDeficit(earth.mass, earth.radius, earth.radius)
    expect(centre / surface).toBeCloseTo(1.5, 8)
    expect((centre - surface) * SECONDS_PER_DAY * 1e6).toBeCloseTo(30.1, 1)
    expect(uniformBodyGravity(earth.mass, earth.radius, 0)).toBe(0)
    expect(uniformBodyGravity(earth.mass, earth.radius, earth.radius)).toBeCloseTo(9.82, 2)
  })

  it('stays exact in strong gravity: a neutron star’s centre clock, checked against the closed form', () => {
    const rs = schwarzschildRadius(neutron.mass)
    const exact = 1 - (1.5 * Math.sqrt(1 - rs / neutron.radius) - 0.5)
    expect(uniformBodyClockDeficit(neutron.mass, neutron.radius, 0)).toBeCloseTo(exact, 14)
  })

  it('reports the enclosed mass and rejects bodies inside Buchdahl’s limit', () => {
    expect(enclosedMassFraction(2, 1)).toBeCloseTo(0.125, 15)
    expect(enclosedMassFraction(2, 3)).toBe(1)
    expect(() => uniformBodyClockDeficit(earth.mass, schwarzschildRadius(earth.mass), 0)).toThrow(RangeError)
    expect(() => uniformBodyClockDeficit(earth.mass, earth.radius, -1)).toThrow(RangeError)
  })
})
