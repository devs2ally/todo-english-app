import type { ReactNode } from 'react'
import { QUESTIONS_PER_SET, type Direction } from '../../lib/quiz'
import { btnPrimary, btnText, screenShell } from '../../lib/ui'
import DirectionPicker from '../DirectionPicker'

interface Props {
  title: string
  desc: ReactNode
  direction: Direction
  onDirection: (d: Direction) => void
  onStart: () => void
  onBack: () => void
}

/** 퀴즈 시작 전: 출제 방향 고르기 */
export default function QuizSetup({ title, desc, direction, onDirection, onStart, onBack }: Props) {
  return (
    <main className={screenShell}>
      <div>
        <button type="button" className={`${btnText} -ml-2`} onClick={onBack}>
          메뉴로 가기
        </button>
      </div>
      <h1 className="mt-8 text-[26px] leading-[1.4]">
        {title}
        <br />
        <span className="text-star/70">어떻게 풀어 볼까요?</span>
      </h1>
      <p className="mt-2 text-sm text-dim">{desc}</p>
      <div className="mt-8">
        <DirectionPicker value={direction} onChange={onDirection} />
      </div>
      <button type="button" className={`${btnPrimary} mt-auto`} onClick={onStart}>
        {QUESTIONS_PER_SET}문제 시작
      </button>
    </main>
  )
}
