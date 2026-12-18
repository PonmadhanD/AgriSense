import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Cpu,
  Droplets,
  FlaskConical,
  Leaf,
  RefreshCw,
  Sprout,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  PageHeader,
  Skeleton,
  StatCard,
} from '../components/ui'
import QualityMeter from '../components/domain/QualityMeter'
import SensorBand from '../components/domain/SensorBand'
import TrendChart from '../components/domain/TrendChart'
import NutrientChart from '../components/domain/NutrientChart'
import DataTable from '../components/domain/DataTable'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { formatDate } from '../lib/format'
import { useLanguage } from '../i18n/LanguageProvider'
import { cropLabel, localizeDayLabel, qualityLabel } from '../i18n/localize'

export default function Dashboard() {
  const { t, td, locale, language } = useLanguage()
  const { data, loading } = useAsync(() =>
    Promise.all([api.getSensors(), api.getTrend(), api.getKpis(), api.getAlerts(), api.getHistory()]).then(
      ([sensors, trend, kpis, alerts, history]) => ({ sensors, trend, kpis, alerts, history }),
    ),
  )

  const kpis = data?.kpis
  const alerts = data?.alerts ?? []

  const historyColumns = [
    { key: 'date', header: t('dashboard.tableDate'), render: (row) => formatDate(row.date, locale) },
    {
      key: 'quality',
      header: t('dashboard.tableQuality'),
      render: (row) => <QualityPill quality={row.quality} />,
    },
    { key: 'crop', header: t('dashboard.tableCrop'), render: (row) => cropLabel(t, row.crop) },
    { key: 'moisture', header: t('dashboard.tableMoisture'), align: 'right', render: (row) => <span className="num">{row.moisture}%</span> },
    { key: 'n', header: 'N', align: 'right', render: (row) => <span className="num">{row.n}</span> },
    { key: 'p', header: 'P', align: 'right', render: (row) => <span className="num">{row.p}</span> },
    { key: 'k', header: 'K', align: 'right', render: (row) => <span className="num">{row.k}</span> },
  ]

  const trendRows = (data?.trend ?? []).map((row) => ({
    ...row,
    day: localizeDayLabel(row.day, language),
  }))

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('dashboard.title')}
        description={t('dashboard.description')}
        meta={
          <>
            <Badge tone="good" dot>
              {t('dashboard.allSensors')}
            </Badge>
            <span className="text-[12px] text-ink-faint">{t('dashboard.seasonArea')}</span>
          </>
        }
      >
        <Button variant="secondary" size="md">
          <RefreshCw size={15} />
          {t('dashboard.refresh')}
        </Button>
        <Button as={Link} to="/analysis" size="md">
          {t('dashboard.runAnalysis')}
          <ArrowRight size={15} />
        </Button>
      </PageHeader>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex flex-col justify-between gap-5">
          {loading ? (
            <>
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-10 w-full" />
            </>
          ) : (
            <>
              <div className="flex items-start justify-between">
                <p className="text-[13px] font-medium text-ink-muted">{t('dashboard.currentVerdict')}</p>
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
                  <Leaf size={17} strokeWidth={1.9} />
                </span>
              </div>
              <QualityMeter quality={kpis.soilQuality} score={kpis.qualityScore} />
              <p className="flex items-center gap-1.5 text-[12px] text-ink-faint">
                <TrendingUp size={13} className="text-good" />
                {t('dashboard.upPoints')}
              </p>
            </>
          )}
        </Card>

        <StatCard
          label={t('dashboard.recommendedCrop')}
          value={loading ? '—' : cropLabel(t, kpis.recommendedCrop)}
          icon={Sprout}
          hint={loading ? t('common.loading') : t('dashboard.modelConfidence', { value: kpis.cropConfidence })}
        />
        <StatCard
          label={t('dashboard.activeDevices')}
          value={loading ? '—' : `${kpis.activeDevices}/${kpis.totalDevices}`}
          icon={Cpu}
          tone="warn"
          hint={loading ? t('common.loading') : t('dashboard.nodeOffline')}
        />
        <StatCard
          label={t('dashboard.readingsToday')}
          value={loading ? '—' : kpis.readingsToday.toLocaleString('en-IN')}
          icon={TrendingUp}
          delta="+6%"
          hint={t('dashboard.vsYesterday')}
        />
      </div>

      {/* Readings + nutrient balance */}
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t('dashboard.fieldReadings')}
            description={t('dashboard.fieldReadingsDesc')}
            action={
              <Badge tone="good" dot>
                {t('dashboard.updated')}
              </Badge>
            }
          />
          <div className="mt-5">
            {loading ? (
              <div className="space-y-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <SensorBand sensors={data.sensors} />
            )}
          </div>
        </Card>

        <Card className="flex flex-col">
          <CardHeader
            title={t('dashboard.nutrientBalance')}
            description={t('dashboard.nutrientBalanceDesc')}
          />
          <div className="mt-4">
            <NutrientChart data={nutrientBalance} height={210} />
          </div>
          <div className="mt-2 flex items-center justify-between rounded-lg bg-canvas px-3 py-2.5">
            <span className="text-[12px] text-ink-muted">{t('dashboard.phosphorusGap')}</span>
            <span className="num text-[12px] font-semibold text-warn">
              {t('dashboard.phosphorusGapValue')}
            </span>
          </div>
        </Card>
      </div>

      {/* Trend + alerts */}
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t('dashboard.moistureTemperature')}
            description={t('dashboard.moistureTemperatureDesc')}
            action={<span className="text-[12px] text-ink-faint">{t('common.dateRange')}</span>}
          />
          <div className="mt-4">
            {loading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <TrendChart
                data={trendRows}
                series={[
                  { key: 'moisture', name: t('live.series.moisture'), color: '#12734A' },
                  { key: 'temperature', name: t('live.series.temperature'), color: '#B8791F' },
                ]}
              />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title={t('dashboard.needsAttention')}
            description={
              alerts.length === 1
                ? t('dashboard.openItems', { count: alerts.length })
                : t('dashboard.openItemsPlural', { count: alerts.length })
            }
          />
          <ul className="mt-4 space-y-3">
            {alerts.map((alert) => (
              <li
                key={alert.id}
                className="rounded-lg border border-line bg-canvas px-3 py-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${
                      alert.severity === 'bad' ? 'bg-bad' : 'bg-warn'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-ink">{td(alert.title)}</p>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-ink-muted">
                      {td(alert.detail)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1 border-t border-line pt-4">
            <QuickAction to="/monitoring" icon={Droplets} label={t('dashboard.quickLive')} />
            <QuickAction to="/fertilizer" icon={FlaskConical} label={t('dashboard.quickFertilizer')} />
            <QuickAction to="/devices" icon={Cpu} label={t('dashboard.quickDevices')} />
          </div>
        </Card>
      </div>

      {/* Recent analyses */}
      <Card className="mt-4">
        <CardHeader
          title={t('dashboard.recentAnalyses')}
          description={t('dashboard.recentAnalysesDesc')}
          action={
            <Button as={Link} to="/history" variant="ghost" size="sm">
              {t('dashboard.viewAll')}
              <ArrowRight size={14} />
            </Button>
          }
        />
        <div className="mt-4">
          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <DataTable columns={historyColumns} rows={data.history.slice(0, 5)} rowKey={(row) => row.id} />
          )}
        </div>
      </Card>
    </div>
  )
}

function QualityPill({ quality }) {
  const { t } = useLanguage()
  const tone = quality === 'High' ? 'good' : quality === 'Low' ? 'bad' : 'warn'
  return (
    <Badge tone={tone} dot>
      {qualityLabel(t, quality)}
    </Badge>
  )
}

function QuickAction({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-2.5 rounded-lg px-2 py-2 text-[12.5px] font-medium text-ink-muted transition-colors hover:bg-brand-50 hover:text-brand-700"
    >
      <Icon size={15} strokeWidth={1.9} className="text-ink-faint group-hover:text-brand-600" />
      {label}
      <ArrowRight size={13} className="ml-auto opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
  )
}
