// 별자리 화면의 행성. 번들 이미지 없이, 노이즈로 행성 표면 질감을 한 번 만들어 두고
// 태양 방향에 맞춰 명암만 다시 입힌다. 번쩍이는 빛무리나 광선 없이 사진처럼 차분하게 그리는 게 목표다.

export type PlanetKind = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune'

const TAU = Math.PI * 2
const SIZE = 176 // 질감 한 장의 한 변(px)

type RGB = [number, number, number]
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// ───── 3D 값 노이즈 (구 표면에서 이음매가 안 보이게 3차원으로 뽑는다)
function hash3(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1103515245)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const fx = x - xi
  const fy = y - yi
  const fz = z - zi
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  const w = fz * fz * (3 - 2 * fz)
  const l = (a: number, b: number, t: number) => a + (b - a) * t
  return l(
    l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
    l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v),
    w,
  )
}
function fbm(x: number, y: number, z: number, oct = 5): number {
  let a = 0
  let amp = 0.5
  let f = 1
  let norm = 0
  for (let i = 0; i < oct; i++) {
    a += amp * noise3(x * f, y * f, z * f)
    norm += amp
    f *= 2.03
    amp *= 0.5
  }
  return a / norm
}

// ───── 행성별 표면 색 (p는 구 위의 단위 벡터, y가 아래쪽)
interface Crater {
  x: number
  y: number
  z: number
  r: number
}
const craters: Crater[] = (() => {
  let s = 12345
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 46 }, () => {
    const u = rand() * 2 - 1
    const t = rand() * TAU
    const q = Math.sqrt(1 - u * u)
    return { x: q * Math.cos(t), y: u, z: q * Math.sin(t), r: 0.05 + rand() * rand() * 0.22 }
  })
})()

function albedo(kind: PlanetKind, x: number, y: number, z: number): RGB {
  switch (kind) {
    case 'mercury': {
      const n = fbm(x * 3 + 1, y * 3, z * 3, 5)
      let k = 0.42 + 0.4 * n
      for (const c of craters) {
        const d = Math.acos(Math.max(-1, Math.min(1, x * c.x + y * c.y + z * c.z)))
        if (d < c.r) k *= 0.78 + 0.22 * (d / c.r) ** 2 // 바닥은 어둡게
        else if (d < c.r * 1.25) k *= 1.1 // 둔덕은 밝게
      }
      return [k * 190, k * 180, k * 168]
    }
    case 'venus': {
      const n = fbm(x * 2.2 + 3, y * 2.2, z * 2.2, 4)
      const swirl = Math.sin(y * 9 + n * 7) * 0.5 + 0.5
      return mix([214, 180, 120], [238, 214, 160], clamp01(n * 0.7 + swirl * 0.35))
    }
    case 'earth': {
      const h = fbm(x * 1.6 + 7, y * 1.6, z * 1.6, 6)
      const land = smooth(0.5, 0.54, h)
      const ocean = mix([10, 38, 84], [32, 96, 156], clamp01(h * 1.6))
      const dry = fbm(x * 3 + 2, y * 3 + 9, z * 3, 4)
      let ground = mix([66, 106, 52], [128, 104, 66], clamp01(dry * 1.3 + Math.abs(y) * 0.2))
      ground = mix(ground, [168, 152, 120], smooth(0.62, 0.78, h)) // 산지
      let c = mix(ocean, ground, land)
      c = mix(c, [236, 240, 244], smooth(0.84, 0.92, Math.abs(y) + 0.06 * (dry - 0.5))) // 극지방 얼음
      const cl = smooth(0.5, 0.72, fbm(x * 3.2 + 21, y * 4.4, z * 3.2 + 5, 5)) * 0.88
      return mix(c, [250, 250, 252], cl)
    }
    case 'mars': {
      const n = fbm(x * 2.4 + 5, y * 2.4, z * 2.4, 5)
      const patch = smooth(0.46, 0.62, fbm(x * 1.5 + 11, y * 1.5, z * 1.5, 4))
      let c = mix([188, 106, 66], [150, 78, 50], n)
      c = mix(c, [104, 56, 42], patch * 0.7)
      c = mix(c, [214, 150, 104], smooth(0.6, 0.8, n) * 0.5)
      return mix(c, [232, 228, 224], smooth(0.9, 0.96, Math.abs(y))) // 극관
    }
    case 'jupiter': {
      const warp = fbm(x * 2.5 + 1, y * 2.5, z * 2.5, 4)
      const band = Math.sin(y * 17 + warp * 5) * 0.5 + 0.5
      const fine = fbm(x * 4, y * 22, z * 4, 4)
      let c = mix([150, 98, 62], [234, 214, 178], clamp01(band * 0.75 + fine * 0.3))
      // 대적점
      const cx = 0.4
      const cy = 0.32
      const dx = (x - cx) / 0.3
      const dy = (y - cy) / 0.16
      const d = Math.hypot(dx, dy)
      if (z > 0 && d < 1.35) c = mix(c, d < 1 ? [176, 76, 50] : [236, 220, 196], d < 1 ? 1 - d * d * 0.55 : 0.35 * (1.35 - d))
      return c
    }
    case 'saturn': {
      const n = fbm(x * 2 + 4, y * 2, z * 2, 4)
      const band = Math.sin(y * 13 + n * 3) * 0.5 + 0.5
      return mix([200, 172, 122], [230, 208, 160], clamp01(band * 0.7 + n * 0.3))
    }
    case 'uranus': {
      const n = fbm(x * 2 + 9, y * 4, z * 2, 3)
      return mix([132, 188, 192], [176, 222, 222], clamp01(0.3 + n * 0.4 + (1 - Math.abs(y)) * 0.1))
    }
    case 'neptune': {
      const n = fbm(x * 2 + 13, y * 9, z * 2, 4)
      let c = mix([30, 52, 150], [62, 100, 214], clamp01(Math.sin(y * 10 + n * 2.5) * 0.35 + 0.5))
      c = mix(c, [196, 214, 250], smooth(0.66, 0.8, fbm(x * 1.5 + 3, y * 12, z * 1.5, 4)) * 0.6) // 높은 구름
      const d = Math.hypot((x + 0.3) / 0.22, (y - 0.25) / 0.12)
      if (z > 0 && d < 1) c = mix(c, [16, 26, 96], (1 - d) * 0.8) // 대흑점
      return c
    }
  }
}

// ───── 질감 → 명암 입히기
interface Base {
  alb: Uint8ClampedArray // r,g,b
  nx: Float32Array
  ny: Float32Array
  nz: Float32Array
  rr: Float32Array
}
const bases = new Map<string, Base>()

function baseOf(kind: PlanetKind | 'sun'): Base {
  const hit = bases.get(kind)
  if (hit) return hit
  const n = SIZE * SIZE
  const b: Base = { alb: new Uint8ClampedArray(n * 3), nx: new Float32Array(n), ny: new Float32Array(n), nz: new Float32Array(n), rr: new Float32Array(n) }
  for (let j = 0; j < SIZE; j++) {
    for (let i = 0; i < SIZE; i++) {
      const k = j * SIZE + i
      const x = ((i + 0.5) / SIZE) * 2 - 1
      const y = ((j + 0.5) / SIZE) * 2 - 1
      const rr = Math.hypot(x, y)
      b.rr[k] = rr
      if (rr >= 1) continue
      const z = Math.sqrt(1 - rr * rr)
      b.nx[k] = x
      b.ny[k] = y
      b.nz[k] = z
      let c: RGB
      if (kind === 'sun') {
        const g = fbm(x * 9, y * 9, z * 9, 4)
        c = mix([255, 190, 84], [255, 244, 196], clamp01(g * 1.2))
        const limb = 0.55 + 0.45 * Math.sqrt(z)
        c = [c[0] * limb, c[1] * limb * (0.85 + 0.15 * z), c[2] * limb * z]
      } else {
        c = albedo(kind, x, y, z)
      }
      b.alb[k * 3] = c[0]
      b.alb[k * 3 + 1] = c[1]
      b.alb[k * 3 + 2] = c[2]
    }
  }
  bases.set(kind, b)
  return b
}

const ATMOSPHERE: Partial<Record<PlanetKind, RGB>> = {
  earth: [120, 170, 255],
  venus: [255, 232, 180],
  uranus: [190, 240, 244],
  neptune: [120, 150, 255],
}

const sprites = new Map<string, HTMLCanvasElement>()

/** 태양 방향(lx, ly)에 맞춰 명암을 입힌 스프라이트. 방향이 조금 바뀌어도 같은 것을 재사용한다. */
function sprite(kind: PlanetKind | 'sun', lx: number, ly: number): HTMLCanvasElement {
  const bucket = Math.round(Math.atan2(ly, lx) / 0.12)
  const key = kind === 'sun' ? 'sun' : `${kind}:${bucket}`
  const hit = sprites.get(key)
  if (hit) return hit
  const b = baseOf(kind)
  const a = bucket * 0.12
  const L = [Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.5]
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const c = canvas.getContext('2d')!
  const img = c.createImageData(SIZE, SIZE)
  const atm = kind === 'sun' ? undefined : ATMOSPHERE[kind]
  for (let k = 0; k < SIZE * SIZE; k++) {
    const rr = b.rr[k]
    if (rr >= 1) continue
    let light = 1
    let rimAdd = 0
    if (kind !== 'sun') {
      const d = b.nx[k] * L[0] + b.ny[k] * L[1] + b.nz[k] * L[2]
      light = 0.04 + 0.96 * Math.min(1, Math.max(0, (d + 0.03) / 0.97) ** 0.85)
      if (atm) rimAdd = (1 - b.nz[k]) ** 2.4 * smooth(-0.2, 0.5, d) * 0.55
    }
    const o = k * 4
    for (let ch = 0; ch < 3; ch++) {
      const v = b.alb[k * 3 + ch] * light + (atm ? atm[ch] * rimAdd : 0)
      img.data[o + ch] = v
    }
    img.data[o + 3] = Math.min(1, (1 - rr) * SIZE * 0.5) * 255 // 가장자리 부드럽게
  }
  c.putImageData(img, 0, 0)
  if (sprites.size > 160) sprites.clear()
  sprites.set(key, canvas)
  return canvas
}

// ───── 토성 고리: 가는 선 여러 겹, 카시니 틈
const RING_BANDS = (() => {
  let s = 777
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const out: { k: number; w: number; a: number; c: RGB }[] = []
  for (let i = 0; i < 26; i++) {
    const k = 1.25 + i * 0.045
    if (k > 2.0 && k < 2.1) continue // 카시니 틈
    out.push({ k, w: 0.05 + rand() * 0.05, a: 0.28 + rand() * 0.5 - (k < 1.45 ? 0.2 : 0), c: mix([196, 176, 138], [226, 208, 170], rand()) })
  }
  return out
})()

function ring(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tilt: number, from: number, to: number) {
  for (const b of RING_BANDS) {
    ctx.strokeStyle = `rgba(${b.c[0] | 0},${b.c[1] | 0},${b.c[2] | 0},${Math.max(0.12, b.a)})`
    ctx.lineWidth = Math.max(0.5, r * b.w)
    ctx.beginPath()
    ctx.ellipse(x, y, r * b.k, r * b.k * 0.3, tilt, from, to)
    ctx.stroke()
  }
}

function draw(ctx: CanvasRenderingContext2D, kind: PlanetKind | 'sun', x: number, y: number, r: number, lx: number, ly: number) {
  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.globalAlpha = 1
  ctx.drawImage(sprite(kind, lx, ly), x - r, y - r, r * 2, r * 2)
  ctx.restore()
}

function moon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0.6, r), 0, TAU)
  ctx.fill()
}

export function drawPlanet(ctx: CanvasRenderingContext2D, kind: PlanetKind, x: number, y: number, r: number, lx: number, ly: number, time: number) {
  const tilt = -0.35
  if (kind === 'saturn') {
    ctx.save()
    ring(ctx, x, y, r, tilt, Math.PI, TAU) // 뒤쪽 고리
    ctx.restore()
  }
  draw(ctx, kind, x, y, r, lx, ly)
  if (kind === 'saturn') {
    ctx.save()
    ring(ctx, x, y, r, tilt, 0, Math.PI) // 앞쪽 고리가 행성을 가린다
    ctx.restore()
  }
  if (kind === 'uranus') {
    ctx.save()
    ctx.strokeStyle = 'rgba(190,225,228,0.4)'
    ctx.lineWidth = Math.max(0.5, r * 0.04)
    for (const k of [1.45, 1.6]) {
      ctx.beginPath()
      ctx.ellipse(x, y, r * k * 0.28, r * k, 0.12, 0, TAU)
      ctx.stroke()
    }
    ctx.restore()
  }
  // 위성은 아주 작은 점으로만
  if (kind === 'earth') moon(ctx, x + Math.cos(time * 0.9) * r * 2.4, y + Math.sin(time * 0.9) * r * 0.7, r * 0.25, '#a8a49c')
  if (kind === 'jupiter') {
    for (let i = 0; i < 4; i++) {
      const a = time * (1.5 - i * 0.28) + i * 1.7
      moon(ctx, x + Math.cos(a) * r * (1.6 + i * 0.45), y + Math.sin(a) * r * (1.6 + i * 0.45) * 0.22, r * 0.07, '#cfc7b8')
    }
  }
}

/** 태양: 알갱이 무늬가 있는 밝은 원과 은은한 코로나 */
export function drawSun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, time: number) {
  void time
  ctx.save()
  const corona = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 3.4)
  corona.addColorStop(0, 'rgba(255,200,110,0.32)')
  corona.addColorStop(0.4, 'rgba(240,150,70,0.09)')
  corona.addColorStop(1, 'rgba(240,150,70,0)')
  ctx.fillStyle = corona
  ctx.beginPath()
  ctx.arc(x, y, r * 3.4, 0, TAU)
  ctx.fill()
  ctx.restore()
  draw(ctx, 'sun', x, y, r, 0, 0)
}
