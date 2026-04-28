export default function AiToolEmblem({ className = '' }) {
  return (
    <div className={`ai-tool ${className}`.trim()} aria-hidden="true">
      <svg
        className="ai-tool-svg"
        viewBox="-100 -100 200 200"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Outer rotating gear ring (the "tool") */}
        <g className="ai-tool-gear">
          <circle
            cx="0"
            cy="0"
            r="84"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.32"
          />
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i / 16) * 360;
            return (
              <rect
                key={i}
                x="-2.5"
                y="-94"
                width="5"
                height="10"
                rx="1"
                transform={`rotate(${angle})`}
                fill="currentColor"
                opacity="0.55"
              />
            );
          })}
        </g>

        {/* Middle dotted orbit — flowing particles */}
        <circle
          cx="0"
          cy="0"
          r="62"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeDasharray="2 5"
          className="ai-tool-orbit"
          opacity="0.5"
        />

        {/* Four pulse beacons along the inner orbit */}
        {[0, 90, 180, 270].map((a, i) => {
          const rad = (a * Math.PI) / 180;
          const r = 62;
          return (
            <circle
              key={i}
              cx={Math.cos(rad) * r}
              cy={Math.sin(rad) * r}
              r="1.8"
              fill="currentColor"
              className="ai-tool-beacon"
              style={{ animationDelay: `${i * 0.35}s` }}
            />
          );
        })}

        {/* Central AI chip (the "intelligence") */}
        <g className="ai-tool-core">
          {/* Chip outline */}
          <rect
            x="-24"
            y="-24"
            width="48"
            height="48"
            rx="7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            opacity="0.9"
          />
          {/* Inner frame */}
          <rect
            x="-17"
            y="-17"
            width="34"
            height="34"
            rx="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
            opacity="0.35"
          />

          {/* Chip pins — top, right, bottom, left */}
          {[-10, 0, 10].map((p) => (
            <g key={`pin-${p}`}>
              <line
                x1={p}
                y1="-32"
                x2={p}
                y2="-24"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.8"
              />
              <line
                x1={p}
                y1="24"
                x2={p}
                y2="32"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.8"
              />
              <line
                x1="-32"
                y1={p}
                x2="-24"
                y2={p}
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.8"
              />
              <line
                x1="24"
                y1={p}
                x2="32"
                y2={p}
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.8"
              />
            </g>
          ))}

          {/* AI waveform inside the chip */}
          <path
            d="M-13 4 L-7 4 L-4 -7 L0 8 L4 -7 L7 4 L13 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ai-tool-wave"
          />

          {/* Center glow */}
          <circle cx="0" cy="0" r="2.2" fill="currentColor" className="ai-tool-pulse" />
        </g>
      </svg>
    </div>
  );
}
