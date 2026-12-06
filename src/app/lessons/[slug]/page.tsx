import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lessonBySlug, publishedLessons } from "@/data/lessons";
import { sourceById } from "@/data/sources";
import { trackById } from "@/data/tracks";
import { Math } from "@/components/ui/Math";
import { SrcChip, StatusBadge } from "@/components/ui/StatusBadge";
import { LessonTabs, type LessonTab } from "@/components/lesson/LessonTabs";
import { WatchPanel } from "@/components/lesson/WatchPanel";
import { QuizPanel } from "@/components/lesson/QuizPanel";
import { CompleteButton } from "@/components/lesson/CompleteButton";
import { ClaimsTable } from "@/components/lesson/ClaimsTable";
import { LessonMindMap } from "@/components/mindmaps/LessonMindMap";
import { ManningCalculator } from "@/components/calculators/ManningCalculator";
import { Channel3D } from "@/components/3d/Channel3D";

export function generateStaticParams() {
  return publishedLessons.map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) return { title: "درس غير موجود" };
  return { title: lesson.title, description: lesson.summary };
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson || !lesson.published) notFound();

  const track = trackById(lesson.trackId);
  const primarySource = sourceById(lesson.primarySrcId);

  const readPanel = (
    <div className="space-y-6">
      <p className="text-[15px] leading-9 text-ink">{lesson.read.intro}</p>

      {lesson.read.sections.map((section) => (
        <section key={section.heading}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-bold text-ink">{section.heading}</h2>
            {section.srcId ? <SrcChip srcId={section.srcId} /> : null}
          </div>
          {section.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="mt-2 text-[14px] leading-8 text-muted">
              {paragraph}
            </p>
          ))}
          {section.latex ? (
            <div className="mt-3 overflow-x-auto rounded-md border border-line bg-surface-2 px-4 py-3">
              <Math latex={section.latex} display />
            </div>
          ) : null}
        </section>
      ))}

      <section className="rounded-lg border border-majra-orange/45 bg-majra-orange/10 p-5">
        <div className="flex items-center gap-2">
          <span aria-hidden className="text-lg text-majra-orange">⚠</span>
          <h2 className="font-display text-base font-bold text-ink">تحذير الحدود</h2>
        </div>
        <p className="mt-1 text-[11px] font-semibold text-majra-orange">
          المعادلة دي صح في نطاقها، وغلط بره النطاق
        </p>
        <ul className="mt-3 space-y-2 text-[13px] leading-7 text-ink">
          {lesson.limits.map((limit) => (
            <li key={limit.slice(0, 20)} className="flex gap-2">
              <span aria-hidden className="mt-1 text-majra-orange">•</span>
              <span>{limit}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 font-display text-lg font-bold text-ink">الرموز والوحدات</h2>
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full min-w-[520px] text-right text-sm">
            <thead className="bg-surface-2">
              <tr className="text-[11px] font-bold text-muted">
                <th className="px-4 py-2">الرمز</th>
                <th className="px-4 py-2">المعنى</th>
                <th className="px-4 py-2">الوحدة</th>
              </tr>
            </thead>
            <tbody>
              {lesson.read.symbols.map((symbol) => (
                <tr key={symbol.symbol} className="border-t border-line/70">
                  <td className="px-4 py-2 font-mono text-[13px] font-bold text-accent-strong" dir="ltr">
                    {symbol.symbol}
                  </td>
                  <td className="px-4 py-2 text-[13px] text-ink">{symbol.meaning}</td>
                  <td className="px-4 py-2 font-mono text-[11px] text-muted" dir="ltr">
                    {symbol.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <LessonMindMap />
    </div>
  );

  const tryPanel = (
    <div className="space-y-5">
      <div className="rounded-md border border-line bg-surface-2 p-3 text-[12px] leading-6 text-muted">
        القيم الافتراضية هي مثال الدرس نفسه. غيّر عمق المياه أو الميل، وشوف التصريف بيتحرك إزاي:
        التصريف بيتناسب مع الميل بأس نصف، ومع المساحة بأس واحد.
      </div>
      <ManningCalculator compact />
      <Channel3D />
    </div>
  );

  const solvePanel = (
    <div className="space-y-5">
      <div className="rounded-md border border-line bg-surface-2 p-4">
        <p className="text-[11px] font-bold text-muted">المسألة</p>
        <p className="mt-1 text-[14px] leading-8 text-ink">{lesson.solve.problem}</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {lesson.solve.given.map((item) => (
          <div key={item.label} className="rounded-md border border-line bg-surface p-3">
            <p className="text-[10px] font-semibold text-muted">{item.label}</p>
            <p className="num mt-1 font-display text-lg font-bold text-ink" dir="ltr">
              {item.value}
              <span className="ms-1 font-mono text-[10px] font-normal text-muted">{item.unit}</span>
            </p>
          </div>
        ))}
      </div>

      <ol className="space-y-3">
        {lesson.solve.steps.map((step, index) => (
          <li key={step.title} className="rounded-md border border-line bg-surface p-4">
            <div className="flex items-center gap-2">
              <span className="num rounded bg-brand px-1.5 py-0.5 font-mono text-[10px] text-on-brand">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="text-sm font-bold text-ink">{step.title}</p>
            </div>
            {step.latex ? (
              <div className="mt-2 overflow-x-auto rounded border border-line bg-surface-2 px-3 py-2">
                <Math latex={step.latex} display />
              </div>
            ) : null}
            {step.note ? (
              <p className="mt-2 text-[11px] leading-6 text-muted">{step.note}</p>
            ) : null}
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {lesson.solve.answer.map((item) => (
          <div key={item.label} className="rounded-md border border-accent/40 bg-accent/10 p-3">
            <p className="text-[10px] font-semibold text-muted">{item.label}</p>
            <p className="num mt-1 font-display text-xl font-bold text-accent-strong" dir="ltr">
              {item.value}
              <span className="ms-1 font-mono text-[10px] font-normal text-muted">{item.unit}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  const tabs: LessonTab[] = [
    { id: "read", label: "اقرأ", hint: "الشرح والمعادلة", content: readPanel },
    {
      id: "watch",
      label: "شاهد",
      hint: "الفصول والنص",
      content: <WatchPanel chapters={lesson.watch.chapters} note={lesson.watch.note} />,
    },
    { id: "try", label: "جرّب", hint: "حاسبة ومقطع 3D", content: tryPanel },
    { id: "solve", label: "حل", hint: "مثال بخطوات", content: solvePanel },
    { id: "test", label: "اختبر", hint: "أربع أسئلة", content: <QuizPanel questions={lesson.quiz} /> },
  ];

  return (
    <div className="space-y-6">
      <nav aria-label="مسار التنقل" className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
        <Link href="/" className="hover:text-accent-strong">
          الرئيسية
        </Link>
        <span aria-hidden>/</span>
        <Link href="/lessons/" className="hover:text-accent-strong">
          المسارات
        </Link>
        <span aria-hidden>/</span>
        <span className="font-semibold text-ink">{track?.nameAr}</span>
      </nav>

      <header className="card p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={lesson.status} withHint />
          <span className="chip">{lesson.level}</span>
          <span className="chip">{lesson.minutes} دقيقة</span>
          <span className="chip">
            المسار {track?.code} · {track?.nameAr}
          </span>
          <span className="chip">
            آخر تحديث{" "}
            <span className="font-mono" dir="ltr">
              {lesson.updatedAt}
            </span>
          </span>
        </div>
        <h1 className="mt-3 font-display text-2xl font-extrabold leading-snug text-ink md:text-[32px]">
          {lesson.title}
        </h1>
        <p className="mt-2 text-sm font-semibold text-accent-strong">{lesson.subtitle}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <CompleteButton slug={lesson.slug} />
          <Link href="/calculators/" className="btn-ghost">
            الحاسبة الكاملة
          </Link>
          <span className="text-[11px] text-muted">
            المصدر الأساسي: <SrcChip srcId={lesson.primarySrcId} />
          </span>
        </div>
      </header>

      <LessonTabs tabs={tabs} />

      <ClaimsTable claims={lesson.claims} />

      {primarySource ? (
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-ink">بطاقة المصدر الأساسي</h2>
            <SrcChip srcId={primarySource.srcId} />
          </div>
          <dl className="mt-3 grid gap-3 text-[12px] sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-[10px] font-semibold text-muted">العنوان</dt>
              <dd className="mt-0.5 font-semibold text-ink">{primarySource.title}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold text-muted">المؤلف / الجهة</dt>
              <dd className="mt-0.5 text-ink">
                {primarySource.author} · {primarySource.year}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold text-muted">الطبقة والحقوق</dt>
              <dd className="mt-0.5 text-ink">
                طبقة {primarySource.tier} · {primarySource.rights}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold text-muted">الحالة</dt>
              <dd className="mt-1">
                <StatusBadge status={primarySource.status} withHint />
              </dd>
            </div>
          </dl>
          {primarySource.note ? (
            <p className="mt-3 rounded border border-majra-gold/40 bg-majra-gold/10 p-3 text-[11px] leading-6 text-ink">
              {primarySource.note}
            </p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
