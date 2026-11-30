/**
 * Gravitational collapse of a ball of pressureless dust that starts at rest:
 * the Oppenheimer–Snyder model (1939). Outside the ball spacetime is
 * Schwarzschild (Birkhoff's theorem), so the ball's surface follows a radial
 * geodesic that starts at rest at radius R. In units G = c = 1, with mass M
 * (closed forms as in Misner, Thorne and Wheeler, §31.10 and §32.4):
 *
 *   r = (R/2)(1 + cos η),   τ = √(R³/8M) (η + sin η),            0 ≤ η ≤ π
 *   t = 2M ln|(k + tan(η/2)) / (k − tan(η/2))| + 2M k [η + (R/4M)(η + sin η)],  k = √(R/2M − 1)
 *
 * τ is the time on a clock riding on the surface; t is Schwarzschild time,
 * the time of distant clocks. The surface crosses the horizon r = 2M at
 * tan(η/2) = k, where t → ∞, and reaches r = 0 at η = π, after a proper time
 * π√(R³/8M): exactly the Newtonian free-fall time of a point mass.
 *
 * A distant telescope sees light the surface sends radially outward. It
 * arrives at retarded time u = t − r*, with r* = r + 2M ln(r/2M − 1), up to a
 * constant. The received light is stretched by
 *
 *   1 + z = du/dτ = (E + √(E² − 1 + 2M/r)) / (1 − 2M/r),   E = √(1 − 2M/R),
 *
 * which grows without limit as the surface nears the horizon: the image slows,
 * reddens and appears to freeze there, while the surface clock goes on.
 *
 * Lengths here are in Schwarzschild radii r_s = 2M and times in r_s/c.
 */

function validateStart(start: number) {
  if (!(Number.isFinite(start) && start > 1)) throw new RangeError('the starting radius must be outside the horizon (more than 1 rₛ)')
}

/** Parameter η at which the surface crosses the horizon: tan(η/2) = √(R/r_s − 1). */
export function collapseHorizonParameter(start: number): number {
  validateStart(start)
  return 2 * Math.atan(Math.sqrt(start - 1))
}

/** Surface radius (r_s) at parameter η. */
export function collapseRadius(start: number, eta: number): number {
  validateStart(start)
  return (start / 2) * (1 + Math.cos(eta))
}

/** Time on the surface clock (r_s/c) at parameter η, from the start of the collapse. */
export function collapseProperTime(start: number, eta: number): number {
  validateStart(start)
  // √(R³/8M) with M = 1/2 in units r_s = 1 is √(R³/4), and τ is in r_s/c.
  return Math.sqrt(start ** 3 / 4) * (eta + Math.sin(eta))
}

/** Surface-clock time (r_s/c) to reach the centre: (π/2)√(R³/r_s), the Newtonian free-fall time of a point mass. */
export function collapseTimeToCentre(start: number): number {
  return collapseProperTime(start, Math.PI)
}

/** Surface-clock time (r_s/c) to reach the horizon. */
export function collapseTimeToHorizon(start: number): number {
  return collapseProperTime(start, collapseHorizonParameter(start))
}

/** Newtonian free-fall time (r_s/c) from rest at R to the centre of a point mass: (π/2)√(R³/(2GM)). */
export function newtonianFreeFallTime(start: number): number {
  validateStart(start)
  // 2GM = r_s c², so √(R³/(2GM)) = √(R³/r_s)/c.
  return (Math.PI / 2) * Math.sqrt(start ** 3)
}

/** Schwarzschild (distant-clock) time (r_s/c) at parameter η, before the horizon. */
export function collapseCoordinateTime(start: number, eta: number): number {
  validateStart(start)
  const k = Math.sqrt(start - 1)
  const half = Math.tan(eta / 2)
  if (!(half < k)) throw new RangeError('the surface has reached the horizon: distant time is infinite')
  // In units r_s = 1, 2M = 1 and R/4M = R/2.
  return Math.log((k + half) / (k - half)) + k * (eta + (start / 2) * (eta + Math.sin(eta)))
}

/** Arrival time (r_s/c) at a distant telescope of light sent outward from the surface at η, measured from the light sent at the start. */
export function collapseArrivalTime(start: number, eta: number): number {
  const tortoise = (r: number) => r + Math.log(r - 1)
  const u = (e: number) => collapseCoordinateTime(start, e) - tortoise(collapseRadius(start, e))
  return u(eta) - u(0)
}

/** Stretch 1 + z of the light that reaches a distant telescope from the surface at η, before the horizon. */
export function collapseRedshift(start: number, eta: number): number {
  validateStart(start)
  const r = collapseRadius(start, eta)
  if (!(r > 1)) throw new RangeError('the surface has reached the horizon: its light never escapes')
  const energy = Math.sqrt(1 - 1 / start)
  return (energy + Math.sqrt(Math.max(0, energy * energy - 1 + 1 / r))) / (1 - 1 / r)
}

/** What a distant telescope sees: the surface clock's reading (r_s/c) in the light arriving at time `arrival` (r_s/c). */
export function collapseReadingSeenAt(start: number, arrival: number): number {
  validateStart(start)
  if (!(Number.isFinite(arrival) && arrival >= 0)) throw new RangeError('arrival time must be finite and not negative')
  let lo = 0
  let hi = collapseHorizonParameter(start)
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (mid === lo || mid === hi) break
    if (collapseArrivalTime(start, mid) < arrival) lo = mid
    else hi = mid
  }
  return collapseProperTime(start, (lo + hi) / 2)
}
