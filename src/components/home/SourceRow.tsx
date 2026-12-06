import Link from "next/link";
import type { SourceRecord } from "@/lib/types";
import { ACCESS_LABEL } from "@/lib/types";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function SourceRow({ source }: { source: SourceRecord }) {
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-line/70 px-4 py-3 last:border-0">
      <Link
        href={`/library/#${source.srcId}`}
        className="whitespace-nowrap rounded border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] font-bold text-accent-strong hover:border-line-strong"
        dir="ltr"
      >
        {source.srcId}
      </Link>
      <div className="min-w-[200px] flex-1">
        <p className="text-sm font-semibold text-ink">{source.title}</p>
        <p className="text-[11px] text-muted">
          {source.author} · {source.year} · طبقة {source.tier}
        </p>
      </div>
      <span className="text-[11px] font-semibold text-muted">{ACCESS_LABEL[source.access]}</span>
      <StatusBadge status={source.status} withHint />
    </li>
  );
}
