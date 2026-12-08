import { useState } from 'react'
import DayField from '../components/birthday/DayField'
import MonthRing from '../components/birthday/MonthRing'
import ZodiacCharacter from '../components/ZodiacCharacter'
import StepDots from '../components/StepDots'
import { daysInMonth, isValidBirthday, zodiacOfBirthday, type Birthday } from '../lib/birthday'
import { btnPrimary, btnText, screenShell } from '../lib/ui'

interface Props {
  nickname: string
  initial?: Birthday | null
  onSave: (b: Birthday) => void
  onBack: () => void
}

/** 2단계: 생일 (별자리 모양 선택기) */
export default function BirthdayStep({ nickname, initial = null, onSave, onBack }: Props) {
  const [month, setMonth] = useState(initial?.month ?? 0)
  const [day, setDay] = useState(initial?.day ?? 0)
  const birthday = { month, day }
  const ok = isValidBirthday(birthday)
  const zodiac = ok ? zodiacOfBirthday(birthday) : null

  function pickMonth(m: number) {
    setMonth(m)
    if (day > daysInMonth(m)) setDay(0) // 2월 31일처럼 없는 날은 다시 고르게 한다
  }

  return (
    <main className={screenShell}>
      <div className="flex items-center justify-between">
        <button type="button" className={`${btnText} -ml-2`} onClick={onBack}>
          닉네임으로 돌아가기
        </button>
        <StepDots step={2} total={2} />
      </div>

      <h1 className="mt-6 text-[24px] leading-[1.4]">
        {nickname}님의 생일을
        <br />
        별에서 골라 주세요
      </h1>
      <p className="mt-1.5 text-sm text-dim">생일에 맞는 별자리 친구가 찾아와요.</p>

      <div className="mt-4">
        <MonthRing
          month={month}
          onChange={pickMonth}
          center={
            // 가운데: 점선 없이 캐릭터만. 아직 생일을 다 고르지 않았으면 작은 별 하나
            zodiac ? (
              <div key={zodiac.key} className="pop-in flex flex-col items-center">
                <ZodiacCharacter sign={zodiac.key} size={100} className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]" />
                <p className="mt-1 text-sm leading-tight text-moon">{zodiac.character}</p>
                <p className="text-[11px] leading-tight text-dim">{zodiac.name}</p>
              </div>
            ) : (
              <span className="text-2xl text-lav/40" aria-hidden="true">
                ✦
              </span>
            )
          }
        />
      </div>

      {month > 0 ? (
        <section key={month} className="fade-in mt-2" aria-label={`${month}월의 날짜`}>
          <p className="mb-1 text-xs text-dim">{month}월의 하늘에서 태어난 날을 눌러 주세요</p>
          <DayField days={daysInMonth(month)} day={day} onChange={setDay} />
        </section>
      ) : (
        <p className="mt-2 text-center text-sm text-dim">먼저 동그란 하늘에서 태어난 달을 눌러 주세요</p>
      )}

      <div className="mt-auto pt-6">
        {/* 날짜를 누르면 버튼 바로 위에도 캐릭터가 나타난다(위로 스크롤하지 않아도 보이게) */}
        <div className="mb-3 flex min-h-16 items-center gap-3" aria-live="polite">
          {zodiac && (
            <>
              <ZodiacCharacter key={`${month}-${day}`} sign={zodiac.key} size={64} className="pop-in shrink-0" />
              <div className="min-w-0 text-sm">
                <p className="text-star">
                  {month}월 {day}일 · <span className="text-moon">{zodiac.character}</span>와 함께해요
                </p>
                <p className="text-xs text-dim">{zodiac.name}</p>
                <p className="mt-0.5 text-xs text-dim">{zodiac.trait}</p>
              </div>
            </>
          )}
        </div>
        <button data-enter type="button" disabled={!ok} onClick={() => ok && onSave(birthday)} className={`${btnPrimary} w-full`}>
          저장
        </button>
      </div>
    </main>
  )
}
