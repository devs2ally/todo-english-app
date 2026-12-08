import { addDays, formatShortDate, toDateKey } from './date'
import type { StudySession } from './storage'

export interface ProgressPoint {
  label: string
  solved: number
  accuracy: number | null // 0~100, 푼 문제가 없으면 null
}

export type ProgressRange = 'daily' | 'monthly' | 'yearly'

function toPoint(label: string, sessions: StudySession[]): ProgressPoint {
  const solved = sessions.reduce((sum, s) => sum + s.total, 0)
  const correct = sessions.reduce((sum, s) => sum + s.correct, 0)
  return { label, solved, accuracy: solved ? Math.round((correct / solved) * 100) : null }
}

/** 하루도 빠지지 않고 출석한 날 수. 오늘 아직 출석 전이면 어제부터 센다. */
export function getStreak(attendance: string[], today: Date): number {
  const set = new Set(attendance)
  let streak = 0
  let cursor = set.has(toDateKey(today)) ? today : addDays(today, -1)
  while (set.has(toDateKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

/** 단어와 회화를 둘 다 한 세트 이상 끝낸 날(YYYY-MM-DD). 이 날은 금색 별로 표시한다. */
export function getClearedDays(sessions: StudySession[]): Set<string> {
  const word = new Set(sessions.filter((s) => s.type === 'word').map((s) => s.date))
  return new Set(sessions.filter((s) => s.type === 'sentence' && word.has(s.date)).map((s) => s.date))
}

/** 이번 달 출석일 수 */
export function getMonthAttendance(attendance: string[], today: Date): number {
  const prefix = toDateKey(today).slice(0, 7)
  return attendance.filter((d) => d.startsWith(prefix)).length
}

export function getTodaySolved(sessions: StudySession[], today: Date): number {
  const key = toDateKey(today)
  return sessions.filter((s) => s.date === key).reduce((sum, s) => sum + s.total, 0)
}

/** 오늘 푼 문제 수: 단어(새 단어·복습)와 회화 빈칸 */
export function getTodayProgress(sessions: StudySession[], today: Date): { words: number; sentences: number } {
  const key = toDateKey(today)
  let words = 0
  let sentences = 0
  for (const s of sessions) {
    if (s.date !== key) continue
    if (s.type === 'word' || s.type === 'review') words += s.total
    else if (s.type === 'sentence') sentences += s.total
  }
  return { words, sentences }
}

export function getAccuracy(sessions: StudySession[]): number | null {
  return toPoint('', sessions).accuracy
}

/** 일별: 최근 7일 */
export function getDaily(sessions: StudySession[], today: Date): ProgressPoint[] {
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6)
    const key = toDateKey(day)
    return toPoint(formatShortDate(day), sessions.filter((s) => s.date === key))
  })
}

/** 월별: 올해 1~12월 */
export function getMonthly(sessions: StudySession[], today: Date): ProgressPoint[] {
  const year = String(today.getFullYear())
  return Array.from({ length: 12 }, (_, m) => {
    const prefix = `${year}-${String(m + 1).padStart(2, '0')}`
    return toPoint(`${m + 1}월`, sessions.filter((s) => s.date.startsWith(prefix)))
  })
}

/** 연도별: 첫 기록 연도부터 올해까지 */
export function getYearly(sessions: StudySession[], today: Date): ProgressPoint[] {
  const thisYear = today.getFullYear()
  const firstYear = sessions.reduce((min, s) => Math.min(min, Number(s.date.slice(0, 4))), thisYear)
  return Array.from({ length: thisYear - firstYear + 1 }, (_, i) => {
    const year = String(firstYear + i)
    return toPoint(`${year}년`, sessions.filter((s) => s.date.startsWith(year)))
  })
}

export function getProgress(range: ProgressRange, sessions: StudySession[], today: Date): ProgressPoint[] {
  if (range === 'daily') return getDaily(sessions, today)
  if (range === 'monthly') return getMonthly(sessions, today)
  return getYearly(sessions, today)
}
