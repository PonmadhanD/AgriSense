import { useState } from 'react'
import { Radio, RefreshCw, Signal, Wifi } from 'lucide-react'
import { Badge, Button, Card, CardHeader, PageHeader, Skeleton } from '../components/ui'
import SensorTile from '../components/domain/SensorTile'
import TrendChart from '../components/domain/TrendChart'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import cx from '../lib/cx'
import { useLanguage } from '../i18n/LanguageProvider'
import { localizeDayLabel } from '../i18n/localize'

const METRIC_CONFIG = {
  moisture: {
    labelKey: 'live.metrics.moisture',
    seriesKey: 'live.series.moisture',
    color: '#12734A',
    unit: '%',
  },
  temperature: {
    labelKey: 'live.metrics.temperature',
    seriesKey: 'live.series.temperature',
    color: '#B8791F',
    unit: '°C',
  },
  humidity: {
    labelKey: 'live.metrics.humidity',
    seriesKey: 'live.series.humidity',
    color: '#3F9B78',
    unit: '%',
  },
  ph: {
    labelKey: 'live.metrics.ph',
    seriesKey: 'live.series.ph',
    color: '#0E5C3B',
    unit: '',
  },
}

export default function LiveMonitoring() {
  const { t, td, language } = useLanguage()
  const [metric, setMetric] = useState('moisture')
  const { data, loading } = useAsync(() =>
    Promise.all([api.getSensors(), api.getTrend(), api.getDevices()]).then(
      ([sensors, trend, devices]) => ({ sensors, trend, devices }),
    ),
  )

  const metrics = Object.fromEntries(
    Object.entries(METRIC_CONFIG).map(([key, config]) => [
      key,
      {
        label: t(config.labelKey),
        unit: config.unit,
        series: [{ key, name: t(config.seriesKey), color: config.color }],
      },
    ]),
  )

  const active = metrics[metric]
  const trendRows = (data?.trend ?? []).map((row) => ({
    ...row,
    day: localizeDayLabel(row.day, language),
  }))

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('live.title')}
        description={t('live.description')}
        meta={
          <>
            <Badge tone="good" dot>
              {t('live.streaming')}
            </Badge>
            <span className="text-[12px] text-ink-faint">{t('live.refreshInterval')}</span>
          </>
        }
      >
        <Button variant="secondary" size="md">
          <RefreshCw size={15} />
          {t('live.refreshNow')}
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-[184px] w-full" />)
          : data.sensors.map((sensor) => <SensorTile key={sensor.key} sensor={sensor} />)}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t('live.trendTitle', { metric: active.label })}
            description={t('live.trendDesc')}
            action={
              <div className="flex flex-wrap gap-1 rounded-lg border border-line bg-canvas p-1">
                {Object.entries(metrics).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMetric(key)}
                    className={cx(
                      'rounded-md px-2.5 py-1 text-[11.5px] font-semibold transition-colors',
                      metric === key
                        ? 'bg-surface text-brand-700 shadow-sm'
                        : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            }
          />
          <div className="mt-4">
            {loading ? (
              <Skeleton className="h-[280px] w-full" />
            ) : (
              <TrendChart data={trendRows} series={active.series} height={280} unit={active.unit} />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title={t('live.nodeHealth')} description={t('live.nodeHealthDesc')} />
          <ul className="mt-4 space-y-3">
            {(data?.devices ?? []).map((device) => (
              <li key={device.id} className="rounded-lg border border-line px-3 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12.5px] font-semibold text-ink">{td(device.name)}</p>
                  <Badge tone={device.status === 'online' ? 'good' : 'bad'} dot>
                    {device.status === 'online' ? t('common.online') : t('common.offline')}
                  </Badge>
                </div>
                <p className="mt-0.5 text-[11.5px] text-ink-faint">{td(device.location)}</p>
                <div className="mt-2.5 flex items-center gap-4 text-[11.5px] text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Signal size={13} className="text-ink-faint" />
                    <span className="num">{device.signal}%</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Radio size={13} className="text-ink-faint" />
                    <span className="num">{device.battery}%</span>
                  </span>
                  <span className="ml-auto text-ink-faint">{td(device.lastSeen)}</span>
                </div>
              </li>
            ))}
            {loading && <Skeleton className="h-24 w-full" />}
          </ul>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg bg-canvas px-3 py-2.5">
            <Wifi size={15} className="mt-0.5 shrink-0 text-ink-faint" />
            <p className="text-[11.5px] leading-snug text-ink-muted">{t('live.relayNote')}</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
