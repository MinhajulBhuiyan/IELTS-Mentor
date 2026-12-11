import type { DiagramSpec } from "@/lib/exam/types";

export function DiagramView({ spec }: { spec: DiagramSpec }) {
  return (
    <figure className="my-3">
      <svg viewBox={`0 0 ${spec.width} ${spec.height}`} className="h-auto w-full max-w-xl rounded-lg border border-line bg-surface-2" role="img" aria-label={spec.caption ?? "Diagram"}>
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--muted)" />
          </marker>
        </defs>
        {spec.arrows?.map((a, i) => (
          <line key={i} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke="var(--muted)" strokeWidth="1.5" markerEnd="url(#arr)" />
        ))}
        {spec.boxes.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="4" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
            {b.label && (
              <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 4} textAnchor="middle" fontSize="11" fill="var(--ink)">
                {b.label}
              </text>
            )}
            {b.letter && (
              <g>
                <circle cx={b.x + 12} cy={b.y + 12} r="9" fill="var(--primary)" />
                <text x={b.x + 12} y={b.y + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--primary-ink)">
                  {b.letter}
                </text>
              </g>
            )}
          </g>
        ))}
        {spec.callouts?.map((c) => (
          <g key={c.number}>
            <circle cx={c.x} cy={c.y} r="11" fill="var(--accent)" />
            <text x={c.x} y={c.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="white">
              {c.number}
            </text>
          </g>
        ))}
      </svg>
      {spec.caption && <figcaption className="mt-1 text-xs text-muted">{spec.caption}</figcaption>}
    </figure>
  );
}
