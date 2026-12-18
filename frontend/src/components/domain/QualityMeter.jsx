import cx from '../../lib/cx'
import { useLanguage } from '../../i18n/LanguageProvider'
import { qualityLabel } from '../../i18n/localize'

const stepTone = {
  Low: 'bg-bad',
  Medium: 'bg-warn',
  High: 'bg-good',
}

const stepText = {
  Low: 'text-[#8C3425]',
  Medium: 'text-[#8A5A15]',
  High: 'text-[#146B45]',
}

export default function QualityMeter({ quality = 'Medium', score, className = '' }) {
  const { t } = useLanguage()
  const steps = ['Low', 'Medium', 'High']
  const label = qualityLabel(t, quality)

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[12.5px] font-medium text-ink-muted">{t('qualityMeter.soilQuality')}</p>
        <p className={cx('text-[13px] font-bold', stepText[quality] ?? 'text-ink')}>
          {label}
          {typeof score === 'number' && (
            <span className="num ml-1.5 text-[11.5px] font-medium text-ink-faint">{score}/100</span>
          )}
        </p>
      </div>

      <div
        className="mt-2 flex gap-1.5"
        role="img"
        aria-label={t('qualityMeter.aria', { quality: label })}
      >
        {steps.map((step) => (
          <div key={step} className="flex-1">
            <div
              className={cx(
                'h-2 rounded-full transition-colors',
                step === quality ? stepTone[step] : 'bg-line',
              )}
            />
            <p
              className={cx(
                'mt-1.5 text-[11px]',
                step === quality ? 'font-semibold text-ink-soft' : 'text-ink-faint',
              )}
            >
              {qualityLabel(t, step)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
