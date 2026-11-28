import { Link } from 'react-router-dom'
import { program, toEnglish, totalVerses, weeks } from '../data'
import { monthDay, t } from '../i18n'

export default function Welcome() {
  const { themeVerse } = program
  return (
    <div className="screen">
      <div className="pad end" style={{ padding: 'calc(env(safe-area-inset-top) + 48px) 32px calc(env(safe-area-inset-bottom) + 40px)', gap: 0 }}>
        <div className="eyebrow">ADELPOS SCRIPTURE TRAINING</div>
        <h1 style={{ marginTop: 12, fontSize: 34, lineHeight: 1.3 }}>{t('100일, 말씀을', '100 days, the Word')}<br />{t('마음판에', 'on your heart')}</h1>
        <div className="rule" style={{ margin: '28px 0' }} />
        <div className="card col" style={{ padding: '24px 22px', gap: 14 }}>
          <p className="serif" style={{ fontSize: 17, lineHeight: 1.9 }}>{themeVerse.text}</p>
          <div className="ref">{t(themeVerse.ref, toEnglish(themeVerse.ref))}</div>
        </div>
        <div className="col muted t14" style={{ marginTop: 28, gap: 8, lineHeight: 1.6 }}>
          <div>{monthDay(program.start)} – {monthDay(program.end)} · {t(`${weeks.length}주`, `${weeks.length} weeks`)}</div>
          <div>{t(`성경 ${totalVerses}절과 사도신경`, `${totalVerses} verses and the Apostles' Creed`)}</div>
        </div>
        <div className="spacer" style={{ minHeight: 28 }} />
        <Link className="btn" to="/translation">{t('시작하기', 'Get started')}</Link>
        <div className="center t12 muted" style={{ marginTop: 14 }}>{t('로그인 없이 이 기기에 진도가 저장돼요', 'No login. Your progress is saved on this device.')}</div>
      </div>
    </div>
  )
}
