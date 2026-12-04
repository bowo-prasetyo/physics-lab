import type { Locale } from '@/i18n/locales'

/**
 * Physica's sister apps, Glass Qubit and Quantica (docs/product/FAMILY.md).
 * Links to them are plain: no tracking parameters. Glass Qubit reads the
 * learner's language from its link, so the page opens in the language they are
 * already reading; Quantica reads none (it uses the learner's saved or browser
 * language), so its link has no parameter.
 */
export const SISTER_APP_NAME = 'Glass Qubit'
const SISTER_APP_URL = 'https://bowo-prasetyo.github.io/quantum-lab/'

export const QUANTICA_NAME = 'Quantica'
export const QUANTICA_URL = 'https://bowo-prasetyo.github.io/quantum-mechanics/'

/** Glass Qubit's start page, or one of its lessons, in the given language. */
export function sisterAppUrl(locale: Locale, lessonId?: string): string {
  return `${SISTER_APP_URL}?lang=${locale}${lessonId ? `#/lessons/${lessonId}` : ''}`
}
