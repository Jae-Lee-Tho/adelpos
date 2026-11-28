import { createEmptyCard, fsrs, generatorParameters, Rating, type Card as FsrsCard } from 'ts-fsrs'
import { addDays, getStatus, isCheckPrep, laDate, type WeekDates } from './schedule'

export type Grade = 'again' | 'good'
/** 저장되는 카드 상태 = FSRS Card + 마지막 채점 + 처음 본 날(LA 날짜) */
export type CardState = FsrsCard & { lastRating: Grade; introduced: string }
export type States = Record<string, CardState>
export interface LogEntry {
  cardId: string
  rating: Grade
  at: string
}

const RATING = { again: Rating.Again, good: Rating.Good } as const
// 하루 단위로만 스케줄한다 (분 단위 학습 단계 없음). 같은 세션 재등장은 requeue가 맡는다.
const f = fsrs(generatorParameters({ enable_short_term: false, enable_fuzz: false }))

export function rate(prev: CardState | undefined, grade: Grade, now: Date): CardState {
  if (!(grade in RATING)) throw new Error(`unknown grade: ${grade}`)
  const { card } = f.next(prev ?? createEmptyCard(now), now, RATING[grade])
  return { ...card, lastRating: grade, introduced: prev?.introduced ?? laDate(now) }
}

/** `다시`를 누른 카드는 같은 세션 끝에 한 번 더 나온다 */
export function requeue(queue: string[], pos: number, grade: Grade): string[] {
  const id = queue[pos]
  return grade === 'again' && queue.indexOf(id) === pos && queue.lastIndexOf(id) === pos ? [...queue, id] : queue
}

/** 오늘의 학습: 복습(reviews) 먼저, 그다음 새 카드(fresh) */
export function buildQueue(o: {
  today: string
  weeks: (WeekDates & { cardIds: string[] })[]
  allIds: string[]
  states: States
}): { reviews: string[]; fresh: string[] } {
  const { today, weeks, allIds, states } = o
  const { week } = getStatus(today, weeks)
  const forced = new Set(weeks.filter((w) => isCheckPrep(today, w)).flatMap((w) => w.cardIds))
  const doneToday = (id: string) => laDate(states[id].last_review ?? 0) === today

  const reviews = allIds.filter(
    (id) => states[id] && (laDate(states[id].due) <= today || (forced.has(id) && !doneToday(id))),
  )

  let fresh: string[]
  if (!week) {
    fresh = allIds.filter((id) => !states[id]) // 파이널: 전 범위
  } else {
    const cap = Math.ceil(week.cardIds.length / 5)
    const introducedToday = week.cardIds.filter((id) => states[id]?.introduced === today).length
    const daily = week.cardIds.filter((id) => !states[id]).slice(0, Math.max(0, cap - introducedToday))
    fresh = allIds.filter((id) => !states[id] && (daily.includes(id) || forced.has(id)))
  }
  return { reviews, fresh }
}

/** 오늘(또는 어제)까지 이어서 학습한 날 수. 끊겼으면 0 */
export function streak(log: LogEntry[], today: string): number {
  const days = new Set(log.map((e) => laDate(e.at)))
  let d = days.has(today) ? today : addDays(today, -1)
  let n = 0
  for (; days.has(d); d = addDays(d, -1)) n++
  return n
}
