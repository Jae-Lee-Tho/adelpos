export interface WeekDates {
  week: number
  start: string
  end: string
  checkDates: string[]
}

const DAY = 86_400_000
const utc = (d: string) => Date.parse(d + 'T00:00:00Z')
const la = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' })

/** 시각 → America/Los_Angeles 기준 날짜 'YYYY-MM-DD' */
export const laDate = (t: Date | string | number) => la.format(new Date(t))
export const addDays = (d: string, n: number) => new Date(utc(d) + n * DAY).toISOString().slice(0, 10)
export const diffDays = (from: string, to: string) => Math.round((utc(to) - utc(from)) / DAY)

/** '2026-12-04' → '12/4' */
export const md = (d: string) => `${+d.slice(5, 7)}/${+d.slice(8, 10)}`
/** 0=일 … 6=토 */
export const dow = (d: string) => new Date(utc(d)).getUTCDay()
/** '12/11 (금)' */
export const mdDow = (d: string) => `${md(d)} (${'일월화수목금토'[dow(d)]})`

/** 점검 전날과 점검 당일(금·토)이면 그 주차 카드 전체를 복습에 넣는다 */
export const isCheckPrep = (today: string, w: WeekDates) =>
  w.checkDates.includes(today) || addDays(w.checkDates[0], -1) === today

export function getStatus<W extends WeekDates>(today: string, weeks: W[]) {
  const first = weeks[0]
  const last = weeks[weeks.length - 1]
  const phase: 'before' | 'week' | 'final' = today < first.start ? 'before' : today > last.end ? 'final' : 'week'
  // 시작 전에는 1주차를 미리 본다. 종료 후(파이널)에는 주차가 없다.
  const week: W | null =
    phase === 'final' ? null : phase === 'before' ? first : (weeks.find((w) => w.start <= today && today <= w.end) ?? last)
  const nextCheck = week && (week.checkDates.find((d) => d >= today) ?? week.checkDates[week.checkDates.length - 1])
  return {
    phase,
    week,
    daysToStart: Math.max(0, diffDays(today, first.start)),
    daysToCheck: nextCheck ? diffDays(today, nextCheck) : null,
    /** 토요일 점검일은 다음 주차 첫날과 겹친다 → 지난 주차 점검 배너용 */
    checkToday: weeks.find((w) => w !== week && w.checkDates.includes(today)) ?? null,
  }
}
