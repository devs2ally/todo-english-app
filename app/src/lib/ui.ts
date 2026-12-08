// 여러 화면이 함께 쓰는 Tailwind 클래스 묶음

/** 전체 화면 틀. screen-in: 화면이 열릴 때 부드럽게 떠오르는 효과 */
export const screenShell =
  'screen-in mx-auto flex min-h-dvh max-w-[420px] flex-col px-5 pt-[calc(env(safe-area-inset-top)+20px)] pb-[calc(env(safe-area-inset-bottom)+20px)]'

export const btnPrimary =
  'rounded-full bg-lav py-[15px] text-base text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-star disabled:opacity-40'

export const btnSecondary =
  'rounded-full border border-lav/50 py-[15px] text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lav'

export const btnText =
  'rounded-full px-2 py-1 text-sm text-dim hover:text-star focus-visible:outline-2 focus-visible:outline-lav'
