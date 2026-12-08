import { formatDate } from '../lib/date'
import type { Zodiac } from '../lib/zodiac'
import CharacterMoon from './CharacterMoon'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

interface Props {
  nickname: string
  zodiac: Zodiac | null
  today: Date
  streak: number
  attendedToday: boolean
  /** 오늘 단어·회화를 모두 풀었는지 */
  clearedToday: boolean
  onEditProfile?: () => void
}

function headline(streak: number, attendedToday: boolean, clearedToday: boolean): string {
  if (clearedToday) return '오늘은 금색 별이 떴어요'
  if (attendedToday) return streak >= 2 ? `별 ${streak}개가 이어졌어요` : '오늘 첫 별이 떴어요'
  return streak >= 1 ? `오늘 출석하면 별 ${streak + 1}개가 이어져요` : '오늘의 별을 띄워 볼까요?'
}

export default function Greeting({ nickname, zodiac, today, streak, attendedToday, clearedToday, onEditProfile }: Props) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        <p className="text-[13px] text-dim">
          {formatDate(today)} {WEEKDAYS[today.getDay()]}요일
        </p>
        <h1 className="mt-1.5 text-[23px] leading-[1.45]">
          {nickname}님,
          <br />
          {headline(streak, attendedToday, clearedToday)}
        </h1>
        {zodiac && (
          <p className="mt-1 text-xs text-dim">
            {zodiac.name} <span className="text-moon">{zodiac.character}</span>와 함께하고 있어요
          </p>
        )}
        {onEditProfile && (
          <button
            type="button"
            onClick={onEditProfile}
            className="mt-1 -ml-1 rounded-full px-1 py-0.5 text-xs text-dim underline decoration-dim/50 underline-offset-4 hover:text-star focus-visible:outline-2 focus-visible:outline-lav"
          >
            닉네임·생일 바꾸기
          </button>
        )}
      </div>
      {/* 캐릭터 자리: 달 위에 앉은 내 별자리 친구 */}
      <CharacterMoon zodiac={zodiac} size={76} />
    </header>
  )
}
