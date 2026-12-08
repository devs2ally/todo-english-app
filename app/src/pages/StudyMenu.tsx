import { levelInfo, type Level } from '../lib/level'
import { btnText, screenShell } from '../lib/ui'
import type { Zodiac } from '../lib/zodiac'
import CharacterMoon from '../components/CharacterMoon'

interface Props {
  nickname: string
  zodiac: Zodiac | null
  level: Level
  onStartWord: () => void
  onStartSentence: () => void
  onStartReview: () => void
  onStartListen: () => void
  /** 아직 안 나온 새 단어 수 */
  newWords: number
  /** 지금까지 나온 단어 수 */
  seenCount: number
  onEditLevel: () => void
  onExit: () => void
}

export default function StudyMenu({ nickname, zodiac, level, onStartWord, onStartSentence, onStartReview, onStartListen, newWords, seenCount, onEditLevel, onExit }: Props) {
  const info = levelInfo(level)
  const item =
    'flex w-full items-center gap-4 rounded-3xl border px-5 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lav'

  return (
    <main className={screenShell}>
      <div>
        <button type="button" className={`${btnText} -ml-2`} onClick={onExit}>
          대시보드로 가기
        </button>
      </div>
      <div className="mt-6 flex items-end justify-between gap-4">
        <h1 className="text-[26px] leading-[1.4]">
          {nickname}님,
          <br />
          오늘은 무엇을 풀까요?
        </h1>
        <CharacterMoon zodiac={zodiac} size={64} />
      </div>

      <div className="mt-4 flex items-center gap-2 text-sm text-dim">
        <span>
          난이도 <span className="text-lav">{info.name}</span> · {info.subject} · 회화 빈칸 {info.blanks}개
        </span>
        <button type="button" onClick={onEditLevel} className={`${btnText} underline decoration-dim/50 underline-offset-4`}>
          난이도 바꾸기
        </button>
      </div>

      <div className="mt-8 grid gap-3">
        <button
          type="button"
          onClick={onStartWord}
          disabled={newWords === 0}
          className={`${item} border-lav/60 bg-lav/10 active:bg-lav/20 disabled:opacity-50`}
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-lav text-xl text-night" aria-hidden="true">
            Aa
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg text-star">단어 풀기</span>
            <span className="block text-xs text-dim">
              {newWords === 0 ? '이 난이도 단어를 모두 봤어요. 복습하기로 다시 풀어요' : `새 단어 ${newWords}개가 남았어요 · 순서대로 풀어요`}
            </span>
          </span>
        </button>

        <button type="button" onClick={onStartSentence} className={`${item} border-white/15 bg-white/[0.03] active:bg-white/10`}>
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-lav/50 text-lg text-lav" aria-hidden="true">
            “ ”
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg text-star">회화 풀기</span>
            <span className="block text-xs text-dim">
              문장의 빈칸 {info.blanks}개를 채워요 · 10문제
            </span>
          </span>
        </button>

        <button type="button" onClick={onStartListen} className={`${item} border-white/15 bg-white/[0.03] active:bg-white/10`}>
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-lav/50 text-lg text-lav" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true">
              {[[3, 8], [8, 3], [13, 6], [18, 9]].map(([x, y]) => (
                <rect key={x} x={x - 1.25} y={y} width="2.5" height={22 - 2 * y} rx="1.25" />
              ))}
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg text-star">듣기 평가</span>
            <span className="block text-xs text-dim">소리를 듣고 같은 문장을 골라요 · 10문제</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onStartReview}
          disabled={seenCount === 0}
          className={`${item} border-white/15 bg-white/[0.03] active:bg-white/10 disabled:opacity-50`}
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-lav/50 text-lg text-lav" aria-hidden="true">
            ↻
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg text-star">복습하기</span>
            <span className="block text-xs text-dim">
              {seenCount === 0 ? '단어를 풀면 여기서 복습할 수 있어요' : `지금까지 나온 단어 ${seenCount}개를 무작위로 풀어요`}
            </span>
          </span>
        </button>
      </div>
    </main>
  )
}
