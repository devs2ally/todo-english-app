import { btnText } from '../../lib/ui'
import StarProgress from '../StarProgress'

/** 문제 풀이 화면 상단: 그만두기, n / 10, 별 진행 표시 */
export default function QuizTopBar({ index, total, results, onQuit }: { index: number; total: number; results: boolean[]; onQuit: () => void }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <button type="button" className={`${btnText} -ml-2`} onClick={onQuit}>
          그만두기
        </button>
        <span className="text-sm tabular-nums text-dim">
          {index + 1} / {total}
        </span>
      </div>
      <div className="mt-3">
        <StarProgress results={results} current={index} total={total} />
      </div>
    </>
  )
}
