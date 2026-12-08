import { useMemo } from 'react'
import { addDays, toDateKey } from '../lib/date'

const MAX_STARS = 21
const W = 390
const H = 230

/** 새로고침해도 같은 하늘이 나오도록 고정 시드 난수를 쓴다. */
function seeded(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/**
 * 연속 출석일을 별자리로 그린다. 하루 = 별 하나, 마지막 별이 오늘.
 * 오늘 아직 출석 전이면 마지막 자리는 빈 점선 원으로 남겨 둔다.
 */
function sparkle(x: number, y: number, s: number) {
  return `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`
}

interface Props {
  streak: number
  attendedToday: boolean
  /** 단어·회화를 모두 푼 날: 금색 별 */
  cleared: Set<string>
  today: Date
}

export default function Constellation({ streak, attendedToday, cleared, today: todayDate }: Props) {
  const count = Math.min((attendedToday ? streak : streak + 1) || 1, MAX_STARS)

  const { dust, stars } = useMemo(() => {
    const r = seeded(7)
    const dust = Array.from({ length: 60 }, () => ({
      x: r() * W,
      y: r() * H,
      rad: r() * 0.9 + 0.3,
      o: r() * 0.6 + 0.2,
    }))
    const stars = Array.from({ length: count }, (_, i) => {
      const x = count === 1 ? W / 2 : 24 + i * ((W - 48) / (count - 1))
      const y = 115 + Math.sin(i * 0.75) * 52 + (r() - 0.5) * 34
      return { x, y, rad: r() * 1.6 + 1.8 }
    })
    return { dust, stars }
  }, [count])

  const today = stars[stars.length - 1]
  const lit = attendedToday ? stars : stars.slice(0, -1)

  return (
    <section className="-mx-5 mt-4" aria-label="연속 출석 별자리">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`연속 ${streak}일 출석을 이은 별자리`}>
        {dust.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.rad} fill="#6e6890" opacity={d.o} />
        ))}
        {stars.length > 1 && (
          <polyline
            points={stars.map((s) => `${s.x},${s.y}`).join(' ')}
            fill="none"
            stroke="#a99bff"
            strokeOpacity={0.45}
            strokeWidth={1}          />
        )}
        {lit.map((s, i) => {
          const isToday = attendedToday && i === stars.length - 1
          // 별 i는 오늘에서 (count-1-i)일 전
          const gold = cleared.has(toDateKey(addDays(todayDate, i - (stars.length - 1))))
          if (gold) {
            // 단어·회화를 모두 푼 날: 네 갈래 금색 별
            const g = isToday ? 9 : 6.5
            return (
              <g key={i}>
                <circle cx={s.x} cy={s.y} r={g * 1.3} fill="#e9c77b" opacity={isToday ? 0.16 : 0.08} />
                <path className={isToday ? 'twinkle' : undefined} d={sparkle(s.x, s.y, g)} fill="#e9c77b" />
              </g>
            )
          }
          const rad = isToday ? 5.5 : s.rad
          return (
            <g key={i}>
              <circle cx={s.x} cy={s.y} r={rad * 2.6} fill="#f4efe1" opacity={isToday ? 0.18 : 0.07} />
              <circle className={isToday ? 'twinkle' : undefined} cx={s.x} cy={s.y} r={rad} fill={isToday ? '#ffffff' : '#f4efe1'} />
            </g>
          )
        })}
        {!attendedToday && (
          <circle cx={today.x} cy={today.y} r={6} fill="none" stroke="#a99bff" strokeWidth={1.2} strokeDasharray="2 3" />
        )}
        <text x={today.x - 6} y={today.y - 16} fill="#a99bff" fontSize={12} textAnchor={stars.length === 1 ? 'middle' : 'end'}>
          오늘
        </text>
      </svg>
      <p className="-mt-1.5 px-5 text-[13px] text-dim">
        {!attendedToday
          ? '출석하기를 누르면 빈자리에 오늘의 별이 떠요.'
          : cleared.has(toDateKey(todayDate))
            ? '오늘은 단어와 회화를 모두 풀어서 금색 별이 떴어요.'
            : '단어와 회화를 모두 풀면 오늘 별이 금색으로 바뀌어요.'}
      </p>
    </section>
  )
}
