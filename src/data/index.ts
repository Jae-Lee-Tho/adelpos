// 본문(texts)은 읽기만 한다. 여기서도 화면에서도 가공하지 않는다.
import { t } from '../i18n'
import raw from './programs/ast-2026.json'

export type Translation = 'woorimal' | 'krv' | 'esv'

export interface Card {
  id: string
  ref: string
  week: number
  group: string
  esvQuery: string | null
  texts: Record<Translation, string | null>
}
export interface Week {
  week: number
  start: string
  end: string
  checkDates: string[]
  title: string
  range: string
  verseCount: number | null
  cardIds: string[]
}
export interface Program {
  id: string
  title: string
  start: string
  end: string
  translations: { id: Translation; label: string; copyright: string }[]
  checkRule: string
  finalExam: { date: string; format: string; pass: number; retakePass: number }
  themeVerse: { ref: string; text: string }
}

const data = raw as unknown as { program: Program; weeks: Week[]; cards: Card[] }
export const { program, weeks, cards } = data
export const cardById: Record<string, Card> = Object.fromEntries(cards.map((c) => [c.id, c]))
export const allIds = cards.map((c) => c.id)
export const totalVerses = weeks.reduce((n, w) => n + (w.verseCount ?? 0), 0)

export const translationLabel = (t: Translation) => program.translations.find((x) => x.id === t)!.label
export const isReady = (t: Translation) => cards.some((c) => c.texts[t])

// 화면 언어가 Eng일 때 쓰는 이름표 (장절·묶음·주차 이름). 본문(texts)은 건드리지 않는다.
const EN: [string, string][] = [
  ['주제별 암송구절', 'Topical verses'],
  ['중심 되신 그리스도', 'Christ the Center'],
  ['구원의 확신', 'Assurance of Salvation'],
  ['하나님의 속성', 'Attributes of God'],
  ['성령 충만한 삶', 'Spirit-filled Life'],
  ['시험을 이기는 삶', 'Overcoming Temptation'],
  ['순종하는 삶', 'Obedient Life'],
  ['사역하는 삶', 'Life of Ministry'],
  ['사도신경', "Apostles' Creed"],
  ['십계명', 'Ten Commandments'],
  ['주기도문', "The Lord's Prayer"],
  ['주제별', 'Topical'],
  ['이사야', 'Isaiah'],
  ['로마서', 'Romans'],
  ['시편', 'Psalm'],
  ['성경', 'The Word'],
  ['기도', 'Prayer'],
  ['교제', 'Fellowship'],
  ['전도', 'Witnessing'],
  ['서문', 'Preamble'],
  ['전체', 'all'],
  ['출 ', 'Exodus '],
  ['마 ', 'Matthew '],
]
/** 한국어 이름표 → 영어. "이사야 53장" → "Isaiah 53", "제1계명" → "Commandment 1" */
export const toEnglish = (s: string) =>
  EN.reduce((out, [ko, en]) => out.split(ko).join(en), s.replace(/제(\d+)계명/g, 'Commandment $1')).replace(/(\d+)[장편]/g, '$1')
const local = (ko: string, en = toEnglish(ko)) => t(ko, en)

/** 카드 장절: "이사야 53:5" · "Isaiah 53:5" */
export function refLabel(c: Card): string {
  const note = c.ref.match(/ \(.+\)$/)?.[0] ?? ''
  return local(c.ref, c.esvQuery ? c.esvQuery + toEnglish(note) : toEnglish(c.ref))
}
/** 카드 묶음: "주제별 · 기도" · "Topical · Prayer" */
export const groupLabel = (c: Card) => local(c.group)

/** 화면용 주차 이름: "이사야 53:1-7", "주제별 ②", "십계명" (Eng: "Isaiah 53:1-7", "Topical ②", …) */
export function weekLabel(w: Week): string {
  if (/^\d+:\d+-\d+$/.test(w.range)) return local(w.title.replace(/ \d+장$/, '') + ' ' + w.range)
  const same = weeks.filter((x) => x.title === w.title)
  return local(same.length > 1 ? `${w.title.split(' ')[0]} ${'①②③④⑤'[same.indexOf(w)]}` : w.title)
}
/** 주차 범위 설명: "성경, 기도, 교제" · "The Word, Prayer, Fellowship" */
export const rangeLabel = (w: Week) => local(w.range)

/** 카드 수가 절 수와 같으면 "절", 아니면 카드 "장" */
export const unit = (w: Week | null) => (w && w.verseCount === w.cardIds.length ? '절' : '장')
