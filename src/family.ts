import type { Locale } from '@/i18n/locales'

/**
 * Physica's sister app, Glass Qubit (docs/product/FAMILY.md). Links to it are
 * plain: no tracking parameters. The only parameter is the learner's
 * language, so the page opens in the language they are already reading.
 */
export const SISTER_APP_NAME = 'Glass Qubit'
const SISTER_APP_URL = 'https://bowo-prasetyo.github.io/quantum-lab/'

/** Glass Qubit's start page, or one of its lessons, in the given language. */
export function sisterAppUrl(locale: Locale, lessonId?: string): string {
  return `${SISTER_APP_URL}?lang=${locale}${lessonId ? `#/lessons/${lessonId}` : ''}`
}
