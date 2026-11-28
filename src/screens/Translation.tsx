import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackButton } from '../components/ui'
import { isReady, program, type Translation } from '../data'
import { t } from '../i18n'
import { update, useStore } from '../store'

const SAMPLE: Record<Translation, string> = {
  woorimal: '여호와는 나의 목자이시니…',
  krv: '대한성서공회',
  esv: 'English Standard Version',
}
const ro = (tr: Translation) => (tr === 'esv' ? '로' : '으로')

export default function TranslationPick() {
  const { settings, onboarded } = useStore()
  const [picked, setPicked] = useState(settings.translation)
  const navigate = useNavigate()
  const label = program.translations.find((x) => x.id === picked)!.label

  const confirm = () => {
    update({ settings: { ...settings, translation: picked }, onboarded: true })
    if (onboarded) navigate(-1)
    else navigate('/', { replace: true })
  }

  return (
    <div className="screen">
      <div className="pad end" style={{ padding: 'calc(env(safe-area-inset-top) + 28px) 28px calc(env(safe-area-inset-bottom) + 40px)', gap: 0 }}>
        <BackButton fallback={onboarded ? '/settings' : '/welcome'} />
        <h1 style={{ marginTop: 16, fontSize: 26 }}>{t('어떤 번역본으로', 'Which translation')}<br />{t('암송하시나요?', 'are you memorizing?')}</h1>
        <p className="muted t14" style={{ marginTop: 12 }}>
          {t(
            'AST 신청서에서 고른 번역본을 선택하세요. 검사는 이 번역본 기준으로 한 글자도 틀리지 않아야 해요.',
            "Choose the translation you picked on your AST application. You'll be checked word for word in this translation.",
          )}
        </p>
        <div className="col" style={{ gap: 12, marginTop: 28 }} role="radiogroup" aria-label={t('번역본', 'Translation')}>
          {program.translations.map((x) => (
            <button key={x.id} role="radio" aria-checked={x.id === picked} className={'card option' + (x.id === picked ? ' on' : '')} onClick={() => setPicked(x.id)}>
              <span className="col" style={{ gap: 4 }}>
                <span className="b" style={{ fontSize: 17 }}>{x.label}</span>
                <span className="serif t13 muted">{SAMPLE[x.id]}</span>
              </span>
              {!isReady(x.id) && <span className="pill">{t('준비 중', 'Coming soon')}</span>}
              <span className="dot" />
            </button>
          ))}
        </div>
        {!isReady(picked) && (
          <p className="notice" style={{ marginTop: 16 }}>
            {t(
              `${label} 본문은 준비 중이에요. 준비될 때까지 우리말성경 본문을 회색으로 보여드려요. 진도는 그대로 이어져요.`,
              `The ${label} text isn't ready yet. Until it is, you'll see the 우리말성경 text in gray. Your progress carries over.`,
            )}
          </p>
        )}
        <div className="spacer" style={{ minHeight: 28 }} />
        <div className="center t12 muted" style={{ marginBottom: 14, lineHeight: 1.6 }}>
          {t('나중에 설정에서 바꿀 수 있어요. 진도는 그대로 유지돼요.', 'You can change this later in Settings. Your progress stays.')}
        </div>
        <button className="btn" onClick={confirm}>
          {onboarded ? t(`${label}${ro(picked)} 바꾸기`, `Switch to ${label}`) : t(`${label}${ro(picked)} 시작`, `Start with ${label}`)}
        </button>
      </div>
    </div>
  )
}
