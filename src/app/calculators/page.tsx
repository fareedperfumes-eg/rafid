import type { Metadata } from "next";
import { CalculatorTabs } from "@/components/calculators/CalculatorTabs";
import { ManningCalculator } from "@/components/calculators/ManningCalculator";
import { FroudeCalculator } from "@/components/calculators/FroudeCalculator";
import { WeirCalculator } from "@/components/calculators/WeirCalculator";

export const metadata: Metadata = {
  title: "المختبر التفاعلي",
  description: "حاسبات مانينج وفرويد والهدارات، بقيم مرجعية مختبَرة ومعادلات ظاهرة.",
};

const referenceCases = [
  {
    calc: "مانينج",
    input: "n=0.013 · R=1 · S=0.0004 · A=2.5",
    output: "V = 1.538462 m/s · Q = 3.846154 m³/s",
    why: "√0.0004 = 0.02، والسرعة 0.02 ÷ 0.013 = 20/13 بالظبط",
  },
  {
    calc: "فرويد",
    input: "V=2 · D=1",
    output: "Fr = 0.638551",
    why: "2 ÷ √9.81، أقل من الواحد يعني تدفق هادئ",
  },
  {
    calc: "هدار مستطيل",
    input: "L=2 · H=0.5 · بدون انقباضات",
    output: "Q = 1.301076 m³/s",
    why: "1.84 × 2 × 0.5^1.5، والقيمة دي مربوطة باختبار وحدة",
  },
  {
    calc: "هدار مثلث",
    input: "H=0.3 · θ=90° · Cd=0.6",
    output: "Q = 0.069872 m³/s",
    why: "(8/15) × 0.6 × √19.62 × tan45 × 0.3^2.5",
  },
];

export default function CalculatorsPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">المختبر التفاعلي</p>
        <h1 className="section-title mt-1">احسب، بعدين شكّك في الرقم</h1>
        <p className="mt-2 max-w-3xl text-sm leading-8 text-muted">
          الحاسبات دي مش ويدجت ديكور: نفس الدوال اللي بتشغّل الشاشة هي اللي بيختبرها ملف الاختبارات
          بقيم محسوبة باليد. لو المعادلة اتغيّرت، الاختبار بيفشل قبل ما الرقم الغلط يوصل للطالب.
        </p>
      </header>

      <CalculatorTabs
        tabs={[
          {
            id: "manning",
            label: "مانينج",
            caption:
              "سرعة المياه والتصريف في قناة مفتوحة. ابدأ بهندسة المقطع، أو أدخل R و A مباشرة لو حسبتهم برّه.",
            content: <ManningCalculator />,
          },
          {
            id: "froude",
            label: "فرويد",
            caption: "نظام التدفق: هادئ ولا حرج ولا سريع. بيفرق في تصميم أي عائق في المجرى.",
            content: <FroudeCalculator />,
          },
          {
            id: "weir",
            label: "الهدار",
            caption: "تصريف الهدار المستطيل (Francis) والمثلث (V-notch) بمعامِلات النظام الدولي.",
            content: <WeirCalculator />,
          },
        ]}
      />

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-surface-2 px-4 py-3">
          <h2 className="font-display text-lg font-bold text-ink">قيم مرجعية مختبَرة</h2>
          <p className="text-[11px] text-muted">
            كل سطر هنا موجود في <code className="font-mono">tests/calculators.test.ts</code> برقم
            متوقع، ولو الحساب اختلف الاختبار بيفشل.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-right text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] font-bold text-muted">
                <th className="px-4 py-2">الحاسبة</th>
                <th className="px-4 py-2">المدخلات</th>
                <th className="px-4 py-2">الناتج المتوقع</th>
                <th className="px-4 py-2">ليه الرقم ده</th>
              </tr>
            </thead>
            <tbody>
              {referenceCases.map((row) => (
                <tr key={row.calc} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-3 font-semibold text-ink">{row.calc}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-muted" dir="ltr">
                    {row.input}
                  </td>
                  <td className="num px-4 py-3 font-mono text-[12px] text-accent-strong" dir="ltr">
                    {row.output}
                  </td>
                  <td className="px-4 py-3 text-[11px] leading-5 text-muted">{row.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-majra-gold/40 bg-majra-gold/10 p-5">
        <h2 className="font-display text-base font-bold text-ink">قبل ما تستخدم أي رقم</h2>
        <ul className="mt-2 space-y-1.5 text-[12px] leading-6 text-ink">
          <li>• الأرقام تعليمية. التصميم التنفيذي بيتطلب مراجعة الكود المصري ومعايير المشروع.</li>
          <li>• مانينج بتفترض تدفق منتظم ومستقر، ومش صالحة للمواسير المضغوطة.</li>
          <li>• معامل الخشونة n تجريبي: المدى في الكتب مش رقم واحد، والاختيار محتاج مبرر.</li>
        </ul>
      </section>
    </div>
  );
}
