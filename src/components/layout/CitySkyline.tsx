import { useEffect, useRef, type RefObject } from "react"
import { cn } from "@/lib/utils"
import { CITY_ASCII_B64, CITY_COLS, CITY_ROWS } from "./citySkylineData"

// Blood-red crescent moon geometry in grid space (upper-left sky, horns pointing right)
const MOON_CX = 18.4
const MOON_CY = 11.3
const MOON_ASPECT = 0.65
const MOON_R_OUTER = 3.65
const MOON_CUT_X = 2.0
const MOON_CUT_Y = -0.25
const MOON_R_INNER = 3.22

const ASCII_RAMP = "@%#*+=:-."

type CellKind = "" | "mist" | "roof" | "edge" | "wall" | "pane" | "lit"
type FacadeKind = "curtain" | "ribbon" | "fins" | "checker" | "glass"

interface SkyTower {
  layer: 1 | 2
  x0: number
  x1: number
  topY: number
  wallTone: number
  paneTone: number
  facade: FacadeKind
  splitX?: number
  setback?: number
  penthouse?: boolean
}

const TOWERS: SkyTower[] = [
  // Layer 1: Connected midground towers anchored to the photographic skyline silhouette
  { layer: 1, x0: 0, x1: 14, topY: 16, wallTone: 0.44, paneTone: 0.64, facade: "ribbon", splitX: 9 },
  { layer: 1, x0: 14, x1: 27, topY: 20, wallTone: 0.52, paneTone: 0.72, facade: "checker" },
  { layer: 1, x0: 27, x1: 39, topY: 17, wallTone: 0.42, paneTone: 0.62, facade: "fins", splitX: 34 },
  { layer: 1, x0: 39, x1: 55, topY: 19, wallTone: 0.5, paneTone: 0.7, facade: "curtain" },
  { layer: 1, x0: 55, x1: 69, topY: 16, wallTone: 0.4, paneTone: 0.6, facade: "ribbon", splitX: 64 },
  { layer: 1, x0: 69, x1: 87, topY: 19, wallTone: 0.48, paneTone: 0.68, facade: "checker" },
  { layer: 1, x0: 87, x1: 104, topY: 17, wallTone: 0.42, paneTone: 0.64, facade: "glass", splitX: 98 },
  { layer: 1, x0: 104, x1: 119, topY: 18, wallTone: 0.45, paneTone: 0.65, facade: "fins", splitX: 113 },
  { layer: 1, x0: 119, x1: 133, topY: 16, wallTone: 0.4, paneTone: 0.62, facade: "ribbon", splitX: 128 },
  { layer: 1, x0: 133, x1: 149, topY: 14, wallTone: 0.39, paneTone: 0.6, facade: "curtain", splitX: 143 },
  { layer: 1, x0: 149, x1: 164, topY: 15, wallTone: 0.48, paneTone: 0.68, facade: "checker" },
  { layer: 1, x0: 164, x1: 181, topY: 14, wallTone: 0.41, paneTone: 0.62, facade: "fins", splitX: 174 },
  { layer: 1, x0: 181, x1: 199, topY: 16, wallTone: 0.5, paneTone: 0.7, facade: "ribbon" },
  { layer: 1, x0: 199, x1: 215, topY: 15, wallTone: 0.43, paneTone: 0.64, facade: "glass", splitX: 209 },
  { layer: 1, x0: 215, x1: 229, topY: 14, wallTone: 0.4, paneTone: 0.62, facade: "fins", splitX: 223 },

  // Layer 2: Foreground overlapping skyscrapers with 3D corner shading & filled window bays
  { layer: 2, x0: 2, x1: 12, topY: 18, wallTone: 0.25, paneTone: 0.68, facade: "curtain", splitX: 8, setback: 2 },
  { layer: 2, x0: 16, x1: 29, topY: 22, wallTone: 0.3, paneTone: 0.74, facade: "checker", splitX: 24 },
  { layer: 2, x0: 31, x1: 45, topY: 20, wallTone: 0.21, paneTone: 0.66, facade: "fins", splitX: 39, setback: 2 },
  { layer: 2, x0: 47, x1: 60, topY: 21, wallTone: 0.28, paneTone: 0.72, facade: "ribbon", splitX: 55 },
  { layer: 2, x0: 62, x1: 76, topY: 19, wallTone: 0.19, paneTone: 0.64, facade: "glass", splitX: 71, penthouse: true },
  { layer: 2, x0: 78, x1: 92, topY: 22, wallTone: 0.27, paneTone: 0.7, facade: "curtain", splitX: 87 },
  { layer: 2, x0: 94, x1: 107, topY: 20, wallTone: 0.22, paneTone: 0.66, facade: "fins", splitX: 102, setback: 2 },
  { layer: 2, x0: 107, x1: 121, topY: 19, wallTone: 0.19, paneTone: 0.64, facade: "glass", splitX: 115 },
  { layer: 2, x0: 121, x1: 136, topY: 18, wallTone: 0.24, paneTone: 0.68, facade: "ribbon", splitX: 130, setback: 2 },
  { layer: 2, x0: 138, x1: 151, topY: 17, wallTone: 0.28, paneTone: 0.72, facade: "curtain", splitX: 146, penthouse: true },
  { layer: 2, x0: 153, x1: 167, topY: 19, wallTone: 0.21, paneTone: 0.66, facade: "fins", splitX: 161, setback: 2 },
  { layer: 2, x0: 169, x1: 184, topY: 17, wallTone: 0.25, paneTone: 0.7, facade: "glass", splitX: 178, penthouse: true },
  { layer: 2, x0: 186, x1: 201, topY: 20, wallTone: 0.23, paneTone: 0.68, facade: "checker", splitX: 195 },
  { layer: 2, x0: 203, x1: 217, topY: 18, wallTone: 0.26, paneTone: 0.72, facade: "ribbon", splitX: 211, setback: 2 },
  { layer: 2, x0: 217, x1: 229, topY: 16, wallTone: 0.19, paneTone: 0.64, facade: "fins", splitX: 224, setback: 2 },
]

function cellHash(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return h - Math.floor(h)
}

function toneChar(v: number): string {
  const c = Math.max(0, Math.min(0.999, v))
  return ASCII_RAMP[Math.floor(c * ASCII_RAMP.length)]
}

function decodeBase64Bytes(b64: string): Uint8Array {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i)
  }
  return bytes
}

interface CitySceneMaps {
  cityChar: string[]
  cityLayer: Int8Array
  cityKind: CellKind[]
  cityLum: Float32Array
  moonBodyChar: string[]
  moonBodyShade: Float32Array
  moonSkyChar: string[]
  moonSkyShine: Float32Array
  moonEdgeGlow: Float32Array
  moonSpillGlow: Float32Array
}

function buildCityScene(): CitySceneMaps {
  const total = CITY_COLS * CITY_ROWS
  const lumBytes = decodeBase64Bytes(CITY_ASCII_B64)
  const cityChar = new Array<string>(total).fill(" ")
  const cityLayer = new Int8Array(total).fill(-1)
  const cityKind = new Array<CellKind>(total).fill("")
  const cityLum = new Float32Array(total)

  // 1. Seed atmospheric layer 0 directly from the photographic skyline (silhouette + central spire)
  for (let i = 0; i < total; i++) {
    const v = lumBytes[i]
    if (v >= 255) continue
    const norm = Math.max(0.45, v / 254)
    cityLayer[i] = 0
    cityChar[i] = toneChar(norm)
    cityKind[i] = "mist"
    cityLum[i] = 1 - norm * 0.5
  }

  // 2. Layer 1 & 2 connected filled skyscrapers with 3D facade shading and tonal window grids
  for (const t of TOWERS) {
    for (let y = t.topY; y < CITY_ROWS; y++) {
      const ry = y - t.topY
      let lx0 = t.x0
      let lx1 = t.x1
      if (t.setback && ry < t.setback) {
        lx0 += 2
        lx1 -= 2
      }
      for (let x = lx0; x <= lx1; x++) {
        if (x < 0 || x >= CITY_COLS) continue
        const idx = y * CITY_COLS + x
        const rx = x - lx0
        const isLeft = x === lx0
        const isRight = x === lx1
        const isRoof =
          y === t.topY ||
          (t.setback !== undefined &&
            ry === t.setback &&
            (x < t.x0 + 2 || x > t.x1 - 2))
        const isSide = t.splitX !== undefined && x >= t.splitX

        if (isRoof) {
          cityLayer[idx] = t.layer
          cityKind[idx] = "roof"
          cityLum[idx] = t.layer === 2 ? 0.85 : 0.58
          if (t.layer === 2) {
            cityChar[idx] = isLeft || isRight ? "+" : "="
          } else {
            cityChar[idx] =
              isLeft || isRight ? ":" : cellHash(x, y) > 0.35 ? "=" : ":"
          }
          continue
        }

        if (isLeft || isRight || (t.splitX !== undefined && x === t.splitX)) {
          cityLayer[idx] = t.layer
          cityKind[idx] = "edge"
          cityLum[idx] = t.layer === 2 ? 0.78 : 0.52
          cityChar[idx] = t.layer === 2 ? "|" : ":"
          continue
        }

        let isWin = false
        if (t.facade === "curtain") isWin = ry % 2 === 1 && rx % 2 === 1
        else if (t.facade === "ribbon") isWin = ry % 2 === 1
        else if (t.facade === "fins") isWin = rx % 2 === 1 && ry % 3 !== 0
        else if (t.facade === "checker") isWin = (ry + rx) % 2 === 0
        else if (t.facade === "glass") isWin = ry % 2 === 1 && rx % 3 !== 0

        const rnd = cellHash(x, y)
        const depthDarken = ((y - t.topY) / CITY_ROWS) * 0.1
        const sideBias = isSide ? -0.1 : 0.04

        cityLayer[idx] = t.layer
        if (isWin) {
          const cluster = cellHash(Math.floor(x / 3), y)
          if (cluster > 0.66 || rnd > 0.84) {
            const tone = 0.05 + rnd * 0.12
            cityChar[idx] = toneChar(tone)
            cityKind[idx] = "lit"
            cityLum[idx] = 0.86 + rnd * 0.14
          } else {
            const tone =
              t.paneTone + (isSide ? -0.06 : 0.04) + (rnd - 0.5) * 0.08
            cityChar[idx] = toneChar(tone)
            cityKind[idx] = "pane"
            cityLum[idx] = 0.32 + (1 - Math.min(1, tone)) * 0.18
          }
        } else {
          const tone = t.wallTone + sideBias - depthDarken + (rnd - 0.5) * 0.08
          cityChar[idx] = toneChar(tone)
          cityKind[idx] = "wall"
          cityLum[idx] = t.layer === 2 ? 0.66 : 0.48
        }
      }
    }

    if (t.penthouse && t.topY > 0) {
      const px0 = t.x0 + 3
      const px1 = t.x1 - 3
      const py = t.topY - 1
      for (let x = px0; x <= px1; x++) {
        if (x < 0 || x >= CITY_COLS) continue
        const idx = py * CITY_COLS + x
        cityLayer[idx] = t.layer
        cityKind[idx] = "roof"
        cityLum[idx] = 0.72
        cityChar[idx] = x === px0 || x === px1 ? ":" : "="
      }
    }
  }

  const isRayClearToMoon = (sx: number, sy: number): boolean => {
    const steps = Math.max(Math.abs(MOON_CX - sx), Math.abs(MOON_CY - sy))
    const stepCount = Math.max(1, Math.ceil(steps * 1.6))
    for (let i = 1; i < stepCount; i++) {
      const t = i / stepCount
      const rx = Math.round(sx + (MOON_CX - sx) * t)
      const ry = Math.round(sy + (MOON_CY - sy) * t)
      if (rx === sx && ry === sy) continue
      if (rx >= 0 && rx < CITY_COLS && ry >= 0 && ry < CITY_ROWS) {
        if (cityLayer[ry * CITY_COLS + rx] >= 0) {
          return false
        }
      }
    }
    return true
  }

  // 3. Crescent moon body + subtle sky moonshine
  const moonBodyChar = new Array<string>(total).fill("")
  const moonBodyShade = new Float32Array(total)
  const moonSkyChar = new Array<string>(total).fill("")
  const moonSkyShine = new Float32Array(total)
  const moonEdgeGlow = new Float32Array(total)
  const moonSpillGlow = new Float32Array(total)

  for (let y = 0; y < CITY_ROWS; y++) {
    for (let x = 0; x < CITY_COLS; x++) {
      const idx = y * CITY_COLS + x
      if (cityLayer[idx] >= 0) continue

      const dx = (x - MOON_CX) * MOON_ASPECT
      const dy = y - MOON_CY
      const dOut = Math.hypot(dx, dy)
      const dIn = Math.hypot(dx - MOON_CUT_X, dy - MOON_CUT_Y)

      if (dOut <= MOON_R_OUTER && dIn > MOON_R_INNER) {
        const edgeOut = MOON_R_OUTER - dOut
        const edgeIn = dIn - MOON_R_INNER
        const thickness = Math.min(edgeOut, edgeIn)
        const crater = cellHash(x * 0.72, y * 0.72)

        if (thickness < 0.22) {
          moonBodyChar[idx] = "+"
          moonBodyShade[idx] = 0.74
        } else if (edgeOut < 0.72 && edgeIn > 0.34) {
          moonBodyChar[idx] = edgeOut < 0.38 ? "@" : "%"
          moonBodyShade[idx] = 0.98
        } else if (edgeIn <= 0.34) {
          moonBodyChar[idx] = crater > 0.45 ? "*" : "#"
          moonBodyShade[idx] = 0.62
        } else if (crater > 0.55) {
          moonBodyChar[idx] = "@"
          moonBodyShade[idx] = 0.9
        } else {
          moonBodyChar[idx] = "%"
          moonBodyShade[idx] = 0.78
        }
        continue
      }

      if (
        dOut <= MOON_R_OUTER + 0.35 &&
        dIn > MOON_R_INNER - 0.1 &&
        dx > 0.05 &&
        Math.abs(dy) > MOON_R_OUTER * 0.66
      ) {
        moonBodyChar[idx] = "-"
        moonBodyShade[idx] = 0.68
        continue
      }

      if (dOut > 16) continue
      const outerArcBias = Math.max(
        0.15,
        (-dx * 0.62 + dy * 0.78) / (dOut + 1e-6)
      )
      const halo =
        Math.max(0, 1 - Math.max(0, dOut - MOON_R_OUTER) / 4.4) *
        (0.28 + 0.72 * outerArcBias)
      const beamAlign = Math.max(0, (dx * 0.22 + dy * 0.97) / (dOut + 1e-6))
      const beam =
        Math.max(0, 1 - Math.max(0, dOut - MOON_R_OUTER) / 11.5) *
        Math.pow(beamAlign, 2.1)
      const shine = Math.max(halo * 0.72, beam * 0.64)
      const h = cellHash(x, y)

      if (shine > 0.36) {
        moonSkyChar[idx] = h > 0.4 ? ":" : "."
        moonSkyShine[idx] = shine
      } else if (shine > 0.16 && h > 0.38) {
        moonSkyChar[idx] = "."
        moonSkyShine[idx] = shine
      } else if (shine > 0.08 && h > 0.74) {
        moonSkyChar[idx] = "·"
        moonSkyShine[idx] = shine * 0.85
      }
    }
  }

  // 4. Ray-cast exposed rooftops & building walls touched by moonshine
  for (let y = 0; y < CITY_ROWS; y++) {
    for (let x = 0; x < CITY_COLS; x++) {
      const idx = y * CITY_COLS + x
      if (cityLayer[idx] < 0) continue

      const dx = (x - MOON_CX) * MOON_ASPECT
      const dy = y - MOON_CY
      const d = Math.hypot(dx, dy)
      if (d > 46) continue

      let score = 0
      if (
        y > 0 &&
        cityLayer[(y - 1) * CITY_COLS + x] < 0 &&
        isRayClearToMoon(x, y - 1)
      ) {
        score = Math.max(score, Math.max(0.32, -dy / (d + 1e-6)))
      }
      if (
        x > MOON_CX &&
        x > 0 &&
        cityLayer[y * CITY_COLS + (x - 1)] < 0 &&
        isRayClearToMoon(x - 1, y)
      ) {
        score = Math.max(score, Math.max(0.38, dx / (d + 1e-6)))
      }
      if (
        x < MOON_CX &&
        x + 1 < CITY_COLS &&
        cityLayer[y * CITY_COLS + (x + 1)] < 0 &&
        isRayClearToMoon(x + 1, y)
      ) {
        score = Math.max(score, Math.max(0.38, -dx / (d + 1e-6)))
      }

      if (score > 0) {
        const falloff = Math.pow(Math.max(0, 1 - d / 46), 1.02)
        moonEdgeGlow[idx] = Math.min(1, (0.52 + 0.48 * score) * falloff * 1.3)
      }
    }
  }

  // 5. Soft 1-cell inward bleed along lit rooflines & outer walls
  for (let y = 0; y < CITY_ROWS; y++) {
    for (let x = 0; x < CITY_COLS; x++) {
      const idx = y * CITY_COLS + x
      if (cityLayer[idx] < 0 || moonEdgeGlow[idx] > 0.25) continue

      let spill = 0
      if (y > 0) spill = Math.max(spill, moonEdgeGlow[(y - 1) * CITY_COLS + x] * 0.52)
      if (x > 0) spill = Math.max(spill, moonEdgeGlow[y * CITY_COLS + (x - 1)] * 0.45)
      if (x + 1 < CITY_COLS) {
        spill = Math.max(spill, moonEdgeGlow[y * CITY_COLS + (x + 1)] * 0.45)
      }
      if (spill > 0.16) {
        moonSpillGlow[idx] = spill
      }
    }
  }

  return {
    cityChar,
    cityLayer,
    cityKind,
    cityLum,
    moonBodyChar,
    moonBodyShade,
    moonSkyChar,
    moonSkyShine,
    moonEdgeGlow,
    moonSpillGlow,
  }
}

const SCENE = buildCityScene()

interface CitySkylineProps {
  pointerRef: RefObject<{ x: number; y: number } | null>
  className?: string
}

export function CitySkyline({ pointerRef, className }: CitySkylineProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let isDark = document.documentElement.classList.contains("dark")
    let isVisible = true
    let rafId = 0

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    )
    let reduceMotion = reducedMotionQuery.matches

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
    }

    const draw = (timeMs: number) => {
      if (width <= 0 || height <= 0) return

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Tightly packed monospace grid matching the original 230x40 atmospheric footprint
      const isNarrow = width < 640
      const naturalCharW = Math.max(5.2, width / CITY_COLS)
      const naturalCharH = Math.max(7.6, naturalCharW * 1.52)
      const charH = Math.min(naturalCharH, Math.max(5.4, height / 32))
      const charW = isNarrow ? charH / 1.52 : naturalCharW
      const fontSize = Math.max(isNarrow ? 6 : 7, Math.round(charH * 1.06))

      const visibleCols = Math.min(CITY_COLS, Math.ceil(width / charW) + 1)
      const centerCol = Math.floor(CITY_COLS * 0.56)
      const colStart = isNarrow
        ? 0
        : visibleCols >= CITY_COLS
          ? 0
          : Math.max(
              0,
              Math.min(
                CITY_COLS - visibleCols,
                centerCol - Math.floor(visibleCols / 2)
              )
            )
      const colEnd = Math.min(CITY_COLS, colStart + visibleCols)

      const visibleRows = Math.min(CITY_ROWS, Math.ceil(height / charH) + 1)
      const rowStart = isNarrow
        ? Math.min(4, Math.max(0, CITY_ROWS - visibleRows))
        : Math.max(0, CITY_ROWS - visibleRows)
      const xOffset = (width - (colEnd - colStart) * charW) / 2
      const yOffset = isNarrow
        ? 0
        : height - (CITY_ROWS - rowStart) * charH

      const tSec = reduceMotion ? 0 : timeMs * 0.001
      const ptr = pointerRef.current

      ctx.font = `500 ${fontSize}px "Google Sans Code Variable", "Google Sans Code", ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      const inkRgb: [number, number, number] = isDark
        ? [255, 255, 255]
        : [0, 0, 0]
      const accentRgb: [number, number, number] = isDark
        ? [248, 113, 113]
        : [220, 38, 38]
      const bloodDarkRgb: [number, number, number] = isDark
        ? [142, 16, 26]
        : [135, 14, 24]
      const bloodBrightRgb: [number, number, number] = isDark
        ? [230, 36, 46]
        : [208, 26, 36]

      for (let y = rowStart; y < CITY_ROWS; y++) {
        const cy = yOffset + (y - rowStart) * charH + charH * 0.5

        for (let x = colStart; x < colEnd; x++) {
          const gridIdx = y * CITY_COLS + x
          const layer = SCENE.cityLayer[gridIdx]
          const cx = xOffset + (x - colStart) * charW + charW * 0.5
          const seed = cellHash(x, y)

          let hoverBoost = 0
          if (ptr && !reduceMotion) {
            const dx = cx - ptr.x
            const dy = cy - ptr.y
            const distSq = dx * dx + dy * dy
            if (distSq < 7500) {
              hoverBoost = 1 - distSq / 7500
            }
          }

          if (layer < 0) {
            const moonCh = SCENE.moonBodyChar[gridIdx]
            if (moonCh) {
              const shade = SCENE.moonBodyShade[gridIdx]
              const pulse = reduceMotion
                ? 0
                : Math.sin(tSec * 1.1 + seed * 6) * 0.04
              const mix = Math.min(1, Math.max(0, shade + hoverBoost * 0.2 + pulse))
              const mr = Math.round(
                bloodDarkRgb[0] + (bloodBrightRgb[0] - bloodDarkRgb[0]) * mix
              )
              const mg = Math.round(
                bloodDarkRgb[1] + (bloodBrightRgb[1] - bloodDarkRgb[1]) * mix
              )
              const mb = Math.round(
                bloodDarkRgb[2] + (bloodBrightRgb[2] - bloodDarkRgb[2]) * mix
              )
              const alpha = Math.min(0.98, 0.72 + shade * 0.24 + hoverBoost * 0.1)
              ctx.fillStyle = `rgba(${mr}, ${mg}, ${mb}, ${alpha.toFixed(2)})`
              ctx.fillText(moonCh, cx, cy)
              continue
            }

            const shine = SCENE.moonSkyShine[gridIdx]
            if (shine > 0) {
              const drift = reduceMotion
                ? 1
                : 0.8 + 0.2 * Math.sin(tSec * 1.2 + seed * 19)
              const baseShineAlpha = isDark
                ? 0.07 + shine * 0.34
                : 0.06 + shine * 0.24
              const alpha = Math.min(
                0.55,
                baseShineAlpha * drift + hoverBoost * 0.16
              )
              ctx.fillStyle = `rgba(${bloodBrightRgb[0]}, ${bloodBrightRgb[1]}, ${bloodBrightRgb[2]}, ${alpha.toFixed(2)})`
              ctx.fillText(SCENE.moonSkyChar[gridIdx], cx, cy)
            }
            continue
          }

          const ch = SCENE.cityChar[gridIdx]
          if (ch === " ") continue

          const kind = SCENE.cityKind[gridIdx]
          const lum = SCENE.cityLum[gridIdx]

          let baseAlpha = isDark ? 0.25 + lum * 0.45 : 0.32 + lum * 0.45
          if (layer === 0) {
            baseAlpha = isDark ? 0.22 + lum * 0.24 : 0.28 + lum * 0.24
          } else if (layer === 1) {
            baseAlpha =
              kind === "pane"
                ? isDark
                  ? 0.24
                  : 0.3
                : isDark
                  ? 0.32 + lum * 0.34
                  : 0.38 + lum * 0.32
          } else {
            if (kind === "roof" || kind === "edge") {
              baseAlpha = isDark ? 0.82 : 0.86
            } else if (kind === "lit") {
              baseAlpha = isDark ? 0.84 : 0.88
            } else if (kind === "pane") {
              baseAlpha = isDark ? 0.26 : 0.32
            } else {
              baseAlpha = isDark ? 0.56 + lum * 0.14 : 0.62 + lum * 0.14
            }
          }

          let shimmer = 0
          const isShimmerWin = kind === "lit" && seed > 0.86
          if (!reduceMotion && isShimmerWin) {
            shimmer = Math.sin(tSec * (1.0 + seed) + seed * 24)
            baseAlpha = Math.max(0.32, Math.min(0.94, baseAlpha + shimmer * 0.18))
          }

          const isRedWin = kind === "lit" && layer === 2 && seed > 0.89
          const windowTint = isRedWin ? 0.68 + (shimmer + 1) * 0.12 : 0

          const edgeRim = SCENE.moonEdgeGlow[gridIdx]
          const edgeSpill = SCENE.moonSpillGlow[gridIdx] * 0.55
          const moonMix = Math.max(edgeRim, edgeSpill)

          const isHoverAccent = hoverBoost > 0.35 && seed > 0.55
          const targetRed = moonMix > 0.18 ? bloodBrightRgb : accentRgb
          const redMix = isHoverAccent
            ? 1
            : Math.min(1, Math.max(windowTint, moonMix))

          const r = Math.round(inkRgb[0] + (targetRed[0] - inkRgb[0]) * redMix)
          const g = Math.round(inkRgb[1] + (targetRed[1] - inkRgb[1]) * redMix)
          const b = Math.round(inkRgb[2] + (targetRed[2] - inkRgb[2]) * redMix)

          const alpha = isHoverAccent
            ? Math.min(0.96, baseAlpha + hoverBoost * 0.25)
            : Math.min(
                0.98,
                baseAlpha + edgeRim * 0.26 + edgeSpill * 0.1 + hoverBoost * 0.16
              )

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`
          ctx.fillText(ch, cx, cy)
        }
      }
    }

    const scheduleFrame = () => {
      cancelAnimationFrame(rafId)
      if (!isVisible || document.hidden) return
      if (reduceMotion) {
        draw(0)
        return
      }
      const tick = (now: number) => {
        draw(now)
        if (isVisible && !document.hidden && !reduceMotion) {
          rafId = requestAnimationFrame(tick)
        }
      }
      rafId = requestAnimationFrame(tick)
    }

    resize()
    scheduleFrame()

    const ro = new ResizeObserver(() => {
      resize()
      draw(performance.now())
    })
    ro.observe(canvas)

    const mo = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark")
      if (nextDark !== isDark) {
        isDark = nextDark
        draw(performance.now())
      }
    })
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (isVisible) {
          scheduleFrame()
        } else {
          cancelAnimationFrame(rafId)
        }
      },
      { threshold: 0.01 }
    )
    io.observe(canvas)

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId)
      } else {
        scheduleFrame()
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange)

    const onMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches
      scheduleFrame()
    }
    reducedMotionQuery.addEventListener("change", onMotionChange)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      mo.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", onVisibilityChange)
      reducedMotionQuery.removeEventListener("change", onMotionChange)
    }
  }, [pointerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("block h-48 w-full sm:h-56 lg:h-68", className)}
    />
  )
}
