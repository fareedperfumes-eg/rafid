import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/data/brand";
import { sources } from "@/data/sources";
import { lessons } from "@/data/lessons";
import { tracks } from "@/data/tracks";
import { curriculum } from "@/data/curriculum";

export const metadata: Metadata = {
  title: "عن المنصة",
  description: "مَجْرَى: من الفكرة إلى التطبيق. طريقة العمل، وقواعد الصدق في المحتوى، وحالة كل جزء.",
};

const method = [
  {
    n: "01",
    t: "معادلة مشروحة",
    d: "كل درس بيبدأ بالمعادلة نفسها، رموزها ووحداتها، وليه كل حد فيها موجود.",
  },
  {
    n: "02",
    t: "مثال محلول بالأرقام",
    d: "خطوة بخطوة، بأرقام حقيقية، والنتيجة بنفس الوحدات اللي السؤال طلبها.",
  },
  {
    n: "03",
    t: "تحذير الحدود",
    d: "المعادلة دي بتنفع فين وبتبطل فين. الحالة اللي لو دخلت فيها الرقم يطلع غلط.",
  },
  {
    n: "04",
    t: "مصدر مسجّل",
    d: "كل ادعاء بيشاور على SRC برقمه وطبقته وحالة وصوله. اللي ما اتقرأش مكتوب إنه غير متاح.",
  },
];

export default function AboutPage() {
  const verified = lessons.flatMap((l) => l.claims).filter((c) => c.status === "VERIFIED").length;
  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">عن المنصة</p>
        <h1 className="section-title mt-1">
          {brand.ar} · {brand.tagAr}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-8 text-muted">
          منصة هندسة مياه عربية، مبنية على قاعدة واحدة: مفيش رقم من غير حساب، ومفيش ادعاء من غير
          مصدر. الاسم اللاتيني {brand.en}، والتأسيس {brand.established}.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {method.map((m) => (
          <article key={m.n} className="card p-4">
            <p className="num font-mono text-[11px] font-bold text-accent-strong" dir="ltr">
              {m.n}
            </p>
            <h2 className="mt-1 font-display text-[15px] font-bold text-ink">{m.t}</h2>
            <p className="mt-1 text-[11px] leading-6 text-muted">{m.d}</p>
          </article>
        ))}
      </section>

      <section className="card p-5">
        <h2 className="font-display text-lg font-bold text-ink">اللي شغال دلوقتي، واللي لسه</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-[12px] font-bold text-ink">شغال</p>
            <ul className="mt-1 space-y-1 text-[12px] leading-6 text-muted">
              <li>· الرئيسية والمسارات الستة</li>
              <li>· المنهج: {curriculum.series.length} سلسلة، {curriculum.levels.length} مستويات، {curriculum.paths.length} مسارًا، {curriculum.prereqMatrix.length} صف متطلبات</li>
              <li>· المكتبة: {sources.length} مصدرًا مسجّلًا بـSRC</li>
              <li>· الحاسبات: مانينج، فرويد، هدار</li>
              <li>· الدرس النموذجي بخمس تبويبات</li>
            </ul>
          </div>
          <div>
            <p className="text-[12px] font-bold text-ink">لسه</p>
            <ul className="mt-1 space-y-1 text-[12px] leading-6 text-muted">
              <li>· البحث والقاموس ثنائي اللغة</li>
              <li>· بنك الأسئلة والامتحانات</li>
              <li>· الخرائط الذهنية الكاملة</li>
              <li>· الـ3D الحقيقي (دلوقتي CSS)</li>
              <li>· باقي {tracks.length} مسارات كدروس كاملة</li>
            </ul>
          </div>
        </div>
        <p className="mt-4 text-[11px] leading-6 text-muted">
          كل ادعاء في المنصة لسه معلّم «بحاجة لتحقق» إلا لو اتطابق مع مصدره. عدد الادعاءات الموثقة
          حاليًا: {verified}.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/curriculum/" className="btn-primary">
          المنهج
        </Link>
        <Link href="/library/" className="btn btn-ghost">
          سجل المصادر
        </Link>
      </div>
    </div>
  );
}
