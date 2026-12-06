import type { SourceRecord } from "@/lib/types";

/**
 * Source registry, SRC-0001 upward. Nothing is invented here: where a field has
 * not been checked against the actual file, the note says so and the status stays
 * NEEDS_VERIFICATION. This is the table the lesson claims point at.
 */
export const sources: SourceRecord[] = [
  {
    srcId: "SRC-0001",
    type: "book",
    typeLabel: "كتاب",
    title: "Open-Channel Hydraulics",
    author: "Ven Te Chow",
    year: "1959",
    language: "الإنجليزية",
    location: "غير موجود في مكتبتنا — بيانات ببليوجرافية",
    access: "UNAVAILABLE",
    rights: "محمي، يُستخدم كمرجع",
    tier: "B",
    status: "NEEDS_VERIFICATION",
    note: "البيانات مكتوبة من المعرفة المرجعية ولم تُطابق بنسخة في المكتبة بعد.",
  },
  {
    srcId: "SRC-0002",
    type: "standard",
    typeLabel: "دليل رسمي",
    title: "Design of Small Canal Structures",
    author: "U.S. Bureau of Reclamation",
    year: "1978",
    language: "الإنجليزية",
    location: "نسخة جزئية في مجلد مصادر الري",
    access: "PARTIAL",
    rights: "مطبوع حكومي أمريكي — يحتاج تحققًا",
    tier: "A",
    status: "NEEDS_VERIFICATION",
    note: "اتقرأ منه فصل المقاطع والتحكم في التصريف فقط؛ الباقي لسه.",
  },
  {
    srcId: "SRC-0003",
    type: "video",
    typeLabel: "فيديو",
    title: "ليه الضغط بيزيد مع العمق؟ — الحلقة ٠١",
    author: "إنتاج مَجْرَى",
    year: "2026",
    language: "العربية",
    location: "قناة مَجْرَى على يوتيوب",
    access: "FULL",
    rights: "ملكنا",
    tier: "D",
    status: "VERIFIED",
    note: "النص المصاحب اتكتب مع الحلقة، والفيديو نفسه للمشاهدة مش للاستشهاد العلمي.",
  },
  {
    srcId: "SRC-0004",
    type: "standard",
    typeLabel: "دليل رسمي",
    title: "EM 1110-2-1601 — Hydraulic Design of Flood Control Channels",
    author: "U.S. Army Corps of Engineers",
    year: "1994",
    language: "الإنجليزية",
    location: "غير موجود في مكتبتنا",
    access: "UNAVAILABLE",
    rights: "مطبوع حكومي أمريكي — يحتاج تحققًا",
    tier: "A",
    status: "NEEDS_VERIFICATION",
    note: "مرشح لتوثيق حدود استخدام مانينج في القنوات الكبيرة؛ لم يُقرأ.",
  },
];

export const sourceById = (srcId: string) => sources.find((s) => s.srcId === srcId);
