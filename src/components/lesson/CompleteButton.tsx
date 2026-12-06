"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "majra:completed-lessons";

function readCompleted(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function CompleteButton({ slug }: { slug: string }) {
  const [done, setDone] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setDone(readCompleted().includes(slug));
    setMounted(true);
  }, [slug]);

  const toggle = () => {
    const current = readCompleted();
    const next = current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [...current, slug];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: the state still flips for this view */
    }
    setDone(next.includes(slug));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={done}
      className={`btn ${
        done
          ? "border border-accent/50 bg-accent/15 text-accent-strong"
          : "border border-line bg-surface text-ink hover:border-line-strong"
      }`}
    >
      <span aria-hidden>{mounted && done ? "✓" : "○"}</span>
      {done ? "الدرس مكتمل عندك" : "علّم الدرس كمكتمل"}
    </button>
  );
}
