import { useEffect, useRef, useState } from 'react'
import QuizResult, { ResultMark } from '../components/quiz/QuizResult'
import QuizTopBar from '../components/quiz/QuizTopBar'
import { levelInfo, type Level } from '../lib/level'
import { audioUrl, buildListenQuiz } from '../lib/listenQuiz'
import { QUESTIONS_PER_SET } from '../lib/quiz'
import { btnPrimary, btnText, screenShell } from '../lib/ui'
import { useQuizRun } from '../lib/useQuizRun'

interface Props {
  nickname: string
  level: Level
  saveRecord: boolean
  onMenu: () => void
  onDashboard: () => void
}

export default function ListenQuiz({ nickname, level, saveRecord, onMenu, onDashboard }: Props) {
  const info = levelInfo(level)
  const run = useQuizRun('listen', () => buildListenQuiz(level), saveRecord)
  const [picked, setPicked] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  const q = run.question

  function play() {
    if (!q) return
    audio.current?.pause()
    const a = new Audio(audioUrl(q.sentence))
    audio.current = a
    setFailed(false)
    a.onplaying = () => setPlaying(true)
    a.onended = () => setPlaying(false)
    a.onerror = () => {
      setPlaying(false)
      setFailed(true)
    }
    a.play().catch(() => setFailed(true))
  }

  // 문제가 나오면 한 번 들려준다(브라우저가 막으면 "다시 듣기"를 눌러야 한다)
  useEffect(() => {
    if (run.phase === 'play') play()
    return () => audio.current?.pause()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run.questionKey, run.phase])

  if (run.phase === 'setup') {
    return (
      <main className={screenShell}>
        <div>
          <button type="button" className={`${btnText} -ml-2`} onClick={onMenu}>
            메뉴로 가기
          </button>
        </div>
        <h1 className="mt-8 text-[26px] leading-[1.4]">
          듣기 평가
          <br />
          <span className="text-star/70">소리를 듣고 문장을 골라요</span>
        </h1>
        <p className="mt-2 text-sm text-dim">
          난이도 {info.name} · 영어 문장을 듣고 보기 4개 중에서 같은 문장을 골라요. 소리는 몇 번이든 다시 들을 수 있어요.
        </p>
        <button
          data-enter
          type="button"
          className={`${btnPrimary} mt-auto`}
          onClick={() => {
            setPicked(null)
            run.start()
          }}
        >
          {QUESTIONS_PER_SET}문제 시작
        </button>
      </main>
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
        {run.questions.map((x, i) => (
          <li key={x.sentence.id} className="flex items-baseline gap-3 py-3">
            <ResultMark ok={run.results[i]} />
            <span className="min-w-0 flex-1">
              <span className="block text-base text-star">{x.sentence.en}</span>
              <span className="block text-sm text-dim">{x.sentence.ko}</span>
            </span>
          </li>
        ))}
      </QuizResult>
    )
  }

  const question = q!
  const answered = run.answered
  const isCorrect = run.lastCorrect === true

  function choose(id: string) {
    if (answered) return
    setPicked(id)
    run.answer(id === question.sentence.id)
  }

  return (
    <main className={screenShell}>
      <QuizTopBar index={run.index} total={run.questions.length} results={run.results} onQuit={onMenu} />

      <div key={run.questionKey} className="card-in">
        <section
          key={run.shakeKey}
          aria-live="polite"
          className={`mt-6 rounded-3xl border px-5 py-6 text-center transition-colors ${
            !answered ? 'border-white/10 bg-white/[0.03]' : isCorrect ? 'border-ok/60 bg-ok/10' : 'border-bad/60 bg-bad/10 shake'
          }`}
        >
          <p className="text-xs text-dim">소리를 듣고 같은 문장을 골라 주세요</p>
          <button
            type="button"
            onClick={play}
            aria-label="다시 듣기"
            className="mx-auto mt-4 grid size-20 place-items-center rounded-full bg-lav text-3xl text-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lav"
          >
            {playing ? '♪' : '▶'}
          </button>
          <p className="mt-3 text-sm text-dim">{failed ? '소리를 불러오지 못했어요. 다시 듣기를 눌러 주세요' : '다시 듣기'}</p>
          {answered && (
            <>
              <p className="mt-4 text-base text-star">{question.sentence.en}</p>
              <p className="text-sm text-dim">{question.sentence.ko}</p>
              <p className={`mt-3 text-sm ${isCorrect ? 'text-ok' : 'text-bad'}`}>
                {isCorrect ? '맞았어요! 별이 하나 떴어요' : '아쉬워요. 초록색이 정답이에요'}
              </p>
            </>
          )}
        </section>

        <ul className="mt-5 grid gap-2.5">
          {question.choices.map((c) => {
            const right = c.id === question.sentence.id
            const mine = picked === c.id
            const state = !answered
              ? 'border-white/15 bg-white/[0.03] active:bg-white/10'
              : right
                ? 'border-ok/60 bg-ok/10 text-ok'
                : mine
                  ? 'border-bad/60 bg-bad/10 text-bad'
                  : 'border-white/10 opacity-50'
            return (
              <li key={c.id}>
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => choose(c.id)}
                  className={`w-full rounded-2xl border px-4 py-3.5 text-left text-base leading-snug focus-visible:outline-2 focus-visible:outline-lav ${state}`}
                >
                  {c.en}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {answered && (
        <button
          data-enter
          type="button"
          className={`${btnPrimary} mt-auto`}
          onClick={() => {
            setPicked(null)
            run.next()
          }}
        >
          {run.isLast ? '결과 보기' : '다음 문제'}
        </button>
      )}
    </main>
  )
}
