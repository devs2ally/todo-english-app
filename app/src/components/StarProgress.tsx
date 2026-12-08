/** 세트 진행 상황: 맞힌 문제는 별, 틀린 문제는 ×, 남은 문제는 작은 점, 지금 문제는 테두리 */
export default function StarProgress({ results, current, total }: { results: boolean[]; current: number; total: number }) {
  return (
    <ol className="flex items-center gap-1.5" aria-label={current >= 0 ? `${total}문제 중 ${current + 1}번째` : `${total}문제 결과`}>
      {Array.from({ length: total }, (_, i) => {
        const r = results[i]
        const isCurrent = i === current && r === undefined
        return (
          <li
            key={i}
            className={`grid size-4 place-items-center text-[12px] leading-none ${isCurrent ? 'rounded-full ring-1 ring-lav' : ''}`}
          >
            {r === true && <span className="text-star [text-shadow:0_0_8px_rgba(244,239,225,0.8)]">✦</span>}
            {r === false && <span className="text-bad/80">×</span>}
            {r === undefined && <span className={`block size-1 rounded-full ${isCurrent ? 'bg-lav' : 'bg-dim/60'}`} />}
          </li>
        )
      })}
    </ol>
  )
}
