import { useEffect, useMemo, useRef, useState } from 'react'
import { toDateKey } from '../lib/date'
import { isDemoMode } from '../lib/demo'
import { celebrateShape } from '../lib/feedback'
import { readCelebrated, saveCelebrated } from '../lib/storage'
import { DAYS_PER_SHAPE, TROPHIES, shapePoints } from '../lib/trophies'
import { drawPlanet, drawSun, type PlanetKind } from '../lib/drawPlanet'
import { ZODIACS, type Zodiac, type ZodiacKey } from '../lib/zodiac'

const H = 440
const FOCAL = 380
const CAM = 230

/** 새로고침해도 같은 하늘이 나오도록 고정 시드 난수를 쓴다. */
function seeded(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** 별자리 모양: 점(−1~1 좌표, 아래가 +)과 이어 주는 선 */
interface Shape {
  pts: [number, number][]
  lines: [number, number][]
}

const chain = (n: number, from = 0): [number, number][] => Array.from({ length: n - 1 }, (_, i) => [from + i, from + i + 1])

const SHAPES: Record<ZodiacKey, Shape> = {
  aries: { pts: [[-0.9, 0.4], [-0.2, 0.1], [0.4, -0.1], [0.8, -0.45]], lines: chain(4) },
  taurus: {
    pts: [[-0.9, -0.6], [-0.35, -0.15], [0.05, 0.1], [0.5, 0.0], [0.9, -0.55], [-0.2, 0.6], [-0.7, 0.75]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]],
  },
  gemini: {
    pts: [[-0.6, -0.8], [-0.1, -0.8], [-0.5, -0.3], [-0.05, -0.3], [-0.55, 0.2], [0.0, 0.1], [-0.7, 0.8], [0.15, 0.8]],
    lines: [[0, 2], [2, 4], [4, 6], [1, 3], [3, 5], [5, 7], [2, 3]],
  },
  cancer: {
    pts: [[0, 0], [0.1, -0.75], [-0.75, 0.6], [0.75, 0.45], [-0.15, 0.95]],
    lines: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  leo: {
    pts: [[-0.85, 0.65], [-0.6, 0.15], [-0.5, -0.35], [-0.2, -0.75], [0.15, -0.65], [0.2, -0.05], [0.95, -0.2], [0.7, 0.4]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7], [7, 5]],
  },
  virgo: {
    pts: [[-0.9, -0.5], [-0.45, -0.15], [0.05, 0.1], [0.5, -0.2], [0.9, -0.6], [0.1, 0.9], [-0.35, 0.6]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [1, 6]],
  },
  libra: {
    pts: [[0, -0.8], [-0.85, 0.1], [0.85, 0.0], [-0.1, 0.75]],
    lines: [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]],
  },
  scorpio: {
    pts: [[-0.9, -0.75], [-0.7, -0.35], [-0.45, -0.1], [-0.15, 0.1], [0.1, 0.4], [0.3, 0.7], [0.6, 0.8], [0.88, 0.55], [0.78, 0.3], [-0.4, -0.65]],
    lines: [...chain(9), [1, 9]],
  },
  sagittarius: {
    pts: [[-0.6, 0.0], [-0.3, -0.4], [0.1, -0.5], [0.5, -0.2], [0.5, 0.4], [0.0, 0.6], [-0.4, 0.5], [-0.95, -0.35], [0.9, 0.1]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [0, 7], [3, 8], [4, 8]],
  },
  capricorn: {
    pts: [[-0.9, -0.5], [-0.3, -0.65], [0.25, -0.2], [0.85, 0.5], [0.2, 0.75], [-0.3, 0.4]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1]],
  },
  aquarius: {
    pts: [[-0.9, -0.45], [-0.5, -0.75], [-0.1, -0.35], [0.3, -0.75], [0.75, -0.35], [-0.8, 0.25], [-0.4, -0.05], [0.0, 0.4], [0.4, 0.1], [0.85, 0.55]],
    lines: [...chain(5), ...chain(5, 5)],
  },
  pisces: {
    pts: [[-0.9, -0.6], [-0.5, -0.85], [-0.45, -0.35], [0, 0], [0.45, 0.25], [0.5, 0.7], [0.9, 0.5]],
    lines: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 6], [6, 4]],
  },
}

const PLANETS: { name: string; kind: PlanetKind; r: number; size: number; speed: number }[] = [
  { name: '수성', kind: 'mercury', r: 60, size: 4, speed: 1.6 },
  { name: '금성', kind: 'venus', r: 92, size: 5.6, speed: 1.2 },
  { name: '지구', kind: 'earth', r: 126, size: 6, speed: 1.0 },
  { name: '화성', kind: 'mars', r: 162, size: 5, speed: 0.8 },
  { name: '목성', kind: 'jupiter', r: 224, size: 12, speed: 0.5 },
  { name: '토성', kind: 'saturn', r: 280, size: 9.5, speed: 0.38 },
  { name: '천왕성', kind: 'uranus', r: 330, size: 7.5, speed: 0.28 },
  { name: '해왕성', kind: 'neptune', r: 374, size: 7.2, speed: 0.22 },
]

const ORBIT_Y = 120 // 행성 궤도 높이
const SHAPE_Y = -170 // 출석 별자리(왕관·트로피·롱소드) 높이
const SHAPE_RING = 300 // 출석 별자리 고리 반지름
const SHAPE_SIZE = 150 // 출석 별자리 크기
const RING = 470 // 12별자리 고리 반지름
const SKY_SCALE = 0.72 // 전체 하늘일 때 배율: 별들 사이가 멀게 보인다
const T_LAND = 1.35 // 처음 들어올 때 별똥별이 오늘 별에 내려앉는 시각(초)
const SKY_FOCUS_Y = -95 // 전체 하늘의 시선 높이: 위쪽(출석 별자리)이 보이도록
const CLOSE_SCALE = 1.4 // 오늘의 별로 다가갔을 때 확대 배율
const CELEBRATE_SECONDS = 6.5 // 모양 완성 효과가 이어지는 시간
const EXTRA_MIN = -0.8 // 휠로 더 멀리: 배율 약 0.45배까지
const EXTRA_MAX = 1.3 // 휠로 더 가까이: 배율 약 3.7배까지

interface Props {
  /** 출석한 날(YYYY-MM-DD). 출석 하루가 별 하나다 */
  attendance: string[]
  attendedToday: boolean
  /** 단어·회화를 모두 푼 날: 금색 별 */
  cleared: Set<string>
  today: Date
  zodiac: Zodiac | null
}

/** 지구에서 가까운 별: 이름, 거리(광년), 색, 밝기(그리는 크기) */
const NEAR_STARS = [
  { name: '프록시마 센타우리', ly: 4.24, color: '#ff9b7a', size: 3 },
  { name: '알파 센타우리 A', ly: 4.37, color: '#ffe9a8', size: 5 },
  { name: '알파 센타우리 B', ly: 4.37, color: '#ffc27a', size: 4 },
  { name: '바너드별', ly: 5.96, color: '#ff9b7a', size: 3 },
  { name: '볼프 359', ly: 7.86, color: '#ff8f6e', size: 2.6 },
  { name: '랄랑드 21185', ly: 8.31, color: '#ff9b7a', size: 3 },
  { name: '시리우스 A', ly: 8.6, color: '#cfe0ff', size: 7 },
  { name: '시리우스 B', ly: 8.6, color: '#f4efe1', size: 3 },
  { name: '루이텐 726-8', ly: 8.73, color: '#ff8f6e', size: 2.6 },
  { name: '로스 154', ly: 9.69, color: '#ff9b7a', size: 2.6 },
  { name: '엡실론 에리다니', ly: 10.5, color: '#ffc27a', size: 4 },
] as const

interface Item {
  z: number
  bg?: boolean // 배경(먼 별·별자리·행성): 오늘 별을 볼 때는 어둡게 눌러 둔다
  draw: () => void
}

/**
 * 출석 별자리("오늘"이 떠 있는 곳). 출석할 때마다 별이 하나씩 떠서 1년에 왕관, 2년에 트로피, 3년에 롱소드 모양이 된다.
 * 끌면 3D로 돌아가고, 12별자리 모양과 태양계 행성이 함께 있다. 외부 라이브러리 없이 canvas로 그린다.
 */
export default function Constellation({ attendance, attendedToday, cleared, today: todayDate, zodiac }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const celebRef = useRef<{ start: number } | null>(null) // 완성 효과가 시작된 시각(첫 프레임에 채운다)
  const shownRef = useRef(new Set<string>())
  /** 카메라: 1이면 오늘의 별 앞, 0이면 전체 하늘. target으로 부드럽게 다가간다 */
  const camRef = useRef({ target: 0, intro: false, introAt: 0, fgx: 0, fgy: SKY_FOCUS_Y, fgz: 0, extra: 0, planet: null as number | null, ready: false, fx: 0, fy: 0, fz: 0, scale: CLOSE_SCALE, near: 1 })
  const [view, setView] = useState<'today' | 'sky' | 'planet'>('sky')
  const [planetIdx, setPlanetIdx] = useState(0)
  const total = attendance.length

  const scene = useMemo(() => {
    const r = seeded(7)
    const TINTS = ['#f4efe1', '#f4efe1', '#e9c77b', '#b9c8ff', '#ffd3b0']
    const far = Array.from({ length: 520 }, () => {
      const u = r() * 2 - 1
      const t = r() * Math.PI * 2
      const rad = 700 + r() * 140
      const s = Math.sqrt(1 - u * u)
      return {
        x: rad * s * Math.cos(t),
        y: rad * u,
        z: rad * s * Math.sin(t),
        r: r() * 1 + 0.5,
        phase: r() * Math.PI * 2, // 반짝임 시작 위치
        speed: 0.6 + r() * 1.8,
        color: TINTS[Math.floor(r() * TINTS.length)],
      }
    })
    // 지구에서 가까운 실제 별들(거리 광년). 멀수록 바깥쪽에 둔다.
    const nearStars = NEAR_STARS.map((s, i) => {
      const a = (i / NEAR_STARS.length) * Math.PI * 2 + 0.6 + r() * 0.5
      const u = (r() * 2 - 1) * 0.75
      const rad = 480 + s.ly * 14
      const q = Math.sqrt(1 - u * u)
      return { ...s, x: rad * q * Math.cos(a), y: rad * u * 0.6, z: rad * q * Math.sin(a) }
    })
    // 출석한 날을 오래된 순서로 세운다. n번째 출석 = n번째 별.
    const days = [...attendance].sort()
    const stage = Math.min(TROPHIES.length - 1, Math.floor(Math.max(total - 1, 0) / DAYS_PER_SHAPE))
    const shapes = TROPHIES.map((t, i) => {
      // 지금 채우는 모양이 정면, 완성한 모양은 왼쪽, 앞으로 채울 모양은 오른쪽에 둔다
      const a = -Math.PI / 2 + (i - stage) * (Math.PI / 2.6)
      const cx = Math.cos(a) * SHAPE_RING
      const cz = Math.sin(a) * SHAPE_RING
      const tx = -Math.sin(a)
      const tz = Math.cos(a)
      const lit = Math.max(0, Math.min(DAYS_PER_SHAPE, total - DAYS_PER_SHAPE * i))
      const pts = shapePoints(t).map((q, j) => ({
        x: cx + tx * q.u * SHAPE_SIZE,
        y: SHAPE_Y + q.v * SHAPE_SIZE,
        z: cz + tz * q.u * SHAPE_SIZE,
        brk: q.brk,
        gem: q.gem,
        gold: j < lit && cleared.has(days[DAYS_PER_SHAPE * i + j]),
      }))
      const fill = t.fill.map((poly) =>
        poly.map(([u, v]) => ({ x: cx + tx * u * SHAPE_SIZE, y: SHAPE_Y + v * SHAPE_SIZE, z: cz + tz * u * SHAPE_SIZE })),
      )
      return { name: t.name, cx, cz, lit, pts, fill }
    })
    // "오늘" 별: 오늘 출석했으면 마지막으로 뜬 별, 아니면 다음에 뜰 자리
    const last = DAYS_PER_SHAPE * TROPHIES.length - 1
    const g = Math.min(last, attendedToday ? Math.max(total - 1, 0) : total)
    const todayPos = shapes[Math.floor(g / DAYS_PER_SHAPE)].pts[g % DAYS_PER_SHAPE]
    const belt = Array.from({ length: 140 }, () => ({
      a: r() * Math.PI * 2,
      d: 188 + r() * 20,
      y: ORBIT_Y + (r() - 0.5) * 6,
      s: r() * 0.9 + 0.5,
    }))
    return { far, nearStars, shapes, todayPos, g, belt, stage }
  }, [attendance, total, attendedToday, cleared])

  // 지금 채우는 모양이 막 완성됐으면 한 번만 축하한다
  useEffect(() => {
    const sh = scene.shapes[scene.stage]
    if (sh.lit < DAYS_PER_SHAPE) return
    const key = TROPHIES[scene.stage].key
    const done = readCelebrated()
    if (done.includes(key) || shownRef.current.has(key)) return
    shownRef.current.add(key)
    if (!isDemoMode()) saveCelebrated([...done, key])
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    celebRef.current = { start: -1 }
    celebrateShape()
  }, [scene])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0
    let yaw = 0
    let pitch = -0.2
    let velYaw = 0
    let dragging = false
    let lastX = 0
    let lastY = 0
    let raf = 0
    const cam = camRef.current
    const hits: { i: number; x: number; y: number; r: number }[] = [] // 이번 프레임에 그려진 행성의 화면 위치(누르기 판정용)
    let downX = 0
    let downY = 0
    const pos = new Map<number, [number, number]>() // 누르고 있는 손가락 위치 (두 손가락 확대·축소용)

    let dprCap = 2
    let slow = 0
    let lastNow = 0
    let visible = true
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      w = canvas.clientWidth
      canvas.width = w * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const sparklePath = (x: number, y: number, s: number) => {
      ctx.moveTo(x, y - s)
      ctx.quadraticCurveTo(x, y, x + s, y)
      ctx.quadraticCurveTo(x, y, x, y + s)
      ctx.quadraticCurveTo(x, y, x - s, y)
      ctx.quadraticCurveTo(x, y, x, y - s)
    }
    const sparkle = (x: number, y: number, s: number) => {
      ctx.beginPath()
      sparklePath(x, y, s)
      ctx.fill()
    }

    const frame = (now: number) => {
      // 프레임이 계속 느리면(오래된 기기·발열) 해상도를 낮춰 부드럽게 만든다
      if (lastNow) slow = now - lastNow > 34 ? slow + 1 : Math.max(0, slow - 1)
      lastNow = now
      if (slow > 40 && dprCap > 1) {
        dprCap = 1
        slow = 0
        resize()
      }
      if (!dragging) {
        velYaw *= 0.95
        if (Math.abs(velYaw) < 0.0004) velYaw = 0
      }
      yaw += velYaw

      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      // 전체 하늘일 때는 위에서 내려다보는 구조: 행성 궤도가 넓게 보인다
      const tilt = pitch + 0.75 * (1 - cam.near)
      const cp = Math.cos(tilt)
      const sp = Math.sin(tilt)
      const time = reduce ? 0 : now / 1000

      // 카메라: 오늘의 별 · 전체 하늘 · 행성 중 하나를 향해 부드럽게 움직인다
      // 시선 위치(fg)는 처음 들어올 때와 "오늘의 별 보기"를 누를 때만 오늘 별로 옮기고, 그 밖에는 자유롭게 돌아다닌다.
      let gx = cam.fgx
      let gy = cam.fgy
      let gz = cam.fgz
      let gScale = SKY_SCALE + (CLOSE_SCALE - SKY_SCALE) * cam.target
      let gNear = cam.target
      gScale *= Math.exp(cam.extra) // 휠로 더 당기거나 더 밀어낸 만큼
      if (cam.planet !== null && cam.planet >= PLANETS.length) {
        // 가까운 별 앞으로 다가간다
        const st = scene.nearStars[cam.planet - PLANETS.length]
        gx = st.x
        gy = st.y
        gz = st.z
        gScale = 4
        gNear = 1
      } else if (cam.planet !== null) {
        const pl = PLANETS[cam.planet]
        const a0 = cam.planet * 0.9 + time * 0.04 * pl.speed
        gx = Math.cos(a0) * pl.r
        gy = ORBIT_Y
        gz = Math.sin(a0) * pl.r
        gScale = Math.min(14, 78 / pl.size)
        gNear = 1
      }
      if (!cam.ready) {
        cam.fx = gx
        cam.fy = gy
        cam.fz = gz
        cam.scale = gScale
        cam.near = gNear
        cam.ready = true
      }
      cam.fx += (gx - cam.fx) * 0.1
      cam.fy += (gy - cam.fy) * 0.1
      cam.fz += (gz - cam.fz) * 0.1
      cam.scale += (gScale - cam.scale) * 0.1
      cam.near += (gNear - cam.near) * 0.1
      const fx = cam.fx
      const fy = cam.fy
      const fz = cam.fz
      const zoomScale = cam.scale
      const scale = Math.min(1, w / 390) * zoomScale

      const proj = (x0: number, y0: number, z0: number) => {
        const x = x0 - fx
        const y = y0 - fy
        const z = z0 - fz
        const x1 = x * cy - z * sy
        const z1 = x * sy + z * cy
        const y2 = y * cp - z1 * sp
        const z2 = y * sp + z1 * cp
        const den = FOCAL + z2 + CAM
        // 카메라 뒤로 넘어간 점: 반지름이 음수가 되어 그리기가 멈추지 않도록 화면 밖으로 보낸다
        if (den < 30) return { px: -1e5, py: -1e5, k: 0, z: -1e9 }
        const k = (FOCAL / den) * scale
        return { px: w / 2 + x1 * k, py: H / 2 + y2 * k, k, z: z2 }
      }
      const fade = (k: number) => Math.min(1, Math.max(0.3, k * 0.95))
      const items: Item[] = []

      // 배경의 작은 별들: 하나씩 다른 속도로 반짝인다(밤하늘색으로 덮지 않아 항상 보인다)
      items.push({
        z: 9998,
        draw: () => {
          for (const s of scene.far) {
            const p = proj(s.x, s.y, s.z)
            if (p.k === 0) continue
            const tw = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(time * s.speed + s.phase)
            ctx.globalAlpha = 0.25 + 0.65 * tw
            ctx.fillStyle = s.color
            const rr = Math.max(0.5, s.r * Math.min(p.k, 1.2))
            ctx.beginPath()
            ctx.arc(p.px, p.py, rr, 0, Math.PI * 2)
            ctx.fill()
            if (s.r > 1.2 && tw > 0.75) {
              ctx.globalAlpha = (tw - 0.75) * 2.4
              sparkle(p.px, p.py, rr * 3.2)
            }
          }
        },
      })

      // 지구에서 가까운 별들(전체 하늘에서는 이름과 거리도 보인다)
      scene.nearStars.forEach((s, i) => {
        const p = proj(s.x, s.y, s.z)
        items.push({
          z: p.z,
          bg: true,
          draw: () => {
            const tw = reduce ? 1 : 0.8 + 0.2 * Math.sin(time * 1.3 + i * 2.1)
            ctx.globalAlpha = 0.9 * tw
            ctx.fillStyle = s.color
            ctx.beginPath()
            ctx.arc(p.px, p.py, Math.max(1, s.size * 0.55 * p.k), 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = 0.55 * tw
            sparkle(p.px, p.py, Math.max(3, s.size * 2.2 * p.k))
            hits.push({ i: PLANETS.length + i, x: p.px, y: p.py, r: Math.max(8, s.size * p.k * 2) })
            const show = cam.planet === PLANETS.length + i ? 1 : 1 - cam.near
            if (show > 0.05) {
              ctx.globalAlpha = 0.75 * show
              ctx.fillStyle = '#c9c3e8'
              ctx.font = `${Math.min(12, Math.max(8, 10.5 * p.k))}px "Hahmlet", sans-serif`
              ctx.textAlign = 'center'
              ctx.fillText(s.name, p.px, p.py + s.size * p.k + 13)
              ctx.globalAlpha = 0.5 * show
              ctx.fillText(`${s.ly}광년`, p.px, p.py + s.size * p.k + 25)
            }
          },
        })
      })

      // 12별자리 모양
      const myIdx = Math.max(0, ZODIACS.findIndex((z) => z.key === zodiac?.key))
      ZODIACS.forEach((z, k) => {
        const shape = SHAPES[z.key]
        const mine = false // 나의 별자리 강조는 쓰지 않는다(화면이 복잡해 보여서)
        // 내 별자리가 연속 출석 별자리 바로 뒤(가운데)에 오도록 고리를 돌려 놓는다
        const a = ((k - myIdx) / 12) * Math.PI * 2 + Math.PI / 2
        const cx = Math.cos(a) * RING
        const cz = Math.sin(a) * RING
        const cyy = mine ? -190 : Math.sin(k * 2.3) * 100 + (k % 2 ? 70 : -70)
        const size = mine ? 130 : 56
        const tx = -Math.sin(a)
        const tz = Math.cos(a)
        const P = shape.pts.map(([u, v]) => proj(cx + tx * u * size, cyy + v * size, cz + tz * u * size))
        const color = mine ? '#fff0c4' : '#7f78a8'
        if (mine) {
          // 내 별자리 뒤에 숨 쉬듯 번지는 빛
          const c = proj(cx, cyy, cz)
          items.push({
            z: c.z + 40,
            draw: () => {
              const pulse = (reduce ? 1 : 0.8 + 0.2 * Math.sin(time * 2)) * (1 - 0.65 * cam.near)
              const r = size * 1.5 * c.k
              const g = ctx.createRadialGradient(c.px, c.py, 0, c.px, c.py, r)
              g.addColorStop(0, `rgba(233,199,119,${0.42 * pulse})`)
              g.addColorStop(1, 'rgba(233,199,119,0)')
              ctx.globalAlpha = 1
              ctx.fillStyle = g
              ctx.beginPath()
              ctx.arc(c.px, c.py, r, 0, Math.PI * 2)
              ctx.fill()
            },
          })
        }
        for (const [i, j] of shape.lines) {
          const A = P[i]
          const B = P[j]
          items.push({
            z: (A.z + B.z) / 2,
            draw: () => {
              ctx.globalAlpha = mine ? 1 : fade((A.k + B.k) / 2) * 0.45
              ctx.strokeStyle = color
              ctx.lineWidth = mine ? 2 : 1
              if (mine) {
                // 번지는 빛: 굵고 옅은 선을 한 번 더 깐다
                ctx.globalAlpha = 0.22
                ctx.lineWidth = 6
                ctx.beginPath()
                ctx.moveTo(A.px, A.py)
                ctx.lineTo(B.px, B.py)
                ctx.stroke()
                ctx.globalAlpha = 1
                ctx.lineWidth = 2
              }
              ctx.beginPath()
              ctx.moveTo(A.px, A.py)
              ctx.lineTo(B.px, B.py)
              ctx.stroke()
            },
          })
        }
        P.forEach((p) =>
          items.push({
            z: p.z,
            draw: () => {
              ctx.globalAlpha = mine ? 1 : fade(p.k)
              if (mine) {
                const tw = reduce ? 1 : 0.8 + 0.2 * Math.sin(time * 3 + p.px)
                ctx.fillStyle = 'rgba(255,230,170,0.35)'
                ctx.beginPath()
                ctx.arc(p.px, p.py, 9 * p.k * tw, 0, Math.PI * 2)
                ctx.fill()
              }
              ctx.fillStyle = mine ? '#ffffff' : '#d8d3f2'
              ctx.beginPath()
              ctx.arc(p.px, p.py, (mine ? 3.2 : 1.7) * p.k, 0, Math.PI * 2)
              ctx.fill()
            },
          }),
        )
        const L = proj(cx, cyy + size * 1.35, cz)
        items.push({
          z: L.z,
          draw: () => {
            ctx.globalAlpha = mine ? 1 - 0.75 * cam.near : fade(L.k) * 0.7
            ctx.fillStyle = mine ? '#e9c77b' : '#9a94bf'
            ctx.font = `${Math.min(mine ? 18 : 14, Math.max(9, (mine ? 15 : 12) * L.k))}px "Hahmlet", sans-serif`
            ctx.textAlign = 'center'
            ctx.fillText(mine ? `${z.name} · 나의 별자리` : z.name, L.px, L.py)
          },
        })
      })

      // 태양과 행성: 궤도 고리 + 천천히 도는 행성
      const sun = proj(0, ORBIT_Y, 0)
      items.push({ z: sun.z, draw: () => drawSun(ctx, sun.px, sun.py, 7 * sun.k, time) })
      for (const b of scene.belt) {
        const ang = b.a + time * 0.01
        const p = proj(Math.cos(ang) * b.d, b.y, Math.sin(ang) * b.d)
        items.push({
          z: p.z,
          draw: () => {
            ctx.globalAlpha = 0.55
            ctx.fillStyle = '#b9aa94'
            ctx.beginPath()
            ctx.arc(p.px, p.py, Math.max(0.4, b.s * p.k), 0, Math.PI * 2)
            ctx.fill()
          },
        })
      }
      PLANETS.forEach((pl, i) => {
        const pts = Array.from({ length: 65 }, (_, n) => {
          const t = (n / 64) * Math.PI * 2
          return proj(Math.cos(t) * pl.r, ORBIT_Y, Math.sin(t) * pl.r)
        })
        items.push({
          z: 9999, // 궤도 선은 가장 뒤에 깐다
          draw: () => {
            ctx.globalAlpha = 0.15
            ctx.strokeStyle = '#e9c77b'
            ctx.lineWidth = 1
            ctx.beginPath()
            pts.forEach((p, n) => (n ? ctx.lineTo(p.px, p.py) : ctx.moveTo(p.px, p.py)))
            ctx.stroke()
          },
        })
        const ang = i * 0.9 + time * 0.04 * pl.speed
        const p = proj(Math.cos(ang) * pl.r, ORBIT_Y, Math.sin(ang) * pl.r)
        items.push({
          z: p.z,
          draw: () => {
            const rad = pl.size * p.k
            const dx = sun.px - p.px
            const dy = sun.py - p.py
            const len = Math.hypot(dx, dy) || 1
            drawPlanet(ctx, pl.kind, p.px, p.py, rad, dx / len, dy / len, time)
            hits.push({ i, x: p.px, y: p.py, r: rad * (pl.kind === 'saturn' ? 2.3 : 1) })
            ctx.globalAlpha = fade(p.k) * 0.85
            ctx.fillStyle = '#d9cfb5'
            ctx.font = `${Math.min(14, Math.max(9, 10 * p.k))}px "Hahmlet", sans-serif`
            ctx.textAlign = 'center'
            ctx.fillText(pl.name, p.px, p.py + rad * (pl.kind === 'saturn' ? 1.7 : 1.3) + 12)
          },
        })
      })

      const bgEnd = items.length
      for (let i = 1; i < bgEnd; i++) items[i].bg = true // 0번은 반짝이는 배경 별(덮지 않는다)

      // 출석 별자리: 윤곽선을 따라 늘어선 점에 출석할 때마다 별이 하나씩 켜진다
      scene.shapes.forEach((sh, si) => {
        const P = sh.pts.map((q) => proj(q.x, q.y, q.z))
        const cz = proj(sh.cx, SHAPE_Y, sh.cz).z
        const current = si === scene.stage
        // 아직 켜지지 않은 자리: 아주 흐린 점
        items.push({
          z: cz + 6,
          draw: () => {
            ctx.fillStyle = '#8a84b4'
            ctx.globalAlpha = (current ? 0.4 : 0.22) * (current ? 1 : 1 - 0.8 * cam.near)
            ctx.beginPath()
            for (let j = sh.lit; j < P.length; j++) {
              const r = Math.max(0.5, P[j].k)
              ctx.moveTo(P[j].px + r, P[j].py)
              ctx.arc(P[j].px, P[j].py, r, 0, Math.PI * 2)
            }
            ctx.fill()
          },
        })
        // 안쪽 금박: 출석한 만큼 아래에서부터 차오르고, 완성하면 끝까지 채워져 빛난다
        const done = sh.lit >= P.length
        const frac = sh.lit / P.length
        if (sh.lit > 0) {
          const F = sh.fill.map((poly) => poly.map((q) => proj(q.x, q.y, q.z)))
          let minY = Infinity
          let maxY = -Infinity
          let minX = Infinity
          let maxX = -Infinity
          for (const poly of F)
            for (const q of poly) {
              minY = Math.min(minY, q.py)
              maxY = Math.max(maxY, q.py)
              minX = Math.min(minX, q.px)
              maxX = Math.max(maxX, q.px)
            }
          items.push({
            z: cz + 9,
            draw: () => {
              ctx.save()
              ctx.beginPath()
              for (const poly of F) {
                poly.forEach((q, j) => (j ? ctx.lineTo(q.px, q.py) : ctx.moveTo(q.px, q.py)))
                ctx.closePath()
              }
              ctx.clip()
              const top = maxY - (maxY - minY) * frac
              const grad = ctx.createLinearGradient(0, maxY, 0, minY)
              grad.addColorStop(0, 'rgba(233,199,123,0.55)')
              grad.addColorStop(1, 'rgba(176,132,52,0.22)')
              ctx.globalAlpha = done ? 1 : 0.8
              ctx.fillStyle = grad
              ctx.fillRect(minX, top, maxX - minX, maxY - top + 1)
              if (done) {
                // 완성: 비스듬한 빛줄기가 천천히 지나간다
                const sx = minX + ((reduce ? 0.5 : (time * 0.18) % 1.6) - 0.3) * (maxX - minX)
                const sheen = ctx.createLinearGradient(sx - 30, 0, sx + 30, 0)
                sheen.addColorStop(0, 'rgba(255,248,220,0)')
                sheen.addColorStop(0.5, 'rgba(255,248,220,0.35)')
                sheen.addColorStop(1, 'rgba(255,248,220,0)')
                ctx.fillStyle = sheen
                ctx.fillRect(minX, minY, maxX - minX, maxY - minY)
              }
              ctx.restore()
            },
          })
        }
        // 켜진 별을 이은 윤곽선
        items.push({
          z: cz + 3,
          draw: () => {
            ctx.strokeStyle = '#e9c77b'
            ctx.beginPath()
            for (let j = 0; j < sh.lit; j++) {
              if (j === 0 || sh.pts[j].brk) ctx.moveTo(P[j].px, P[j].py)
              else ctx.lineTo(P[j].px, P[j].py)
            }
            if (sh.lit >= P.length) {
              // 완성: 굵고 옅은 선을 한 번 더 깔아 빛나게 한다
              ctx.globalAlpha = 0.2
              ctx.lineWidth = 5
              ctx.stroke()
            }
            ctx.globalAlpha = 0.55
            ctx.lineWidth = sh.lit >= P.length ? 1.6 : 1
            ctx.stroke()
          },
        })
        // 켜진 별: 단어·회화를 모두 푼 날은 금색 별
        items.push({
          z: cz,
          draw: () => {
            // 종류별로 모아서 한 번에 그린다(점마다 따로 그리면 느려진다)
            const skip = attendedToday ? scene.g - si * DAYS_PER_SHAPE : -1 // 오늘 별은 따로 그린다
            ctx.globalAlpha = 1
            ctx.fillStyle = '#f4efe1'
            ctx.beginPath()
            for (let j = 0; j < sh.lit; j++) {
              const pt = sh.pts[j]
              if (j === skip || pt.gem || pt.gold) continue
              const r = Math.max(0.6, 1.3 * P[j].k)
              ctx.moveTo(P[j].px + r, P[j].py)
              ctx.arc(P[j].px, P[j].py, r, 0, Math.PI * 2)
            }
            ctx.fill()
            // 켜진 별 중 일부는 제각각 반짝인다
            if (!reduce) {
              ctx.fillStyle = '#fff8e0'
              for (let j = 3; j < sh.lit; j += 5) {
                if (j === skip) continue
                const tw = 0.5 + 0.5 * Math.sin(time * (1.4 + (j % 4) * 0.5) + j * 1.7)
                if (tw < 0.35) continue
                ctx.globalAlpha = tw * 0.9
                sparkle(P[j].px, P[j].py, (2.2 + 3 * tw) * P[j].k)
              }
            }
            // 보석(밝은 금), 금색 별(출석 + 단어·회화 클리어): 번짐 → 반짝임
            for (const kind of ['gold', 'gem'] as const) {
              const glowR = kind === 'gem' ? 6 : 5
              ctx.globalAlpha = kind === 'gem' ? 0.18 : 0.12
              ctx.fillStyle = kind === 'gem' ? '#ffe9a8' : '#e9c77b'
              ctx.beginPath()
              for (let j = 0; j < sh.lit; j++) {
                const pt = sh.pts[j]
                if (j === skip || !(kind === 'gem' ? pt.gem : pt.gold && !pt.gem)) continue
                const r = glowR * P[j].k
                ctx.moveTo(P[j].px + r, P[j].py)
                ctx.arc(P[j].px, P[j].py, r, 0, Math.PI * 2)
              }
              ctx.fill()
              ctx.globalAlpha = 1
              ctx.fillStyle = kind === 'gem' ? '#fff3cf' : '#e9c77b'
              ctx.beginPath()
              for (let j = 0; j < sh.lit; j++) {
                const pt = sh.pts[j]
                if (j === skip || !(kind === 'gem' ? pt.gem : pt.gold && !pt.gem)) continue
                sparklePath(P[j].px, P[j].py, (kind === 'gem' ? 4.2 : 3.2) * P[j].k)
              }
              ctx.fill()
            }
          },
        })
        // 모양 이름과 진행 상황
        const L = proj(sh.cx, SHAPE_Y + SHAPE_SIZE * 1.25, sh.cz)
        items.push({
          z: L.z,
          draw: () => {
            ctx.globalAlpha = current ? 1 : 0.6
            ctx.fillStyle = sh.lit >= P.length ? '#e9c77b' : '#d9cfb5'
            ctx.font = `${Math.min(16, Math.max(10, 13 * L.k))}px "Hahmlet", sans-serif`
            ctx.textAlign = 'center'
            ctx.fillText(sh.lit >= P.length ? `${sh.name} 완성` : `${sh.name} ${sh.lit}/${DAYS_PER_SHAPE}일`, L.px, L.py)
          },
        })
      })

      // 완성 효과: 화면이 번쩍이고, 금빛 고리 다섯 겹과 광선, 별가루가 크게 퍼지며 "완성!" 문구가 떠오른다 (6.5초)
      const ce = celebRef.current
      if (ce) {
        if (ce.start < 0) ce.start = now / 1000
        const age = now / 1000 - ce.start
        if (age > CELEBRATE_SECONDS) celebRef.current = null
        else {
          const sh = scene.shapes[scene.stage]
          const C = proj(sh.cx, SHAPE_Y, sh.cz)
          const fade = Math.min(1, (CELEBRATE_SECONDS - age) / 2)
          items.push({
            z: C.z - 20,
            draw: () => {
              const R = SHAPE_SIZE * C.k
              const glow = ctx.createRadialGradient(C.px, C.py, 0, C.px, C.py, R * 2.4)
              glow.addColorStop(0, 'rgba(255,236,170,0.65)')
              glow.addColorStop(0.5, 'rgba(255,220,140,0.25)')
              glow.addColorStop(1, 'rgba(255,236,170,0)')
              ctx.globalAlpha = fade * (0.8 + 0.2 * Math.sin(age * 5))
              ctx.fillStyle = glow
              ctx.beginPath()
              ctx.arc(C.px, C.py, R * 2.4, 0, Math.PI * 2)
              ctx.fill()
              // 퍼지는 고리 다섯 겹
              ctx.strokeStyle = '#ffe9a8'
              for (let n = 0; n < 5; n++) {
                const t = age - n * 0.5
                if (t < 0 || t > 2.6) continue
                const p = t / 2.6
                ctx.globalAlpha = (1 - p) * 0.9
                ctx.lineWidth = 0.8 + 4 * (1 - p)
                ctx.beginPath()
                ctx.arc(C.px, C.py, R * (0.4 + p * 2.6), 0, Math.PI * 2)
                ctx.stroke()
              }
              // 돌아가는 광선
              ctx.lineWidth = 1.6
              ctx.globalAlpha = fade * 0.6
              for (let n = 0; n < 28; n++) {
                const a = (n / 28) * Math.PI * 2 + age * 0.3
                const r0 = R * 0.55
                const r1 = R * (1 + (n % 2 ? 0.4 : 1.0) * Math.min(1, age / 1.0))
                ctx.beginPath()
                ctx.moveTo(C.px + Math.cos(a) * r0, C.py + Math.sin(a) * r0)
                ctx.lineTo(C.px + Math.cos(a) * r1, C.py + Math.sin(a) * r1)
                ctx.stroke()
              }
              // 바깥으로 흩어지는 별가루
              ctx.fillStyle = '#fff3cf'
              for (let n = 0; n < 90; n++) {
                const a = n * 2.399
                const sp = 0.5 + (n % 6) * 0.25
                const d = R * (0.3 + sp * Math.min(age, 3.5) * 0.95)
                const tw = 0.6 + 0.4 * Math.sin(age * 8 + n)
                ctx.globalAlpha = fade * tw
                sparkle(C.px + Math.cos(a) * d, C.py + Math.sin(a) * d * 0.8, (3 + (n % 4) * 1.6) * C.k * 1.6)
              }
              ctx.globalAlpha = 1
            },
          })
          // 맨 앞: 처음에 화면이 번쩍이고, "완성!" 문구가 커지며 나타난다
          items.push({
            z: -1e7,
            draw: () => {
              if (age < 0.7) {
                ctx.globalAlpha = 0.5 * (1 - age / 0.7)
                ctx.fillStyle = '#ffeab0'
                ctx.fillRect(0, 0, w, H)
              }
              const pop = Math.min(1, age / 0.5)
              const ease = 1 - (1 - pop) * (1 - pop)
              ctx.globalAlpha = Math.min(1, (CELEBRATE_SECONDS - age) / 1.5) * pop
              ctx.textAlign = 'center'
              ctx.lineJoin = 'round'
              ctx.font = `${Math.round(22 + 16 * ease)}px "Hahmlet", sans-serif`
              ctx.lineWidth = 7
              ctx.strokeStyle = 'rgba(12,9,32,0.75)'
              ctx.strokeText(`${sh.name} 완성!`, w / 2, 62)
              ctx.fillStyle = '#ffe9a8'
              ctx.fillText(`${sh.name} 완성!`, w / 2, 62)
              ctx.font = '15px "Hahmlet", sans-serif'
              ctx.lineWidth = 5
              ctx.strokeText('365일을 꾸준히 채웠어요', w / 2, 90)
              ctx.fillStyle = '#f4efe1'
              ctx.fillText('365일을 꾸준히 채웠어요', w / 2, 90)
              ctx.globalAlpha = 1
            },
          })
        }
      }

      const today = proj(scene.todayPos.x, scene.todayPos.y, scene.todayPos.z)
      // 처음 들어올 때: 별똥별이 날아와 앉기 전에는 오늘 별을 숨기고, 앉으면 통통 튀며 나타난다
      const playIntro = attendedToday && !reduce
      const introT = cam.introAt ? (now - cam.introAt) / 1000 : -1
      const landedFor = !playIntro ? 99 : cam.introAt ? introT - T_LAND : -1
      const pop = landedFor < 0 ? 0 : Math.min(1, landedFor / 0.6)
      const popScale = landedFor < 0 ? 0 : 1 + 0.7 * Math.sin(Math.min(1, landedFor / 0.6) * Math.PI) * (1 - Math.min(1, landedFor / 0.6) * 0.3)
      items.push({
        z: today.z - 6,
        draw: () => {
          if (pop <= 0) return
          ctx.save()
          ctx.translate(today.px, today.py)
          ctx.scale(popScale, popScale)
          ctx.translate(-today.px, -today.py)
          if (attendedToday) {
            const pulse = reduce ? 1 : 0.85 + 0.15 * Math.sin(time * 3)
            ctx.globalAlpha = 0.2
            ctx.fillStyle = '#f4efe1'
            ctx.beginPath()
            ctx.arc(today.px, today.py, 12 * today.k * pulse, 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = 1
            if (scene.shapes[Math.floor(scene.g / DAYS_PER_SHAPE)].pts[scene.g % DAYS_PER_SHAPE].gold) {
              ctx.fillStyle = '#e9c77b'
              sparkle(today.px, today.py, 9 * today.k * pulse)
            } else {
              ctx.fillStyle = '#ffffff'
              ctx.beginPath()
              ctx.arc(today.px, today.py, 4.5 * today.k * pulse, 0, Math.PI * 2)
              ctx.fill()
            }
          } else {
            ctx.globalAlpha = 0.9
            ctx.strokeStyle = '#e9c77b'
            ctx.lineWidth = 1.2
            ctx.setLineDash([2, 3])
            ctx.beginPath()
            ctx.arc(today.px, today.py, 6 * today.k, 0, Math.PI * 2)
            ctx.stroke()
            ctx.setLineDash([])
          }
          ctx.globalAlpha = 1
          ctx.fillStyle = '#e9c77b'
          ctx.font = `${Math.min(16, Math.max(11, 13 * today.k))}px "Hahmlet", sans-serif`
          ctx.textAlign = 'center'
          ctx.fillText('오늘', today.px, today.py - 16 * today.k)
          if (total > 0) {
            ctx.globalAlpha = 0.85
            ctx.fillStyle = '#d9cfb5'
            ctx.font = `${Math.min(13, Math.max(10, 11 * today.k))}px "Hahmlet", sans-serif`
            ctx.fillText(`${total}일째 출석`, today.px, today.py + 22 * today.k)
          }
          ctx.restore()
        },
      })

      // 별똥별: 처음 들어올 때 하늘 위에서 날아와 오늘 별 자리에 앉는다. 그 뒤로도 가끔 하늘을 가로지른다.
      const meteor = (x0: number, y0: number, x1: number, y1: number, cx: number, cy: number, e: number, tail: number, size: number) => {
        const at = (u: number) => {
          const v = Math.max(0, u)
          const a = (1 - v) * (1 - v)
          const b = 2 * (1 - v) * v
          const c = v * v
          return { x: a * x0 + b * cx + c * x1, y: a * y0 + b * cy + c * y1 }
        }
        const N = 22
        let prev = at(e)
        for (let i = 1; i <= N; i++) {
          const q = at(e - (i / N) * tail)
          const f = 1 - i / N
          ctx.globalAlpha = f * f * 0.85
          ctx.strokeStyle = i < 6 ? '#fff3cf' : '#e9c77b'
          ctx.lineWidth = Math.max(0.6, size * 0.45 * f)
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(prev.x, prev.y)
          ctx.lineTo(q.x, q.y)
          ctx.stroke()
          if (i % 3 === 0) {
            // 꼬리에서 떨어지는 별가루
            ctx.globalAlpha = f * 0.8
            ctx.fillStyle = '#ffe9a8'
            ctx.beginPath()
            ctx.arc(q.x + Math.sin(i * 5.1) * 4, q.y + Math.cos(i * 3.7) * 4 + i * 0.6, Math.max(0.5, size * 0.12 * f), 0, Math.PI * 2)
            ctx.fill()
          }
          prev = q
        }
        const h = at(e)
        // 머리: 사방으로 번지는 빛 + 돌아가는 가느다란 빛줄기
        ctx.fillStyle = '#ffe9a8'
        for (const [rr, al] of [[2.4, 0.1], [1.6, 0.16], [1, 0.3]] as const) {
          ctx.globalAlpha = al
          ctx.beginPath()
          ctx.arc(h.x, h.y, size * rr, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.strokeStyle = '#fff3cf'
        ctx.lineWidth = Math.max(0.6, size * 0.14)
        ctx.lineCap = 'round'
        ctx.globalAlpha = 0.7
        ctx.beginPath()
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI + time * 2.5
          const l = size * (i % 2 ? 1.8 : 2.8)
          ctx.moveTo(h.x - Math.cos(a) * l, h.y - Math.sin(a) * l)
          ctx.lineTo(h.x + Math.cos(a) * l, h.y + Math.sin(a) * l)
        }
        ctx.stroke()
        ctx.globalAlpha = 1
        ctx.fillStyle = '#ffffff'
        sparkle(h.x, h.y, size * 1.2)
      }
      if (playIntro && introT >= 0.1 && introT < T_LAND + 1.2) {
        items.push({
          z: -1e7,
          draw: () => {
            const sx = w * 1.04
            const sy = -16
            if (introT < T_LAND) {
              const p = (introT - 0.1) / (T_LAND - 0.1)
              const e = 1 - Math.pow(1 - p, 1.7) // 빠르게 날아와 앉을 때만 살짝 느려진다
              meteor(sx, sy, today.px, today.py, w * 0.62, H * 0.05, e, 0.4, 4.6)
            } else {
              // 앉는 순간: 고리가 퍼지고 별가루가 사방으로 튄다
              const u = (introT - T_LAND) / 1.2
              ctx.save()
              ctx.globalAlpha = (1 - u) * 0.8
              ctx.strokeStyle = '#ffe9a8'
              ctx.lineWidth = 2 * (1 - u) + 0.5
              ctx.beginPath()
              ctx.arc(today.px, today.py, (10 + 70 * u) * Math.max(0.6, today.k), 0, Math.PI * 2)
              ctx.stroke()
              ctx.fillStyle = '#fff3cf'
              for (let i = 0; i < 30; i++) {
                const a = (i / 30) * Math.PI * 2 + i * 0.4
                const d = (14 + 96 * (1 - Math.pow(1 - u, 2))) * (0.5 + (i % 4) * 0.3) * Math.max(0.6, today.k)
                ctx.globalAlpha = (1 - u) * 0.9
                sparkle(today.px + Math.cos(a) * d, today.py + Math.sin(a) * d * 0.8, (3.2 - 2 * u) * (1 + (i % 2)))
              }
              ctx.restore()
            }
            ctx.globalAlpha = 1
          },
        })
      }
      if (!reduce && time > 2 && (!playIntro || introT > T_LAND + 1.5)) {
        // 가끔 하늘을 가로지르는 별똥별. 세 갈래가 따로 돌아서 겹치기도 한다.
        // 떨어질 때마다 방향, 길이, 속도(0.5~1.9초), 꼬리 길이가 무작위로 달라진다.
        for (const [per, off] of [[5.3, 1.1], [7.9, 3.4], [11.7, 6.2]] as const) {
          const tt = time + off
          const k = Math.floor(tt / per)
          const rnd = (n: number) => Math.abs(Math.sin((k + per * 7) * 12.9898 + n * 78.233) * 43758.5453) % 1
          const dur = 0.5 + 1.4 * rnd(3)
          const delay = rnd(4) * (per - 2.2)
          const u = (tt - k * per - delay) / dur
          if (u < 0 || u >= 1) continue
          const dir = (rnd(5) < 0.5 ? -1 : 1) * (0.25 + 0.5 * rnd(6)) // 왼쪽·오른쪽 아래로, 기울기 제각각
          const len = Math.min(w, H) * (0.35 + 0.9 * rnd(7)) // 짧은 것부터 화면을 가로지르는 긴 것까지
          const x0 = w * (0.1 + 0.8 * rnd(1))
          const y0 = H * (0.02 + 0.4 * rnd(2))
          const x1 = x0 + Math.sin(dir * 1.6) * len * 1.2
          const y1 = y0 + Math.cos(dir * 1.6) * len
          const bow = (rnd(8) - 0.5) * len * 0.25
          items.push({
            z: -1e7,
            draw: () => meteor(x0, y0, x1, y1, (x0 + x1) / 2 + bow, (y0 + y1) / 2 - Math.abs(bow) * 0.4, u, 0.16 + 0.34 * rnd(9), 1.5 + 1.8 * rnd(10)),
          })
        }
      }

      ctx.clearRect(0, 0, w, H)
      items.sort((a, b) => b.z - a.z)
      hits.length = 0
      try {
        // 오늘 별을 볼 때는 배경을 먼저 그리고 밤하늘색으로 덮어 눌러서, 출석 별자리만 또렷하게 보이게 한다
        const calm = cam.planet === null ? Math.max(0, Math.min(1, cam.near)) * (cam.extra > 0.3 ? 0.5 : 1) : 0
        if (calm > 0.02) {
          for (const it of items) if (it.bg && it.z > -1e8) it.draw()
          ctx.globalAlpha = 0.82 * calm
          ctx.fillStyle = '#110e22'
          ctx.fillRect(0, 0, w, H)
          for (const it of items) if (!it.bg && it.z > -1e8) it.draw()
        } else {
          for (const it of items) {
            if (it.z < -1e8) continue // 카메라 뒤
            it.draw()
          }
        }
      } catch (err) {
        // 한 번의 그리기 오류로 화면이 영영 멈추지 않도록 다음 프레임은 계속 돌린다
        console.error(err)
      }
      ctx.globalAlpha = 1
      raf = visible ? requestAnimationFrame(frame) : 0
    }
    raf = requestAnimationFrame(frame)
    // 화면 밖으로 나가면 그리기를 멈춘다
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible && !cam.intro) {
        // 처음 보일 때: 전체 하늘에서 시작해 오늘의 별로 천천히 다가간다
        cam.intro = true
        cam.introAt = performance.now()
        window.setTimeout(() => {
          if (cam.target === 0 && cam.extra === 0 && cam.planet === null) {
            cam.target = 1
            cam.fgx = scene.todayPos.x
            cam.fgy = scene.todayPos.y
            cam.fgz = scene.todayPos.z
            setView('today')
          }
        }, attendedToday && !reduce ? 900 : 500) // 별똥별이 날아오는 동안 하늘을 보여 주다가, 앉을 즈음 다가간다
      }
      if (visible && !raf) {
        lastNow = 0
        raf = requestAnimationFrame(frame)
      }
    })
    io.observe(canvas)

    const setTarget = (v: number, reset = false) => {
      cam.target = Math.max(0, Math.min(1, v))
      if (reset) cam.extra = 0
      setView(cam.extra < 0 || (cam.extra === 0 && cam.target < 0.5) ? 'sky' : 'today')
    }
    // d > 0: 가까이, d < 0: 멀리. 오늘의 별 ↔ 전체 하늘 사이를 지나 끝에 닿으면 더 멀리·더 가까이 간다.
    const zoomBy = (d: number) => {
      if (d > 0) {
        if (cam.extra < 0) cam.extra = Math.min(0, cam.extra + d * 1.5)
        else if (cam.target < 1) cam.target = Math.min(1, cam.target + d)
        else cam.extra = Math.min(EXTRA_MAX, cam.extra + d * 1.5)
      } else if (d < 0) {
        if (cam.extra > 0) cam.extra = Math.max(0, cam.extra + d * 1.5)
        else if (cam.target > 0) cam.target = Math.max(0, cam.target + d)
        else cam.extra = Math.max(EXTRA_MIN, cam.extra + d * 1.5)
      }
      setView(cam.extra < 0 || (cam.extra === 0 && cam.target < 0.5) ? 'sky' : 'today')
    }
    let panning = false // 마우스 오른쪽 버튼을 누른 채 끌면 시선이 옮겨 간다
    const panBy = (dx: number, dy: number) => {
      const k = (FOCAL / (FOCAL + CAM)) * Math.min(1, canvas.clientWidth / 390) * cam.scale
      const c = Math.cos(yaw)
      const s = Math.sin(yaw)
      const lim = 900
      cam.fgx = Math.max(-lim, Math.min(lim, cam.fgx - (dx * c) / k))
      cam.fgz = Math.max(-lim, Math.min(lim, cam.fgz + (dx * s) / k))
      cam.fgy = Math.max(-lim, Math.min(lim, cam.fgy - dy / k))
    }
    const down = (e: PointerEvent) => {
      panning = e.button === 2
      pos.set(e.pointerId, [e.clientX, e.clientY])
      dragging = pos.size === 1
      downX = e.clientX
      downY = e.clientY
      lastX = e.clientX
      lastY = e.clientY
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!pos.has(e.pointerId)) return
      if (pos.size === 2) {
        // 두 손가락: 벌리면 가까이, 오므리면 멀리
        const before = [...pos.values()]
        const d0 = Math.hypot(before[0][0] - before[1][0], before[0][1] - before[1][1])
        pos.set(e.pointerId, [e.clientX, e.clientY])
        const after = [...pos.values()]
        const d1 = Math.hypot(after[0][0] - after[1][0], after[0][1] - after[1][1])
        // 두 손가락을 함께 옮기면 시선이 옮겨 간다
        const mx = (after[0][0] + after[1][0] - before[0][0] - before[1][0]) / 2
        const my = (after[0][1] + after[1][1] - before[0][1] - before[1][1]) / 2
        if (cam.planet === null && Math.abs(d1 - d0) < Math.hypot(mx, my) * 1.5) panBy(mx, my)
        else if (cam.planet === null) zoomBy((d1 - d0) * 0.006)
        else if (d1 < d0 - 2) {
          cam.planet = null
          setTarget(0, true)
        }
        return
      }
      pos.set(e.pointerId, [e.clientX, e.clientY])
      if (!dragging) return
      if (panning) {
        panBy(e.clientX - lastX, e.clientY - lastY)
        lastX = e.clientX
        lastY = e.clientY
        return
      }
      velYaw = (e.clientX - lastX) * 0.006
      pitch = Math.max(-0.7, Math.min(0.5, pitch + (e.clientY - lastY) * 0.004))
      lastX = e.clientX
      lastY = e.clientY
    }
    const up = (e: PointerEvent) => {
      const single = pos.size === 1
      pos.delete(e.pointerId)
      dragging = false
      // 거의 움직이지 않고 뗐으면 "누르기": 행성을 눌렀는지 확인한다
      if (e.type !== 'pointerup' || !single || Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      let best = -1
      let bestD = Infinity
      for (const h of hits) {
        const d = Math.hypot(x - h.x, y - h.y)
        if (d <= Math.max(22, h.r * 1.8) && d < bestD) {
          best = h.i
          bestD = d
        }
      }
      if (best >= 0) {
        cam.planet = best
        setPlanetIdx(best)
        setView('planet')
      }
    }
    // 마우스 휠: 이 영역 위에서는 페이지가 스크롤되지 않고 확대·축소만 한다.
    // 위로 굴리면 오늘의 별 쪽으로(확대), 아래로 굴리면 전체 하늘로(축소).
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      if (cam.planet !== null) {
        // 행성 앞에서 아래로 굴리면 전체 하늘로 돌아간다
        if (e.deltaY > 0) {
          cam.planet = null
          setTarget(0, true)
        }
        return
      }
      zoomBy(-e.deltaY * 0.0015)
    }
    canvas.addEventListener('wheel', wheel, { passive: false })
    const noMenu = (e: Event) => e.preventDefault()
    canvas.addEventListener('contextmenu', noMenu)
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('wheel', wheel)
      canvas.removeEventListener('contextmenu', noMenu)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
    }
  }, [scene, attendedToday, zodiac, total])

  return (
    <section className="-mx-5 mt-4" aria-label="연속 출석 별자리">
      <canvas
        ref={canvasRef}
        style={{ height: H, touchAction: 'pan-y' }}
        className="block w-full cursor-grab active:cursor-grabbing"
        role="img"
        aria-label={`출석 ${total}일을 별로 이은 별자리. 365일이면 왕관, 730일이면 트로피, 1095일이면 롱소드가 완성돼요. 12별자리와 태양계 행성도 있고, 옆으로 끌면 돌아가요.`}
      />
      <div className="-mt-9 mb-3 flex justify-end px-5">
        <button
          type="button"
          onClick={() => {
            const c = camRef.current
            c.planet = null
            c.target = view === 'sky' ? 1 : 0
            c.extra = 0
            const f = view === 'sky' ? scene.todayPos : { x: 0, y: SKY_FOCUS_Y, z: 0 }
            c.fgx = f.x
            c.fgy = f.y
            c.fgz = f.z
            setView(view === 'sky' ? 'today' : 'sky')
          }}
          className="relative rounded-full bg-white/10 px-3 py-1 text-xs text-star/90 focus-visible:outline-2 focus-visible:outline-lav"
        >
          {view === 'sky' ? '오늘의 별 보기' : '전체 하늘 보기'}
        </button>
      </div>
      <p className="px-5 text-[13px] text-dim">
        {!attendedToday
          ? '출석하기를 누르면 오늘의 별이 떠요.'
          : cleared.has(toDateKey(todayDate))
            ? '오늘은 단어와 회화를 모두 풀어서 금색 별이 떴어요.'
            : '단어와 회화를 모두 풀면 오늘 별이 금색으로 바뀌어요.'}
      </p>
      <p className="px-5 text-[13px] text-dim">
        {view === 'planet'
          ? planetIdx >= PLANETS.length
            ? `${scene.nearStars[planetIdx - PLANETS.length].name}에 다가왔어요. 지구에서 ${scene.nearStars[planetIdx - PLANETS.length].ly}광년 떨어져 있어요.`
            : `${PLANETS[planetIdx].name}에 다가왔어요. 자물쇠가 걸려 있어서 아직 열 수 없어요.`
          : view === 'today'
            ? '별 하나는 출석 하루예요. 연속이 아니어도 돼요. 365일에 왕관, 730일에 트로피, 1095일에 롱소드가 완성돼요.'
            : '행성을 누르면 가까이 가요. 끌어서 하늘을 돌려 볼 수 있어요.'}
      </p>
    </section>
  )
}
