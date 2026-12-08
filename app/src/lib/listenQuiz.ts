// 듣기 문제: 영어 문장을 듣고 같은 문장을 보기 4개 중에서 고른다. 음성은 public/audio/<문장id>.mp3 (tools/tts/gen.mjs로 만든다).
import { SENTENCES_BY_TIER, type Sentence } from '../data/sentences'
import type { Level } from './storage'
import { CHOICES_PER_QUESTION, QUESTIONS_PER_SET, sample, shuffle } from './quiz'

export interface ListenQuestion {
  sentence: Sentence
  /** 정답 포함, 섞인 보기 */
  choices: Sentence[]
}

export function audioUrl(s: Sentence): string {
  return `${import.meta.env.BASE_URL}audio/${s.id}.mp3`
}

export function buildListenQuiz(level: Level, n = QUESTIONS_PER_SET): ListenQuestion[] {
  const tier = SENTENCES_BY_TIER[level]
  return sample(tier, n).map((s) => ({
    sentence: s,
    choices: shuffle([s, ...sample(tier.filter((o) => o.id !== s.id), CHOICES_PER_QUESTION - 1)]),
  }))
}
