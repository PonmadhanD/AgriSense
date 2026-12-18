export const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

/** Position of a value inside a range, as a 0–100 percentage. */
export const positionInRange = (value, min, max) => {
  if (max === min) return 0
  return clamp(((value - min) / (max - min)) * 100, 0, 100)
}

/**
 * Classify a reading against its agronomic optimum.
 * Returns 'good' | 'warn' | 'bad', or 'unknown' when value is null.
 */
export const readingStatus = (value, optimal) => {
  if (value === null || value === undefined || Number.isNaN(value)) return 'unknown'
  const [low, high] = optimal
  if (value >= low && value <= high) return 'good'
  const span = high - low
  if (value >= low - span * 0.25 && value <= high + span * 0.25) return 'warn'
  return 'bad'
}

export const statusTone = {
  good: 'text-good',
  warn: 'text-warn',
  bad: 'text-bad',
  unknown: 'text-ink-faint',
}

export const statusBg = {
  good: 'bg-good',
  warn: 'bg-warn',
  bad: 'bg-bad',
  unknown: 'bg-ink-faint',
}

export const statusSoft = {
  good: 'bg-[#E7F4ED] text-[#146B45] border-[#C6E4D5]',
  warn: 'bg-[#FBF2E2] text-[#8A5A15] border-[#EDD9B4]',
  bad: 'bg-[#FAEBE7] text-[#8C3425] border-[#E9C9C1]',
  unknown: 'bg-canvas text-ink-muted border-line',
}

export const qualityTone = (quality) => {
  switch (quality) {
    case 'High':
      return 'good'
    case 'Medium':
      return 'warn'
    case 'Low':
      return 'bad'
    default:
      return 'unknown'
  }
}

/**
 * Chrome's ta-IN data leaves the AM/PM marker in Latin script. Swap it for the
 * Tamil equivalent so dates read fully in Tamil; other locales are untouched.
 */
const tamilDayPeriod = (value, locale) =>
  locale?.startsWith('ta')
    ? value.replace(/\b(AM|PM)\b/g, (match) => (match === 'AM' ? 'மு.ப.' : 'பி.ப.'))
    : value

export const formatDate = (iso, locale = 'en-IN') =>
  new Date(iso).toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

export const formatDateTime = (iso, locale = 'en-IN') =>
  tamilDayPeriod(
    new Date(iso).toLocaleString(locale, {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }),
    locale,
  )

export const compact = (n) =>
  new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
