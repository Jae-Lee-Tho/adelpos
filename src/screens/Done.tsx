import { Link, useLocation } from 'react-router-dom'
import { CheckIcon } from '../components/ui'
import { allIds, cardById, refLabel, weeks } from '../data'
import { t } from '../i18n'
import { addDays, getStatus } from '../lib/schedule'
import { buildQueue } from '../lib/srs'
import { today } from '../now'
import { useStore } from '../store'

export default function Done() {
  const { cards: states } = useStore()
  const session = (useLocation().state ?? { seen: 0, perfect: 0 }) as { seen: number; perfect: number }
  const d = today()
  const { week } = getStatus(d, weeks)
  const { daysToCheck } = getStatus(addDays(d, 1), weeks) // '내일' 기준
  const ids = week ? week.cardIds : allIds
  const tomorrow = buildQueue({ today: addDays(d, 1), weeks, allIds, states })
  const [first, ...rest] = tomorrow.fresh

  return (
    <div className="screen">
      <div className="pad end" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 64px)', gap: 20 }}>
        <div className="check"><CheckIcon /></div>
        <h1 className="center">{t('오늘 분량 끝!', 'Done for today!')}</h1>
        <p className="center muted t14">{t('말씀을 또 한 걸음 마음에 새겼어요.', 'One more step of the Word on your heart.')}</p>
        <div className="stats">
          <div className="card"><b>{session.seen}</b><span className="t12 muted">{t('본 카드', 'Cards')}</span></div>
          <div className="card"><b>{session.perfect}</b><span className="t12 muted">{t('완벽', 'Got it')}</span></div>
          <div className="card"><b>{ids.filter((id) => states[id]).length}/{ids.length}</b><span className="t12 muted">{week ? t('이번 주', 'This week') : t('전체', 'Total')}</span></div>
        </div>
        <div className="card box" style={{ gap: 10 }}>
          <div className="t13 b">{t('내일', 'Tomorrow')}</div>
          <div className="row"><span>{t('복습', 'Review')}</span><span>{t(`${tomorrow.reviews.length}장`, `${tomorrow.reviews.length} cards`)}</span></div>
          <div className="row">
            <span>{t('새 카드', 'New')}</span>
            <span>{first ? refLabel(cardById[first]) + (rest.length ? t(` 외 ${rest.length}장`, ` +${rest.length} more`) : '') : t('없음', 'None')}</span>
          </div>
          {daysToCheck !== null && (
            <div className="row">
              <span>{t('점검까지', 'Until check')}</span>
              <span>{daysToCheck > 0 ? t(`${daysToCheck}일`, `${daysToCheck} days`) : t('점검 날', 'Check day')}</span>
            </div>
          )}
        </div>
        <div className="spacer" />
        {week && <Link className="btn outline" to={`/week/${week.week}`}>{t('이번 주 본문 이어 읽기', "Read this week's passage")}</Link>}
        <Link className="btn" to="/" replace>{t('홈으로', 'Home')}</Link>
      </div>
    </div>
  )
}
