import {
  beat,
  DRAFT_BEAT,
  DRAFT_FILL_MUTED,
  DRAFT_FILL_PANEL,
  DRAFT_FILL_SOLID,
  DRAFT_LABEL_BEAT,
  DRAFT_SCAFFOLD_FADE,
  DRAFT_TEXT_SOFT,
  DraftSurface,
  draftTheme,
  GripFrame,
  MeasureH,
  MeasureNote,
  MeasureV,
  squircleRectPath,
  stampBeat,
} from "./DraftPrimitives"

/* -------------------------------------------------------------------------- */
/* Kbd                                                                        */
/* -------------------------------------------------------------------------- */

export function KbdBlueprint() {
  const theme = draftTheme
  const k1x = 64
  const k2x = 122
  const ky = 54
  const kw = 34
  const kh = 32
  const kr = 9

  return (
    <DraftSurface>
      {/* Keycap 1: Ctrl */}
      <path
        d={squircleRectPath(k1x, ky, kw, kh, kr)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <text
        x={k1x + kw / 2}
        y={ky + 20}
        textAnchor="middle"
        fontSize={10}
        fontWeight={500}
        fontFamily="var(--font-mono)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Ctrl
      </text>

      {/* Plus separator */}
      <text
        x={110}
        y={ky + 19}
        textAnchor="middle"
        fontSize={9}
        fontFamily="var(--font-mono)"
        fill="var(--bp-accent, var(--color-accent))"
        opacity={0.8}
        className="fade-note"
        style={beat(DRAFT_BEAT.anatomy)}
      >
        +
      </text>

      {/* Keycap 2: D */}
      <path
        d={squircleRectPath(k2x, ky, kw, kh, kr)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <text
        x={k2x + kw / 2}
        y={ky + 20}
        textAnchor="middle"
        fontSize={11}
        fontWeight={500}
        fontFamily="var(--font-mono)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        D
      </text>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={k1x} y={ky} w={kw} h={kh} style={beat(DRAFT_BEAT.handle)} />
        <MeasureH
          x1={k1x}
          x2={k2x + kw}
          y={ky - 12}
          label="squircle r9 · shortcut"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={k1x - 12}
          y1={ky}
          y2={ky + kh}
          label="32"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={110}
          y={ky + kh + 20}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          squircle display · group
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* Card Field                                                                 */
/* -------------------------------------------------------------------------- */

export function CardFieldBlueprint() {
  const theme = draftTheme
  const x = 32
  const y = 22
  const w = 156
  const h = 88

  return (
    <DraftSurface>
      {/* Outer checkout card */}
      <path
        d={squircleRectPath(x, y, w, h, 14)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />

      {/* Card header + Use test card */}
      <text
        x={x + 12}
        y={y + 15}
        fontSize={6.5}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="currentColor"
        opacity={0.8}
      >
        Card
      </text>
      <text
        x={x + w - 12}
        y={y + 15}
        textAnchor="end"
        fontSize={5.5}
        fontFamily="var(--font-sans)"
        fill="var(--bp-accent, var(--color-accent))"
        opacity={0.85}
      >
        Use test card
      </text>

      {/* Single-row card input */}
      <path
        d={squircleRectPath(x + 11, y + 23, w - 22, 23, 7)}
        strokeWidth={0.95}
        className="fill-transparent stroke-current opacity-65"
      />
      {/* Brand badge */}
      <path
        d={squircleRectPath(x + 16, y + 29.5, 16, 10, 2.5)}
        className="fill-current opacity-20"
      />
      {/* Last 4 + MM/YY + CVC */}
      <text
        x={x + 37}
        y={y + 36.5}
        fontSize={6.5}
        fontFamily="var(--font-mono)"
        fill="currentColor"
        opacity={0.9}
      >
        4242
      </text>
      <text
        x={x + 88}
        y={y + 36.5}
        fontSize={6}
        fontFamily="var(--font-mono)"
        fill="var(--bp-accent, var(--color-accent))"
        opacity={0.85}
      >
        MM/YY
      </text>
      <text
        x={x + 118}
        y={y + 36.5}
        fontSize={6}
        fontFamily="var(--font-mono)"
        fill="currentColor"
        opacity={0.5}
      >
        CVC
      </text>

      {/* Encrypted hint */}
      <rect
        x={x + 12}
        y={y + 52}
        width={58}
        height={3}
        rx={1.5}
        fill="currentColor"
        opacity={0.28}
      />

      {/* Pay button */}
      <path
        d={squircleRectPath(x + 11, y + 61, w - 22, 17, 6)}
        strokeWidth={0.9}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`fade-note ${DRAFT_FILL_SOLID}`}
      />
      <text
        x={x + w / 2}
        y={y + 71.8}
        textAnchor="middle"
        fontSize={6.2}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg)`}
      >
        Pay $48.00
      </text>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={x} y={y} w={w} h={h} style={beat(DRAFT_BEAT.handle)} />
        <MeasureNote
          x={110}
          y={y + h + 18}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          luhn collapse · mm/yy · cvc
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* Flip Clock                                                                 */
/* -------------------------------------------------------------------------- */

export function FlipClockBlueprint() {
  const theme = draftTheme
  const tileW = 62
  const tileH = 68
  const gap = 10
  const leftX = (220 - (tileW * 2 + gap)) / 2
  const rightX = leftX + tileW + gap
  const tileY = 24

  return (
    <DraftSurface>
      {/* Left tile */}
      <path
        d={squircleRectPath(leftX, tileY, tileW, tileH, 12)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <text
        x={leftX + 8}
        y={tileY + 12}
        fontSize={5.5}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="currentColor"
        opacity={0.45}
      >
        MIN
      </text>
      <text
        x={leftX + tileW / 2}
        y={tileY + 46}
        textAnchor="middle"
        fontSize={28}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        05
      </text>
      <line
        x1={leftX + 1}
        y1={tileY + tileH / 2}
        x2={leftX + tileW - 1}
        y2={tileY + tileH / 2}
        stroke="var(--color-bg)"
        strokeWidth={1.6}
      />

      {/* Right tile */}
      <path
        d={squircleRectPath(rightX, tileY, tileW, tileH, 12)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <text
        x={rightX + 8}
        y={tileY + 12}
        fontSize={5.5}
        fontWeight={600}
        fontFamily="var(--font-sans)"
        fill="currentColor"
        opacity={0.45}
      >
        SEC
      </text>
      <text
        x={rightX + tileW / 2}
        y={tileY + 46}
        textAnchor="middle"
        fontSize={28}
        fontWeight={700}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        00
      </text>
      <line
        x1={rightX + 1}
        y1={tileY + tileH / 2}
        x2={rightX + tileW - 1}
        y2={tileY + tileH / 2}
        stroke="var(--color-bg)"
        strokeWidth={1.6}
      />

      {/* Control pills underneath */}
      <path
        d={squircleRectPath(leftX + 18, tileY + tileH + 9, 64, 13, 4.5)}
        strokeWidth={0.8}
        className={DRAFT_FILL_MUTED}
      />
      <path
        d={squircleRectPath(leftX + 86, tileY + tileH + 9, 30, 13, 4.5)}
        strokeWidth={0.8}
        className={DRAFT_FILL_SOLID}
      />

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={leftX}
          y={tileY}
          w={tileW}
          h={tileH}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={leftX}
          x2={rightX + tileW}
          y={tileY - 10}
          label="split-flap 3d"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={132}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          hinge 50% · timer · clock · stopwatch
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* File Upload                                                                */
/* -------------------------------------------------------------------------- */

export function FileUploadBlueprint() {
  const theme = draftTheme
  const x = 30
  const y = 20
  const w = 160
  const h = 94

  return (
    <DraftSurface>
      {/* Dashed outer dropzone */}
      <path
        d={squircleRectPath(x, y, w, h, 14)}
        fill="none"
        stroke="currentColor"
        strokeWidth={theme.wireframe.strokeWidth}
        strokeDasharray="3.5 3"
        opacity={0.55}
        className="dash-march"
        style={beat(DRAFT_BEAT.outline)}
      />

      {/* Circular icon badge */}
      <circle
        cx={110}
        cy={y + 24}
        r={11}
        strokeWidth={0.9}
        className={DRAFT_FILL_MUTED}
      />
      <rect
        x={105.5}
        y={y + 19.5}
        width={9}
        height={9}
        rx={2}
        fill="none"
        stroke="var(--bp-accent, var(--color-accent))"
        strokeWidth={1.1}
      />

      {/* Drop your files here + subtitle */}
      <text
        x={110}
        y={y + 48}
        textAnchor="middle"
        fontSize={7}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        fill="currentColor"
        opacity={0.85}
      >
        Drop your files here
      </text>
      <text
        x={110}
        y={y + 58}
        textAnchor="middle"
        fontSize={5.5}
        fontFamily="var(--font-sans)"
        fill="currentColor"
        opacity={0.45}
      >
        Max 6 files · Up to 5MB
      </text>

      {/* Select files CTA */}
      <path
        d={squircleRectPath(79, y + 66, 62, 17, 6)}
        strokeWidth={0.9}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`fade-note ${DRAFT_FILL_PANEL}`}
      />
      <text
        x={110}
        y={y + 76.8}
        textAnchor="middle"
        fontSize={6.2}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Select files
      </text>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={x} y={y} w={w} h={h} style={beat(DRAFT_BEAT.handle)} />
        <MeasureNote
          x={110}
          y={y + h + 18}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          dropzone · max 6 · 5MB · progress
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* Music Player                                                               */
/* -------------------------------------------------------------------------- */

export function MusicPlayerBlueprint() {
  const theme = draftTheme
  const coverX = 78
  const coverY = 26
  const coverSize = 74
  const vinylCx = coverX - 5
  const vinylCy = coverY + coverSize / 2
  const vinylR = 32

  return (
    <DraftSurface>
      {/* Peeking vinyl disc behind left edge */}
      <circle
        cx={vinylCx}
        cy={vinylCy}
        r={vinylR}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={0.75}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`fade-note ${DRAFT_FILL_MUTED}`}
      />
      <circle
        cx={vinylCx}
        cy={vinylCy}
        r={23}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.65}
        opacity={0.28}
      />
      <circle
        cx={vinylCx}
        cy={vinylCy}
        r={15}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.65}
        opacity={0.22}
      />
      <circle
        cx={vinylCx}
        cy={vinylCy}
        r={9}
        fill="var(--bp-accent, var(--color-accent))"
        opacity={0.78}
      />

      {/* Squircle album cover */}
      <path
        d={squircleRectPath(coverX, coverY, coverSize, coverSize, 13)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      {/* Inner artwork rings */}
      <circle
        cx={coverX + coverSize / 2}
        cy={coverY + coverSize / 2 - 6}
        r={16}
        fill="none"
        stroke="var(--bp-accent, var(--color-accent))"
        strokeWidth={1.1}
        opacity={0.65}
      />
      <circle
        cx={coverX + coverSize / 2}
        cy={coverY + coverSize / 2 - 6}
        r={5}
        fill="currentColor"
        opacity={0.4}
      />

      {/* Hover overlay inside cover: bottom-left title/artist + bottom-right bare Prev/Next icons */}
      <rect
        x={coverX + 7}
        y={coverY + coverSize - 17}
        width={26}
        height={3.2}
        rx={1.5}
        fill="currentColor"
        opacity={0.82}
      />
      <rect
        x={coverX + 7}
        y={coverY + coverSize - 11}
        width={18}
        height={2.4}
        rx={1.2}
        fill="currentColor"
        opacity={0.48}
      />
      {/* Prev icon (no bg) */}
      <polygon
        points={`${coverX + coverSize - 20},${coverY + coverSize - 12} ${coverX + coverSize - 15.5},${coverY + coverSize - 15} ${coverX + coverSize - 15.5},${coverY + coverSize - 9}`}
        fill="currentColor"
        opacity={0.85}
      />
      {/* Next icon (no bg) */}
      <polygon
        points={`${coverX + coverSize - 8},${coverY + coverSize - 12} ${coverX + coverSize - 12.5},${coverY + coverSize - 15} ${coverX + coverSize - 12.5},${coverY + coverSize - 9}`}
        fill="currentColor"
        opacity={0.85}
      />

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={coverX}
          y={coverY}
          w={coverSize}
          h={coverSize}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={vinylCx - vinylR}
          x2={coverX + coverSize}
          y={coverY - 9}
          label="vinyl 0.75/s"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={115}
          y={124}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          cover play · hover title & prev/next
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* Navbar                                                                     */
/* -------------------------------------------------------------------------- */

export function NavbarBlueprint() {
  const theme = draftTheme
  const x = 20
  const y = 18
  const w = 180
  const h = 92
  const headerBottom = y + 22

  return (
    <DraftSurface>
      {/* Single continuous height-expanding squircle navbar shell */}
      <path
        d={squircleRectPath(x, y, w, h, 10)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />

      {/* Brand mark */}
      <rect
        x={x + 8}
        y={y + 6.5}
        width={9}
        height={9}
        rx={3}
        fill="currentColor"
        opacity={0.78}
      />
      <circle
        cx={x + 12.5}
        cy={y + 11}
        r={1.6}
        fill="var(--bp-accent, var(--color-accent))"
      />

      {/* Top nav links + shared active pill */}
      <path
        d={squircleRectPath(x + 38, y + 4.5, 28, 13, 4.5)}
        strokeWidth={0.75}
        className={DRAFT_FILL_MUTED}
      />
      <rect x={x + 44} y={y + 10} width={16} height={2.2} rx={1.1} fill="currentColor" opacity={0.85} />
      <rect x={x + 73} y={y + 10} width={22} height={2.2} rx={1.1} fill="currentColor" opacity={0.42} />
      <rect x={x + 102} y={y + 10} width={22} height={2.2} rx={1.1} fill="currentColor" opacity={0.42} />
      <rect x={x + 131} y={y + 10} width={18} height={2.2} rx={1.1} fill="currentColor" opacity={0.42} />
      <rect x={x + 156} y={y + 10} width={14} height={2.2} rx={1.1} fill="currentColor" opacity={0.42} />

      {/* Column 1: primary editorial links */}
      <rect x={x + 12} y={headerBottom + 9} width={22} height={1.8} rx={0.9} fill="currentColor" opacity={0.38} />
      {[0, 1, 2, 3].map((row, idx) => (
        <rect
          key={row}
          x={x + 12}
          y={headerBottom + 16 + row * 12}
          width={idx === 0 ? 44 : idx === 1 ? 52 : idx === 2 ? 40 : 48}
          height={4}
          rx={2}
          fill="currentColor"
          opacity={idx === 0 ? 0.82 : 0.42}
        />
      ))}

      {/* Column 2: secondary links */}
      <rect x={x + 82} y={headerBottom + 9} width={20} height={1.8} rx={0.9} fill="currentColor" opacity={0.38} />
      {[0, 1, 2, 3].map((row, idx) => (
        <rect
          key={row}
          x={x + 82}
          y={headerBottom + 16 + row * 11}
          width={idx === 1 ? 38 : 32}
          height={2.4}
          rx={1.2}
          fill="currentColor"
          opacity={0.58}
        />
      ))}

      {/* Column 3: secondary links */}
      <rect x={x + 132} y={headerBottom + 9} width={24} height={1.8} rx={0.9} fill="currentColor" opacity={0.38} />
      {[0, 1, 2].map((row, idx) => (
        <rect
          key={row}
          x={x + 132}
          y={headerBottom + 16 + row * 11}
          width={idx === 0 ? 34 : 28}
          height={2.4}
          rx={1.2}
          fill="currentColor"
          opacity={0.58}
        />
      ))}

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={x}
          y={y}
          w={w}
          h={h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={x}
          x2={x + w}
          y={y - 8}
          label="floating squircle · r18"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={128}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          height expand · 3-column menu
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* TweaksIcon                                                                 */
/* -------------------------------------------------------------------------- */

export function TweaksIconBlueprint() {
  const theme = draftTheme
  // Centered on 220x140 DraftSurface: 72x72 puzzle (scale 0.9 of 80x80)
  // Assembled bounds: x=[74..146], y=[34..106], mid=(110, 70)
  const tx = (v: number) => Number((74 + (v - 20) * 0.9).toFixed(2))
  const ty = (v: number) => Number((34 + (v - 20) * 0.9).toFixed(2))

  const combinedPath = [
    `M ${tx(20)} ${ty(34)}`,
    `C ${tx(20)} ${ty(23.5)} ${tx(23.5)} ${ty(20)} ${tx(34)} ${ty(20)}`,
    `L ${tx(60)} ${ty(20)}`,
    `L ${tx(60)} ${ty(32.2)} C ${tx(60)} ${ty(34.8)} ${tx(60.6)} ${ty(37)} ${tx(61.9)} ${ty(36.7)} C ${tx(63.5)} ${ty(36.3)} ${tx(63.9)} ${ty(35)} ${tx(65.5)} ${ty(35)} C ${tx(67.4)} ${ty(35)} ${tx(68.6)} ${ty(37.1)} ${tx(68.6)} ${ty(40)} C ${tx(68.6)} ${ty(42.9)} ${tx(67.4)} ${ty(45)} ${tx(65.5)} ${ty(45)} C ${tx(63.9)} ${ty(45)} ${tx(63.5)} ${ty(43.7)} ${tx(61.9)} ${ty(43.3)} C ${tx(60.6)} ${ty(43)} ${tx(60)} ${ty(45.2)} ${tx(60)} ${ty(47.8)} L ${tx(60)} ${ty(60)}`,
    `L ${tx(72.2)} ${ty(60)} C ${tx(74.8)} ${ty(60)} ${tx(77)} ${ty(60.6)} ${tx(76.7)} ${ty(61.9)} C ${tx(76.3)} ${ty(63.5)} ${tx(75)} ${ty(63.9)} ${tx(75)} ${ty(65.5)} C ${tx(75)} ${ty(67.4)} ${tx(77.1)} ${ty(68.6)} ${tx(80)} ${ty(68.6)} C ${tx(82.9)} ${ty(68.6)} ${tx(85)} ${ty(67.4)} ${tx(85)} ${ty(65.5)} C ${tx(85)} ${ty(63.9)} ${tx(83.7)} ${ty(63.5)} ${tx(83.3)} ${ty(61.9)} C ${tx(83)} ${ty(60.6)} ${tx(85.2)} ${ty(60)} ${tx(87.8)} ${ty(60)} L ${tx(100)} ${ty(60)}`,
    `L ${tx(100)} ${ty(86)}`,
    `C ${tx(100)} ${ty(96.5)} ${tx(96.5)} ${ty(100)} ${tx(86)} ${ty(100)}`,
    `L ${tx(34)} ${ty(100)}`,
    `C ${tx(23.5)} ${ty(100)} ${tx(20)} ${ty(96.5)} ${tx(20)} ${ty(86)}`,
    "Z",
  ].join(" ")

  const fourthPath = [
    `M ${tx(60)} ${ty(20)}`,
    `L ${tx(86)} ${ty(20)}`,
    `C ${tx(96.5)} ${ty(20)} ${tx(100)} ${ty(23.5)} ${tx(100)} ${ty(34)}`,
    `L ${tx(100)} ${ty(60)}`,
    `L ${tx(87.8)} ${ty(60)} C ${tx(85.2)} ${ty(60)} ${tx(83)} ${ty(60.6)} ${tx(83.3)} ${ty(61.9)} C ${tx(83.7)} ${ty(63.5)} ${tx(85)} ${ty(63.9)} ${tx(85)} ${ty(65.5)} C ${tx(85)} ${ty(67.4)} ${tx(82.9)} ${ty(68.6)} ${tx(80)} ${ty(68.6)} C ${tx(77.1)} ${ty(68.6)} ${tx(75)} ${ty(67.4)} ${tx(75)} ${ty(65.5)} C ${tx(75)} ${ty(63.9)} ${tx(76.3)} ${ty(63.5)} ${tx(76.7)} ${ty(61.9)} C ${tx(77)} ${ty(60.6)} ${tx(74.8)} ${ty(60)} ${tx(72.2)} ${ty(60)} L ${tx(60)} ${ty(60)}`,
    `L ${tx(60)} ${ty(47.8)} C ${tx(60)} ${ty(45.2)} ${tx(60.6)} ${ty(43)} ${tx(61.9)} ${ty(43.3)} C ${tx(63.5)} ${ty(43.7)} ${tx(63.9)} ${ty(45)} ${tx(65.5)} ${ty(45)} C ${tx(67.4)} ${ty(45)} ${tx(68.6)} ${ty(42.9)} ${tx(68.6)} ${ty(40)} C ${tx(68.6)} ${ty(37.1)} ${tx(67.4)} ${ty(35)} ${tx(65.5)} ${ty(35)} C ${tx(63.9)} ${ty(35)} ${tx(63.5)} ${ty(36.3)} ${tx(61.9)} ${ty(36.7)} C ${tx(60.6)} ${ty(37)} ${tx(60)} ${ty(34.8)} ${tx(60)} ${ty(32.2)} L ${tx(60)} ${ty(20)}`,
    "Z",
  ].join(" ")

  const mascotPath = `M ${tx(60)} ${ty(29.9)} C ${tx(82.58)} ${ty(29.9)} ${tx(90.1)} ${ty(37.43)} ${tx(90.1)} ${ty(60)} C ${tx(90.1)} ${ty(82.58)} ${tx(82.58)} ${ty(90.1)} ${tx(60)} ${ty(90.1)} C ${tx(37.43)} ${ty(90.1)} ${tx(29.9)} ${ty(82.58)} ${tx(29.9)} ${ty(60)} C ${tx(29.9)} ${ty(37.43)} ${tx(37.43)} ${ty(29.9)} ${tx(60)} ${ty(29.9)} Z`

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-tweak-fourth {
          transform: translate(9px, -9px) rotate(3deg);
          transform-box: view-box;
          transform-origin: 128px 52px;
          transition: transform var(--motion-dur-bounce) var(--motion-ease-bounce);
        }
        .group:hover .blueprint .bp-tweak-fourth,
        .group:focus-visible .blueprint .bp-tweak-fourth {
          transform: translate(0px, 0px) rotate(0deg);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-tweak-fourth {
            transition: none;
          }
        }
      `}</style>

      {/* Combined 3 pieces outline + mascot silhouette */}
      <path
        d={combinedPath}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />


      {/* Inner mascot anatomy */}
      <path
        d={mascotPath}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={1.15}
        strokeOpacity={0.5}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`ink-draw ${DRAFT_FILL_MUTED}`}
      />

      {/* Eyes */}
      <rect
        x={tx(46.67)}
        y={ty(50.54)}
        width={8.6 * 0.9}
        height={18.92 * 0.9}
        rx={4.3 * 0.9}
        fill="var(--color-bg)"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={0.9}
      />
      <rect
        x={tx(63.87)}
        y={ty(50.54)}
        width={8.6 * 0.9}
        height={18.92 * 0.9}
        rx={4.3 * 0.9}
        fill="var(--color-bg)"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={0.9}
      />

      {/* Incoming 4th Top-Right puzzle piece */}
      <g className="bp-tweak-fourth">
        <path
          d={fourthPath}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={0.9}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_SOLID}`}
        />
        <circle
          cx={tx(80)}
          cy={ty(40)}
          r={2.5}
          fill="var(--bp-accent, var(--color-accent))"
          opacity={0.9}
        />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={74}
          y={34}
          w={72}
          h={72}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={74}
          x2={146}
          y={25}
          label="2x2 puzzle · 80x80"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={64}
          y1={34}
          y2={106}
          label="mascot"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={110}
          y={128}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          seamless squircle + mascot
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}
