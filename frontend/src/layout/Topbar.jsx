import { Bell, Menu, Search } from 'lucide-react'
import { farm } from '../data/mock'
import LanguageSwitcher from '../components/ui/LanguageSwitcher'
import { useLanguage } from '../i18n/LanguageProvider'

export default function Topbar({ onMenu }) {
  const { t, td } = useLanguage()

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-surface text-ink-soft hover:bg-brand-50 lg:hidden"
          aria-label={t('topbar.openNavigation')}
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0">
          <p className="truncate text-[13.5px] font-bold tracking-tight text-ink">{td(farm.name)}</p>
          <p className="truncate text-[11.5px] text-ink-faint">
            {td(farm.location)} · {td(farm.season)}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="relative hidden md:block">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder={t('topbar.searchPlaceholder')}
              aria-label={t('topbar.searchPlaceholder')}
              className="h-9 w-56 rounded-lg border border-line bg-surface pl-9 pr-3 text-[13px] text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 lg:w-64"
            />
          </div>

          <span className="hidden items-center gap-1.5 rounded-full border border-[#C6E4D5] bg-[#E7F4ED] px-2.5 py-1 text-[11.5px] font-semibold text-[#146B45] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-good" aria-hidden="true" />
            {t('topbar.live')}
          </span>

          <LanguageSwitcher />

          <button
            type="button"
            className="relative grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-ink-muted hover:bg-brand-50 hover:text-brand-700"
            aria-label={t('topbar.notifications')}
          >
            <Bell size={17} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-bad" aria-hidden="true" />
          </button>

          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-[12px] font-bold text-brand-700">
            {farm.initials}
          </span>
        </div>
      </div>
    </header>
  )
}
