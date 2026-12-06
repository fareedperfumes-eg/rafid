import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-shell gap-8 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:px-6">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark size={40} />
            <div>
              <p className="font-display text-lg font-extrabold text-ink">مَجْرَى</p>
              <p className="font-mono text-[10px] tracking-[0.2em] text-muted" dir="ltr">
                MAJRA ACADEMY
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
            منصة هندسة عربية: كل سطر معلومة مربوط بمصدره، وكل رقم فيه تحته حساب. المرحلة الأولى
            بتبني الأساس: الهوية، نموذج المحتوى، والكود الشغال.
          </p>
        </div>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-muted">المنصة</p>
          <ul className="space-y-2 text-sm text-ink">
            <li>
              <Link className="link-underline" href="/lessons/">
                المسارات والدروس
              </Link>
            </li>
            <li>
              <Link className="link-underline" href="/calculators/">
                المختبر التفاعلي
              </Link>
            </li>
            <li>
              <Link className="link-underline" href="/library/">
                سجل المصادر
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-muted">المرحلة الأولى</p>
          <ul className="space-y-2 text-sm text-muted">
            <li>ستة مسارات تعليمية</li>
            <li>درس نموذجي كامل</li>
            <li>ثلاث حاسبات مهندسية</li>
            <li>تصدير ثابت بلا سيرفر</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-shell flex-col gap-2 px-4 py-5 text-xs text-muted md:flex-row md:items-center md:justify-between md:px-6">
          <p>© 2026 مَجْرَى — محتوى مؤلَّف داخليًا، والمكتبة المفهرسة تُشار إليها ولا تُنشر.</p>
          <p className="font-mono" dir="ltr">
            Phase 1 · static export
          </p>
        </div>
      </div>
    </footer>
  );
}
