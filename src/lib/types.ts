export type ContentStatus = "DRAFT" | "NEEDS_VERIFICATION" | "VERIFIED" | "PUBLISHED";

export const STATUS_LABEL: Record<ContentStatus, string> = {
  DRAFT: "مسودة",
  NEEDS_VERIFICATION: "بحاجة لتحقق",
  VERIFIED: "مُوثَّق",
  PUBLISHED: "منشور",
};

export const STATUS_HINT: Record<ContentStatus, string> = {
  DRAFT: "مكتوب ولسه ما اتراجعش",
  NEEDS_VERIFICATION: "مكتوب ومربوط بمصدر، ومستني مراجعة بشرية",
  VERIFIED: "اتطابق مع مصدره واتعتمد",
  PUBLISHED: "ظاهر للمستخدم النهائي",
};

export type SourceTier = "A" | "B" | "C" | "D";

export const TIER_LABEL: Record<SourceTier, string> = {
  A: "معيار أو دليل رسمي",
  B: "كتاب أو بحث محكّم",
  C: "دليل تقني موثوق",
  D: "محاضرة أو فيديو يحتاج تحققًا",
};

export type AccessStatus = "FULL" | "PARTIAL" | "ABSTRACT_ONLY" | "UNAVAILABLE";

export const ACCESS_LABEL: Record<AccessStatus, string> = {
  FULL: "مقروء كامل",
  PARTIAL: "جزئي",
  ABSTRACT_ONLY: "ملخص فقط",
  UNAVAILABLE: "غير متاح",
};

export interface SourceRecord {
  /** SRC-0001 … the identifier every claim points at. */
  srcId: string;
  type: "book" | "standard" | "paper" | "video" | "lecture" | "page" | "dataset";
  typeLabel: string;
  title: string;
  author: string;
  year: string;
  language: string;
  location: string;
  access: AccessStatus;
  rights: string;
  tier: SourceTier;
  status: ContentStatus;
  note?: string;
}

export interface Track {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  tagline: string;
  description: string;
  topics: string[];
  lessonTotal: number;
  published: number;
  accent: "accent" | "gold" | "brand" | "accent-strong";
}

export interface Claim {
  id: string;
  text: string;
  srcId: string;
  locator: string;
  status: ContentStatus;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface LessonSection {
  heading: string;
  body: string[];
  /** Optional display equation rendered with KaTeX. */
  latex?: string;
  srcId?: string;
}

export interface LessonStep {
  title: string;
  latex?: string;
  note?: string;
}

export interface Lesson {
  slug: string;
  trackId: string;
  title: string;
  subtitle: string;
  summary: string;
  level: string;
  minutes: number;
  status: ContentStatus;
  updatedAt: string;
  published: boolean;
  primarySrcId: string;
  read: {
    intro: string;
    sections: LessonSection[];
    symbols: { symbol: string; meaning: string; unit: string }[];
  };
  watch: {
    chapters: { at: string; title: string; text: string }[];
    note: string;
  };
  solve: {
    problem: string;
    given: { label: string; value: string; unit: string }[];
    steps: LessonStep[];
    answer: { label: string; value: string; unit: string }[];
  };
  limits: string[];
  quiz: QuizQuestion[];
  claims: Claim[];
}
