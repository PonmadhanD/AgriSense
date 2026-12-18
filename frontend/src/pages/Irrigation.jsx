import { Droplets, Gauge, CalendarClock, Waves } from 'lucide-react'
import { Badge, Card, CardHeader, PageHeader, Progress, Skeleton, StatCard } from '../components/ui'
import DataTable from '../components/domain/DataTable'
import TrendChart from '../components/domain/TrendChart'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { useLanguage } from '../i18n/LanguageProvider'
import { localizeDayLabel, localizeUnits } from '../i18n/localize'

export default function Irrigation() {
  const { t, td, language } = useLanguage()
  const { data, loading } = useAsync(() =>
    Promise.all([api.getIrrigation(), api.getWaterUsage(), api.getSensors()]).then(
      ([schedule, usage, sensors]) => ({ schedule, usage, sensors }),
    ),
  )

  const moisture = data?.sensors?.find((sensor) => sensor.key === 'moisture')
  const dayLabel = (day) => localizeDayLabel(td(day), language)

  const columns = [
    {
      key: 'day',
      header: t('irrigation.table.day'),
      render: (row) => <span className="font-medium text-ink">{dayLabel(row.day)}</span>,
    },
    { key: 'window', header: t('irrigation.table.window'), render: (row) => <span className="num">{row.window}</span> },
    {
      key: 'duration',
      header: t('irrigation.table.duration'),
      align: 'right',
      render: (row) => <span className="num">{localizeUnits(row.duration, language)}</span>,
    },
    {
      key: 'volume',
      header: t('irrigation.table.volume'),
      align: 'right',
      render: (row) => <span className="num">{localizeUnits(row.volume, language)}</span>,
    },
    {
      key: 'status',
      header: t('irrigation.table.status'),
      align: 'right',
      render: (row) => (
        <Badge tone={row.status === 'scheduled' ? 'good' : 'neutral'}>
          {row.status === 'scheduled' ? t('common.scheduled') : t('common.planned')}
        </Badge>
      ),
    },
  ]

  const usageRows = (data?.usage ?? []).map((row) => ({
    ...row,
    day: localizeDayLabel(row.day, language),
  }))

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('irrigation.title')}
        description={t('irrigation.description')}
        meta={
          <>
            <Badge tone="good" dot>
              {t('irrigation.scheduleActive')}
            </Badge>
            <span className="text-[12px] text-ink-faint">{t('irrigation.zone')}</span>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('irrigation.soilMoisture')}
          value={loading ? '—' : moisture?.value ?? '—'}
          unit="%"
          icon={Droplets}
          tone="good"
          hint={t('irrigation.targetRange')}
        />
        <StatCard
          label={t('irrigation.nextWindow')}
          value="17:30"
          icon={CalendarClock}
          hint={t('irrigation.todayMinutes')}
        />
        <StatCard
          label={t('irrigation.usedThisWeek')}
          value="7,140"
          unit="L"
          icon={Waves}
          hint={t('irrigation.withinPlan')}
        />
        <StatCard
          label={t('irrigation.waterSaved')}
          value="320"
          unit="L"
          icon={Gauge}
          delta="−4.3%"
          hint={t('irrigation.vsLastWeek')}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t('irrigation.waterUsage')}
            description={t('irrigation.waterUsageDesc')}
          />
          <div className="mt-4">
            {loading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : (
              <TrendChart
                data={usageRows}
                series={[
                  { key: 'target', name: t('irrigation.seriesTarget'), color: '#A9D5BE' },
                  { key: 'used', name: t('irrigation.seriesUsed'), color: '#12734A' },
                ]}
                height={250}
                unit=" L"
              />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title={t('irrigation.moistureStatus')}
            description={t('irrigation.moistureStatusDesc')}
          />
          <div className="mt-5">
            <div className="flex items-baseline justify-between">
              <p className="text-[12.5px] text-ink-muted">{t('irrigation.soilMoisture')}</p>
              <p className="num text-[26px] font-semibold leading-none text-ink">
                {loading ? '—' : moisture?.value}
                <span className="ml-0.5 text-[13px] text-ink-faint">%</span>
              </p>
            </div>
            <Progress value={moisture?.value ?? 0} tone="good" className="mt-3" trackClassName="h-2.5" />
            <div className="mt-1.5 flex justify-between text-[11px] text-ink-faint">
              <span>{t('irrigation.dry')}</span>
              <span>{t('irrigation.targetRange')}</span>
              <span>{t('irrigation.saturated')}</span>
            </div>
          </div>

          <div className="mt-5 rounded-lg bg-canvas px-4 py-3">
            <p className="text-[12px] font-semibold text-ink">{t('irrigation.advice')}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">
              {t('irrigation.adviceText')}
            </p>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader
          title={t('irrigation.upcoming')}
          description={t('irrigation.upcomingDesc')}
        />
        <div className="mt-4">
          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <DataTable columns={columns} rows={data.schedule} rowKey={(row) => row.day} />
          )}
        </div>
      </Card>
    </div>
  )
}
