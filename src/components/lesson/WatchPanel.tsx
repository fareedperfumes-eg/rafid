"use client";

import { useState } from "react";

interface Chapter {
  at: string;
  title: string;
  text: string;
}

export function WatchPanel({ chapters, note }: { chapters: Chapter[]; note: string }) {
  const [active, setActive] = useState(0);
  const chapter = chapters[active];
  const progress = ((active + 1) / chapters.length) * 100;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
      <div className="overflow-hidden rounded-lg bg-majra-navy text-white">
        <div className="relative aspect-video w-full bg-[radial-gradient(circle_at_30%_20%,rgba(23,184,179,0.35),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(20,91,140,0.55),transparent_60%)]">
          <div className="absolute inset-0 flex flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-white/25 px-2.5 py-1 text-[10px] font-bold tracking-wide text-majra-aqua">
                النص المصاحب
              </span>
              <span className="num font-mono text-xs text-white/70" dir="ltr">
                {chapter.at}
              </span>
            </div>
            <div>
              <p className="mb-2 text-[11px] font-bold text-majra-gold">
                الفصل {active + 1} من {chapters.length}
              </p>
              <h3 className="font-display text-xl font-extrabold leading-snug md:text-2xl">
                {chapter.title}
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-7 text-white/80">{chapter.text}</p>
            </div>
            <div>
              <div className="h-1 w-full rounded-full bg-white/15">
                <div
                  className="h-1 rounded-full bg-majra-turquoise transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        <p className="border-t border-white/10 px-5 py-3 text-[11px] leading-6 text-white/60">
          {note}
        </p>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold text-muted">الفصول</p>
        <ol className="space-y-1.5">
          {chapters.map((item, index) => {
            const selected = index === active;
            return (
              <li key={item.at}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-current={selected ? "true" : undefined}
                  className={`flex w-full items-start gap-3 rounded-md border px-3 py-2.5 text-right transition-colors ${
                    selected
                      ? "border-line-strong bg-surface-2"
                      : "border-line bg-surface hover:bg-surface-2"
                  }`}
                >
                  <span
                    className={`num mt-0.5 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      selected ? "bg-brand text-on-brand" : "bg-surface-2 text-muted"
                    }`}
                    dir="ltr"
                  >
                    {item.at}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-semibold text-ink">{item.title}</span>
                    <span className="mt-0.5 block text-[11px] leading-5 text-muted">
                      {item.text.slice(0, 68)}…
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
