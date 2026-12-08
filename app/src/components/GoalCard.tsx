import type { DailyGoal } from '../lib/storage'
import { btnText } from '../lib/ui'

interface Props {
  goal: DailyGoal
  /** 오늘 푼 개수 */
  progress: { words: number; sentences: number }
  onEdit: () => void
}

function Bar({ label, done, goal }: { label: string; done: number; goal: number }) {
  const pct = Math.min(100, Math.round((done / goal) * 100))
  const reached = done >= goal
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-star">{label}</span>
        <span className={`tabular-nums ${reached ? 'text-moon' : 'text-dim'}`}>
          {done} / {goal}개{reached && ' · 달성했어요'}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(done, goal)}
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10"
      >
        <div className={`h-full rounded-full transition-[width] duration-700 ${reached ? 'bg-moon' : 'bg-lav'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

/** 하루 목표에 대한 오늘의 진척도. 목표는 처음에 정하고, "목표 변경"으로 언제든 바꾼다. */
export default function GoalCard({ goal, progress, onEdit }: Props) {
  return (
    <section aria-label="오늘의 목표" className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg">오늘의 목표</h2>
        <button type="button" className={btnText} onClick={onEdit}>
          목표 변경
        </button>
      </div>
      <div className="mt-4 grid gap-4">
        <Bar label="단어 풀기" done={progress.words} goal={goal.words} />
        <Bar label="회화 문제 풀기" done={progress.sentences} goal={goal.sentences} />
      </div>
    </section>
  )
}
