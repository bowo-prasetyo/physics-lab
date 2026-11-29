import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { IMPLEMENTED_EXPERIMENTS } from './modules'

/** Keep the real-browser route suite in lockstep with the canonical experiment catalogue. */
describe('browser experiment route coverage', () => {
  it('includes every implemented experiment exactly once and in catalogue order', () => {
    const routes = JSON.parse(readFileSync(join(__dirname, '..', 'scripts', 'experiment-routes.json'), 'utf8')) as { path: string }[]
    expect(routes.map((route) => route.path)).toEqual(IMPLEMENTED_EXPERIMENTS.map((experiment) => experiment.path))
    expect(new Set(routes.map((route) => route.path)).size).toBe(routes.length)
    expect(routes).toHaveLength(15)
  })
})
