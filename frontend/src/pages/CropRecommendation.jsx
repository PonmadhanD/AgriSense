import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Droplets, CalendarDays, Sprout, Timer, TrendingUp } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge, Button, Card, CardHeader, PageHeader, Progress, Skeleton } from '../components/ui'
import ChartTooltip from '../components/domain/ChartTooltip'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import cx from '../lib/cx'
import { useLanguage } from '../i18n/LanguageProvider'
import { cropLabel, localizeUnits, qualityLabel, seasonLabel, waterLabel } from '../i18n/localize'

export default function CropRecommendation() {
  const { t, td, language } = useLanguage()
  const { data, loading } = useAsync(() =>
    Promise.all([api.getCrops(), api.getAnalysis()]).then(([crops, analysis]) => ({ crops, analysis })),
  )

  const crops = data?.crops ?? []
  const primary = crops.find((crop) => crop.recommended) ?? crops[0]
  const alternatives = crops.filter((crop) => crop !== primary)

  const chartData = crops.map((crop) => ({
    name: cropLabel(t, crop.name),
    suitability: crop.suitability,
  }))

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('crops.title')}
        description={t('crops.description')}
        meta={
          data?.analysis && (
            <>
              <Badge tone="brand" dot>
                {t('crops.basedOn', { quality: qualityLabel(t, data.analysis.quality) })}
              </Badge>
              <span className="text-[12px] text-ink-faint">
                {t('crops.confidence', { value: Math.round(data.analysis.cropConfidence * 100) })}
              </span>
            </>
          )
        }
      >
        <Button as={Link} to="/analysis" variant="secondary" size="md">
          {t('crops.newAnalysis')}
          <ArrowRight size={15} />
        </Button>
      </PageHeader>

      {loading ? (
        <Skeleton className="h-[300px] w-full" />
      ) : (
        <div className="grid gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="good" dot>
                    {t('crops.recommended')}
                  </Badge>
                  <span className="text-[12px] text-ink-faint">
                    {t('crops.season', { season: seasonLabel(t, primary.season) })}
                  </span>
                </div>
                <h2 className="mt-3 text-[34px] font-extrabold leading-none tracking-tight text-ink">
                  {cropLabel(t, primary.name)}
                </h2>
                {language !== 'ta' && (
                  <p className="tamil mt-1.5 text-[15px] text-ink-muted">{primary.tamil}</p>
                )}
              </div>

              <div className="text-right">
                <p className="text-[11.5px] font-medium text-ink-faint">{t('crops.suitability')}</p>
                <p className="num text-[40px] font-bold leading-none text-brand-700">
                  {primary.suitability}
                  <span className="text-[18px] text-brand-500">%</span>
                </p>
              </div>
            </div>

            <Progress
              value={primary.suitability}
              tone="brand"
              className="mt-5"
              trackClassName="h-2.5"
            />

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Meta icon={CalendarDays} label={t('crops.seasonLabel')} value={seasonLabel(t, primary.season)} />
              <Meta icon={Droplets} label={t('crops.waterNeed')} value={waterLabel(t, primary.water)} />
              <Meta icon={Timer} label={t('crops.duration')} value={localizeUnits(primary.duration, language)} />
              <Meta icon={TrendingUp} label={t('crops.expectedYield')} value={localizeUnits(primary.yield, language)} />
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-lg bg-canvas px-4 py-3">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-good" />
              <p className="text-[12.5px] leading-relaxed text-ink-muted">{td(primary.note)}</p>
            </div>
          </Card>

          <Card>
            <CardHeader title={t('crops.whyCrop')} description={t('crops.whyDesc')} />
            <ul className="mt-4 space-y-4">
              <Reason
                label={t('crops.reasons.moisture')}
                value={88}
                note={t('crops.reasons.moistureNote')}
              />
              <Reason
                label={t('crops.reasons.nutrient')}
                value={79}
                note={t('crops.reasons.nutrientNote')}
              />
              <Reason
                label={t('crops.reasons.season')}
                value={92}
                note={t('crops.reasons.seasonNote')}
              />
              <Reason
                label={t('crops.reasons.temperature')}
                value={84}
                note={t('crops.reasons.temperatureNote')}
              />
            </ul>
            <div className="mt-5 border-t border-line pt-4">
              <Button as={Link} to="/fertilizer" variant="secondary" size="sm" className="w-full">
                {t('crops.buildPlan')}
                <ArrowRight size={14} />
              </Button>
            </div>
          </Card>
        </div>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {loading
          ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-[190px] w-full" />)
          : alternatives.map((crop) => (
              <Card key={crop.name}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-bold text-ink">{cropLabel(t, crop.name)}</p>
                    {language !== 'ta' && (
                      <p className="tamil text-[12.5px] text-ink-muted">{crop.tamil}</p>
                    )}
                  </div>
                  <Badge tone={crop.suitability >= 70 ? 'warn' : 'neutral'}>
                    {t('crops.fit', { value: crop.suitability })}
                  </Badge>
                </div>
                <Progress
                  value={crop.suitability}
                  tone={crop.suitability >= 70 ? 'warn' : 'neutral'}
                  className="mt-4"
                />
                <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">{td(crop.note)}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Chip>{seasonLabel(t, crop.season)}</Chip>
                  <Chip>{t('crops.waterSuffix', { water: waterLabel(t, crop.water) })}</Chip>
                  <Chip>{localizeUnits(crop.duration, language)}</Chip>
                  <Chip>{localizeUnits(crop.yield, language)}</Chip>
                </div>
              </Card>
            ))}
      </div>

      <Card className="mt-4">
        <CardHeader title={t('crops.comparison')} description={t('crops.comparisonDesc')} />
        <div className="mt-4" style={{ height: 220 }}>
          {!loading && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#E9EFEC" strokeDasharray="3 4" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#8A9A91' }} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#8A9A91' }} width={44} />
                <Tooltip content={<ChartTooltip unit="%" />} cursor={{ fill: '#F0F6F2' }} />
                <Bar dataKey="suitability" name={t('crops.suitability')} fill="#12734A" radius={[5, 5, 0, 0]} maxBarSize={64} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  )
}

function Meta({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-line px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-ink-faint">
        <Icon size={13} strokeWidth={1.9} />
        <p className="text-[11px] font-medium">{label}</p>
      </div>
      <p className="mt-1 text-[13px] font-semibold text-ink">{value}</p>
    </div>
  )
}

function Reason({ label, value, note }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[12.5px] font-medium text-ink-soft">{label}</p>
        <p className="num text-[11.5px] font-semibold text-ink-muted">{value}%</p>
      </div>
      <Progress value={value} tone="brand" className="mt-1.5" />
      <p className="mt-1 text-[11px] text-ink-faint">{note}</p>
    </li>
  )
}

function Chip({ children }) {
  return (
    <span className={cx('rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] text-ink-muted')}>
      {children}
    </span>
  )
}
