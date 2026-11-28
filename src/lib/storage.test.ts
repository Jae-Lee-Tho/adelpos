import { beforeEach, describe, expect, it, vi } from 'vitest'
import { rate } from './srs'
import { exportData, importData, load, resetProgress, save } from './storage'

const mem = new Map<string, string>()
beforeEach(() => {
  mem.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  })
})

describe('storage', () => {
  it('ast:v1: 접두사로 저장하고 읽는다', () => {
    save('onboarded', true)
    expect(mem.get('ast:v1:onboarded')).toBe('true')
    expect(load('onboarded')).toBe(true)
  })
  it('값이 없거나 깨져 있으면 기본값', () => {
    expect(load('settings')).toEqual({ fontScale: 1, hintLevel: 'chosung', translation: 'woorimal', lang: 'ko' })
    mem.set('ast:v1:cards', '{oops')
    expect(load('cards')).toEqual({})
  })
  it('localStorage가 막혀 있어도 죽지 않는다 (사파리 비공개 모드)', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new Error('denied') },
      setItem: () => { throw new Error('denied') },
    })
    expect(() => save('onboarded', true)).not.toThrow()
    expect(load('onboarded')).toBe(false)
  })
  it('학습 기록은 최근 2,000개만', () => {
    save('log', Array.from({ length: 2005 }, (_, i) => ({ cardId: String(i), rating: 'good' as const, at: '' })))
    const log = load('log')
    expect(log).toHaveLength(2000)
    expect(log[0].cardId).toBe('5')
  })
  it('번역본을 바꿔도 FSRS 진도가 그대로 유지된다', () => {
    const cards = { 'isa53-5': rate(undefined, 'good', new Date('2026-12-04T20:00:00Z')) }
    save('cards', cards)
    const before = mem.get('ast:v1:cards')
    save('settings', { ...load('settings'), translation: 'esv' })
    expect(mem.get('ast:v1:cards')).toBe(before)
    expect(load('cards')['isa53-5'].lastRating).toBe('good')
  })
  it('내보내기 → 다른 기기에서 가져오기', () => {
    save('cards', { 'isa53-1': rate(undefined, 'again', new Date('2026-12-04T20:00:00Z')) })
    save('settings', { fontScale: 1.2, hintLevel: 'first', translation: 'krv', lang: 'en' })
    save('onboarded', true)
    const file = exportData()
    mem.clear()
    expect(importData(file)).toBe(true)
    expect(load('cards')['isa53-1'].lastRating).toBe('again')
    expect(load('settings').translation).toBe('krv')
    expect(load('settings').lang).toBe('en')
    expect(load('onboarded')).toBe(true)
  })
  it('엉뚱한 파일은 가져오지 않는다', () => {
    save('onboarded', true)
    for (const bad of ['', 'nope', '[]', '{"a":1}', '{"ast:v1:cards":[]}', '{"ast:v1:log":{}}'])
      expect(importData(bad)).toBe(false)
    expect(load('onboarded')).toBe(true)
  })
  it('진도 초기화는 설정을 남긴다', () => {
    save('cards', { a: rate(undefined, 'good', new Date()) })
    save('settings', { fontScale: 1.2, hintLevel: 'ref', translation: 'woorimal', lang: 'ko' })
    resetProgress()
    expect(load('cards')).toEqual({})
    expect(load('log')).toEqual([])
    expect(load('settings').fontScale).toBe(1.2)
  })
})
