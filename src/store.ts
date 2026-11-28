import { useSyncExternalStore } from 'react'
import { loadAll, save, type Stored } from './lib/storage'

let state = loadAll()
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const subscribe = (f: () => void) => (subs.add(f), () => void subs.delete(f))

export const getState = () => state
export const useStore = () => useSyncExternalStore(subscribe, getState)

export function update(patch: Partial<Stored>) {
  state = { ...state, ...patch }
  for (const k of Object.keys(patch) as (keyof Stored)[]) save(k, state[k])
  emit()
}

/** 가져오기/초기화처럼 localStorage를 직접 바꾼 뒤 */
export function reload() {
  state = loadAll()
  emit()
}
