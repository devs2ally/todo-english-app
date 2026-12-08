import AttendanceCalendar from '../components/AttendanceCalendar'
import BottomActions from '../components/BottomActions'
import Constellation from '../components/Constellation'
import Greeting from '../components/Greeting'
import ProgressChart from '../components/ProgressChart'
import SummaryCards from '../components/SummaryCards'
import { btnSecondary } from '../lib/ui'
import { toDateKey } from '../lib/date'
import { getAccuracy, getClearedDays, getMonthAttendance, getStreak, getTodaySolved } from '../lib/stats'
import type { StudyData } from '../lib/storage'
import type { Zodiac } from '../lib/zodiac'

interface Props {
  nickname: string
  zodiac: Zodiac | null
  today: Date
  data: StudyData
  demo: boolean
  onEditProfile?: () => void
  onAttend: () => void
  onViewCharacters: () => void
}

export default function Dashboard({ nickname, zodiac, today, data, demo, onEditProfile, onAttend, onViewCharacters }: Props) {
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
      <AttendanceCalendar attendance={attendance} cleared={cleared} today={today} />
      <ProgressChart sessions={sessions} today={today} />
    </main>
    <BottomActions attendedToday={attendedToday} onAttend={onAttend} />
    </>
  )
}
