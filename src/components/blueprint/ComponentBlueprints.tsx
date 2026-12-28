import { useId, type CSSProperties, type JSX } from "react"
import { WorkspaceBlueprint } from "./WorkspaceBlueprints"
import {
  beat,
  DRAFT_BEAT,
  DRAFT_DETAIL_BEAT,
  DRAFT_FILL_MUTED,
  DRAFT_FILL_PANEL,
  DRAFT_FILL_SOLID,
  DRAFT_INK_MORPH,
  DRAFT_LABEL_ALT_BEAT,
  DRAFT_LABEL_BEAT,
  DRAFT_SCAFFOLD_FADE,
  DRAFT_TEXT_SOFT,
  DraftSurface,
  draftTheme,
  GripFrame,
  InsetGuide,
  MeasureH,
  MeasureNote,
  MeasureV,
  squirclePillPath,
  squircleRectPath,
  stampBeat,
} from "./DraftPrimitives"
import {
  CardFieldBlueprint,
  FileUploadBlueprint,
  FlipClockBlueprint,
  KbdBlueprint,
  MusicPlayerBlueprint,
  NavbarBlueprint,
  TweaksIconBlueprint,
} from "./ExtraBlueprints"

/* -------------------------------------------------------------------------- */
/* 1. Expanding AI Input                                                      */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/expanding-ai-input.tsx:
// Collapsed 40px circular Sparkle trigger that morphs horizontally into a
// 40px pill composer with [+], "Ask anything...", [Think], and [ArrowUp] send.

const AI_CIRCLE_X = 20
const AI_BAR_W = 180
const AI_BAR_H = 36
const AI_BAR_X = (220 - AI_BAR_W) / 2
const AI_BAR_Y = (140 - AI_BAR_H) / 2
const AI_BAR_CY = AI_BAR_Y + AI_BAR_H / 2
const AI_BAR_R = AI_BAR_H / 2
const AI_BTN_R = 12
const AI_PLUS_CX = AI_BAR_X + 18
const AI_SEND_CX = AI_BAR_X + AI_BAR_W - 18
const AI_THINK_W = 42
const AI_THINK_H = 22
const AI_THINK_X = AI_SEND_CX - AI_BTN_R - 4 - AI_THINK_W
const AI_THINK_Y = AI_BAR_CY - AI_THINK_H / 2

function ExpandingAiInputBlueprint() {
  const theme = draftTheme
  const cxTrigger = AI_CIRCLE_X + AI_BAR_R

  return (
    <DraftSurface>
      {/* Collapsed 40px circular Sparkle trigger (fades out as capsule expands) */}
      <g className="transition-[opacity,transform] duration-(--motion-dur-base) ease-(--motion-ease-out) group-hover:scale-75 group-hover:opacity-0 group-focus-visible:scale-75 group-focus-visible:opacity-0 motion-reduce:transition-none" style={{ transformOrigin: `${cxTrigger}px ${AI_BAR_CY}px` }}>
        <circle
          cx={cxTrigger}
          cy={AI_BAR_CY}
          r={AI_BAR_R}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className="ink-draw fill-transparent stroke-current"
        />
        <path
          d={`M${cxTrigger} ${AI_BAR_CY - 6.5} Q${cxTrigger + 0.8} ${AI_BAR_CY - 0.8} ${cxTrigger + 6.5} ${AI_BAR_CY} Q${cxTrigger + 0.8} ${AI_BAR_CY + 0.8} ${cxTrigger} ${AI_BAR_CY + 6.5} Q${cxTrigger - 0.8} ${AI_BAR_CY + 0.8} ${cxTrigger - 6.5} ${AI_BAR_CY} Q${cxTrigger - 0.8} ${AI_BAR_CY - 0.8} ${cxTrigger} ${AI_BAR_CY - 6.5} Z`}
          fill="none"
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={1.3}
          strokeLinejoin="round"
          style={beat(DRAFT_BEAT.anatomy)}
          className="fade-note"
        />
      </g>

      {/* Expansion capsule track (dashed blueprint -> crisp rendered pill on hover) */}
      <path
        d={squirclePillPath(AI_BAR_X, AI_BAR_Y, AI_BAR_W, AI_BAR_H)}
        fill="none"
        stroke="var(--bp-accent, var(--color-accent))"
        strokeWidth={theme.guide.strokeWidth}
        strokeDasharray="3 3"
        opacity={theme.guide.structOpacity}
        style={beat(DRAFT_BEAT.guide)}
        className={`dash-march ${DRAFT_SCAFFOLD_FADE}`}
      />
      <path
        d={squirclePillPath(AI_BAR_X, AI_BAR_Y, AI_BAR_W, AI_BAR_H)}
        strokeWidth={theme.wireframe.strokeWidth}
        className={`${DRAFT_INK_MORPH} fill-transparent stroke-transparent opacity-0 group-hover:fill-(--color-card) group-hover:stroke-(--color-border-strong) group-hover:opacity-100 group-focus-visible:fill-(--color-card) group-focus-visible:stroke-(--color-border-strong) group-focus-visible:opacity-100`}
      />

      {/* Horizontal expansion arrow inside dashed track at rest */}
      <g className={DRAFT_SCAFFOLD_FADE}>
        <line
          x1={AI_BAR_X + AI_BAR_H + 8}
          y1={AI_BAR_CY}
          x2={AI_BAR_X + AI_BAR_W - 22}
          y2={AI_BAR_CY}
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={1}
          strokeDasharray="3 2.5"
          opacity={0.75}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <path
          d={`M${AI_BAR_X + AI_BAR_W - 26} ${AI_BAR_CY - 3} L${AI_BAR_X + AI_BAR_W - 21} ${AI_BAR_CY} L${AI_BAR_X + AI_BAR_W - 26} ${AI_BAR_CY + 3}`}
          fill="none"
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={1.1}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
        />
      </g>

      {/* Expanded controls revealed sharply on hover */}
      <g className="opacity-0 transition-opacity duration-(--motion-dur-base) ease-(--motion-ease-out) group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
        {/* + button */}
        <path
          d={`M${AI_PLUS_CX} ${AI_BAR_CY - 4} V${AI_BAR_CY + 4} M${AI_PLUS_CX - 4} ${AI_BAR_CY} H${AI_PLUS_CX + 4}`}
          stroke="currentColor"
          strokeWidth={1.35}
          strokeLinecap="round"
          opacity={0.65}
        />
        {/* Placeholder */}
        <text
          x={AI_PLUS_CX + 14}
          y={AI_BAR_CY + 3.2}
          fontSize={9.5}
          fontFamily="var(--font-sans)"
          fill="var(--color-muted)"
        >
          Ask anything...
        </text>
        {/* Think pill */}
        <path
          d={squirclePillPath(AI_THINK_X, AI_THINK_Y, AI_THINK_W, AI_THINK_H)}
          fill="var(--color-surface-2)"
          stroke="var(--color-border-strong)"
          strokeWidth={0.9}
        />
        <text
          x={AI_THINK_X + AI_THINK_W / 2}
          y={AI_BAR_CY + 3}
          textAnchor="middle"
          fontSize={8.5}
          fontFamily="var(--font-sans)"
          fill="currentColor"
          opacity={0.85}
        >
          Think
        </text>
        {/* Circular send action */}
        <circle cx={AI_SEND_CX} cy={AI_BAR_CY} r={AI_BTN_R} fill="var(--color-fg)" />
        <path
          d={`M${AI_SEND_CX} ${AI_BAR_CY + 4} V${AI_BAR_CY - 4} M${AI_SEND_CX - 3.5} ${AI_BAR_CY - 0.5} L${AI_SEND_CX} ${AI_BAR_CY - 4} L${AI_SEND_CX + 3.5} ${AI_BAR_CY - 0.5}`}
          fill="none"
          stroke="var(--color-bg)"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Dimension callouts */}
      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={AI_CIRCLE_X}
          y={AI_BAR_Y}
          w={AI_BAR_H}
          h={AI_BAR_H}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={AI_BAR_X}
          x2={AI_BAR_X + AI_BAR_W}
          y={AI_BAR_Y - 14}
          label="40 → 100%"
          labelYOffset={-4}
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureV
          x={AI_BAR_X - 10}
          y1={AI_BAR_Y}
          y2={AI_BAR_Y + AI_BAR_H}
          label="40"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={AI_BAR_X + AI_BAR_W / 2}
          y={AI_BAR_Y + AI_BAR_H + 18}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          pill r20 · 2-tier · max-h 132
        </MeasureNote>
        <MeasureNote
          x={AI_BAR_X + AI_BAR_W / 2}
          y={AI_BAR_Y + AI_BAR_H + 30}
          className="note-stamp"
          style={beat(stampBeat(3))}
        >
          Enter send · Shift+Enter newline · Esc
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 2. Button                                                                  */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/button.tsx:
// min-h-9 (36px), rounded-[11px] squircle, px-3.5 (14px), gap-1.5 (6px),
// Sparkles icon + "Solid" morphing to width-locked centered spinner on load.

const BP_BTN = {
  w: 104,
  h: 36,
  r: 11,
  padX: 14,
  gap: 6,
  iconSize: 16,
  spinnerR: 6.5,
  font: 14,
  lineH: 20,
} as const
const BTN_X = (220 - BP_BTN.w) / 2
const BTN_Y = (140 - BP_BTN.h) / 2
const BTN_CX = BTN_X + BP_BTN.w / 2
const BTN_CY = BTN_Y + BP_BTN.h / 2
const BTN_TEXT_Y = BTN_CY + BP_BTN.font * 0.35
const BTN_CONTENT_INSET = (BP_BTN.h - BP_BTN.lineH) / 2
const BTN_ICON_CX = BTN_CX - 22

function ButtonBlueprint() {
  const theme = draftTheme

  return (
    <DraftSurface>
      <style>{`
        @keyframes bp-abtn-press {
          0% { transform: scale(1); }
          35% { transform: scale(0.97) translateY(1px); }
          100% { transform: scale(1); }
        }
        .blueprint .bp-abtn-press,
        .blueprint .bp-abtn-layer {
          transform-box: fill-box;
          transform-origin: center;
        }
        .blueprint .bp-abtn-layer {
          transition-property: opacity, transform, filter;
          transition-duration: var(--motion-dur-base);
          transition-timing-function: var(--motion-ease-in-out);
        }
        .blueprint .bp-abtn-pending {
          opacity: 0;
          transform: scale(0.92);
          filter: blur(1px);
        }
        .group:hover .blueprint .bp-abtn-press,
        .group:focus-visible .blueprint .bp-abtn-press {
          animation: bp-abtn-press 450ms var(--motion-ease-in-out) 550ms both;
        }
        .group:hover .blueprint .bp-abtn-layer,
        .group:focus-visible .blueprint .bp-abtn-layer {
          transition-delay: var(--motion-dur-showcase);
        }
        .group:hover .blueprint .bp-abtn-idle,
        .group:focus-visible .blueprint .bp-abtn-idle {
          opacity: 0;
          transform: scale(0.92);
          filter: blur(1px);
        }
        .group:hover .blueprint .bp-abtn-pending,
        .group:focus-visible .blueprint .bp-abtn-pending {
          opacity: 1;
          transform: scale(1);
          filter: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .group:hover .blueprint .bp-abtn-press,
          .group:focus-visible .blueprint .bp-abtn-press {
            animation: none;
          }
          .blueprint .bp-abtn-layer {
            transition: none;
            transform: none;
            filter: none;
          }
        }
      `}</style>
      <g className="bp-abtn-press">
        <path
          d={squircleRectPath(BTN_X, BTN_Y, BP_BTN.w, BP_BTN.h, BP_BTN.r)}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_SOLID}`}
        />
        <g className="bp-abtn-layer bp-abtn-idle">
          {/* Sparkles glyph matching ButtonShowcase first button */}
          <path
            d={`M${BTN_ICON_CX} ${BTN_CY - 6} Q${BTN_ICON_CX + 0.7} ${BTN_CY - 0.7} ${BTN_ICON_CX + 6} ${BTN_CY} Q${BTN_ICON_CX + 0.7} ${BTN_CY + 0.7} ${BTN_ICON_CX} ${BTN_CY + 6} Q${BTN_ICON_CX - 0.7} ${BTN_CY + 0.7} ${BTN_ICON_CX - 6} ${BTN_CY} Q${BTN_ICON_CX - 0.7} ${BTN_CY - 0.7} ${BTN_ICON_CX} ${BTN_CY - 6} Z`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.2}
            strokeLinejoin="round"
            style={beat(DRAFT_BEAT.anatomy)}
            className={`fade-note ${DRAFT_INK_MORPH} opacity-55 group-hover:stroke-(--color-bg) group-hover:opacity-100 group-focus-visible:stroke-(--color-bg) group-focus-visible:opacity-100`}
          />
          <text
            x={BTN_ICON_CX + 12}
            y={BTN_TEXT_Y}
            fontSize={BP_BTN.font}
            fontFamily="var(--font-sans)"
            style={beat(DRAFT_LABEL_BEAT)}
            className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg)`}
          >
            Solid
          </text>
        </g>
        {/* Width-preserving centered spinner matching ButtonLoadingContent */}
        <g className="bp-abtn-layer bp-abtn-pending">
          <circle
            cx={BTN_CX}
            cy={BTN_CY}
            r={BP_BTN.spinnerR}
            fill="none"
            stroke="var(--color-bg)"
            strokeWidth={1.75}
            strokeOpacity={0.25}
          />
          <circle
            cx={BTN_CX}
            cy={BTN_CY}
            r={BP_BTN.spinnerR}
            fill="none"
            stroke="var(--color-bg)"
            strokeWidth={1.75}
            strokeLinecap="round"
            pathLength={4}
            strokeDasharray="1 3"
            className="animate-spin motion-reduce:animate-none"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </g>
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={BTN_X}
          y={BTN_Y}
          w={BP_BTN.w}
          h={BP_BTN.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <InsetGuide
          x={BTN_X + BP_BTN.padX}
          y={BTN_Y + BTN_CONTENT_INSET}
          w={BP_BTN.w - BP_BTN.padX * 2}
          h={BP_BTN.lineH}
          offset={0.8}
          boxX={BTN_X}
          boxY={BTN_Y}
          boxW={BP_BTN.w}
          boxH={BP_BTN.h}
          boxRx={BP_BTN.r}
          clipOffset={0.8}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <MeasureH
          x1={BTN_X}
          x2={BTN_X + BP_BTN.w}
          y={BTN_Y - 12}
          label="squircle r11"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureV
          x={BTN_X - 12}
          y1={BTN_Y}
          y2={BTN_Y + BP_BTN.h}
          label={`${BP_BTN.h}`}
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureH
          x1={BTN_X}
          x2={BTN_X + BP_BTN.padX}
          y={BTN_Y + BP_BTN.h + 10}
          label={`${BP_BTN.padX}`}
          labelYOffset={10}
          className="note-stamp"
          style={beat(stampBeat(2))}
        />
        <MeasureNote
          x={BTN_X + BP_BTN.w / 2 + 12}
          y={BTN_Y + BP_BTN.h + 20}
          className="note-stamp"
          style={beat(stampBeat(3))}
        >
          gap 6 · press 0.97
        </MeasureNote>
        <MeasureV
          x={BTN_X + BP_BTN.w + 12}
          y1={BTN_Y}
          y2={BTN_Y + BTN_CONTENT_INSET}
          label={`${BTN_CONTENT_INSET}`}
          labelXOffset={5}
          labelAnchor="start"
          className="note-stamp"
          style={beat(stampBeat(4))}
        />
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 3. Badge                                                                   */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/badge.tsx & src/components-library/badge/index.tsx:
// Squircle rounded-rect (rounded-[8px] / rounded-[10px]), NOT a circular pill,
// with 6px status dot + pulse halo ring and "Live" label.

const BADGE = {
  w: 76,
  h: 28,
  padX: 12,
  r: 8,
  font: 12,
  lineH: 18,
} as const

const BADGE_BP = {
  x: (220 - BADGE.w) / 2,
  y: (140 - BADGE.h) / 2,
} as const
const BADGE_SURFACE = `${DRAFT_INK_MORPH} fill-transparent stroke-current group-hover:fill-(--color-success)/10 group-focus-visible:fill-(--color-success)/10 group-hover:stroke-(--color-success)/40 group-focus-visible:stroke-(--color-success)/40`

function BadgeBlueprint() {
  const theme = draftTheme
  const dotCx = BADGE_BP.x + 21
  const dotCy = BADGE_BP.y + BADGE.h / 2

  return (
    <DraftSurface>
      <style>{`
        @keyframes bp-badge-ping {
          0% { transform: scale(1); opacity: 0.65; }
          75%, 100% { transform: scale(2.2); opacity: 0; }
        }
        .blueprint .bp-badge-halo {
          transform-box: fill-box;
          transform-origin: center;
          animation: bp-badge-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-badge-halo {
            animation: none;
            opacity: 0;
          }
        }
      `}</style>
      <path
        d={squircleRectPath(BADGE_BP.x, BADGE_BP.y, BADGE.w, BADGE.h, BADGE.r)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${BADGE_SURFACE}`}
      />
      <circle
        cx={dotCx}
        cy={dotCy}
        r={3}
        className={`bp-badge-halo ${DRAFT_INK_MORPH} fill-(--color-accent) group-hover:fill-(--color-success) group-focus-visible:fill-(--color-success)`}
      />
      <circle
        cx={dotCx}
        cy={dotCy}
        r={3}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`fade-note ${DRAFT_INK_MORPH} fill-(--color-accent) opacity-75 group-hover:fill-(--color-success) group-hover:opacity-100 group-focus-visible:fill-(--color-success) group-focus-visible:opacity-100`}
      />
      <text
        x={dotCx + 10}
        y={dotCy + BADGE.font * 0.35}
        fontSize={BADGE.font}
        fontFamily="var(--font-sans)"
        fontWeight={500}
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-success) group-focus-visible:fill-(--color-success)`}
      >
        Live
      </text>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={BADGE_BP.x}
          y={BADGE_BP.y}
          w={BADGE.w}
          h={BADGE.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <InsetGuide
          x={BADGE_BP.x + BADGE.padX}
          y={BADGE_BP.y + (BADGE.h - BADGE.lineH) / 2}
          w={BADGE.w - BADGE.padX * 2}
          h={BADGE.lineH}
          offset={0.8}
          boxX={BADGE_BP.x}
          boxY={BADGE_BP.y}
          boxW={BADGE.w}
          boxH={BADGE.h}
          boxRx={BADGE.r}
          clipOffset={0.8}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <MeasureH
          x1={BADGE_BP.x}
          x2={BADGE_BP.x + BADGE.w}
          y={BADGE_BP.y - 12}
          label="px 10 · r8"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={BADGE_BP.x - 12}
          y1={BADGE_BP.y}
          y2={BADGE_BP.y + BADGE.h}
          label={`${BADGE.h}`}
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={BADGE_BP.x + BADGE.w / 2}
          y={BADGE_BP.y + BADGE.h + 18}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          dot 6 · pulse · 7 variants
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 4. Input (PasswordInput / EmailInput / Input)                              */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/input.tsx:
// h-11 (44px), rounded-[12px] squircle (r12), px-3.5 (14px), label gap 6px,
// 8 password dots + trailing Eye/EyeOff button inside 44x44 hit-area-44.

const PI = {
  w: 288,
  h: 44,
  rx: 12,
  padStart: 14,
  padEnd: 48,
  labelSize: 14,
  labelGap: 8,
  dotCount: 8,
  dotPitch: 9,
  dotR: 2.5,
  eye: 20,
  eyeInset: 12,
  hit: 44,
} as const

const PI_S = 0.65
const PI_FIELD = {
  x: 16,
  y: 56,
  w: PI.w * PI_S,
  h: PI.h * PI_S,
  rx: PI.rx * PI_S,
} as const
const PI_MID_Y = PI_FIELD.y + PI_FIELD.h / 2
const PI_LABEL_SIZE = PI.labelSize * PI_S
const PI_PAD_Y = 10 * PI_S
const PI_DOT_R = PI.dotR * PI_S
const PI_DOT_XS = Array.from(
  { length: PI.dotCount },
  (_, i) => PI_FIELD.x + (PI.padStart + PI.dotR + i * PI.dotPitch) * PI_S
)
const PI_EYE = PI.eye * PI_S
const PI_EYE_SCALE = PI.eye / 24
const PI_EYE_X = PI_FIELD.x + PI_FIELD.w - (PI.eyeInset + PI.eye) * PI_S
const PI_EYE_Y = PI_MID_Y - PI_EYE / 2
const PI_EYE_CX = PI_EYE_X + PI_EYE / 2
const PI_DOT_DELAY_MS = 450
const PI_DOT_STEP_MS = 90
const EYE_OPEN_TOP = "M1 12 C1 12 5 4 12 4 C19 4 23 12 23 12"
const EYE_OPEN_BOTTOM = "M1 12 C1 12 5 20 12 20 C19 20 23 12 23 12"

const PI_DOT_CLASS =
  "fill-transparent stroke-current opacity-50 transition-[fill,stroke,opacity] duration-(--motion-dur-slow) group-hover:fill-(--color-fg) group-hover:stroke-transparent group-hover:opacity-100 group-hover:duration-(--motion-dur-instant) group-hover:delay-(--dot-delay) group-focus-visible:fill-(--color-fg) group-focus-visible:stroke-transparent group-focus-visible:opacity-100 group-focus-visible:duration-(--motion-dur-instant) group-focus-visible:delay-(--dot-delay) motion-reduce:transition-none"
const PI_FIELD_CLASS = `${DRAFT_INK_MORPH} fill-transparent stroke-current group-hover:fill-(--color-bg) group-hover:stroke-(--color-border-strong) group-focus-visible:fill-(--color-bg) group-focus-visible:stroke-(--color-border-strong)`

function InputBlueprint() {
  const theme = draftTheme
  return (
    <DraftSurface>
      <text
        x={PI_FIELD.x}
        y={PI_FIELD.y - PI.labelGap * PI_S - 3}
        fontSize={PI_LABEL_SIZE}
        fontFamily="var(--font-sans)"
        fontWeight={500}
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Password
      </text>

      <path
        d={squircleRectPath(
          PI_FIELD.x,
          PI_FIELD.y,
          PI_FIELD.w,
          PI_FIELD.h,
          PI_FIELD.rx
        )}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${PI_FIELD_CLASS}`}
      />
      {PI_DOT_XS.map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={PI_MID_Y}
          r={PI_DOT_R}
          strokeWidth={0.75}
          style={
            {
              "--dot-delay": `${PI_DOT_DELAY_MS + i * PI_DOT_STEP_MS}ms`,
            } as CSSProperties
          }
          className={PI_DOT_CLASS}
        />
      ))}
      <g style={beat(DRAFT_BEAT.anatomy)} className="fade-note">
        <g
          transform={`translate(${PI_EYE_X}, ${PI_EYE_Y}) scale(${PI_EYE_SCALE * PI_S})`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7 * PI_S}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${DRAFT_INK_MORPH} opacity-55 group-hover:opacity-80 group-focus-visible:opacity-80`}
        >
          <path d={EYE_OPEN_TOP} vectorEffect="non-scaling-stroke" />
          <path d={EYE_OPEN_BOTTOM} vectorEffect="non-scaling-stroke" />
          <circle cx={12} cy={12} r={3} fill="currentColor" stroke="none" />
        </g>
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={PI_FIELD.x}
          y={PI_FIELD.y}
          w={PI_FIELD.w}
          h={PI_FIELD.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <InsetGuide
          x={PI_FIELD.x + PI.padStart * PI_S}
          y={PI_FIELD.y + PI_PAD_Y}
          w={PI_FIELD.w - (PI.padStart + PI.padEnd) * PI_S}
          h={PI_FIELD.h - PI_PAD_Y * 2}
          offset={0.8}
          boxX={PI_FIELD.x}
          boxY={PI_FIELD.y}
          boxW={PI_FIELD.w}
          boxH={PI_FIELD.h}
          boxRx={PI_FIELD.rx}
          clipOffset={0.8}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <circle
          cx={PI_EYE_CX}
          cy={PI_MID_Y}
          r={(PI.hit / 2) * PI_S}
          fill="none"
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={theme.guide.strokeWidth}
          strokeDasharray="2 2"
          opacity={theme.guide.structOpacity}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <MeasureH
          x1={PI_FIELD.x}
          x2={PI_FIELD.x + PI_FIELD.w}
          y={PI_FIELD.y + PI_FIELD.h + 12}
          label="px 14 · eye toggle"
          labelYOffset={9}
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={PI_FIELD.x - 10}
          y1={PI_FIELD.y}
          y2={PI_FIELD.y + PI_FIELD.h}
          label={`${PI.h}`}
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={PI_FIELD.x + PI_FIELD.w}
          y={PI_FIELD.y - 6}
          anchor="end"
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          {`r${PI.rx}`}
        </MeasureNote>
        <MeasureNote
          x={PI_FIELD.x + PI_FIELD.w}
          y={PI_FIELD.y + PI_FIELD.h + 24}
          anchor="end"
          className="note-stamp"
          style={beat(stampBeat(3))}
        >
          {`hit ${PI.hit}`}
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 5. Smooth Input                                                            */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/smooth-input.tsx & smooth-input showcase:
// h-11 (44px), rounded-[12px] squircle (r12), label "Smooth input", trailing (x)
// clear button, and GPU-composited rAF spring caret (1.5px) measured via Canvas.

const SM_FIELD = {
  x: 16,
  y: 56,
  w: 188,
  h: 30,
  rx: 8.2,
  padX: 10,
  padY: 7,
} as const
const SM_MID_Y = SM_FIELD.y + SM_FIELD.h / 2
const SM_CARET_START = SM_FIELD.x + SM_FIELD.padX + 42
const SM_CARET_TRAVEL = 48
const SM_CLEAR_CX = SM_FIELD.x + SM_FIELD.w - 13

function SmoothInputBlueprint() {
  const theme = draftTheme
  const hatchId = useId().replace(/:/g, "")

  return (
    <DraftSurface>
      <defs>
        <pattern
          id={`bp-hatch-smooth-${hatchId}`}
          width="4"
          height="4"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.28"
          />
        </pattern>
      </defs>

      <text
        x={SM_FIELD.x}
        y={SM_FIELD.y - 8}
        fontSize={9.5}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Smooth input
      </text>

      <path
        d={squircleRectPath(
          SM_FIELD.x,
          SM_FIELD.y,
          SM_FIELD.w,
          SM_FIELD.h,
          SM_FIELD.rx
        )}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_INK_MORPH} fill-transparent stroke-current group-hover:fill-(--color-bg) group-hover:stroke-(--color-border-strong) group-focus-visible:fill-(--color-bg) group-focus-visible:stroke-(--color-border-strong)`}
      />

      <path
        d={squircleRectPath(
          SM_FIELD.x,
          SM_FIELD.y,
          SM_FIELD.w,
          SM_FIELD.h,
          SM_FIELD.rx
        )}
        fill={`url(#bp-hatch-smooth-${hatchId})`}
        style={beat(DRAFT_BEAT.hatch)}
        className={`fade-note ${DRAFT_SCAFFOLD_FADE}`}
      />

      <text
        x={SM_FIELD.x + SM_FIELD.padX}
        y={SM_MID_Y + 3.2}
        fontSize={10}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Smooth glide
      </text>

      {/* Gliding rAF caret */}
      <g
        style={
          {
            "--sm-travel": `${SM_CARET_TRAVEL}px`,
            ...beat(DRAFT_BEAT.anatomy),
          } as CSSProperties
        }
        className="fade-note transition-transform duration-(--motion-dur-slow) ease-(--motion-ease-out) group-hover:translate-x-(--sm-travel) group-hover:delay-(--motion-dur-base) group-focus-visible:translate-x-(--sm-travel) group-focus-visible:delay-(--motion-dur-base) motion-reduce:transition-none motion-reduce:transform-none"
      >
        <rect
          x={SM_CARET_START}
          y={SM_MID_Y - 7}
          width={1.75}
          height={14}
          rx={0.85}
          className={`${DRAFT_INK_MORPH} fill-(--color-accent)`}
        />
      </g>

      {/* Clear (x) button matching clearable SmoothInput */}
      <g
        style={beat(DRAFT_BEAT.anatomy)}
        className={`fade-note ${DRAFT_INK_MORPH} opacity-40 group-hover:opacity-75 group-focus-visible:opacity-75`}
      >
        <path
          d={`M${SM_CLEAR_CX - 2.5} ${SM_MID_Y - 2.5} L${SM_CLEAR_CX + 2.5} ${SM_MID_Y + 2.5} M${SM_CLEAR_CX + 2.5} ${SM_MID_Y - 2.5} L${SM_CLEAR_CX - 2.5} ${SM_MID_Y + 2.5}`}
          stroke="currentColor"
          strokeWidth={1.15}
          strokeLinecap="round"
        />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={SM_FIELD.x}
          y={SM_FIELD.y}
          w={SM_FIELD.w}
          h={SM_FIELD.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <InsetGuide
          x={SM_FIELD.x + SM_FIELD.padX}
          y={SM_FIELD.y + SM_FIELD.padY}
          w={SM_FIELD.w - SM_FIELD.padX * 2}
          h={SM_FIELD.h - SM_FIELD.padY * 2}
          offset={0.8}
          boxX={SM_FIELD.x}
          boxY={SM_FIELD.y}
          boxW={SM_FIELD.w}
          boxH={SM_FIELD.h}
          boxRx={SM_FIELD.rx}
          clipOffset={0.8}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <line
          x1={SM_CARET_START + 4}
          y1={SM_MID_Y + 3.5}
          x2={SM_CARET_START + SM_CARET_TRAVEL - 2}
          y2={SM_MID_Y + 3.5}
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={theme.guide.strokeWidth}
          strokeDasharray="2 2"
          opacity={theme.guide.structOpacity}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <MeasureH
          x1={SM_FIELD.x}
          x2={SM_FIELD.x + SM_FIELD.w}
          y={SM_FIELD.y + SM_FIELD.h + 12}
          label="Canvas measure · px 14"
          labelYOffset={9}
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={SM_FIELD.x - 10}
          y1={SM_FIELD.y}
          y2={SM_FIELD.y + SM_FIELD.h}
          label="44"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={SM_FIELD.x + SM_FIELD.w}
          y={SM_FIELD.y - 6}
          anchor="end"
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          r12 · rAF spring
        </MeasureNote>
        <MeasureNote
          x={SM_FIELD.x + SM_FIELD.w}
          y={SM_FIELD.y + SM_FIELD.h + 24}
          anchor="end"
          className="note-stamp"
          style={beat(stampBeat(3))}
        >
          0 reflow
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 6. Checkbox                                                                */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/checkbox.tsx & src/components-library/checkbox/index.tsx:
// 20x20 squircle rounded-[7px] box expanded to 44x44 hit-area-44, spring-drawn
// SVG check path, label + description (NO strikethrough text!).

const CB_BOX = { size: 20, r: 7 } as const
const CB_ROW = { labelGap: 12, labelFont: 13.5, descFont: 10.5, h: 44 } as const
const CB_LABEL = "Squircle geometry"
const CB_DESC = "Continuous superellipse corners."
const CB_LABEL_W = 128
const CB_ROW_W = CB_BOX.size + CB_ROW.labelGap + CB_LABEL_W
const CB_BASE = {
  x: (220 - CB_ROW_W) / 2,
  y: (140 - CB_ROW.h) / 2,
} as const

function CheckboxBlueprint() {
  const theme = draftTheme
  const hatchId = useId().replace(/:/g, "")
  const bx = CB_BASE.x
  const by = CB_BASE.y + 4
  const labelX = bx + CB_BOX.size + CB_ROW.labelGap
  const hitOffset = (44 - CB_BOX.size) / 2

  return (
    <DraftSurface>
      <defs>
        <pattern
          id={`bp-hatch-checkbox-${hatchId}`}
          width="4"
          height="4"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.35"
          />
        </pattern>
      </defs>
      <path
        d={squircleRectPath(bx, by, CB_BOX.size, CB_BOX.size, CB_BOX.r)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_SOLID}`}
      />
      <path
        d={squircleRectPath(bx, by, CB_BOX.size, CB_BOX.size, CB_BOX.r)}
        fill={`url(#bp-hatch-checkbox-${hatchId})`}
        style={beat(DRAFT_BEAT.hatch)}
        className={`fade-note ${DRAFT_SCAFFOLD_FADE}`}
      />
      <path
        d={`M${bx + 4.375} ${by + 10.625}L${bx + 8.75} ${by + 15}L${bx + 15.625} ${by + 6.875}`}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        stroke="var(--color-bg)"
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        style={beat(DRAFT_DETAIL_BEAT.a)}
        className="fade-note transition-[stroke-dashoffset] duration-(--motion-dur-slow) ease-(--motion-ease-out) group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0] motion-reduce:transition-none"
      />
      <text
        x={labelX}
        y={by + 10}
        fontSize={CB_ROW.labelFont}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        {CB_LABEL}
      </text>
      <text
        x={labelX}
        y={by + 25}
        fontSize={CB_ROW.descFont}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_ALT_BEAT)}
        className={`fade-note ${DRAFT_INK_MORPH} fill-(--color-muted) opacity-55 group-hover:opacity-85 group-focus-visible:opacity-85`}
      >
        {CB_DESC}
      </text>

      <g className={DRAFT_SCAFFOLD_FADE}>
        {/* 44x44 hit-area-44 touch target centered on 20x20 box */}
        <rect
          x={bx - hitOffset}
          y={by - hitOffset}
          width={44}
          height={44}
          rx={6}
          fill="none"
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={theme.guide.strokeWidth}
          strokeDasharray="2 2"
          opacity={theme.guide.structOpacity}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <GripFrame
          x={bx}
          y={by}
          w={CB_BOX.size}
          h={CB_BOX.size}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={bx}
          x2={bx + CB_BOX.size}
          y={by - hitOffset - 8}
          label={`${CB_BOX.size} · r7`}
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={bx - hitOffset - 8}
          y1={by - hitOffset}
          y2={by - hitOffset + 44}
          label="hit 44"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureH
          x1={bx + CB_BOX.size}
          x2={labelX}
          y={by + CB_BOX.size + 16}
          label={`${CB_ROW.labelGap}`}
          labelYOffset={10}
          className="note-stamp"
          style={beat(stampBeat(2))}
        />
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 7. Radio Group                                                             */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/radio-group.tsx & RadioGroupShowcase:
// variant="card" selectable squircle cards (rounded-[14px], p-3.5) with
// 20px radio circle (size-5) + 8px inner dot (size-2), "Studio" and "Starter".

const RG_CARD = {
  w: 152,
  h: 34,
  r: 10,
  gap: 8,
  padX: 12,
  circle: 16,
  dot: 6.4,
  textGap: 10,
  font: 12,
} as const

const RG_ROWS = ["Studio", "Starter"] as const
const RG_X = (220 - RG_CARD.w) / 2
const RG_TOTAL_H = RG_CARD.h * 2 + RG_CARD.gap
const RG_Y = (140 - RG_TOTAL_H) / 2
const RG_CY = (i: number) => RG_Y + i * (RG_CARD.h + RG_CARD.gap) + RG_CARD.h / 2
const RG_CIRCLE_CX = RG_X + RG_CARD.padX + RG_CARD.circle / 2
const RG_LABEL_X = RG_X + RG_CARD.padX + RG_CARD.circle + RG_CARD.textGap
const RG_PITCH = RG_CARD.h + RG_CARD.gap

function RadioGroupBlueprint() {
  const theme = draftTheme
  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-rg-dot-off,
        .blueprint .bp-rg-dot-on {
          transform-box: fill-box;
          transform-origin: center;
          transition:
            transform var(--motion-dur-bounce) var(--motion-ease-bounce),
            opacity var(--motion-dur-base) ease-out;
        }
        .blueprint .bp-rg-dot-off {
          transform: scale(1);
          opacity: 0.85;
        }
        .blueprint .bp-rg-dot-on {
          transform: scale(0);
          opacity: 0;
        }
        .group:hover .blueprint .bp-rg-dot-off,
        .group:focus-visible .blueprint .bp-rg-dot-off {
          transform: scale(0);
          opacity: 0;
          transition-delay: var(--motion-dur-base);
        }
        .group:hover .blueprint .bp-rg-dot-on,
        .group:focus-visible .blueprint .bp-rg-dot-on {
          transform: scale(1);
          opacity: 1;
          transition-delay: var(--motion-dur-base);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-rg-dot-off,
          .blueprint .bp-rg-dot-on {
            transition: none;
          }
        }
      `}</style>
      {/* Card row 0 (starts checked at rest wireframe, dims as selection moves on hover) */}
      <path
        d={squircleRectPath(RG_X, RG_Y, RG_CARD.w, RG_CARD.h, RG_CARD.r)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_INK_MORPH} fill-transparent stroke-current opacity-60 group-hover:fill-transparent group-hover:stroke-(--color-border) group-hover:opacity-100 group-focus-visible:stroke-(--color-border) group-focus-visible:opacity-100`}
      />
      {/* Card row 1 (gains active card surface + border on hover) */}
      <path
        d={squircleRectPath(
          RG_X,
          RG_Y + RG_PITCH,
          RG_CARD.w,
          RG_CARD.h,
          RG_CARD.r
        )}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        style={beat("120ms")}
        className={`ink-draw ${DRAFT_INK_MORPH} fill-transparent stroke-current opacity-35 group-hover:fill-(--color-fg)/8 group-hover:stroke-(--color-border-strong) group-hover:opacity-100 group-focus-visible:fill-(--color-fg)/8 group-focus-visible:stroke-(--color-border-strong) group-focus-visible:opacity-100`}
      />

      {RG_ROWS.map((label, i) => {
        const cy = RG_CY(i)
        const activeOnHover = i === 1
        return (
          <g key={label}>
            <circle
              cx={RG_CIRCLE_CX}
              cy={cy}
              r={RG_CARD.circle / 2}
              strokeWidth={1.35}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
              style={beat(i === 0 ? DRAFT_BEAT.outline : "140ms")}
              className={`ink-draw ${DRAFT_INK_MORPH} ${
                activeOnHover
                  ? "fill-transparent stroke-current opacity-50 group-hover:fill-(--color-fg) group-hover:stroke-(--color-fg) group-hover:opacity-100 group-focus-visible:fill-(--color-fg) group-focus-visible:stroke-(--color-fg) group-focus-visible:opacity-100"
                  : "fill-transparent stroke-current opacity-85 group-hover:stroke-(--color-border-strong) group-focus-visible:stroke-(--color-border-strong)"
              }`}
            />
            <g style={beat(DRAFT_BEAT.anatomy)} className="fade-note">
              <circle
                cx={RG_CIRCLE_CX}
                cy={cy}
                r={RG_CARD.dot / 2}
                className={
                  activeOnHover
                    ? "bp-rg-dot-on fill-(--color-bg)"
                    : "bp-rg-dot-off fill-(--color-accent)"
                }
              />
            </g>
            <text
              x={RG_LABEL_X}
              y={cy + RG_CARD.font * 0.35}
              fontSize={RG_CARD.font}
              fontWeight={500}
              fontFamily="var(--font-sans)"
              style={beat(i === 0 ? DRAFT_LABEL_BEAT : DRAFT_LABEL_ALT_BEAT)}
              className={`fade-note ${DRAFT_TEXT_SOFT}`}
            >
              {label}
            </text>
          </g>
        )
      })}

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={RG_X}
          y={RG_Y}
          w={RG_CARD.w}
          h={RG_CARD.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={RG_X}
          x2={RG_X + RG_CARD.w}
          y={RG_Y - 12}
          label="card r14 · circle 20"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={RG_X - 12}
          y1={RG_Y + RG_CARD.h}
          y2={RG_Y + RG_PITCH}
          label="8"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={RG_X + RG_CARD.w / 2}
          y={RG_Y + RG_TOTAL_H + 18}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          dot 8 · hit 44 · arrow nav
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 8. Switch                                                                  */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/switch.tsx (size="md"):
// w=48, h=28, pad=3, thumb d=22, dot=9, travel=20.
// Visual: OFF = hollow ring thumb (no dot); ON = translucent fg/16% rail + solid fg thumb + bg inner dot!

const SW = {
  trackW: 48,
  trackH: 28,
  trackRx: 14,
  inset: 3,
  thumb: 22,
  dotR: 4.5,
  travel: 20,
  labelGap: 12,
  labelW: 112,
  labelFont: 13.5,
} as const

const SW_ROW_W = SW.trackW + SW.labelGap + SW.labelW
const SW_X = (220 - SW_ROW_W) / 2
const SW_Y = (140 - SW.trackH) / 2
const SW_THUMB_CX = SW_X + SW.inset + SW.thumb / 2
const SW_THUMB_CY = SW_Y + SW.trackH / 2

function SwitchBlueprint() {
  const theme = draftTheme
  const hatchId = useId().replace(/:/g, "")

  return (
    <DraftSurface>
      <defs>
        <pattern
          id={`bp-hatch-switch-${hatchId}`}
          width="4"
          height="4"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.32"
          />
        </pattern>
      </defs>

      {/* Recessed rail: outline when off -> translucent fg/16% fill when on */}
      <rect
        x={SW_X}
        y={SW_Y}
        width={SW.trackW}
        height={SW.trackH}
        rx={SW.trackRx}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={1.5}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_INK_MORPH} fill-transparent stroke-current group-hover:fill-(--color-fg)/16 group-hover:stroke-(--color-fg)/30 group-focus-visible:fill-(--color-fg)/16 group-focus-visible:stroke-(--color-fg)/30`}
      />

      {/* Thumb: hollow ring when OFF (left) -> solid fg circle + bg inner detent dot when ON (right) */}
      <g
        style={
          {
            transformOrigin: `${SW_THUMB_CX}px ${SW_THUMB_CY}px`,
            "--bp-switch-travel": `${SW.travel}px`,
          } as CSSProperties
        }
        className="transition-transform duration-(--motion-dur-slow) ease-(--motion-ease-bounce) group-hover:translate-x-(--bp-switch-travel) group-hover:delay-(--motion-dur-base) group-focus-visible:translate-x-(--bp-switch-travel) group-focus-visible:delay-(--motion-dur-base) motion-reduce:transition-none motion-reduce:transform-none"
      >
        <circle
          cx={SW_THUMB_CX}
          cy={SW_THUMB_CY}
          r={SW.thumb / 2}
          fill={`url(#bp-hatch-switch-${hatchId})`}
          className={DRAFT_SCAFFOLD_FADE}
        />
        <circle
          cx={SW_THUMB_CX}
          cy={SW_THUMB_CY}
          r={SW.thumb / 2}
          strokeWidth={1.5}
          style={beat(DRAFT_BEAT.anatomy)}
          className={`fade-note ${DRAFT_INK_MORPH} fill-transparent stroke-current group-hover:fill-(--color-fg) group-hover:stroke-transparent group-focus-visible:fill-(--color-fg) group-focus-visible:stroke-transparent`}
        />
        {/* Inner detent dot: dashed guide at rest -> solid --color-bg dot on ON */}
        <circle
          cx={SW_THUMB_CX}
          cy={SW_THUMB_CY}
          r={SW.dotR}
          className={`${DRAFT_INK_MORPH} fill-transparent stroke-(--color-accent) stroke-[0.9] [stroke-dasharray:2_1.5] opacity-60 group-hover:fill-(--color-bg) group-hover:stroke-transparent group-hover:opacity-100 group-focus-visible:fill-(--color-bg) group-focus-visible:stroke-transparent group-focus-visible:opacity-100`}
        />
      </g>

      <text
        x={SW_X + SW.trackW + SW.labelGap}
        y={SW_THUMB_CY + SW.labelFont * 0.35}
        fontSize={SW.labelFont}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Bouncy detent
      </text>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={SW_X}
          y={SW_Y}
          w={SW.trackW}
          h={SW.trackH}
          className="note-stamp"
          style={beat(DRAFT_BEAT.handle)}
        />
        <InsetGuide
          x={SW_X + SW.inset}
          y={SW_Y + SW.inset}
          w={SW.trackW - SW.inset * 2}
          h={SW.trackH - SW.inset * 2}
          offset={0.8}
          boxX={SW_X}
          boxY={SW_Y}
          boxW={SW.trackW}
          boxH={SW.trackH}
          boxRx={SW.trackRx}
          clipOffset={0.8}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <MeasureH
          x1={SW_X}
          x2={SW_X + SW.trackW}
          y={SW_Y - 14}
          label={`${SW.trackW}`}
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={SW_X - 12}
          y1={SW_Y}
          y2={SW_Y + SW.trackH}
          label={`${SW.trackH}`}
          labelXOffset={-6}
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <g
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={theme.guide.strokeWidth}
          strokeDasharray="2 2"
          opacity={theme.guide.structOpacity}
          className="dash-march"
          style={beat(DRAFT_BEAT.hatch)}
        >
          <line
            x1={SW_THUMB_CX}
            y1={SW_Y + SW.trackH + 4}
            x2={SW_THUMB_CX}
            y2={SW_Y + SW.trackH + 9}
          />
          <line
            x1={SW_THUMB_CX + SW.travel}
            y1={SW_Y + SW.trackH + 4}
            x2={SW_THUMB_CX + SW.travel}
            y2={SW_Y + SW.trackH + 9}
          />
          <line
            x1={SW_THUMB_CX}
            y1={SW_Y + SW.trackH + 6.5}
            x2={SW_THUMB_CX + SW.travel}
            y2={SW_Y + SW.trackH + 6.5}
          />
        </g>
        <MeasureNote
          x={SW_THUMB_CX + SW.travel / 2}
          y={SW_Y + SW.trackH + 20}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          travel 20
        </MeasureNote>
        <MeasureNote
          x={SW_X + SW.trackW + 7}
          y={SW_Y + SW.trackH + 20}
          anchor="start"
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          pad 3 · dot 9
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 9. Accordion                                                               */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/accordion.tsx & AccordionShowcase:
// Default variant="flush" (hairline divide-y), right-aligned 24px circular (+)
// icon that fills solid and rotates 45deg into (x) when open!

const ACC_X = 24
const ACC_W = 172
const ACC_Y = 30
const ACC_TRIGGER_H = 34
const ACC_CONTENT_H = 22
const ACC_DIV1_Y = ACC_Y + ACC_TRIGGER_H + ACC_CONTENT_H
const ACC_DIV2_Y = ACC_DIV1_Y + ACC_TRIGGER_H
const ACC_ICON_R = 9
const ACC_ICON_CX = ACC_X + ACC_W - 12

function AccordionBlueprint() {
  const theme = draftTheme
  const cy0 = ACC_Y + ACC_TRIGGER_H / 2
  const cy1 = ACC_DIV1_Y + ACC_TRIGGER_H / 2

  return (
    <DraftSurface>
      {/* Top, middle, bottom hairline dividers matching flush Accordion */}
      {[ACC_Y, ACC_DIV1_Y, ACC_DIV2_Y].map((dy, idx) => (
        <line
          key={dy}
          x1={ACC_X}
          y1={dy}
          x2={ACC_X + ACC_W}
          y2={dy}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(`${idx * 70}ms`)}
          className={`ink-draw ${DRAFT_INK_MORPH} stroke-current group-hover:stroke-(--color-border-strong) group-focus-visible:stroke-(--color-border-strong)`}
        />
      ))}

      {/* Item 1 (open): Concentric squircle geometry + solid rotated 45deg Plus icon */}
      <text
        x={ACC_X + 4}
        y={cy0 + 4}
        fontSize={11.5}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Concentric geometry
      </text>
      <circle
        cx={ACC_ICON_CX}
        cy={cy0}
        r={ACC_ICON_R}
        strokeWidth={1.15}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`fade-note ${DRAFT_INK_MORPH} fill-(--color-fg)/85 stroke-transparent group-hover:fill-(--color-fg) group-focus-visible:fill-(--color-fg)`}
      />
      <g
        style={{
          transformOrigin: `${ACC_ICON_CX}px ${cy0}px`,
          transform: "rotate(45deg)",
        }}
      >
        <path
          d={`M${ACC_ICON_CX} ${cy0 - 4} V${cy0 + 4} M${ACC_ICON_CX - 4} ${cy0} H${ACC_ICON_CX + 4}`}
          stroke="var(--color-bg)"
          strokeWidth={1.35}
          strokeLinecap="round"
        />
      </g>

      {/* Revealed content line */}
      <text
        x={ACC_X + 4}
        y={ACC_Y + ACC_TRIGGER_H + 8}
        fontSize={10}
        fontFamily="var(--font-sans)"
        className="opacity-55 -translate-y-[2px] transition-[opacity,translate] duration-(--motion-dur-showcase) ease-(--motion-ease-in-out) group-hover:translate-y-0 group-hover:opacity-90 group-focus-visible:translate-y-0 group-focus-visible:opacity-90 motion-reduce:transition-none motion-reduce:translate-none fill-(--color-muted)"
      >
        Inner radius = outer - padding.
      </text>

      {/* Item 2 (closed): Spring disclosure + hollow (+) button */}
      <text
        x={ACC_X + 4}
        y={cy1 + 4}
        fontSize={11.5}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_ALT_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Spring disclosure
      </text>
      <circle
        cx={ACC_ICON_CX}
        cy={cy1}
        r={ACC_ICON_R}
        strokeWidth={1.15}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`fade-note ${DRAFT_INK_MORPH} fill-transparent stroke-(--color-border-strong) group-hover:stroke-(--color-accent) group-focus-visible:stroke-(--color-accent)`}
      />
      <g
        style={{ transformOrigin: `${ACC_ICON_CX}px ${cy1}px` }}
        className="transition-transform duration-(--motion-dur-slow) ease-(--motion-ease-bounce) group-hover:rotate-45 group-hover:delay-(--motion-dur-fast) group-focus-visible:rotate-45 motion-reduce:transition-none"
      >
        <path
          d={`M${ACC_ICON_CX} ${cy1 - 4} V${cy1 + 4} M${ACC_ICON_CX - 4} ${cy1} H${ACC_ICON_CX + 4}`}
          stroke="currentColor"
          strokeWidth={1.3}
          strokeLinecap="round"
          className={`${DRAFT_INK_MORPH} opacity-65 group-hover:stroke-(--color-accent) group-hover:opacity-100`}
        />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <MeasureV
          x={ACC_X - 10}
          y1={ACC_DIV1_Y}
          y2={ACC_DIV2_Y}
          label="48"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={ACC_X + ACC_W}
          y={ACC_Y - 8}
          anchor="end"
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          + → 45° close · icon 24
        </MeasureNote>
        <MeasureNote
          x={ACC_X + ACC_W / 2}
          y={ACC_DIV2_Y + 18}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          flush divide-y · spring height
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 10. Breadcrumbs                                                            */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/breadcrumbs.tsx & BreadcrumbsShowcase:
// Renders "Home › Components › Breadcrumbs", subtle rounded-[8px] link surface
// fill on hover, bold foreground current item.

const BREAD_LABELS = ["Home", "Components", "Breadcrumbs"] as const
const BREAD_TEXT_W = [30, 62, 68] as const
const BREAD_FONT = 10.5
const BREAD_LINE_H = 22
const BREAD_SEP_W = 10
const BREAD_GAP = 4

const BREAD_TOTAL_W =
  BREAD_TEXT_W[0] +
  BREAD_TEXT_W[1] +
  BREAD_TEXT_W[2] +
  (BREAD_SEP_W + BREAD_GAP * 2) * 2

const BREAD_X0 = (220 - BREAD_TOTAL_W) / 2
const BREAD_Y0 = (140 - BREAD_LINE_H) / 2
const BREAD_BASELINE = BREAD_Y0 + BREAD_LINE_H / 2 + BREAD_FONT * 0.35

function breadX(i: number) {
  let x = BREAD_X0
  for (let j = 0; j < i; j++) {
    x += BREAD_TEXT_W[j] + BREAD_GAP * 2 + BREAD_SEP_W
  }
  return x
}

function breadSep(i: number) {
  return breadX(i) + BREAD_TEXT_W[i] + BREAD_GAP
}

const BREAD_LINK_TEXT = `${DRAFT_INK_MORPH} fill-current opacity-40 group-hover:fill-(--color-muted) group-focus-visible:fill-(--color-muted) group-hover:opacity-100 group-focus-visible:opacity-100`
const BREAD_SEP_INK = `${DRAFT_INK_MORPH} stroke-current opacity-45 group-hover:stroke-(--color-subtle) group-focus-visible:stroke-(--color-subtle) group-hover:opacity-100`

function BreadcrumbsBlueprint() {
  const theme = draftTheme
  const lastIdx = BREAD_LABELS.length - 1
  const hoverPillX = breadX(1) - 4
  const hoverPillW = BREAD_TEXT_W[1] + 8

  return (
    <DraftSurface>
      {/* Subtle rounded-[8px] link hover fill matching BreadcrumbLink */}
      <path
        d={squircleRectPath(
          hoverPillX,
          BREAD_Y0 - 1,
          hoverPillW,
          BREAD_LINE_H + 2,
          6
        )}
        fill="var(--color-fg)"
        className="opacity-0 transition-opacity duration-(--motion-dur-base) group-hover:opacity-8 group-focus-visible:opacity-8"
      />
      {BREAD_LABELS.map((label, i) => (
        <g key={label}>
          <text
            x={breadX(i)}
            y={BREAD_BASELINE}
            fontSize={BREAD_FONT}
            fontWeight={i === lastIdx ? 500 : 400}
            fontFamily="var(--font-sans)"
            style={beat(`${320 + i * 70}ms`)}
            className={`fade-note ${i === lastIdx ? DRAFT_TEXT_SOFT : BREAD_LINK_TEXT}`}
          >
            {label}
          </text>
          {i < lastIdx && (
            <path
              d={`M${breadSep(i) + 3.5} ${BREAD_Y0 + 7.5}l3 3.5-3 3.5`}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1}
              fill="none"
              strokeWidth={1.3}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={beat(`${180 + i * 60}ms`)}
              className={`ink-draw ${BREAD_SEP_INK}`}
            />
          )}
        </g>
      ))}
      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={BREAD_X0 - 4}
          y={BREAD_Y0 - 1}
          w={BREAD_TOTAL_W + 8}
          h={BREAD_LINE_H + 2}
          style={beat(DRAFT_BEAT.handle)}
        />
        <g
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={theme.guide.strokeWidth}
          strokeDasharray="2 2"
          opacity={theme.guide.dimOpacity}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        >
          {[0, 1].map((i) => (
            <rect
              key={i}
              x={breadSep(i)}
              y={BREAD_Y0 + 6}
              width={BREAD_SEP_W}
              height={BREAD_SEP_W}
            />
          ))}
        </g>
        <MeasureH
          x1={BREAD_X0}
          x2={BREAD_X0 + BREAD_TOTAL_W}
          y={BREAD_Y0 - 12}
          label="h 28 · r8"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureH
          x1={breadSep(0)}
          x2={breadSep(0) + BREAD_SEP_W}
          y={BREAD_Y0 + BREAD_LINE_H + 10}
          label="chevron / slash"
          labelYOffset={10}
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 11. Tab Group                                                              */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/tabs.tsx & TabGroupShowcase:
// Tabs "Tokens", "Motion", "Anatomy" inside R14 track with p4 padding -> r10
// sliding layoutId active indicator!

const TAB_LABELS = ["Tokens", "Motion", "Anatomy"] as const

const TAB_S = 0.72
const TAB = {
  pad: 4 * TAB_S,
  gap: 2 * TAB_S,
  itemH: 34 * TAB_S,
  itemPadX: 12 * TAB_S,
  itemPadY: 6 * TAB_S,
  outerRx: 14 * TAB_S,
  innerRx: 10 * TAB_S,
  font: 10,
} as const
const TAB_ITEM_W = [72, 70, 76].map((w) => w * TAB_S)
const TAB_ITEM_X = TAB_ITEM_W.map(
  (_, i) =>
    TAB.pad + TAB_ITEM_W.slice(0, i).reduce((sum, w) => sum + w + TAB.gap, 0)
)
const TAB_W =
  TAB.pad * 2 + TAB_ITEM_W.reduce((sum, w) => sum + w, 0) + TAB.gap * 2
const TAB_H = TAB.pad * 2 + TAB.itemH
const TAB_X = (220 - TAB_W) / 2
const TAB_Y = (140 - TAB_H) / 2
const TAB_TARGET = 1
const TAB_PILL_TRAVEL = TAB_ITEM_X[TAB_TARGET] - TAB_ITEM_X[0]
const TAB_PILL_SCALE = TAB_ITEM_W[TAB_TARGET] / TAB_ITEM_W[0]
const TAB_NOTE_Y = TAB_Y + TAB_H + 16

const TAB_TEXT_CLASS = [
  `${DRAFT_INK_MORPH} fill-current opacity-80 group-hover:fill-(--color-muted) group-hover:opacity-100 group-focus-visible:fill-(--color-muted) group-focus-visible:opacity-100`,
  `${DRAFT_INK_MORPH} fill-current opacity-40 group-hover:opacity-100 group-focus-visible:opacity-100`,
  `${DRAFT_INK_MORPH} fill-current opacity-40 group-hover:fill-(--color-muted) group-hover:opacity-100 group-focus-visible:fill-(--color-muted) group-focus-visible:opacity-100`,
] as const

function TabGroupBlueprint() {
  const theme = draftTheme
  const gapX = TAB_X + TAB_ITEM_X[0] + TAB_ITEM_W[0]
  return (
    <DraftSurface>
      <path
        d={squircleRectPath(TAB_X, TAB_Y, TAB_W, TAB_H, TAB.outerRx)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_MUTED}`}
      />
      <rect
        x={TAB_X + TAB_ITEM_X[0]}
        y={TAB_Y + TAB.pad}
        width={TAB_ITEM_W[0]}
        height={TAB.itemH}
        rx={TAB.innerRx}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        style={
          {
            transformBox: "fill-box",
            transformOrigin: "left center",
            "--bp-pill-travel": `${TAB_PILL_TRAVEL}px`,
            "--bp-pill-scale": `${TAB_PILL_SCALE}`,
            ...beat(DRAFT_BEAT.anatomy),
          } as CSSProperties
        }
        className="ink-draw fill-transparent stroke-current transition-[fill,stroke,filter,translate,scale] duration-(--motion-dur-slow) ease-(--motion-ease-in-out) group-hover:translate-x-(--bp-pill-travel) group-hover:scale-x-(--bp-pill-scale) group-hover:fill-(--color-bg) group-hover:stroke-transparent group-hover:drop-shadow-sm group-hover:delay-(--motion-dur-base) group-focus-visible:translate-x-(--bp-pill-travel) group-focus-visible:scale-x-(--bp-pill-scale) group-focus-visible:fill-(--color-bg) group-focus-visible:stroke-transparent group-focus-visible:drop-shadow-sm group-focus-visible:delay-(--motion-dur-base) motion-reduce:transition-none motion-reduce:transform-none"
      />
      {TAB_LABELS.map((label, i) => (
        <text
          key={label}
          x={TAB_X + TAB_ITEM_X[i] + TAB_ITEM_W[i] / 2}
          y={TAB_Y + TAB.pad + TAB.itemH / 2 + TAB.font * 0.35}
          textAnchor="middle"
          fontSize={TAB.font}
          fontWeight={500}
          fontFamily="var(--font-sans)"
          style={beat(stampBeat(i))}
          className={`fade-note ${TAB_TEXT_CLASS[i]}`}
        >
          {label}
        </text>
      ))}
      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={TAB_X}
          y={TAB_Y}
          w={TAB_W}
          h={TAB_H}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={TAB_X}
          x2={TAB_X + TAB_W}
          y={TAB_Y - 14}
          label="R14 → r10"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <InsetGuide
          x={TAB_X + TAB.pad}
          y={TAB_Y + TAB.pad}
          w={TAB_W - TAB.pad * 2}
          h={TAB_H - TAB.pad * 2}
          offset={0.8}
          boxX={TAB_X}
          boxY={TAB_Y}
          boxW={TAB_W}
          boxH={TAB_H}
          boxRx={TAB.outerRx}
          clipOffset={0.8}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <g
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={theme.guide.strokeWidth}
          strokeDasharray="2 2"
          opacity={theme.guide.structOpacity}
          className="dash-march"
          style={beat(stampBeat(0))}
        >
          <line
            x1={gapX}
            y1={TAB_Y + TAB_H + 2}
            x2={gapX}
            y2={TAB_Y + TAB_H + 7}
          />
          <line
            x1={gapX + TAB.gap}
            y1={TAB_Y + TAB_H + 2}
            x2={gapX + TAB.gap}
            y2={TAB_Y + TAB_H + 7}
          />
        </g>
        <MeasureNote
          x={TAB_X + TAB.pad}
          y={TAB_NOTE_Y}
          anchor="start"
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          p4
        </MeasureNote>
        <MeasureNote
          x={TAB_X + TAB_W}
          y={TAB_NOTE_Y}
          anchor="end"
          className="note-stamp"
          style={beat(stampBeat(4))}
        >
          layoutId
        </MeasureNote>
        <MeasureNote
          x={gapX + TAB.gap / 2}
          y={TAB_NOTE_Y}
          className="note-stamp"
          style={beat(stampBeat(3))}
        >
          gap 2
        </MeasureNote>
        <MeasureV
          x={TAB_X - 8}
          y1={TAB_Y}
          y2={TAB_Y + TAB_H}
          label="42"
          className="note-stamp"
          style={beat(stampBeat(2))}
        />
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 12. Dropdown                                                               */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/dropdown.tsx & DropdownShowcase:
// "Layer Actions" r12 trigger, R16 floating panel (p6) with icon + shortcut
// item ("Duplicate  ⌘D"), checkbox item ("4px grid"), separator, and
// destructive red "Delete layer" row.

const DM = {
  scale: 0.56,
  width: 224,
  triggerH: 40,
  triggerRx: 12,
  triggerPadX: 14,
  chevron: 14,
  sideOffset: 8,
  panelRx: 16,
  panelPad: 6,
  itemH: 34,
  itemRx: 10,
  sepMarginY: 4,
  font: 13.5,
} as const

const DM_S = DM.scale
const DM_PANEL_H =
  DM.panelPad * 2 + DM.itemH * 3 + DM.sepMarginY * 2 + 1
const DM_X = (220 - DM.width * DM_S) / 2
const DM_TRIG = {
  x: DM_X,
  y: 18,
  w: DM.width * DM_S,
  h: DM.triggerH * DM_S,
  rx: DM.triggerRx * DM_S,
} as const
const DM_PANEL = {
  x: DM_X,
  y: DM_TRIG.y + DM_TRIG.h + DM.sideOffset * DM_S,
  w: DM.width * DM_S,
  h: DM_PANEL_H * DM_S,
  rx: DM.panelRx * DM_S,
} as const
const DM_INSET = DM.panelPad * DM_S
const DM_ITEM = {
  x: DM_PANEL.x + DM_INSET,
  w: DM_PANEL.w - DM_INSET * 2,
  h: DM.itemH * DM_S,
  rx: DM.itemRx * DM_S,
} as const
const DM_ITEM_Y = [
  DM_PANEL.y + DM_INSET,
  DM_PANEL.y + DM_INSET + DM_ITEM.h,
  DM_PANEL.y + DM_INSET + DM_ITEM.h * 2 + DM.sepMarginY * 2 * DM_S + 0.5,
] as const
const DM_SEP_Y = DM_ITEM_Y[1] + DM_ITEM.h + DM.sepMarginY * DM_S
const DM_FONT = DM.font * DM_S

function DropdownBlueprint() {
  const theme = draftTheme
  const trigCy = DM_TRIG.y + DM_TRIG.h / 2
  const rowTextX = DM_ITEM.x + 17

  return (
    <DraftSurface>
      {/* Floating R16 Menu Panel */}
      <path
        d={squircleRectPath(
          DM_PANEL.x,
          DM_PANEL.y,
          DM_PANEL.w,
          DM_PANEL.h,
          DM_PANEL.rx
        )}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_DETAIL_BEAT.a)}
        className={`ink-draw ${DRAFT_FILL_PANEL} group-hover:drop-shadow-md`}
      />
      {/* Highlighted first item (Duplicate) */}
      <path
        d={squircleRectPath(
          DM_ITEM.x,
          DM_ITEM_Y[0],
          DM_ITEM.w,
          DM_ITEM.h,
          DM_ITEM.rx
        )}
        fill="currentColor"
        className="opacity-0 transition-opacity duration-(--motion-dur-showcase) group-hover:opacity-10 group-hover:delay-(--motion-dur-base) group-focus-visible:opacity-10 motion-reduce:transition-none"
      />
      {/* Row 0: Copy glyph + Duplicate + shortcut */}
      <rect
        x={DM_ITEM.x + 6}
        y={DM_ITEM_Y[0] + DM_ITEM.h / 2 - 3.5}
        width={6.5}
        height={6.5}
        rx={1.5}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.9}
        opacity={0.55}
      />
      <text
        x={rowTextX}
        y={DM_ITEM_Y[0] + DM_ITEM.h / 2 + DM_FONT * 0.35}
        fontSize={DM_FONT}
        fontFamily="var(--font-sans)"
        style={beat("360ms")}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Duplicate
      </text>
      <text
        x={DM_ITEM.x + DM_ITEM.w - 6}
        y={DM_ITEM_Y[0] + DM_ITEM.h / 2 + 2.5}
        textAnchor="end"
        fontSize={6.5}
        fontFamily="var(--font-mono)"
        fill="var(--color-subtle)"
        opacity={0.75}
      >
        ⌘D
      </text>

      {/* Row 1: Checkbox item */}
      <path
        d={`M${DM_ITEM.x + 6} ${DM_ITEM_Y[1] + DM_ITEM.h / 2} l2 2 3.5 -4`}
        fill="none"
        stroke="var(--bp-accent, var(--color-accent))"
        strokeWidth={1.15}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={rowTextX}
        y={DM_ITEM_Y[1] + DM_ITEM.h / 2 + DM_FONT * 0.35}
        fontSize={DM_FONT}
        fontFamily="var(--font-sans)"
        style={beat("430ms")}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        4px grid
      </text>

      {/* Separator */}
      <line
        x1={DM_ITEM.x}
        y1={DM_SEP_Y}
        x2={DM_ITEM.x + DM_ITEM.w}
        y2={DM_SEP_Y}
        stroke="currentColor"
        strokeWidth={0.7}
        opacity={0.3}
      />

      {/* Row 2: Destructive item */}
      <path
        d={`M${DM_ITEM.x + 6.5} ${DM_ITEM_Y[2] + DM_ITEM.h / 2 - 2.5} h5.5 v5.5 h-5.5 z`}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.85}
        className="opacity-45 group-hover:stroke-(--color-error) group-hover:opacity-90"
      />
      <text
        x={rowTextX}
        y={DM_ITEM_Y[2] + DM_ITEM.h / 2 + DM_FONT * 0.35}
        fontSize={DM_FONT}
        fontFamily="var(--font-sans)"
        style={beat("500ms")}
        className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-error) group-focus-visible:fill-(--color-error)`}
      >
        Delete layer
      </text>

      {/* Trigger: Actions */}
      <path
        d={squircleRectPath(
          DM_TRIG.x,
          DM_TRIG.y,
          DM_TRIG.w,
          DM_TRIG.h,
          DM_TRIG.rx
        )}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <text
        x={DM_TRIG.x + DM_TRIG.w / 2}
        y={trigCy + DM_FONT * 0.35}
        textAnchor="middle"
        fontSize={DM_FONT}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Actions
      </text>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={DM_PANEL.x}
          y={DM_PANEL.y}
          w={DM_PANEL.w}
          h={DM_PANEL.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureV
          x={DM_X - 10}
          y1={DM_TRIG.y}
          y2={DM_TRIG.y + DM_TRIG.h}
          label="40"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={DM_X - 10}
          y1={DM_TRIG.y + DM_TRIG.h}
          y2={DM_PANEL.y}
          label="8"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={DM_PANEL.x - 6}
          y={DM_PANEL.y + DM_PANEL.h / 2}
          anchor="end"
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          p6
        </MeasureNote>
        <MeasureNote
          x={DM_PANEL.x + DM_PANEL.w + 8}
          y={DM_TRIG.y + DM_TRIG.h / 2 + 2.5}
          anchor="start"
          className="note-stamp"
          style={beat(stampBeat(3))}
        >
          r12
        </MeasureNote>
        <MeasureNote
          x={DM_PANEL.x + DM_PANEL.w + 8}
          y={DM_ITEM_Y[0] + DM_ITEM.h / 2 + 2.5}
          anchor="start"
          className="note-stamp"
          style={beat(stampBeat(4))}
        >
          R16 → r10
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 13. Select                                                                 */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/select.tsx & SelectShowcase:
// r12 trigger ("Fast Spring"), visible searchable R16 listbox at rest with top
// filter bar ("Filter curves...") + active selected row with Checkmark.

const SEL_S = 0.56
const SEL = {
  w: 224 * SEL_S,
  triggerH: 44 * SEL_S,
  rx: 12 * SEL_S,
  panelRx: 16 * SEL_S,
  itemRx: 10 * SEL_S,
  padX: 14 * SEL_S,
  gap: 8 * SEL_S,
  panelPad: 5 * SEL_S,
  searchH: 30 * SEL_S,
  itemH: 30 * SEL_S,
  font: 13.5 * SEL_S,
} as const

const SEL_X = (220 - SEL.w) / 2
const SEL_Y = 14
const SEL_PANEL_Y = SEL_Y + SEL.triggerH + SEL.gap
const SEL_PANEL_H = SEL.searchH + 4 + SEL.panelPad * 2 + SEL.itemH * 2
const SEL_ITEMS = ["Fast Spring", "Settle Spring"] as const

function SelectBlueprint() {
  const theme = draftTheme
  const trigCy = SEL_Y + SEL.triggerH / 2
  const chevX = SEL_X + SEL.w - 15
  const searchY = SEL_PANEL_Y + 4
  const itemsStartY = searchY + SEL.searchH + 5

  return (
    <DraftSurface>
      {/* Searchable listbox panel (visible wireframe at rest, elevated popover on hover) */}
      <path
        d={squircleRectPath(
          SEL_X,
          SEL_PANEL_Y,
          SEL.w,
          SEL_PANEL_H,
          SEL.panelRx
        )}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_DETAIL_BEAT.a)}
        className={`ink-draw ${DRAFT_FILL_PANEL} group-hover:drop-shadow-md`}
      />

      {/* Searchable filter input inside top of listbox */}
      <path
        d={squircleRectPath(
          SEL_X + 5,
          searchY,
          SEL.w - 10,
          SEL.searchH,
          5.5
        )}
        fill="var(--color-fg)"
        className="opacity-5"
      />
      <circle
        cx={SEL_X + 12}
        cy={searchY + SEL.searchH / 2 - 0.5}
        r={2.5}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.9}
        opacity={0.5}
      />
      <line
        x1={SEL_X + 13.8}
        y1={searchY + SEL.searchH / 2 + 1.3}
        x2={SEL_X + 15.5}
        y2={searchY + SEL.searchH / 2 + 3}
        stroke="currentColor"
        strokeWidth={0.9}
        strokeLinecap="round"
        opacity={0.5}
      />
      <text
        x={SEL_X + 19}
        y={searchY + SEL.searchH / 2 + 2.5}
        fontSize={7}
        fontFamily="var(--font-sans)"
        fill="var(--color-subtle)"
      >
        Filter curves...
      </text>
      <line
        x1={SEL_X + 1}
        y1={itemsStartY - 3}
        x2={SEL_X + SEL.w - 1}
        y2={itemsStartY - 3}
        stroke="currentColor"
        strokeWidth={0.6}
        opacity={0.22}
      />

      {/* Selected item tint + rows */}
      <path
        d={squircleRectPath(
          SEL_X + SEL.panelPad,
          itemsStartY,
          SEL.w - SEL.panelPad * 2,
          SEL.itemH,
          SEL.itemRx
        )}
        fill="var(--bp-accent, var(--color-accent))"
        className="opacity-12 transition-opacity duration-(--motion-dur-base) group-hover:opacity-18"
      />
      {SEL_ITEMS.map((label, i) => {
        const iy = itemsStartY + i * SEL.itemH
        return (
          <g key={label}>
            <text
              x={SEL_X + SEL.panelPad + 7}
              y={iy + SEL.itemH / 2 + SEL.font * 0.35}
              fontSize={SEL.font}
              fontWeight={i === 0 ? 500 : 400}
              fontFamily="var(--font-sans)"
              className={`fade-note ${DRAFT_INK_MORPH} fill-current ${i === 0 ? "opacity-85 group-hover:opacity-100" : "opacity-45 group-hover:opacity-75"}`}
            >
              {label}
            </text>
            {i === 0 && (
              <path
                d={`M${SEL_X + SEL.w - 15} ${iy + SEL.itemH / 2} l2 2 3.8 -4.2`}
                fill="none"
                stroke="var(--bp-accent, var(--color-accent))"
                strokeWidth={1.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        )
      })}

      {/* Select Trigger */}
      <path
        d={squircleRectPath(SEL_X, SEL_Y, SEL.w, SEL.triggerH, SEL.rx)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <text
        x={SEL_X + SEL.padX}
        y={trigCy + SEL.font * 0.35}
        fontSize={SEL.font}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Fast Spring
      </text>
      <g
        style={{ transformOrigin: `${chevX + 4}px ${trigCy}px` }}
        className="transition-transform duration-(--motion-dur-base) ease-(--motion-ease-in-out) group-hover:rotate-180 group-hover:delay-(--motion-dur-base) group-focus-visible:rotate-180 motion-reduce:transition-none"
      >
        <path
          d={`M${chevX} ${trigCy - 1.5} l4 3.5 4 -3.5`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.65}
        />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={SEL_X}
          y={SEL_Y}
          w={SEL.w}
          h={SEL.triggerH}
          className="note-stamp"
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureV
          x={SEL_X - 10}
          y1={SEL_Y}
          y2={SEL_Y + SEL.triggerH}
          label="44"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={SEL_X - 10}
          y1={SEL_Y + SEL.triggerH}
          y2={SEL_PANEL_Y}
          label="8"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={SEL_X + SEL.w + 8}
          y={trigCy + 2.5}
          anchor="start"
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          r12
        </MeasureNote>
        <MeasureNote
          x={SEL_X + SEL.w + 8}
          y={searchY + SEL.searchH / 2 + 2.5}
          anchor="start"
          className="note-stamp"
          style={beat(stampBeat(3))}
        >
          searchable
        </MeasureNote>
        <MeasureNote
          x={SEL_X + SEL.w + 8}
          y={itemsStartY + SEL.itemH}
          anchor="start"
          className="note-stamp"
          style={beat(stampBeat(4))}
        >
          R16 → r10
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 14. Mascot                                                                 */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/mascot.tsx & MascotShowcase:
// Exact squircle silhouette path from mascot.tsx scaled from 40x40 viewBox
// (size-16 = 64px in showcase), with tall capsule cutout eyes (4 x 8.8, gap 4.4)
// and upward settle hover pose (y -1.5, scale 1.07).

const MSC_S = 1.9
const MSC_DRAW_SIZE = 28 * MSC_S // silhouette bounds in 40x40 (6..34) = 53.2px
const MSC_X = 220 / 2 - 20 * MSC_S
const MSC_Y = 140 / 2 - 20 * MSC_S
const MSC_BOX_X = (220 - MSC_DRAW_SIZE) / 2
const MSC_BOX_Y = (140 - MSC_DRAW_SIZE) / 2

const mscPx = (v: number) => +(MSC_X + v * MSC_S).toFixed(2)
const mscPy = (v: number) => +(MSC_Y + v * MSC_S).toFixed(2)

// Exact path from src/components/ui/mascot.tsx SHAPE_SPECS.squircle, pre-scaled
// into 220x140 space so pathLength={1} ink-draw strokes the full face outline.
const MSC_SQUIRCLE_PATH = [
  `M ${mscPx(20)} ${mscPy(6)}`,
  `C ${mscPx(30.5)} ${mscPy(6)} ${mscPx(34)} ${mscPy(9.5)} ${mscPx(34)} ${mscPy(20)}`,
  `C ${mscPx(34)} ${mscPy(30.5)} ${mscPx(30.5)} ${mscPy(34)} ${mscPx(20)} ${mscPy(34)}`,
  `C ${mscPx(9.5)} ${mscPy(34)} ${mscPx(6)} ${mscPy(30.5)} ${mscPx(6)} ${mscPy(20)}`,
  `C ${mscPx(6)} ${mscPy(9.5)} ${mscPx(9.5)} ${mscPy(6)} ${mscPx(20)} ${mscPy(6)} Z`,
].join(" ")

const MSC_EYE_W = 4 * MSC_S
const MSC_EYE_H = 8.8 * MSC_S
const MSC_EYE_GAP = 4.4 * MSC_S
const MSC_EYE_RX = 2 * MSC_S
const MSC_EYE_Y = MSC_Y + 15.6 * MSC_S
const MSC_LEFT_EYE_X = MSC_X + (20 - 4.4 / 2 - 4) * MSC_S
const MSC_RIGHT_EYE_X = MSC_X + (20 + 4.4 / 2) * MSC_S

function MascotBlueprint() {
  const theme = draftTheme
  const hatchId = useId().replace(/:/g, "")

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-mascot-head,
        .blueprint .bp-mascot-eye {
          transform-box: fill-box;
          transform-origin: center;
          transition: transform var(--motion-dur-slow) var(--motion-ease-out), fill var(--motion-dur-slow) var(--motion-ease-in-out), stroke var(--motion-dur-slow) var(--motion-ease-in-out);
        }
        .group:hover .blueprint .bp-mascot-head,
        .group:focus-visible .blueprint .bp-mascot-head {
          transform: translateY(-2px);
        }
        .group:hover .blueprint .bp-mascot-eye,
        .group:focus-visible .blueprint .bp-mascot-eye {
          transform: translate(-1px, -1.5px);
          transition-delay: var(--motion-dur-base);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-mascot-head,
          .blueprint .bp-mascot-eye {
            transition: none;
            transform: none;
          }
        }
      `}</style>
      <defs>
        <pattern
          id={`bp-hatch-mascot-${hatchId}`}
          width="4"
          height="4"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.32"
          />
        </pattern>
      </defs>

      <g className="bp-mascot-head">
        <path
          d={MSC_SQUIRCLE_PATH}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_SOLID}`}
        />
        <path
          d={MSC_SQUIRCLE_PATH}
          fill={`url(#bp-hatch-mascot-${hatchId})`}
          style={beat(DRAFT_BEAT.hatch)}
          className={`fade-note ${DRAFT_SCAFFOLD_FADE}`}
        />

        {[MSC_LEFT_EYE_X, MSC_RIGHT_EYE_X].map((ex) => (
          <rect
            key={ex}
            x={ex}
            y={MSC_EYE_Y}
            width={MSC_EYE_W}
            height={MSC_EYE_H}
            rx={MSC_EYE_RX}
            strokeWidth={1.15}
            style={beat(DRAFT_BEAT.anatomy)}
            className="fade-note bp-mascot-eye fill-(--color-bg) stroke-current group-hover:fill-(--color-bg) group-hover:stroke-transparent group-focus-visible:fill-(--color-bg) group-focus-visible:stroke-transparent"
          />
        ))}
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={MSC_BOX_X}
          y={MSC_BOX_Y}
          w={MSC_DRAW_SIZE}
          h={MSC_DRAW_SIZE}
          style={beat(DRAFT_BEAT.handle)}
        />
        <InsetGuide
          x={MSC_LEFT_EYE_X}
          y={MSC_EYE_Y}
          w={MSC_EYE_W * 2 + MSC_EYE_GAP}
          h={MSC_EYE_H}
          offset={0.8}
          boxX={MSC_BOX_X}
          boxY={MSC_BOX_Y}
          boxW={MSC_DRAW_SIZE}
          boxH={MSC_DRAW_SIZE}
          boxRx={14}
          clipOffset={0.8}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <MeasureH
          x1={MSC_BOX_X}
          x2={MSC_BOX_X + MSC_DRAW_SIZE}
          y={MSC_BOX_Y - 12}
          label="64×64"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={MSC_BOX_X - 10}
          y1={MSC_BOX_Y}
          y2={MSC_BOX_Y + MSC_DRAW_SIZE}
          label="40"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={MSC_BOX_X + MSC_DRAW_SIZE / 2}
          y={MSC_BOX_Y + MSC_DRAW_SIZE + 18}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          8 shapes · idle blink &amp; peek
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 15. Credit Card                                                            */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/credit-card.tsx & CreditCardShowcase:
// ISO 7810 1.586:1 squircle card (r18), issuer + contactless arcs, holder/expiry/PAN,
// Visa network mark at bottom-right, and bouncy 3D cursor-tilt response on hover.

const CC = {
  w: 148,
  h: 93,
  r: 11,
  padX: 12,
  padY: 11,
  badgeW: 26,
  badgeH: 15,
  badgeR: 3.5,
} as const

const CC_X = (220 - CC.w) / 2
const CC_Y = (140 - CC.h) / 2 - 2
const CC_NFC_X = CC_X + CC.w - CC.padX - 9
const CC_NFC_Y = CC_Y + CC.padY + 6
const CC_BADGE_X = CC_X + CC.w - CC.padX - CC.badgeW
const CC_BADGE_Y = CC_Y + CC.h - CC.padY - CC.badgeH

function CreditCardBlueprint() {
  const theme = draftTheme
  const hatchId = useId().replace(/:/g, "")

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-cc-card {
          transform-box: fill-box;
          transform-origin: center;
          transition: transform var(--motion-dur-bounce) var(--motion-ease-bounce);
        }
        .group:hover .blueprint .bp-cc-card,
        .group:focus-visible .blueprint .bp-cc-card {
          transform: perspective(440px) rotateX(9deg) rotateY(-12deg) scale(1.03);
          transition-delay: var(--motion-dur-base);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-cc-card {
            transition: none;
            transform: none;
          }
        }
      `}</style>
      <defs>
        <pattern
          id={`bp-hatch-cc-${hatchId}`}
          width="4"
          height="4"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4"
            stroke="currentColor"
            strokeWidth="0.75"
            opacity="0.22"
          />
        </pattern>
      </defs>

      <g className="bp-cc-card">
        <path
          d={squircleRectPath(CC_X, CC_Y, CC.w, CC.h, CC.r)}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_SOLID}`}
        />
        <path
          d={squircleRectPath(CC_X, CC_Y, CC.w, CC.h, CC.r)}
          fill={`url(#bp-hatch-cc-${hatchId})`}
          style={beat(DRAFT_BEAT.hatch)}
          className={`fade-note ${DRAFT_SCAFFOLD_FADE}`}
        />

        {/* Top-left issuer mark */}
        <text
          x={CC_X + CC.padX}
          y={CC_Y + CC.padY + 7.5}
          fontSize={8.5}
          fontWeight={600}
          fontFamily="var(--font-sans)"
          textRendering="geometricPrecision"
          style={beat(DRAFT_LABEL_BEAT)}
          className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg)`}
        >
          Untitled.
        </text>

        {/* Top-right contactless wave arcs */}
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth={1.1}
          strokeLinecap="round"
          style={beat(DRAFT_BEAT.anatomy)}
          className={`fade-note ${DRAFT_INK_MORPH} opacity-55 group-hover:stroke-(--color-bg) group-hover:opacity-95 group-focus-visible:stroke-(--color-bg) group-focus-visible:opacity-95`}
        >
          <path d={`M${CC_NFC_X} ${CC_NFC_Y - 2} a 3 3 0 0 1 0 4`} />
          <path d={`M${CC_NFC_X + 2.5} ${CC_NFC_Y - 3.6} a 5.2 5.2 0 0 1 0 7.2`} />
          <path d={`M${CC_NFC_X + 5} ${CC_NFC_Y - 5.2} a 7.4 7.4 0 0 1 0 10.4`} />
        </g>

        {/* Bottom-left cardholder, expiry, and PAN */}
        <text
          x={CC_X + CC.padX}
          y={CC_Y + CC.h - CC.padY - 12}
          fontSize={5.6}
          fontWeight={500}
          letterSpacing={0.35}
          fontFamily="var(--font-sans)"
          textRendering="geometricPrecision"
          style={beat(DRAFT_LABEL_ALT_BEAT)}
          className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg)`}
        >
          JOHN DOE · 06/28
        </text>
        <text
          x={CC_X + CC.padX}
          y={CC_Y + CC.h - CC.padY - 2.5}
          fontSize={6.2}
          fontWeight={500}
          letterSpacing={0.25}
          fontFamily="var(--font-mono)"
          textRendering="geometricPrecision"
          style={beat(DRAFT_LABEL_ALT_BEAT)}
          className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg)`}
        >
          1234 1234 1234 1234
        </text>

        {/* Bottom-right vendor badge (Visa default) */}
        <path
          d={squircleRectPath(
            CC_BADGE_X,
            CC_BADGE_Y,
            CC.badgeW,
            CC.badgeH,
            CC.badgeR
          )}
          strokeWidth={1}
          style={beat(DRAFT_DETAIL_BEAT.a)}
          className={`fade-note ${DRAFT_INK_MORPH} fill-transparent stroke-(--color-accent) opacity-75 group-hover:fill-(--color-bg)/15 group-hover:stroke-(--color-bg)/35 group-hover:opacity-100 group-focus-visible:fill-(--color-bg)/15 group-focus-visible:stroke-(--color-bg)/35 group-focus-visible:opacity-100`}
        />
        <g
          transform={`translate(${CC_BADGE_X + 4.48}, ${CC_BADGE_Y - 1.02}) scale(0.71)`}
          style={beat(DRAFT_DETAIL_BEAT.b)}
          className={`fade-note ${DRAFT_INK_MORPH} fill-(--color-accent) opacity-90 group-hover:fill-(--color-bg) group-hover:opacity-100 group-focus-visible:fill-(--color-bg) group-focus-visible:opacity-100`}
        >
          <path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" />
        </g>
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={CC_X}
          y={CC_Y}
          w={CC.w}
          h={CC.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <InsetGuide
          x={CC_X + CC.padX}
          y={CC_Y + CC.padY}
          w={CC.w - CC.padX * 2}
          h={CC.h - CC.padY * 2}
          offset={0.8}
          boxX={CC_X}
          boxY={CC_Y}
          boxW={CC.w}
          boxH={CC.h}
          boxRx={CC.r}
          clipOffset={0.8}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <MeasureH
          x1={CC_X}
          x2={CC_X + CC.w}
          y={CC_Y - 10}
          label="1.586:1 · r18"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={CC_X - 10}
          y1={CC_Y}
          y2={CC_Y + CC.h}
          label="212"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={CC_X + CC.w / 2}
          y={CC_Y + CC.h + 15}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          3D spring · proximity 140 · visa
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 16. Tooltip                                                                */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/tooltip.tsx:
// Squircle r10 floating tooltip ("Duplicate  ⌘D") anchored 8px above a trigger.

const TT_TRIG = { x: 76, y: 80, w: 68, h: 28, rx: 8 } as const
const TT_TIP = { x: 56, y: 40, w: 108, h: 26, rx: 8.5 } as const

function TooltipBlueprint() {
  const theme = draftTheme
  const tipCy = TT_TIP.y + TT_TIP.h / 2
  const trigCy = TT_TRIG.y + TT_TRIG.h / 2

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-tt-tip {
          transform-box: fill-box;
          transform-origin: bottom center;
          transition: transform var(--motion-dur-base) var(--motion-ease-out);
        }
        .group:hover .blueprint .bp-tt-tip,
        .group:focus-visible .blueprint .bp-tt-tip {
          transform: translateY(-2px);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-tt-tip {
            transition: none;
            transform: none;
          }
        }
      `}</style>

      {/* Trigger button */}
      <path
        d={squircleRectPath(TT_TRIG.x, TT_TRIG.y, TT_TRIG.w, TT_TRIG.h, TT_TRIG.rx)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <text
        x={TT_TRIG.x + TT_TRIG.w / 2}
        y={trigCy + 3.2}
        textAnchor="middle"
        fontSize={9.5}
        fontFamily="var(--font-sans)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        Hover
      </text>

      {/* Squircle Tooltip Bubble */}
      <g className="bp-tt-tip">
        <path
          d={squircleRectPath(TT_TIP.x, TT_TIP.y, TT_TIP.w, TT_TIP.h, TT_TIP.rx)}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_DETAIL_BEAT.a)}
          className={`ink-draw ${DRAFT_FILL_SOLID}`}
        />
        <text
          x={TT_TIP.x + 12}
          y={tipCy + 3.2}
          fontSize={9}
          fontFamily="var(--font-sans)"
          style={beat(DRAFT_LABEL_ALT_BEAT)}
          className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg)`}
        >
          Duplicate
        </text>
        <path
          d={squircleRectPath(TT_TIP.x + TT_TIP.w - 30, tipCy - 7, 20, 14, 4)}
          strokeWidth={0.8}
          className={`${DRAFT_INK_MORPH} fill-transparent stroke-current opacity-40 group-hover:fill-(--color-bg)/15 group-hover:stroke-transparent group-hover:opacity-100 group-focus-visible:fill-(--color-bg)/15 group-focus-visible:opacity-100`}
        />
        <text
          x={TT_TIP.x + TT_TIP.w - 20}
          y={tipCy + 2.5}
          textAnchor="middle"
          fontSize={7.5}
          fontFamily="var(--font-mono)"
          style={beat(DRAFT_LABEL_ALT_BEAT)}
          className={`fade-note ${DRAFT_TEXT_SOFT} group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg)`}
        >
          ⌘D
        </text>
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={TT_TIP.x}
          y={TT_TIP.y}
          w={TT_TIP.w}
          h={TT_TIP.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={TT_TIP.x}
          x2={TT_TIP.x + TT_TIP.w}
          y={TT_TIP.y - 12}
          label="squircle r10"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={TT_TIP.x + TT_TIP.w + 10}
          y1={TT_TIP.y + TT_TIP.h}
          y2={TT_TRIG.y}
          label="8"
          labelXOffset={5}
          labelAnchor="start"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={110}
          y={TT_TRIG.y + TT_TRIG.h + 18}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          warm-up 350ms · auto-flip · Esc
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 17. Progress                                                               */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/progress.tsx:
// 6px rounded-full track with filled bar + directional comet bloom at tip.

const PRG = { x: 28, y: 66, w: 164, h: 6, fillW: 96 } as const

function ProgressBlueprint() {
  const theme = draftTheme
  const glowId = useId().replace(/:/g, "")
  const cy = PRG.y + PRG.h / 2
  const tipX = PRG.x + PRG.fillW

  return (
    <DraftSurface>
      <defs>
        <radialGradient id={`bp-prg-glow-${glowId}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="0.55" />
          <stop offset="55%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Track */}
      <path
        d={squirclePillPath(PRG.x, PRG.y, PRG.w, PRG.h)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={0.35}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_MUTED}`}
      />

      {/* Comet Halo */}
      <ellipse
        cx={tipX}
        cy={cy}
        rx={18}
        ry={11}
        fill={`url(#bp-prg-glow-${glowId})`}
        className="opacity-35 transition-opacity duration-(--motion-dur-showcase) group-hover:opacity-100 group-focus-visible:opacity-100"
      />

      {/* Filled Bar */}
      <path
        d={squirclePillPath(PRG.x, PRG.y, PRG.fillW, PRG.h)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`ink-draw ${DRAFT_FILL_SOLID}`}
      />

      {/* Luminous Tip Needle */}
      <line
        x1={tipX - 2}
        y1={PRG.y - 1}
        x2={tipX - 2}
        y2={PRG.y + PRG.h + 1}
        stroke="var(--bp-accent, var(--color-accent))"
        strokeWidth={2}
        strokeLinecap="round"
        style={beat(DRAFT_DETAIL_BEAT.a)}
        className="fade-note"
      />

      {/* Player timestamps */}
      <text
        x={PRG.x}
        y={PRG.y + PRG.h + 15}
        fontSize={7.5}
        fontFamily="var(--font-mono)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        00:56
      </text>
      <text
        x={PRG.x + PRG.w}
        y={PRG.y + PRG.h + 15}
        textAnchor="end"
        fontSize={7.5}
        fontFamily="var(--font-mono)"
        style={beat(DRAFT_LABEL_BEAT)}
        className={`fade-note ${DRAFT_TEXT_SOFT}`}
      >
        03:32
      </text>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <MeasureH
          x1={PRG.x}
          x2={PRG.x + PRG.w}
          y={PRG.y - 16}
          label="comet flare · 58%"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={PRG.x - 10}
          y1={PRG.y}
          y2={PRG.y + PRG.h}
          label="6"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={110}
          y={PRG.y + PRG.h + 30}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          dual-theme caustic · GPU translateX
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 18. Slider                                                                 */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/slider.tsx:
// Knobless 6px pill track with solid fill that bulges 2x vertically on press
// and springs back with a bounce on release.

const SL = { x: 28, y: 67, w: 164, h: 6, bulgeH: 12, fillW: 98 } as const

function SliderBlueprint() {
  const theme = draftTheme
  const cy = SL.y + SL.h / 2
  const bulgeY = cy - SL.bulgeH / 2

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-sl-bar {
          transform-origin: 110px ${cy}px;
          transition: transform var(--motion-dur-bounce) var(--motion-ease-bounce);
        }
        .group:hover .blueprint .bp-sl-bar,
        .group:focus-visible .blueprint .bp-sl-bar {
          transform: scaleY(2);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-sl-bar {
            transition: none;
            transform: none;
          }
        }
      `}</style>

      {/* 2x bulge envelope guide */}
      <path
        d={squirclePillPath(SL.x, bulgeY, SL.w, SL.bulgeH)}
        fill="none"
        stroke="var(--bp-accent, var(--color-accent))"
        strokeWidth={theme.guide.strokeWidth}
        strokeDasharray="3 3"
        opacity={theme.guide.structOpacity}
        style={beat(DRAFT_BEAT.guide)}
        className={`dash-march ${DRAFT_SCAFFOLD_FADE}`}
      />

      <g className="bp-sl-bar">
        {/* Track */}
        <path
          d={squirclePillPath(SL.x, SL.y, SL.w, SL.h)}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={0.35}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_MUTED}`}
        />

        {/* Solid Fill (no glow) */}
        <path
          d={squirclePillPath(SL.x, SL.y, SL.fillW, SL.h)}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.anatomy)}
          className={`ink-draw ${DRAFT_FILL_SOLID}`}
        />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <MeasureH
          x1={SL.x}
          x2={SL.x + SL.w}
          y={SL.y - 20}
          label="knobless · 2x bulge"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={SL.x - 10}
          y1={cy - 14}
          y2={cy + 14}
          label="hit 44"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={110}
          y={SL.y + SL.h + 24}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          1:1 pointer drag · bounce settle · keyboard
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 19. Scroll Progress                                                        */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/scroll-progress.tsx:
// Fixed top-of-page comet Progress track clipped to the viewport and synced 1:1 to scroll.

const SP = {
  x: 26,
  y: 24,
  w: 168,
  h: 88,
  rx: 11,
  barH: 4,
  fillW: 84,
  hoverShift: 44,
} as const

function ScrollProgressBlueprint() {
  const theme = draftTheme
  const uid = useId().replace(/:/g, "")
  const clipId = `bp-sp-clip-${uid}`
  const contentClipId = `bp-sp-body-${uid}`
  const glowId = `bp-sp-glow-${uid}`
  const fillGradId = `bp-sp-fill-${uid}`
  const tipX = SP.x + SP.fillW
  const framePath = squircleRectPath(SP.x, SP.y, SP.w, SP.h, SP.rx)
  const innerClipPath = squircleRectPath(
    SP.x + 0.5,
    SP.y + 0.5,
    SP.w - 1,
    SP.h - 1,
    SP.rx - 0.4
  )

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-sp-bar,
        .blueprint .bp-sp-thumb,
        .blueprint .bp-sp-content {
          transition: transform var(--motion-dur-showcase) var(--motion-ease-out);
        }
        .group:hover .blueprint .bp-sp-bar,
        .group:focus-visible .blueprint .bp-sp-bar {
          transform: translateX(${SP.hoverShift}px);
        }
        .group:hover .blueprint .bp-sp-thumb,
        .group:focus-visible .blueprint .bp-sp-thumb {
          transform: translateY(18px);
        }
        .group:hover .blueprint .bp-sp-content,
        .group:focus-visible .blueprint .bp-sp-content {
          transform: translateY(-20px);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-sp-bar,
          .blueprint .bp-sp-thumb,
          .blueprint .bp-sp-content {
            transition: none;
            transform: none;
          }
        }
      `}</style>

      <defs>
        <clipPath id={clipId}>
          <path d={innerClipPath} />
        </clipPath>
        <clipPath id={contentClipId}>
          <rect
            x={SP.x + 1}
            y={SP.y + SP.barH + 2}
            width={SP.w - 14}
            height={SP.h - SP.barH - 4}
          />
        </clipPath>
        <linearGradient id={fillGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="0.55" />
          <stop offset="78%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="1" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="0.65" />
          <stop offset="50%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--bp-accent, var(--color-accent))" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Viewport panel hover backdrop */}
      <path
        d={framePath}
        className={`${DRAFT_INK_MORPH} fill-transparent stroke-transparent group-hover:fill-(--color-popover) group-focus-visible:fill-(--color-popover)`}
      />

      {/* Clipped interior viewport layers */}
      <g clipPath={`url(#${clipId})`}>
        {/* Fixed top progress rail */}
        <rect
          x={SP.x}
          y={SP.y}
          width={SP.w}
          height={SP.barH}
          fill="currentColor"
          opacity={0.14}
          style={beat(DRAFT_BEAT.anatomy)}
          className="fade-note"
        />
        <line
          x1={SP.x}
          y1={SP.y + SP.barH + 0.5}
          x2={SP.x + SP.w}
          y2={SP.y + SP.barH + 0.5}
          stroke="currentColor"
          strokeWidth={0.6}
          opacity={0.12}
        />

        {/* Animated comet progress fill + wake */}
        <g className="bp-sp-bar">
          <ellipse
            cx={tipX}
            cy={SP.y + SP.barH / 2 + 2}
            rx={20}
            ry={11}
            fill={`url(#${glowId})`}
            className="opacity-45 transition-opacity duration-(--motion-dur-showcase) group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
          />
          <rect
            x={SP.x - 60}
            y={SP.y}
            width={SP.fillW + 60}
            height={SP.barH}
            fill={`url(#${fillGradId})`}
            style={beat(DRAFT_DETAIL_BEAT.a)}
            className="fade-note"
          />
          <rect
            x={tipX - 2.5}
            y={SP.y + 0.5}
            width={2.5}
            height={SP.barH - 1}
            rx={1.25}
            fill="#ffffff"
            opacity={0.9}
            style={beat(DRAFT_DETAIL_BEAT.a)}
            className="fade-note"
          />
        </g>

        {/* Scrollable document wireframe */}
        <g clipPath={`url(#${contentClipId})`}>
          <g className="bp-sp-content">
            {/* Section 1 */}
            <rect
              x={SP.x + 14}
              y={SP.y + 15}
              width={24}
              height={3}
              rx={1.5}
              fill="var(--bp-accent, var(--color-accent))"
              opacity={0.75}
            />
            <rect
              x={SP.x + 14}
              y={SP.y + 23}
              width={70}
              height={4.5}
              rx={2.25}
              fill="currentColor"
              opacity={0.78}
            />
            <rect
              x={SP.x + 14}
              y={SP.y + 32}
              width={116}
              height={2.5}
              rx={1.25}
              fill="currentColor"
              opacity={0.32}
            />
            <rect
              x={SP.x + 14}
              y={SP.y + 38}
              width={88}
              height={2.5}
              rx={1.25}
              fill="currentColor"
              opacity={0.22}
            />
            <path
              d={squircleRectPath(SP.x + 14, SP.y + 47, 126, 20, 5)}
              strokeWidth={0.8}
              className="fill-(--color-fg)/5 stroke-current opacity-35"
            />

            {/* Section divider */}
            <line
              x1={SP.x + 14}
              y1={SP.y + 75}
              x2={SP.x + 140}
              y2={SP.y + 75}
              stroke="currentColor"
              strokeWidth={0.7}
              strokeDasharray="2 2"
              opacity={0.2}
            />

            {/* Section 2 (scrolls into view on hover) */}
            <rect
              x={SP.x + 14}
              y={SP.y + 84}
              width={56}
              height={4.5}
              rx={2.25}
              fill="currentColor"
              opacity={0.7}
            />
            <rect
              x={SP.x + 14}
              y={SP.y + 93}
              width={108}
              height={2.5}
              rx={1.25}
              fill="currentColor"
              opacity={0.3}
            />
            <rect
              x={SP.x + 14}
              y={SP.y + 99}
              width={80}
              height={2.5}
              rx={1.25}
              fill="currentColor"
              opacity={0.2}
            />
          </g>
        </g>

        {/* Synced right-edge scrollbar track & thumb */}
        <line
          x1={SP.x + SP.w - 7}
          y1={SP.y + 11}
          x2={SP.x + SP.w - 7}
          y2={SP.y + SP.h - 9}
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={0.14}
        />
        <rect
          x={SP.x + SP.w - 8.2}
          y={SP.y + 22}
          width={2.4}
          height={18}
          rx={1.2}
          fill="var(--bp-accent, var(--color-accent))"
          opacity={0.72}
          className="bp-sp-thumb"
        />
      </g>

      {/* Crisp squircle viewport frame */}
      <path
        d={framePath}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_INK_MORPH} fill-transparent stroke-current group-hover:stroke-(--color-border-strong) group-focus-visible:stroke-(--color-border-strong)`}
      />

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={SP.x}
          y={SP.y}
          w={SP.w}
          h={SP.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={SP.x}
          x2={SP.x + SP.w}
          y={SP.y - 11}
          label="fixed top · 0–100%"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={SP.y + SP.h + 18}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          Progress comet · window / target ref
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}
/* -------------------------------------------------------------------------- */
/* 20. Sheet                                                                  */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/sheet.tsx:
// Floating r24 squircle sheet panel sliding in with bouncy spring overshoot.

const SH_FRAME = { x: 24, y: 18, w: 172, h: 104, rx: 14 } as const
const SH_PANEL = { x: 118, y: 24, w: 72, h: 92, rx: 12 } as const

function SheetBlueprint() {
  const theme = draftTheme

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-sh-panel {
          transition: transform var(--motion-dur-bounce) var(--motion-ease-bounce);
        }
        .group:hover .blueprint .bp-sh-panel,
        .group:focus-visible .blueprint .bp-sh-panel {
          transform: translateX(-6px);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-sh-panel {
            transition: none;
            transform: none;
          }
        }
      `}</style>

      {/* Outer viewport frame */}
      <path
        d={squircleRectPath(
          SH_FRAME.x,
          SH_FRAME.y,
          SH_FRAME.w,
          SH_FRAME.h,
          SH_FRAME.rx
        )}
        fill="none"
        stroke="currentColor"
        strokeWidth={theme.guide.strokeWidth}
        strokeDasharray="3 3"
        opacity={0.4}
        style={beat(DRAFT_BEAT.guide)}
        className="dash-march"
      />

      {/* Floating bouncy squircle sheet */}
      <g className="bp-sh-panel">
        <path
          d={squircleRectPath(
            SH_PANEL.x,
            SH_PANEL.y,
            SH_PANEL.w,
            SH_PANEL.h,
            SH_PANEL.rx
          )}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_PANEL} group-hover:drop-shadow-md`}
        />

        {/* Close button square */}
        <path
          d={squircleRectPath(SH_PANEL.x + SH_PANEL.w - 18, SH_PANEL.y + 8, 10, 10, 3)}
          strokeWidth={0.8}
          className="fill-transparent stroke-current opacity-45"
        />

        {/* Header & body skeleton rows */}
        <rect
          x={SH_PANEL.x + 10}
          y={SH_PANEL.y + 12}
          width={28}
          height={4}
          rx={2}
          fill="currentColor"
          opacity={0.75}
        />
        <rect
          x={SH_PANEL.x + 10}
          y={SH_PANEL.y + 21}
          width={44}
          height={2.5}
          rx={1.25}
          fill="currentColor"
          opacity={0.35}
        />

        {/* Concentric inner card */}
        <path
          d={squircleRectPath(SH_PANEL.x + 10, SH_PANEL.y + 34, SH_PANEL.w - 20, 26, 7)}
          strokeWidth={0.9}
          className="fill-(--color-fg)/5 stroke-current opacity-55"
        />

        {/* Primary footer action */}
        <path
          d={squircleRectPath(SH_PANEL.x + 10, SH_PANEL.y + SH_PANEL.h - 20, SH_PANEL.w - 20, 11, 4)}
          className="fill-var-fg fill-current opacity-80"
        />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame
          x={SH_PANEL.x}
          y={SH_PANEL.y}
          w={SH_PANEL.w}
          h={SH_PANEL.h}
          style={beat(DRAFT_BEAT.handle)}
        />
        <MeasureH
          x1={SH_PANEL.x}
          x2={SH_PANEL.x + SH_PANEL.w}
          y={SH_FRAME.y - 10}
          label="squircle r24 · inset 12"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={SH_FRAME.y + SH_FRAME.h + 16}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          bounce spring · drag-to-dismiss · focus trap
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}


/* -------------------------------------------------------------------------- */
/* 21. Data Table                                                             */
/* -------------------------------------------------------------------------- */

function DataTableBlueprint() {
  const theme = draftTheme
  const x = 20
  const y = 20
  const w = 180
  const h = 84

  return (
    <DraftSurface>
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

      {/* Header divider */}
      <line
        x1={x}
        y1={y + 20}
        x2={x + w}
        y2={y + 20}
        stroke="currentColor"
        strokeWidth={0.85}
        opacity={0.28}
      />

      {/* Header checkbox & column labels */}
      <path
        d={squircleRectPath(x + 9, y + 6, 8, 8, 2.5)}
        strokeWidth={0.9}
        className="fill-transparent stroke-current opacity-55"
      />
      {[28, 78, 118, 152].map((cx, idx) => (
        <rect
          key={cx}
          x={x + cx}
          y={y + 8.5}
          width={idx === 0 ? 22 : 16}
          height={3}
          rx={1.5}
          fill="currentColor"
          opacity={0.45}
        />
      ))}

      {/* 3 table rows */}
      {[0, 1, 2].map((row) => {
        const ry = y + 20 + row * 21
        const checked = row === 1
        return (
          <g key={row}>
            {row > 0 && (
              <line
                x1={x}
                y1={ry}
                x2={x + w}
                y2={ry}
                stroke="currentColor"
                strokeWidth={0.65}
                opacity={0.18}
              />
            )}
            <path
              d={squircleRectPath(x + 9, ry + 6.5, 8, 8, 2.5)}
              strokeWidth={0.9}
              className={
                checked
                  ? "fill-(--color-fg) stroke-transparent"
                  : "fill-transparent stroke-current opacity-50"
              }
            />
            <rect
              x={x + 28}
              y={ry + 7.5}
              width={row === 1 ? 34 : 28}
              height={3.2}
              rx={1.6}
              fill="currentColor"
              opacity={0.72}
            />
            <rect
              x={x + 28}
              y={ry + 12.5}
              width={22}
              height={2}
              rx={1}
              fill="currentColor"
              opacity={0.3}
            />
            {/* Status pill */}
            <path
              d={squircleRectPath(x + 76, ry + 6.5, 24, 8, 3)}
              fill={
                checked
                  ? "color-mix(in srgb, var(--color-accent) 20%, transparent)"
                  : "color-mix(in srgb, var(--color-fg) 10%, transparent)"
              }
              stroke={
                checked ? "var(--bp-accent, var(--color-accent))" : "currentColor"
              }
              strokeWidth={0.75}
              opacity={checked ? 0.95 : 0.45}
            />
            {/* Mini sparkline */}
            <polyline
              points={
                row === 1
                  ? `${x + 114},${ry + 13} ${x + 121},${ry + 10} ${x + 127},${ry + 11} ${x + 134},${ry + 7}`
                  : `${x + 114},${ry + 8} ${x + 121},${ry + 11} ${x + 127},${ry + 9} ${x + 134},${ry + 13}`
              }
              fill="none"
              stroke={
                row === 1
                  ? "var(--color-success)"
                  : "var(--bp-accent, var(--color-accent))"
              }
              strokeWidth={1.15}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x={x + 148}
              y={ry + 8.5}
              width={20}
              height={3}
              rx={1.5}
              fill="currentColor"
              opacity={0.5}
            />
          </g>
        )
      })}

      {/* Floating selection bar */}
      <path
        d={squircleRectPath(54, 110, 112, 14, 5)}
        className={DRAFT_FILL_SOLID}
        strokeWidth={1}
      />
      <rect
        x={64}
        y={115.5}
        width={26}
        height={3}
        rx={1.5}
        className="fill-(--color-bg) opacity-85"
      />
      <rect
        x={102}
        y={115.5}
        width={20}
        height={3}
        rx={1.5}
        className="fill-(--color-bg) opacity-65"
      />
      <rect
        x={132}
        y={115.5}
        width={22}
        height={3}
        rx={1.5}
        className="fill-(--color-bg) opacity-65"
      />

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={x} y={y} w={w} h={h} style={beat(DRAFT_BEAT.handle)} />
        <MeasureH
          x1={x}
          x2={x + w}
          y={y - 9}
          label="squircle r18 · bulk bar"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={134}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          sort · search · checkbox selection
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 22. Date Picker                                                            */
/* -------------------------------------------------------------------------- */

function DatePickerBlueprint() {
  const theme = draftTheme
  const px = 56
  const py = 12
  const pw = 108
  const ph = 86
  const tx = px
  const ty = py + ph + 5
  const tw = 94
  const th = 16

  return (
    <DraftSurface>
      {/* Floating single-month calendar card */}
      <path
        d={squircleRectPath(px, py, pw, ph, 10)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />

      {/* Prev / Next squircle nav buttons & month label */}
      <path
        d={squircleRectPath(px + 8, py + 7, 10, 10, 3)}
        strokeWidth={0.8}
        className="fill-(--color-fg)/5 stroke-current opacity-45"
      />
      <rect
        x={px + 34}
        y={py + 10.5}
        width={40}
        height={3}
        rx={1.5}
        fill="currentColor"
        opacity={0.75}
      />
      <path
        d={squircleRectPath(px + pw - 18, py + 7, 10, 10, 3)}
        strokeWidth={0.8}
        className="fill-(--color-fg)/5 stroke-current opacity-45"
      />

      {/* Weekday pips (S M T W T F S) */}
      {[0, 1, 2, 3, 4, 5, 6].map((col) => (
        <rect
          key={`wd-${col}`}
          x={px + 12 + col * 13.5 - 2}
          y={py + 23}
          width={4}
          height={2}
          rx={1}
          fill="currentColor"
          opacity={0.35}
        />
      ))}

      {/* 5-row day grid: row 1 col 2 = today, row 2 col 3 = accent selected */}
      {[0, 1, 2, 3, 4].map((row) =>
        [0, 1, 2, 3, 4, 5, 6].map((col) => {
          const cx = px + 12 + col * 13.5
          const cy = py + 32 + row * 11
          const isToday = row === 1 && col === 2
          const isSelected = row === 2 && col === 3

          if (isSelected) {
            return (
              <path
                key={`${row}-${col}`}
                d={squircleRectPath(cx - 5, cy - 5, 10, 10, 3.2)}
                fill="var(--bp-accent, var(--color-accent))"
              />
            )
          }

          if (isToday) {
            return (
              <path
                key={`${row}-${col}`}
                d={squircleRectPath(cx - 5, cy - 5, 10, 10, 3.2)}
                fill="currentColor"
                opacity={0.14}
              />
            )
          }

          const outside =
            (row === 0 && col < 2) || (row === 4 && col > 4)
          return (
            <circle
              key={`${row}-${col}`}
              cx={cx}
              cy={cy}
              r={1.45}
              fill="currentColor"
              opacity={outside ? 0.18 : 0.42}
            />
          )
        })
      )}

      {/* Bottom MM / DD / YYYY trigger bar */}
      <path
        d={squircleRectPath(tx, ty, tw, th, 5.5)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <rect
        x={tx + 8}
        y={ty + 6.5}
        width={48}
        height={3}
        rx={1.5}
        fill="currentColor"
        opacity={0.68}
      />
      <rect
        x={tx + tw - 14}
        y={ty + 4.5}
        width={7}
        height={7}
        rx={2}
        stroke="currentColor"
        strokeWidth={0.95}
        fill="none"
        opacity={0.55}
      />

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={px} y={py} w={pw} h={ph} style={beat(DRAFT_BEAT.handle)} />
        <MeasureNote
          x={110}
          y={134}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          single month · accent day · squircle
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 23. Dialog                                                                 */
/* -------------------------------------------------------------------------- */

function DialogBlueprint() {
  const theme = draftTheme
  const fx = 22
  const fy = 16
  const fw = 176
  const fh = 104
  const dx = 52
  const dy = 28
  const dw = 116
  const dh = 80

  return (
    <DraftSurface>
      {/* Backdrop frame */}
      <path
        d={squircleRectPath(fx, fy, fw, fh, 12)}
        fill="none"
        stroke="currentColor"
        strokeWidth={theme.guide.strokeWidth}
        strokeDasharray="3 3"
        opacity={0.38}
        style={beat(DRAFT_BEAT.guide)}
        className="dash-march"
      />

      {/* Centered Dialog Card */}
      <g className="transition-transform duration-(--motion-dur-slow) ease-(--motion-ease-out) group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transition-none" style={{ transformOrigin: "110px 68px" }}>
        <path
          d={squircleRectPath(dx, dy, dw, dh, 14)}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_PANEL} group-hover:drop-shadow-md`}
        />

        {/* Close square */}
        <path
          d={squircleRectPath(dx + dw - 18, dy + 8, 10, 10, 3)}
          strokeWidth={0.8}
          className="fill-transparent stroke-current opacity-45"
        />

        {/* Title & subtitle */}
        <rect
          x={dx + 12}
          y={dy + 12}
          width={48}
          height={4.5}
          rx={2.25}
          fill="currentColor"
          opacity={0.8}
        />
        <rect
          x={dx + 12}
          y={dy + 21}
          width={84}
          height={2.5}
          rx={1.25}
          fill="currentColor"
          opacity={0.35}
        />

        {/* Concentric input field */}
        <path
          d={squircleRectPath(dx + 12, dy + 34, dw - 24, 18, 6)}
          strokeWidth={0.9}
          className="fill-(--color-fg)/5 stroke-current opacity-55"
        />

        {/* Footer buttons */}
        <path
          d={squircleRectPath(dx + dw - 62, dy + dh - 20, 22, 11, 4)}
          strokeWidth={0.8}
          className="fill-transparent stroke-current opacity-40"
        />
        <path
          d={squircleRectPath(dx + dw - 36, dy + dh - 20, 24, 11, 4)}
          className="fill-current opacity-85"
        />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={dx} y={dy} w={dw} h={dh} style={beat(DRAFT_BEAT.handle)} />
        <MeasureH
          x1={dx}
          x2={dx + dw}
          y={fy - 6}
          label="squircle r24 · centered"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={134}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          bouncy entrance · focus trap
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 24. Pagination                                                             */
/* -------------------------------------------------------------------------- */

function PaginationBlueprint() {
  const theme = draftTheme
  const x = 22
  const y = 51
  const w = 176
  const h = 38
  const labels = ["‹", "1", "2", "3", "…", "12", "›"]

  return (
    <DraftSurface>
      <path
        d={squircleRectPath(x, y, w, h, 12)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_MUTED}`}
      />

      {/* Active squircle page indicator */}
      <path
        d={squircleRectPath(x + 29, y + 5, 24, 28, 8)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        style={beat(DRAFT_BEAT.anatomy)}
        className="ink-draw fill-(--color-fg) stroke-transparent transition-transform duration-(--motion-dur-slow) ease-(--motion-ease-in-out) group-hover:translate-x-[24px] group-focus-visible:translate-x-[24px] motion-reduce:transition-none"
      />

      {labels.map((label, idx) => {
        const cx = x + 17 + idx * 24
        const isFirstPage = idx === 1
        return (
          <text
            key={`${label}-${idx}`}
            x={cx}
            y={y + 22.5}
            textAnchor="middle"
            fontSize={9}
            fontWeight={500}
            fontFamily="var(--font-sans)"
            style={beat(stampBeat(idx % 3))}
            className={`fade-note ${
              isFirstPage
                ? "fill-(--color-bg) group-hover:fill-current group-hover:opacity-60"
                : idx === 2
                  ? "fill-current opacity-60 group-hover:fill-(--color-bg) group-hover:opacity-100"
                  : "fill-current opacity-60"
            }`}
          >
            {label}
          </text>
        )
      })}

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={x} y={y} w={w} h={h} style={beat(DRAFT_BEAT.handle)} />
        <MeasureH
          x1={x}
          x2={x + w}
          y={y - 12}
          label="R18 → r12 concentric"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={y + h + 18}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          layoutId glide · bounce press
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 25. Codeblock                                                              */
/* -------------------------------------------------------------------------- */

function CodeblockBlueprint() {
  const theme = draftTheme
  const x = 24
  const y = 20
  const w = 172
  const h = 96

  return (
    <DraftSurface>
      <path
        d={squircleRectPath(x, y, w, h, 11)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />

      {/* Header bar */}
      <line
        x1={x}
        y1={y + 24}
        x2={x + w}
        y2={y + 24}
        stroke="currentColor"
        strokeWidth={0.8}
        opacity={0.25}
      />

      {/* File tabs without outer boundary */}
      <path
        d={squircleRectPath(x + 10, y + 6.5, 44, 11, 3.5)}
        className="fill-(--color-fg)/10 stroke-transparent"
      />
      <text
        x={x + 32}
        y={y + 14.2}
        textAnchor="middle"
        fontSize={6.5}
        fontFamily="var(--font-mono)"
        fill="currentColor"
      >
        theme.ts
      </text>
      <text
        x={x + 76}
        y={y + 14.2}
        textAnchor="middle"
        fontSize={6.5}
        fontFamily="var(--font-mono)"
        fill="currentColor"
        opacity={0.55}
      >
        styles.css
      </text>

      {/* Copy button */}
      <path
        d={squircleRectPath(x + w - 20, y + 7, 10, 10, 3)}
        strokeWidth={0.85}
        className="fill-transparent stroke-current opacity-55"
      />

      {/* Code lines */}
      <rect
        x={x + 12}
        y={y + 34}
        width={30}
        height={3.2}
        rx={1.6}
        fill="var(--bp-accent, var(--color-accent))"
        opacity={0.85}
      />
      <rect
        x={x + 46}
        y={y + 34}
        width={42}
        height={3.2}
        rx={1.6}
        fill="currentColor"
        opacity={0.65}
      />
      <rect
        x={x + 20}
        y={y + 46}
        width={28}
        height={3}
        rx={1.5}
        fill="currentColor"
        opacity={0.55}
      />
      <rect
        x={x + 52}
        y={y + 46}
        width={48}
        height={3}
        rx={1.5}
        fill="var(--color-success)"
        opacity={0.75}
      />
      <rect
        x={x + 20}
        y={y + 58}
        width={36}
        height={3}
        rx={1.5}
        fill="currentColor"
        opacity={0.55}
      />
      <rect
        x={x + 60}
        y={y + 58}
        width={44}
        height={3}
        rx={1.5}
        fill="var(--color-success)"
        opacity={0.75}
      />
      <rect
        x={x + 12}
        y={y + 70}
        width={14}
        height={3}
        rx={1.5}
        fill="currentColor"
        opacity={0.4}
      />
      <rect
        x={x + 12}
        y={y + 82}
        width={68}
        height={3}
        rx={1.5}
        fill="currentColor"
        opacity={0.45}
      />

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={x} y={y} w={w} h={h} style={beat(DRAFT_BEAT.handle)} />
        <MeasureH
          x1={x}
          x2={x + w}
          y={y - 9}
          label="squircle r18 · tabgroup"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={132}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          file tabs · copy morph · syntax tokens
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 26. Command Menu                                                           */
/* -------------------------------------------------------------------------- */

function CommandMenuBlueprint() {
  const theme = draftTheme
  const x = 32
  const y = 16
  const w = 156
  const h = 104

  return (
    <DraftSurface>
      {/* Floating Command Menu Frame */}
      <g
        className="transition-transform duration-(--motion-dur-slow) ease-(--motion-ease-out) group-hover:scale-[1.02] group-focus-visible:scale-[1.02] motion-reduce:transition-none"
        style={{ transformOrigin: "110px 68px" }}
      >
        <path
          d={squircleRectPath(x, y, w, h, 12)}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_PANEL} group-hover:drop-shadow-md`}
        />

        {/* Search input row */}
        <circle
          cx={x + 14}
          cy={y + 13}
          r={3.5}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.1}
          opacity={0.55}
        />
        <line
          x1={x + 16.5}
          y1={y + 15.5}
          x2={x + 19}
          y2={y + 18}
          stroke="currentColor"
          strokeWidth={1.1}
          strokeLinecap="round"
          opacity={0.55}
        />
        <rect
          x={x + 25}
          y={y + 11}
          width={56}
          height={4}
          rx={2}
          fill="currentColor"
          opacity={0.6}
        />
        {/* esc kbd pill */}
        <path
          d={squircleRectPath(x + w - 26, y + 7.5, 18, 11, 3)}
          strokeWidth={0.8}
          className="fill-(--color-fg)/6 stroke-current opacity-45"
        />
        {/* Input divider */}
        <line
          x1={x + 1}
          y1={y + 25}
          x2={x + w - 1}
          y2={y + 25}
          stroke="currentColor"
          strokeWidth={0.6}
          opacity={0.2}
        />

        {/* Group label */}
        <rect
          x={x + 10}
          y={y + 32}
          width={28}
          height={2.5}
          rx={1.25}
          fill="currentColor"
          opacity={0.35}
        />

        {/* Sliding active highlight (slides from row 1 to row 2 on hover) */}
        <g className="transition-transform duration-(--motion-dur-base) ease-(--motion-ease-out) group-hover:translate-y-[16px] group-focus-visible:translate-y-[16px] motion-reduce:transition-none">
          <path
            d={squircleRectPath(x + 5, y + 39, w - 10, 15, 5)}
            className="fill-(--color-fg)/8 stroke-(--bp-accent,var(--color-accent))/45"
            strokeWidth={0.7}
          />
        </g>

        {/* Row 1 */}
        <circle cx={x + 14} cy={y + 46.5} r={2.2} fill="currentColor" opacity={0.65} />
        <rect x={x + 22} y={y + 44.5} width={62} height={3.5} rx={1.75} fill="currentColor" opacity={0.8} />
        <path
          d={squircleRectPath(x + w - 24, y + 41.5, 14, 10, 2.5)}
          strokeWidth={0.7}
          className="fill-transparent stroke-current opacity-40"
        />

        {/* Row 2 */}
        <circle cx={x + 14} cy={y + 62.5} r={2.2} fill="currentColor" opacity={0.45} />
        <rect x={x + 22} y={y + 60.5} width={48} height={3.5} rx={1.75} fill="currentColor" opacity={0.45} />
        <path
          d={squircleRectPath(x + w - 22, y + 57.5, 12, 10, 2.5)}
          strokeWidth={0.7}
          className="fill-transparent stroke-current opacity-30"
        />

        {/* Row 3 */}
        <circle cx={x + 14} cy={y + 78.5} r={2.2} fill="currentColor" opacity={0.35} />
        <rect x={x + 22} y={y + 76.5} width={54} height={3.5} rx={1.75} fill="currentColor" opacity={0.35} />

        {/* Footer */}
        <line
          x1={x + 1}
          y1={y + h - 15}
          x2={x + w - 1}
          y2={y + h - 15}
          stroke="currentColor"
          strokeWidth={0.6}
          opacity={0.2}
        />
        <rect x={x + 10} y={y + h - 9} width={22} height={2.5} rx={1.25} fill="currentColor" opacity={0.3} />
        <rect x={x + 38} y={y + h - 9} width={18} height={2.5} rx={1.25} fill="currentColor" opacity={0.3} />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={x} y={y} w={w} h={h} style={beat(DRAFT_BEAT.handle)} />
        <MeasureH
          x1={x}
          x2={x + w}
          y={y - 7}
          label="squircle r18 · flip list"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={110}
          y={134}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          sliding highlight · css match
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 27. Spinner                                                                */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/spinner.tsx ("default" circular open-arc variant):
// Clean 322deg round-capped circular arc centered at (110, 66) with r=22.

const SPN = {
  cx: 110,
  cy: 66,
  r: 22,
} as const

function SpinnerBlueprint() {
  const theme = draftTheme
  const bx = SPN.cx - SPN.r
  const by = SPN.cy - SPN.r
  const size = SPN.r * 2

  return (
    <DraftSurface>
      <style>{`
        @keyframes bp-spn-arc-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .group:hover .blueprint .bp-spn-arc,
        .group:focus-visible .blueprint .bp-spn-arc {
          animation: bp-spn-arc-spin 0.9s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .group:hover .blueprint .bp-spn-arc,
          .group:focus-visible .blueprint .bp-spn-arc {
            animation: none;
          }
        }
      `}</style>

      {/* Circular track guide & center crosshairs */}
      <g className={DRAFT_SCAFFOLD_FADE}>
        <circle
          cx={SPN.cx}
          cy={SPN.cy}
          r={SPN.r}
          fill="none"
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={theme.guide.strokeWidth}
          strokeDasharray="3 3"
          opacity={theme.guide.structOpacity}
          style={beat(DRAFT_BEAT.guide)}
          className="dash-march"
        />
        <line
          x1={SPN.cx}
          y1={SPN.cy - 5}
          x2={SPN.cx}
          y2={SPN.cy + 5}
          stroke="currentColor"
          strokeWidth={0.75}
          opacity={0.35}
        />
        <line
          x1={SPN.cx - 5}
          y1={SPN.cy}
          x2={SPN.cx + 5}
          y2={SPN.cy}
          stroke="currentColor"
          strokeWidth={0.75}
          opacity={0.35}
        />
      </g>

      {/* Open-arc circular spinner */}
      <g
        style={{ transformOrigin: `${SPN.cx}px ${SPN.cy}px` }}
        className="bp-spn-arc"
      >
        <path
          d="M 129.05 55 A 22 22 0 1 1 118.24 45.6"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={4.2}
          strokeLinecap="round"
          strokeOpacity={0.9}
          style={beat(DRAFT_BEAT.outline)}
          className="ink-draw fill-transparent stroke-current"
        />
        {/* Accent cap highlight at leading tip */}
        <circle
          cx={118.24}
          cy={45.6}
          r={2.1}
          style={beat(DRAFT_DETAIL_BEAT.a)}
          className={`${DRAFT_INK_MORPH} fade-note fill-(--bp-accent,var(--color-accent)) group-hover:fill-current group-focus-visible:fill-current`}
        />
      </g>

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={bx} y={by} w={size} h={size} style={beat(DRAFT_BEAT.handle)} />
        <MeasureH
          x1={bx}
          x2={bx + size}
          y={by - 10}
          label="24px · arc 322°"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureV
          x={bx - 10}
          y1={by}
          y2={by + size}
          label="24"
          className="note-stamp"
          style={beat(stampBeat(1))}
        />
        <MeasureNote
          x={SPN.cx}
          y={by + size + 20}
          className="note-stamp"
          style={beat(stampBeat(2))}
        >
          round cap · 4 variants
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 28. Gooey Sidebar                                                          */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/gooey-sidebar.tsx:
// Circular trigger drop connected via concave SVG gooey meniscus to an
// expanding bouncy sidebar panel.

function GooeySidebarBlueprint() {
  const theme = draftTheme

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-gs-expanded {
          transform-origin: 98px 32px;
          transition: transform var(--motion-dur-bounce) var(--motion-ease-bounce);
        }
        .group:hover .blueprint .bp-gs-expanded,
        .group:focus-visible .blueprint .bp-gs-expanded {
          transform: scale(1.03);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-gs-expanded {
            transition: none;
            transform: none;
          }
        }
      `}</style>

      {/* Closed circular trigger drop with sidebar toggle icon */}
      <g>
        <circle
          cx={40}
          cy={32}
          r={12}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_SOLID}`}
        />
        <g className="text-current transition-colors duration-(--motion-dur-slow) group-hover:text-(--color-bg) group-focus-visible:text-(--color-bg) motion-reduce:transition-none">
          <rect
            x={34.5}
            y={26.5}
            width={11}
            height={11}
            rx={2.75}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.25}
          />
          <rect
            x={36.2}
            y={28.2}
            width={2.8}
            height={7.6}
            rx={0.9}
            fill="currentColor"
          />
        </g>
      </g>

      {/* Dashed morph trajectory between trigger and expanded drop */}
      <g className={DRAFT_SCAFFOLD_FADE}>
        <path
          d="M 56 32 L 78 32"
          fill="none"
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={1}
          strokeDasharray="3 2.5"
          opacity={0.75}
          style={beat(DRAFT_BEAT.guide)}
          className="dash-march"
        />
        <path
          d="M 74 29 L 79 32 L 74 35"
          fill="none"
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={1.1}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
        />
      </g>

      {/* Expanded gooey silhouette: trigger drop fused via liquid meniscus to sidebar panel */}
      <g className="bp-gs-expanded">
        <path
          d="M 98 20 A 12 12 0 0 1 109.8 34.1 Q 111 38 120 38 L 164 38 Q 172 38 172 46 L 172 114 Q 172 122 164 122 L 106 122 Q 98 122 98 114 L 98 54 Q 98 46 94 43.3 A 12 12 0 0 1 98 20 Z"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          strokeWidth={theme.wireframe.strokeWidth}
          strokeOpacity={theme.wireframe.strokeOpacity}
          style={beat(DRAFT_BEAT.outline)}
          className={`ink-draw ${DRAFT_FILL_SOLID}`}
        />

        {/* Expanded sidebar toggle icon inside connected drop */}
        <g className="text-current transition-colors duration-(--motion-dur-slow) group-hover:text-(--color-bg) group-focus-visible:text-(--color-bg) motion-reduce:transition-none">
          <rect
            x={92.5}
            y={26.5}
            width={11}
            height={11}
            rx={2.75}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.25}
          />
          <rect
            x={94.2}
            y={28.2}
            width={4.6}
            height={7.6}
            rx={0.9}
            fill="currentColor"
          />
        </g>

        {/* Sidebar skeleton content rows */}
        <g className="transition-colors duration-(--motion-dur-slow) group-hover:text-(--color-bg) motion-reduce:transition-none">
          <rect
            x={108}
            y={48}
            width={28}
            height={3.5}
            rx={1.75}
            fill="currentColor"
            opacity={0.75}
          />
          <rect
            x={106}
            y={57}
            width={58}
            height={12}
            rx={4}
            fill="currentColor"
            opacity={0.16}
          />
          <rect
            x={111}
            y={61.5}
            width={32}
            height={3}
            rx={1.5}
            fill="currentColor"
            opacity={0.85}
          />
          <rect
            x={111}
            y={75.5}
            width={38}
            height={3}
            rx={1.5}
            fill="currentColor"
            opacity={0.45}
          />
          <rect
            x={111}
            y={88.5}
            width={30}
            height={3}
            rx={1.5}
            fill="currentColor"
            opacity={0.45}
          />
          <rect
            x={111}
            y={101.5}
            width={34}
            height={3}
            rx={1.5}
            fill="currentColor"
            opacity={0.45}
          />
        </g>

        {/* Accent highlight dot on meniscus bridge */}
        <circle
          cx={112}
          cy={36}
          r={2}
          style={beat(DRAFT_DETAIL_BEAT.a)}
          className={`${DRAFT_INK_MORPH} fade-note fill-(--bp-accent,var(--color-accent)) group-hover:opacity-0`}
        />
      </g>

      {/* Dimension & anatomy callouts */}
      <g className={DRAFT_SCAFFOLD_FADE}>
        <MeasureH
          x1={98}
          x2={172}
          y={131}
          label="256px · gooey"
          className="note-stamp"
          style={beat(stampBeat(0))}
        />
        <MeasureNote
          x={148}
          y={24}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          liquid meniscus
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}


/* -------------------------------------------------------------------------- */
/* 29. Sonner                                                                 */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/sonner.tsx:
// Stacked squircle toast deck with animated status icon, action pill, and sound chime.

function SonnerBlueprint() {
  const theme = draftTheme
  const tx = 44
  const ty = 58
  const tw = 132
  const th = 42

  return (
    <DraftSurface>
      <style>{`
        .blueprint .bp-sn-back2 {
          transition: transform var(--motion-dur-base) var(--motion-ease-out);
        }
        .blueprint .bp-sn-back1 {
          transition: transform var(--motion-dur-base) var(--motion-ease-out);
        }
        .group:hover .blueprint .bp-sn-back2,
        .group:focus-visible .blueprint .bp-sn-back2 {
          transform: translateY(-10px) scaleX(1.06);
        }
        .group:hover .blueprint .bp-sn-back1,
        .group:focus-visible .blueprint .bp-sn-back1 {
          transform: translateY(-5px) scaleX(1.03);
        }
        @media (prefers-reduced-motion: reduce) {
          .blueprint .bp-sn-back2,
          .blueprint .bp-sn-back1 {
            transition: none;
            transform: none;
          }
        }
      `}</style>

      {/* Back stacked toast 2 */}
      <g className="bp-sn-back2" style={{ transformOrigin: "110px 58px" }}>
        <path
          d={squircleRectPath(tx + 14, ty - 18, tw - 28, th - 12, 8)}
          strokeWidth={0.85}
          strokeOpacity={0.35}
          className={DRAFT_FILL_PANEL}
        />
      </g>

      {/* Back stacked toast 1 */}
      <g className="bp-sn-back1" style={{ transformOrigin: "110px 58px" }}>
        <path
          d={squircleRectPath(tx + 7, ty - 9, tw - 14, th - 6, 9)}
          strokeWidth={0.95}
          strokeOpacity={0.55}
          className={DRAFT_FILL_PANEL}
        />
      </g>

      {/* Front active toast */}
      <path
        d={squircleRectPath(tx, ty, tw, th, 10)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />

      {/* Animated status icon circle + check */}
      <circle
        cx={tx + 16}
        cy={ty + th / 2}
        r={6}
        fill="var(--bp-accent, var(--color-accent))"
        fillOpacity={0.18}
        stroke="var(--bp-accent, var(--color-accent))"
        strokeWidth={1.1}
        style={beat(DRAFT_BEAT.anatomy)}
        className="fade-note"
      />
      <path
        d={`M${tx + 13.5} ${ty + th / 2 + 0.3} L${tx + 15.3} ${ty + th / 2 + 2.1} L${tx + 18.8} ${ty + th / 2 - 1.8}`}
        fill="none"
        stroke="var(--bp-accent, var(--color-accent))"
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Title & description skeleton */}
      <rect
        x={tx + 28}
        y={ty + 13}
        width={54}
        height={4}
        rx={2}
        fill="currentColor"
        opacity={0.78}
      />
      <rect
        x={tx + 28}
        y={ty + 22.5}
        width={68}
        height={3}
        rx={1.5}
        fill="currentColor"
        opacity={0.38}
      />

      {/* Action pill */}
      <path
        d={squircleRectPath(tx + tw - 28, ty + 13, 20, 16, 4.5)}
        fill="currentColor"
        fillOpacity={0.12}
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeWidth={0.8}
      />

      {/* Subtle chime wave arcs */}
      <g className={DRAFT_SCAFFOLD_FADE}>
        <path
          d={`M${tx + tw + 6} ${ty + 14} Q${tx + tw + 11} ${ty + 21} ${tx + tw + 6} ${ty + 28}`}
          fill="none"
          stroke="var(--bp-accent, var(--color-accent))"
          strokeWidth={1}
          strokeDasharray="2 2"
          opacity={0.7}
          className="dash-march"
          style={beat(DRAFT_BEAT.guide)}
        />
        <GripFrame x={tx} y={ty} w={tw} h={th} style={beat(DRAFT_BEAT.handle)} />
        <MeasureNote
          x={110}
          y={122}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          spring stack · audio chime
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* 30. Calendar                                                               */
/* -------------------------------------------------------------------------- */
// Matches src/components/ui/calendar.tsx:
// Two-row Period + Date Range trigger above a range calendar with Start/End time inputs.

function CalendarBlueprint() {
  const theme = draftTheme
  const tx = 54
  const ty = 10
  const tw = 112
  const th = 22
  const px = 54
  const py = 37
  const pw = 112
  const ph = 88

  return (
    <DraftSurface>
      {/* Top 2-row trigger card (Period + Date Range) */}
      <path
        d={squircleRectPath(tx, ty, tw, th, 5.5)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        style={beat(DRAFT_BEAT.outline)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />
      <line
        x1={tx + 1}
        y1={ty + th / 2}
        x2={tx + tw - 1}
        y2={ty + th / 2}
        stroke="currentColor"
        strokeOpacity={0.22}
        strokeWidth={0.75}
      />
      <circle cx={tx + 9} cy={ty + 5.5} r={2.3} fill="none" stroke="currentColor" strokeWidth={0.9} opacity={0.55} />
      <rect x={tx + 15} y={ty + 4} width={44} height={2.8} rx={1.4} fill="currentColor" opacity={0.65} />
      <rect x={tx + 7} y={ty + 14.5} width={4.5} height={4.5} rx={1.2} fill="none" stroke="currentColor" strokeWidth={0.9} opacity={0.55} />
      <rect x={tx + 15} y={ty + 15.2} width={54} height={2.8} rx={1.4} fill="currentColor" opacity={0.82} />

      {/* Floating Range Calendar + Time card */}
      <path
        d={squircleRectPath(px, py, pw, ph, 9)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        strokeWidth={theme.wireframe.strokeWidth}
        strokeOpacity={theme.wireframe.strokeOpacity}
        style={beat(DRAFT_BEAT.anatomy)}
        className={`ink-draw ${DRAFT_FILL_PANEL}`}
      />

      {/* Month header + right nav chevrons */}
      <rect x={px + 9} y={py + 8} width={38} height={3} rx={1.5} fill="currentColor" opacity={0.75} />
      <rect x={px + pw - 23} y={py + 6.5} width={7} height={7} rx={2} fill="currentColor" opacity={0.14} />
      <rect x={px + pw - 14} y={py + 6.5} width={7} height={7} rx={2} fill="currentColor" opacity={0.14} />

      {/* Range band spanning row 1 col 1..6 and row 2 col 0..3 */}
      <rect x={px + 25} y={py + 21} width={76} height={8} rx={3} fill="currentColor" opacity={0.1} />
      <rect x={px + 10} y={py + 31} width={52} height={8} rx={3} fill="currentColor" opacity={0.1} />

      {/* 4-row day grid */}
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3, 4, 5, 6].map((col) => {
          const cx = px + 14 + col * 13.8
          const cy = py + 25 + row * 10
          const isEndpoint = (row === 0 && col === 1) || (row === 1 && col === 3)
          const isToday = row === 0 && col === 4

          if (isEndpoint) {
            return (
              <path
                key={`${row}-${col}`}
                d={squircleRectPath(cx - 4.2, cy - 4.2, 8.4, 8.4, 2.6)}
                fill="currentColor"
                opacity={0.9}
              />
            )
          }
          if (isToday) {
            return (
              <path
                key={`${row}-${col}`}
                d={squircleRectPath(cx - 4.2, cy - 4.2, 8.4, 8.4, 2.6)}
                fill="var(--bp-accent, var(--color-accent))"
              />
            )
          }
          return (
            <circle
              key={`${row}-${col}`}
              cx={cx}
              cy={cy}
              r={1.35}
              fill="currentColor"
              opacity={0.4}
            />
          )
        })
      )}

      {/* Start / End date + time rows & Apply button */}
      <line
        x1={px + 8}
        y1={py + 62}
        x2={px + pw - 8}
        y2={py + 62}
        stroke="currentColor"
        strokeOpacity={0.18}
        strokeWidth={0.75}
      />
      <rect x={px + 8} y={py + 66} width={60} height={6} rx={2} fill="currentColor" opacity={0.14} />
      <rect x={px + 72} y={py + 66} width={32} height={6} rx={2} fill="var(--bp-accent, var(--color-accent))" opacity={0.28} />
      <rect x={px + 8} y={py + 75} width={96} height={7} rx={2.5} fill="currentColor" opacity={0.2} />

      <g className={DRAFT_SCAFFOLD_FADE}>
        <GripFrame x={px} y={py} w={pw} h={ph} style={beat(DRAFT_BEAT.handle)} />
        <MeasureNote
          x={110}
          y={135}
          className="note-stamp"
          style={beat(stampBeat(1))}
        >
          period · range · HH:MM
        </MeasureNote>
      </g>
    </DraftSurface>
  )
}

/* -------------------------------------------------------------------------- */
/* Registry Map                                                               */
/* -------------------------------------------------------------------------- */

function RatingBlueprint() {
  return (
    <DraftSurface>
      <MeasureH x1={32} x2={188} y={40} label="156" />
      <MeasureV x={22} y1={56} y2={84} label="28" />
      <path d="M26 70H194 M32 46V94 M188 46V94" stroke="currentColor" strokeDasharray="3 3" opacity={0.25} />
      {[0, 1, 2, 3, 4].map((index) => (
        <path
          key={index}
          transform={`translate(${46 + index * 32} 70)`}
          d="M0 -14 L4.4 -5 L14 -3.6 L7 3.3 L8.7 13 L0 8.4 L-8.7 13 L-7 3.3 L-14 -3.6 L-4.4 -5 Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth={1.5}
          fill="currentColor"
          fillOpacity={index < 4 ? 0.8 : 0}
        />
      ))}
    </DraftSurface>
  )
}

const COMPONENT_BLUEPRINTS: Record<string, () => JSX.Element> = {
  rating: RatingBlueprint,
  "sidebar": () => <WorkspaceBlueprint slug="sidebar" />,
  "table": () => <WorkspaceBlueprint slug="table" />,
  "textarea": () => <WorkspaceBlueprint slug="textarea" />,
  "otp-input": () => <WorkspaceBlueprint slug="otp-input" />,
  "alert-dialog": () => <WorkspaceBlueprint slug="alert-dialog" />,
  "avatar": () => <WorkspaceBlueprint slug="avatar" />,
  "button-group": () => <WorkspaceBlueprint slug="button-group" />,
  "context-menu": () => <WorkspaceBlueprint slug="context-menu" />,
  "expanding-ai-input": ExpandingAiInputBlueprint,
  button: ButtonBlueprint,
  badge: BadgeBlueprint,
  input: InputBlueprint,
  "smooth-input": SmoothInputBlueprint,
  checkbox: CheckboxBlueprint,
  "radio-group": RadioGroupBlueprint,
  switch: SwitchBlueprint,
  accordion: AccordionBlueprint,
  breadcrumbs: BreadcrumbsBlueprint,
  "tab-group": TabGroupBlueprint,
  dropdown: DropdownBlueprint,
  select: SelectBlueprint,
  mascot: MascotBlueprint,
  "credit-card": CreditCardBlueprint,
  tooltip: TooltipBlueprint,
  progress: ProgressBlueprint,
  slider: SliderBlueprint,
  "scroll-progress": ScrollProgressBlueprint,
  sheet: SheetBlueprint,
  "data-table": DataTableBlueprint,
  "date-picker": DatePickerBlueprint,
  dialog: DialogBlueprint,
  pagination: PaginationBlueprint,
  codeblock: CodeblockBlueprint,
  "command-menu": CommandMenuBlueprint,
  spinner: SpinnerBlueprint,
  "gooey-sidebar": GooeySidebarBlueprint,
  sonner: SonnerBlueprint,
  calendar: CalendarBlueprint,
  kbd: KbdBlueprint,
  "card-field": CardFieldBlueprint,
  "flip-clock": FlipClockBlueprint,
  "file-upload": FileUploadBlueprint,
  "music-player": MusicPlayerBlueprint,
  navbar: NavbarBlueprint,
  "tweaks-icon": TweaksIconBlueprint,
}

export function ComponentBlueprint({
  slug,
  size = "md",
}: {
  slug: string
  size?: "md" | "lg" | "sheet"
}) {
  const Diagram = COMPONENT_BLUEPRINTS[slug]
  if (!Diagram) return null

  if (size === "sheet") {
    return <Diagram />
  }

  return (
    <div
      className={
        size === "lg"
          ? "flex flex-1 items-center justify-center py-4 [&>svg]:h-auto [&>svg]:w-full [&>svg]:max-w-[340px]"
          : "flex flex-1 items-center justify-center [&>svg]:h-auto [&>svg]:max-h-full [&>svg]:max-w-full"
      }
    >
      <Diagram />
    </div>
  )
}
