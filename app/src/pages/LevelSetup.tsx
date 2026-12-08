import { useState } from 'react'
import { LEVELS, type Level } from '../lib/level'
import { btnText, screenShell } from '../lib/ui'

interface Props {
  mode: 'first' | 'edit'
  initial?: Level
  onSave: (level: Level) => void
  onCancel?: () => void
}


export default function LevelSetup({ mode, initial = 'easy', onSave, onCancel }: Props) {
  const [level, setLevelState] = useState<Level>(initial)

  return (
    <main className={screenShell}>
      <div className="h-8">
        {onCancel && (
          <button type="button" className={`${btnText} -ml-2`} onClick={onCancel}>
            메뉴로 가기
          </button>
        )}
      </div>
      <h1 className="mt-6 text-[26px] leading-[1.4]">
        {mode === 'first' ? (
          <>
            처음이시네요.
            <br />
            난이도를 골라 주세요
          </>
        ) : (
          '난이도를 바꿔 주세요'
        )}
      </h1>
      <p className="mt-2 text-sm text-dim">난이도에 따라 단어와 문장의 수준, 회화 빈칸 수가 달라져요. 나중에 메뉴에서 바꿀 수 있어요.</p>

      <div role="radiogroup" aria-label="난이도" className="mt-8 grid gap-2.5">
        {LEVELS.map((l) => {
          const on = l.key === level
          return (
            <button
              key={l.key}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setLevelState(l.key)}
              className={`flex items-center gap-4 rounded-2xl border px-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lav ${
                on ? 'border-lav bg-lav/10' : 'border-white/10 bg-white/[0.03]'
              }`}
            >
              <span className={`grid size-11 shrink-0 place-items-center rounded-full text-xl ${on ? 'bg-lav text-night' : 'bg-white/5 text-dim'}`}>
                {l.name}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base text-star">{l.subject}</span>
                <span className="block text-xs text-dim">{l.desc}</span>
              </span>
              <span className="tracking-[2px] text-sm text-lav" aria-hidden="true">
                {'✦'.repeat(l.blanks)}
              </span>
            </button>
          )
        })}
      </div>

      <button data-enter
        type="button"
        onClick={() => onSave(level)}
        className="mt-auto rounded-full bg-lav py-[15px] text-base text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-star"
      >
        저장
      </button>
    </main>
  )
}
