import { Link } from 'react-router-dom'
import { ProgressBar, Tabs } from '../components/ui'
import { allIds, program, translationLabel, unit, weekLabel, weeks } from '../data'
import { longDate, mdDow, progress, t } from '../i18n'
import { dow, getStatus, md } from '../lib/schedule'
import { buildQueue, streak } from '../lib/srs'
import { today, todayOverride } from '../now'
import { useStore } from '../store'

/** 금요일은 아델홀 5:30pm, 토요일은 Zoom 8pm */
const checkPlace = (d: string) => (dow(d) === 5 ? { where: t('아델홀', 'Adel Hall'), when: '5:30pm' } : { where: 'Zoom', when: '8pm' })
const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

export default function Home() {
  const { cards: states, log, settings } = useStore()
  const d = today()
  const st = getStatus(d, weeks)
  const { week, phase } = st
  const q = buildQueue({ today: d, weeks, allIds, states })
  const total = q.reviews.length + q.fresh.length
  const ids = week ? week.cardIds : allIds
  const memorized = ids.filter((id) => states[id]?.lastRating === 'good').length
  const days = streak(log, d)
  const next = week && weeks[weeks.indexOf(week) + 1]
  const final = program.finalExam
  const minutes = Math.max(1, Math.round(total * 0.8))

  return (
    <div className="screen">
      <div className="pad">
        <div className="between" style={{ alignItems: 'baseline' }}>
          <div className="t13 muted">{longDate(d)}</div>
          <div className="t12 muted">{translationLabel(settings.translation)}</div>
        </div>
        <h1>{t('오늘도 말씀 앞에', 'Pause a moment')}<br />{t('잠시 머물러요', 'before the Word today')}</h1>

        {st.checkToday && (
          <div className="notice">
            {t(
              `오늘 ${st.checkToday.week}주차 점검 (${'일월화수목금토'[dow(d)]} ${checkPlace(d).when} ${checkPlace(d).where})`,
              `Week ${st.checkToday.week} check today (${checkPlace(d).when}, ${checkPlace(d).where})`,
            )}
          </div>
        )}

        <div className="card col" style={{ padding: 20, gap: 14 }}>
          <div className="between">
            <div className="ref">
              {week ? `${t(`${week.week}주차`, `Week ${week.week}`)} · ${md(week.start)} – ${md(week.end)}` : `${t('파이널', 'Final')} · ${mdDow(final.date)}`}
            </div>
            <div className="pill">
              {phase === 'before' ? t(`시작까지 D-${st.daysToStart}`, `Starts in D-${st.daysToStart}`)
                : phase === 'final' ? (d === final.date ? t('오늘 파이널', 'Final today') : t('전 범위', 'All passages'))
                : st.daysToCheck === 0 ? t('점검 D-Day', 'Check D-Day') : t(`점검 D-${st.daysToCheck}`, `Check D-${st.daysToCheck}`)}
            </div>
          </div>
          <div className="serif" style={{ fontSize: 22, fontWeight: 700 }}>{week ? weekLabel(week) : t('전 범위 복습', 'Review everything')}</div>
          <div className="col" style={{ gap: 6 }}>
            <ProgressBar value={memorized} max={ids.length} />
            <div className="t12 muted">{progress(memorized, ids.length, unit(week))}</div>
          </div>
          {total > 0 ? (
            <Link className="btn start" to="/study">
              <span>{t('오늘 학습 시작', "Start today's session")}</span>
              <small>
                {t(
                  `새 카드 ${q.fresh.length} · 복습 ${q.reviews.length} · 약 ${minutes}분`,
                  `New ${q.fresh.length} · Review ${q.reviews.length} · about ${minutes} min`,
                )}
              </small>
            </Link>
          ) : (
            <div className="btn start rest">
              <span>{t('오늘 분량을 마쳤어요', "You're done for today")}</span>
              <small>{t('내일 또 만나요', 'See you tomorrow')}</small>
            </div>
          )}
          {week && <Link className="t13 center" style={{ padding: '6px 0' }} to={`/week/${week.week}`}>{t('이번 주 본문 이어 읽기', "Read this week's passage")}</Link>}
        </div>

        <div className="card box">
          {week ? (
            <>
              <div className="t13 b">{phase === 'before' ? t('1주차 일정', 'Week 1 schedule') : t('이번 주 일정', 'This week')}</div>
              {week.checkDates.map((c) => (
                <div className="row" key={c}><span>{t('점검', 'Check')} · {checkPlace(c).where}</span><span>{mdDow(c)} {checkPlace(c).when}</span></div>
              ))}
              <div className="row"><span>{t('다음 본문', 'Next passage')}</span><span>{next ? weekLabel(next) : t('파이널', 'Final')}</span></div>
            </>
          ) : (
            <>
              <div className="t13 b">{t('파이널', 'Final')}</div>
              <div className="row"><span>{t('날짜', 'Date')}</span><span>{mdDow(final.date)}</span></div>
              <div className="row"><span>{t('형식', 'Format')}</span><span>{t(final.format, 'Fill in the blanks, 100 questions')}</span></div>
              <div className="row"><span>{t('통과', 'Pass')}</span><span>{Math.round(final.pass * 100)}% {t('이상', 'or higher')}</span></div>
            </>
          )}
        </div>

        {!standalone() && (
          <div className="notice t12">
            {t(
              '홈 화면에 추가 · 아이폰: 공유 → 홈 화면에 추가 · 안드로이드: 메뉴(⋮) → 홈 화면에 추가',
              'Add to Home Screen · iPhone: Share → Add to Home Screen · Android: menu (⋮) → Add to Home screen',
            )}
          </div>
        )}

        <div className="t12 muted center">
          {days > 0 ? t(`${days}일째 함께 걷는 중`, `Day ${days} of walking together`)
            : log.length ? t('오늘 다시 시작해요', "Let's start again today")
            : t('오늘 첫걸음을 떼어 봐요', 'Take your first step today')}
        </div>
        {todayOverride && <div className="t12 center" style={{ color: 'var(--danger)' }}>{t('개발용 날짜 적용 중', 'Dev date override')}: {todayOverride}</div>}
      </div>
      <Tabs />
    </div>
  )
}
