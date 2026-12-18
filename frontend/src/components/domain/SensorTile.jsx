import Card from '../ui/Card'
import { getSensorIcon } from '../../lib/icons'
import { positionInRange, readingStatus, statusBg, statusSoft } from '../../lib/format'
import cx from '../../lib/cx'
import { useLanguage } from '../../i18n/LanguageProvider'

const statusKey = {
  good: 'common.optimal',
  warn: 'common.watch',
  bad: 'common.outOfRange',
  unknown: 'common.noData',
}

export default function SensorTile({ sensor }) {
  const { t, td } = useLanguage()
  const status = readingStatus(sensor.value, sensor.optimal)
  const pos = positionInRange(sensor.value, sensor.min, sensor.max)
  const start = positionInRange(sensor.optimal[0], sensor.min, sensor.max)
  const end = positionInRange(sensor.optimal[1], sensor.min, sensor.max)
  const Icon = getSensorIcon(sensor.key)

  return (
    <Card className="flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
          <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
        </span>
        <span
          className={cx(
            'rounded-full border px-2 py-0.5 text-[10.5px] font-semibold',
            statusSoft[status],
          )}
        >
          {t(statusKey[status])}
        </span>
      </div>

      <div>
        <p className="text-[12.5px] font-medium text-ink-muted">{td(sensor.label)}</p>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="num text-[26px] font-semibold leading-none text-ink">{sensor.value}</span>
          {sensor.unit && <span className="text-[12px] font-medium text-ink-faint">{sensor.unit}</span>}
        </div>
      </div>

      <div className="relative h-1.5 w-full rounded-full bg-brand-50">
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

      <p className="text-[11.5px] leading-snug text-ink-faint">{td(sensor.hint)}</p>
    </Card>
  )
}
