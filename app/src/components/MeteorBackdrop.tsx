import { useEffect, useRef } from 'react'

// 배경에 그리는 별자리(화면 비율 좌표). lines는 points 번호 쌍.
const CONSTELLATIONS: { points: [number, number][]; lines: [number, number][] }[] = [
  { // 카시오페이아
    points: [[0.62, 0.07], [0.7, 0.13], [0.78, 0.08], [0.86, 0.14], [0.94, 0.06]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  { // 북두칠성
    points: [[0.1, 0.5], [0.24, 0.53], [0.36, 0.57], [0.47, 0.6], [0.48, 0.69], [0.64, 0.7], [0.65, 0.6]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  { // 거문고자리
    points: [[0.16, 0.76], [0.28, 0.72], [0.25, 0.8], [0.14, 0.84], [0.4, 0.78]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [2, 4]],
  },
]

/** 로그인 화면 뒤 하늘: 반짝이는 별, 별자리, 3~5초마다 하나씩 떨어지는 별똥별. 동작 줄이기 설정이면 별과 별자리만 그린다. */
export default function MeteorBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let W = 0
    let H = 0
    const resize = () => {
      W = window.innerWidth
      H = window.innerHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
    }
    resize()
    window.addEventListener('resize', resize)

    interface Meteor { x: number; y: number; dx: number; dy: number; len: number; life: number; age: number }
    const stars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.5 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.6,
    }))
    let meteor: Meteor | null = null
    let nextAt = performance.now() + 800
    let raf = 0

    const spawn = () => {
      const angle = (Math.PI / 180) * (115 + Math.random() * 25) // 오른쪽 위에서 왼쪽 아래로
      const speed = 0.5 + Math.random() * 0.9 // 느린 별똥별도, 빠른 별똥별도
      const len = 90 + Math.random() * 170
      meteor = {
        x: W * (0.35 + Math.random() * 0.65),
        y: -20 + Math.random() * H * 0.25,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        len,
        life: 900 + Math.random() * 900,
        age: 0,
      }
    }

    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50)
      last = now
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      for (const s of stars) {
        const a = still ? 0.55 : 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(now / 1000 * s.speed + s.phase))
        ctx.fillStyle = `rgba(255,244,214,${a})`
        ctx.beginPath()
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(232,196,110,0.32)'
      ctx.setLineDash([2, 5])
      for (const c of CONSTELLATIONS) {
        ctx.beginPath()
        for (const [i, j] of c.lines) {
          ctx.moveTo(c.points[i][0] * W, c.points[i][1] * H)
          ctx.lineTo(c.points[j][0] * W, c.points[j][1] * H)
        }
        ctx.stroke()
      }
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(240,210,130,0.95)'
      for (const c of CONSTELLATIONS) {
        for (const [px, py] of c.points) {
          ctx.beginPath()
          ctx.arc(px * W, py * H, 2.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      if (!still && !meteor && now >= nextAt) spawn()
      if (meteor) {
        const m = meteor
        m.age += dt
        const k = m.age / m.life
        if (k >= 1) {
          meteor = null
          nextAt = now + 3000 + Math.random() * 2000
        } else {
          const dist = m.age * 0.9
          const hx = m.x + m.dx * dist * 1.6
          const hy = m.y + m.dy * dist * 1.6
          const norm = Math.hypot(m.dx, m.dy)
          const tx = hx - (m.dx / norm) * m.len
          const ty = hy - (m.dy / norm) * m.len
          const fade = Math.sin(Math.PI * k) // 나타났다 사라진다
          const g = ctx.createLinearGradient(hx, hy, tx, ty)
          g.addColorStop(0, `rgba(255,244,214,${0.95 * fade})`)
          g.addColorStop(1, 'rgba(255,244,214,0)')
          ctx.strokeStyle = g
          ctx.lineWidth = 1.6
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(hx, hy)
          ctx.lineTo(tx, ty)
          ctx.stroke()
          ctx.fillStyle = `rgba(255,250,235,${fade})`
          ctx.beginPath()
          ctx.arc(hx, hy, 1.8, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 h-dvh w-full" />
}
