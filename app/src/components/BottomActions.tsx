/** 대시보드 하단: 출석하기 → (처음이면 난이도 설정) → 학습 메뉴 */
export default function BottomActions({ attendedToday, onAttend }: { attendedToday: boolean; onAttend: () => void }) {
  return (
    <nav className="fade-in fixed inset-x-0 bottom-0 bg-linear-to-b from-transparent to-night to-35% px-5 pt-8 pb-[calc(env(safe-area-inset-bottom)+14px)]">
      <div className="mx-auto max-w-[380px]">
        <button data-enter
          type="button"
          onClick={onAttend}
          className="w-full rounded-full bg-lav py-[15px] text-base text-night shadow-[0_0_32px_rgba(233,199,119,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-star"
        >
          {attendedToday ? '공부하러 가기' : '출석하기'}
        </button>
        <p className="mt-2 text-center text-[11px] text-dim">
          {attendedToday ? '오늘은 이미 출석했어요' : '출석하면 오늘의 별이 떠요'}
        </p>
      </div>
    </nav>
  )
}
