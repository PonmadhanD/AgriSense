/**
 * Helpers for localising values that come from the API or mock dataset.
 *
 * UI chrome is translated with `t()` from the language provider. These helpers
 * cover data values: crop names, soil-quality classes, units, day labels and
 * values that are keyed in `translations.ta.data`.
 */

export const valueLabel = (t, group, value) => {
  if (value === null || value === undefined || value === '') return value
  const key = `${group}.${value}`
  const translated = t(key)
  return translated === key ? value : translated
}

export const qualityLabel = (t, value) => valueLabel(t, 'quality', value)
export const waterLabel = (t, value) => valueLabel(t, 'water', value)
export const seasonLabel = (t, value) => valueLabel(t, 'seasons', value)
export const cropLabel = (t, value) => valueLabel(t, 'cropNames', value)
export const nutrientLabel = (t, value) => valueLabel(t, 'nutrients', value)

const WEEKDAYS_TA = {
  Mon: 'திங்கள்',
  Tue: 'செவ்வாய்',
  Wed: 'புதன்',
  Thu: 'வியாழன்',
  Fri: 'வெள்ளி',
  Sat: 'சனி',
  Sun: 'ஞாயிறு',
}

const MONTHS_TA = {
  Jan: 'ஜன.',
  Feb: 'பிப்.',
  Mar: 'மார்.',
  Apr: 'ஏப்.',
  May: 'மே',
  Jun: 'ஜூன்',
  Jul: 'ஜூலை',
  Aug: 'ஆக.',
  Sep: 'செப்.',
  Oct: 'அக்.',
  Nov: 'நவ.',
  Dec: 'டிச.',
}

/** Translate an axis label such as "08 Nov" or "Wed 25 Nov". */
export const localizeDayLabel = (label, language) => {
  if (language !== 'ta' || typeof label !== 'string') return label
  return label
    .replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, (match) => WEEKDAYS_TA[match] ?? match)
    .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (match) => MONTHS_TA[match] ?? match)
}

/** Translate units that read as words, while leaving scientific symbols alone. */
export const localizeUnits = (value, language) => {
  if (language !== 'ta' || typeof value !== 'string') return value
  return value
    .replace(/kg\/ha/g, 'கிலோ/ஹெக்டேர்')
    .replace(/t\/ha/g, 'டன்/ஹெக்டேர்')
    .replace(/\bha\b/g, 'ஹெக்டேர்')
    .replace(/\bdays\b/g, 'நாட்கள்')
    .replace(/\bmin\b/g, 'நிமிடங்கள்')
    .replace(/\bL\b/g, 'லி')
}
