interface Props {
  todaySolved: number
  accuracy: number | null
  monthAttendance: number
}

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-[26px] tabular-nums">
        {value}
        {unit && <small className="ml-0.5 text-sm text-dim">{unit}</small>}
      </p>
      <p className="text-xs text-dim">{label}</p>
    </div>
  )
}

export default function SummaryCards({ todaySolved, accuracy, monthAttendance }: Props) {
  return (
    <div className="mt-6 flex justify-between px-1">
      <Stat label="오늘 푼 문제" value={String(todaySolved)} unit="개" />
      <Stat label="전체 정답률" value={accuracy === null ? '-' : String(accuracy)} unit={accuracy === null ? undefined : '%'} />
      <Stat label="이번 달 출석" value={String(monthAttendance)} unit="일" />
    </div>
  )
}
