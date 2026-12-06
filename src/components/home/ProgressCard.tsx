"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPercent } from "@/lib/format";

interface ProgressCardProps {
  publishedLessons: number;
  totalLessons: number;
  sources: number;
  verifiedClaims: number;
  totalClaims: number;
}

const STORAGE_KEY = "majra:completed-lessons";

export function ProgressCard({
  publishedLessons,
  totalLessons,
  sources,
  verifiedClaims,
  totalClaims,
}: ProgressCardProps) {
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setCompleted(Array.isArray(parsed) ? parsed.length : 0);
    } catch {
      setCompleted(0);
    }
  }, []);

  const percent = publishedLessons === 0 ? 0 : Math.min(100, (completed / publishedLessons) * 100);

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">تقدّمك</h2>
          <p className="mt-1 text-[11px] text-muted">محفوظ على جهازك، مش على سيرفر</p>
        </div>
        <span className="num rounded-md bg-surface-2 px-2 py-1 font-mono text-[11px] text-muted">
          {formatPercent(completed, publishedLessons)}
        </span>
      </div>

      <div className="mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-2 rounded-full bg-accent transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          خلّصت <span className="num font-bold text-ink">{completed}</span> من{" "}
          <span className="num font-bold text-ink">{publishedLessons}</span> درس منشور
        </p>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-md border border-line bg-surface-2 p-3">
          <dt className="text-[10px] font-semibold text-muted">دروس في الفهرس</dt>
          <dd className="num font-display text-xl font-bold text-ink">{totalLessons}</dd>
        </div>
        <div className="rounded-md border border-line bg-surface-2 p-3">
          <dt className="text-[10px] font-semibold text-muted">مصادر بـSRC</dt>
          <dd className="num font-display text-xl font-bold text-ink">{sources}</dd>
        </div>
        <div className="col-span-2 rounded-md border border-line bg-surface-2 p-3">
          <dt className="text-[10px] font-semibold text-muted">ادعاءات موثّقة</dt>
          <dd className="num font-display text-xl font-bold text-ink">
            {verifiedClaims} <span className="text-sm text-muted">/ {totalClaims}</span>
          </dd>
        </div>
      </dl>

      <Link
        href="/lessons/manning-equation/"
        className="mt-5 flex items-center justify-between rounded-md bg-brand px-4 py-3 text-sm font-bold text-on-brand transition-colors hover:bg-majra-blue"
      >
        <span>كمّل من درس مانينج</span>
        <span aria-hidden>←</span>
      </Link>
    </div>
  );
}
