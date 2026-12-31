import { ClockFacePoint } from '../types/app';

interface ClockFaceDiagramProps {
  points: ClockFacePoint[];
  onSelectPoint: (point: ClockFacePoint) => void;
  activeHour?: number | null;
}

const POSITION_MAP: Record<number, { cx: number; cy: number; align: 'middle' | 'start' | 'end'; lx: number; ly: number }> = {
  12: { cx: 160, cy: 48, align: 'middle', lx: 160, ly: 22 },
  3: { cx: 272, cy: 160, align: 'middle', lx: 272, ly: 196 },
  6: { cx: 160, cy: 272, align: 'middle', lx: 160, ly: 304 },
  9: { cx: 48, cy: 160, align: 'middle', lx: 48, ly: 196 },
};

export function ClockFaceDiagram({ points, onSelectPoint, activeHour }: ClockFaceDiagramProps) {
  return (
    <div className="bg-surface-container border-4 border-outline rounded-md p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 border-b-2 border-outline-variant pb-2">
        <span className="font-label text-[13px] font-bold uppercase tracking-wide text-primary">
          Tactile Clock-Face Map
        </span>
        <span className="font-body text-[13px] font-semibold text-on-surface-variant">
          Tap a position to hear
        </span>
      </div>

      <svg
        viewBox="0 0 320 320"
        className="w-full max-w-[300px] mx-auto h-auto select-none"
        role="group"
        aria-label="Interactive clock-face orientation map"
      >
        {/* Outer orientation circle */}
        <circle cx="160" cy="160" r="112" fill="#000000" stroke="#525252" strokeWidth="4" strokeDasharray="8 6" />
        {/* Inner guide ring */}
        <circle cx="160" cy="160" r="56" fill="none" stroke="#525252" strokeWidth="2" />

        {/* Crosshairs */}
        <line x1="160" y1="48" x2="160" y2="272" stroke="#525252" strokeWidth="2" />
        <line x1="48" y1="160" x2="272" y2="160" stroke="#525252" strokeWidth="2" />

        {/* Center user marker */}
        <circle cx="160" cy="160" r="22" fill="#FFD600" stroke="#000000" strokeWidth="3" />
        <text
          x="160"
          y="165"
          textAnchor="middle"
          fill="#000000"
          fontSize="12"
          fontWeight="800"
          fontFamily="Archivo, sans-serif"
        >
          YOU
        </text>

        {/* Clock points */}
        {points.map((point) => {
          const pos = POSITION_MAP[point.hour];
          if (!pos) return null;
          const isActive = activeHour === point.hour;
          const isEntry = point.hour === 6;

          return (
            <g
              key={point.hour}
              onClick={() => onSelectPoint(point)}
              role="button"
              tabIndex={0}
              aria-label={`${point.hour} o'clock: ${point.shortLabel}. ${point.detail}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectPoint(point);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <circle
                cx={pos.cx}
                cy={pos.cy}
                r={isActive ? 26 : 22}
                fill={isActive ? '#FFD600' : isEntry ? '#00E676' : '#121212'}
                stroke={isActive ? '#FFFFFF' : isEntry ? '#00E676' : '#FFD600'}
                strokeWidth="4"
              />
              <text
                x={pos.cx}
                y={pos.cy + 5}
                textAnchor="middle"
                fill={isActive || isEntry ? '#000000' : '#FFFFFF'}
                fontSize="14"
                fontWeight="800"
                fontFamily="Source Code Pro, monospace"
              >
                {point.hour}
              </text>
              <text
                x={pos.lx}
                y={pos.ly}
                textAnchor={pos.align}
                fill={isActive ? '#FFD600' : '#FFFFFF'}
                fontSize="11"
                fontWeight="700"
                fontFamily="Archivo, sans-serif"
              >
                {point.shortLabel.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="grid grid-cols-2 gap-2">
        {points.map((point) => (
          <button
            key={point.hour}
            type="button"
            onClick={() => onSelectPoint(point)}
            className={`text-left px-3 py-2 rounded-sm border-2 transition-colors ${
              activeHour === point.hour
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface text-on-surface border-outline-variant hover:border-primary'
            }`}
          >
            <div className="font-mono text-[13px] font-bold tabular-nums">{point.hour} O&apos;CLOCK</div>
            <div className="font-body text-[13px] font-semibold leading-snug">{point.shortLabel}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
