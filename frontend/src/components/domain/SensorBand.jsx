import cx from '../../lib/cx'
import { getSensorIcon } from '../../lib/icons'
import { positionInRange, readingStatus, statusBg, statusSoft } from '../../lib/format'
import { useLanguage } from '../../i18n/LanguageProvider'

const statusKey = {
  good: 'common.optimal',
  warn: 'common.watch',
  bad: 'common.outOfRange',
  unknown: 'common.noData',
}

/**
 * The signature component: each reading plotted against its agronomic band.
 * The shaded segment is the target range; the dot is the live value.
 */
export default function SensorBand({ sensors, className = '' }) {
  const { t, td } = useLanguage()

  return (
    <ul className={cx('divide-y divide-line', className)}>
      {sensors.map((sensor) => {
        const status = readingStatus(sensor.value, sensor.optimal)
        const pos = positionInRange(sensor.value, sensor.min, sensor.max)
        const start = positionInRange(sensor.optimal[0], sensor.min, sensor.max)
        const end = positionInRange(sensor.optimal[1], sensor.min, sensor.max)
        const Icon = getSensorIcon(sensor.key)

        return (
          <li key={sensor.key} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-[13px] font-medium text-ink-soft">{td(sensor.label)}</p>
                <p className="num shrink-0 text-[13px] font-semibold text-ink">
                  {sensor.value}
                  <span className="ml-0.5 text-[11px] font-medium text-ink-faint">{sensor.unit}</span>
                </p>
              </div>

              <div className="relative mt-2 h-1.5 w-full rounded-full bg-brand-50/80">
                <span
                  className="absolute inset-y-0 rounded-full bg-brand-200"
                  style={{ left: `${start}%`, width: `${Math.max(end - start, 2)}%` }}
                  aria-hidden="true"
                />
                <span
                  className={cx(
                    'absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white',
                    statusBg[status],
                  )}
                  style={{ left: `${pos}%` }}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-3">
                <p className="truncate text-[11px] text-ink-faint">
                  {t('common.target')} {sensor.optimal[0]}–{sensor.optimal[1]}
                  {sensor.unit}
                </p>
                <span
                  className={cx(
                    'shrink-0 rounded-full border px-1.5 py-px text-[10.5px] font-semibold',
                    statusSoft[status],
                  )}
                >
                  {t(statusKey[status])}
                </span>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
