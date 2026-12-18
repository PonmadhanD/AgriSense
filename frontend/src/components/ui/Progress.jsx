import cx from '../../lib/cx'

const barTone = {
  good: 'bg-good',
  warn: 'bg-warn',
  bad: 'bg-bad',
  brand: 'bg-brand-500',
  neutral: 'bg-ink-faint',
}

export default function Progress({
  value = 0,
  tone = 'brand',
  className = '',
  trackClassName = '',
  label,
  showValue = false,
}) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0))

  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          {label && <span className="text-[12.5px] font-medium text-ink-muted">{label}</span>}
          {showValue && <span className="num text-[12px] font-medium text-ink-soft">{pct}%</span>}
        </div>
      )}
      <div
        className={cx('h-2 w-full overflow-hidden rounded-full bg-brand-50', trackClassName)}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cx('h-full rounded-full transition-[width] duration-500', barTone[tone] ?? barTone.brand)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
