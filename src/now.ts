import { laDate } from './lib/schedule'

// 개발용 날짜 오버라이드: …/?today=2026-12-06 또는 …/#/?today=2026-12-06
// 주소를 처음 열 때 한 번 읽고, 새로고침 전까지 유지된다.
const m = location.href.match(/[?&]today=(\d{4}-\d{2}-\d{2})(?!\d)/)
export const todayOverride = m && !Number.isNaN(Date.parse(m[1])) ? m[1] : null

/** 오버라이드가 있으면 그 날짜의 LA 정오 */
export const now = () => (todayOverride ? new Date(`${todayOverride}T12:00:00-08:00`) : new Date())
export const today = () => laDate(now())
