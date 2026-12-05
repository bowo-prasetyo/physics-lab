import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Formulas hold symbols, not words (docs/product/FAMILY.md, principle 6): a
 * formula reads the same in every language, and translated text beside it says
 * what each symbol means. This test reads every TeX formula in the source and
 * fails on a word in a text command (`\text{…}`, `\rm …`, `\mathrm{…}`,
 * `\operatorname{…}`…) that is not on the lists below. A single letter is a
 * symbol and always allowed.
 *
 * The family rule asks each app to keep the list of abbreviations it uses.
 * Add to these lists only what Indonesian and Japanese texts also write
 * unchanged; anything else becomes a symbol defined in translated text, or
 * moves into that text.
 */
const UNIT_SYMBOLS = new Set(['mm', 'cm', 'km', 'ms', 'kg', 'Hz', 'eV', 'nm', 'Gly', 'Gyr', 'min'])
/** Standard abbreviations: general relativity, the innermost stable circular orbit. */
const ABBREVIATIONS = new Set(['GR', 'isco'])
/** Named mathematical functions and operators. */
const OPERATORS = new Set(['artanh', 'diag', 'AGM'])

const SRC = __dirname
const TEXT_COMMAND = /\\{1,2}(?:text|textrm|textit|textbf|textsf|mbox|mathrm|mathit|mathsf|mathbf|operatorname|rm|it|bf)\b\s*(?:\{([^{}]*)\}|([A-Za-z]+))/g

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.(vue|ts)$/.test(name) && !/\.test(ing)?\.ts$/.test(name) ? [path] : []
  })
}

/** Words in a text command's argument; `${…}` is filled in at run time and checked where it is built. */
function words(argument: string): string[] {
  return argument.replace(/\$\{[^}]*$/, '').replace(/\$\d/g, '').match(/[A-Za-z]{2,}/g) ?? []
}

function formulaWords(): Array<{ file: string; word: string }> {
  return sourceFiles(SRC).flatMap((path) => {
    const source = readFileSync(path, 'utf8')
    return [...source.matchAll(TEXT_COMMAND)].flatMap((match) =>
      words(match[1] ?? match[2] ?? '').map((word) => ({ file: relative(SRC, path), word })),
    )
  })
}

describe('formula notation', () => {
  it('finds the formulas it checks', () => {
    // Units in text commands occur in many formulas; finding none would mean the pattern broke.
    expect(formulaWords().filter(({ word }) => UNIT_SYMBOLS.has(word)).length).toBeGreaterThan(5)
  })

  it('writes symbols, not words, in every formula', () => {
    const allowed = (word: string) => UNIT_SYMBOLS.has(word) || ABBREVIATIONS.has(word) || OPERATORS.has(word)
    const offending = formulaWords()
      .filter(({ word }) => !allowed(word))
      .map(({ file, word }) => `${file}: ${word}`)
    expect(offending).toEqual([])
  })
})
