/**
 * A tree that grows in stages with progress (0..target).
 * Drawn in SVG so it scales; each stage adds branches, leaves, then blossoms.
 */
const PALETTES = [
  { leaf: '#5fae4e', leaf2: '#87cc5c', bloom: '#ffd36e' },
  { leaf: '#4f9f7a', leaf2: '#76c9a0', bloom: '#ff9fb5' },
  { leaf: '#7aa83f', leaf2: '#a9cf5a', bloom: '#ffb36b' },
  { leaf: '#3f8f64', leaf2: '#6cbf7c', bloom: '#c7a6ff' },
];

export default function Tree({ growth, target, species = 1, size = 220, label }: { growth: number; target: number; species?: number; size?: number; label?: string }) {
  const p = Math.max(0, Math.min(1, growth / Math.max(1, target)));
  const pal = PALETTES[(species - 1 + PALETTES.length) % PALETTES.length];
  const trunkH = 18 + p * 62; // trunk grows taller
  const top = 108 - trunkH;
  const crown = p < 0.12 ? 0 : 10 + p * 34;
  const leaves = Math.round(p * 14);
  const blooms = p >= 1 ? 7 : p > 0.75 ? 3 : 0;
  const spots = [
    [0, -0.9], [-0.75, -0.45], [0.75, -0.45], [-0.5, 0.1], [0.5, 0.1], [0, -0.2], [-0.9, -0.05],
    [0.9, -0.05], [-0.3, -0.7], [0.3, -0.7], [-0.25, 0.35], [0.25, 0.35], [-0.6, -0.8], [0.6, -0.8],
  ];
  return (
    <svg className="tree" viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={label ?? `${Math.round(p * 100)}%`}>
      <ellipse cx="60" cy="110" rx={18 + p * 22} ry="5" fill="rgba(0,0,0,.25)" />
      <path d="M38 110 Q60 102 82 110 Z" fill="#6b4a2e" />
      {/* trunk */}
      <path className="tree-part" d={`M${57 - p * 3} 110 Q${58} ${110 - trunkH / 2} ${59} ${top} L${61} ${top} Q${62} ${110 - trunkH / 2} ${63 + p * 3} 110 Z`} fill="#7a5233" />
      {p > 0.3 && <path className="tree-part" d={`M60 ${top + trunkH * 0.45} Q${46} ${top + trunkH * 0.3} ${40} ${top + trunkH * 0.15}`} stroke="#7a5233" strokeWidth={2 + p * 2} fill="none" strokeLinecap="round" />}
      {p > 0.45 && <path className="tree-part" d={`M60 ${top + trunkH * 0.35} Q${74} ${top + trunkH * 0.2} ${80} ${top + trunkH * 0.05}`} stroke="#7a5233" strokeWidth={2 + p * 2} fill="none" strokeLinecap="round" />}
      {/* sprout */}
      {p < 0.12 && (
        <g className="tree-part">
          <path d={`M60 ${top} q-8 -6 -12 -2 q6 4 12 2`} fill={pal.leaf2} />
          <path d={`M60 ${top} q8 -6 12 -2 q-6 4 -12 2`} fill={pal.leaf} />
        </g>
      )}
      {/* crown */}
      {crown > 0 && <circle className="tree-part" cx="60" cy={top} r={crown} fill={pal.leaf} />}
      {spots.slice(0, leaves).map(([dx, dy], i) => (
        <circle key={i} className="tree-part" cx={60 + dx * crown} cy={top + dy * crown * 0.8} r={crown * 0.42} fill={i % 2 ? pal.leaf2 : pal.leaf} />
      ))}
      {spots.slice(0, blooms).map(([dx, dy], i) => (
        <circle key={`b${i}`} className="tree-part bloom" cx={60 + dx * crown * 0.8} cy={top + dy * crown * 0.7} r={2.6} fill={pal.bloom} />
      ))}
    </svg>
  );
}
