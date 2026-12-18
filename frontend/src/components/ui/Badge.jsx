import cx from '../../lib/cx'

const tones = {
  good: 'border-[#C6E4D5] bg-[#E7F4ED] text-[#146B45]',
  warn: 'border-[#EDD9B4] bg-[#FBF2E2] text-[#8A5A15]',
  bad: 'border-[#E9C9C1] bg-[#FAEBE7] text-[#8C3425]',
  brand: 'border-brand-100 bg-brand-50 text-brand-700',
  neutral: 'border-line bg-canvas text-ink-muted',
}

export default function Badge({ tone = 'neutral', dot = false, className = '', children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold',
        tones[tone] ?? tones.neutral,
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />}
      {children}
    </span>
  )
}
