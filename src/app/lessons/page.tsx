import type { Metadata } from "next";
import Link from "next/link";
import { tracks } from "@/data/tracks";
import { lessons } from "@/data/lessons";
import { StatusBadge } from "@/components/ui/StatusBadge";

export const metadata: Metadata = {
  title: "المسارات والدروس",
  description: "ستة مسارات تعليمية، درس نموذجي منشور والباقي قيد التأليف، بلا صفحة فاضية.",
};

export default function LessonsPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">المسارات التعليمية</p>
        <h1 className="section-title mt-1">ستة مسارات، وكل درس بيتبني بنفس القالب</h1>
        <p className="mt-2 max-w-3xl text-sm leading-8 text-muted">
          الفهرس هنا حقيقي: اللي منشور بيفتح، واللي قيد التأليف مكتوب عليه كده ومش بيفتح صفحة فاضية.
          الدرس النموذجي كامل بخمس تبويبات، وهو المرجع اللي باقي الدروس هتتبني عليه.
        </p>
      </header>

      <nav aria-label="مسارات الصفحة" className="flex flex-wrap gap-2">
        {tracks.map((track) => (
          <a
            key={track.id}
            href={`#track-${track.id}`}
            className="chip hover:border-line-strong hover:text-accent-strong"
          >
            <span className="num font-mono text-[10px]">{track.code}</span>
            {track.nameAr}
          </a>
        ))}
      </nav>

      <div className="space-y-8">
        {tracks.map((track) => {
          const trackLessons = lessons.filter((lesson) => lesson.trackId === track.id);
          return (
            <section key={track.id} id={`track-${track.id}`} className="scroll-mt-24">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <span className="num rounded-md bg-brand px-2 py-1 font-mono text-[11px] font-bold text-on-brand">
                  {track.code}
                </span>
                <h2 className="font-display text-xl font-bold text-ink">{track.nameAr}</h2>
                <span className="font-mono text-[10px] tracking-[0.12em] text-muted" dir="ltr">
                  {track.nameEn}
                </span>
                <span className="ms-auto text-[11px] text-muted">{track.tagline}</span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {trackLessons.map((lesson) =>
                  lesson.published ? (
                    <Link
                      key={lesson.slug}
                      href={`/lessons/${lesson.slug}/`}
                      className="card card-hover flex flex-col p-4"
                    >
                      <div className="flex items-center gap-2">
                        <StatusBadge status={lesson.status} />
                        <span className="chip">{lesson.level}</span>
                        <span className="chip">{lesson.minutes} دقيقة</span>
                      </div>
                      <h3 className="mt-3 font-display text-base font-bold leading-snug text-ink">
                        {lesson.title}
                      </h3>
                      <p className="mt-2 flex-1 text-[12px] leading-6 text-muted">{lesson.summary}</p>
                      <span className="mt-3 text-xs font-bold text-accent-strong">افتح الدرس ←</span>
                    </Link>
                  ) : (
                    <article
                      key={lesson.slug}
                      className="card flex flex-col border-dashed p-4 opacity-90"
                    >
                      <div className="flex items-center gap-2">
                        <StatusBadge status={lesson.status} withHint />
                        <span className="chip">{lesson.level}</span>
                      </div>
                      <h3 className="mt-3 font-display text-base font-bold leading-snug text-ink">
                        {lesson.title}
                      </h3>
                      <p className="mt-2 flex-1 text-[12px] leading-6 text-muted">{lesson.summary}</p>
                      <span className="mt-3 text-[11px] font-semibold text-muted">
                        قيد التأليف — مفيش صفحة قبل ما المحتوى يكتمل
                      </span>
                    </article>
                  ),
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
