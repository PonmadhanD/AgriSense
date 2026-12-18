import cx from '../../lib/cx'
import Card from './Card'

export default function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  hint,
  delta,
  tone = 'brand',
  className = '',
}) {
  const iconTone =
    tone === 'good'
      ? 'bg-[#E7F4ED] text-[#146B45]'
      : tone === 'warn'
        ? 'bg-[#FBF2E2] text-[#8A5A15]'
        : tone === 'bad'
          ? 'bg-[#FAEBE7] text-[#8C3425]'
          : 'bg-brand-50 text-brand-600'

  return (
    <Card className={cx('flex flex-col justify-between gap-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-ink-muted">{label}</p>
        {Icon && (
          <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg', iconTone)}>
            <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
          </span>
        )}
      </div>
      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="num text-[28px] font-semibold leading-none text-ink">{value}</span>
          {unit && <span className="text-sm font-medium text-ink-muted">{unit}</span>}
        </div>
        <div className="mt-2 flex items-center gap-2">
          {delta && (
            <span className="text-[12px] font-semibold text-brand-600">{delta}</span>
          )}
          {hint && <span className="text-[12px] leading-snug text-ink-faint">{hint}</span>}
        </div>
      </div>
    </Card>
  )
}
