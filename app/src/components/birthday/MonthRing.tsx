import type { ReactNode } from 'react'
import { onActivate } from '../../lib/a11y'

const SIZE = 320
const C = SIZE / 2
const R = 122 // 별이 놓이는 원
const LABEL_R = 146 // 글자가 놓이는 원
const TRAVEL = 0.6 // 빛줄기가 1월에서 고른 달까지 가는 시간(초)

const GOLD = '#e9c77b'

function pos(i: number, r: number) {
  const a = ((-90 + i * 30) * Math.PI) / 180
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) }
}

function sparkle(x: number, y: number, s: number) {
  return `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * 월 고르기: 12개의 별이 원을 이룬다.
 * 달을 누르면 1월 별에서 빛줄기가 원을 따라 슈욱 달려가며 지나는 별을 켜고,
 * 도착한 달의 별이 금색으로 톡 튀어나온다.
 */
export default function MonthRing({ month, onChange, center }: { month: number; onChange: (m: number) => void; center: ReactNode }) {
  const sel = month - 1
  const start = pos(0, R)
  const end = sel >= 0 ? pos(sel, R) : start
  const arc = sel > 0 ? `M${start.x} ${start.y} A${R} ${R} 0 ${sel * 30 > 180 ? 1 : 0} 1 ${end.x} ${end.y}` : ''
  const arrive = sel > 0 ? TRAVEL : 0 // 고른 별이 켜지는 시점

  return (
    <div className="relative mx-auto w-full max-w-[280px]">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="block h-auto w-full" role="radiogroup" aria-label="태어난 달">
        <circle cx={C} cy={C} r={R} fill="none" stroke="#a99bff" strokeOpacity={0.14} strokeDasharray="2 5" />

        {/* 1월 → 고른 달 빛줄기 (달을 바꿀 때마다 다시 그린다) */}
        {arc && (
          <g key={`arc-${month}`}>
            <path d={arc} pathLength={1} className="draw-path" fill="none" stroke={GOLD} strokeOpacity={0.6} strokeWidth={1.6} strokeLinecap="round" />
            {!reducedMotion() && (
              <circle r={4} fill="#fff">
                <animateMotion dur={`${TRAVEL}s`} path={arc} fill="freeze" keySplines="0.3 0.7 0.3 1" calcMode="spline" keyTimes="0;1" />
                <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.85;1" dur={`${TRAVEL + 0.15}s`} fill="freeze" />
              </circle>
            )}
          </g>
        )}

        {Array.from({ length: 12 }, (_, i) => {
          const p = pos(i, R)
          const l = pos(i, LABEL_R)
          const on = i === sel
          const passed = month > 0 && i < sel
          // 빛줄기가 지나가는 순서대로 별이 켜진다
          const delay = sel > 0 ? (i / sel) * TRAVEL : 0
          return (
            <g
              key={i}
              role="radio"
              aria-checked={on}
              aria-label={`${i + 1}월`}
              tabIndex={0}
              onClick={() => onChange(i + 1)}
              onKeyDown={onActivate(() => onChange(i + 1))}
              className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-[#a99bff]"
            >
              {/* 누르기 쉬운 투명한 영역 */}
              <circle cx={p.x} cy={p.y} r={20} fill="transparent" stroke="transparent" strokeWidth={2} />
              {on ? (
                <g key={`on-${month}`} className="pop-in" style={{ animationDelay: `${arrive}s` }}>
                  <circle cx={p.x} cy={p.y} r={15} fill={GOLD} opacity={0.18} />
                  <path className="twinkle" d={sparkle(p.x, p.y, 10)} fill={GOLD} />
                </g>
              ) : passed ? (
                <circle key={`p-${month}`} className="light-up" style={{ animationDelay: `${delay}s` }} cx={p.x} cy={p.y} r={3.4} fill="#f4efe1" />
              ) : (
                <circle cx={p.x} cy={p.y} r={2.6} fill="#6e6890" />
              )}
              <text x={l.x} y={l.y + 4} textAnchor="middle" fontSize={on ? 13 : 11} fill={on ? GOLD : '#8f88b5'} fontFamily="inherit">
                {i + 1}월
              </text>
            </g>
          )
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">{center}</div>
    </div>
  )
}
