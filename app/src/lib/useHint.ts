// 힌트: 답하기 전 HINT_INTERVAL_MS마다 정답 글자를 하나씩 보여준다. 두 퀴즈가 함께 쓴다.
import { useEffect, useState } from 'react'

export const HINT_INTERVAL_MS = 5000

const isLetter = (c: string) => /[\p{L}\p{N}]/u.test(c)

/** 보여줄 수 있는 최대 글자 수: 마지막 한 글자는 끝까지 감춘다 */
export function hintLimit(text: string): number {
  return Math.max([...text].filter(isLetter).length - 1, 0)
}

/**
 * 앞에서부터 n글자만 보여주고 나머지 글자는 hidden 문자로 가린다. 띄어쓰기·문장부호는 그대로 둔다.
 * 이미 밑줄이 있는 자리(회화 빈칸)에서는 hidden에 줄바꿈 없는 공백(nbsp)을 넘겨 밑줄이 겹치지 않게 한다.
 */
export function maskHint(text: string, n: number, hidden = '_'): string {
  const limit = Math.min(n, hintLimit(text))
  let shown = 0
  return [...text]
    .map((c) => {
      if (!isLetter(c)) return c
      if (shown < limit) {
        shown++
        return c
      }
      return hidden
    })
    .join('')
}

/**
 * key(문제 번호)가 바뀌면 0부터 다시 센다. running이 false(답한 뒤)면 멈춘다.
 * max에 닿으면 더 세지 않는다.
 */
export function useHint(key: number, running: boolean, max: number) {
  const [state, setState] = useState({ key, n: 0 })
  const n = state.key === key ? state.n : 0

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setState((s) => {
        const cur = s.key === key ? s.n : 0
        return { key, n: Math.min(cur + 1, max) }
      })
    }, HINT_INTERVAL_MS)
    return () => clearInterval(id)
  }, [key, running, max])

  return {
    n,
    canMore: n < max,
    more: () => setState({ key, n: Math.min(n + 1, max) }),
  }
}
