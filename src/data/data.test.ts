import { describe, expect, it } from 'vitest'
import { cards, groupLabel, program, refLabel, toEnglish, weekLabel, weeks } from '.'
import { getState, update } from '../store'
import { hint } from '../lib/hint'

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
  it('ESV 본문은 성경 카드 98장만 채워지고 사도신경은 비어 있다', () => {
    const filled = cards.filter((c) => c.texts.esv)
    expect(filled).toHaveLength(98)
    expect(cards.filter((c) => !c.texts.esv).map((c) => c.id)).toEqual(['creed-1', 'creed-2', 'creed-3'])
    for (const c of filled) expect(hint(c.texts.esv!, 'chosung', true), c.id).not.toMatch(/[A-Za-z]{2}/)
  })
  it('개역개정 본문은 빈 칸 없음', () => {
    for (const c of cards) expect(c.texts.krv?.trim().length, c.id).toBeGreaterThan(0)
  })
  it('ESV 저작권 문구 전체', () => {
    expect(program.translations.find((t) => t.id === 'esv')?.copyright).toBe(
      'Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.',
    )
  })
  it('번역본 3개', () => {
    expect(program.translations.map((t) => t.id)).toEqual(['woorimal', 'krv', 'esv'])
  })
  it('Eng 설정이면 장절·묶음·주차 이름이 영어로 나온다 (본문은 그대로)', () => {
    const ko = getState().settings
    expect(refLabel(cards[0])).toBe('이사야 53:1')
    expect(weekLabel(weeks[0])).toBe('이사야 53:1-7')
    update({ settings: { ...ko, lang: 'en' } })
    try {
      expect(refLabel(cards[0])).toBe('Isaiah 53:1')
      expect(refLabel(cards.find((c) => c.id === 'ten-1')!)).toBe('Exodus 20:3 (Commandment 1)')
      expect(refLabel(cards.find((c) => c.id === 'creed-2')!)).toBe("Apostles' Creed (2/3)")
      expect(weeks.map(weekLabel)).toEqual([
        'Isaiah 53:1-7', 'Isaiah 53:8-12', 'Psalm 23', "Apostles' Creed", 'Ten Commandments', "The Lord's Prayer",
        'Topical ①', 'Topical ②', 'Topical ③', 'Topical ④', 'Romans 8:1-10', 'Romans 8:11-20', 'Romans 8:21-29', 'Romans 8:30-39',
      ])
      const hangul = /[가-힣]/
      for (const c of cards) expect(refLabel(c) + groupLabel(c), c.id).not.toMatch(hangul)
      for (const w of weeks) expect(weekLabel(w) + toEnglish(w.range), String(w.week)).not.toMatch(hangul)
      expect(toEnglish(program.themeVerse.ref)).toBe('Psalm 1:1-2')
    } finally {
      update({ settings: ko })
    }
  })
})
