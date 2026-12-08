// 출석 별자리: 출석할 때마다 별이 하나씩 떠서 1년에 왕관, 2년에 트로피, 3년에 롱소드 모양이 완성된다.
// 연속으로 출석하지 않아도 되고, 출석한 날 수만 센다.
// 디자인: 금박 입힌 별자리. 윤곽선과 안쪽 무늬를 별로 이어 그리고, 보석 자리는 더 큰 별로 반짝이게 한다.
// 안쪽은 출석한 만큼 아래에서부터 금박이 차오른다(Constellation.tsx).

/** 모양 하나를 채우는 데 필요한 출석 일수 */
export const DAYS_PER_SHAPE = 365

type Pt = [number, number] // -1~1 좌표, 아래가 +

interface Poly {
  pts: Pt[]
  /** 보석: 이 선에 놓이는 별은 더 크게 반짝인다 */
  gem?: boolean
}

export interface TrophyShape {
  key: 'crown' | 'trophy' | 'sword'
  name: string
  /** 이어서 그리는 선들. 선 하나가 끝나면 다음 선으로 건너뛴다 */
  polys: Poly[]
  /** 안쪽을 금박으로 채울 면 */
  fill: Pt[][]
}

const circle = (cx: number, cy: number, r: number, n = 14): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r] as Pt)

const star5 = (cx: number, cy: number, ro: number, ri: number): Pt[] => {
  const out: Pt[] = []
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? ri : ro
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  return out
}

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y] as Pt)

// ───── 왕관: 다섯 봉우리, 봉우리마다 보석, 띠에 보석 줄, 안쪽 갈비선
const CROWN_SILHOUETTE: Pt[] = [
  [-1, 0.64], [-1, -0.35], [-0.75, 0.02], [-0.5, -0.6], [-0.25, -0.08], [0, -0.86], [0.25, -0.08], [0.5, -0.6], [0.75, 0.02], [1, -0.35], [1, 0.64], [-1, 0.64],
]

// ───── 트로피: 컵, 양쪽 손잡이, 별 무늬, 받침
const TROPHY_BODY: Pt[] = [
  [-0.6, -0.78], [0.6, -0.78], [0.56, -0.35], [0.38, -0.05], [0.14, 0.12], [0.12, 0.3], [0.12, 0.5], [0.4, 0.58], [0.4, 0.7], [0.55, 0.7], [0.55, 0.9],
  [-0.55, 0.9], [-0.55, 0.7], [-0.4, 0.7], [-0.4, 0.58], [-0.12, 0.5], [-0.12, 0.3], [-0.14, 0.12], [-0.38, -0.05], [-0.56, -0.35], [-0.6, -0.78],
]
const TROPHY_HANDLE_L: Pt[] = [[-0.58, -0.68], [-0.8, -0.72], [-0.97, -0.58], [-0.98, -0.34], [-0.82, -0.14], [-0.5, -0.12]]

// 롱소드의 날밑: 가운데가 아래로 처지고 양끝이 위로 말린 모양
const GUARD: Pt[] = [
  [0, 0.5], [-0.12, 0.47], [-0.24, 0.4], [-0.3, 0.3], [-0.22, 0.36], [-0.1, 0.38], [-0.11, 0.35],
  [0.11, 0.35], [0.1, 0.38], [0.22, 0.36], [0.3, 0.3], [0.24, 0.4], [0.12, 0.47], [0, 0.5],
]

export const TROPHIES: TrophyShape[] = [
  {
    key: 'crown',
    name: '왕관',
    polys: [
      { pts: CROWN_SILHOUETTE },
      // 띠의 윗선
      { pts: [[-1, 0.3], [1, 0.3]] },
      // 안쪽 갈비선
      { pts: [[-0.5, -0.45], [-0.5, 0.3]] },
      { pts: [[0, -0.68], [0, 0.3]] },
      { pts: [[0.5, -0.45], [0.5, 0.3]] },
      // 안쪽 반원 장식
      { pts: Array.from({ length: 9 }, (_, i) => [-0.75 + (i / 8) * 0.5, 0.3 - Math.sin((i / 8) * Math.PI) * 0.2] as Pt) },
      { pts: Array.from({ length: 9 }, (_, i) => [0.25 + (i / 8) * 0.5, 0.3 - Math.sin((i / 8) * Math.PI) * 0.2] as Pt) },
      // 봉우리 끝 보석
      ...[[-1, -0.48], [-0.5, -0.73], [0, -1], [0.5, -0.73], [1, -0.48]].map(([x, y]) => ({ pts: circle(x, y, 0.075, 10), gem: true })),
      // 띠의 보석 줄
      ...[-0.75, -0.25, 0.25, 0.75].map((x) => ({ pts: circle(x, 0.47, 0.07, 10), gem: true })),
      { pts: circle(0, 0.47, 0.11, 12), gem: true },
    ],
    fill: [CROWN_SILHOUETTE],
  },
  {
    key: 'trophy',
    name: '트로피',
    polys: [
      { pts: TROPHY_BODY },
      // 윗테두리
      { pts: [[-0.66, -0.9], [0.66, -0.9], [0.66, -0.78], [-0.66, -0.78], [-0.66, -0.9]] },
      // 손잡이
      { pts: TROPHY_HANDLE_L },
      { pts: mirror(TROPHY_HANDLE_L) },
      // 컵의 빛 줄기
      { pts: [[-0.42, -0.68], [-0.4, -0.32], [-0.24, -0.06]] },
      // 가슴의 별 무늬
      { pts: star5(0, -0.4, 0.22, 0.09), gem: true },
      // 줄기의 마디
      { pts: circle(0, 0.4, 0.1, 10), gem: true },
      // 받침 이름표
      { pts: [[-0.3, 0.76], [0.3, 0.76], [0.3, 0.84], [-0.3, 0.84], [-0.3, 0.76]] },
      // 월계수 잎 (컵 아래 양쪽)
      { pts: [[-0.5, -0.12], [-0.42, 0.0], [-0.3, 0.08]] },
      { pts: [[0.5, -0.12], [0.42, 0.0], [0.3, 0.08]] },
    ],
    fill: [TROPHY_BODY, [[-0.66, -0.9], [0.66, -0.9], [0.66, -0.78], [-0.66, -0.78]]],
  },
  {
    key: 'sword',
    name: '롱소드',
    polys: [
      // 칼날: 뾰족한 끝에서 아래로
      { pts: [[0, -1], [0.11, -0.82], [0.11, 0.35], [-0.11, 0.35], [-0.11, -0.82], [0, -1]] },
      // 칼날 가운데 홈과 양옆 날
      { pts: [[0, -0.8], [0, 0.3]] },
      // 날밑: 작고 끝이 위로 말린 곡선 받침
      { pts: GUARD },
      { pts: circle(-0.3, 0.29, 0.03, 6), gem: true },
      { pts: circle(0.3, 0.29, 0.03, 6), gem: true },
      { pts: circle(0, 0.43, 0.035, 8), gem: true },
      // 손잡이: 가늘고 마름모로 감은 줄
      { pts: [[-0.045, 0.5], [-0.035, 0.8], [0.035, 0.8], [0.045, 0.5]] },
      { pts: [[-0.04, 0.54], [0.04, 0.61]] },
      { pts: [[0.04, 0.54], [-0.04, 0.61]] },
      { pts: [[-0.037, 0.65], [0.037, 0.72]] },
      { pts: [[0.037, 0.65], [-0.037, 0.72]] },
      // 손잡이 끝 보석
      { pts: circle(0, 0.88, 0.08, 12), gem: true },
    ],
    fill: [
      [[0, -1], [0.11, -0.82], [0.11, 0.35], [-0.11, 0.35], [-0.11, -0.82]],
      GUARD,
      [[-0.045, 0.5], [-0.035, 0.8], [0.035, 0.8], [0.045, 0.5]],
      circle(0, 0.88, 0.08, 12),
    ],
  },
]

export interface ShapePoint {
  u: number
  v: number
  /** 새 선이 시작되는 점: 앞 점과 이어 그리지 않는다 */
  brk: boolean
  gem: boolean
}

const cache = new Map<string, ShapePoint[]>()

/** 윤곽선과 무늬를 따라 365개의 점을 같은 간격으로 찍는다. 출석 하루 = 점 하나. */
export function shapePoints(shape: TrophyShape, n = DAYS_PER_SHAPE): ShapePoint[] {
  const hit = cache.get(shape.key)
  if (hit) return hit
  const lens = shape.polys.map(({ pts }) => pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0))
  const total = lens.reduce((a, b) => a + b, 0)
  const out: ShapePoint[] = []
  let lastPoly = -1
  for (let k = 0; k < n; k++) {
    let d = ((k + 0.5) / n) * total
    let pi = 0
    while (pi < lens.length - 1 && d > lens[pi]) {
      d -= lens[pi]
      pi++
    }
    const { pts, gem } = shape.polys[pi]
    let seg = 0
    let segLen = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])
    while (seg < pts.length - 2 && d > segLen) {
      d -= segLen
      seg++
      segLen = Math.hypot(pts[seg + 1][0] - pts[seg][0], pts[seg + 1][1] - pts[seg][1])
    }
    const t = segLen ? Math.min(1, d / segLen) : 0
    const a = pts[seg]
    const b = pts[seg + 1]
    out.push({ u: a[0] + (b[0] - a[0]) * t, v: a[1] + (b[1] - a[1]) * t, brk: pi !== lastPoly, gem: !!gem })
    lastPoly = pi
  }
  cache.set(shape.key, out)
  return out
}
