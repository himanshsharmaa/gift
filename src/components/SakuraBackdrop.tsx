interface SakuraBackdropProps {
  atmosphere?: 'after-rain' | 'sunset';
  bgRef?: React.RefObject<HTMLDivElement | null>;
  midRef?: React.RefObject<HTMLDivElement | null>;
  fgRef?: React.RefObject<HTMLDivElement | null>;
}

const TREE_CANOPY_CLUSTERS = [
  { x: 515, y: 265, s: 1.45, r: -14 },
  { x: 642, y: 192, s: 1.62, r: 8 },
  { x: 785, y: 205, s: 1.56, r: -10 },
  { x: 925, y: 250, s: 1.44, r: 16 },
  { x: 585, y: 315, s: 1.24, r: 22 },
  { x: 720, y: 142, s: 1.38, r: -18 },
  { x: 855, y: 166, s: 1.42, r: 12 },
  { x: 992, y: 292, s: 1.18, r: -8 },
  { x: 455, y: 318, s: 1.14, r: 15 },
];

const FOREGROUND_CLUSTERS = [
  { x: 82, y: 105, s: 1.32, r: 18 },
  { x: 205, y: 142, s: 1.16, r: -12 },
  { x: 325, y: 98, s: 0.96, r: 24 },
  { x: 1358, y: 95, s: 1.34, r: -18 },
  { x: 1232, y: 140, s: 1.18, r: 14 },
  { x: 1106, y: 108, s: 0.94, r: -22 },
];

const RAIN_DROPLETS = [
  { x: 642, y: 245, r: 3.1 },
  { x: 760, y: 196, r: 2.7 },
  { x: 882, y: 280, r: 3.2 },
  { x: 162, y: 170, r: 2.9 },
  { x: 1270, y: 165, r: 3.0 },
];

function BlossomGroup({
  x,
  y,
  s,
  r,
  isSunset,
}: {
  x: number;
  y: number;
  s: number;
  r: number;
  isSunset: boolean;
}) {
  const cloudLight = isSunset ? '#FCE2D4' : '#FCECF2';
  const cloudDeep = isSunset ? '#F4B69F' : '#F3B8CB';
  const petalFill = isSunset ? '#FFF1E8' : '#FFF7FA';
  const petalEdge = isSunset ? '#E38E82' : '#D98199';
  const core = isSunset ? '#FCE29C' : '#F7E9B5';

  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`}>
      <ellipse cx="-16" cy="-6" rx="34" ry="24" fill={cloudLight} opacity="0.52" />
      <ellipse cx="18" cy="-8" rx="30" ry="22" fill={cloudDeep} opacity="0.44" />
      <ellipse cx="2" cy="14" rx="32" ry="20" fill={cloudDeep} opacity="0.34" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M0 -3 C-9 -15 -10 -28 0 -32 C10 -28 9 -15 0 -3 Z"
          transform={`rotate(${deg})`}
          fill={petalFill}
          stroke={petalEdge}
          strokeOpacity="0.28"
          strokeWidth="0.65"
        />
      ))}
      <circle cx="0" cy="0" r="4.5" fill={core} opacity="0.96" />
    </g>
  );
}

/**
 * Multi-depth cherry blossom garden environment shared by Act I (after rain)
 * and Act III (golden sunset). Preserves recognizable garden landmarks
 * (mature cherry tree, wooden bench, lantern, reflecting rain-wet stone lane)
 * across opening and finale for strong spatial continuity.
 */
export function SakuraBackdrop({
  atmosphere = 'after-rain',
  bgRef,
  midRef,
  fgRef,
}: SakuraBackdropProps) {
  const isSunset = atmosphere === 'sunset';

  return (
    <div
      className={`sakura-backdrop sakura-backdrop--${atmosphere}`}
      aria-hidden="true"
    >
      {/* LAYER 1 — Distant sky, sunlight wash, mist, bench/lantern & wet path */}
      <div ref={bgRef} className="sakura-layer sakura-layer--bg">
        <svg
          className="sakura-backdrop__svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id={`sky-${atmosphere}`} x1="0" y1="0" x2="0" y2="1">
              {isSunset ? (
                <>
                  <stop offset="0%" stopColor="#FDF0DC" />
                  <stop offset="48%" stopColor="#FAD5C9" />
                  <stop offset="100%" stopColor="#F0BED0" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#FFFDF9" />
                  <stop offset="45%" stopColor="#FBEDF2" />
                  <stop offset="100%" stopColor="#EFE1EA" />
                </>
              )}
            </linearGradient>

            <radialGradient id={`sun-${atmosphere}`} cx="58%" cy="32%" r="52%">
              <stop
                offset="0%"
                stopColor={isSunset ? '#FFE6A8' : '#FFFBF0'}
                stopOpacity={isSunset ? '0.95' : '0.88'}
              />
              <stop
                offset="42%"
                stopColor={isSunset ? '#F7C2A6' : '#F7DDE5'}
                stopOpacity="0.52"
              />
              <stop offset="100%" stopColor="#F2B7C5" stopOpacity="0" />
            </radialGradient>

            <linearGradient id={`path-${atmosphere}`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={isSunset ? '#F5CBB5' : '#E7D4DE'}
                stopOpacity="0.22"
              />
              <stop
                offset="52%"
                stopColor={isSunset ? '#F7D2C4' : '#F5E4EB'}
                stopOpacity="0.62"
              />
              <stop
                offset="100%"
                stopColor={isSunset ? '#DFB3BD' : '#DFC7D2'}
                stopOpacity="0.88"
              />
            </linearGradient>

            <filter id={`mist-${atmosphere}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="20" />
            </filter>
          </defs>

          <rect x="0" y="0" width="1440" height="900" fill={`url(#sky-${atmosphere})`} />
          <rect x="0" y="0" width="1440" height="900" fill={`url(#sun-${atmosphere})`} />

          {/* Sun disc halo filtering through garden mist */}
          <circle
            cx={isSunset ? 835 : 795}
            cy={isSunset ? 345 : 250}
            r={isSunset ? 165 : 120}
            fill={isSunset ? '#FFE8B0' : '#FFFDF9'}
            opacity={isSunset ? 0.58 : 0.44}
            filter={`url(#mist-${atmosphere})`}
          />

          {/* Distant soft hillside / foliage bokeh silhouettes */}
          <ellipse cx="180" cy="675" rx="440" ry="205" fill={isSunset ? '#DEC7BC' : '#DDE4D4'} opacity="0.52" />
          <ellipse cx="1260" cy="670" rx="450" ry="210" fill={isSunset ? '#D7C1B8' : '#D5DEC9'} opacity="0.5" />
          <ellipse cx="720" cy="655" rx="680" ry="140" fill={isSunset ? '#F2CECB' : '#F2DCE3'} opacity="0.58" />

          {/* Rain-wet stone garden lane catching golden sunlight */}
          <path
            d="M 672 585 Q 720 582 768 585 L 1120 900 L 320 900 Z"
            fill={`url(#path-${atmosphere})`}
          />
          <ellipse
            cx="720"
            cy="755"
            rx="165"
            ry="15"
            fill={isSunset ? '#FFE8B8' : '#FFFDF9'}
            opacity={isSunset ? 0.48 : 0.36}
          />
          <ellipse
            cx="720"
            cy="832"
            rx="240"
            ry="22"
            fill={isSunset ? '#F7C99E' : '#F7E9B5'}
            opacity={isSunset ? 0.36 : 0.28}
          />

          {/* Consistent garden landmarks: left wooden bench + right lantern */}
          <g opacity={isSunset ? 0.65 : 0.52} stroke="#7A5B4C" strokeWidth="2.5" fill="#B58E79">
            <rect x="190" y="590" width="128" height="10" rx="4" />
            <rect x="190" y="572" width="128" height="9" rx="4" />
            <line x1="204" y1="600" x2="204" y2="632" />
            <line x1="304" y1="600" x2="304" y2="632" />
          </g>
          <g opacity={isSunset ? 0.78 : 0.56}>
            <rect x="1152" y="555" width="10" height="72" rx="3" fill="#856558" />
            <rect x="1136" y="512" width="42" height="46" rx="6" fill="#F6E2C6" stroke="#856558" strokeWidth="2.2" />
            <rect
              x="1145"
              y="522"
              width="24"
              height="26"
              rx="3"
              fill={isSunset ? '#FFE69D' : '#F7E9B5'}
              opacity={isSunset ? 0.95 : 0.7}
            />
            <path d="M1129 512 L1185 512 L1177 501 L1137 501 Z" fill="#7A5B4C" />
          </g>

          {/* Subtle rain streaks (Act I only) */}
          {!isSunset && (
            <g>
              <line className="rain-streak" x1="210" y1="80" x2="192" y2="210" strokeDasharray="18 20" />
              <line className="rain-streak" x1="450" y1="100" x2="432" y2="245" strokeDasharray="16 22" />
              <line className="rain-streak" x1="690" y1="60" x2="672" y2="200" strokeDasharray="20 18" />
              <line className="rain-streak" x1="965" y1="95" x2="948" y2="230" strokeDasharray="15 23" />
              <line className="rain-streak" x1="1220" y1="115" x2="1202" y2="255" strokeDasharray="18 20" />
            </g>
          )}
        </svg>
      </div>

      {/* LAYER 2 — Mature Cherry Blossom Tree & Midground Canopy */}
      <div ref={midRef} className="sakura-layer sakura-layer--mid">
        <svg
          className="sakura-backdrop__svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <ellipse
            cx="725"
            cy="235"
            rx="365"
            ry="145"
            fill={isSunset ? '#F7C3AC' : '#F7C9D9'}
            opacity="0.45"
            filter={`url(#mist-${atmosphere})`}
          />

          <g className="sakura-tree-sway">
            <ellipse
              cx="705"
              cy="642"
              rx="145"
              ry="32"
              fill={isSunset ? '#D7BEB9' : '#CBD6C2'}
              opacity="0.65"
            />
            <ellipse
              cx="705"
              cy="646"
              rx="105"
              ry="20"
              fill={isSunset ? '#ECC2C6' : '#F1D4DF'}
              opacity="0.72"
            />

            <path
              d="M 652 645 C 676 626 686 585 692 525 C 698 468 708 408 712 365 C 715 335 724 345 734 375 C 742 425 734 505 738 575 C 742 612 754 630 774 645 Z"
              fill={isSunset ? '#54383B' : '#5E4246'}
              opacity="0.82"
            />

            <path
              d="M 716 392 C 690 322 628 265 512 248 M 724 388 C 756 312 825 256 932 244 M 720 355 C 712 280 732 215 780 175 M 685 315 C 642 268 585 250 515 268"
              fill="none"
              stroke={isSunset ? '#54383B' : '#5E4246'}
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.78"
            />
            <path
              d="M 762 292 C 805 225 855 186 912 165 M 646 254 C 605 208 552 178 492 170"
              fill="none"
              stroke={isSunset ? '#54383B' : '#5E4246'}
              strokeWidth="6.5"
              strokeLinecap="round"
              opacity="0.72"
            />

            {TREE_CANOPY_CLUSTERS.map((c, idx) => (
              <BlossomGroup key={`mid-${idx}`} {...c} isSunset={isSunset} />
            ))}
          </g>
        </svg>
      </div>

      {/* LAYER 3 — Framing Foreground Cherry Blossom Branches */}
      <div ref={fgRef} className="sakura-layer sakura-layer--fg">
        <svg
          className="sakura-backdrop__svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <g className="sakura-branch-sway">
            <path
              d="M -45 145 C 125 170 255 155 375 118 M 160 155 C 230 112 290 78 355 58"
              fill="none"
              stroke={isSunset ? '#4E3437' : '#5E4145'}
              strokeWidth="11"
              strokeLinecap="round"
              opacity="0.68"
            />
            {FOREGROUND_CLUSTERS.slice(0, 3).map((c, idx) => (
              <BlossomGroup key={`fg-l-${idx}`} {...c} isSunset={isSunset} />
            ))}
          </g>

          <g className="sakura-branch-sway sakura-branch-sway--right">
            <path
              d="M 1495 115 C 1320 155 1190 145 1065 108 M 1270 140 C 1200 100 1130 70 1060 55"
              fill="none"
              stroke={isSunset ? '#4E3437' : '#5E4145'}
              strokeWidth="10.5"
              strokeLinecap="round"
              opacity="0.66"
            />
            {FOREGROUND_CLUSTERS.slice(3).map((c, idx) => (
              <BlossomGroup key={`fg-r-${idx}`} {...c} isSunset={isSunset} />
            ))}
          </g>

          {!isSunset &&
            RAIN_DROPLETS.map((d, idx) => (
              <circle
                key={`drop-${idx}`}
                cx={d.x}
                cy={d.y}
                r={d.r}
                fill="#FFFDF9"
                stroke="#F2B7C5"
                strokeWidth="0.9"
                opacity="0.88"
              />
            ))}
        </svg>
      </div>

      <div className={`sakura-atmosphere-wash sakura-atmosphere-wash--${atmosphere}`} />
    </div>
  );
}
