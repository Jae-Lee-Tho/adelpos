// 본문(texts)은 읽기만 한다. 여기서도 화면에서도 가공하지 않는다.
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

/** 화면용 주차 이름: "이사야 53:1-7", "주제별 ②", "십계명" */
export function weekLabel(w: Week): string {
  if (/^\d+:\d+-\d+$/.test(w.range)) return w.title.replace(/ \d+장$/, '') + ' ' + w.range
  const same = weeks.filter((x) => x.title === w.title)
  return same.length > 1 ? `${w.title.split(' ')[0]} ${'①②③④⑤'[same.indexOf(w)]}` : w.title
}

/** 카드 수가 절 수와 같으면 "절", 아니면 카드 "장" */
export const unit = (w: Week | null) => (w && w.verseCount === w.cardIds.length ? '절' : '장')
