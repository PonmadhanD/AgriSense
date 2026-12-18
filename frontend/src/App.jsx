import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AppShell from './layout/AppShell'
import Dashboard from './pages/Dashboard'
import LiveMonitoring from './pages/LiveMonitoring'
import SoilAnalysis from './pages/SoilAnalysis'
import CropRecommendation from './pages/CropRecommendation'
import FertilizerRecommendation from './pages/FertilizerRecommendation'
import Irrigation from './pages/Irrigation'
import HistoryAnalytics from './pages/HistoryAnalytics'
import DeviceManagement from './pages/DeviceManagement'
import Settings from './pages/Settings'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="monitoring" element={<LiveMonitoring />} />
          <Route path="analysis" element={<SoilAnalysis />} />
          <Route path="crops" element={<CropRecommendation />} />
          <Route path="fertilizer" element={<FertilizerRecommendation />} />
          <Route path="irrigation" element={<Irrigation />} />
          <Route path="history" element={<HistoryAnalytics />} />
          <Route path="devices" element={<DeviceManagement />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}
