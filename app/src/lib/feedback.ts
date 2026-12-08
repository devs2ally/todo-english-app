// 정답·오답 효과. 두 퀴즈가 함께 쓴다.
// 아이폰 Safari는 Vibration API가 없어서, 오답은 흔들림(CSS .shake)으로 보여준다.
import confetti from 'canvas-confetti'

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** 출석 별자리 완성: 금빛 별이 양쪽과 한가운데에서 여러 번 터진다 */
export function celebrateShape(): void {
  if (prefersReducedMotion()) return
  const colors = ['#e9c77b', '#fff3cf', '#e9c77b', '#f4efe1', '#ffd36e']
  const side = (x: number, angle: number) =>
    confetti({ particleCount: 90, angle, spread: 75, startVelocity: 55, origin: { x, y: 0.6 }, colors, shapes: ['star', 'circle'], scalar: 1.3, ticks: 260 })
  const burst = (x: number, y: number) =>
    confetti({ particleCount: 110, spread: 360, startVelocity: 34, origin: { x, y }, colors, shapes: ['star'], scalar: 1.4, ticks: 260 })
  side(0.05, 60)
  side(0.95, 120)
  setTimeout(() => burst(0.5, 0.4), 350)
  setTimeout(() => {
    side(0.05, 70)
    side(0.95, 110)
  }, 900)
  setTimeout(() => burst(0.25, 0.3), 1400)
  setTimeout(() => burst(0.75, 0.3), 1800)
  setTimeout(() => burst(0.5, 0.35), 2500)
}

/** 정답: 별빛 폭죽 */
export function celebrate(): void {
  if (prefersReducedMotion()) return
  confetti({
    particleCount: 70,
    spread: 75,
    startVelocity: 32,
    origin: { y: 0.45 },
    colors: ['#e9c77b', '#f4efe1', '#e9c77b', '#7ee0b0'],
    shapes: ['star', 'circle'],
    scalar: 0.9,
    ticks: 160,
  })
}
