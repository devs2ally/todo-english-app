// 생일은 이 모듈에서만 읽고 쓴다. 생일로 별자리 캐릭터가 정해진다.
import { readBirthday, saveBirthday, type Birthday } from './storage'
import { zodiacOf, type Zodiac } from './zodiac'

export type { Birthday }

/** 그 달의 날 수. 2월은 29일까지 고를 수 있게 한다(연도를 받지 않으므로). */
export function daysInMonth(month: number): number {
  return [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 31
}

export function isValidBirthday(b: Partial<Birthday> | null): b is Birthday {
  return !!b && !!b.month && !!b.day && b.month >= 1 && b.month <= 12 && b.day >= 1 && b.day <= daysInMonth(b.month)
}

export function getBirthday(): Birthday | null {
  const b = readBirthday()
  return isValidBirthday(b) ? b : null
}

export function setBirthday(b: Birthday): Birthday {
  saveBirthday(b)
  return b
}

export function zodiacOfBirthday(b: Birthday | null): Zodiac | null {
  return b ? zodiacOf(b.month, b.day) : null
}
