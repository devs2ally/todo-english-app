import { SENTENCES, type Sentence } from '../data/sentences'
import { QUESTIONS_PER_SET, sameWord, sample, shuffle, tokenize, type Direction, type Token } from './quiz'

/** 빈칸에 넣을 낱말 카드 */
export interface Tile {
  id: string
  text: string
}

export interface SentenceQuestion {
  sentence: Sentence
  /** 통째로 보여주는 문장 (ko2en이면 한국어) */
  source: string
  /** 빈칸을 뚫는 문장의 낱말들 (ko2en이면 영어) */
  tokens: Token[]
  /** 빈칸이 된 낱말 위치(오름차순) */
  blankIdx: number[]
  /** 빈칸 순서대로의 정답 */
  answers: string[]
  /** 정답 + 오답 카드, 섞인 순서 */
  tiles: Tile[]
}

const DISTRACTORS = 3

export function buildSentenceQuiz(direction: Direction, blanks: number, n = QUESTIONS_PER_SET): SentenceQuestion[] {
  const blanksOf = (s: Sentence) => (direction === 'ko2en' ? s.enBlanks : s.koBlanks)

  return sample(SENTENCES, n).map((s) => {
    const target = direction === 'ko2en' ? s.en : s.ko
    const tokens = tokenize(target)
    const blankIdx = sample(blanksOf(s), blanks)
      .map((w) => tokens.findIndex((t) => t.core === w))
      .filter((i, k, arr) => i >= 0 && arr.indexOf(i) === k)
      .sort((a, b) => a - b)
    const answers = blankIdx.map((i) => tokens[i].core)

    // 오답 카드: 다른 문장의 빈칸 후보 중에서 정답과 겹치지 않는 낱말
    const pool = [
      ...new Set(
        SENTENCES.filter((o) => o.id !== s.id)
          .flatMap(blanksOf)
          .filter((w) => !answers.some((a) => sameWord(a, w))),
      ),
    ]
    const tiles = shuffle([...answers, ...sample(pool, DISTRACTORS)]).map((text, i) => ({ id: `t${i}`, text }))

    return { sentence: s, source: direction === 'ko2en' ? s.ko : s.en, tokens, blankIdx, answers, tiles }
  })
}

/** 빈칸마다 맞았는지 */
export function gradeBlanks(q: SentenceQuestion, filled: (Tile | null)[]): boolean[] {
  return q.answers.map((a, i) => !!filled[i] && sameWord(filled[i]!.text, a))
}
