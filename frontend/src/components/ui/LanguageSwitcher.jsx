import { ChevronDown, Globe2 } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageProvider'

/**
 * Compact language selector for the top navigation. The value is persisted by
 * the language provider, so a reload restores the last choice.
 */
export default function LanguageSwitcher({ className = '' }) {
  const { language, setLanguage, t } = useLanguage()

  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <Globe2
        size={14}
        className="pointer-events-none absolute left-2.5 text-ink-faint"
        aria-hidden="true"
      />
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        aria-label={t('topbar.language')}
        className="h-9 cursor-pointer appearance-none rounded-lg border border-line bg-surface pl-7 pr-7 text-[12px] font-semibold text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
      >
        <option value="en">English</option>
        <option value="ta">தமிழ்</option>
      </select>
      <ChevronDown
        size={13}
        className="pointer-events-none absolute right-2 text-ink-faint"
        aria-hidden="true"
      />
    </label>
  )
}
