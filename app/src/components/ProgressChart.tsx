import { useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { getProgress, type ProgressPoint, type ProgressRange } from '../lib/stats'
import type { StudySession } from '../lib/storage'
import SectionTitle from './SectionTitle'

const TABS: { key: ProgressRange; label: string }[] = [
  { key: 'daily', label: '일별' },
  { key: 'monthly', label: '월별' },
  { key: 'yearly', label: '연도별' },
]

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: ProgressPoint }[] }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl border border-lav/30 bg-night/95 px-3 py-2 text-xs shadow-lg">
      <p className="text-star">{p.label}</p>
      <p className="mt-0.5 text-star/80">{p.solved}문제를 풀었어요</p>
      {p.accuracy !== null && <p className="text-dim">정답률 {p.accuracy}%</p>}
    </div>
  )
}

/** 가는 빛줄기 위에 별 하나를 올린 막대 */
function StarBar({ x = 0, y = 0, width = 0, height = 0 }: { x?: number; y?: number; width?: number; height?: number }) {
  if (!height) return <g />
  const cx = x + width / 2
  return (
    <g>
      <rect x={cx - 1} y={y} width={2} height={height} rx={1} fill="url(#lavFade)" />
      <circle cx={cx} cy={y} r={5} fill="#f4efe1" filter="url(#starGlow)" />
    </g>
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
          <div role="tablist" className="flex rounded-full bg-white/5 p-[3px]">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={range === t.key}
                onClick={() => setRange(t.key)}
                className={`rounded-full px-3 py-1 text-xs focus-visible:outline-2 focus-visible:outline-lav ${
                  range === t.key ? 'bg-lav text-night' : 'text-dim'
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

      {isEmpty ? (
        <div className="grid h-40 place-items-center text-center text-sm text-dim">
          아직 기록이 없어요.
          <br />첫 문제를 풀어 볼까요?
        </div>
      ) : (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 12, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="lavFade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#a99bff" />
                  <stop offset="1" stopColor="#a99bff" stopOpacity={0.1} />
                </linearGradient>
                <filter id="starGlow" x="-200%" y="-200%" width="500%" height="500%">
                  <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#a99bff" />
                </filter>
              </defs>
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval={0}
                tick={{ fill: '#6e6890', fontSize: range === 'monthly' ? 9 : 10 }}
              />
              <Tooltip cursor={{ fill: 'rgba(169,155,255,0.06)' }} content={<ChartTooltip />} />
              <Bar dataKey="solved" shape={(p: unknown) => <StarBar {...(p as object)} />} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
