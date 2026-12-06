import { STATUS_HINT, STATUS_LABEL, type ContentStatus } from "@/lib/types";

const tone: Record<ContentStatus, string> = {
  DRAFT: "border-line bg-surface-2 text-muted",
  NEEDS_VERIFICATION: "border-majra-gold/50 bg-majra-gold/10 text-majra-gold",
  VERIFIED: "border-majra-blue/40 bg-majra-blue/10 text-majra-blue",
  PUBLISHED: "border-accent/50 bg-accent/15 text-accent-strong",
};

export function StatusBadge({
  status,
  withHint = false,
}: {
  status: ContentStatus;
  withHint?: boolean;
}) {
  return (
    <span
      title={withHint ? STATUS_HINT[status] : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${tone[status]}`}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function SrcChip({ srcId, href = "/library/" }: { srcId: string; href?: string }) {
  return (
    <a
      href={`${href}#${srcId}`}
      className="inline-flex items-center gap-1 rounded border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] font-semibold text-accent-strong transition-colors hover:border-line-strong hover:bg-accent-soft/40"
      dir="ltr"
    >
      {srcId}
    </a>
  );
}
