import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackButton } from '../components/ui'
import { isReady, program, type Translation } from '../data'
import { update, useStore } from '../store'

const SAMPLE: Record<Translation, string> = {
  woorimal: '여호와는 나의 목자이시니…',
  krv: '대한성서공회',
  esv: 'English Standard Version',
}
const ro = (t: Translation) => (t === 'esv' ? '로' : '으로')

export default function TranslationPick() {
  const { settings, onboarded } = useStore()
  const [picked, setPicked] = useState(settings.translation)
  const navigate = useNavigate()
  const label = program.translations.find((t) => t.id === picked)!.label

  const confirm = () => {
    update({ settings: { ...settings, translation: picked }, onboarded: true })
    if (onboarded) navigate(-1)
    else navigate('/', { replace: true })
  }

  return (
    <div className="screen">
      <div className="pad end" style={{ padding: 'calc(env(safe-area-inset-top) + 28px) 28px calc(env(safe-area-inset-bottom) + 40px)', gap: 0 }}>
        <BackButton fallback={onboarded ? '/settings' : '/welcome'} />
        <h1 style={{ marginTop: 16, fontSize: 26 }}>어떤 번역본으로<br />암송하시나요?</h1>
        <p className="muted t14" style={{ marginTop: 12 }}>
          AST 신청서에서 고른 번역본을 선택하세요. 검사는 이 번역본 기준으로 한 글자도 틀리지 않아야 해요.
        </p>
        <div className="col" style={{ gap: 12, marginTop: 28 }} role="radiogroup" aria-label="번역본">
          {program.translations.map((t) => (
            <button key={t.id} role="radio" aria-checked={t.id === picked} className={'card option' + (t.id === picked ? ' on' : '')} onClick={() => setPicked(t.id)}>
              <span className="col" style={{ gap: 4 }}>
                <span className="b" style={{ fontSize: 17 }}>{t.label}</span>
                <span className="serif t13 muted">{SAMPLE[t.id]}</span>
              </span>
              {!isReady(t.id) && <span className="pill">준비 중</span>}
              <span className="dot" />
            </button>
          ))}
        </div>
        {!isReady(picked) && (
          <p className="notice" style={{ marginTop: 16 }}>
            {label} 본문은 준비 중이에요. 준비될 때까지 우리말성경 본문을 회색으로 보여드려요. 진도는 그대로 이어져요.
          </p>
        )}
        <div className="spacer" style={{ minHeight: 28 }} />
        <div className="center t12 muted" style={{ marginBottom: 14, lineHeight: 1.6 }}>나중에 설정에서 바꿀 수 있어요. 진도는 그대로 유지돼요.</div>
        <button className="btn" onClick={confirm}>{label}{ro(picked)} {onboarded ? '바꾸기' : '시작'}</button>
      </div>
    </div>
  )
}
