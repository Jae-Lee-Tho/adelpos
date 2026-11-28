import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Copyright from './screens/Copyright'
import Done from './screens/Done'
import Home from './screens/Home'
import Roadmap from './screens/Roadmap'
import Settings from './screens/Settings'
import Study from './screens/Study'
import TranslationPick from './screens/Translation'
import Week from './screens/Week'
import Welcome from './screens/Welcome'
import { useStore } from './store'

export default function App() {
  const { onboarded, settings } = useStore()
  const { pathname } = useLocation()

  useEffect(() => {
    document.documentElement.style.setProperty('--fs', String(settings.fontScale))
  }, [settings.fontScale])
  useEffect(() => {
    document.documentElement.lang = settings.lang
  }, [settings.lang])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (!onboarded)
    return (
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/translation" element={<TranslationPick />} />
        <Route path="*" element={<Navigate to="/welcome" replace />} />
      </Routes>
    )
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/study" element={<Study />} />
      <Route path="/done" element={<Done />} />
      <Route path="/week/:n" element={<Week />} />
      <Route path="/roadmap" element={<Roadmap />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/translation" element={<TranslationPick />} />
      <Route path="/copyright" element={<Copyright />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
