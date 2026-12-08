import type { KeyboardEvent } from 'react'

/** 버튼이 아닌 요소(SVG 등)를 Enter·Space로도 누를 수 있게 한다 */
export function onActivate(fn: () => void) {
  return (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn()
    }
  }
}
