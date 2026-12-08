/** 듣기 평가의 재생 버튼. 쉬는 동안은 둥근 재생 삼각형, 소리가 나는 동안은 오르내리는 막대 */
export default function ListenButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="다시 듣기"
      className="relative mx-auto mt-4 grid size-[84px] place-items-center rounded-full bg-lav text-night shadow-[0_0_0_6px_rgba(233,199,123,0.14),0_0_0_14px_rgba(233,199,123,0.06)] focus-visible:outline-2 focus-visible:outline-offset-[10px] focus-visible:outline-star"
    >
      {playing ? (
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" fill="currentColor">
          {[4, 11, 18, 25].map((x, i) => (
            <rect key={x} className="eq-bar" style={{ animationDelay: `${i * 0.15}s` }} x={x} y="5" width="5" height="24" rx="2.5" />
          ))}
        </svg>
      ) : (
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" fill="currentColor">
          <path d="M12 7.6a1.6 1.6 0 0 1 2.4-1.4l13.2 9.4a1.6 1.6 0 0 1 0 2.6l-13.2 9.4A1.6 1.6 0 0 1 12 26.4z" transform="translate(-1 1)" />
        </svg>
      )}
    </button>
  )
}
