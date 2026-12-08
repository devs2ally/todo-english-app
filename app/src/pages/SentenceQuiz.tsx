import { useState } from 'react'
import HintButton from '../components/quiz/HintButton'
import QuizResult, { ResultMark } from '../components/quiz/QuizResult'
import QuizSetup from '../components/quiz/QuizSetup'
import QuizTopBar from '../components/quiz/QuizTopBar'
import { levelInfo, type Level } from '../lib/level'
import { QUESTIONS_PER_SET } from '../lib/quiz'
import { buildSentenceQuiz, gradeBlanks, type SentenceQuestion, type Tile } from '../lib/sentenceQuiz'
import { btnPrimary, screenShell } from '../lib/ui'
import { hintLimit, maskHint, useHint } from '../lib/useHint'
import { markSeen } from '../lib/progress'
import { useQuizRun } from '../lib/useQuizRun'

interface Props {
  nickname: string
  level: Level
  saveRecord: boolean
  onMenu: () => void
  onDashboard: () => void
}

/** 줄바꿈 없는 공백. 빈칸 안에서 가려진 글자 자리를 채운다(밑줄은 빈칸의 점선 하나만). */
const NBSP = String.fromCharCode(0xa0)

/** 빈칸을 뚫은 문장. 답하기 전에는 빈칸을 눌러 비우고, 답한 뒤에는 빈칸마다 정답·오답을 보여준다. */
function BlankSentence({
  q,
  filled,
  graded,
  hintN,
  onClear,
}: {
  q: SentenceQuestion
  filled: (Tile | null)[]
  graded: boolean[] | null
  /** 빈칸에 회색으로 보여줄 정답 글자 수 */
  hintN: number
  onClear: (slot: number) => void
}) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-3 text-[22px] leading-snug text-star">
      {q.tokens.map((t, i) => {
        const slot = q.blankIdx.indexOf(i)
        if (slot < 0) {
          return (
            <span key={i}>
              {t.lead}
              {t.core}
              {t.trail}
            </span>
          )
        }
        const tile = filled[slot]
        if (graded) {
          const ok = graded[slot]
          return (
            <span key={i} className="inline-flex flex-col">
              <span>
                {t.lead}
                <span className={`rounded-md px-1.5 ${ok ? 'bg-ok/15 text-ok' : 'bg-bad/15 text-bad line-through decoration-2'}`}>
                  {tile?.text ?? '　'}
                </span>
                {t.trail}
              </span>
              {!ok && <span className="mt-0.5 pl-1.5 text-sm text-ok">{t.core}</span>}
            </span>
          )
        }
        return (
          <span key={i}>
            {t.lead}
            <button
              type="button"
              onClick={() => onClear(slot)}
              disabled={!tile}
              aria-label={tile ? `빈칸 ${slot + 1}: ${tile.text}, 눌러서 비우기` : `빈칸 ${slot + 1}`}
              className={`inline-block min-w-16 rounded-md px-1.5 text-center align-baseline focus-visible:outline-2 focus-visible:outline-lav ${
                tile
                  ? 'bg-lav/20 text-star'
                  : `border-b-2 border-dashed border-lav/70 ${hintN > 0 ? 'tracking-[0.15em] text-dim' : 'text-transparent'}`
              }`}
            >
              {tile?.text ?? (hintN > 0 ? maskHint(t.core, hintN, NBSP) : '빈칸')}
            </button>
            {t.trail}
          </span>
        )
      })}
    </p>
  )
}

export default function SentenceQuiz({ nickname, level, saveRecord, onMenu, onDashboard }: Props) {
  const info = levelInfo(level)
  const run = useQuizRun('sentence', (d) => buildSentenceQuiz(d, info.blanks, level, saveRecord), saveRecord)
  const [filled, setFilled] = useState<(Tile | null)[]>([])
  const [graded, setGraded] = useState<boolean[] | null>(null)
  const hintMax = Math.max(0, ...(run.question?.answers ?? []).map(hintLimit))
  const hint = useHint(run.questionKey, run.phase === 'play' && !run.answered, hintMax)

  function reset() {
    setFilled([])
    setGraded(null)
  }

  if (run.phase === 'setup') {
    return (
      <QuizSetup
        title="회화 빈칸 맞추기"
        desc={`난이도 ${info.name} · 문장마다 빈칸이 ${info.blanks}개예요. ${QUESTIONS_PER_SET}문제씩 풀어요.`}
        direction={run.direction}
        onDirection={run.setDirection}
        onStart={() => {
          reset()
          run.start()
        }}
        onBack={onMenu}
      />
    )
  }

  if (run.phase === 'result') {
    return (
      <QuizResult
        nickname={nickname}
        results={run.results}
        saved={saveRecord}
        onRetry={() => {
          reset()
          run.start()
        }}
        onDashboard={onDashboard}
      >
        {run.questions.map((q, i) => (
          <li key={q.sentence.id} className="flex items-baseline gap-3 py-3">
            <ResultMark ok={run.results[i]} />
            <span className="min-w-0 flex-1">
              <span className="block text-base text-star">{q.sentence.en}</span>
              <span className="block text-sm text-dim">{q.sentence.ko}</span>
            </span>
          </li>
        ))}
      </QuizResult>
    )
  }

  const q = run.question!
  const slots = q.answers.length
  const current: (Tile | null)[] = Array.from({ length: slots }, (_, i) => filled[i] ?? null)
  const allFilled = current.every(Boolean)
  const usedIds = new Set(current.filter(Boolean).map((t) => t!.id))
  const answered = run.answered
  const isCorrect = run.lastCorrect === true

  function place(tile: Tile) {
    const empty = current.findIndex((t) => t === null)
    if (empty < 0 || answered) return
    const nextFilled = [...current]
    nextFilled[empty] = tile
    setFilled(nextFilled)
  }

  function clear(slot: number) {
    if (answered) return
    const nextFilled = [...current]
    nextFilled[slot] = null
    setFilled(nextFilled)
  }

  function check() {
    const g = gradeBlanks(q, current)
    setGraded(g)
    run.answer(g.every(Boolean))
    markSeen('sentence', [q.sentence.id], saveRecord)
  }

  return (
    <main className={screenShell}>
      <QuizTopBar index={run.index} total={run.questions.length} results={run.results} onQuit={onMenu} />

      {/* 문제가 바뀔 때마다 카드가 오른쪽에서 밀려 들어온다 */}
      <div key={run.questionKey} className="card-in">
      <section
        key={run.shakeKey}
        aria-live="polite"
        className={`mt-6 rounded-3xl border px-5 py-6 transition-colors ${
          !answered ? 'border-white/10 bg-white/[0.03]' : isCorrect ? 'border-ok/60 bg-ok/10' : 'border-bad/60 bg-bad/10 shake'
        }`}
      >
        <p className="text-xs text-dim">
          {run.direction === 'ko2en' ? '이 말을 영어로 완성해 주세요' : '이 문장의 뜻을 완성해 주세요'}
        </p>
        <p className="mt-2 text-base leading-relaxed text-star/75">{q.source}</p>
        <div className="mt-5">
          <BlankSentence q={q} filled={current} graded={graded} hintN={hint.n} onClear={clear} />
        </div>
        {answered && (
          <p className={`mt-5 text-sm ${isCorrect ? 'text-ok' : 'text-bad'}`}>
            {isCorrect ? '맞았어요! 별이 하나 떴어요' : '아쉬워요. 초록색이 정답이에요'}
          </p>
        )}
      </section>

      {!answered && (
        <>
          <div className="mt-3">
            <HintButton onClick={hint.more} disabled={!hint.canMore} />
          </div>
          <p className="mt-5 text-xs text-dim">낱말을 누르면 빈칸에 차례로 들어가요. 빈칸을 누르면 다시 빠져요.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {q.tiles.map((t) => {
              const used = usedIds.has(t.id)
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={used || allFilled}
                  onClick={() => place(t)}
                  className={`rounded-full border px-4 py-2.5 text-base transition-opacity focus-visible:outline-2 focus-visible:outline-lav ${
                    used ? 'border-white/5 text-transparent' : 'border-lav/40 bg-white/[0.04] text-star active:bg-lav/20 disabled:opacity-40'
                  }`}
                >
                  {t.text}
                </button>
              )
            })}
          </div>
        </>
      )}
      </div>

      {answered ? (
        <button data-enter
          type="button"
          className={`${btnPrimary} mt-auto`}
          onClick={() => {
            reset()
            run.next()
          }}
        >
          {run.isLast ? '결과 보기' : '다음 문제'}
        </button>
      ) : (
        <button data-enter type="button" className={`${btnPrimary} mt-auto`} disabled={!allFilled} onClick={check}>
          정답 확인
        </button>
      )}
    </main>
  )
}
