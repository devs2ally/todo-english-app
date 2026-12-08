import { onActivate } from '../../lib/a11y'

const COLS = 7
const CELL_W = 50
const CELL_H = 48
const GOLD = '#e9c77b'

function sparkle(x: number, y: number, s: number) {
  return `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`
}

/** 반듯한 7칸 격자 위의 별 자리 */
function starPos(d: number) {
  const i = d - 1
  return { x: (i % COLS) * CELL_W + CELL_W / 2, y: Math.floor(i / COLS) * CELL_H + CELL_H / 2 - 6 }
}

/**
 * 일 고르기: 1일부터 마지막 날까지 별이 줄 맞춰 놓여 있다.
 * 고른 날 전까지의 별은 밝게 켜지고, 고른 날은 금색 별로 톡 튀어나온다.
 */
export default function DayField({ days, day, onChange }: { days: number; day: number; onChange: (d: number) => void }) {
  const rows = Math.ceil(days / COLS)
  const W = COLS * CELL_W
  const H = rows * CELL_H

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="radiogroup" aria-label="태어난 날">
      {Array.from({ length: days }, (_, i) => {
        const d = i + 1
        const p = starPos(d)
        const on = d === day
        const passed = day > 0 && d < day
        return (
          <g
            key={d}
            role="radio"
            aria-checked={on}
            aria-label={`${d}일`}
            tabIndex={0}
            onClick={() => onChange(d)}
            onKeyDown={onActivate(() => onChange(d))}
            className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#a99bff]"
          >
            <rect x={p.x - CELL_W / 2 + 3} y={p.y - 16} width={CELL_W - 6} height={CELL_H - 4} rx={12} fill="transparent" stroke="transparent" strokeWidth={1.5} />
            {on ? (
              <g key={`on-${day}`} className="pop-in">
                <circle cx={p.x} cy={p.y} r={12} fill={GOLD} opacity={0.18} />
                <path className="twinkle" d={sparkle(p.x, p.y, 8.5)} fill={GOLD} />
              </g>
            ) : (
              <circle cx={p.x} cy={p.y} r={passed ? 2.8 : 2.2} fill={passed ? '#f4efe1' : '#6e6890'} />
            )}
            <text x={p.x} y={p.y + 18} textAnchor="middle" fontSize={on ? 12 : 10} fill={on ? GOLD : '#8f88b5'} fontFamily="inherit">
              {d}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
