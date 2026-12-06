interface ResultStatProps {
  label: string;
  value: string;
  unit: string;
  emphasis?: boolean;
}

export function ResultStat({ label, value, unit, emphasis = false }: ResultStatProps) {
  return (
    <div
      className={`rounded-md border p-3 ${
        emphasis ? "border-accent/40 bg-accent/10" : "border-line bg-surface"
      }`}
    >
      <p className="text-[11px] font-semibold text-muted">{label}</p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span
          className={`num font-display font-bold leading-none ${
            emphasis ? "text-2xl text-accent-strong" : "text-xl text-ink"
          }`}
          dir="ltr"
        >
          {value}
        </span>
        <span className="font-mono text-[11px] text-muted" dir="ltr">
          {unit}
        </span>
      </p>
    </div>
  );
}
