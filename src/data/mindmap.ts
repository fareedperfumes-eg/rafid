export interface MindMapBranch {
  title: string;
  children: string[];
}

export const lessonMindMap: { center: string; branches: MindMapBranch[] } = {
  center: "معادلة مانينج",
  branches: [
    { title: "المدخلات", children: ["n الخشونة", "R نصف القطر", "S الميل"] },
    { title: "هندسة المقطع", children: ["A المساحة", "P المحيط", "T عرض السطح"] },
    { title: "المخرجات", children: ["V السرعة", "Q = A·V", "Fr رقم فرويد"] },
    { title: "الحدود", children: ["منتظم ومستقر", "مش مضغوط", "n تجريبي"] },
  ],
};
