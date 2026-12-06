"use client";

import { useMemo, useState } from "react";
import { Math } from "@/components/ui/Math";
import { NumberField } from "@/components/ui/NumberField";
import { ResultStat } from "@/components/ui/ResultStat";
import {
  computeFroude,
  computeManning,
  trapezoidGeometry,
  type FieldError,
  type FlowRegime,
} from "@/lib/calculators";
import { formatNum } from "@/lib/format";

type Mode = "geometry" | "direct";

interface FormState {
  b: string;
  z: string;
  y: string;
  n: string;
  S: string;
  A: string;
  R: string;
}

const LESSON_VALUES: FormState = {
  b: "3",
  z: "1.5",
  y: "1.2",
  n: "0.025",
  S: "0.0009",
  A: "5.76",
  R: "0.786",
};

interface Values {
  velocity: number;
  discharge: number;
  area: number;
  hydraulicRadius: number;
  topWidth: number | null;
  froude: number | null;
  regime: FlowRegime | null;
}

const toNumber = (raw: string) => (raw.trim() === "" ? Number.NaN : Number(raw));

export function ManningCalculator({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<Mode>("geometry");
  const [form, setForm] = useState<FormState>(LESSON_VALUES);
  const set = (key: keyof FormState) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const { errors, values } = useMemo<{ errors: FieldError[]; values: Values | null }>(() => {
    if (mode === "geometry") {
      const geometry = trapezoidGeometry({
        bottomWidth: toNumber(form.b),
        sideSlope: toNumber(form.z),
        depth: toNumber(form.y),
      });
      if (!geometry.ok) return { errors: geometry.errors, values: null };

      const manning = computeManning({
        n: toNumber(form.n),
        hydraulicRadius: geometry.data.hydraulicRadius,
        slope: toNumber(form.S),
        area: geometry.data.area,
      });
      if (!manning.ok) return { errors: manning.errors, values: null };

      const froude = computeFroude({
        velocity: manning.data.velocity,
        hydraulicDepth: geometry.data.area / geometry.data.topWidth,
      });

      return {
        errors: [],
        values: {
          velocity: manning.data.velocity,
          discharge: manning.data.discharge,
          area: geometry.data.area,
          hydraulicRadius: geometry.data.hydraulicRadius,
          topWidth: geometry.data.topWidth,
          froude: froude.ok ? froude.data.froude : null,
          regime: froude.ok ? froude.data.regime : null,
        },
      };
    }

    const manning = computeManning({
      n: toNumber(form.n),
      hydraulicRadius: toNumber(form.R),
      slope: toNumber(form.S),
      area: toNumber(form.A),
    });
    if (!manning.ok) return { errors: manning.errors, values: null };
    return {
      errors: [],
      values: {
        velocity: manning.data.velocity,
        discharge: manning.data.discharge,
        area: toNumber(form.A),
        hydraulicRadius: toNumber(form.R),
        topWidth: null,
        froude: null,
        regime: null,
      },
    };
  }, [form, mode]);

  const invalid = (field: string) => errors.some((error) => error.field === field);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="طريقة إدخال هندسة المقطع"
          className="inline-flex rounded-md border border-line bg-surface-2 p-1"
        >
          {(
            [
              ["geometry", "هندسة شبه منحرف"],
              ["direct", "إدخال مباشر لـ R و A"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setMode(value)}
              aria-pressed={mode === value}
              className={`rounded px-3 py-1.5 text-xs font-bold transition-colors ${
                mode === value ? "bg-brand text-on-brand" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setForm(LESSON_VALUES)}
          className="rounded-md border border-line bg-surface px-3 py-1.5 text-xs font-bold text-accent-strong transition-colors hover:border-line-strong"
        >
          قيم مثال الدرس
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-[1.05fr_1fr]">
        <div className="space-y-4">
          {mode === "geometry" ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberField
                id="manning-b"
                label="عرض القاع b"
                unit="m"
                value={form.b}
                onChange={set("b")}
                min="0"
                invalid={invalid("bottomWidth")}
              />
              <NumberField
                id="manning-z"
                label="الميل الجانبي z"
                unit="H:1V"
                value={form.z}
                onChange={set("z")}
                min="0"
                invalid={invalid("sideSlope")}
                hint="صفر = مقطع مستطيل"
              />
              <NumberField
                id="manning-y"
                label="عمق المياه y"
                unit="m"
                value={form.y}
                onChange={set("y")}
                min="0"
                invalid={invalid("depth")}
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                id="manning-R"
                label="نصف القطر الهيدروليكي R"
                unit="m"
                value={form.R}
                onChange={set("R")}
                min="0"
                invalid={invalid("hydraulicRadius")}
              />
              <NumberField
                id="manning-A"
                label="مساحة المقطع A"
                unit="m²"
                value={form.A}
                onChange={set("A")}
                min="0"
                invalid={invalid("area")}
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              id="manning-n"
              label="معامل الخشونة n"
              unit="s/m¹ᐟ³"
              value={form.n}
              onChange={set("n")}
              step="0.001"
              min="0"
              invalid={invalid("n")}
              hint="ترابي 0.022–0.030 · خرساني 0.013–0.015"
            />
            <NumberField
              id="manning-S"
              label="ميل خط الطاقة S"
              unit="m/m"
              value={form.S}
              onChange={set("S")}
              step="0.0001"
              min="0"
              invalid={invalid("slope")}
              hint="0.0009 يعني 90 سم لكل كيلومتر"
            />
          </div>

          <div className="rounded-md border border-line bg-surface-2 p-3">
            <p className="mb-2 text-[11px] font-bold text-muted">المعادلة</p>
            <Math latex="V = \frac{1}{n}\,R^{2/3}\,S^{1/2} \qquad Q = A\,V" display />
          </div>
        </div>

        <div className="space-y-3">
          {values ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <ResultStat
                  label="السرعة V"
                  value={formatNum(values.velocity, 3)}
                  unit="m/s"
                  emphasis
                />
                <ResultStat
                  label="التصريف Q"
                  value={formatNum(values.discharge, 3)}
                  unit="m³/s"
                  emphasis
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <ResultStat label="المساحة A" value={formatNum(values.area, 3)} unit="m²" />
                <ResultStat
                  label="نصف القطر R"
                  value={formatNum(values.hydraulicRadius, 3)}
                  unit="m"
                />
                {values.topWidth ? (
                  <ResultStat label="عرض السطح T" value={formatNum(values.topWidth, 3)} unit="m" />
                ) : (
                  <ResultStat label="رقم فرويد Fr" value="—" unit="—" />
                )}
              </div>
              {values.froude !== null ? (
                <div className="rounded-md border border-line bg-surface p-3 text-xs leading-6 text-muted">
                  رقم فرويد <span className="num font-bold text-ink">{formatNum(values.froude, 3)}</span>{" "}
                  —{" "}
                  {values.regime === "subcritical"
                    ? "تدفق هادئ، المياه بتتحكم من المصب."
                    : values.regime === "critical"
                      ? "على حد الحرج، أي تغيير صغير بيقلب النظام."
                      : "تدفق سريع، متوقع نحر عند أي عائق."}
                </div>
              ) : null}
              {values.velocity < 0.3 || values.velocity > 3 ? (
                <p className="rounded-md border border-majra-orange/40 bg-majra-orange/10 p-3 text-xs leading-6 text-majra-orange">
                  تنبيه: السرعة خارج المدى المعتاد للقنوات الترابية (0.3–3 م/ث). راجع معامل الخشونة
                  والميل قبل ما تعتمد الرقم.
                </p>
              ) : null}
            </>
          ) : (
            <div className="rounded-md border border-majra-orange/40 bg-majra-orange/10 p-4">
              <p className="mb-2 text-sm font-bold text-majra-orange">الحساب متوقف: بيانات ناقصة</p>
              <ul className="space-y-1 text-xs leading-6 text-ink">
                {errors.map((error) => (
                  <li key={`${error.field}-${error.code}`}>• {error.message}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[11px] leading-6 text-muted">
            الأداة تعليمية. التصميم التنفيذي يحتاج مراجعة الكود المصري والمعايير المعتمدة في
            المشروع.
          </p>
        </div>
      </div>

      {compact ? null : (
        <div className="rounded-md border border-line bg-surface-2 p-4">
          <p className="mb-2 text-xs font-bold text-muted">إزاي الرقم بيتحسب</p>
          <p className="text-xs leading-7 text-ink">
            الحاسبة بتحسب المقطع الأول (المساحة والمحيط ونصف القطر)، بعدين تدخل بيهم في مانينج
            للسرعة، وتضرب في المساحة للتصريف. لو غيّرت عمق المياه، المساحة ونصف القطر بيتغيروا معاه،
            فالتصريف بيتغير بأس أكتر من واحد.
          </p>
        </div>
      )}
    </div>
  );
}
