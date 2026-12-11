import type { Series, Task1Visual } from "@/lib/content/writing";

const COLORS = ["var(--primary)", "var(--accent)", "var(--success)", "var(--warning)", "var(--danger)"];

// Axis maximum divisible by 4 so the four tick intervals are even.
function niceMax(v: number) {
  return [4, 8, 12, 20, 40, 60, 80, 100, 200, 400].find((m) => m >= v) ?? Math.ceil(v / 4) * 4;
}

function Legend({ names }: { names: string[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {names.map((n, i) => (
        <li key={n} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
          {n}
        </li>
      ))}
    </ul>
  );
}

const W = 560, H = 260, P = { l: 40, r: 16, t: 12, b: 28 };
const iw = W - P.l - P.r, ih = H - P.t - P.b;

function Axes({ max, categories, unit }: { max: number; categories: string[]; unit: string }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  return (
    <>
      {ticks.map((t) => {
        const y = P.t + ih - (t / max) * ih;
        return (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y} y2={y} stroke="var(--line)" />
            <text x={P.l - 6} y={y + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{t}</text>
          </g>
        );
      })}
      {categories.map((c, i) => (
        <text key={c} x={P.l + ((i + 0.5) / categories.length) * iw} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--muted)">{c}</text>
      ))}
      <text x={4} y={10} fontSize="10" fill="var(--muted)">{unit}</text>
    </>
  );
}

function Bars({ categories, series, unit }: { categories: string[]; series: Series[]; unit: string }) {
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)));
  const gw = iw / categories.length;
  const bw = (gw * 0.7) / series.length;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bar chart">
        <Axes max={max} categories={categories} unit={unit} />
        {categories.map((c, ci) =>
          series.map((s, si) => {
            const h = (s.values[ci] / max) * ih;
            return (
              <rect key={`${c}${si}`} x={P.l + ci * gw + gw * 0.15 + si * bw} y={P.t + ih - h} width={bw - 2} height={h} fill={COLORS[si % COLORS.length]} rx="2">
                <title>{`${s.name}, ${c}: ${s.values[ci]}`}</title>
              </rect>
            );
          }),
        )}
      </svg>
      <Legend names={series.map((s) => s.name)} />
    </>
  );
}

function Lines({ categories, series, unit }: { categories: string[]; series: Series[]; unit: string }) {
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)));
  const x = (i: number) => P.l + ((i + 0.5) / categories.length) * iw;
  const y = (v: number) => P.t + ih - (v / max) * ih;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Line graph">
        <Axes max={max} categories={categories} unit={unit} />
        {series.map((s, si) => (
          <g key={s.name}>
            <path d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ")} fill="none" stroke={COLORS[si % COLORS.length]} strokeWidth="2" />
            {s.values.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={COLORS[si % COLORS.length]}><title>{`${s.name}, ${categories[i]}: ${v}`}</title></circle>
            ))}
          </g>
        ))}
      </svg>
      <Legend names={series.map((s) => s.name)} />
    </>
  );
}

function Combo({ v }: { v: Extract<Task1Visual, { kind: "combo" }> }) {
  const bmax = niceMax(Math.max(...v.bars.values));
  const lmax = niceMax(Math.max(...v.line.values));
  const gw = iw / v.categories.length;
  const x = (i: number) => P.l + (i + 0.5) * gw;
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Combined bar and line chart">
        <Axes max={bmax} categories={v.categories} unit={v.bars.unit} />
        {v.bars.values.map((val, i) => (
          <rect key={i} x={x(i) - gw * 0.3} y={P.t + ih - (val / bmax) * ih} width={gw * 0.6} height={(val / bmax) * ih} fill={COLORS[0]} opacity="0.85" rx="2"><title>{`${v.bars.name}: ${val} ${v.bars.unit}`}</title></rect>
        ))}
        <path d={v.line.values.map((val, i) => `${i ? "L" : "M"}${x(i)},${P.t + ih - (val / lmax) * ih}`).join(" ")} fill="none" stroke={COLORS[3]} strokeWidth="2.5" />
        {v.line.values.map((val, i) => (
          <circle key={i} cx={x(i)} cy={P.t + ih - (val / lmax) * ih} r="3.5" fill={COLORS[3]}><title>{`${v.line.name}: ${val} ${v.line.unit}`}</title></circle>
        ))}
        <text x={W - P.r} y={10} textAnchor="end" fontSize="10" fill="var(--muted)">{`line scale: 0–${lmax} ${v.line.unit}`}</text>
      </svg>
      <Legend names={[`${v.bars.name} (${v.bars.unit})`, `${v.line.name} (${v.line.unit})`]} />
    </>
  );
}

function Pies({ v }: { v: Extract<Task1Visual, { kind: "pie" }> }) {
  const names = v.charts[0].slices.map((s) => s.name);
  return (
    <>
      <div className="flex flex-wrap justify-center gap-6">
        {v.charts.map((c) => {
          const total = c.slices.reduce((s, x) => s + x.value, 0);
          let angle = -Math.PI / 2;
          return (
            <figure key={c.label} className="text-center">
              <svg viewBox="-110 -110 220 220" className="h-48 w-48" role="img" aria-label={`Pie chart ${c.label}`}>
                {c.slices.map((s, i) => {
                  const a = (s.value / total) * Math.PI * 2;
                  const [x1, y1, x2, y2] = [Math.cos(angle) * 100, Math.sin(angle) * 100, Math.cos(angle + a) * 100, Math.sin(angle + a) * 100];
                  const mid = angle + a / 2;
                  const d = `M0,0 L${x1},${y1} A100,100 0 ${a > Math.PI ? 1 : 0} 1 ${x2},${y2} Z`;
                  angle += a;
                  return (
                    <g key={s.name}>
                      <path d={d} fill={COLORS[i % COLORS.length]} stroke="var(--surface)" strokeWidth="2"><title>{`${s.name}: ${s.value}%`}</title></path>
                      <text x={Math.cos(mid) * 65} y={Math.sin(mid) * 65 + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill="white">{s.value}%</text>
                    </g>
                  );
                })}
              </svg>
              <figcaption className="text-sm font-medium">{c.label}</figcaption>
            </figure>
          );
        })}
      </div>
      <Legend names={names} />
    </>
  );
}

export function Task1VisualView({ visual }: { visual: Task1Visual }) {
  let body: React.ReactNode;
  switch (visual.kind) {
    case "bar":
      body = <Bars categories={visual.categories} series={visual.series} unit={visual.unit} />;
      break;
    case "line":
      body = <Lines categories={visual.categories} series={visual.series} unit={visual.unit} />;
      break;
    case "combo":
      body = <Combo v={visual} />;
      break;
    case "pie":
      body = <Pies v={visual} />;
      break;
    case "table":
      body = (
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-2 text-left">{visual.head.map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {visual.rows.map((r) => (
              <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={i} className={`px-3 py-2 ${i === 0 ? "font-medium" : "tabular-nums"}`}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      );
      break;
    case "process":
      body = (
        <ol className="grid gap-2 sm:grid-cols-2">
          {visual.steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 rounded-lg border border-line bg-surface-2 p-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-ink">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      );
      break;
    case "map":
      body = (
        <div className="grid gap-3 sm:grid-cols-2">
          {visual.panels.map((p) => (
            <figure key={p.label}>
              <svg viewBox="0 0 240 190" className="h-auto w-full rounded-lg border border-line bg-surface-2" role="img" aria-label={`Map ${p.label}`}>
                {p.features.map((f) => (
                  <g key={f.label}>
                    <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="4" fill="var(--surface)" stroke="var(--primary)" />
                    <text x={f.x + f.w / 2} y={f.y + f.h / 2 + 4} textAnchor="middle" fontSize="10" fill="var(--ink)">{f.label}</text>
                  </g>
                ))}
              </svg>
              <figcaption className="mt-1 text-center text-xs font-medium">{p.label}</figcaption>
            </figure>
          ))}
        </div>
      );
      break;
  }
  return (
    <figure className="rounded-xl border border-line bg-surface p-3">
      <figcaption className="mb-2 text-sm font-semibold">{visual.title}</figcaption>
      {body}
    </figure>
  );
}
