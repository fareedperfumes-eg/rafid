import type { Metadata } from "next";
import Link from "next/link";
import { tracks } from "@/data/tracks";
import { curriculum } from "@/data/curriculum";
import { lessons } from "@/data/lessons";

export const metadata: Metadata = {
  title: "المسارات التعليمية",
  description: "ستة مسارات تعليمية من التأسيس للبحث المتقدم، واثنا عشر مسار بداية حسب هدف الطالب.",
};

const accentRing: Record<string, string> = {
  accent: "border-majra-turquoise/40",
  brand: "border-majra-blue/40",
  gold: "border-majra-gold/40",
};

export default function TracksPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">المسارات التعليمية</p>
        <h1 className="section-title mt-1">ستة مسارات، وكل مسار وراه قرار</h1>
        <p className="mt-2 max-w-3xl text-sm leading-8 text-muted">
          المسارات الستة هي العمود اللي المنصة ماشية عليه: من التأسيس للبحث المتقدم. وتحتهم اثنا عشر
          مسار بداية، كل واحد بيقول للطالب من فين يبدأ ويمشي في أي ترتيب حسب هدفه.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {tracks.map((track) => (
          <article
            key={track.id}
            id={`track-${track.id}`}
            className={`card scroll-mt-24 border ${accentRing[track.accent] ?? "border-line"} p-5`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="num font-mono text-[11px] font-bold text-muted" dir="ltr">
                  {track.code}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">{track.nameAr}</h2>
                <p className="text-[11px] uppercase tracking-wide text-muted" dir="ltr">
                  {track.nameEn}
                </p>
              </div>
              <span className="num shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] font-bold text-muted">
                {track.published} منشور / {track.lessonTotal}
              </span>
            </div>
            <p className="mt-3 text-[13px] font-semibold text-ink">{track.tagline}</p>
            <p className="mt-1 text-[12px] leading-7 text-muted">{track.description}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {track.topics.map((topic) => (
                <li key={topic} className="chip">
                  {topic}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-surface-2 px-4 py-3">
          <h2 className="font-display text-lg font-bold text-ink">مسارات البداية</h2>
          <p className="text-[11px] text-muted">{curriculum.pathsIntro}</p>
        </div>
        <ul className="divide-y divide-line/70">
          {curriculum.paths.map((p) => (
            <li key={p.name} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
              <p className="min-w-[160px] flex-1 text-[13px] font-semibold text-ink">{p.name}</p>
              <p className="num font-mono text-[12px] text-accent-strong">{p.order}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/lessons/" className="btn-primary">
          فهرس الدروس
        </Link>
        <Link href="/curriculum/" className="btn btn-ghost">
          المنهج كامل
        </Link>
      </div>

      <p className="text-[11px] text-muted">
        {lessons.length} درسًا في الفهرس، المنشور منها {lessons.filter((l) => l.published).length}.
        اللي مش منشور مكتوب عليه كده ومش بيفتح صفحة فاضية.
      </p>
    </div>
  );
}
