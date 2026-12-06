/**
 * Pure hydraulic calculators. No React, no DOM: every function is unit-tested
 * against hand-computed reference values in tests/calculators.test.ts.
 */

export const GRAVITY = 9.81;

export type FieldErrorCode = "not-finite" | "not-positive" | "not-non-negative" | "out-of-range";

export interface FieldError {
  field: string;
  code: FieldErrorCode;
  message: string;
}

export type CalcResult<T> = { ok: true; data: T } | { ok: false; errors: FieldError[] };

type Rule = "positive" | "non-negative";

function check(
  value: number,
  field: string,
  label: string,
  rule: Rule,
  errors: FieldError[],
): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    errors.push({ field, code: "not-finite", message: `${label}: اكتب رقمًا صحيحًا.` });
    return;
  }
  if (rule === "positive" && value <= 0) {
    errors.push({ field, code: "not-positive", message: `${label} لازم يكون أكبر من صفر.` });
  }
  if (rule === "non-negative" && value < 0) {
    errors.push({ field, code: "not-non-negative", message: `${label} ما ينفعش يكون سالب.` });
  }
}

export interface TrapezoidInput {
  bottomWidth: number; // b, m
  sideSlope: number; // z (horizontal per 1 vertical), z >= 0
  depth: number; // y, m
}

export interface TrapezoidGeometry {
  area: number; // A, m2
  wettedPerimeter: number; // P, m
  hydraulicRadius: number; // R = A/P, m
  topWidth: number; // T, m
}

/** Trapezoidal channel section: A = y(b + zy), P = b + 2y√(1+z²), T = b + 2zy. */
export function trapezoidGeometry(input: TrapezoidInput): CalcResult<TrapezoidGeometry> {
  const errors: FieldError[] = [];
  check(input.bottomWidth, "bottomWidth", "عرض القاع b", "positive", errors);
  check(input.sideSlope, "sideSlope", "ميل الجانب z", "non-negative", errors);
  check(input.depth, "depth", "عمق المياه y", "positive", errors);
  if (errors.length) return { ok: false, errors };

  const { bottomWidth: b, sideSlope: z, depth: y } = input;
  const area = y * (b + z * y);
  const wettedPerimeter = b + 2 * y * Math.sqrt(1 + z * z);
  const topWidth = b + 2 * z * y;
  return {
    ok: true,
    data: {
      area,
      wettedPerimeter,
      hydraulicRadius: area / wettedPerimeter,
      topWidth,
    },
  };
}

export interface ManningInput {
  n: number; // roughness coefficient, s/m^(1/3)
  hydraulicRadius: number; // R, m
  slope: number; // S, m/m
  area: number; // A, m2
}

export interface ManningResult {
  velocity: number; // V, m/s
  discharge: number; // Q, m3/s
}

/** Manning (SI): V = (1/n) · R^(2/3) · S^(1/2); Q = A · V. */
export function computeManning(input: ManningInput): CalcResult<ManningResult> {
  const errors: FieldError[] = [];
  check(input.n, "n", "معامل الخشونة n", "positive", errors);
  check(input.hydraulicRadius, "hydraulicRadius", "نصف القطر الهيدروليكي R", "positive", errors);
  check(input.slope, "slope", "ميل القناة S", "non-negative", errors);
  check(input.area, "area", "مساحة المقطع A", "positive", errors);
  if (errors.length) return { ok: false, errors };

  const velocity =
    (1 / input.n) * Math.pow(input.hydraulicRadius, 2 / 3) * Math.sqrt(input.slope);
  return { ok: true, data: { velocity, discharge: input.area * velocity } };
}

export type FlowRegime = "subcritical" | "critical" | "supercritical";

export interface FroudeInput {
  velocity: number; // V, m/s
  hydraulicDepth: number; // D = A/T, m
}

export interface FroudeResult {
  froude: number;
  regime: FlowRegime;
}

export const REGIME_LABEL: Record<FlowRegime, string> = {
  subcritical: "هادئ (تحت الحرج)",
  critical: "حرج",
  supercritical: "سريع (فوق الحرج)",
};

/** Fr = V / √(g·D). Fr < 1 هادئ، Fr = 1 حرج، Fr > 1 سريع. */
export function computeFroude(input: FroudeInput): CalcResult<FroudeResult> {
  const errors: FieldError[] = [];
  check(input.velocity, "velocity", "السرعة V", "non-negative", errors);
  check(input.hydraulicDepth, "hydraulicDepth", "العمق الهيدروليكي D", "positive", errors);
  if (errors.length) return { ok: false, errors };

  const froude = input.velocity / Math.sqrt(GRAVITY * input.hydraulicDepth);
  return { ok: true, data: { froude, regime: froudeRegime(froude) } };
}

/** A 1e-6 band keeps float noise around 1 from flipping the label. */
export function froudeRegime(froude: number, tolerance = 1e-6): FlowRegime {
  if (Math.abs(froude - 1) <= tolerance) return "critical";
  return froude < 1 ? "subcritical" : "supercritical";
}

export interface RectangularWeirInput {
  crestLength: number; // L, m
  head: number; // H, m
  contractions: number; // n of end contractions (0, 1, 2)
  coefficient?: number; // default 1.84 (Francis, SI)
}

export interface RectangularWeirResult {
  discharge: number; // m3/s
  effectiveLength: number; // Le = L - 0.1·n·H, m
  coefficient: number;
}

/** Francis, rectangular sharp-crested weir: Q = C·(L − 0.1·n·H)·H^(3/2), C = 1.84 in SI. */
export function computeRectangularWeir(
  input: RectangularWeirInput,
): CalcResult<RectangularWeirResult> {
  const errors: FieldError[] = [];
  check(input.crestLength, "crestLength", "طول العتب L", "positive", errors);
  check(input.head, "head", "عمق الماء على العتب H", "positive", errors);
  check(input.contractions, "contractions", "عدد الانقباضات", "non-negative", errors);
  const coefficient = input.coefficient ?? 1.84;
  check(coefficient, "coefficient", "معامل التصريف C", "positive", errors);
  if (errors.length) return { ok: false, errors };

  const effectiveLength = input.crestLength - 0.1 * input.contractions * input.head;
  if (effectiveLength <= 0) {
    return {
      ok: false,
      errors: [
        {
          field: "crestLength",
          code: "out-of-range",
          message: "الانقباضات أكبر من طول العتب: قلّل عددها أو زوّد الطول.",
        },
      ],
    };
  }
  const discharge = coefficient * effectiveLength * Math.pow(input.head, 1.5);
  return { ok: true, data: { discharge, effectiveLength, coefficient } };
}

export interface TriangularWeirInput {
  head: number; // H, m
  angleDeg?: number; // notch angle, default 90
  coefficient?: number; // default 0.6
}

export interface TriangularWeirResult {
  discharge: number; // m3/s
  angleDeg: number;
  coefficient: number;
}

/** V-notch weir: Q = (8/15)·Cd·√(2g)·tan(θ/2)·H^(5/2). */
export function computeTriangularWeir(
  input: TriangularWeirInput,
): CalcResult<TriangularWeirResult> {
  const errors: FieldError[] = [];
  check(input.head, "head", "عمق الماء على العتب H", "positive", errors);
  const angleDeg = input.angleDeg ?? 90;
  check(angleDeg, "angleDeg", "زاوية الفتحة θ", "positive", errors);
  if (angleDeg >= 180) {
    errors.push({
      field: "angleDeg",
      code: "out-of-range",
      message: "زاوية الفتحة لازم تكون أقل من ١٨٠ درجة.",
    });
  }
  const coefficient = input.coefficient ?? 0.6;
  check(coefficient, "coefficient", "معامل التصريف Cd", "positive", errors);
  if (errors.length) return { ok: false, errors };

  const theta = (angleDeg * Math.PI) / 180;
  const discharge =
    (8 / 15) *
    coefficient *
    Math.sqrt(2 * GRAVITY) *
    Math.tan(theta / 2) *
    Math.pow(input.head, 2.5);
  return { ok: true, data: { discharge, angleDeg, coefficient } };
}

/** Critical depth for a rectangular-ish section: yc = (Q² / (g·T²))^(1/3). */
export function criticalDepth(discharge: number, topWidth: number): number {
  return Math.cbrt((discharge * discharge) / (GRAVITY * topWidth * topWidth));
}
