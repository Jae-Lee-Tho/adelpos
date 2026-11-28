import { Link } from 'react-router-dom'
import { Tabs } from '../components/ui'
import { program, totalVerses, weekLabel, weeks } from '../data'
import { getStatus, md, mdDow } from '../lib/schedule'
import { today } from '../now'
import { useStore } from '../store'

export default function Roadmap() {
  const { cards: states } = useStore()
  const t = today()
  const st = getStatus(t, weeks)
  const current = st.phase === 'week' ? st.week : null
  const final = program.finalExam

  return (
    <div className="screen">
      <div className="pad" style={{ gap: 8 }}>
        <h1>100일의 여정</h1>
        <div className="t13 muted" style={{ marginBottom: 14 }}>{totalVerses}절 + 사도신경 · {md(final.date)} 파이널</div>
        {weeks.map((w) => {
          const n = w.cardIds.length
          const seen = w.cardIds.filter((id) => states[id]).length
          const good = w.cardIds.filter((id) => states[id]?.lastRating === 'good').length
          const status = w === current ? `${seen}/${n} · 진행 중` : w.end < t ? `${good}/${n} 외움` : seen ? `${seen}/${n} 미리 봄` : '예정'
          return (
            <Link key={w.week} to={`/week/${w.week}`} className={'card week-row' + (w === current ? ' cur' : '')}>
              <span className="badge">{w.week}</span>
              <span className="col" style={{ flex: 1, gap: 2, minWidth: 0 }}>
                <span className="title">{weekLabel(w)}</span>
                <span className="t12 muted">{md(w.start)} – {md(w.end)}{w.verseCount ? ` · ${w.verseCount}절` : ''}</span>
              </span>
              <span className="t12" style={{ whiteSpace: 'nowrap' }}>{status}</span>
            </Link>
          )
        })}
        <div className={'card week-row' + (st.phase === 'final' ? ' cur' : '')}>
          <span className="badge">F</span>
          <span className="col" style={{ flex: 1, gap: 2 }}>
            <span className="title">파이널</span>
            <span className="t12 muted">{mdDow(final.date)} · {final.format}</span>
          </span>
        </div>
      </div>
      <Tabs />
    </div>
  )
}
