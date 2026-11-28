import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FlipCard from '../components/FlipCard'
import { CloseIcon, ProgressBar } from '../components/ui'
import { allIds, cardById, groupLabel, refLabel, weeks } from '../data'
import { t } from '../i18n'
import { hint } from '../lib/hint'
import { buildQueue, rate, requeue, type Grade } from '../lib/srs'
import { now, today } from '../now'
import { getState, update, useStore } from '../store'

const GRADES: Grade[] = ['again', 'good']
const gradeLabel = (g: Grade) => (g === 'good' ? t('완벽', 'Got it') : t('다시', 'Again'))

export default function Study() {
  const { cards: states, log, settings } = useStore()
  const [params] = useSearchParams()
  // /study → 오늘의 학습, /study?week=3 → 그 주차 카드 전체 (미리 공부·추가 연습)
  const [session] = useState(() => {
    const s = getState().cards
    const week = weeks.find((w) => w.week === Number(params.get('week')))
    const q = buildQueue({ today: today(), weeks, allIds, states: s })
    const ids = week ? week.cardIds : [...q.reviews, ...q.fresh]
    return { ids, fresh: new Set(ids.filter((id) => !s[id])) }
  })
  const [queue, setQueue] = useState(session.ids)
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [results, setResults] = useState<Record<string, Grade>>({})

  const done = pos >= queue.length
  if (done) {
    const grades = Object.values(results)
    return (
      <div className="screen pad study">
        <Header pos={queue.length} len={queue.length} />
        <div className="col center" style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          <div className="serif" style={{ fontSize: 22, fontWeight: 700 }}>{t('오늘 분량을 마쳤어요', "You're done for today")}</div>
          <Link className="btn" to="/done" replace state={{ seen: grades.length, perfect: grades.filter((g) => g === 'good').length }}>{t('결과 보기', 'See results')}</Link>
        </div>
      </div>
    )
  }

  const id = queue[pos]
  const card = cardById[id]
  const tr = settings.translation
  const own = card.texts[tr]
  const text = own ?? card.texts.woorimal ?? ''
  const english = tr === 'esv' && own !== null

  const grade = (g: Grade) => {
    const at = now()
    update({
      cards: { ...states, [id]: rate(states[id], g, at) },
      log: [...log, { cardId: id, rating: g, at: at.toISOString() }],
    })
    setResults({ ...results, [id]: g })
    setQueue(requeue(queue, pos, g))
    setPos(pos + 1)
    setFlipped(false)
  }

  return (
    <div className="screen pad study">
      <Header pos={pos} len={queue.length} />
      <div style={{ display: 'flex', gap: 8 }}>
        <span className="pill" style={{ fontWeight: 400 }}>{session.fresh.has(id) ? t('새 카드', 'New') : t('복습', 'Review')}</span>
        <span className="t12 muted" style={{ padding: '4px 0' }}>{groupLabel(card)} · {t(`${card.week}주차`, `Week ${card.week}`)}</span>
      </div>
      <FlipCard
        key={pos}
        flipped={flipped}
        onFlip={() => setFlipped(!flipped)}
        front={
          <>
            <span className="ref">{refLabel(card)}</span>
            <span className="hint">{hint(text, settings.hintLevel, english)}</span>
            <span className="t12 muted">{t('눌러서 말씀 보기', 'Tap to see the verse')}</span>
          </>
        }
        back={
          <>
            <span className="ref">{refLabel(card)}</span>
            {own === null && <span className="t12 muted">{t('이 번역본 본문 준비 중 · 우리말성경으로 보여드려요', "This translation isn't ready yet · showing 우리말성경")}</span>}
            <span className={'verse' + (own === null ? ' pending' : '') + (english ? ' en' : '')}>{text}</span>
            <span className="t12 muted">{english && 'ESV · '}{t('다시 눌러 힌트로', 'Tap again for the hint')}</span>
          </>
        }
      />
      {flipped ? (
        <div className="rating">
          {GRADES.map((g) => (
            <button key={g} className={g} onClick={() => grade(g)}>{gradeLabel(g)}</button>
          ))}
        </div>
      ) : (
        <div className="rating-wait">{t('먼저 떠올려 보고, 카드를 눌러 확인하세요', 'Recall it first, then tap the card to check')}</div>
      )}
    </div>
  )
}

function Header({ pos, len }: { pos: number; len: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Link className="icon-btn" to="/" aria-label={t('학습 닫기', 'Close')}><CloseIcon /></Link>
      <div style={{ flex: 1 }}><ProgressBar value={pos} max={len} /></div>
      <div className="t13 muted" style={{ minWidth: 36, textAlign: 'right' }}>{Math.min(pos + 1, len)} / {len}</div>
    </div>
  )
}
