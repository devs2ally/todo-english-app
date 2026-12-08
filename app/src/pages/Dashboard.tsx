import AttendanceCalendar from '../components/AttendanceCalendar'
import BottomActions from '../components/BottomActions'
import Constellation from '../components/Constellation'
import GoalCard from '../components/GoalCard'
import Greeting from '../components/Greeting'
import ProgressChart from '../components/ProgressChart'
import SummaryCards from '../components/SummaryCards'
import { levelInfo, type Level } from '../lib/level'
import { btnSecondary } from '../lib/ui'
import { toDateKey } from '../lib/date'
import { getAccuracy, getClearedDays, getMonthAttendance, getStreak, getTodayProgress, getTodaySolved } from '../lib/stats'
import type { DailyGoal, StudyData } from '../lib/storage'
import type { Zodiac } from '../lib/zodiac'

interface Props {
  nickname: string
  zodiac: Zodiac | null
  today: Date
  data: StudyData
  demo: boolean
  onEditProfile?: () => void
  level: Level | null
  onEditLevel: () => void
  goal: DailyGoal | null
  onEditGoal: () => void
  onAttend: () => void
  onViewCharacters: () => void
}

export default function Dashboard({ nickname, zodiac, today, data, demo, onEditProfile, level, onEditLevel, goal, onEditGoal, onAttend, onViewCharacters }: Props) {
  const { attendance, sessions } = data
  const attendedToday = attendance.includes(toDateKey(today))
  const streak = getStreak(attendance, today)
  const cleared = getClearedDays(sessions)

  return (
    <>
    {/* 하단 버튼(fixed)은 main 밖에 둔다. main의 열림 효과(transform) 안에 있으면 위치가 어긋난다. */}
    <main className="screen-in mx-auto max-w-[420px] px-5 pt-[calc(env(safe-area-inset-top)+26px)] pb-40">
      {demo && (
        <p className="mb-4 rounded-full bg-moon/10 px-3 py-1.5 text-center text-xs text-moon">샘플 기록을 보여주고 있어요</p>
      )}
      <Greeting nickname={nickname} zodiac={zodiac} today={today} streak={streak} attendedToday={attendedToday} clearedToday={cleared.has(toDateKey(today))} onEditProfile={onEditProfile} />
      <button type="button" onClick={onViewCharacters} className={`${btnSecondary} mt-4 w-full py-2.5 text-sm`}>
        캐릭터 보러가기
      </button>
      <Constellation attendance={attendance} attendedToday={attendedToday} cleared={cleared} today={today} zodiac={zodiac} />
      <SummaryCards
        todaySolved={getTodaySolved(sessions, today)}
        accuracy={getAccuracy(sessions)}
        monthAttendance={getMonthAttendance(attendance, today)}
      />
      {goal && <GoalCard goal={goal} progress={getTodayProgress(sessions, today)} onEdit={onEditGoal} />}
      <section aria-label="난이도" className="mt-4 flex items-center justify-between rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-4">
        <p className="text-sm text-star">
          난이도 <span className="text-lav">{level === null ? '아직 안 정했어요' : `${levelInfo(level).name} · ${levelInfo(level).subject}`}</span>
        </p>
        <button type="button" className="rounded-full px-2 py-1 text-sm text-dim hover:text-star focus-visible:outline-2 focus-visible:outline-lav" onClick={onEditLevel}>
          난이도 변경
        </button>
      </section>
      <AttendanceCalendar attendance={attendance} cleared={cleared} today={today} />
      <ProgressChart sessions={sessions} today={today} />
    </main>
    <BottomActions attendedToday={attendedToday} onAttend={onAttend} />
    </>
  )
}
