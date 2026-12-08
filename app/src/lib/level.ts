// 난이도는 이 모듈에서만 읽고 쓴다.
import { readLevel, saveLevel, type Level } from './storage'

export type { Level }

export const LEVELS: { key: Level; name: string; blanks: number; subject: string; desc: string }[] = [
  { key: 'easy', name: '하', blanks: 1, subject: '중등 영어', desc: '중학교 수준의 단어와 문장이 나와요. 회화 빈칸은 1개예요' },
  { key: 'normal', name: '중', blanks: 2, subject: '고등 영어 이상', desc: '고등학교 이상 수준의 단어와 일상 회화가 나와요. 회화 빈칸은 2개예요' },
  { key: 'hard', name: '상', blanks: 3, subject: '비즈니스 영어', desc: '업무 영어와 관계대명사·현재완료·과거완료 같은 문법이 나와요. 회화 빈칸은 3개예요' },
]

export function levelInfo(level: Level) {
  return LEVELS.find((l) => l.key === level) ?? LEVELS[0]
}

/** 아직 정하지 않았으면 null (처음 방문) */
export function getLevel(): Level | null {
  return readLevel()
}

export function setLevel(level: Level): Level {
  saveLevel(level)
  return level
}
