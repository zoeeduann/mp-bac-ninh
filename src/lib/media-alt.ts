import type { Locale } from '@/lib/i18n'
import type { Media } from '@/payload-types'

/** The Vietnamese landing page sits outside the zh/en locale routes. */
type PageLocale = Locale | 'vi'

/** Placeholder alts written by tooling or seed data rather than describing the image. */
const GENERIC_ALT = /^活动横版封面$|主视觉$|\bhero image$/i
const CJK = /[\u3400-\u9fff]/
const HAS_LETTER = /\p{L}/u
/** Shorter than this is a label ("咖啡2", "11"), not a description. */
const MIN_ALT_LENGTH = 5

/**
 * True when a stored alt says less than the page's own name for the image
 * would: empty, numbers only, a short label, a tooling placeholder, or
 * Chinese text on an English or Vietnamese page.
 */
export function isWeakAlt(alt: string | null | undefined, locale?: PageLocale): boolean {
  const text = alt?.trim() ?? ''
  if (!text) return true
  if (!HAS_LETTER.test(text)) return true
  if ([...text].length < MIN_ALT_LENGTH) return true
  if (GENERIC_ALT.test(text)) return true
  if (locale && locale !== 'zh-CN' && CJK.test(text)) return true
  return false
}

/**
 * Alt text for a CMS image. Uses the image's own description when it has a
 * real one, otherwise `fallback` (the activity title, academy name, ...).
 * A weak description is still better than nothing when no fallback is given.
 */
export function mediaAlt(
  img: number | Media | null | undefined,
  fallback = '',
  locale?: PageLocale,
): string {
  const named = fallback.trim()
  if (!img || typeof img === 'number') return named
  const alt = img.alt?.trim() ?? ''
  if (isWeakAlt(alt, locale)) return named || alt
  return alt
}
