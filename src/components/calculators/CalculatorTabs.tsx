"use client";

import { useState, type ReactNode } from "react";

export interface CalculatorTab {
  id: string;
  label: string;
  caption: string;
  content: ReactNode;
}

export function CalculatorTabs({ tabs }: { tabs: CalculatorTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line bg-surface-2">
        <div role="tablist" aria-label="الحاسبات الهندسية" className="flex flex-wrap gap-1 p-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={tab.id === current.id}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActive(tab.id)}
              className={`rounded-md px-4 py-2.5 text-sm font-bold transition-colors ${
                tab.id === current.id
                  ? "bg-surface text-accent-strong shadow-card"
                  : "text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div
        role="tabpanel"
        id={`panel-${current.id}`}
        aria-labelledby={`tab-${current.id}`}
        className="p-5 md:p-6"
      >
        <p className="mb-4 text-xs font-semibold text-muted">{current.caption}</p>
        {current.content}
      </div>
    </div>
  );
}
