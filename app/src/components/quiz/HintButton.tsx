import { HINT_INTERVAL_MS } from '../../lib/useHint'

/** 힌트 보기 버튼: 누르면 한 글자를 바로 더 보여준다 */
export default function HintButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-[11px] text-dim">{HINT_INTERVAL_MS / 1000}초마다 정답 글자가 하나씩 보여요</p>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="shrink-0 rounded-full border border-moon/40 px-3 py-1 text-xs text-moon focus-visible:outline-2 focus-visible:outline-moon disabled:opacity-40"
      >
        힌트 보기
      </button>
    </div>
  )
}
