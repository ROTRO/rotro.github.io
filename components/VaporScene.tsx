/**
 * Hero backdrop for the hidden vaporwave theme (see VaporwaveMode): striped
 * sunset sun, wireframe mountains, palm silhouettes and a neon grid floor.
 * Always in the DOM but `display: none` unless the theme is active.
 */
function Palm({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 420" fill="none" focusable="false">
      <path d="M96 420C100 330 104 240 112 150L120 150C114 240 110 330 110 420Z" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="9" strokeLinecap="round">
        <path d="M116 152C96 110 60 96 18 108" />
        <path d="M116 152C92 132 56 140 30 172" />
        <path d="M116 152C120 104 100 66 66 42" />
        <path d="M116 152C132 106 164 84 196 86" />
        <path d="M116 152C146 128 178 138 194 172" />
        <path d="M116 152C126 112 150 76 158 40" />
        <path d="M116 152C104 150 84 170 76 206" />
        <path d="M116 152C134 152 150 176 152 210" />
      </g>
    </svg>
  );
}

export default function VaporScene() {
  return (
    <div className="vw">
      <span className="vw__stars" />
      <span className="vw__sun" />
      <svg className="vw__peaks" viewBox="0 0 1600 260" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id="vw-peak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b1470" />
            <stop offset="1" stopColor="#1a0738" />
          </linearGradient>
        </defs>
        <path
          d="M0 260V170L90 110 170 160 260 70 350 150 430 120 520 190 620 140 700 200 800 230 900 200 980 150 1070 190 1160 90 1250 160 1340 60 1430 140 1510 100 1600 150V260Z"
          fill="url(#vw-peak)"
          stroke="#29e6ff"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M90 110 120 260M170 160 150 260M260 70 230 260M260 70 320 260M350 150 380 260M430 120 450 260M520 190 540 260M620 140 610 260M1070 190 1060 260M1160 90 1120 260M1160 90 1210 260M1250 160 1270 260M1340 60 1300 260M1340 60 1400 260M1430 140 1450 260M1510 100 1530 260M90 110 170 160M260 70 170 160M350 150 430 120M1160 90 1250 160M1340 60 1250 160M1430 140 1510 100"
          stroke="#29e6ff"
          strokeOpacity="0.45"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="vw__floor" />
      <Palm className="vw__palm vw__palm--a" />
      <Palm className="vw__palm vw__palm--b" />
      <Palm className="vw__palm vw__palm--c" />
    </div>
  );
}
