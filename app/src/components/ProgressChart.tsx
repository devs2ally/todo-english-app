import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getProgress, type ProgressPoint, type ProgressRange } from '../lib/stats'
import type { StudySession } from '../lib/storage'
import SectionTitle from './SectionTitle'

const TABS: { key: ProgressRange; label: string }[] = [
  { key: 'daily', label: '일별' },
  { key: 'monthly', label: '월별' },
  { key: 'yearly', label: '연도별' },
]

// 그래프는 보라색 대신 별빛 금색을 쓴다.
const LINE = '#e9c77b'

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: ProgressPoint }[] }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl border border-moon/30 bg-night/95 px-3 py-2 text-xs shadow-lg">
      <p className="text-star">{p.label}</p>
      <p className="mt-0.5 text-star/80">{p.solved}문제를 풀었어요</p>
      {p.accuracy !== null && <p className="text-dim">정답률 {p.accuracy}%</p>}
    </div>
  )
}

export default function ProgressChart({ sessions, today }: { sessions: StudySession[]; today: Date }) {
  const [range, setRange] = useState<ProgressRange>('daily')
  const data = getProgress(range, sessions, today)
  const isEmpty = data.every((p) => p.solved === 0)

  return (
    <section aria-label="공부 진척률">
      <SectionTitle
        aside={
          <div role="tablist" aria-label="기간" className="flex rounded-full bg-white/5 p-[3px]">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={range === t.key}
                onClick={() => setRange(t.key)}
                className={`rounded-full px-3 py-1 text-xs focus-visible:outline-2 focus-visible:outline-moon ${
                  range === t.key ? 'bg-moon text-night' : 'text-dim'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      >
        공부 진척률
      </SectionTitle>
      <p className="mb-2 text-xs text-dim">푼 문제 수</p>

      {isEmpty ? (
        <div className="grid h-48 place-items-center text-center text-sm text-dim">
          아직 기록이 없어요.
          <br />첫 문제를 풀어 볼까요?
        </div>
      ) : (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 20, right: 14, bottom: 0, left: 14 }}>
              <defs>
                <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={LINE} stopOpacity={0.35} />
                  <stop offset="1" stopColor={LINE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.07)" strokeDasharray="3 5" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval={0}
                tick={{ fill: '#6e6890', fontSize: range === 'monthly' ? 9 : 11 }}
              />
              <YAxis hide domain={[0, (max: number) => Math.max(10, Math.ceil(max * 1.15))]} />
              <Tooltip cursor={{ stroke: LINE, strokeOpacity: 0.3 }} content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="solved"
                stroke={LINE}
                strokeWidth={2.5}
                fill="url(#areaFill)"
                dot={{ r: 3, fill: '#110e22', stroke: LINE, strokeWidth: 2 }}
                activeDot={{ r: 5, fill: LINE, stroke: '#f4efe1' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
