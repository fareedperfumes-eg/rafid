import type { Metadata } from "next";
import { sources } from "@/data/sources";
import { volumes } from "@/data/volumes";
import { lessons } from "@/data/lessons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ACCESS_LABEL, STATUS_HINT, STATUS_LABEL, TIER_LABEL, type ContentStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "سجل المصادر",
  description: "سجل SRC: كل مصدر برقمه وطبقته وحالة وصوله وحقوقه، وكل ادعاء مربوط بمصدره.",
};

const statuses: ContentStatus[] = ["DRAFT", "NEEDS_VERIFICATION", "VERIFIED", "PUBLISHED"];
const claims = lessons.flatMap((lesson) => lesson.claims);

export default function LibraryPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">المكتبة الهندسية</p>
        <h1 className="section-title mt-1">سجل المصادر — SRC</h1>
        <p className="mt-2 max-w-3xl text-sm leading-8 text-muted">
          كل مصدر بياخد رقم تصاعدي ثابت، وبيفضل مربوط بيه كل ادعاء بيستند عليه. السجل ده بيقول
          الحقيقة زي ما هي: المصدر اللي ما اتقرأش بيتكتب «غير متاح»، واللي اتقرأ جزئي بيتكتب
          «جزئي». مفيش عنوان أو سنة بتتخترع.
        </p>
      </header>

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-surface-2 px-4 py-3">
          <h2 className="font-display text-lg font-bold text-ink">مجلدات مَجْرَى</h2>
          <p className="text-[11px] text-muted">
            {volumes.length} مجلدًا · كتبنا اللي بنكتبها، مش المراجع الخارجية · قائمة الفصول
            تُفرَّغ من الفهرس عند وصول الملف، وما بيتكتبش غير اللي موجود
          </p>
        </div>
        <ul className="divide-y divide-line/70">
          {volumes.map((v) => (
            <li key={v.id} className="flex flex-wrap items-start gap-3 px-4 py-3">
              <span
                className="num mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 font-mono text-[11px] font-bold text-accent-strong"
                dir="ltr"
              >
                {v.n}
              </span>
              <div className="min-w-[240px] flex-1">
                <p className="text-[13px] font-semibold text-ink">{v.title.ar}</p>
                <p className="text-[11px] text-muted">
                  {v.series.ar} · {(v.of ?? 0) > 1 ? `المجلد ${v.n} من ${v.of}` : "مجلد مستقل"}
                  {v.pages ? ` · ${v.pages} صفحة` : ""} · مسار{" "}
                  <span className="font-mono" dir="ltr">
                    {v.track}
                  </span>
                </p>
                <p className="mt-1 text-[11px] leading-6 text-muted">{v.summary.ar}</p>
              </div>
              <span className="chip shrink-0">
                {v.status === "progress" ? "قيد الإنتاج" : v.status}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statuses.map((status) => {
          const count = sources.filter((source) => source.status === status).length;
          return (
            <div key={status} className="card p-4">
              <StatusBadge status={status} />
              <p className="num mt-2 font-display text-2xl font-bold text-ink">{count}</p>
              <p className="mt-1 text-[11px] leading-5 text-muted">{STATUS_HINT[status]}</p>
            </div>
          );
        })}
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-surface-2 px-4 py-3">
          <h2 className="font-display text-lg font-bold text-ink">المصادر المسجّلة</h2>
          <p className="text-[11px] text-muted">
            {sources.length} مصادر · {claims.length} ادعاء مربوط بيها
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-right text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] font-bold text-muted">
                <th className="px-4 py-2">SRC</th>
                <th className="px-4 py-2">النوع</th>
                <th className="px-4 py-2">العنوان</th>
                <th className="px-4 py-2">المؤلف / السنة</th>
                <th className="px-4 py-2">الطبقة</th>
                <th className="px-4 py-2">الوصول</th>
                <th className="px-4 py-2">الحقوق</th>
                <th className="px-4 py-2">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr
                  key={source.srcId}
                  id={source.srcId}
                  className="scroll-mt-24 border-b border-line/70 last:border-0"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] font-bold text-accent-strong" dir="ltr">
                    {source.srcId}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-muted">{source.typeLabel}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{source.title}</p>
                    {source.note ? (
                      <p className="mt-1 text-[10px] leading-5 text-muted">{source.note}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-muted">
                    {source.author}
                    <br />
                    <span className="font-mono text-[10px]" dir="ltr">
                      {source.year}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[12px] font-bold text-ink">{source.tier}</span>
                    <p className="text-[10px] leading-4 text-muted">{TIER_LABEL[source.tier]}</p>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-ink">{ACCESS_LABEL[source.access]}</td>
                  <td className="px-4 py-3 text-[11px] text-muted">{source.rights}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={source.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-surface-2 px-4 py-3">
          <h2 className="font-display text-lg font-bold text-ink">الادعاءات المربوطة</h2>
          <p className="text-[11px] text-muted">كل ادعاء بيشاور على SRC، ومفيش ادعاء بلا مصدر</p>
        </div>
        <ul className="divide-y divide-line/70">
          {claims.map((claim) => (
            <li key={claim.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="font-mono text-[11px] text-muted" dir="ltr">
                {claim.id}
              </span>
              <p className="min-w-[220px] flex-1 text-[13px] leading-6 text-ink">{claim.text}</p>
              <a
                href={`#${claim.srcId}`}
                className="font-mono text-[11px] font-bold text-accent-strong hover:underline"
                dir="ltr"
              >
                {claim.srcId}
              </a>
              <span className="text-[11px] text-muted">{STATUS_LABEL[claim.status]}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
