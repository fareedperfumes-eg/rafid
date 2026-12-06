import { describe, expect, it } from "vitest";
import { lessons, publishedLessons } from "@/data/lessons";
import { sources, sourceById } from "@/data/sources";
import { tracks } from "@/data/tracks";
import { computeFroude, computeManning, trapezoidGeometry } from "@/lib/calculators";
import { formatNum } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/types";

describe("content model", () => {
  it("has exactly the six tracks, numbered 01..06", () => {
    expect(tracks).toHaveLength(6);
    expect(tracks.map((t) => t.code)).toEqual(["01", "02", "03", "04", "05", "06"]);
  });

  it("gives every track at least one catalogued lesson", () => {
    for (const track of tracks) {
      expect(lessons.some((l) => l.trackId === track.id)).toBe(true);
    }
  });

  it("uses unique slugs and unique SRC ids", () => {
    expect(new Set(lessons.map((l) => l.slug)).size).toBe(lessons.length);
    expect(new Set(sources.map((s) => s.srcId)).size).toBe(sources.length);
    for (const s of sources) expect(s.srcId).toMatch(/^SRC-\d{4}$/);
  });

  it("only the fully authored lesson is published", () => {
    expect(publishedLessons).toHaveLength(1);
    expect(publishedLessons[0].slug).toBe("manning-equation");
    for (const lesson of lessons.filter((l) => !l.published)) {
      expect(lesson.read.sections).toHaveLength(0);
      expect(lesson.quiz).toHaveLength(0);
    }
  });

  it("keeps every status inside the four allowed values", () => {
    const allowed = Object.keys(STATUS_LABEL);
    for (const lesson of lessons) expect(allowed).toContain(lesson.status);
    for (const source of sources) expect(allowed).toContain(source.status);
    for (const lesson of lessons) for (const claim of lesson.claims) expect(allowed).toContain(claim.status);
  });

  it("ties every claim and every sourced section to a real SRC record", () => {
    for (const lesson of lessons) {
      expect(sourceById(lesson.primarySrcId)).toBeDefined();
      for (const claim of lesson.claims) {
        expect(sourceById(claim.srcId), `${claim.id} → ${claim.srcId}`).toBeDefined();
      }
      for (const section of lesson.read.sections) {
        if (section.srcId) expect(sourceById(section.srcId)).toBeDefined();
      }
    }
  });
});

describe("lesson numbers match the calculator", () => {
  const lesson = lessons.find((l) => l.slug === "manning-equation")!;
  const geometry = trapezoidGeometry({ bottomWidth: 3, sideSlope: 1.5, depth: 1.2 });

  it("the solved example geometry is what the page prints", () => {
    expect(geometry.ok).toBe(true);
    if (!geometry.ok) return;
    expect(lesson.solve.given.map((g) => g.value)).toEqual(["3.00", "1.50", "1.20", "0.025", "0.0009"]);
    expect(formatNum(geometry.data.area, 3)).toBe("5.760");
    expect(formatNum(geometry.data.hydraulicRadius, 3)).toBe("0.786");
  });

  it("the printed answer equals the calculator result", () => {
    if (!geometry.ok) return;
    const manning = computeManning({
      n: 0.025,
      hydraulicRadius: geometry.data.hydraulicRadius,
      slope: 0.0009,
      area: geometry.data.area,
    });
    expect(manning.ok).toBe(true);
    if (!manning.ok) return;

    const froude = computeFroude({
      velocity: manning.data.velocity,
      hydraulicDepth: geometry.data.area / geometry.data.topWidth,
    });
    expect(froude.ok).toBe(true);
    if (!froude.ok) return;

    const printed = Object.fromEntries(lesson.solve.answer.map((a) => [a.label, a.value]));
    expect(printed["السرعة V"]).toBe(formatNum(manning.data.velocity, 3));
    expect(printed["التصريف Q"]).toBe(formatNum(manning.data.discharge, 3));
    expect(printed["نصف القطر R"]).toBe(formatNum(geometry.data.hydraulicRadius, 3));
    expect(printed["رقم فرويد Fr"]).toBe(formatNum(froude.data.froude, 3));
    expect(froude.data.regime).toBe("subcritical");
  });

  it("the quiz has a valid answer index for every question", () => {
    for (const question of lesson.quiz) {
      expect(question.options.length).toBeGreaterThan(1);
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(question.options.length);
    }
  });
});
