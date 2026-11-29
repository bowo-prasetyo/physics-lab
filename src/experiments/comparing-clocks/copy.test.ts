import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { COMPARING_CLOCKS_STRINGS, localizeComparingClocksText } from './copy'
import { PREDICTIONS } from './predictions'

/** Every string the page passes through tx() (including both sides of a choice), its label maps, and every hint. */
function pageStrings(): string[] {
  const view = readFileSync(join(__dirname, 'ComparingClocksView.vue'), 'utf8')
  const predictions = readFileSync(join(__dirname, 'predictions.ts'), 'utf8')
  const quoted = (text: string) => [...text.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]!)
  const calls = [...view.matchAll(/tx\(((?:'(?:[^'\\]|\\.)*'|[^()'])*)\)/g)].flatMap((m) => quoted(m[1]!))
  const maps = ['CLOCK_NAMES', 'DURATION_TEXT', 'MODE_TEXT'].flatMap((name) => {
    const start = view.indexOf(`const ${name}`)
    return [...view.slice(start, view.indexOf('}', start)).matchAll(/:\s*'([^']*)'/g)].map((m) => m[1]!)
  })
  return [...calls, ...maps, ...[...predictions.matchAll(/return '([^']*)'/g)].map((m) => m[1]!)].filter((s) => s.length > 0)
}

describe('Comparing clocks translations', () => {
  it('translates every string on the page into Indonesian and Japanese, with no stale entries', () => {
    const strings = new Set(pageStrings())
    expect(strings.size).toBeGreaterThan(60)
    expect([...strings].filter((s) => !COMPARING_CLOCKS_STRINGS.includes(s))).toEqual([])
    expect(COMPARING_CLOCKS_STRINGS.filter((s) => !strings.has(s))).toEqual([])
    for (const s of strings) {
      expect(localizeComparingClocksText(s, 'id'), s).not.toBe(s)
      expect(localizeComparingClocksText(s, 'ja'), s).not.toBe(s)
    }
  })

  it('gives a hint for every prediction', () => {
    for (const p of PREDICTIONS) expect(p.hint, p.id).toBeTypeOf('function')
  })
})
