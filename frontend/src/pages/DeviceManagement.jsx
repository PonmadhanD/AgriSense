import { Battery, Cpu, Radio, RefreshCw, Signal, Wifi, WifiOff } from 'lucide-react'
import { Badge, Button, Card, CardHeader, PageHeader, Progress, Skeleton } from '../components/ui'
import DataTable from '../components/domain/DataTable'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { useLanguage } from '../i18n/LanguageProvider'

export default function DeviceManagement() {
  const { t, td } = useLanguage()
  const { data, loading } = useAsync(() =>
    Promise.all([api.getDevices(), api.getPinMap()]).then(([devices, pins]) => ({ devices, pins })),
  )

  const columns = [
    {
      key: 'pin',
      header: t('devices.table.pin'),
      render: (row) => <span className="num font-semibold text-ink">{row.pin}</span>,
    },
    { key: 'parameter', header: t('devices.table.parameter'), render: (row) => td(row.parameter) },
    {
      key: 'value',
      header: t('devices.table.value'),
      align: 'right',
      render: (row) => (
        <span className="num">
          {td(row.value)}
          <span className="ml-1 text-[11px] text-ink-faint">{row.unit}</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: t('devices.table.status'),
      align: 'right',
      render: (row) => (
        <Badge tone={row.status === 'good' ? 'good' : 'warn'}>
          {row.status === 'good' ? t('common.healthy') : t('common.watch')}
        </Badge>
      ),
    },
  ]

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('devices.title')}
        description={t('devices.description')}
        meta={
          <>
            <Badge tone="good" dot>
              {t('devices.onlineCount')}
            </Badge>
            <Badge tone="bad" dot>
              {t('devices.offlineCount')}
            </Badge>
          </>
        }
      >
        <Button variant="secondary" size="md">
          <RefreshCw size={15} />
          {t('devices.rescan')}
        </Button>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[240px] w-full" />)
          : data.devices.map((device) => (
              <Card key={device.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
                      <Cpu size={17} strokeWidth={1.9} />
                    </span>
                    <div>
                      <p className="text-[13.5px] font-semibold text-ink">{td(device.name)}</p>
                      <p className="num text-[11px] text-ink-faint">{device.id}</p>
                    </div>
                  </div>
                  <Badge tone={device.status === 'online' ? 'good' : 'bad'} dot>
                    {device.status === 'online' ? t('common.online') : t('common.offline')}
                  </Badge>
                </div>

                <p className="mt-3 text-[12px] text-ink-muted">{td(device.location)}</p>

                <div className="mt-4 space-y-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11.5px]">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <Signal size={13} className="text-ink-faint" />
                        {t('devices.signal')}
                      </span>
                      <span className="num font-medium text-ink">{device.signal}%</span>
                    </div>
                    <Progress value={device.signal} tone={device.signal > 40 ? 'good' : 'warn'} />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11.5px]">
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <Battery size={13} className="text-ink-faint" />
                        {t('devices.battery')}
                      </span>
                      <span className="num font-medium text-ink">{device.battery}%</span>
                    </div>
                    <Progress value={device.battery} tone={device.battery > 30 ? 'brand' : 'bad'} />
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[11.5px]">
                  <div>
                    <dt className="text-ink-faint">{t('devices.firmware')}</dt>
                    <dd className="num mt-0.5 font-medium text-ink">{device.firmware}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-faint">{t('devices.uptime')}</dt>
                    <dd className="num mt-0.5 font-medium text-ink">{device.uptime}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-faint">{t('devices.pins')}</dt>
                    <dd className="num mt-0.5 font-medium text-ink">{device.pins}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-faint">{t('devices.lastSeen')}</dt>
                    <dd className="mt-0.5 font-medium text-ink">{td(device.lastSeen)}</dd>
                  </div>
                </dl>
              </Card>
            ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader
            title={t('devices.virtualPin')}
            description={t('devices.virtualPinDesc')}
            action={<Badge tone="brand">{t('devices.gateway')}</Badge>}
          />
          <div className="mt-4">
            {loading ? (
              <Skeleton className="h-56 w-full" />
            ) : (
              <DataTable columns={columns} rows={data.pins} rowKey={(row) => row.pin} />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title={t('devices.connectionLog')} description={t('devices.connectionLogDesc')} />
          <ul className="mt-4 space-y-3">
            <LogItem
              icon={Wifi}
              tone="good"
              title={t('devices.log.handshake')}
              detail={t('devices.log.handshakeDetail')}
            />
            <LogItem
              icon={Wifi}
              tone="good"
              title={t('devices.log.heartbeat')}
              detail={t('devices.log.heartbeatDetail')}
            />
            <LogItem
              icon={WifiOff}
              tone="bad"
              title={t('devices.log.timeout')}
              detail={t('devices.log.timeoutDetail')}
            />
            <LogItem
              icon={Radio}
              tone="neutral"
              title={t('devices.log.restart')}
              detail={t('devices.log.restartDetail')}
            />
          </ul>
        </Card>
      </div>
    </div>
  )
}

function LogItem({ icon: Icon, tone, title, detail }) {
  const toneClass =
    tone === 'good' ? 'bg-[#E7F4ED] text-[#146B45]' : tone === 'bad' ? 'bg-[#FAEBE7] text-[#8C3425]' : 'bg-canvas text-ink-muted'
  return (
    <li className="flex items-start gap-2.5">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${toneClass}`}>
        <Icon size={14} />
      </span>
      <div className="min-w-0">
        <p className="text-[12.5px] font-medium text-ink">{title}</p>
        <p className="text-[11.5px] text-ink-faint">{detail}</p>
      </div>
    </li>
  )
}
