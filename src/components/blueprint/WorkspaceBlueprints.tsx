import { DraftSurface } from "./DraftPrimitives"

const drawings = {
  sidebar: (
    <>
      <rect x="48" y="20" width="124" height="100" rx="9" />
      <path d="M104 20v100 M58 34h34 M58 47h8m6 0h20 M58 60h8m6 0h16 M58 73h8m6 0h19 M73 108h19 M116 35h30" />
      <circle cx="62" cy="108" r="5" />
      <rect x="53" y="53" width="46" height="14" rx="4" className="fill-(--color-fg)/10" />
    </>
  ),
  table: (
    <>
      <rect x="28" y="26" width="164" height="88" rx="8" />
      <path d="M28 46h164 M28 63h164 M28 80h164 M28 97h164" />
      {[36, 55, 72, 89].map((y) => (
        <path key={y} transform={`translate(0 ${y})`} d="M38 0h22 M80 0h16 M113 0h24 M163 0h19" />
      ))}
      <path d="M38 106h19 M159 106h23" />
    </>
  ),
  textarea: (
    <>
      <rect x="40" y="31" width="140" height="78" rx="9" />
      <path d="M54 48h92 M54 59h106 M54 70h45 M104 65v10 M163 101l9-9 M169 101l3-3" />
    </>
  ),
  "otp-input": (
    <>
      {[30, 121].map((x) => (
        <g key={x} transform={`translate(${x} 54)`}>
          <rect width="69" height="32" rx="7" />
          <path d="M23 0v32 M46 0v32" />
        </g>
      ))}
      <path d="M106 70h8 M87 63v14" />
      <circle cx="42" cy="70" r="3" fill="currentColor" />
      <circle cx="65" cy="70" r="3" fill="currentColor" />
    </>
  ),
  "alert-dialog": (
    <>
      <rect x="50" y="22" width="120" height="96" rx="10" />
      <circle cx="110" cy="44" r="12" />
      <path d="M110 38v7m0 4v1 M85 67h50 M70 78h80 M99 99h22" />
      <rect x="62" y="90" width="96" height="18" rx="5" className="fill-(--color-fg)/10" />
    </>
  ),
  avatar: (
    <>
      <circle cx="110" cy="70" r="40" />
      <circle cx="110" cy="60" r="13" />
      <path d="M82 98q7-20 28-20t28 20" />
      <circle cx="139" cy="99" r="10" className="fill-(--color-panel)" />
    </>
  ),
  "button-group": (
    <>
      <rect x="32" y="51" width="156" height="38" rx="10" />
      <path d="M84 51v38 M136 51v38 M51 74l11-11 4 4-11 11h-4z M105 73h-3V62h11v3 M155 65h14 M157 68v9h10v-9 M160 62h4" />
      <rect x="107" y="67" width="11" height="11" rx="2" />
    </>
  ),
  "context-menu": (
    <>
      <rect x="37" y="29" width="81" height="64" rx="8" />
      <path d="M48 44h34 M48 61h28 M48 78h40 M103 74l4 4-4 4" />
      <rect x="115" y="68" width="68" height="44" rx="7" className="fill-(--color-panel)" />
      <path d="M125 81h46 M125 98h27" />
    </>
  ),
}

export function WorkspaceBlueprint({ slug }: { slug: keyof typeof drawings }) {
  return (
    <DraftSurface>
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M20 18h180 M20 122h180 M30 10v120 M190 10v120"
          strokeDasharray="3 4"
          opacity=".22"
          className="dash-march"
        />
        {drawings[slug]}
      </g>
    </DraftSurface>
  )
}
