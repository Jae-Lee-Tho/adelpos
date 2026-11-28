import type { Translation } from '../data'
import type { HintLevel } from './hint'
import type { LogEntry, States } from './srs'

export interface Settings {
  fontScale: number
  hintLevel: HintLevel
  translation: Translation
  lang: 'ko' | 'en'
}
export interface Stored {
  cards: States
  log: LogEntry[]
  settings: Settings
  onboarded: boolean
}

const PREFIX = 'ast:v1:'
const KEYS = ['cards', 'log', 'settings', 'onboarded'] as const
const LOG_MAX = 2000
const defaults = (): Stored => ({
  cards: {},
  log: [],
  settings: { fontScale: 1, hintLevel: 'chosung', translation: 'woorimal', lang: 'ko' },
  onboarded: false,
})

const isObject = (v: unknown) => typeof v === 'object' && v !== null && !Array.isArray(v)
const valid: { [K in keyof Stored]: (v: unknown) => boolean } = {
  cards: isObject,
  log: Array.isArray,
  settings: isObject,
  onboarded: (v) => typeof v === 'boolean',
}

// 모든 읽기/쓰기는 try/catch (사파리 비공개 모드 등 localStorage가 막힌 환경 대비)
export function load<K extends keyof Stored>(key: K): Stored[K] {
  const fallback = defaults()[key]
  try {
    const v = localStorage.getItem(PREFIX + key)
    if (v === null) return fallback
    const parsed = JSON.parse(v)
    if (!valid[key](parsed)) return fallback
    return key === 'settings' ? { ...(fallback as Settings), ...parsed } : parsed
  } catch {
    return fallback
  }
}

export function save<K extends keyof Stored>(key: K, value: Stored[K]): void {
  try {
    const v = key === 'log' ? (value as LogEntry[]).slice(-LOG_MAX) : value
    localStorage.setItem(PREFIX + key, JSON.stringify(v))
  } catch {
    /* 저장할 수 없는 환경: 이번 세션 동안만 메모리에 남는다 */
  }
}

export const loadAll = (): Stored => Object.fromEntries(KEYS.map((k) => [k, load(k)])) as unknown as Stored

export const exportData = (): string => JSON.stringify(Object.fromEntries(KEYS.map((k) => [PREFIX + k, load(k)])))

/** 내보낸 파일 내용을 검증한 뒤 반영한다. 형식이 맞지 않으면 아무것도 바꾸지 않고 false. */
export function importData(json: string): boolean {
  let data: Record<string, unknown>
  try {
    data = JSON.parse(json)
  } catch {
    return false
  }
  if (!isObject(data)) return false
  const present = KEYS.filter((k) => PREFIX + k in data)
  if (!present.length || !present.every((k) => valid[k](data[PREFIX + k]))) return false
  for (const k of present) save(k, data[PREFIX + k] as never)
  return true
}

export function resetProgress(): void {
  save('cards', {})
  save('log', [])
}
