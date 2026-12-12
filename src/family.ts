import type { Locale } from '@/i18n/locales'

/**
 * Physica's sister apps, Glass Qubit and Quantica (docs/product/FAMILY.md).
 * Links to them are plain: no tracking parameters, only the learner's
 * language. All three apps read `?lang=` (FAMILY.md, principle 6), so the
 * other app opens in the language the learner is already reading.
 */
export const SISTER_APP_NAME = 'Glass Qubit'
const SISTER_APP_URL = 'https://bowo-prasetyo.github.io/quantum-lab/'

export const QUANTICA_NAME = 'Quantica'
const QUANTICA_URL = 'https://bowo-prasetyo.github.io/quantum-mechanics/'

/** Quantica's start page, in the given language. */
export function quanticaUrl(locale: Locale): string {
  return `${QUANTICA_URL}?lang=${locale}`
}

/** Glass Qubit's start page, or one of its lessons, in the given language. */
export function sisterAppUrl(locale: Locale, lessonId?: string): string {
  return `${SISTER_APP_URL}?lang=${locale}${lessonId ? `#/lessons/${lessonId}` : ''}`
}

/**
 * Instruments, the page that lists all the product owner's apps
 * (docs/product/FAMILY.md, "How they connect"). Linked once, from the footer,
 * with no tracking or query parameters. The page has an address in each of
 * Physica's languages, so the link opens it in the learner's language.
 */
export const INSTRUMENTS_NAME = 'Instruments'
export const INSTRUMENTS_URL = 'https://bowo-prasetyo.github.io/projects/'

/** Where Instruments is in each language: a folder under its English address. */
const INSTRUMENTS_FOLDER: Record<Locale, string> = { en: '', id: 'id/', ja: 'ja/' }

/** Instruments, in the learner's language. */
export function instrumentsUrl(locale: Locale): string {
  return INSTRUMENTS_URL + INSTRUMENTS_FOLDER[locale]
}
