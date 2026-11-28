import { dow, md } from './lib/schedule'
import { getState } from './store'

export type Lang = 'ko' | 'en'

/** 화면 문구 고르기: t('홈', 'Home'). 본문·장절 같은 데이터는 번역하지 않는다. */
export const t = (ko: string, en: string) => (getState().settings.lang === 'en' ? en : ko)

const utc = (d: string) => new Date(d + 'T00:00:00Z')
const en = (d: string, o: Intl.DateTimeFormatOptions) => utc(d).toLocaleDateString('en-US', { timeZone: 'UTC', ...o })

/** '12/11 (금)' · '12/11 (Fri)' */
export const mdDow = (d: string) => `${md(d)} (${t('일월화수목금토'[dow(d)], en(d, { weekday: 'short' }))})`
/** '12월 4일' · 'Dec 4' */
export const monthDay = (d: string) => t(`${+d.slice(5, 7)}월 ${+d.slice(8)}일`, en(d, { month: 'short', day: 'numeric' }))
/** '12월 6일 주일' · 'Sunday, Dec 6' */
export const longDate = (d: string) =>
  t(`${monthDay(d)} ${['주일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'][dow(d)]}`, en(d, { weekday: 'long', month: 'short', day: 'numeric' }))
/** '7절 중 4절 외움' · '4 of 7 verses memorized' */
export const progress = (done: number, total: number, unit: string) =>
  t(`${total}${unit} 중 ${done}${unit} 외움`, `${done} of ${total} ${unit === '절' ? 'verses' : 'cards'} memorized`)
