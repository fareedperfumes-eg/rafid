import type { Track } from "@/lib/types";

/**
 * The six-level spine of the academy. Cards on the home page read straight from
 * here, and the lesson catalogue is grouped by these ids.
 */
export const tracks: Track[] = [
  {
    id: "foundation",
    code: "01",
    nameAr: "التأسيس",
    nameEn: "Foundation",
    tagline: "المفاهيم اللي كل حاجة بعدها بتقف عليها",
    description:
      "الفيزياء والرياضيات والرسم الهندسي وقراءة المخططات. الطالب يخرج منها فاهم ليه الحاجة شغالة، مش حافظ خطوات.",
    topics: ["ميكانيكا الموائع", "رياضيات هندسية", "رسم فني", "وحدات وقياس"],
    lessonTotal: 1,
    published: 0,
    accent: "accent",
  },
  {
    id: "university",
    code: "02",
    nameAr: "الجامعي",
    nameEn: "University",
    tagline: "مقررات الكلية بترتيب يوصّل للفهم",
    description:
      "هيدروليكا، هيدرولوجيا، مياه وصرف، منشآت. كل درس مبني على معادلات مشروحة ومثال محلول وتحذير حدود واضح.",
    topics: ["هيدروليكا", "هيدرولوجيا", "شبكات مياه", "منشآت ري"],
    lessonTotal: 1,
    published: 1,
    accent: "brand",
  },
  {
    id: "professional",
    code: "03",
    nameAr: "المهني",
    nameEn: "Professional",
    tagline: "قرارات المكتب والموقع، مش بس النظري",
    description:
      "التصميم التنفيذي، الكميات، المواصفات، وإدارة التنفيذ. كل رقم هنا مربوط بمصدر أو مكتوب إنه تقديري.",
    topics: ["تصميم تنفيذي", "كميات", "مواصفات", "إشراف"],
    lessonTotal: 1,
    published: 0,
    accent: "gold",
  },
  {
    id: "software",
    code: "04",
    nameAr: "البرمجيات والنمذجة",
    nameEn: "Software & Modeling",
    tagline: "من الورقة للنموذج الرقمي",
    description:
      "الحساب الآلي، النمذجة الهيدروليكية، والتحقق من مخرجات البرامج قبل ما تعتمدها.",
    topics: ["نمذجة", "جداول حساب", "تحقق من المخرجات", "أتمتة"],
    lessonTotal: 1,
    published: 0,
    accent: "accent-strong",
  },
  {
    id: "site",
    code: "05",
    nameAr: "الموقع والمكتب الفني",
    nameEn: "Site & Technical Office",
    tagline: "اللي بيتنفّذ فعلاً على الأرض",
    description:
      "مستخلصات، حصر، تعارضات، وتسليمات. الفرق بين الرسمة والتنفيذ، وإزاي تتأكد من الاتنين.",
    topics: ["حصر", "مستخلصات", "تعارضات", "تسليم"],
    lessonTotal: 1,
    published: 0,
    accent: "accent",
  },
  {
    id: "research",
    code: "06",
    nameAr: "البحث المتقدم",
    nameEn: "Advanced Research",
    tagline: "سؤال جديد، ومنهج يجاوب عليه",
    description:
      "المراجعة المنهجية، تقييم المصادر، وبناء ادعاء تقدر تدافع عنه قدام لجنة.",
    topics: ["مراجعة أدبيات", "تقييم مصادر", "منهجية", "نشر"],
    lessonTotal: 1,
    published: 0,
    accent: "gold",
  },
];

export const trackById = (id: string) => tracks.find((t) => t.id === id);
