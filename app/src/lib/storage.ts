// localStorage 접근은 이 파일에서만 한다.
import { toDateKey } from './date'

export type QuizType = 'word' | 'sentence' | 'review' | 'listen'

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
  seen: 'tea.seen',
  celebrated: 'tea.celebrated',
  goal: 'tea.goal',
} as const

/** 생일(연도 없이 월·일) */
export interface Birthday {
  month: number
  day: number
}

/** 난이도: 하·중·상 = 중등 영어 · 고등 이상 · 비즈니스 영어 (회화 빈칸은 1·2·3개) */
export type Level = 'easy' | 'normal' | 'hard'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

let writeListener: (() => void) | null = null

/** 기록이 바뀔 때마다 부르는 함수를 등록한다(서버 자동 저장용) */
export function setWriteListener(fn: (() => void) | null): void {
  writeListener = fn
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    writeListener?.()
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

/** 하루 목표: 단어 N개, 회화 문제 N개 */
export interface DailyGoal {
  words: number
  sentences: number
}

export const DEFAULT_GOAL: DailyGoal = { words: 10, sentences: 10 }

/** 아직 정하지 않았으면 null (처음 시작할 때 한 번 정한다) */
export function readGoal(): DailyGoal | null {
  const v = read<unknown>(KEYS.goal, null)
  if (v && typeof v === 'object') {
    const { words, sentences } = v as DailyGoal
    if (Number.isInteger(words) && Number.isInteger(sentences) && words > 0 && sentences > 0) return { words, sentences }
  }
  return null
}

export function saveGoal(goal: DailyGoal): void {
  write(KEYS.goal, goal)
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

/** 지금까지 문제로 나온 단어·문장의 id */
/** 완성 축하 효과를 이미 보여준 출석 별자리 모양(crown, trophy, sword) */
export function readCelebrated(): string[] {
  const v = read<unknown>(KEYS.celebrated, [])
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
}

export function saveCelebrated(keys: string[]): void {
  write(KEYS.celebrated, keys)
}

export type SeenKind = 'word' | 'sentence'

export function readSeen(kind: SeenKind): string[] {
  const v = read<unknown>(KEYS.seen, {})
  const list = v && typeof v === 'object' ? (v as Record<string, unknown>)[kind] : null
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []
}

export function saveSeen(kind: SeenKind, ids: string[]): void {
  const v = read<Record<string, unknown>>(KEYS.seen, {})
  write(KEYS.seen, { ...(v && typeof v === 'object' ? v : {}), [kind]: ids })
}


// ───── 서버 동기화: 이 기기의 기록 전체를 { 키: 값 } 하나로 읽고, 되돌려 쓴다
export function readAllLocal(): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const key of Object.values(KEYS)) {
    const raw = localStorage.getItem(key)
    if (raw === null) continue
    try {
      out[key] = JSON.parse(raw)
    } catch {
      // 깨진 값은 올리지 않는다
    }
  }
  return out
}

/** 서버에서 받은 기록으로 이 기기의 기록을 바꾼다(알림 없이). 알려진 키만 쓴다. */
export function writeAllLocal(data: Record<string, unknown>): void {
  const allowed = new Set<string>(Object.values(KEYS))
  for (const [key, value] of Object.entries(data)) {
    if (allowed.has(key)) localStorage.setItem(key, JSON.stringify(value))
  }
}
