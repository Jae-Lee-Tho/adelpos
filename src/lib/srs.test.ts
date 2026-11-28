import { describe, expect, it } from 'vitest'
import { cards, weeks } from '../data'
import { addDays } from './schedule'
import { buildQueue, rate, requeue, streak, type Grade, type States } from './srs'

const allIds = cards.map((c) => c.id)
const noon = (d: string) => new Date(`${d}T12:00:00-08:00`)
const q = (today: string, states: States) => buildQueue({ today, weeks, allIds, states })
const study = (states: States, ids: string[], day: string, grade: Grade = 'good') => {
  const next = { ...states }
  for (const id of ids) next[id] = rate(next[id], grade, noon(day))
  return next
}

describe('세션', () => {
  it('`다시` 카드는 같은 세션 끝에 한 번 더 나온다', () => {
    let queue = ['a', 'b', 'c']
    queue = requeue(queue, 0, 'again')
    expect(queue).toEqual(['a', 'b', 'c', 'a'])
    queue = requeue(queue, 1, 'good')
    queue = requeue(queue, 2, 'good')
    expect(queue).toEqual(['a', 'b', 'c', 'a'])
    // 다시 나온 카드를 또 `다시` 해도 한 번만
    expect(requeue(queue, 3, 'again')).toEqual(['a', 'b', 'c', 'a'])
  })
})

describe('오늘의 큐', () => {
  it('첫날: 새 카드는 하루 ceil(7/5)=2장', () => {
    expect(q('2026-12-04', {})).toEqual({ reviews: [], fresh: ['isa53-1', 'isa53-2'] })
  })
  it('오늘 새 카드를 다 봤으면 더 주지 않는다', () => {
    const s = study({}, ['isa53-1', 'isa53-2'], '2026-12-04')
    expect(q('2026-12-04', s)).toEqual({ reviews: [], fresh: [] })
  })
  it('다음 날: 새 카드 2장, 복습은 due가 된 것만 먼저', () => {
    const s = study({}, ['isa53-1', 'isa53-2'], '2026-12-04', 'again')
    expect(q('2026-12-05', s)).toEqual({ reviews: ['isa53-1', 'isa53-2'], fresh: ['isa53-3', 'isa53-4'] })
  })
  it('`완벽`은 며칠 뒤에 복습으로 돌아온다', () => {
    const s = study({}, ['isa53-1'], '2026-12-04')
    expect(q('2026-12-05', s).reviews).toEqual([])
    expect(q('2026-12-08', s).reviews).toEqual(['isa53-1'])
  })
  it('지난 주차 카드도 due면 복습에 포함', () => {
    const s = study({}, ['isa53-1'], '2026-12-04')
    expect(q('2026-12-20', s).reviews).toContain('isa53-1')
  })
  it('점검 전날: 이번 주 카드 전체 포함 (due가 아니어도, 안 본 카드도)', () => {
    const s = study({}, ['isa53-1', 'isa53-2', 'isa53-3'], '2026-12-09')
    const r = q('2026-12-10', s)
    expect([...r.reviews, ...r.fresh].sort()).toEqual([...weeks[0].cardIds].sort())
    expect(r.reviews).toEqual(['isa53-1', 'isa53-2', 'isa53-3'])
  })
  it('점검 당일에도 전체 포함, 오늘 이미 본 카드는 제외', () => {
    let s = study({}, weeks[0].cardIds, '2026-12-08')
    expect(q('2026-12-11', s).reviews).toEqual(weeks[0].cardIds)
    s = study(s, weeks[0].cardIds, '2026-12-11')
    expect(q('2026-12-11', s)).toEqual({ reviews: [], fresh: [] })
  })
  it('토요일 점검일: 지난 주 전체 + 새 주차 새 카드', () => {
    const s = study({}, weeks[0].cardIds, '2026-12-08')
    const r = q('2026-12-12', s)
    expect(r.reviews).toEqual(weeks[0].cardIds)
    expect(r.fresh).toEqual(['isa53-8'])
  })
  it('시작 전: 1주차 미리 보기', () => {
    expect(q('2026-12-01', {}).fresh).toEqual(['isa53-1', 'isa53-2'])
  })
  it('파이널: 전체 101장 (안 본 카드 포함)', () => {
    const s = study({}, ['isa53-1'], '2027-03-01')
    const r = q('2027-03-14', s)
    expect(r.reviews).toEqual(['isa53-1'])
    expect(r.reviews.length + r.fresh.length).toBe(101)
  })
})

describe('채점', () => {
  it('채점은 다시·완벽 두 가지뿐이고, 완벽이 더 멀리 간다', () => {
    const due = (g: Grade) => +new Date(rate(undefined, g, noon('2026-12-04')).due)
    expect(due('again')).toBeLessThan(due('good'))
    // @ts-expect-error '거의'는 없다
    expect(() => rate(undefined, 'hard', noon('2026-12-04'))).toThrow()
  })
  it('마지막 채점과 처음 본 날을 기억한다 (JSON 왕복 후에도)', () => {
    let c = rate(undefined, 'again', noon('2026-12-04'))
    c = JSON.parse(JSON.stringify(c))
    c = rate(c, 'good', noon('2026-12-06'))
    expect(c.lastRating).toBe('good')
    expect(c.introduced).toBe('2026-12-04')
    expect(c.reps).toBe(2)
  })
})

describe('연속 기록', () => {
  const log = (days: string[]) => days.map((d) => ({ cardId: 'a', rating: 'good' as const, at: noon(d).toISOString() }))
  it('오늘까지 이어진 날 수', () => {
    expect(streak(log(['2026-12-04', '2026-12-05', '2026-12-06']), '2026-12-06')).toBe(3)
  })
  it('오늘 아직 안 했어도 어제까지의 기록은 유지', () => {
    expect(streak(log(['2026-12-04', '2026-12-05']), '2026-12-06')).toBe(2)
  })
  it('끊기면 0', () => {
    expect(streak(log(['2026-12-04']), addDays('2026-12-04', 2))).toBe(0)
  })
})
