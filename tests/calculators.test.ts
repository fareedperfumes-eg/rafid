import { describe, expect, it } from "vitest";
import {
  computeFroude,
  computeManning,
  computeRectangularWeir,
  computeTriangularWeir,
  criticalDepth,
  froudeRegime,
  trapezoidGeometry,
} from "@/lib/calculators";

/**
 * Reference values are worked out by hand (arithmetic shown beside each case)
 * and cross-checked once in Python. If a formula changes, these numbers break.
 */
describe("Manning", () => {
  it("case 1 — n=0.013, R=1, S=0.0004, A=2.5", () => {
    // √0.0004 = 0.02 ; 1^(2/3) = 1 ; V = 0.02 / 0.013 = 20/13
    // Q = 2.5 × 1.538461… = 3.846153…
    const r = computeManning({ n: 0.013, hydraulicRadius: 1, slope: 0.0004, area: 2.5 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.velocity).toBeCloseTo(1.538461538, 9);
    expect(r.data.discharge).toBeCloseTo(3.846153846, 9);
  });

  it("case 2 — n=0.015, R=1.5, S=0.001, A=10", () => {
    // 1.5^(2/3) = 1.310370 ; √0.001 = 0.0316228 ; V = 66.6667×1.310370×0.0316228
    const r = computeManning({ n: 0.015, hydraulicRadius: 1.5, slope: 0.001, area: 10 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.velocity).toBeCloseTo(2.762504, 6);
    expect(r.data.discharge).toBeCloseTo(27.62504, 5);
  });

  it("velocity scales with √S, not with S", () => {
    const base = computeManning({ n: 0.02, hydraulicRadius: 1, slope: 0.001, area: 1 });
    const steeper = computeManning({ n: 0.02, hydraulicRadius: 1, slope: 0.004, area: 1 });
    expect(base.ok && steeper.ok).toBe(true);
    if (!base.ok || !steeper.ok) return;
    expect(steeper.data.velocity / base.data.velocity).toBeCloseTo(2, 12);
  });

  it("zero slope gives zero velocity and zero discharge", () => {
    const r = computeManning({ n: 0.02, hydraulicRadius: 1.2, slope: 0, area: 4 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.velocity).toBe(0);
    expect(r.data.discharge).toBe(0);
  });

  it("rejects a non-positive roughness and a negative area", () => {
    const bad = computeManning({ n: 0, hydraulicRadius: 1, slope: 0.001, area: 4 });
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.errors.map((e) => e.field)).toEqual(["n"]);

    const negative = computeManning({ n: 0.02, hydraulicRadius: 1, slope: 0.001, area: -4 });
    expect(negative.ok).toBe(false);
    if (negative.ok) return;
    expect(negative.errors[0].code).toBe("not-positive");
  });

  it("rejects NaN input instead of printing NaN to the user", () => {
    const r = computeManning({ n: Number.NaN, hydraulicRadius: 1, slope: 0.001, area: 4 });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors[0].code).toBe("not-finite");
  });
});

describe("Trapezoidal section", () => {
  it("b=3, z=1.5, y=1.2", () => {
    // A = 1.2(3+1.8) = 5.76 ; P = 3 + 2.4√3.25 = 7.3266615 ; R = 0.7861698 ; T = 6.6
    const r = trapezoidGeometry({ bottomWidth: 3, sideSlope: 1.5, depth: 1.2 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.area).toBeCloseTo(5.76, 12);
    expect(r.data.wettedPerimeter).toBeCloseTo(7.32666153, 8);
    expect(r.data.hydraulicRadius).toBeCloseTo(0.7861698, 7);
    expect(r.data.topWidth).toBeCloseTo(6.6, 12);
  });

  it("rectangular section (z=0): b=2, y=1", () => {
    const r = trapezoidGeometry({ bottomWidth: 2, sideSlope: 0, depth: 1 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.area).toBeCloseTo(2, 12);
    expect(r.data.wettedPerimeter).toBeCloseTo(4, 12);
    expect(r.data.hydraulicRadius).toBeCloseTo(0.5, 12);
    expect(r.data.topWidth).toBeCloseTo(2, 12);
  });

  it("rejects zero depth", () => {
    expect(trapezoidGeometry({ bottomWidth: 3, sideSlope: 1, depth: 0 }).ok).toBe(false);
  });
});

describe("Froude", () => {
  it("V=2, D=1 → 0.6386, subcritical", () => {
    // 2 / √9.81 = 2 / 3.132092
    const r = computeFroude({ velocity: 2, hydraulicDepth: 1 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.froude).toBeCloseTo(0.638551, 6);
    expect(r.data.regime).toBe("subcritical");
  });

  it("V=√g, D=1 → exactly critical", () => {
    const r = computeFroude({ velocity: Math.sqrt(9.81), hydraulicDepth: 1 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.froude).toBeCloseTo(1, 12);
    expect(r.data.regime).toBe("critical");
  });

  it("V=5, D=1 → supercritical", () => {
    const r = computeFroude({ velocity: 5, hydraulicDepth: 1 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.froude).toBeCloseTo(1.59638, 4);
    expect(r.data.regime).toBe("supercritical");
  });

  it("labels a 0.9999999 float as critical, not supercritical", () => {
    expect(froudeRegime(0.9999999)).toBe("critical");
    expect(froudeRegime(0.99)).toBe("subcritical");
  });

  it("rejects zero depth", () => {
    expect(computeFroude({ velocity: 1, hydraulicDepth: 0 }).ok).toBe(false);
  });
});

describe("Weirs", () => {
  it("rectangular Francis, L=2, H=0.5, no contractions", () => {
    // 1.84 × 2 × 0.5^1.5 = 1.84 × 2 × 0.35355339
    const r = computeRectangularWeir({ crestLength: 2, head: 0.5, contractions: 0 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.discharge).toBeCloseTo(1.301076477, 9);
    expect(r.data.effectiveLength).toBeCloseTo(2, 12);
  });

  it("rectangular Francis with 2 end contractions", () => {
    // Le = 2 − 0.1×2×0.5 = 1.9 ; Q = 1.84 × 1.9 × 0.35355339
    const r = computeRectangularWeir({ crestLength: 2, head: 0.5, contractions: 2 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.effectiveLength).toBeCloseTo(1.9, 12);
    expect(r.data.discharge).toBeCloseTo(1.236022654, 9);
  });

  it("refuses contractions that eat the whole crest", () => {
    const r = computeRectangularWeir({ crestLength: 0.05, head: 0.5, contractions: 2 });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors[0].code).toBe("out-of-range");
  });

  it("90° V-notch, H=0.3, Cd=0.6", () => {
    // (8/15) × 0.6 × √19.62 × tan45 × 0.3^2.5
    const r = computeTriangularWeir({ head: 0.3, angleDeg: 90, coefficient: 0.6 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.discharge).toBeCloseTo(0.06987191, 8);
  });

  it("rejects a 180° notch", () => {
    const r = computeTriangularWeir({ head: 0.3, angleDeg: 180 });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors[0].field).toBe("angleDeg");
  });
});

describe("Critical depth", () => {
  it("Q=10, T=6 → 0.6567 m", () => {
    // (100 / (9.81 × 36))^(1/3)
    expect(criticalDepth(10, 6)).toBeCloseTo(0.6566634, 7);
  });
});
