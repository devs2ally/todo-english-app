// 닉네임은 이 모듈에서만 읽고 쓴다. 화면 문구에 직접 쓰지 않는다.
import { readNickname, saveNickname } from './storage'

/** 닉네임을 정하기 전(샘플 모드 등)에 쓰는 기본값 */
export const DEFAULT_NICKNAME = '학습자'
export const NICKNAME_MAX = 10

/** 저장된 닉네임. 아직 정하지 않았으면 null */
export function getSavedNickname(): string | null {
  const saved = readNickname()
  return typeof saved === 'string' && saved.trim() ? saved.trim() : null
}

export function getNickname(): string {
  return getSavedNickname() ?? DEFAULT_NICKNAME
}

/** 문제가 없으면 null, 있으면 화면에 보여줄 안내 문구 */
export function validateNickname(input: string): string | null {
  const name = input.trim()
  if (!name) return '닉네임을 적어 주세요'
  if ([...name].length > NICKNAME_MAX) return `닉네임은 ${NICKNAME_MAX}자까지 쓸 수 있어요`
  return null
}

export function setNickname(input: string): string {
  const name = input.trim()
  saveNickname(name)
  return name
}
