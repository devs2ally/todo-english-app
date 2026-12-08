// 어떤 단어·문장이 이미 문제로 나왔는지. 새 단어는 순서대로, 복습은 본 단어 안에서 무작위로 고르는 데 쓴다.
import { readSeen, saveSeen, type SeenKind } from './storage'

// 샘플 모드처럼 저장하지 않을 때는 메모리에만 둔다.
const memory: Record<SeenKind, Set<string>> = { word: new Set(), sentence: new Set() }

export function getSeen(kind: SeenKind, persist: boolean): Set<string> {
  return persist ? new Set(readSeen(kind)) : new Set(memory[kind])
}

export function markSeen(kind: SeenKind, ids: string[], persist: boolean): void {
  const next = getSeen(kind, persist)
  ids.forEach((id) => next.add(id))
  if (persist) saveSeen(kind, [...next])
  else memory[kind] = next
}

/** 샘플 모드에서 복습하기를 바로 볼 수 있게 몇 개를 본 것으로 채워 둔다. */
export function seedDemoSeen(ids: string[]): void {
  memory.word = new Set(ids)
}
