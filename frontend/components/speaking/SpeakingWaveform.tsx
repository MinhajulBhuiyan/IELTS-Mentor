export function SpeakingWaveform({ levels, active }: { levels: number[]; active: boolean }) {
  return (
    <svg viewBox={`0 0 ${levels.length * 8} 48`} className="h-12 w-full max-w-xs" role="img" aria-label={active ? "Live microphone level" : "Microphone idle"}>
      {levels.map((l, i) => {
        const h = Math.max(3, l * 44);
        return <rect key={i} x={i * 8 + 1} y={24 - h / 2} width="5" height={h} rx="2.5" fill={active ? "var(--primary)" : "var(--line)"} />;
      })}
    </svg>
  );
}
