import type { Metadata } from "next";
import { curriculum } from "@/data/curriculum";

export const metadata: Metadata = {
  title: "المنهج الأكاديمي",
  description:
    "منهج مَجْرَى كما وصل: ٢٤ سلسلة تعليمية، ٧ مستويات، ١٢ مسارًا، ومصفوفة متطلبات سابقة من ١٩ صفًا.",
};

const c = curriculum;

export default function CurriculumPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">المنهج الأكاديمي</p>
        <h1 className="section-title mt-1">المنهج كما وصل، بلا إضافة</h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-muted">{c.layersNote}</p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {c.counts.map((item) => (
          <div key={item.label} className="card p-4">
            <p className="num font-display text-3xl font-extrabold text-ink">{item.n}</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">{item.label}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {c.layers.map((layer) => (
          <article key={layer.en} className="card p-5">
            <p className="font-mono text-[10px] font-bold tracking-wide text-accent-strong" dir="ltr">
              {layer.en}
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-ink">{layer.ar}</h2>
            <p className="mt-2 text-[12px] leading-7 text-muted">{layer.tags}</p>
          </article>
        ))}
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-surface-2 px-4 py-3">
          <h2 className="font-display text-lg font-bold text-ink">المستويات السبعة</h2>
          <p className="text-[11px] text-muted">{c.levelsNote}</p>
        </div>
        <ul className="divide-y divide-line/70">
          {c.levels.map((level) => (
            <li key={level.code} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="num inline-flex h-9 w-12 items-center justify-center rounded-lg bg-majra-navy font-mono text-[12px] font-bold text-majra-aqua" dir="ltr">
                {level.code}
              </span>
              <p className="min-w-[160px] flex-1 text-[13px] font-semibold text-ink" dir="ltr">
                {level.en}
              </p>
              <p className="text-[12px] text-muted">{level.nature}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">السلاسل الأربع والعشرون</h2>
            <p className="text-[11px] text-muted">
              كل سلسلة مستقلة مكتملة بذاتها · اضغط على السلسلة لعرض وحداتها
            </p>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {c.series.map((s) => (
            <details key={s.n} className="card group p-0">
              <summary className="cursor-pointer list-none px-4 py-3">
                <div className="flex items-start gap-3">
                  <span className="num mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 font-mono text-[11px] font-bold text-accent-strong" dir="ltr">
                    {s.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[15px] font-bold text-ink">{s.ar}</h3>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {s.group} · مستوى <span className="font-mono" dir="ltr">{s.level}</span>
                    </p>
                  </div>
                  <span className="num shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] font-bold text-muted">
                    {s.units.length} وحدة
                  </span>
                </div>
              </summary>
              <div className="space-y-3 border-t border-line px-4 py-3">
                {s.goal ? (
                  <p className="text-[12px] leading-7 text-ink">
                    <span className="font-bold text-muted">الهدف: </span>
                    {s.goal}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {s.prereq ? (
                    <span className="chip">المتطلبات: {s.prereq}</span>
                  ) : null}
                  {s.hours ? <span className="chip">المدة: {s.hours}</span> : null}
                </div>
                {s.units.length ? (
                  <div>
                    <p className="text-[11px] font-bold text-muted">الوحدات</p>
                    <ol className="mt-1 grid gap-1 text-[12px] leading-6 text-ink md:grid-cols-2">
                      {s.units.map((u, i) => (
                        <li key={`${s.n}-${i}`} className="flex gap-2">
                          <span className="num font-mono text-[10px] text-muted">{i + 1}.</span>
                          <span>{u}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}
                {s.projects ? (
                  <p className="text-[12px] leading-7 text-ink">
                    <span className="font-bold text-muted">المشروعات: </span>
                    {s.projects}
                  </p>
                ) : null}
                {s.competency ? (
                  <p className="text-[12px] leading-7 text-muted">
                    <span className="font-bold">الجدارة المستهدفة: </span>
                    {s.competency}
                  </p>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="border-b border-line bg-surface-2 px-4 py-3">
            <h2 className="font-display text-lg font-bold text-ink">المسارات الاثنا عشر</h2>
            <p className="text-[11px] text-muted">{c.pathsIntro}</p>
          </div>
          <ul className="divide-y divide-line/70">
            {c.paths.map((p) => (
              <li key={p.name} className="px-4 py-2.5">
                <p className="text-[13px] font-semibold text-ink">{p.name}</p>
                <p className="num mt-0.5 font-mono text-[12px] text-accent-strong" dir="rtl">
                  {p.order}
                </p>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-4 py-3">
            <p className="text-[11px] font-bold text-muted">بعد المسار</p>
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {c.pathsLater.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-line bg-surface-2 px-4 py-3">
            <h2 className="font-display text-lg font-bold text-ink">المتطلبات السابقة</h2>
            <p className="text-[11px] text-muted">{c.prereqIntro}</p>
          </div>
          <table className="w-full text-right text-[12px]">
            <thead>
              <tr className="border-b border-line text-[11px] font-bold text-muted">
                <th className="px-4 py-2">السلسلة</th>
                <th className="px-4 py-2">تتطلب</th>
              </tr>
            </thead>
            <tbody>
              {c.prereqMatrix.map((row) => (
                <tr key={row.series} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-2 font-semibold text-ink">{row.series}</td>
                  <td className="px-4 py-2 text-muted">{row.reqs}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-line px-4 py-3 text-[11px] leading-6 text-muted">
            {c.prereqNote}
          </p>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-surface-2 px-4 py-3">
          <h2 className="font-display text-lg font-bold text-ink">الموضوعات المشتركة</h2>
          <p className="text-[11px] text-muted">{c.overlapNote}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-right text-[12px]">
            <thead>
              <tr className="border-b border-line text-[11px] font-bold text-muted">
                <th className="px-4 py-2">الموضوع</th>
                <th className="px-4 py-2">موطنه الأساسي</th>
                <th className="px-4 py-2">يُشار إليه في</th>
              </tr>
            </thead>
            <tbody>
              {c.overlap.map((row) => (
                <tr key={row.topic} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-2 font-semibold text-ink">{row.topic}</td>
                  <td className="px-4 py-2 text-muted">{row.home}</td>
                  <td className="px-4 py-2 text-muted">{row.also}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-4 py-3 text-[11px] text-muted">{c.overlapRule}</p>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-surface-2 px-4 py-3">
          <h2 className="font-display text-lg font-bold text-ink">مكونات كل سلسلة</h2>
          <p className="text-[11px] text-muted">{c.standardIntro}</p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[12px] font-bold text-ink">{c.standardLead}</p>
          <ul className="mt-2 grid gap-1.5 text-[12px] leading-6 text-ink md:grid-cols-2">
            {c.standard.map((item, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-majra-turquoise" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="border-t border-line px-4 py-3 text-[11px] leading-6 text-muted">
          {c.standardNote}
        </p>
      </section>

      <p className="text-[11px] leading-6 text-muted">
        المصدر: <span className="font-mono" dir="ltr">rafid/data/curriculum.js</span> — منقول كما هو
        بلا تعديل في النصوص. الحالة: مسودة منهج، لم تُراجَع سلسلةٌ منه ولا تُعلَن مكتملة.
      </p>
    </div>
  );
}
