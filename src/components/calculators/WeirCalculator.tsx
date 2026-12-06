"use client";

import { useMemo, useState } from "react";
import { Math } from "@/components/ui/Math";
import { NumberField } from "@/components/ui/NumberField";
import { ResultStat } from "@/components/ui/ResultStat";
import {
  computeRectangularWeir,
  computeTriangularWeir,
  type FieldError,
} from "@/lib/calculators";
import { formatNum } from "@/lib/format";

type Shape = "rect" | "tri";

const toNumber = (raw: string) => (raw.trim() === "" ? Number.NaN : Number(raw));

export function WeirCalculator() {
  const [shape, setShape] = useState<Shape>("rect");
  const [length, setLength] = useState("2");
  const [head, setHead] = useState("0.5");
  const [contractions, setContractions] = useState("0");
  const [angle, setAngle] = useState("90");

  const rect = useMemo(
    () =>
      computeRectangularWeir({
        crestLength: toNumber(length),
        head: toNumber(head),
        contractions: toNumber(contractions),
      }),
    [length, head, contractions],
  );

  const tri = useMemo(
    () =>
      computeTriangularWeir({
        head: toNumber(head),
        angleDeg: toNumber(angle),
      }),
    [head, angle],
  );

  const errors: FieldError[] = shape === "rect" ? (rect.ok ? [] : rect.errors) : tri.ok ? [] : tri.errors;
  const invalid = (field: string) => errors.some((error) => error.field === field);

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="نوع الهدار"
        className="inline-flex rounded-md border border-line bg-surface-2 p-1"
      >
        {(
          [
            ["rect", "هدار مستطيل (Francis)"],
            ["tri", "هدار مثلث V-notch"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setShape(value)}
            aria-pressed={shape === value}
            className={`rounded px-3 py-1.5 text-xs font-bold transition-colors ${
              shape === value ? "bg-brand text-on-brand" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-[1.05fr_1fr]">
        <div className="space-y-4">
          {shape === "rect" ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberField
                id="weir-L"
                label="طول العتب L"
                unit="m"
                value={length}
                onChange={setLength}
                min="0"
                invalid={invalid("crestLength")}
              />
              <NumberField
                id="weir-H"
                label="عمق الماء H"
                unit="m"
                value={head}
                onChange={setHead}
                min="0"
                invalid={invalid("head")}
              />
              <div>
                <label htmlFor="weir-n" className="mb-1.5 flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">الانقباضات</span>
                  <span className="font-mono text-[11px] text-muted">n</span>
                </label>
                <select
                  id="weir-n"
                  value={contractions}
                  onChange={(event) => setContractions(event.target.value)}
                  className="w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm font-semibold text-ink outline-none focus:border-accent"
                >
                  <option value="0">بدون (عتب بعرض القناة)</option>
                  <option value="1">انقباض واحد</option>
                  <option value="2">انقباضين (الطرفين)</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                id="weir-H"
                label="عمق الماء H"
                unit="m"
                value={head}
                onChange={setHead}
                min="0"
                invalid={invalid("head")}
              />
              <div>
                <label
                  htmlFor="weir-angle"
                  className="mb-1.5 flex items-baseline justify-between gap-2"
                >
                  <span className="text-sm font-semibold text-ink">زاوية الفتحة θ</span>
                  <span className="font-mono text-[11px] text-muted">deg</span>
                </label>
                <select
                  id="weir-angle"
                  value={angle}
                  onChange={(event) => setAngle(event.target.value)}
                  className="w-full rounded-md border border-line bg-surface-2 px-3 py-2.5 text-sm font-semibold text-ink outline-none focus:border-accent"
                >
                  <option value="30">30°</option>
                  <option value="45">45°</option>
                  <option value="60">60°</option>
                  <option value="90">90°</option>
                </select>
              </div>
            </div>
          )}

          <div className="rounded-md border border-line bg-surface-2 p-3">
            <p className="mb-2 text-[11px] font-bold text-muted">المعادلة</p>
            {shape === "rect" ? (
              <Math latex="Q = 1.84\,(L - 0.1\,n\,H)\,H^{3/2}" display />
            ) : (
              <Math
                latex="Q = \frac{8}{15}\,C_d\,\sqrt{2g}\,\tan\!\left(\frac{\theta}{2}\right)H^{5/2}"
                display
              />
            )}
          </div>
          <p className="text-xs leading-7 text-muted">
            {shape === "rect"
              ? "معامل 1.84 في النظام الدولي. الانقباضات بتقلل الطول الفعّال للعتب، يعني نفس العمق بيدي تصريف أقل."
              : "الهدار المثلث مناسب للتصريفات الصغيرة والقياس الحقلي. زاوية 90° هي الأكثر شيوعًا، وCd بيعتمد على التشطيب والتركيب."}
          </p>
        </div>

        <div className="space-y-3">
          {shape === "rect" && rect.ok ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <ResultStat
                  label="التصريف Q"
                  value={formatNum(rect.data.discharge, 4)}
                  unit="m³/s"
                  emphasis
                />
                <ResultStat
                  label="بالمتر المكعب/ساعة"
                  value={formatNum(rect.data.discharge * 3600, 0)}
                  unit="m³/h"
                />
              </div>
              <ResultStat
                label="الطول الفعّال Le"
                value={formatNum(rect.data.effectiveLength, 3)}
                unit="m"
              />
            </>
          ) : null}

          {shape === "tri" && tri.ok ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <ResultStat
                  label="التصريف Q"
                  value={formatNum(tri.data.discharge, 4)}
                  unit="m³/s"
                  emphasis
                />
                <ResultStat
                  label="بالمتر المكعب/ساعة"
                  value={formatNum(tri.data.discharge * 3600, 1)}
                  unit="m³/h"
                />
              </div>
              <ResultStat label="زاوية الفتحة" value={`${tri.data.angleDeg}`} unit="deg" />
            </>
          ) : null}

          {errors.length > 0 ? (
            <div className="rounded-md border border-majra-orange/40 bg-majra-orange/10 p-4">
              <p className="mb-2 text-sm font-bold text-majra-orange">الحساب متوقف</p>
              <ul className="space-y-1 text-xs leading-6 text-ink">
                {errors.map((error) => (
                  <li key={error.field}>• {error.message}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-[11px] leading-6 text-muted">
              التصريف بيتناسب مع H مرفوعة لأس 1.5 (مستطيل) أو 2.5 (مثلث)، يعني خطأ 10% في قياس
              العمق بيطلع خطأ 15%–28% في التصريف.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
