import { NavLink } from 'react-router-dom'
import { Leaf, Wifi, WifiOff, X } from 'lucide-react'
import cx from '../lib/cx'
import { farm } from '../data/mock'
import { navGroups } from './navItems'
import { useLanguage } from '../i18n/LanguageProvider'

export default function Sidebar({ open, onClose }) {
  const { t, td } = useLanguage()

  return (
    <>
      <div
        className={cx(
          'fixed inset-0 z-40 bg-ink/35 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col border-r border-line bg-surface transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label={t('sidebar.primaryNavigation')}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-5">
          <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-brand-600 text-white">
            <Leaf size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[15px] font-extrabold tracking-tight text-ink">AgriSense</p>
            <p className="truncate text-[11.5px] text-ink-faint">{t('sidebar.tagline')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:bg-canvas lg:hidden"
            aria-label={t('sidebar.closeNavigation')}
          >
            <X size={17} />
          </button>
        </div>

        <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.labelKey} className="mb-5 last:mb-0">
              <p className="px-3 pb-2 text-[11px] font-semibold text-ink-faint">
                {t(group.labelKey)}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        cx(
                          'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors',
                          isActive
                            ? 'bg-brand-50 text-brand-700'
                            : 'text-ink-muted hover:bg-canvas hover:text-ink',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <item.icon
                            size={17}
                            strokeWidth={1.9}
                            className={isActive ? 'text-brand-600' : 'text-ink-faint group-hover:text-ink-muted'}
                            aria-hidden="true"
                          />
                          <span className="truncate">{t(item.labelKey)}</span>
                          {isActive && (
                            <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-line p-3">
          <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
            <div className="flex items-center gap-2">
              <Wifi size={14} className="text-good" aria-hidden="true" />
              <p className="text-[12px] font-semibold text-ink">{t('sidebar.nodesOnline')}</p>
              <WifiOff size={13} className="ml-auto text-bad" aria-hidden="true" />
            </div>
            <p className="mt-1 text-[11.5px] text-ink-faint">{t('sidebar.lastSync')}</p>
          </div>

          <div className="mt-3 flex items-center gap-2.5 px-1">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-[12px] font-bold text-brand-700">
              {farm.initials}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[12.5px] font-semibold text-ink">{td(farm.farmer)}</p>
              <p className="truncate text-[11.5px] text-ink-faint">{td(farm.name)}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
