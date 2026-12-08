// 난이도는 이 모듈에서만 읽고 쓴다.
import { readLevel, saveLevel, type Level } from './storage'

export type { Level }

export const LEVELS: { key: Level; name: string; blanks: number; desc: string }[] = [
  { key: 'easy', name: '하', blanks: 1, desc: '회화 문장에 빈칸이 1개 나와요' },
  { key: 'normal', name: '중', blanks: 2, desc: '회화 문장에 빈칸이 2개 나와요' },
  { key: 'hard', name: '상', blanks: 3, desc: '회화 문장에 빈칸이 3개 나와요' },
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
