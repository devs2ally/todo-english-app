// 단어 맞추기와 회화 빈칸 맞추기가 함께 쓰는 퀴즈 공통 로직.

/** 출제 방향: 한국어를 보고 영어 맞추기 / 영어를 보고 한국어 맞추기 */
export type Direction = 'ko2en' | 'en2ko'

export const DIRECTIONS: { key: Direction; title: string; desc: string }[] = [
  { key: 'ko2en', title: '한국어 → 영어', desc: '뜻을 보고 영어를 골라요' },
  { key: 'en2ko', title: '영어 → 한국어', desc: '영어를 보고 뜻을 골라요' },
]

/** 한 세트의 문제 수 */
export const QUESTIONS_PER_SET = 10
export const CHOICES_PER_QUESTION = 4

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function sample<T>(items: readonly T[], n: number): T[] {
  return shuffle(items).slice(0, n)
}

export interface ChoiceQuestion<T> {
  answer: T
  choices: T[] // answer 포함, 섞인 순서
}

/** 문장 한 낱말: 띄어쓰기 단위. core는 문장부호를 뺀 부분 */
export interface Token {
  lead: string
  core: string
  trail: string
}

export function tokenize(sentence: string): Token[] {
  return sentence.split(' ').map((t) => {
    const m = t.match(/^(["“‘(]*)(.*?)([.,!?;:"”’)]*)$/)
    return m ? { lead: m[1], core: m[2], trail: m[3] } : { lead: '', core: t, trail: '' }
  })
}

export function sameWord(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

/** 풀(pool)에서 n문제를 뽑고, 문제마다 오답 보기를 같은 풀에서 채운다. */
export function buildChoiceQuiz<T extends { id: string }>(
  pool: readonly T[],
  n = QUESTIONS_PER_SET,
  choiceCount = CHOICES_PER_QUESTION,
): ChoiceQuestion<T>[] {
  return sample(pool, n).map((answer) => {
    const distractors = sample(
      pool.filter((w) => w.id !== answer.id),
      choiceCount - 1,
    )
    return { answer, choices: shuffle([answer, ...distractors]) }
  })
}
