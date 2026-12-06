import type { Metadata, Viewport } from "next";
import "katex/dist/katex.min.css";
import "@/styles/globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SideNav } from "@/components/layout/SideNav";

export const metadata: Metadata = {
  title: {
    default: "مَجْرَى — من الفكرة إلى التطبيق",
    template: "%s · مَجْرَى",
  },
  description:
    "منصة هندسة عربية: ستة مسارات، دروس بمعادلات ومثال محلول، حاسبات مهندسية، وكل سطر معلومة مربوط بمصدره.",
  applicationName: "مَجْرَى",
  keywords: ["هندسة", "ري", "هيدروليكا", "مَجْرَى", "تعليم هندسي"],
};

export const viewport: Viewport = {
  themeColor: "#0B1F33",
  width: "device-width",
  initialScale: 1,
};

const themeInit = `(function(){try{var t=localStorage.getItem("majra:theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
        >
          تخطَّ إلى المحتوى
        </a>
        <SiteHeader />
        <div className="mx-auto flex max-w-shell gap-6 px-4 pt-6 md:px-6">
          <aside className="hidden w-[252px] shrink-0 lg:block">
            <div className="sticky top-[88px] space-y-4">
              <div className="card p-4">
                <SideNav />
              </div>
              <div className="card p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  المرحلة الأولى
                </p>
                <ul className="mt-2 space-y-1.5 text-[11px] leading-5 text-muted">
                  <li className="flex gap-2">
                    <span className="text-accent">✓</span> هوية وتوكنز في ملف واحد
                  </li>
                  <li className="flex gap-2">
                    <span className="text-accent">✓</span> نموذج محتوى Prisma كامل
                  </li>
                  <li className="flex gap-2">
                    <span className="text-accent">✓</span> ثلاث حاسبات مختبَرة
                  </li>
                  <li className="flex gap-2">
                    <span className="text-accent">✓</span> درس نموذجي بخمس تبويبات
                  </li>
                  <li className="flex gap-2">
                    <span className="text-muted">○</span> تصدير ثابت بلا سيرفر
                  </li>
                </ul>
              </div>
            </div>
          </aside>
          <main id="main" className="min-w-0 flex-1 pb-10">
            {children}
          </main>
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
