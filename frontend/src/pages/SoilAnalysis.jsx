import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Loader2, Microscope, Sparkles } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Progress,
} from '../components/ui'
import QualityMeter from '../components/domain/QualityMeter'
import { api } from '../lib/api'
import { formatDateTime } from '../lib/format'
import { useLanguage } from '../i18n/LanguageProvider'
import { cropLabel, nutrientLabel, qualityLabel } from '../i18n/localize'

const FIELDS = [
  { key: 'ph', labelKey: 'analysis.fields.ph', unit: 'pH', step: '0.1', min: 3.5, max: 8.5, placeholder: '6.4' },
  { key: 'moisture', labelKey: 'analysis.fields.moisture', unit: '%', step: '1', min: 0, max: 100, placeholder: '58' },
  { key: 'humidity', labelKey: 'analysis.fields.humidity', unit: '%', step: '1', min: 0, max: 100, placeholder: '64' },
  { key: 'temperature', labelKey: 'analysis.fields.temperature', unit: '°C', step: '0.1', min: 0, max: 60, placeholder: '29.4' },
  { key: 'nitrogen', labelKey: 'analysis.fields.nitrogen', unit: 'mg/kg', step: '1', min: 0, max: 500, placeholder: '268' },
  { key: 'phosphorus', labelKey: 'analysis.fields.phosphorus', unit: 'mg/kg', step: '1', min: 0, max: 500, placeholder: '241' },
  { key: 'potassium', labelKey: 'analysis.fields.potassium', unit: 'mg/kg', step: '1', min: 0, max: 500, placeholder: '302' },
]

const INITIAL = {
  ph: '6.4',
  moisture: '58',
  humidity: '64',
  temperature: '29.4',
  nitrogen: '268',
  phosphorus: '241',
  potassium: '302',
}

export default function SoilAnalysis() {
  const { t, td, locale } = useLanguage()
  const [form, setForm] = useState(INITIAL)
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, Number(value)]),
      )
      setResult(await api.analyseSoil(payload))
    } catch (err) {
      setError(err.message ?? t('analysis.analysisFailed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('analysis.title')}
        description={t('analysis.description')}
        meta={<span className="text-[12px] text-ink-faint">{t('analysis.modelNote')}</span>}
      />

      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3" as="form" onSubmit={submit}>
          <CardHeader
            title={t('analysis.inputParameters')}
            description={t('analysis.inputParametersDesc')}
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {FIELDS.map((field) => (
              <Field
                key={field.key}
                label={`${t(field.labelKey)} (${field.unit})`}
                htmlFor={`field-${field.key}`}
              >
                <Input
                  id={`field-${field.key}`}
                  type="number"
                  inputMode="decimal"
                  step={field.step}
                  min={field.min}
                  max={field.max}
                  value={form[field.key]}
                  onChange={update(field.key)}
                  placeholder={field.placeholder}
                  required
                />
              </Field>
            ))}
          </div>

          {error && (
            <p className="mt-4 rounded-lg border border-[#E9C9C1] bg-[#FAEBE7] px-3 py-2 text-[12.5px] text-[#8C3425]">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5">
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
              {busy ? t('analysis.analysing') : t('analysis.analyseSoil')}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setForm(INITIAL)}>
              {t('analysis.reset')}
            </Button>
            <span className="ml-auto text-[11.5px] text-ink-faint">
              POST /api/analysis
            </span>
          </div>
        </Card>

        <div className="space-y-4 xl:col-span-2">
          <Card>
            <CardHeader
              title={t('analysis.verdict')}
              description={result ? formatDateTime(result.analysedAt, locale) : t('analysis.awaiting')}
              action={
                result && (
                  <Badge tone={result.quality === 'High' ? 'good' : result.quality === 'Low' ? 'bad' : 'warn'} dot>
                    {qualityLabel(t, result.quality)}
                  </Badge>
                )
              }
            />

            {!result && (
              <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-line px-5 py-10 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-600">
                  <Microscope size={19} strokeWidth={1.8} />
                </span>
                <p className="mt-3 text-[13px] font-semibold text-ink">{t('analysis.noAnalysis')}</p>
                <p className="mt-1 max-w-[240px] text-[12px] leading-relaxed text-ink-muted">
                  {t('analysis.noAnalysisDesc')}
                </p>
              </div>
            )}

            {result && (
              <div className="mt-5 space-y-5">
                <QualityMeter quality={result.quality} score={result.qualityScore} />
                <Progress
                  label={t('analysis.modelConfidence')}
                  value={Math.round(result.confidence * 100)}
                  showValue
                  tone="brand"
                />

                <div className="rounded-lg border border-line bg-canvas px-4 py-3">
                  <p className="text-[11.5px] font-medium text-ink-faint">{t('analysis.recommendedCrop')}</p>
                  <div className="mt-0.5 flex items-baseline justify-between gap-2">
                    <p className="text-[20px] font-bold text-ink">{cropLabel(t, result.crop)}</p>
                    <p className="num text-[12px] text-ink-muted">
                      {t('analysis.confidence', { value: Math.round(result.cropConfidence * 100) })}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="mb-2.5 text-[12.5px] font-medium text-ink-muted">
                    {t('analysis.featureContribution')}
                  </p>
                  <div className="space-y-2.5">
                    {result.contributions.map((item) => (
                      <Progress
                        key={item.name}
                        label={nutrientLabel(t, item.name)}
                        value={item.value}
                        showValue
                        tone={item.value < 40 ? 'warn' : 'brand'}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-[12.5px] leading-relaxed text-ink-muted">{td(result.summary)}</p>

                <Button as={Link} to="/crops" variant="secondary" size="sm" className="w-full">
                  {t('analysis.viewCrop')}
                  <ArrowRight size={14} />
                </Button>
              </div>
            )}
          </Card>

          <Card className="bg-canvas">
            <p className="text-[12.5px] font-semibold text-ink">{t('analysis.howItWorks')}</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">
              {t('analysis.howItWorksDesc')}
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
