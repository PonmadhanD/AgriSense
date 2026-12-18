import {
  Activity,
  Cpu,
  Droplets,
  FlaskConical,
  History,
  LayoutDashboard,
  Microscope,
  Settings,
  Sprout,
} from 'lucide-react'

/**
 * Navigation structure. Labels are translation keys resolved in the sidebar so
 * the whole app follows the selected language.
 */
export const navGroups = [
  {
    labelKey: 'nav.overview',
    items: [{ to: '/', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    labelKey: 'nav.soilIntelligence',
    items: [
      { to: '/monitoring', labelKey: 'nav.liveMonitoring', icon: Activity },
      { to: '/analysis', labelKey: 'nav.soilAnalysis', icon: Microscope },
      { to: '/crops', labelKey: 'nav.cropRecommendation', icon: Sprout },
      { to: '/fertilizer', labelKey: 'nav.fertilizerRecommendation', icon: FlaskConical },
      { to: '/irrigation', labelKey: 'nav.irrigationManagement', icon: Droplets },
    ],
  },
  {
    labelKey: 'nav.records',
    items: [{ to: '/history', labelKey: 'nav.historyAnalytics', icon: History }],
  },
  {
    labelKey: 'nav.system',
    items: [
      { to: '/devices', labelKey: 'nav.deviceManagement', icon: Cpu },
      { to: '/settings', labelKey: 'nav.profileSettings', icon: Settings },
    ],
  },
]

export const flatNav = navGroups.flatMap((group) => group.items)

export const titleForPath = (pathname, t = (key) => key) => {
  const match = [...flatNav]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)))
  return t(match?.labelKey ?? 'nav.dashboard')
}
