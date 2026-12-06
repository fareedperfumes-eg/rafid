const steps = [
  {
    id: "src",
    title: "مصدر",
    body: "كل معلومة بتبدأ بمصدر مسجّل برقم SRC، وطبقة (A/B/C/D)، وحالة وصول.",
    chip: "SRC-0001",
  },
  {
    id: "claim",
    title: "ادعاء",
    body: "الجملة بتتحول لادعاء واحد محدد، مربوط بالمصدر وموضع محدد فيه.",
    chip: "CLM-01",
  },
  {
    id: "review",
    title: "مراجعة",
    body: "الادعاء بيتقارن بنص المصدر. لو مطابق بيتحوّل موثّق، لو مختلف بيتسجل التعارض.",
    chip: "VERIFIED",
  },
  {
    id: "publish",
    title: "نشر",
    body: "بس اللي موثّق بيظهر للطالب. الباقي بيفضل مسودة أو بحاجة لتحقق.",
    chip: "PUBLISHED",
  },
];

export function Pipeline() {
  return (
    <div className="card p-5">
      <h2 className="font-display text-lg font-bold text-ink">إزاي المعلومة بتوصل للطالب</h2>
      <p className="mt-1 text-[11px] text-muted">أربع بوابات، وأي سطر بيعدّي عليهم بالترتيب</p>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2">
        {steps.map((step, index) => (
          <li key={step.id} className="rounded-md border border-line bg-surface-2 p-4">
            <div className="flex items-center justify-between">
              <span className="num font-mono text-[11px] font-bold text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-accent-strong">
                {step.chip}
              </span>
            </div>
            <p className="mt-2 text-sm font-bold text-ink">{step.title}</p>
            <p className="mt-1 text-[11px] leading-6 text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
