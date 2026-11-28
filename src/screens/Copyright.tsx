import { BackButton } from '../components/ui'
import { program } from '../data'

export default function Copyright() {
  return (
    <div className="screen">
      <div className="pad end">
        <BackButton fallback="/settings" />
        <h1>저작권 정보</h1>
        <p className="t14 muted">이 앱의 본문은 아델포스 AST 훈련생을 위한 교재 본문이에요. 훈련 밖으로 옮기거나 나누지 말아 주세요.</p>
        {program.translations.map((t) => (
          <div className="card box" key={t.id}>
            <div className="b">{t.label}</div>
            <p className="t13" style={{ lineHeight: 1.7 }}>{t.copyright}</p>
            {t.id === 'esv' && <a className="t13" href="https://www.esv.org" target="_blank" rel="noreferrer">www.esv.org</a>}
          </div>
        ))}
      </div>
    </div>
  )
}
