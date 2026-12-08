import type { ReactNode } from 'react'
import { btnPrimary, btnSecondary, screenShell } from '../../lib/ui'
import StarProgress from '../StarProgress'

interface Props {
  nickname: string
  results: boolean[]
  saved: boolean
  onRetry: () => void
  onDashboard: () => void
  /** 문제별 복습 목록 (li 들) */
  children: ReactNode
}

/** 세트를 끝낸 뒤 결과 화면. 두 퀴즈가 함께 쓴다. */
export default function QuizResult({ nickname, results, saved, onRetry, onDashboard, children }: Props) {
  const correct = results.filter(Boolean).length
  return (
    <main className={screenShell}>
      <h1 className="mt-6 text-[26px] leading-[1.4]">
        {nickname}님,
        <br />
        {results.length}문제 중 {correct}개 맞혔어요
      </h1>
      <div className="mt-4">
        <StarProgress results={results} current={-1} total={results.length} />
      </div>
      {!saved && <p className="mt-3 text-xs text-moon">샘플 모드라서 이번 기록은 저장하지 않았어요</p>}

      <ul className="mt-8 divide-y divide-white/5">{children}</ul>

      <div className="mt-auto flex gap-2.5 pt-8">
        <button type="button" className={`${btnSecondary} flex-1`} onClick={onDashboard}>
          대시보드로 가기
        </button>
        <button data-enter type="button" className={`${btnPrimary} flex-1`} onClick={onRetry}>
          다시 풀기
        </button>
      </div>
    </main>
  )
}

/** 결과 목록 한 줄의 맞음·틀림 표시 */
export function ResultMark({ ok }: { ok: boolean }) {
  return (
    <span className={`shrink-0 ${ok ? 'text-star' : 'text-bad'}`} aria-label={ok ? '맞음' : '틀림'}>
      {ok ? '✦' : '×'}
    </span>
  )
}
