import { Link, useLocation } from 'react-router-dom'
import { CheckIcon } from '../components/ui'
import { allIds, cardById, weeks } from '../data'
import { addDays, getStatus } from '../lib/schedule'
import { buildQueue } from '../lib/srs'
import { today } from '../now'
import { useStore } from '../store'

export default function Done() {
  const { cards: states } = useStore()
  const session = (useLocation().state ?? { seen: 0, perfect: 0 }) as { seen: number; perfect: number }
  const t = today()
  const { week } = getStatus(t, weeks)
  const { daysToCheck } = getStatus(addDays(t, 1), weeks) // '내일' 기준
  const ids = week ? week.cardIds : allIds
  const tomorrow = buildQueue({ today: addDays(t, 1), weeks, allIds, states })
  const [first, ...rest] = tomorrow.fresh

  return (
    <div className="screen">
      <div className="pad end" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 64px)', gap: 20 }}>
        <div className="check"><CheckIcon /></div>
        <h1 className="center">오늘 분량 끝!</h1>
        <p className="center muted t14">말씀을 또 한 걸음 마음에 새겼어요.</p>
        <div className="stats">
          <div className="card"><b>{session.seen}</b><span className="t12 muted">본 카드</span></div>
          <div className="card"><b>{session.perfect}</b><span className="t12 muted">완벽</span></div>
          <div className="card"><b>{ids.filter((id) => states[id]).length}/{ids.length}</b><span className="t12 muted">{week ? '이번 주' : '전체'}</span></div>
        </div>
        <div className="card box" style={{ gap: 10 }}>
          <div className="t13 b">내일</div>
          <div className="row"><span>복습</span><span>{tomorrow.reviews.length}장</span></div>
          <div className="row"><span>새 카드</span><span>{first ? cardById[first].ref + (rest.length ? ` 외 ${rest.length}장` : '') : '없음'}</span></div>
          {daysToCheck !== null && <div className="row"><span>점검까지</span><span>{daysToCheck > 0 ? `${daysToCheck}일` : '점검 날'}</span></div>}
        </div>
        <div className="spacer" />
        {week && <Link className="btn outline" to={`/week/${week.week}`}>이번 주 본문 이어 읽기</Link>}
        <Link className="btn" to="/" replace>홈으로</Link>
      </div>
    </div>
  )
}
