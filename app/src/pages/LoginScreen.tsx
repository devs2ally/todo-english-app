import { useState } from 'react'
import { signInWith, type LoginProvider } from '../lib/server'
import { screenShell } from '../lib/ui'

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
        <blockquote className="mt-6 border-l border-lav/50 pl-4">
          <p className="font-serif text-[19px] italic leading-relaxed text-star">
            We are all in the gutter, but some of us are looking at the stars.
          </p>
          <p className="mt-2 text-sm text-dim">우리는 모두 시궁창에 있지만, 그중 몇몇은 별을 바라보고 있어요.</p>
          <footer className="mt-2 text-xs text-dim">Oscar Wilde</footer>
        </blockquote>
        {offline && <p className="mt-6 text-sm text-bad">인터넷에 연결되어 있지 않아요. 연결한 뒤에 다시 열어 주세요</p>}
        {failed && (
          <p role="alert" className="mt-6 text-sm text-bad">
            로그인 화면을 열지 못했어요. 잠시 뒤에 다시 시도해 주세요
          </p>
        )}
      </div>
      <div className="mt-auto grid gap-3">
        <button
          data-enter
          type="button"
          disabled={busy || offline}
          onClick={() => start('google')}
          className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-white px-5 text-base font-semibold text-[#1f1f1f] disabled:opacity-50"
        >
          <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
            <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
          </svg>
          {busy ? '이동하고 있어요' : '구글로 로그인 하기'}
        </button>
        <button
          type="button"
          disabled={busy || offline}
          onClick={() => start('kakao')}
          className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#FEE500] px-5 text-base font-semibold text-[#191919] disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path fill="#191919" d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.3 4.7 6.7l-1 3.6c-.1.3.2.5.5.4l4.2-2.8c.5.1 1.1.1 1.6.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3z" />
          </svg>
          카카오로 로그인 하기
        </button>
      </div>
    </main>
  )
}
