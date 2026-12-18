import { useState } from 'react'
import { Check, KeyRound, Plug, Save, UserRound } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Select,
  Toggle,
} from '../components/ui'
import { apiBaseUrl, isMockMode } from '../lib/api'
import { useLanguage } from '../i18n/LanguageProvider'
import { cropLabel } from '../i18n/localize'

export default function Settings() {
  const { t, td, language, setLanguage } = useLanguage()
  const [profile, setProfile] = useState({
    name: 'Arun Kumar',
    email: 'arun.kumar@example.com',
    phone: '+91 98765 43210',
  })
  const [farmInfo, setFarmInfo] = useState({
    farm: 'Periyar Field Station',
    location: 'Thanjavur, Tamil Nadu',
    area: '2.4 ha',
    crop: 'Rice',
  })
  const [prefs, setPrefs] = useState({
    alerts: true,
    autoAnalysis: false,
    tamil: true,
    metric: true,
  })
  const [saved, setSaved] = useState(false)

  const save = () => {
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  const setProfileField = (key) => (event) =>
    setProfile((prev) => ({ ...prev, [key]: event.target.value }))
  const setFarmField = (key) => (event) =>
    setFarmInfo((prev) => ({ ...prev, [key]: event.target.value }))
  const setPref = (key) => (value) => setPrefs((prev) => ({ ...prev, [key]: value }))

  return (
    <div className="animate-rise">
      <PageHeader
        title={t('settings.title')}
        description={t('settings.description')}
        meta={<span className="text-[12px] text-ink-faint">{t('settings.note')}</span>}
      >
        <Button onClick={save} size="md">
          {saved ? <Check size={15} /> : <Save size={15} />}
          {saved ? t('settings.saved') : t('settings.saveChanges')}
        </Button>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t('settings.profile')}
            description={t('settings.profileDesc')}
            action={
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-[13px] font-bold text-brand-700">
                {profile.initials}
              </span>
            }
          />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label={t('settings.fullName')} htmlFor="profile-name">
              <Input id="profile-name" value={profile.name} onChange={setProfileField('name')} />
            </Field>
            <Field label={t('settings.email')} htmlFor="profile-email">
              <Input id="profile-email" type="email" value={profile.email} onChange={setProfileField('email')} />
            </Field>
            <Field label={t('settings.phone')} htmlFor="profile-phone">
              <Input id="profile-phone" value={profile.phone} onChange={setProfileField('phone')} />
            </Field>
          </div>
        </Card>

        <Card>
          <CardHeader title={t('settings.farmProfile')} description={t('settings.farmProfileDesc')} />
          <div className="mt-5 space-y-4">
            <Field label={t('settings.farmName')} htmlFor="farm-name">
              <Input id="farm-name" value={farmInfo.farm} onChange={setFarmField('farm')} />
            </Field>
            <Field label={t('settings.location')} htmlFor="farm-location">
              <Input id="farm-location" value={farmInfo.location} onChange={setFarmField('location')} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('settings.area')} htmlFor="farm-area">
                <Input id="farm-area" value={farmInfo.area} onChange={setFarmField('area')} />
              </Field>
              <Field label={t('settings.primaryCrop')} htmlFor="farm-crop">
                <Select id="farm-crop" value={farmInfo.crop} onChange={setFarmField('crop')}>
                  <option value="Rice">{cropLabel(t, 'Rice')}</option>
                  <option value="Millets">{cropLabel(t, 'Millets')}</option>
                  <option value="Vegetables">{cropLabel(t, 'Vegetables')}</option>
                </Select>
              </Field>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title={t('settings.preferences')} description={t('settings.preferencesDesc')} />
          <div className="mt-2 divide-y divide-line">
            <Toggle label={t('settings.advisoryAlerts')} description={t('settings.advisoryAlertsDesc')} checked={prefs.alerts} onChange={setPref('alerts')} />
            <Toggle label={t('settings.autoAnalysis')} description={t('settings.autoAnalysisDesc')} checked={prefs.autoAnalysis} onChange={setPref('autoAnalysis')} />
            <Toggle label={t('settings.showTamil')} description={t('settings.showTamilDesc')} checked={prefs.tamil} onChange={setPref('tamil')} />
            <Toggle label={t('settings.metricUnits')} description={t('settings.metricUnitsDesc')} checked={prefs.metric} onChange={setPref('metric')} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title={t('settings.apiIntegration')}
            description={t('settings.apiIntegrationDesc')}
            action={
              <Badge tone={isMockMode ? 'warn' : 'good'} dot>
                {isMockMode ? t('settings.previewData') : t('settings.liveApi')}
              </Badge>
            }
          />
          <div className="mt-5 space-y-3">
            <div className="rounded-lg border border-line bg-canvas px-4 py-3">
              <p className="text-[11.5px] font-medium text-ink-faint">{t('settings.baseUrl')}</p>
              <p className="num mt-0.5 text-[12.5px] font-medium text-ink">{apiBaseUrl}</p>
            </div>
            <div className="rounded-lg border border-line bg-canvas px-4 py-3">
              <p className="text-[11.5px] font-medium text-ink-faint">{t('settings.mode')}</p>
              <p className="mt-0.5 text-[12.5px] font-medium text-ink">
                {isMockMode ? t('settings.mockAdapter') : t('settings.fastapiAdapter')}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-line px-4 py-3">
            <KeyRound size={15} className="mt-0.5 shrink-0 text-brand-600" />
            <p className="text-[11.5px] leading-relaxed text-ink-muted">
              {t('settings.credentialsNote')}
            </p>
          </div>

          <div className="mt-3 flex items-center gap-2 text-[11.5px] text-ink-faint">
            <Plug size={13} />
            {t('settings.toggleWith')} <span className="num">VITE_USE_MOCK</span>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <UserRound size={17} />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-ink">
                {t('settings.signedInAs', { name: profile.name })}
              </p>
              <p className="text-[11.5px] text-ink-faint">
                {t('settings.owner', { farm: farmInfo.farm })}
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm">
            {t('settings.signOut')}
          </Button>
        </div>
      </Card>
    </div>
  )
}