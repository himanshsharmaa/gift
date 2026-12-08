import type { CSSProperties } from 'react';

export type FlowerSpecies =
  | 'wild-rose'
  | 'cosmos'
  | 'chamomile'
  | 'forget-me-not'
  | 'garden-lotus';

interface BotanicalFlowerProps {
  species?: FlowerSpecies;
  size?: number;
  className?: string;
  style?: CSSProperties;
  interactive?: boolean;
  label?: string;
  bloomed?: boolean;
  onBloomClick?: (rect: DOMRect) => void;
  id?: string;
}

export function BotanicalFlower({
  species = 'wild-rose',
  size = 112,
  className = '',
  style,
  interactive = false,
  label = 'Bloom memory flower',
  bloomed = false,
  onBloomClick,
  id,
}: BotanicalFlowerProps) {
  const svg = renderSpeciesSvg(species, size, bloomed);

  if (interactive) {
    return (
      <button
        type="button"
        id={id}
        className={`botanical-flower-btn ${bloomed ? 'is-bloomed' : ''} ${className}`.trim()}
        style={{ width: size, height: size, ...style }}
        aria-label={label}
        aria-pressed={bloomed}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          onBloomClick?.(rect);
        }}
      >
        {svg}
      </button>
    );
  }

  return (
    <span
      id={id}
      className={`botanical-flower ${bloomed ? 'is-bloomed' : ''} ${className}`.trim()}
      style={{ width: size, height: size, ...style }}
      aria-hidden="true"
    >
      {svg}
    </span>
  );
}

function renderSpeciesSvg(species: FlowerSpecies, size: number, bloomed: boolean) {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 120 120',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: 'botanical-flower__svg',
  };

  if (species === 'cosmos') {
    const angles = [0, 45, 90, 135, 180, 225, 270, 315];
    return (
      <svg {...commonProps}>
        <g transform="translate(60 60)">
          {angles.map((a, idx) => (
            <g key={a} transform={`rotate(${a})`} className="flower-petal-group">
              <path
                data-petal
                d="M0 -8 C-11 -22 -14 -40 -6 -48 C-2 -45 0 -49 0 -46 C0 -49 2 -45 6 -48 C14 -40 11 -22 0 -8 Z"
                fill={idx % 2 === 0 ? '#F7DDE5' : '#F2B7C5'}
                fillOpacity={bloomed ? 0.95 : 0.85}
                stroke="#493A3B"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <path
                d="M0 -14 L0 -36"
                stroke="#9C445D"
                strokeOpacity="0.45"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </g>
          ))}
          <circle
            data-bloom-core
            cx="0"
            cy="0"
            r="9.5"
            fill="#F7E9B5"
            stroke="#493A3B"
            strokeWidth="1.3"
          />
          <circle cx="-2.5" cy="-2" r="1.1" fill="#493A3B" />
          <circle cx="2.8" cy="-1.5" r="1.1" fill="#493A3B" />
          <circle cx="0" cy="3" r="1.1" fill="#493A3B" />
        </g>
      </svg>
    );
  }

  if (species === 'chamomile') {
    const angles = Array.from({ length: 12 }, (_, i) => i * 30);
    return (
      <svg {...commonProps}>
        <path
          data-stem
          d="M60 112 Q57 88 60 66"
          stroke="#3F5239"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          data-leaf
          d="M59 95 Q44 88 40 77 Q52 80 59 90 Z"
          fill="#C8D8C0"
          stroke="#3F5239"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          data-leaf
          d="M60 88 Q74 82 78 72 Q67 74 60 84 Z"
          fill="#C8D8C0"
          stroke="#3F5239"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <g transform="translate(60 52)">
          {angles.map((a) => (
            <g key={a} transform={`rotate(${a})`} className="flower-petal-group">
              <path
                data-petal
                d="M0 -8 C-5 -18 -5 -32 0 -36 C5 -32 5 -18 0 -8 Z"
                fill="#FFFDF9"
                stroke="#493A3B"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
            </g>
          ))}
          <circle
            data-bloom-core
            cx="0"
            cy="0"
            r="9"
            fill="#F7E9B5"
            stroke="#493A3B"
            strokeWidth="1.25"
          />
        </g>
      </svg>
    );
  }

  if (species === 'forget-me-not') {
    const angles = [0, 72, 144, 216, 288];
    return (
      <svg {...commonProps}>
        <g transform="translate(60 60)">
          {angles.map((a) => (
            <g key={a} transform={`rotate(${a})`} className="flower-petal-group">
              <path
                data-petal
                d="M0 -7 C-16 -14 -21 -38 0 -43 C21 -38 16 -14 0 -7 Z"
                fill="#E7DEF3"
                stroke="#493A3B"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            </g>
          ))}
          <circle
            data-bloom-core
            cx="0"
            cy="0"
            r="10"
            fill="#FFFDF9"
            stroke="#493A3B"
            strokeWidth="1.15"
          />
          <circle cx="0" cy="0" r="6" fill="#F7E9B5" stroke="#493A3B" strokeWidth="1" />
        </g>
      </svg>
    );
  }

  if (species === 'garden-lotus') {
    const outer = [0, 45, 90, 135, 180, 225, 270, 315];
    const inner = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
    return (
      <svg {...commonProps}>
        <g transform="translate(60 60)">
          {outer.map((a) => (
            <g key={`o-${a}`} transform={`rotate(${a})`} className="flower-petal-group">
              <path
                data-petal
                d="M0 -8 C-14 -22 -14 -45 0 -52 C14 -45 14 -22 0 -8 Z"
                fill="#F7DDE5"
                fillOpacity="0.88"
                stroke="#493A3B"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </g>
          ))}
          {inner.map((a) => (
            <g key={`i-${a}`} transform={`rotate(${a})`} className="flower-petal-group">
              <path
                data-petal
                d="M0 -6 C-11 -18 -10 -34 0 -40 C10 -34 11 -18 0 -6 Z"
                fill="#F5D0BB"
                fillOpacity="0.85"
                stroke="#493A3B"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
            </g>
          ))}
          <circle
            data-bloom-core
            cx="0"
            cy="0"
            r="9.5"
            fill="#F7E9B5"
            stroke="#493A3B"
            strokeWidth="1.25"
          />
          <circle cx="0" cy="0" r="4" fill="#D98199" fillOpacity="0.6" />
        </g>
      </svg>
    );
  }

  // Default: wild-rose
  const outer = [0, 72, 144, 216, 288];
  const inner = [36, 108, 180, 252, 324];
  return (
    <svg {...commonProps}>
      <g transform="translate(60 60)">
        <path
          data-leaf
          d="M-12 18 Q-36 32 -44 16 Q-32 8 -14 14 Z"
          fill="#C8D8C0"
          stroke="#3F5239"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          data-leaf
          d="M14 -14 Q36 -30 44 -12 Q30 -4 14 -10 Z"
          fill="#C8D8C0"
          stroke="#3F5239"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        {outer.map((a) => (
          <g key={`o-${a}`} transform={`rotate(${a})`} className="flower-petal-group">
            <path
              data-petal
              d="M0 -8 C-17 -16 -22 -41 0 -46 C22 -41 17 -16 0 -8 Z"
              fill="#F7DDE5"
              stroke="#493A3B"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
          </g>
        ))}
        {inner.map((a) => (
          <g key={`i-${a}`} transform={`rotate(${a})`} className="flower-petal-group">
            <path
              data-petal
              d="M0 -6 C-12 -13 -14 -30 0 -34 C14 -30 12 -13 0 -6 Z"
              fill="#F2B7C5"
              fillOpacity="0.88"
              stroke="#493A3B"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
          </g>
        ))}
        <circle
          data-bloom-core
          cx="0"
          cy="0"
          r="8.5"
          fill="#F7E9B5"
          stroke="#493A3B"
          strokeWidth="1.25"
        />
        <circle cx="0" cy="0" r="3" fill="#D98199" />
      </g>
    </svg>
  );
}
