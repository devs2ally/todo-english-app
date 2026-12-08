import { useState } from 'react'
import { DEFAULT_GOAL, type DailyGoal } from '../lib/storage'
import { btnPrimary, btnText, screenShell } from '../lib/ui'

interface Props {
  mode: 'first' | 'edit'
  initial?: DailyGoal
  onSave: (goal: DailyGoal) => void
  onCancel?: () => void
}

const STEP = 5
const MIN = 5
const MAX = 200

function Stepper({ label, hint, value, onChange }: { label: string; hint: string; value: number; onChange: (v: number) => void }) {
  const btn =
    'grid size-11 place-items-center rounded-full border border-lav/50 text-xl text-star focus-visible:outline-2 focus-visible:outline-lav disabled:opacity-30'
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
      <div>
        <p className="text-base text-star">{label}</p>
        <p className="text-xs text-dim">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} aria-label={`${label} 줄이기`} disabled={value <= MIN} onClick={() => onChange(value - STEP)}>
          −
        </button>
        <span className="w-16 text-center text-xl tabular-nums">{value}개</span>
        <button type="button" className={btn} aria-label={`${label} 늘리기`} disabled={value >= MAX} onClick={() => onChange(value + STEP)}>
          +
        </button>
      </div>
    </div>
  )
}

/** 하루 목표 정하기: 처음 한 번 보여주고, 대시보드의 "목표 변경"에서 언제든 다시 연다 */
export default function GoalSetup({ mode, initial = DEFAULT_GOAL, onSave, onCancel }: Props) {
  const [goal, setGoal] = useState<DailyGoal>(initial)

  return (
    <main className={screenShell}>
      <div className="h-8">
        {onCancel && (
          <button type="button" className={`${btnText} -ml-2`} onClick={onCancel}>
            대시보드로 가기
          </button>
        )}
      </div>
      <h1 className="mt-6 text-[26px] leading-[1.4]">
        {mode === 'first' ? (
          <>
            하루 목표를
            <br />
            정해 볼까요?
          </>
        ) : (
          '하루 목표를 바꿔 주세요'
        )}
      </h1>
      <p className="mt-2 text-sm text-dim">대시보드에서 오늘 얼마나 풀었는지 보여 드려요. 나중에 "목표 변경"에서 언제든 바꿀 수 있어요.</p>

      <div className="mt-8 grid gap-2.5">
        <Stepper label="하루 단어" hint="단어 풀기·복습하기로 푼 문제" value={goal.words} onChange={(v) => setGoal({ ...goal, words: v })} />
        <Stepper label="하루 회화" hint="회화 빈칸 문제" value={goal.sentences} onChange={(v) => setGoal({ ...goal, sentences: v })} />
      </div>

      <button data-enter type="button" className={`${btnPrimary} mt-auto`} onClick={() => onSave(goal)}>
        저장
      </button>
    </main>
  )
}
