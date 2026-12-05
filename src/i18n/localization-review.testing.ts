/**
 * Shared by the runtime and interactive localization audits: what counts as
 * English left on a translated page, and the few unchanged strings a person has
 * reviewed. Anything else the audits find fails them.
 */
import type { Locale } from './locales'

type TranslatedLocale = Exclude<Locale, 'en'>

/** Names and file names that are the same in every language. */
const INTENTIONALLY_SHARED_COPY = new Set([
  'English',
  'Bahasa Indonesia',
  'Physica',
  'MIT License',
  'LEARNING_EFFECTIVENESS.md',
])

/**
 * A number with an SI or astronomical unit symbol (5 Gly, −63.1 min,
 * 73.5 ± 2.4 km/s/Mpc). Unit symbols are international, so these are data,
 * not prose. The number itself is checked by `number-output.test.ts`.
 */
const MEASUREMENT = /^[−-]?\d[\d.,\s]*(?:±\s*[\d.,]+\s*)?\s(?:Gly|Gyr|Mpc|km\/s\/Mpc|min|h)$/

export function isEnglishLike(value: string): boolean {
  if (INTENTIONALLY_SHARED_COPY.has(value)) return false
  // Resource filenames are identifiers, not prose.
  if (/^[A-Z0-9_-]+(?:\.[A-Z0-9_-]+)+$/.test(value)) return false
  if (MEASUREMENT.test(value)) return false
  const words = value.match(/[A-Za-z]{3,}/g) ?? []
  if (words.length === 0 || value.length < 5) return false
  if (/^https?:\/\//i.test(value)) return false
  if (/^[A-Z\d\s._:+\/()–—-]+$/.test(value)) return false
  return true
}

type ReviewedCopy = {
  readonly text: string
  readonly locales: readonly TranslatedLocale[]
  readonly why: 'notation' | 'same word' | 'formula words: to become symbols'
}

/**
 * Unchanged strings a person has looked at. Keep this list short: add an entry
 * only for text that is right as it is, or for a gap someone has decided to
 * leave for now, and say which.
 *
 * The formula words are subscripts and labels written in English inside TeX
 * (`r_{\text{emit}}`, `a_{\rm hover}`). The family has decided that formulas
 * hold symbols, not words (docs/product/FAMILY.md, principle 6). Until these
 * formulas are changed they are listed here, so that no new English can join them
 * unnoticed.
 */
export const REVIEWED_UNCHANGED_COPY: readonly ReviewedCopy[] = [
  { text: 'artanh', locales: ['id', 'ja'], why: 'notation' },
  // "Momentum" is also the Indonesian word.
  { text: 'Momentum', locales: ['id'], why: 'same word' },
  // A numerical problem's given values; F_motor is its symbol for the motor's force.
  { text: 'm = 10 kg; vᵢ = 2 m/s; Fmotor = 50 N; fₖ = 10 N; d = 4 m', locales: ['id', 'ja'], why: 'formula words: to become symbols' },
  ...['space', 'spatial part', 'emitted', 'received', 'receive', 'hover', 'Newton', 'total', 'period', 'per metre'].map(
    (text) => ({ text, locales: ['id', 'ja'] as const, why: 'formula words: to become symbols' as const }),
  ),
]

export function isReviewed(text: string, locale: TranslatedLocale): boolean {
  return REVIEWED_UNCHANGED_COPY.some((entry) => entry.text === text && entry.locales.includes(locale))
}
