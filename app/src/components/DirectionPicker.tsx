import { DIRECTIONS, type Direction } from '../lib/quiz'

/** 출제 방향 선택. 단어 맞추기와 회화 빈칸이 함께 쓴다. */
export default function DirectionPicker({ value, onChange }: { value: Direction; onChange: (d: Direction) => void }) {
  return (
    <div role="radiogroup" aria-label="출제 방향" className="grid gap-2.5">
      {DIRECTIONS.map((d) => {
        const on = d.key === value
        return (
          <button
            key={d.key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(d.key)}
            className={`flex items-center gap-3 rounded-2xl border px-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lav ${
              on ? 'border-lav bg-lav/10' : 'border-white/10 bg-white/[0.03]'
            }`}
          >
            <span className={`text-lg ${on ? 'text-lav' : 'text-[#4c4670]'}`} aria-hidden="true">
              ✦
            </span>
            <span>
              <span className="block text-base text-star">{d.title}</span>
              <span className="block text-xs text-dim">{d.desc}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
