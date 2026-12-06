import Link from "next/link";
import type { Track } from "@/lib/types";

const accentBar: Record<Track["accent"], string> = {
  accent: "bg-accent",
  gold: "bg-majra-gold",
  brand: "bg-brand",
  "accent-strong": "bg-accent-strong",
};

export function TrackCard({ track }: { track: Track }) {
  return (
    <Link
      href={`/lessons/#track-${track.id}`}
      className="card card-hover group relative flex flex-col overflow-hidden p-5"
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${accentBar[track.accent]}`} aria-hidden />
      <div className="flex items-start justify-between">
        <div>
          <p className="num font-display text-3xl font-extrabold leading-none text-line-strong">
            {track.code}
          </p>
          <h3 className="mt-2 font-display text-lg font-bold text-ink">{track.nameAr}</h3>
          <p className="font-mono text-[10px] tracking-[0.12em] text-muted" dir="ltr">
            {track.nameEn}
          </p>
        </div>
        <span
          className={`rounded-full px-2 py-1 text-[10px] font-bold ${
            track.published > 0 ? "bg-accent/15 text-accent-strong" : "bg-surface-2 text-muted"
          }`}
        >
          {track.published > 0 ? "درس منشور" : "قيد التأليف"}
        </span>
      </div>

      <p className="mt-3 text-xs font-semibold text-accent-strong">{track.tagline}</p>
      <p className="mt-2 flex-1 text-[13px] leading-6 text-muted">{track.description}</p>

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {track.topics.map((topic) => (
          <li
            key={topic}
            className="rounded border border-line bg-surface-2 px-2 py-0.5 text-[10px] font-semibold text-muted"
          >
            {topic}
          </li>
        ))}
      </ul>

      <span className="mt-4 flex items-center gap-1 text-xs font-bold text-accent-strong transition-transform group-hover:-translate-x-0.5">
        استعرض المسار
        <span aria-hidden>←</span>
      </span>
    </Link>
  );
}
