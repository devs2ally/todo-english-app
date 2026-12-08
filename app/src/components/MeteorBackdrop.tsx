import { useEffect, useRef } from 'react'

/** 화면 뒤에서 3~5초마다 별똥별이 하나씩 떨어진다(로그인 화면 배경). 동작 줄이기 설정이면 그리지 않는다. */
export default function MeteorBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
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
      if (!meteor && now >= nextAt) spawn()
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
