"use client";

import { useState, type ReactNode } from "react";

export interface LessonTab {
  id: string;
  label: string;
  hint: string;
  content: ReactNode;
}

export function LessonTabs({ tabs }: { tabs: LessonTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  const move = (direction: 1 | -1) => {
    const index = tabs.findIndex((tab) => tab.id === current.id);
    const next = (index + direction + tabs.length) % tabs.length;
    setActive(tabs[next].id);
  };

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line bg-surface-2">
        <div
          role="tablist"
          aria-label="أقسام الدرس"
          className="flex gap-1 overflow-x-auto p-2"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              move(1);
            }
            if (event.key === "ArrowRight") {
              event.preventDefault();
              move(-1);
            }
          }}
        >
          {tabs.map((tab) => {
            const selected = tab.id === current.id;
            return (
              <button
                key={tab.id}
                role="tab"
                id={`lesson-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`lesson-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(tab.id)}
                className={`flex min-w-[86px] flex-col items-center gap-0.5 rounded-md px-4 py-2.5 text-sm font-bold transition-colors ${
                  selected
                    ? "bg-surface text-accent-strong shadow-card"
                    : "text-muted hover:text-ink"
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] font-semibold opacity-70">{tab.hint}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div
        role="tabpanel"
        id={`lesson-panel-${current.id}`}
        aria-labelledby={`lesson-tab-${current.id}`}
        className="p-5 md:p-7"
      >
        {current.content}
      </div>
    </div>
  );
}
