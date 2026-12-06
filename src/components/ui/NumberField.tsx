"use client";

interface NumberFieldProps {
  id: string;
  label: string;
  unit?: string;
  value: string;
  onChange: (value: string) => void;
  step?: string;
  min?: string;
  hint?: string;
  invalid?: boolean;
}

export function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
  step = "any",
  min,
  hint,
  invalid = false,
}: NumberFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-ink">{label}</span>
        {unit ? <span className="font-mono text-[11px] text-muted">{unit}</span> : null}
      </label>
      <input
        id={id}
        name={id}
        type="number"
        inputMode="decimal"
        dir="ltr"
        step={step}
        min={min}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={`num w-full rounded-md border bg-surface-2 px-3 py-2.5 text-left text-[15px] font-semibold text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent focus:bg-surface ${
          invalid ? "border-majra-orange" : "border-line"
        }`}
      />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-[11px] leading-5 text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
