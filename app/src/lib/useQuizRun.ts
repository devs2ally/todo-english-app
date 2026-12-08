// 두 퀴즈가 함께 쓰는 진행 상태: 단계, 문제 번호, 결과, 정답·오답 효과, 기록 저장
import { useRef, useState } from 'react'
import { toDateKey } from './date'
import { celebrate } from './feedback'
import type { Direction } from './quiz'
import { addSession, type QuizType } from './storage'

export type Phase = 'setup' | 'play' | 'result'

export function useQuizRun<Q>(type: QuizType, build: (direction: Direction) => Q[], saveRecord: boolean) {
  const [phase, setPhase] = useState<Phase>('setup')
  const [direction, setDirection] = useState<Direction>('ko2en')
  const [questions, setQuestions] = useState<Q[]>([])
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [shakeKey, setShakeKey] = useState(0)
  const [round, setRound] = useState(0) // 세트를 새로 시작할 때마다 1씩 늘어난다
  const saved = useRef(false)

  const answered = results.length > index

  function start() {
    setQuestions(build(direction))
    setIndex(0)
    setResults([])
    setRound((r) => r + 1)
    saved.current = false
    setPhase('play')
  }

  /** 지금 문제의 채점 결과를 기록하고 효과를 보여준다 */
  function answer(ok: boolean) {
    if (answered) return
    setResults((r) => [...r, ok])
    if (ok) celebrate()
    else setShakeKey((k) => k + 1) // 오답: 카드 흔들림을 다시 재생
  }

  function next() {
    if (index + 1 < questions.length) {
      setIndex(index + 1)
      return
    }
    if (saveRecord && !saved.current) {
      addSession({ date: toDateKey(), type, total: results.length, correct: results.filter(Boolean).length })
      saved.current = true
    }
    setPhase('result')
  }

  return {
    phase,
    direction,
    setDirection,
    questions,
    question: questions[index] as Q | undefined,
    index,
    results,
    answered,
    lastCorrect: answered ? results[index] : null,
    shakeKey,
    /** 문제마다 다른 값. 힌트 타이머를 문제마다 새로 시작할 때 쓴다 */
    questionKey: round * 1000 + index,
    isLast: index + 1 >= questions.length,
    start,
    answer,
    next,
  }
}
