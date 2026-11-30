import type {
  FrameColorway,
  FrameMaterial,
  FrameStyle,
  LensTint,
} from '../types/eyewear';

interface FrameArtworkProps {
  style: FrameStyle;
  material: FrameMaterial;
  colorway: FrameColorway;
  tint?: LensTint;
  className?: string;
}

function getLensFill(tint: LensTint): { fill: string; opacity: number } {
  switch (tint) {
    case 'blue-light':
      return { fill: '#DBEAFE', opacity: 0.24 };
    case 'amber':
      return { fill: '#D97706', opacity: 0.48 };
    case 'smoke':
      return { fill: '#111827', opacity: 0.68 };
    case 'clear':
    default:
      return { fill: '#F8FAFC', opacity: 0.14 };
  }
}

export function FrameArtwork({
  style,
  material,
  colorway,
  tint = 'clear',
  className = '',
}: FrameArtworkProps) {
  const isWire =
    material === 'Japanese Titanium' ||
    material === 'Stainless Steel' ||
    style === 'Rimless';
  const strokeWidth =
    style === 'Rimless'
      ? 1.5
      : isWire
        ? 3.2
        : material === 'Mixed Horn & Metal'
          ? 5.5
          : 6.8;

  const lensFill = getLensFill(tint);
  const frameColor = colorway.hex;
  const secondaryColor = colorway.secondaryHex ?? frameColor;
  const uid = `${style}-${colorway.id}`.replace(/[^a-z0-9-]/gi, '');

  const frameOpacity = colorway.rimStyle === 'translucent' ? 0.72 : 1;

  const renderLensPair = () => {
    switch (style) {
      case 'Round':
        return (
          <>
            <circle
              cx="92"
              cy="70"
              r="42"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
            />
            <circle
              cx="228"
              cy="70"
              r="42"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
            />
            {/* Keyhole bridge */}
            <path
              d="M 134 65 Q 160 52 186 65"
              fill="none"
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth * 0.9}
              strokeLinecap="round"
            />
          </>
        );

      case 'Square':
        return (
          <>
            <rect
              x="46"
              y="32"
              width="92"
              height="74"
              rx="14"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
            />
            <rect
              x="182"
              y="32"
              width="92"
              height="74"
              rx="14"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
            />
            <path
              d="M 138 56 Q 160 50 182 56"
              fill="none"
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth * 0.85}
              strokeLinecap="round"
            />
          </>
        );

      case 'Aviator':
        return (
          <>
            <path
              d="M 42 42 C 42 28, 128 28, 138 50 C 142 74, 126 112, 92 112 C 56 112, 42 82, 42 42 Z"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M 278 42 C 278 28, 192 28, 182 50 C 178 74, 194 112, 228 112 C 264 112, 278 82, 278 42 Z"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            {/* Top double brow bar */}
            <line
              x1="112"
              y1="32"
              x2="208"
              y2="32"
              stroke={secondaryColor}
              strokeWidth={strokeWidth * 0.85}
              strokeLinecap="round"
            />
            <path
              d="M 138 50 Q 160 44 182 50"
              fill="none"
              stroke={secondaryColor}
              strokeWidth={strokeWidth * 0.85}
            />
          </>
        );

      case 'Cat-Eye':
        return (
          <>
            <path
              d="M 38 34 L 128 44 C 140 52, 138 98, 96 106 C 58 106, 42 74, 38 34 Z"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M 282 34 L 192 44 C 180 52, 182 98, 224 106 C 262 106, 278 74, 282 34 Z"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M 134 52 Q 160 46 186 52"
              fill="none"
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth * 0.85}
            />
          </>
        );

      case 'Geometric':
        return (
          <>
            <polygon
              points="64,30 120,30 140,56 132,96 92,110 52,96 44,56"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <polygon
              points="200,30 256,30 276,56 268,96 228,110 188,96 180,56"
              fill={lensFill.fill}
              fillOpacity={lensFill.opacity}
              stroke={`url(#frameGrad-${uid})`}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M 140 56 Q 160 50 180 56"
              fill="none"
              stroke={frameColor}
              strokeWidth={strokeWidth * 0.9}
              strokeLinecap="round"
            />
          </>
        );

      case 'Rimless':
      default:
        return (
          <>
            <rect
              x="46"
              y="36"
              width="92"
              height="68"
              rx="18"
              fill={lensFill.fill}
              fillOpacity={Math.max(0.2, lensFill.opacity)}
              stroke="#94A3B8"
              strokeWidth="1.2"
              strokeDasharray="none"
            />
            <rect
              x="182"
              y="36"
              width="92"
              height="68"
              rx="18"
              fill={lensFill.fill}
              fillOpacity={Math.max(0.2, lensFill.opacity)}
              stroke="#94A3B8"
              strokeWidth="1.2"
            />
            {/* Rimless compression titanium bridge & hinges */}
            <path
              d="M 135 58 Q 160 50 185 58"
              fill="none"
              stroke={frameColor}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="136" cy="58" r="2.3" fill={frameColor} />
            <circle cx="184" cy="58" r="2.3" fill={frameColor} />
            <rect x="38" y="54" width="12" height="5" rx="2" fill={frameColor} />
            <rect x="270" y="54" width="12" height="5" rx="2" fill={frameColor} />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 320 140"
      className={className}
      role="img"
      aria-label={`${colorway.name} ${style} ${material} frame illustration`}
    >
      <defs>
        <linearGradient id={`frameGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={frameColor} />
          <stop offset="50%" stopColor={secondaryColor} />
          <stop offset="100%" stopColor={frameColor} />
        </linearGradient>
        <linearGradient id={`glare-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.18" />
        </linearGradient>
      </defs>

      {/* Subtle temple arms extending in catalog gallery view */}
      <path
        d="M 42 54 L 18 46 L 10 56"
        fill="none"
        stroke={secondaryColor}
        strokeWidth={isWire ? 2.6 : 4.5}
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M 278 54 L 302 46 L 310 56"
        fill="none"
        stroke={secondaryColor}
        strokeWidth={isWire ? 2.6 : 4.5}
        strokeLinecap="round"
        opacity="0.55"
      />

      <g opacity={frameOpacity}>
        {renderLensPair()}

        {/* Subtle endpiece pins / hinges */}
        {style !== 'Rimless' && (
          <>
            <line
              x1="34"
              y1="52"
              x2="46"
              y2="52"
              stroke={secondaryColor}
              strokeWidth={isWire ? 3 : 5}
              strokeLinecap="round"
            />
            <line
              x1="274"
              y1="52"
              x2="286"
              y2="52"
              stroke={secondaryColor}
              strokeWidth={isWire ? 3 : 5}
              strokeLinecap="round"
            />
          </>
        )}

        {/* Nose pad arms for wire/mixed frames */}
        {(isWire || material === 'Mixed Horn & Metal') && (
          <>
            <path
              d="M 138 66 Q 144 74 141 82"
              fill="none"
              stroke={secondaryColor}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M 182 66 Q 176 74 179 82"
              fill="none"
              stroke={secondaryColor}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Subtle optical lens specular diagonal */}
        <path
          d="M 64 46 L 86 92"
          stroke={`url(#glare-${uid})`}
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M 200 46 L 222 92"
          stroke={`url(#glare-${uid})`}
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.35"
        />
      </g>
    </svg>
  );
}
