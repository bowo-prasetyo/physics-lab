/**
 * A spinning black hole: closed-form results of the Kerr solution of
 * Einstein's field equations (Kerr 1963), in the equatorial plane.
 *
 * Lengths are in Schwarzschild radii of the same mass, r_s = 2GM/c², to match
 * the Geodesic Motion Lab. The spin is the dimensionless χ = cJ/(GM²), from 0
 * (no spin: Schwarzschild) to 1 (the maximum a black hole with a horizon can
 * have). In units of GM/c² (half a Schwarzschild radius):
 *
 *   horizon        r₊ = 1 + √(1 − χ²)
 *   ergosphere     r = 2 at the equator, whatever the spin
 *   innermost stable circular orbit (Bardeen, Press and Teukolsky 1972)
 *                  r = 3 + Z₂ ∓ √((3 − Z₁)(3 + Z₁ + 2Z₂)),
 *                  Z₁ = 1 + (1 − χ²)^⅓ [(1 + χ)^⅓ + (1 − χ)^⅓], Z₂ = √(3χ² + Z₁²),
 *                  minus for an orbit with the spin (prograde), plus against it (retrograde).
 *
 * At χ = 0 these give the Schwarzschild values (horizon 1 r_s, innermost
 * stable orbit 3 r_s); at χ = 1, a horizon of ½ r_s and innermost orbits of
 * ½ r_s with the spin and 4.5 r_s against it.
 */

function validateSpin(spin: number): void {
  if (!(Number.isFinite(spin) && spin >= 0 && spin <= 1)) throw new RangeError('spin must be between 0 and 1')
}

/** Horizon radius of a black hole with spin χ, in Schwarzschild radii of the same mass. */
export function kerrHorizonRadius(spin: number): number {
  validateSpin(spin)
  return (1 + Math.sqrt(1 - spin * spin)) / 2
}

/** Outer edge of the ergosphere in the equatorial plane, in Schwarzschild radii: 1, whatever the spin. */
export function kerrErgosphereEquatorialRadius(spin: number): number {
  validateSpin(spin)
  return 1
}

/** Innermost stable circular orbit in the equatorial plane, in Schwarzschild radii. */
export function kerrIscoRadius(spin: number, direction: 'prograde' | 'retrograde'): number {
  validateSpin(spin)
  const z1 = 1 + Math.cbrt(1 - spin * spin) * (Math.cbrt(1 + spin) + Math.cbrt(1 - spin))
  const z2 = Math.sqrt(3 * spin * spin + z1 * z1)
  const root = Math.sqrt(Math.max(0, (3 - z1) * (3 + z1 + 2 * z2)))
  return (3 + z2 + (direction === 'prograde' ? -root : root)) / 2
}
