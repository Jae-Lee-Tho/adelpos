import { Link } from 'react-router-dom'
import { ProgressBar, Tabs } from '../components/ui'
import { allIds, program, translationLabel, unit, weekLabel, weeks } from '../data'
import { dow, getStatus, md, mdDow } from '../lib/schedule'
import { buildQueue, streak } from '../lib/srs'
import { today, todayOverride } from '../now'
import { useStore } from '../store'

const DAYS = ['주일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일']
/** 금요일은 아델홀 5:30pm, 토요일은 Zoom 8pm */
export const checkPlace = (d: string) => (dow(d) === 5 ? { where: '아델홀', when: '5:30pm' } : { where: 'Zoom', when: '8pm' })
const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

export default function Home() {
  const { cards: states, log, settings } = useStore()
  const t = today()
  const st = getStatus(t, weeks)
  const { week, phase } = st
  const q = buildQueue({ today: t, weeks, allIds, states })
  const total = q.reviews.length + q.fresh.length
  const ids = week ? week.cardIds : allIds
  const memorized = ids.filter((id) => states[id]?.lastRating === 'good').length
  const u = unit(week)
  const days = streak(log, t)
  const next = week && weeks[weeks.indexOf(week) + 1]
  const final = program.finalExam

  return (
    <div className="screen">
      <div className="pad">
        <div className="between" style={{ alignItems: 'baseline' }}>
          <div className="t13 muted">{+t.slice(5, 7)}월 {+t.slice(8)}일 {DAYS[dow(t)]}</div>
          <div className="t12 muted">{translationLabel(settings.translation)}</div>
        </div>
        <h1>오늘도 말씀 앞에<br />잠시 머물러요</h1>

        {st.checkToday && (
          <div className="notice">
            오늘 {st.checkToday.week}주차 점검 ({'일월화수목금토'[dow(t)]} {checkPlace(t).when} {checkPlace(t).where})
          </div>
        )}

        <div className="card col" style={{ padding: 20, gap: 14 }}>
          <div className="between">
            <div className="ref">{week ? `${week.week}주차 · ${md(week.start)} – ${md(week.end)}` : `파이널 · ${mdDow(final.date)}`}</div>
            <div className="pill">
              {phase === 'before' ? `시작까지 D-${st.daysToStart}`
                : phase === 'final' ? (t === final.date ? '오늘 파이널' : '전 범위')
                : st.daysToCheck === 0 ? '점검 D-Day' : `점검 D-${st.daysToCheck}`}
            </div>
          </div>
          <div className="serif" style={{ fontSize: 22, fontWeight: 700 }}>{week ? weekLabel(week) : '전 범위 복습'}</div>
          <div className="col" style={{ gap: 6 }}>
            <ProgressBar value={memorized} max={ids.length} />
            <div className="t12 muted">{ids.length}{u} 중 {memorized}{u} 외움</div>
          </div>
          {total > 0 ? (
            <Link className="btn start" to="/study">
              <span>오늘 학습 시작</span>
              <small>새 카드 {q.fresh.length} · 복습 {q.reviews.length} · 약 {Math.max(1, Math.round(total * 0.8))}분</small>
            </Link>
          ) : (
            <div className="btn start rest">
              <span>오늘 분량을 마쳤어요</span>
              <small>내일 또 만나요</small>
            </div>
          )}
          {week && <Link className="t13 center" style={{ padding: '6px 0' }} to={`/week/${week.week}`}>이번 주 본문 이어 읽기</Link>}
        </div>

        <div className="card box">
          {week ? (
            <>
              <div className="t13 b">{phase === 'before' ? '1주차 일정' : '이번 주 일정'}</div>
              {week.checkDates.map((d) => (
                <div className="row" key={d}><span>점검 · {checkPlace(d).where}</span><span>{mdDow(d)} {checkPlace(d).when}</span></div>
              ))}
              <div className="row"><span>다음 본문</span><span>{next ? weekLabel(next) : '파이널'}</span></div>
            </>
          ) : (
            <>
              <div className="t13 b">파이널</div>
              <div className="row"><span>날짜</span><span>{mdDow(final.date)}</span></div>
              <div className="row"><span>형식</span><span>{final.format}</span></div>
              <div className="row"><span>통과</span><span>{Math.round(final.pass * 100)}% 이상</span></div>
            </>
          )}
        </div>

        {!standalone() && (
          <div className="notice t12">
            <b>홈 화면에 추가</b> · 아이폰: 공유 → 홈 화면에 추가 · 안드로이드: 메뉴(⋮) → 홈 화면에 추가
          </div>
        )}

        <div className="t12 muted center">
          {days > 0 ? `${days}일째 함께 걷는 중` : log.length ? '오늘 다시 시작해요' : '오늘 첫걸음을 떼어 봐요'}
        </div>
        {todayOverride && <div className="t12 center" style={{ color: 'var(--danger)' }}>개발용 날짜 적용 중: {todayOverride}</div>}
      </div>
      <Tabs />
    </div>
  )
}
