import { useMemo, useState } from 'react'
import { Download, Filter, Search } from 'lucide-react'
import { Badge, Button, Card, CardHeader, Input, PageHeader, Select, Skeleton } from '../components/ui'
import DataTable from '../components/domain/DataTable'
import TrendChart from '../components/domain/TrendChart'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { formatDate } from '../lib/format'
import { useLanguage } from '../i18n/LanguageProvider'
import { cropLabel, qualityLabel } from '../i18n/localize'

export default function HistoryAnalytics() {
  const { t, locale } = useLanguage()
  const { data, loading } = useAsync(() => api.getHistory())
  const [query, setQuery] = useState('')
  const [quality, setQuality] = useState('all')
  const [crop, setCrop] = useState('all')

  const rows = useMemo(() => {
    return (data ?? []).filter((row) => {
      const needle = query.toLowerCase()
      const matchesQuery =
        !query ||
        row.id.toLowerCase().includes(needle) ||
        row.crop.toLowerCase().includes(needle) ||
        cropLabel(t, row.crop).toLowerCase().includes(needle)
      const matchesQuality = quality === 'all' || row.quality === quality
      const matchesCrop = crop === 'all' || row.crop === crop
      return matchesQuery && matchesQuality && matchesCrop
    })
  }, [data, query, quality, crop, t])

  const columns = [
    {
      key: 'id',
      header: t('history.table.analysis'),
      render: (row) => <span className="num text-[12px] text-ink-muted">{row.id}</span>,
    },
    { key: 'date', header: t('history.table.date'), render: (row) => formatDate(row.date, locale) },
    {
      key: 'quality',
      header: t('history.table.quality'),
      render: (row) => (
        <Badge tone={row.quality === 'High' ? 'good' : row.quality === 'Low' ? 'bad' : 'warn'} dot>
          {qualityLabel(t, row.quality)}
        </Badge>
      ),
    },
    {
      key: 'crop',
      header: t('history.table.crop'),
      render: (row) => <span className="font-medium text-ink">{cropLabel(t, row.crop)}</span>,
    },
    { key: 'ph', header: 'pH', align: 'right', render: (row) => <span className="num">{row.ph}</span> },
    {
      key: 'moisture',
      header: t('history.table.moisture'),
      align: 'right',
      render: (row) => <span className="num">{row.moisture}%</span>,
    },
    { key: 'n', header: 'N', align: 'right', render: (row) => <span className="num">{row.n}</span> },
    { key: 'p', header: 'P', align: 'right', render: (row) => <span className="num">{row.p}</span> },
    { key: 'k', header: 'K', align: 'right', render: (row) => <span className="num">{row.k}</span> },
  ]

  const exportCsv = () => {
    const header = [
      t('history.table.analysis'),
      t('history.table.date'),
      'pH',
      t('history.table.moisture'),
      t('analysis.fields.humidity'),
      t('analysis.fields.temperature'),
      'N',
      'P',
      'K',
      t('history.table.quality'),
      t('history.table.crop'),
    ]
    const lines = rows.map((row) =>
      [
        row.id,
        row.date,
        row.ph,
        row.moisture,
        row.humidity,
        row.temperature,
        row.n,
        row.p,
        row.k,
        qualityLabel(t, row.quality),
        cropLabel(t, row.crop),
      ].join(','),
    )
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'agrisense-history.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('history.title')}
        description={t('history.description')}
        meta={
          <>
            <Badge tone="brand" dot>
              {t('history.records', { shown: rows.length, total: data?.length ?? 0 })}
            </Badge>
            <span className="text-[12px] text-ink-faint">{t('history.last12')}</span>
          </>
        }
      >
        <Button variant="secondary" size="md" onClick={exportCsv}>
          <Download size={15} />
          {t('history.exportCsv')}
        </Button>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t('history.qualityScore')}
            description={t('history.qualityScoreDesc')}
          />
          <div className="mt-4">
            <TrendChart
              data={qualityTrend}
              xKey="week"
              series={[{ key: 'score', name: t('history.qualityScoreSeries'), color: '#12734A' }]}
              height={230}
            />
          </div>
        </Card>

        <Card>
          <CardHeader title={t('history.summary')} description={t('history.summaryDesc')} />
          <dl className="mt-4 divide-y divide-line">
            <Row label={t('history.analyses')} value={rows.length} />
            <Row label={t('history.highQuality')} value={rows.filter((r) => r.quality === 'High').length} />
            <Row label={t('history.mediumQuality')} value={rows.filter((r) => r.quality === 'Medium').length} />
            <Row label={t('history.lowQuality')} value={rows.filter((r) => r.quality === 'Low').length} />
            <Row label={t('history.distinctCrops')} value={new Set(rows.map((r) => r.crop)).size} />
          </dl>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title={t('history.recordsTitle')} description={t('history.recordsDesc')} />

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('history.searchPlaceholder')}
              aria-label={t('history.searchAria')}
              className="h-9 w-full pl-8 text-[12.5px]"
            />
          </div>
          <Select
            value={quality}
            onChange={(event) => setQuality(event.target.value)}
            aria-label={t('history.filterQualityAria')}
            className="h-9 w-36 text-[12.5px]"
          >
            <option value="all">{t('history.allQuality')}</option>
            <option value="High">{qualityLabel(t, 'High')}</option>
            <option value="Medium">{qualityLabel(t, 'Medium')}</option>
            <option value="Low">{qualityLabel(t, 'Low')}</option>
          </Select>
          <Select
            value={crop}
            onChange={(event) => setCrop(event.target.value)}
            aria-label={t('history.filterCropAria')}
            className="h-9 w-36 text-[12.5px]"
          >
            <option value="all">{t('history.allCrops')}</option>
            <option value="Rice">{cropLabel(t, 'Rice')}</option>
            <option value="Millets">{cropLabel(t, 'Millets')}</option>
            <option value="Vegetables">{cropLabel(t, 'Vegetables')}</option>
          </Select>
        </div>

        <div className="mt-4">
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} empty={t('history.empty')} />
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[11.5px] text-ink-faint">
          <Filter size={13} />
          {rows.length === 1
            ? t('history.showing', { count: rows.length })
            : t('history.showingPlural', { count: rows.length })}
          <span>· {t('history.exportNote')}</span>
        </div>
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
