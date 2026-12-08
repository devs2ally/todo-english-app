import { useEffect, useState, type FormEvent } from 'react'
import StepDots from '../components/StepDots'
import ZodiacCharacter from '../components/ZodiacCharacter'
import { NICKNAME_MAX, validateNickname } from '../lib/nickname'
import { checkNickname, claimNickname, serverReady, type NicknameCheck } from '../lib/server'
import { btnPrimary, btnSecondary } from '../lib/ui'
import type { Zodiac } from '../lib/zodiac'

interface Props {
  mode: 'first' | 'edit'
  initial?: string
  /** 바꾸는 중이면 지금 함께하는 친구를 보여준다(점선 없이) */
  zodiac: Zodiac | null
  onNext: (name: string) => void
  onCancel?: () => void
}

type Remote = NicknameCheck['status'] | 'idle' | 'checking'

// 배경에 흩어진 작은 별(고정 좌표, %)
const DUST = [
  [12, 18], [28, 9], [46, 22], [71, 12], [88, 26], [8, 44], [33, 38], [62, 41], [91, 52], [19, 63], [54, 58], [79, 70],
]

const CHECK_DELAY_MS = 500

/** 1단계: 닉네임. 서버가 연결되어 있으면 다른 사람이 쓰는 닉네임인지 확인한다. */
export default function NicknameStep({ mode, initial = '', zodiac, onNext, onCancel }: Props) {
  const [value, setValue] = useState(initial)
  const [touched, setTouched] = useState(false)
  const [remote, setRemote] = useState<{ name: string; status: Remote }>({ name: '', status: 'idle' })
  const [submitting, setSubmitting] = useState(false)

  const name = value.trim()
  const error = validateNickname(value)
  const unchanged = mode === 'edit' && name === initial.trim()
  const status: Remote = remote.name === name ? remote.status : 'idle'

  // 입력이 멈추고 0.5초 뒤 서버에 물어본다
  useEffect(() => {
    if (!serverReady || error || unchanged) return
    let alive = true
    const t = setTimeout(async () => {
      setRemote({ name, status: 'checking' })
      const r = await checkNickname(name)
      if (alive) setRemote({ name, status: r.status })
    }, CHECK_DELAY_MS)
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [name, error, unchanged])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (error || status === 'taken') return
    if (unchanged) return onNext(name)
    setSubmitting(true)
    const r = await claimNickname(name) // 확인 뒤 그 사이 누가 먼저 가져갔을 수도 있어서 등록할 때 한 번 더 본다
    setSubmitting(false)
    setRemote({ name, status: r.status })
    if (r.status === 'available' || r.status === 'skipped') onNext(name)
  }

  // 닉네임 아래 안내 한 줄: 형식 오류 > 중복 > 연결 실패 > 확인 중 > 사용 가능 > 글자 수
  let help: { text: string; tone: 'bad' | 'ok' | 'dim' } = { text: `${[...name].length}/${NICKNAME_MAX}자`, tone: 'dim' }
  if (touched && error) help = { text: error, tone: 'bad' }
  else if (status === 'taken') help = { text: '이미 생성된 닉네임이에요. 다른 닉네임을 적어 주세요', tone: 'bad' }
  else if (status === 'offline') help = { text: '서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요', tone: 'bad' }
  else if (status === 'checking') help = { text: '다른 사람이 쓰는 닉네임인지 확인하고 있어요', tone: 'dim' }
  else if (status === 'available' && !error) help = { text: '쓸 수 있는 닉네임이에요', tone: 'ok' }

  const toneClass = { bad: 'text-bad', ok: 'text-ok', dim: 'text-dim' }[help.tone]
  const blocked = !!error || status === 'taken' || status === 'checking' || submitting

  return (
    <main className="screen-in relative mx-auto flex min-h-dvh max-w-[420px] flex-col px-5 pt-[calc(env(safe-area-inset-top)+28px)] pb-[calc(env(safe-area-inset-bottom)+20px)]">
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-72 w-full" aria-hidden="true">
        {DUST.map(([x, y], i) => (
          <circle key={i} cx={`${x}%`} cy={`${y}%`} r={i % 3 === 0 ? 1.4 : 0.9} fill="#6e6890" opacity={0.7} />
        ))}
      </svg>

      <div className={`relative flex items-start ${zodiac ? 'justify-between' : 'justify-end'}`}>
        {zodiac && <ZodiacCharacter sign={zodiac.key} size={84} className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]" />}
        <StepDots step={1} total={2} />
      </div>

      <form onSubmit={submit} className={`relative flex flex-1 flex-col ${zodiac ? 'mt-6' : 'mt-14'}`} noValidate>
        <h1 className="text-[26px] leading-[1.4]">
          {mode === 'first' ? (
            <>
              처음 오셨네요.
              <br />
              어떻게 불러 드릴까요?
            </>
          ) : (
            '새 닉네임을 적어 주세요'
          )}
        </h1>
        <p className="mt-2 text-sm text-dim">앱의 모든 화면에서 이 이름으로 불러 드려요.</p>

        <label htmlFor="nickname" className="mt-9 text-xs text-dim">
          닉네임
        </label>
        <div
          className={`mt-2 flex items-baseline gap-2 border-b pb-2 ${
            help.tone === 'bad' ? 'border-bad' : 'border-lav/40 focus-within:border-lav'
          }`}
        >
          <input
            id="nickname"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => setTouched(true)}
            autoFocus
            autoComplete="nickname"
            enterKeyHint="next"
            maxLength={NICKNAME_MAX + 5}
            placeholder="예: 하늘"
            aria-invalid={help.tone === 'bad'}
            aria-describedby="nickname-help"
            className="min-w-0 flex-1 bg-transparent text-2xl text-star placeholder:text-[#4c4670] focus:outline-none"
          />
          <span className="text-lg text-dim">님</span>
        </div>
        <p id="nickname-help" role={help.tone === 'bad' ? 'alert' : undefined} className={`mt-2 text-xs ${toneClass}`}>
          {help.text}
        </p>

        <p className="mt-8 text-[15px] text-star/80" aria-live="polite">
          {name && !error && status !== 'taken' ? (
            <>
              <span className="text-lav">✦</span> {name}님, 반가워요
            </>
          ) : (
            <span className="text-dim">닉네임을 적으면 여기서 인사말을 미리 볼 수 있어요</span>
          )}
        </p>

        <div className="mt-auto flex gap-2.5 pt-10">
          {onCancel && (
            <button type="button" onClick={onCancel} className={`${btnSecondary} flex-1`}>
              취소
            </button>
          )}
          <button data-enter type="submit" disabled={blocked} className={`${btnPrimary} flex-[2]`}>
            {submitting ? '확인하고 있어요' : '다음'}
          </button>
        </div>
      </form>
    </main>
  )
}
