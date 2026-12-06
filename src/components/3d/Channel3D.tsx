"use client";

import { useRef, useState } from "react";

const SIZE = 240;
const HALF = SIZE / 2;

/**
 * CSS 3D channel section: bed, two banks, a far wall and a water plane whose
 * height follows the depth slider. Drag to orbit; the buttons give keyboard users
 * the same rotation.
 */
export function Channel3D() {
  const [rotation, setRotation] = useState({ x: -18, y: -26 });
  const [depth, setDepth] = useState(55);
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);

  const waterLift = (depth / 100) * (SIZE - 30);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, rx: rotation.x, ry: rotation.y };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    setRotation({
      x: Math.max(-70, Math.min(10, drag.current.rx - dy * 0.4)),
      y: drag.current.ry + dx * 0.4,
    });
  };

  const endDrag = () => {
    drag.current = null;
  };

  const face = "absolute inset-0 rounded-sm";

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-ink">مقطع القناة في الفضاء</p>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setRotation({ x: -18, y: -26 })}
            className="rounded border border-line px-2 py-1 text-[11px] font-bold text-muted hover:text-ink"
          >
            زاوية البداية
          </button>
          <button
            type="button"
            aria-label="لف لليسار"
            onClick={() => setRotation((r) => ({ ...r, y: r.y - 15 }))}
            className="rounded border border-line px-2 py-1 text-[11px] font-bold text-muted hover:text-ink"
          >
            ↺
          </button>
          <button
            type="button"
            aria-label="لف لليمين"
            onClick={() => setRotation((r) => ({ ...r, y: r.y + 15 }))}
            className="rounded border border-line px-2 py-1 text-[11px] font-bold text-muted hover:text-ink"
          >
            ↻
          </button>
        </div>
      </div>

      <div
        role="img"
        aria-label={`مقطع قناة ثلاثي الأبعاد، عمق المياه ${depth} بالمئة من عمق القناة`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="mx-auto flex h-[300px] w-full cursor-grab touch-none items-center justify-center active:cursor-grabbing"
        style={{ perspective: "900px" }}
      >
        <div
          className="relative"
          style={{
            width: SIZE,
            height: SIZE,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transition: drag.current ? "none" : "transform 180ms ease-out",
          }}
        >
          {/* bed */}
          <div
            className={face}
            style={{
              transform: `rotateX(-90deg) translateZ(${HALF}px)`,
              background:
                "repeating-linear-gradient(90deg, var(--majra-navy-soft) 0 22px, var(--majra-charcoal) 22px 24px), var(--majra-navy-soft)",
              boxShadow: "inset 0 0 40px rgba(0,0,0,0.45)",
            }}
          />
          {/* banks */}
          <div
            className={face}
            style={{
              transform: `rotateY(90deg) translateZ(${HALF}px)`,
              background: "linear-gradient(180deg, var(--majra-blue), var(--majra-navy))",
              opacity: 0.95,
            }}
          />
          <div
            className={face}
            style={{
              transform: `rotateY(-90deg) translateZ(${HALF}px)`,
              background: "linear-gradient(180deg, var(--majra-blue), var(--majra-navy))",
              opacity: 0.95,
            }}
          />
          {/* far wall */}
          <div
            className={face}
            style={{
              transform: `rotateY(180deg) translateZ(${HALF}px)`,
              background:
                "linear-gradient(180deg, var(--majra-navy) 0%, var(--majra-charcoal) 100%)",
              opacity: 0.9,
            }}
          />
          {/* water plane */}
          <div
            className={face}
            style={{
              transform: `rotateX(-90deg) translateZ(${HALF - waterLift}px)`,
              background:
                "linear-gradient(135deg, rgba(23,184,179,0.72), rgba(167,231,225,0.45))",
              border: "1px solid rgba(167,231,225,0.8)",
              transition: "transform 220ms ease-out",
            }}
          />
        </div>
      </div>

      <div className="mt-2 flex items-center gap-3">
        <label htmlFor="channel-depth" className="text-xs font-semibold text-muted">
          عمق المياه
        </label>
        <input
          id="channel-depth"
          type="range"
          min={10}
          max={95}
          value={depth}
          onChange={(event) => setDepth(Number(event.target.value))}
          className="h-1.5 flex-1 accent-[var(--majra-turquoise)]"
        />
        <span className="num w-10 text-left font-mono text-xs text-ink" dir="ltr">
          {depth}%
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-muted">
        اسحب المقطع بالماوس أو بإصبعك للف والدوران حواليه. السطح الفيروزي هو سطح المياه، وارتفاعه
        بيتبع الشريط تحت.
      </p>
    </div>
  );
}
