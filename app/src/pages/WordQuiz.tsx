import { useState } from 'react'
import HintButton from '../components/quiz/HintButton'
import QuizResult, { ResultMark } from '../components/quiz/QuizResult'
import QuizSetup from '../components/quiz/QuizSetup'
import QuizTopBar from '../components/quiz/QuizTopBar'
import type { Word } from '../data/words'
import type { Level } from '../lib/level'
import { markSeen } from '../lib/progress'
import { QUESTIONS_PER_SET } from '../lib/quiz'
import { buildReviewWordQuiz, buildStudyWordQuiz, seenWords, unseenWords } from '../lib/wordQuiz'
import { btnPrimary, screenShell } from '../lib/ui'
import { hintLimit, maskHint, useHint } from '../lib/useHint'
import { useQuizRun } from '../lib/useQuizRun'

interface Props {
  nickname: string
  /** study: 새 단어를 순서대로, review: 본 단어를 무작위로 */
  mode: 'study' | 'review'
  level: Level
  /** 샘플 모드에서는 기록을 저장하지 않는다 */
  saveRecord: boolean
  onMenu: () => void
  onDashboard: () => void
}

export default function WordQuiz({ nickname, mode, level, saveRecord, onMenu, onDashboard }: Props) {
  const review = mode === 'review'
  const run = useQuizRun(
    review ? 'review' : 'word',
    () => (review ? buildReviewWordQuiz(saveRecord) : buildStudyWordQuiz(level, saveRecord)),
    saveRecord,
  )
  const count = Math.min(QUESTIONS_PER_SET, review ? seenWords(saveRecord).length : unseenWords(level, saveRecord).length)
  const [picked, setPicked] = useState<string | null>(null)
  const label = (w: Word) => (run.direction === 'ko2en' ? w.en : w.ko)
  const hintText = run.question ? label(run.question.answer) : ''
  const hint = useHint(run.questionKey, run.phase === 'play' && !run.answered, hintLimit(hintText))

  if (run.phase === 'setup') {
    return (
      <QuizSetup
        title={review ? '복습하기' : '단어 맞추기'}
        desc={
          review
            ? '지금까지 나온 단어 중에서 무작위로 풀어요.'
            : '새 단어를 순서대로 풀어요. 하나 맞힐 때마다 별이 하나 떠요.'
        }
        count={count}
        direction={run.direction}
        onDirection={run.setDirection}
        onStart={() => {
          setPicked(null)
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
          setPicked(null)
          run.start()
        }}
        onDashboard={onDashboard}
      >
        {run.questions.map((q, i) => (
          <li key={q.answer.id} className="flex items-baseline gap-3 py-3">
            <ResultMark ok={run.results[i]} />
            <span className="min-w-0 flex-1">
              <span className="text-base text-star">{q.answer.en}</span>{' '}
              <span className="text-xs text-lav">{q.answer.ipa}</span>
              <span className="block text-sm text-dim">{q.answer.ko}</span>
            </span>
          </li>
        ))}
      </QuizResult>
    )
  }

  const q = run.question!
  const direction = run.direction
  const answered = run.answered
  const isCorrect = run.lastCorrect === true

  return (
    <main className={screenShell}>
      <QuizTopBar index={run.index} total={run.questions.length} results={run.results} onQuit={onMenu} />

      {/* 문제가 바뀔 때마다 카드가 오른쪽에서 밀려 들어온다 */}
      <div key={run.questionKey} className="card-in">
      {/* 문제 카드: 답하면 영어·발음기호·한국어를 함께 보여준다 */}
      <section
        key={run.shakeKey}
        aria-live="polite"
        className={`mt-6 rounded-3xl border px-5 py-6 transition-colors ${
          !answered ? 'border-white/10 bg-white/[0.03]' : isCorrect ? 'border-ok/60 bg-ok/10' : 'border-bad/60 bg-bad/10 shake'
        }`}
      >
        <p className="text-xs text-dim">
          {direction === 'ko2en' ? '이 뜻의 영어 단어를 골라 주세요' : '이 단어의 뜻을 골라 주세요'}
        </p>
        {!answered ? (
          <p className={`mt-3 ${direction === 'ko2en' ? 'text-[26px]' : 'text-[34px]'} leading-tight text-star`}>
            {direction === 'ko2en' ? q.answer.ko : q.answer.en}
          </p>
        ) : null}
        {!answered && hint.n > 0 && (
          <p className="mt-3 text-lg tracking-[0.25em] text-dim" aria-label="힌트">
            {maskHint(hintText, hint.n)}
          </p>
        )}
        {answered && (
          <div className="mt-3">
            <p className="text-[34px] leading-tight text-star">{q.answer.en}</p>
            <p className="mt-1 text-base text-lav">{q.answer.ipa}</p>
            <p className="mt-1 text-lg text-star/90">{q.answer.ko}</p>
            <p className={`mt-4 text-sm ${isCorrect ? 'text-ok' : 'text-bad'}`}>
              {isCorrect ? '맞았어요! 별이 하나 떴어요' : `아쉬워요. 정답은 "${label(q.answer)}"예요`}
            </p>
          </div>
        )}
      </section>

      {!answered && (
        <div className="mt-3">
          <HintButton onClick={hint.more} disabled={!hint.canMore} />
        </div>
      )}

      <div className="mt-5 grid gap-2.5">
        {q.choices.map((c) => {
          const isAnswer = c.id === q.answer.id
          const isPicked = c.id === picked
          let tone = 'border-white/10 bg-white/[0.03] text-star active:bg-white/10'
          if (answered && isAnswer) tone = 'border-ok bg-ok/15 text-star'
          else if (answered && isPicked) tone = 'border-bad bg-bad/15 text-star'
          else if (answered) tone = 'border-white/5 text-[#4c4670]'
          return (
            <button
              key={c.id}
              type="button"
              disabled={answered}
              onClick={() => {
                setPicked(c.id)
                run.answer(isAnswer)
                markSeen('word', [q.answer.id], saveRecord)
              }}
              className={`flex items-center justify-between rounded-2xl border px-4 py-[14px] text-left text-base transition-colors focus-visible:outline-2 focus-visible:outline-lav ${tone}`}
            >
              {label(c)}
              {answered && isAnswer && <span className="text-ok">✦</span>}
              {answered && isPicked && !isAnswer && <span className="text-bad">×</span>}
            </button>
          )
        })}
      </div>
      </div>

      <button data-enter
        type="button"
        className={`${btnPrimary} mt-auto`}
        disabled={!answered}
        onClick={() => {
          setPicked(null)
          run.next()
        }}
      >
        {run.isLast ? '결과 보기' : '다음 문제'}
      </button>
    </main>
  )
}
