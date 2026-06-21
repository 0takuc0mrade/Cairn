'use client'

const styles = `
  .stone { fill: #1a1f27; stroke: #f0edeb; stroke-width: 2; }
  .stone-light { fill: #2d3748; stroke: #f0edeb; stroke-width: 2; }
  .checkpoint { fill: #0ea5e9; filter: drop-shadow(0 0 8px #0ea5e9); }
  .trail { stroke: #9ca3af; stroke-width: 1.5; fill: none; stroke-dasharray: 4,4; }
  .pulse { animation: glow 2s ease-in-out infinite; }
  @keyframes glow {
    0%, 100% { r: 4; opacity: 0.6; }
    50% { r: 6; opacity: 1; }
  }
`

export function CairnIllustration() {
  return (
    <svg
      viewBox="0 0 300 400"
      className="w-full h-full max-w-sm"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <style>{styles}</style>
      </defs>

      {/* Background */}
      <rect width="300" height="400" fill="#0f1419" opacity="0" />

      {/* Trail lines connecting stones */}
      <path d="M 150 80 L 140 130 L 160 180 L 145 230 L 155 280" className="trail" />
      <path d="M 150 80 Q 180 140 175 200 Q 170 260 160 320" className="trail" />

      {/* Cairn stones - base layer */}
      <rect x="120" y="280" width="60" height="50" rx="4" className="stone" />
      <circle cx="150" cy="315" r="3" className="checkpoint pulse" />

      {/* Second stone */}
      <rect x="110" y="210" width="80" height="55" rx="4" className="stone-light" />
      <circle cx="145" cy="245" r="3" className="checkpoint pulse" />
      <circle cx="175" cy="240" r="3" className="checkpoint pulse" />

      {/* Third stone */}
      <rect x="125" y="130" width="50" height="60" rx="4" className="stone" />
      <circle cx="150" cy="165" r="3" className="checkpoint pulse" />

      {/* Top stone */}
      <rect x="135" y="40" width="30" height="45" rx="3" className="stone-light" />
      <circle cx="150" cy="65" r="3" className="checkpoint pulse" />

      {/* Topographic contour lines */}
      <path d="M 80 150 Q 150 140 220 155" className="trail" opacity="0.3" strokeDasharray="3,3" />
      <path d="M 75 200 Q 150 195 225 205" className="trail" opacity="0.2" strokeDasharray="3,3" />
      <path d="M 85 250 Q 150 245 215 255" className="trail" opacity="0.25" strokeDasharray="3,3" />

      {/* Policy checkpoints on the right */}
      <g opacity="0.7">
        <text x="210" y="80" fontSize="10" fill="#9ca3af" fontFamily="monospace">
          policy
        </text>
        <line x1="200" y1="85" x2="190" y2="85" stroke="#d4a574" strokeWidth="1.5" />
        <circle cx="190" cy="85" r="2" fill="#d4a574" />
      </g>

      <g opacity="0.7">
        <text x="210" y="150" fontSize="10" fill="#9ca3af" fontFamily="monospace">
          verify
        </text>
        <line x1="200" y1="155" x2="190" y2="155" stroke="#d4a574" strokeWidth="1.5" />
        <circle cx="190" cy="155" r="2" fill="#d4a574" />
      </g>

      <g opacity="0.7">
        <text x="210" y="220" fontSize="10" fill="#9ca3af" fontFamily="monospace">
          execute
        </text>
        <line x1="200" y1="225" x2="190" y2="225" stroke="#d4a574" strokeWidth="1.5" />
        <circle cx="190" cy="225" r="2" fill="#d4a574" />
      </g>

      {/* Memory markers on the left */}
      <g opacity="0.6">
        <circle cx="40" cy="100" r="2" fill="#0ea5e9" />
        <path d="M 45 100 L 80 100" stroke="#6b7280" strokeWidth="1" />
      </g>

      <g opacity="0.6">
        <circle cx="40" cy="180" r="2" fill="#0ea5e9" />
        <path d="M 45 180 L 90 180" stroke="#6b7280" strokeWidth="1" />
      </g>

      <g opacity="0.6">
        <circle cx="40" cy="290" r="2" fill="#0ea5e9" />
        <path d="M 45 290 L 110 290" stroke="#6b7280" strokeWidth="1" />
      </g>
    </svg>
  )
}
