import { useState } from 'react'
import { signInWith, type LoginProvider } from '../lib/server'
import { btnPrimary, screenShell } from '../lib/ui'

interface Props {
  /** 인터넷이 없어서 로그인할 수 없는 상태 */
  offline: boolean
}

/** 처음 열었을 때 한 번 하는 구글 로그인. 로그인하면 기록이 계정에 저장되고 세션이 유지된다. */
export default function LoginScreen({ offline }: Props) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function start(provider: LoginProvider) {
    setBusy(true)
    setFailed(false)
    const ok = await signInWith(provider)
    if (!ok) {
      setBusy(false)
      setFailed(true)
    }
  }

  return (
    <main className={screenShell}>
      <div className="mt-24 flex flex-1 flex-col">
        <h1 className="text-[34px] leading-[1.35]">
          별자리 영어
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-star/80">
          하루 한 별, 출퇴근길 영어 어휘.
          <br />
          구글이나 카카오 계정으로 시작하면 출석과 학습 기록이 계정에 저장돼요. 앱을 지우거나 기기를 바꿔도 같은 계정으로 이어서 해요.
        </p>
        {offline && <p className="mt-6 text-sm text-bad">인터넷에 연결되어 있지 않아요. 연결한 뒤에 다시 열어 주세요</p>}
        {failed && (
          <p role="alert" className="mt-6 text-sm text-bad">
            로그인 화면을 열지 못했어요. 잠시 뒤에 다시 시도해 주세요
          </p>
        )}
      </div>
      <div className="mt-auto grid gap-3">
        <button data-enter type="button" className={btnPrimary} disabled={busy || offline} onClick={() => start('google')}>
          {busy ? '이동하고 있어요' : '구글로 시작'}
        </button>
        <button
          type="button"
          disabled={busy || offline}
          onClick={() => start('kakao')}
          className="min-h-14 w-full rounded-2xl bg-[#FEE500] px-5 text-base font-semibold text-[#191919] disabled:opacity-50"
        >
          카카오로 시작
        </button>
      </div>
    </main>
  )
}
