import Link from "next/link";
import { tracks } from "@/data/tracks";
import { lessons, publishedLessons } from "@/data/lessons";
import { sources } from "@/data/sources";
import { TrackCard } from "@/components/home/TrackCard";
import { ProgressCard } from "@/components/home/ProgressCard";
import { Pipeline } from "@/components/home/Pipeline";
import { SourceRow } from "@/components/home/SourceRow";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function HomePage() {
  const featured = publishedLessons[0];
  const allClaims = lessons.flatMap((lesson) => lesson.claims);
  const verifiedClaims = allClaims.filter((claim) => claim.status === "VERIFIED").length;

  const stats = [
    { label: "مسارات تعليمية", value: tracks.length, note: "من التأسيس للبحث" },
    { label: "حاسبات مهندسية", value: 3, note: "مانينج · فرويد · هدار" },
    { label: "مصادر بـSRC", value: sources.length, note: "بطبقة وحالة وصول" },
    { label: "دروس في الفهرس", value: lessons.length, note: `${publishedLessons.length} منشور` },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-majra-navy text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(167,231,225,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(167,231,225,0.14) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -start-24 h-72 w-72 rounded-full bg-majra-turquoise/20 blur-3xl"
        />
        <div className="relative grid gap-8 p-6 md:p-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-majra-gold">
              منصة هندسة عربية · المرحلة الأولى
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.2] md:text-[42px]">
              من الفكرة إلى التطبيق.
              <span className="mt-1 block text-majra-aqua">وكل رقم تحته حساب.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-8 text-white/75 md:text-[15px]">
              مَجْرَى بتبني طريق هندسي منظم: معادلة مشروحة، مثال محلول بالأرقام، تحذير صريح لحدود
              المعادلة، ومصدر مسجّل لكل سطر. المرحلة الأولى بتحط الأساس: الهوية، نموذج المحتوى،
              والكود الشغال اللي بتشوفه دلوقتي.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/lessons/manning-equation/" className="btn-primary">
                ابدأ بدرس مانينج
              </Link>
              <Link
                href="/calculators/"
                className="btn border border-white/25 bg-white/5 text-white hover:border-white/50 hover:bg-white/10"
              >
                جرّب الحاسبة
              </Link>
              <Link
                href="/library/"
                className="btn text-white/70 hover:text-white"
              >
                سجل المصادر
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 self-center">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-white/12 bg-white/[0.06] p-4 backdrop-blur-sm"
              >
                <dt className="text-[11px] font-semibold text-white/60">{stat.label}</dt>
                <dd className="num mt-1 font-display text-3xl font-extrabold text-white">
                  {stat.value}
                </dd>
                <dd className="mt-1 text-[10px] text-majra-aqua">{stat.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="tracks" className="scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="eyebrow">المسارات الستة</p>
            <h2 className="section-title mt-1">عمود فقري واحد، ست مستويات</h2>
          </div>
          <Link href="/lessons/" className="text-xs font-bold text-accent-strong link-underline">
            كل الدروس
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tracks.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <ProgressCard
          publishedLessons={publishedLessons.length}
          totalLessons={lessons.length}
          sources={sources.length}
          verifiedClaims={verifiedClaims}
          totalClaims={allClaims.length}
        />
        <Pipeline />
      </section>

      {featured ? (
        <section className="card relative overflow-hidden">
          <div className="grid gap-6 p-6 md:grid-cols-[1.4fr_1fr] md:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={featured.status} />
                <span className="chip">{featured.level}</span>
                <span className="chip">{featured.minutes} دقيقة</span>
                <span className="chip font-mono" dir="ltr">
                  {featured.primarySrcId}
                </span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold leading-snug text-ink md:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-2 text-sm font-semibold text-accent-strong">{featured.subtitle}</p>
              <p className="mt-3 max-w-2xl text-[13px] leading-7 text-muted">{featured.summary}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/lessons/${featured.slug}/`} className="btn-dark">
                  افتح الدرس
                </Link>
                <Link href="/calculators/" className="btn-ghost">
                  جرّب المعادلة بنفسك
                </Link>
              </div>
            </div>
            <div className="rounded-lg border border-line bg-surface-2 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                جوّه الدرس
              </p>
              <ul className="mt-3 space-y-2 text-[12px] leading-6 text-ink">
                <li className="flex gap-2">
                  <span className="text-accent">01</span> معادلة مانينج بشرح من الصفر
                </li>
                <li className="flex gap-2">
                  <span className="text-accent">02</span> هندسة المقطع شبه المنحرف
                </li>
                <li className="flex gap-2">
                  <span className="text-accent">03</span> مثال محلول بست خطوات
                </li>
                <li className="flex gap-2">
                  <span className="text-accent">04</span> تحذير حدود المعادلة
                </li>
                <li className="flex gap-2">
                  <span className="text-accent">05</span> اختبار من أربع أسئلة
                </li>
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 px-4 py-3">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">أحدث المصادر المسجّلة</h2>
            <p className="text-[11px] text-muted">
              كل مصدر برقم SRC وحالة: مقروء كامل، جزئي، أو غير متاح
            </p>
          </div>
          <Link href="/library/" className="text-xs font-bold text-accent-strong link-underline">
            السجل الكامل
          </Link>
        </div>
        <ul>
          {sources.map((source) => (
            <SourceRow key={source.srcId} source={source} />
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6 md:p-8">
        <div className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div>
            <p className="eyebrow">المرحلة الأولى</p>
            <h2 className="section-title mt-1">موقع بيتصدّر كملفات، مش سيرفر</h2>
            <p className="mt-3 max-w-xl text-[13px] leading-7 text-muted">
              البناء بيطلع مجلد <code className="font-mono text-ink">out/</code> فيه صفحات ثابتة
              كاملة. المحتوى نفسه مبني على نموذج Prisma جاهز لقاعدة بيانات لاحقًا، فالنشر الحالي
              خفيف، والترحيل مش هيبدأ من الصفر.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-md border border-line bg-surface-2 p-3">
              <p className="num font-display text-xl font-bold text-ink">0</p>
              <p className="text-[10px] text-muted">سيرفر مطلوب</p>
            </div>
            <div className="rounded-md border border-line bg-surface-2 p-3">
              <p className="num font-display text-xl font-bold text-ink">15</p>
              <p className="text-[10px] text-muted">جدول في نموذج المحتوى</p>
            </div>
            <div className="rounded-md border border-line bg-surface-2 p-3">
              <p className="num font-display text-xl font-bold text-ink">29</p>
              <p className="text-[10px] text-muted">اختبار وحدة</p>
            </div>
            <div className="rounded-md border border-line bg-surface-2 p-3">
              <p className="num font-display text-xl font-bold text-ink">RTL</p>
              <p className="text-[10px] text-muted">افتراضي + وضع ليلي</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
