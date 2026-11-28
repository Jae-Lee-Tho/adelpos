import { describe, expect, it } from 'vitest'
import { cards, program, weeks } from '.'

describe('ast-2026.json', () => {
  it('카드 101장, id 중복 없음', () => {
    expect(cards).toHaveLength(101)
    expect(new Set(cards.map((c) => c.id)).size).toBe(101)
  })
  it('모든 weeks[].cardIds가 실제 카드를 가리키고, 모든 카드가 제 주차에 속한다', () => {
    const byId = new Map(cards.map((c) => [c.id, c]))
    for (const w of weeks) for (const id of w.cardIds) expect(byId.get(id)?.week, id).toBe(w.week)
    expect(weeks.flatMap((w) => w.cardIds).sort()).toEqual(cards.map((c) => c.id).sort())
  })
  it('우리말성경 본문은 빈 칸 없음', () => {
    for (const c of cards) expect(c.texts.woorimal?.trim().length, c.id).toBeGreaterThan(0)
  })
  it('번역본 3개', () => {
    expect(program.translations.map((t) => t.id)).toEqual(['woorimal', 'krv', 'esv'])
  })
})
