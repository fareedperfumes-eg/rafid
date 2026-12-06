"use client";

import { useMemo, useState } from "react";
import { Math as Formula } from "@/components/ui/Math";
import { NumberField } from "@/components/ui/NumberField";
import { ResultStat } from "@/components/ui/ResultStat";
import { REGIME_LABEL, computeFroude, type FieldError, type FlowRegime } from "@/lib/calculators";
import { formatNum } from "@/lib/format";

const toNumber = (raw: string) => (raw.trim() === "" ? Number.NaN : Number(raw));

export function FroudeCalculator() {
  const [velocity, setVelocity] = useState("1.022");
  const [depth, setDepth] = useState("0.873");

  const { errors, froude, regime } = useMemo<{
    errors: FieldError[];
    froude: number | null;
    regime: FlowRegime | null;
  }>(() => {
    const result = computeFroude({
      velocity: toNumber(velocity),
      hydraulicDepth: toNumber(depth),
    });
    if (!result.ok) return { errors: result.errors, froude: null, regime: null };
    return { errors: [], froude: result.data.froude, regime: result.data.regime };
  }, [velocity, depth]);

  const marker = froude === null ? 0 : Math.min(Math.max(froude / 2, 0), 1) * 100;
  const invalid = (field: string) => errors.some((error) => error.field === field);

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="froude-v"
            label="السرعة V"
            unit="m/s"
            value={velocity}
            onChange={setVelocity}
            min="0"
            invalid={invalid("velocity")}
          />
          <NumberField
            id="froude-d"
            label="العمق الهيدروليكي D"
            unit="m"
            value={depth}
            onChange={setDepth}
            min="0"
            invalid={invalid("hydraulicDepth")}
            hint="D = A / T (المساحة على عرض السطح)"
          />
        </div>
        <div className="rounded-md border border-line bg-surface-2 p-3">
          <p className="mb-2 text-[11px] font-bold text-muted">المعادلة</p>
          <Formula latex="Fr = \frac{V}{\sqrt{g\,D}}" display />
        </div>
        <p className="text-xs leading-7 text-muted">
          رقم فرويد بيقول مين اللي بيتحكم في المياه: الجاذبية (هادئ) ولا قوة الدفع (سريع). الفرق
          مهم في تصميم المآخذ والهدارات وأي حاجة بتعترض المجرى.
        </p>
      </div>

      <div className="space-y-3">
        {froude !== null && regime ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <ResultStat label="رقم فرويد Fr" value={formatNum(froude, 3)} unit="—" emphasis />
              <ResultStat label="نظام التدفق" value={REGIME_LABEL[regime]} unit="" emphasis />
            </div>
            <div className="rounded-md border border-line bg-surface p-4">
              <div className="mb-2 flex justify-between text-[10px] font-bold text-muted">
                <span>هادئ 0</span>
                <span>حرج 1</span>
                <span>سريع 2</span>
              </div>
              <div className="relative h-2.5 rounded-full bg-gradient-to-l from-majra-orange/60 via-majra-gold/60 to-majra-blue/50">
                <span
                  className="absolute -top-1 h-4.5 w-1.5 rounded-full bg-ink shadow"
                  style={{ insetInlineStart: `${marker}%`, height: "18px", top: "-4px" }}
                  aria-hidden
                />
              </div>
              <p className="mt-3 text-xs leading-6 text-muted">
                {regime === "subcritical"
                  ? "المياه هادية: أي اضطراب بيطلع لمنبع، والتأثير بيرجع لفوق."
                  : regime === "critical"
                    ? "على حد الحرج: سطح المياه غير مستقر، وتجنّبه في التصميم."
                    : "المياه سريعة: أي عائق بيعمل قفزة هيدروليكية ونحر محتمل."}
              </p>
            </div>
          </>
        ) : (
          <div className="rounded-md border border-majra-orange/40 bg-majra-orange/10 p-4">
            <p className="mb-2 text-sm font-bold text-majra-orange">الحساب متوقف</p>
            <ul className="space-y-1 text-xs leading-6 text-ink">
              {errors.map((error) => (
                <li key={error.field}>• {error.message}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
