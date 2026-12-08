import { WORDS, WORDS_BY_TIER, type Word } from '../data/words'
import { getSeen } from './progress'
import { QUESTIONS_PER_SET, withChoices, sample, type ChoiceQuestion } from './quiz'
import type { Level } from './storage'

/** 아직 안 나온 단어, 목록 순서대로 */
export function unseenWords(level: Level, persist: boolean): Word[] {
  const seen = getSeen('word', persist)
  return WORDS_BY_TIER[level].filter((w) => !seen.has(w.id))
}

/** 지금까지 나온 모든 단어 */
export function seenWords(persist: boolean): Word[] {
  const seen = getSeen('word', persist)
  return WORDS.filter((w) => seen.has(w.id))
}

/** 새 단어: 순서대로 한 세트. 오답 보기만 같은 난이도에서 무작위로 고른다. */
export function buildStudyWordQuiz(level: Level, persist: boolean): ChoiceQuestion<Word>[] {
  return withChoices(unseenWords(level, persist).slice(0, QUESTIONS_PER_SET), WORDS_BY_TIER[level])
}

/** 복습: 본 단어 중에서 무작위로 한 세트 */
export function buildReviewWordQuiz(persist: boolean): ChoiceQuestion<Word>[] {
  return withChoices(sample(seenWords(persist), QUESTIONS_PER_SET), WORDS)
}
