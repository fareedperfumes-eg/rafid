import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-xl p-8 text-center">
      <p className="num font-display text-5xl font-extrabold text-line-strong">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-ink">الصفحة دي مش موجودة</h1>
      <p className="mt-2 text-sm leading-7 text-muted">
        يمكن الرابط قديم، أو الدرس لسه قيد التأليف. من هنا تقدر ترجع لمسار واضح.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-dark">
          الصفحة الرئيسية
        </Link>
        <Link href="/lessons/" className="btn-ghost">
          المسارات والدروس
        </Link>
      </div>
    </div>
  );
}
