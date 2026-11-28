import { Link, Navigate, useParams } from 'react-router-dom'
import { BackButton } from '../components/ui'
import { cardById, translationLabel, unit, weekLabel, weeks } from '../data'
import { mdDow, progress, t } from '../i18n'
import { useStore } from '../store'

export default function Week() {
  const { cards: states, settings } = useStore()
  const week = weeks.find((w) => w.week === Number(useParams().n))
  if (!week) return <Navigate to="/roadmap" replace />

  const tr = settings.translation
  const cards = week.cardIds.map((id) => cardById[id])
  const pending = cards.some((c) => c.texts[tr] === null)
  const good = cards.filter((c) => states[c.id]?.lastRating === 'good').length
  // 한 장을 이어 외우는 주차는 절 번호만, 그 밖(주제별·십계명·사도신경)은 장절 전체를 보여준다
  const sameChapter = new Set(cards.map((c) => c.ref.split(':')[0])).size === 1
  const verseNo = (ref: string) => (sameChapter ? ref.match(/:(\d+(?:-\d+)?)$/)?.[1] : undefined)
  const numbered = cards.every((c) => verseNo(c.ref))

  return (
    <div className="screen">
      <div className="col" style={{ padding: 'calc(env(safe-area-inset-top) + 28px) 20px 12px', gap: 8 }}>
        <BackButton fallback="/roadmap" />
        <div className="ref">{t(`${week.week}주차 · 점검`, `Week ${week.week} · Check`)} {week.checkDates.map(mdDow).join(' · ')}</div>
        <h1>{weekLabel(week)}</h1>
        <div className="t12 muted">{translationLabel(tr)} · {progress(good, cards.length, unit(week))}</div>
        {weekLabel(week) !== week.title && !weekLabel(week).includes(week.range) && <div className="t12 muted">{week.range}</div>}
      </div>
      <div className="card passage" style={{ flex: 1 }}>
        {pending && (
          <div className="t12 muted">
            {t(`${translationLabel(tr)} 본문 준비 중 · 우리말성경으로 보여드려요`, `${translationLabel(tr)} isn't ready yet · showing 우리말성경`)}
          </div>
        )}
        <ol>
          {cards.map((c) => {
            const own = c.texts[tr]
            // 예전 3버튼 기록('거의')은 '다시'로 본다
            const rating = states[c.id]?.lastRating
            const status = rating && (rating === 'good' ? 'good' : 'again')
            return (
              <li key={c.id}>
                {numbered && <span className="no">{verseNo(c.ref)}</span>}
                <span className="col" style={{ flex: 1, gap: 4 }}>
                  {!numbered && <span className="ref">{c.ref}</span>}
                  <span className={'text' + (own === null ? ' pending' : tr === 'esv' ? ' en' : '')}>{own ?? c.texts.woorimal}</span>
                  <span className={'status ' + (status ?? '')}>
                    {status === 'good' ? t('완벽', 'Got it') : status ? t('다시', 'Again') : t('새 카드', 'New')}
                    {tr === 'esv' && own !== null && ' · ESV'}
                  </span>
                </span>
              </li>
            )
          })}
        </ol>
      </div>
      <div style={{ padding: '16px 20px calc(env(safe-area-inset-bottom) + 32px)', position: 'sticky', bottom: 0, background: 'linear-gradient(transparent, var(--bg) 16px)' }}>
        <Link className="btn" to={`/study?week=${week.week}`}>{t('이 본문 학습하기', 'Study this passage')}</Link>
      </div>
    </div>
  )
}
