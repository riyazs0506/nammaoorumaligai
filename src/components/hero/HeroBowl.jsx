/** Inline SVG bowl (wood / brass / clay) that receives the falling ingredients. */
const MATERIALS = {
  wood: ['#8A5A36', '#5E3B22', '#9C6A42'],
  brass: ['#D9AE4E', '#9C7114', '#E9C56A'],
  clay: ['#B66A50', '#874632', '#C98068'],
}

export default function HeroBowl({ material = 'wood', fill = '#E3C77A', className, style }) {
  const [base, dark, light] = MATERIALS[material] || MATERIALS.wood
  const gid = `bowl-${material}`
  return (
    <svg viewBox="0 0 240 130" className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset=".35" stopColor={base} />
          <stop offset=".6" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`${gid}-fill`} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="122" rx="104" ry="8" fill="#2B2116" opacity=".18" />
      <path d="M8 30 C8 88 50 118 120 118 C190 118 232 88 232 30 Z" fill={`url(#${gid})`} />
      {material === 'wood' && <path d="M30 62 Q120 96 210 62 M48 88 Q120 112 192 88" stroke={dark} strokeOpacity=".35" fill="none" />}
      <ellipse cx="120" cy="30" rx="112" ry="26" fill={light} />
      <ellipse cx="120" cy="30" rx="102" ry="21" fill={fill} />
      <path d="M24 30 C60 6 180 6 216 30 C180 18 60 18 24 30 Z" fill={fill} style={{ filter: 'brightness(1.08)' }} />
      <ellipse cx="120" cy="28" rx="102" ry="21" fill={`url(#${gid}-fill)`} />
    </svg>
  )
}
