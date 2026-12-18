import { useState } from 'react'
import { AlertTriangle, Download, FlaskConical, Info, Leaf } from 'lucide-react'
import { Badge, Button, Card, CardHeader, PageHeader, Skeleton } from '../components/ui'
import DataTable from '../components/domain/DataTable'
import VideoCard from '../components/domain/VideoCard'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import cx from '../lib/cx'
import { organicVideos, videoCategories } from '../data/organicVideos'
import { useLanguage } from '../i18n/LanguageProvider'
import { cropLabel, localizeUnits, nutrientLabel, qualityLabel } from '../i18n/localize'

export default function FertilizerRecommendation() {
  const { t, td, language } = useLanguage()
  const { data, loading } = useAsync(() =>
    Promise.all([api.getFertilizerPlan(), api.getAnalysis()]).then(([plan, analysis]) => ({
      plan,
      analysis,
    })),
  )

  const plan = data?.plan ?? []
  const analysis = data?.analysis

  const [category, setCategory] = useState('all')
  const [activeVideoId, setActiveVideoId] = useState(null)

  // Tutorials that correspond to an organic input already in the plan.
  const recommendedManures = new Set(organicOptions.map((option) => option.name))
  plan.forEach((row) => {
    if (row.nutrient === 'Organic matter') recommendedManures.add(row.product)
  })

  const visibleVideos =
    category === 'all' ? organicVideos : organicVideos.filter((video) => video.category === category)
  const activeIsVisible = Boolean(
    activeVideoId && visibleVideos.some((video) => video.id === activeVideoId),
  )

  const selectCategory = (id) => {
    setCategory(id)
    setActiveVideoId(null)
  }

  const columns = [
    {
      key: 'nutrient',
      header: t('fertilizer.table.nutrient'),
      render: (row) => (
        <span className="font-medium text-ink">{nutrientLabel(t, row.nutrient)}</span>
      ),
    },
    { key: 'product', header: t('fertilizer.table.product'), render: (row) => td(row.product) },
    {
      key: 'dose',
      header: t('fertilizer.table.dose'),
      align: 'right',
      render: (row) => <span className="num">{localizeUnits(row.dose, language)}</span>,
    },
    { key: 'timing', header: t('fertilizer.table.timing'), render: (row) => td(row.timing) },
    {
      key: 'status',
      header: t('fertilizer.table.status'),
      align: 'right',
      render: (row) => (
        <Badge tone={row.status === 'warn' ? 'warn' : 'good'}>
          {row.status === 'warn' ? t('fertilizer.adjust') : t('fertilizer.onTarget')}
        </Badge>
      ),
    },
  ]

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('fertilizer.title')}
        description={t('fertilizer.description')}
        meta={
          analysis && (
            <Badge tone={analysis.quality === 'High' ? 'good' : analysis.quality === 'Low' ? 'bad' : 'warn'} dot>
              {t('fertilizer.soilCrop', {
                quality: qualityLabel(t, analysis.quality),
                crop: cropLabel(t, analysis.crop),
              })}
            </Badge>
          )
        }
      >
        <Button variant="secondary" size="md">
          <Download size={15} />
          {t('fertilizer.exportPlan')}
        </Button>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader
            title={t('fertilizer.nutrientPlan')}
            description={t('fertilizer.nutrientPlanDesc')}
            action={<Badge tone="brand">{t('fertilizer.season')}</Badge>}
          />
          <div className="mt-4">
            {loading ? (
              <Skeleton className="h-52 w-full" />
            ) : (
              <DataTable columns={columns} rows={plan} rowKey={(row) => row.nutrient} />
            )}
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#EDD9B4] bg-[#FBF2E2] px-4 py-3">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[#8A5A15]" />
            <p className="text-[12.5px] leading-relaxed text-[#7A4F12]">
              {t('fertilizer.warning')}
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader
            title={t('fertilizer.planSummary')}
            description={t('fertilizer.planSummaryDesc')}
          />
          <dl className="mt-4 divide-y divide-line">
            <Row label={t('fertilizer.totalNitrogen')} value={localizeUnits('48 kg/ha', language)} />
            <Row label={t('fertilizer.totalPhosphorus')} value={localizeUnits('32 kg/ha', language)} />
            <Row label={t('fertilizer.totalPotassium')} value={localizeUnits('28 kg/ha', language)} />
            <Row label={t('fertilizer.organicMatter')} value={localizeUnits('2.5 t/ha', language)} />
            <Row label={t('fertilizer.applications')} value={t('fertilizer.applicationsValue')} />
          </dl>

          <div className="mt-5 flex items-start gap-2.5 rounded-lg bg-canvas px-3 py-3">
            <FlaskConical size={15} className="mt-0.5 shrink-0 text-brand-600" />
            <p className="text-[11.5px] leading-snug text-ink-muted">{t('fertilizer.planNote')}</p>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader
          title={t('fertilizer.organicAlternatives')}
          description={t('fertilizer.organicAlternativesDesc')}
          action={
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-700">
              <Leaf size={14} />
              {t('common.recommended')}
            </span>
          }
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {organicOptions.map((option) => (
            <div key={option.name} className="rounded-lg border border-line px-4 py-3.5">
              <p className="text-[13px] font-semibold text-ink">{td(option.name)}</p>
              {language !== 'ta' && (
                <p className="tamil mt-0.5 text-[12px] text-ink-muted">{option.tamil}</p>
              )}
              <p className="mt-2 text-[11.5px] leading-relaxed text-ink-faint">
                {td(option.benefit)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4">
        <CardHeader
          title={t('fertilizer.learnTitle')}
          description={t('fertilizer.learnDesc')}
          action={<Badge tone="brand">{t('common.tutorials', { count: organicVideos.length })}</Badge>}
        />

        <div
          className="mt-4 flex flex-wrap items-center gap-1.5 rounded-lg border border-line bg-canvas p-1"
          role="group"
          aria-label={t('fertilizer.filterAria')}
        >
          {videoCategories.map((item) => {
            const selected = category === item.id
            const count =
              item.id === 'all'
                ? organicVideos.length
                : organicVideos.filter((video) => video.category === item.id).length

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => selectCategory(item.id)}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11.5px] font-semibold transition-colors',
                  selected ? 'bg-surface text-brand-700 shadow-sm' : 'text-ink-muted hover:text-ink',
                )}
              >
                {t(item.labelKey)}
                <span
                  className={cx(
                    'num rounded-full px-1.5 text-[10.5px]',
                    selected ? 'bg-brand-50 text-brand-700' : 'bg-line/70 text-ink-faint',
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {visibleVideos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              isActive={activeIsVisible && activeVideoId === video.id}
              isRecommended={video.matches?.some((name) => recommendedManures.has(name))}
              onPlay={() => setActiveVideoId(video.id)}
              onClose={() => setActiveVideoId(null)}
            />
          ))}
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-lg bg-canvas px-3 py-2.5 text-[11.5px] leading-relaxed text-ink-muted">
          <Info size={14} className="mt-0.5 shrink-0 text-ink-faint" aria-hidden="true" />
          <span>{t('fertilizer.disclaimer')}</span>
        </p>
      </Card>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2.5">
      <dt className="text-[12.5px] text-ink-muted">{label}</dt>
      <dd className="num text-[12.5px] font-semibold text-ink">{value}</dd>
    </div>
  )
}
