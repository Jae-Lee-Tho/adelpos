import { Link } from 'react-router-dom'
import { Tabs } from '../components/ui'
import { program, totalVerses, weekLabel, weeks } from '../data'
import { mdDow, t } from '../i18n'
import { getStatus, md } from '../lib/schedule'
import { today } from '../now'
import { useStore } from '../store'

export default function Roadmap() {
  const { cards: states } = useStore()
  const d = today()
  const st = getStatus(d, weeks)
  const current = st.phase === 'week' ? st.week : null
  const final = program.finalExam

  return (
    <div className="screen">
      <div className="pad" style={{ gap: 8 }}>
        <h1>{t('100일의 여정', 'The 100-day journey')}</h1>
        <div className="t13 muted" style={{ marginBottom: 14 }}>
          {t(`${totalVerses}절 + 사도신경 · ${md(final.date)} 파이널`, `${totalVerses} verses + Apostles' Creed · Final ${md(final.date)}`)}
        </div>
        {weeks.map((w) => {
          const n = w.cardIds.length
          const seen = w.cardIds.filter((id) => states[id]).length
          const good = w.cardIds.filter((id) => states[id]?.lastRating === 'good').length
          const status =
            w === current ? `${seen}/${n} · ${t('진행 중', 'in progress')}`
            : w.end < d ? `${good}/${n} ${t('외움', 'memorized')}`
            : seen ? `${seen}/${n} ${t('미리 봄', 'previewed')}`
            : t('예정', 'Upcoming')
          return (
            <Link key={w.week} to={`/week/${w.week}`} className={'card week-row' + (w === current ? ' cur' : '')}>
              <span className="badge">{w.week}</span>
              <span className="col" style={{ flex: 1, gap: 2, minWidth: 0 }}>
                <span className="title">{weekLabel(w)}</span>
                <span className="t12 muted">{md(w.start)} – {md(w.end)}{w.verseCount ? ` · ${t(`${w.verseCount}절`, `${w.verseCount} verses`)}` : ''}</span>
              </span>
              <span className="t12" style={{ whiteSpace: 'nowrap' }}>{status}</span>
            </Link>
          )
        })}
        <div className={'card week-row' + (st.phase === 'final' ? ' cur' : '')}>
          <span className="badge">F</span>
          <span className="col" style={{ flex: 1, gap: 2 }}>
            <span className="title">{t('파이널', 'Final')}</span>
            <span className="t12 muted">{mdDow(final.date)} · {t(final.format, 'Fill in the blanks, 100 questions')}</span>
          </span>
        </div>
      </div>
      <Tabs />
    </div>
  )
}
