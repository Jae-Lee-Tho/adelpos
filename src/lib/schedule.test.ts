import { describe, expect, it } from 'vitest'
import { weeks } from '../data'
import { addDays, diffDays, getStatus, isCheckPrep, laDate } from './schedule'

describe('schedule', () => {
  it('2026-12-03 → 시작 전 (1주차 미리 보기)', () => {
    const s = getStatus('2026-12-03', weeks)
    expect(s.phase).toBe('before')
    expect(s.week?.week).toBe(1)
    expect(s.daysToStart).toBe(1)
  })
  it('2026-12-04 → 1주차, 점검 D-7', () => {
    const s = getStatus('2026-12-04', weeks)
    expect(s.phase).toBe('week')
    expect(s.week?.week).toBe(1)
    expect(s.daysToCheck).toBe(7)
    expect(s.checkToday).toBeNull()
  })
  it('2026-12-06 → 점검 D-5', () => {
    expect(getStatus('2026-12-06', weeks).daysToCheck).toBe(5)
  })
  it('2026-12-12 → 2주차 + 1주차 점검 배너', () => {
    const s = getStatus('2026-12-12', weeks)
    expect(s.week?.week).toBe(2)
    expect(s.checkToday?.week).toBe(1)
  })
  it('2027-03-13 → 파이널', () => {
    const s = getStatus('2027-03-13', weeks)
    expect(s.phase).toBe('final')
    expect(s.week).toBeNull()
  })
  it('모든 날짜가 정확히 한 주차에 속한다', () => {
    for (let d = '2026-12-04'; d <= '2027-03-12'; d = addDays(d, 1))
      expect(weeks.filter((w) => w.start <= d && d <= w.end)).toHaveLength(1)
  })
  it('점검 전날과 당일', () => {
    const w1 = weeks[0]
    expect(isCheckPrep('2026-12-09', w1)).toBe(false)
    expect(isCheckPrep('2026-12-10', w1)).toBe(true)
    expect(isCheckPrep('2026-12-11', w1)).toBe(true)
    expect(isCheckPrep('2026-12-12', w1)).toBe(true)
  })
  it('날짜는 America/Los_Angeles 기준', () => {
    expect(laDate('2026-12-12T07:59:00Z')).toBe('2026-12-11')
    expect(laDate('2026-12-12T08:00:00Z')).toBe('2026-12-12')
  })
  it('날짜 계산', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(diffDays('2026-12-06', '2026-12-11')).toBe(5)
  })
})
