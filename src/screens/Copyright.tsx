import { BackButton } from '../components/ui'
import { program } from '../data'
import { t } from '../i18n'

export default function Copyright() {
  return (
    <div className="screen">
      <div className="pad end">
        <BackButton fallback="/settings" />
        <h1>{t('저작권 정보', 'Copyright')}</h1>
        <p className="t14 muted">
          {t(
            '이 앱의 본문은 아델포스 AST 훈련생을 위한 교재 본문이에요. 훈련 밖으로 옮기거나 나누지 말아 주세요.',
            "The texts in this app are study material for Adelpos AST trainees. Please don't copy or share them outside the training.",
          )}
        </p>
        {program.translations.map((x) => (
          <div className="card box" key={x.id}>
            <div className="b">{x.label}</div>
            <p className="t13" style={{ lineHeight: 1.7 }}>{x.copyright}</p>
            {x.id === 'esv' && <a className="t13" href="https://www.esv.org" target="_blank" rel="noreferrer">www.esv.org</a>}
          </div>
        ))}
      </div>
    </div>
  )
}
