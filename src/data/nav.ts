export interface NavItem {
  id: string;
  label: string;
  href: string | null;
  /** 1 = live in this build, 2 = planned for the next phase. */
  phase: 1 | 2;
}

/** The eleven sections agreed for the academy. Only phase-1 routes carry a link. */
export const sections: NavItem[] = [
  { id: "home", label: "الرئيسية", href: "/", phase: 1 },
  { id: "start", label: "ابدأ رحلتك", href: "/lessons/manning-equation/", phase: 1 },
  { id: "tracks", label: "المسارات التعليمية", href: "/lessons/", phase: 1 },
  { id: "curriculum", label: "المنهج الأكاديمي", href: "/curriculum/", phase: 1 },
  { id: "courses", label: "الكورسات", href: null, phase: 2 },
  { id: "lectures", label: "المحاضرات", href: null, phase: 2 },
  { id: "lab", label: "المختبر التفاعلي", href: "/calculators/", phase: 1 },
  { id: "questions", label: "بنك الأسئلة", href: null, phase: 2 },
  { id: "exams", label: "الامتحانات", href: null, phase: 2 },
  { id: "library", label: "المكتبة الهندسية", href: "/library/", phase: 1 },
  { id: "projects", label: "المشروعات", href: null, phase: 2 },
  { id: "ask", label: "اسأل المهندس", href: null, phase: 2 },
];

export const primaryNav = sections.filter((s) => s.phase === 1 && s.id !== "home");
