import type { ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { t } from '../i18n'

const Svg = ({ size = 22, sw = 1.6, children }: { size?: number; sw?: number; children: ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)
export const BackIcon = () => <Svg><path d="M15 6l-6 6 6 6" /></Svg>
export const CloseIcon = () => <Svg><path d="M6 6l12 12M18 6L6 18" /></Svg>
export const Chevron = () => <Svg size={18}><path d="M9 6l6 6-6 6" /></Svg>
export const CheckIcon = () => <Svg size={26} sw={1.8}><path d="M5 12l5 5 9-10" /></Svg>
const HomeIcon = () => <Svg><path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></Svg>
const BookIcon = () => <Svg><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h11" /></Svg>
const GearIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="3" />
    <path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.3 3h-4l-.4 2.5a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.5h4l.4-2.5a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z" />
  </Svg>
)

export function Tabs() {
  return (
    <nav className="tabs">
      <NavLink to="/" end><HomeIcon />{t('홈', 'Home')}</NavLink>
      <NavLink to="/roadmap"><BookIcon />{t('로드맵', 'Roadmap')}</NavLink>
      <NavLink to="/settings"><GearIcon />{t('설정', 'Settings')}</NavLink>
    </nav>
  )
}

/** 앱 안에서 들어왔으면 이전 화면으로, 주소로 바로 열었으면 fallback으로 */
export function BackButton({ fallback }: { fallback: string }) {
  const navigate = useNavigate()
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback, { replace: true }))
  return (
    <button className="icon-btn" aria-label={t('뒤로', 'Back')} onClick={back}>
      <BackIcon />
    </button>
  )
}

export const ProgressBar = ({ value, max }: { value: number; max: number }) => (
  <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <div style={{ width: `${max ? Math.round((Math.min(value, max) / max) * 100) : 0}%` }} />
  </div>
)
