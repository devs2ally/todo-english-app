// localStorage 접근은 이 파일에서만 한다.
import { toDateKey } from './date'

export type QuizType = 'word' | 'sentence'

/** 퀴즈 한 세트를 끝낸 기록 */
export interface StudySession {
  date: string // YYYY-MM-DD
  type: QuizType
  total: number
  correct: number
}

export interface StudyData {
  attendance: string[] // YYYY-MM-DD, 오름차순
  sessions: StudySession[]
}

const KEYS = {
  attendance: 'tea.attendance',
  sessions: 'tea.sessions',
  nickname: 'tea.nickname',
  level: 'tea.level',
  birthday: 'tea.birthday',
} as const

/** 생일(연도 없이 월·일) */
export interface Birthday {
  month: number
  day: number
}

/** 난이도: 하·중·상 (회화 빈칸 1·2·3개) */
export type Level = 'easy' | 'normal' | 'hard'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 조용히 넘어간다.
  }
}

export function getAttendance(): string[] {
  const list = read<unknown>(KEYS.attendance, [])
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []
}

/** 오늘(또는 지정한 날)을 출석으로 기록하고 전체 출석 목록을 돌려준다. 여러 번 불러도 한 번만 남는다. */
export function markAttendance(dateKey: string = toDateKey()): string[] {
  const set = new Set(getAttendance())
  set.add(dateKey)
  const list = [...set].sort()
  write(KEYS.attendance, list)
  return list
}

export function getSessions(): StudySession[] {
  const list = read<unknown>(KEYS.sessions, [])
  return Array.isArray(list) ? (list as StudySession[]) : []
}

export function addSession(session: StudySession): void {
  write(KEYS.sessions, [...getSessions(), session])
}

export function readNickname(): string | null {
  return read<string | null>(KEYS.nickname, null)
}

export function saveNickname(nickname: string): void {
  write(KEYS.nickname, nickname)
}

export function readLevel(): Level | null {
  const v = read<unknown>(KEYS.level, null)
  return v === 'easy' || v === 'normal' || v === 'hard' ? v : null
}

export function saveLevel(level: Level): void {
  write(KEYS.level, level)
}

export function readBirthday(): Birthday | null {
  const v = read<unknown>(KEYS.birthday, null)
  if (v && typeof v === 'object' && 'month' in v && 'day' in v) {
    const { month, day } = v as Birthday
    if (Number.isInteger(month) && Number.isInteger(day)) return { month, day }
  }
  return null
}

export function saveBirthday(b: Birthday): void {
  write(KEYS.birthday, b)
}
