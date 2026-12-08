// ?demo=1 로 열면 쓰는 샘플 기록. 저장소에는 쓰지 않는다(실제 기록을 덮어쓰지 않기 위해).
import { addDays, toDateKey } from './date'
import { WORDS } from '../data/words'
import { seedDemoSeen } from './progress'
import type { QuizType, StudyData, StudySession } from './storage'

export function isDemoMode(): boolean {
  return new URLSearchParams(window.location.search).get('demo') === '1'
}

/** 새로고침해도 같은 샘플이 나오도록 고정 시드 난수를 쓴다. */
function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export function createDemoData(today: Date): StudyData {
  const rand = seededRandom(20261111)
  seedDemoSeen(WORDS.slice(0, 25).map((w) => w.id))
  const attendance: string[] = []
  const sessions: StudySession[] = []

  // 최근 1년 남짓: 최근일수록 더 자주 공부한 것처럼 만든다.
  // &days=N 을 붙이면 N일 전부터 매일 출석한 기록을 만들어 트로피·롱소드 단계를 볼 수 있다.
  const full = Number(new URLSearchParams(window.location.search).get('days')) || 0
  for (let i = full || 420; i >= 0; i--) {
    const day = addDays(today, -i)
    const chance = full ? 1 : i <= 12 ? 1 : i <= 90 ? 0.8 : 0.45
    if (rand() > chance) continue
    const key = toDateKey(day)
    attendance.push(key)
    const sets = 1 + Math.floor(rand() * 3)
    for (let j = 0; j < sets; j++) {
      const type: QuizType = rand() < 0.6 ? 'word' : 'sentence'
      const correct = 5 + Math.floor(rand() * 6)
      sessions.push({ date: key, type, total: 10, correct })
    }
  }
  return { attendance, sessions }
}
