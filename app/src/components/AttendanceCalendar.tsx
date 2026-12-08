import { useMemo, useState } from 'react'
import { formatMonth, toDateKey } from '../lib/date'
import SectionTitle from './SectionTitle'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

interface Props {
  attendance: string[]
  /** 단어·회화를 모두 푼 날: 금색 별 */
  cleared: Set<string>
  today: Date
}

export default function AttendanceCalendar({ attendance, cleared, today }: Props) {
  const [offset, setOffset] = useState(0) // 0 = 이번 달
  const attended = useMemo(() => new Set(attendance), [attendance])

  const first = new Date(today.getFullYear(), today.getMonth() + offset, 1)
  const year = first.getFullYear()
  const month = first.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const todayKey = toDateKey(today)

  const cells: (number | null)[] = [
    ...Array<null>(first.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const navButton =
    'rounded-full px-2.5 py-1 text-xs text-dim hover:text-star focus-visible:outline-2 focus-visible:outline-lav disabled:opacity-30 disabled:hover:text-dim'

  return (
    <section aria-label="출석 달력">
      <SectionTitle
        aside={
          <div className="flex items-center gap-1">
            <button type="button" className={navButton} onClick={() => setOffset((o) => o - 1)}>
              이전 달
            </button>
            <span className="text-xs tabular-nums text-dim">{formatMonth(year, month)}</span>
            <button type="button" className={navButton} disabled={offset >= 0} onClick={() => setOffset((o) => o + 1)}>
              다음 달
            </button>
          </div>
        }
      >
        {month + 1}월 하늘
      </SectionTitle>

      <div className="grid grid-cols-7 gap-y-2.5 text-center">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-[11px] text-dim">
            {w}
          </div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={`blank-${i}`} />
          const key = toDateKey(new Date(year, month, d))
          const isOn = attended.has(key)
          const isGold = isOn && cleared.has(key)
          const isToday = key === todayKey
          return (
            <div
              key={key}
              aria-label={`${d}일${isGold ? ' 단어·회화 모두 클리어' : isOn ? ' 출석' : ''}`}
              className={[
                'grid size-[30px] place-items-center justify-self-center rounded-full tabular-nums',
                isGold
                  ? 'text-xl text-moon [text-shadow:0_0_12px_rgba(233,199,123,0.9)]'
                  : isOn
                    ? 'text-lg text-star [text-shadow:0_0_10px_rgba(244,239,225,0.7)]'
                    : 'text-xs text-[#4c4670]',
                isToday ? 'border-[1.5px] border-lav' : '',
              ].join(' ')}
            >
              {isOn ? '✦' : d}
            </div>
          )
        })}
      </div>
      <p className="mt-4 flex justify-center gap-4 text-[11px] text-dim">
        <span>
          <span className="text-star">✦</span> 출석한 날
        </span>
        <span>
          <span className="text-moon">✦</span> 단어·회화 모두 푼 날
        </span>
      </p>
    </section>
  )
}
