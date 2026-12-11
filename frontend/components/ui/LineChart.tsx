// Small dependency-free SVG line chart used by Progress and Dashboard.
export type Point = { label: string; value: number };

export function LineChart({ points, min = 0, max = 9, ariaLabel }: { points: Point[]; min?: number; max?: number; ariaLabel: string }) {
  const W = 560;
  const H = 200;
  const pad = { l: 32, r: 12, t: 12, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const x = (i: number) => pad.l + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v: number) => pad.t + ih - ((v - min) / (max - min)) * ih;
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const ticks = [min, (min + max) / 2, max];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="h-auto w-full">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--line)" />
          <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">
            {t}
          </text>
        </g>
      ))}
      {points.length > 1 && <path d={path} fill="none" stroke="var(--primary)" strokeWidth="2" />}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.value)} r="4" fill="var(--primary)">
            <title>{`${p.label}: ${p.value}`}</title>
          </circle>
          {(points.length <= 8 || i % Math.ceil(points.length / 8) === 0) && (
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--muted)">
              {p.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
