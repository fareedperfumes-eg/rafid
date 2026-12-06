import re

# ---------- 1. six-level spine as data ----------
levels = '''/* Six levels: the primary spine of the platform. Names are fixed by the brief. */
window.LEVELS6 = [
  { id: "01", ar: "المستوى التأسيسي", en: "Foundation Level",
    sub: { ar: "الرياضيات الهندسية، الاستاتيكا، خواص الموائع، أساسيات ميكانيكا الموائع", en: "Engineering maths, statics, fluid properties, fluid mechanics basics" },
    domains: ["water-science"], status: "built" },
  { id: "02", ar: "المستوى الجامعي", en: "University Level",
    sub: { ar: "الهيدروليكا، القنوات المفتوحة، الجريان المضغوط، تصميم المنشآت", en: "Hydraulics, open channels, pressurised flow, structure design" },
    domains: ["water-science", "floods"], status: "built" },
  { id: "03", ar: "المستوى المهني", en: "Professional Level",
    sub: { ar: "التصميم المتقدم، شبكات الري، الطلمبات، الصرف والسدود", en: "Advanced design, irrigation networks, pumps, drainage and dams" },
    domains: ["floods", "groundwater", "drinking-water", "desalination"], status: "built" },
  { id: "04", ar: "البرامج والنمذجة", en: "Software & Modeling",
    sub: { ar: "AutoCAD، Civil 3D، HEC-RAS، EPANET، GIS، Excel والنمذجة", en: "AutoCAD, Civil 3D, HEC-RAS, EPANET, GIS, Excel and modelling" },
    domains: [], status: "empty" },
  { id: "05", ar: "الموقع والمكتب الفني", en: "Site & Technical Office",
    sub: { ar: "إدارة الموقع، المستخلصات، الجودة، والمكتب الفني", en: "Site management, quantities, quality, technical office" },
    domains: [], status: "empty" },
  { id: "06", ar: "البحث المتقدم", en: "Advanced Research",
    sub: { ar: "الأبحاث العلمية، النمذجة العددية، تحليل المخاطر، إدارة الموارد المائية", en: "Research, numerical modelling, risk analysis, water resources management" },
    domains: [], status: "empty" }
];
'''
open('data/levels.js', 'w').write(levels)
print('levels.js written')

# ---------- 2. eleven-section navigation ----------
p = 'assets/js/core.js'
s = open(p).read()
old = s[s.index('    var nav = ['):s.index('    var links = nav.map')]
new = '''    var ar = App.lang === "ar";
    var nav = [
      ["home", "index.html", ar ? "الرئيسية" : "Home"],
      ["start", "start.html", ar ? "ابدأ رحلتك" : "Start"],
      ["tracks", "tracks.html", ar ? "المسارات التعليمية" : "Learning paths"],
      ["courses", "courses.html", ar ? "الكورسات" : "Courses"],
      ["lectures", "lectures.html", ar ? "المحاضرات" : "Lectures"],
      ["lab", "lab.html", ar ? "المختبر التفاعلي" : "Lab"],
      ["bank", "bank.html", ar ? "بنك الأسئلة" : "Question bank"],
      ["exams", "exams.html", ar ? "الامتحانات" : "Exams"],
      ["library", "library.html", ar ? "المكتبة الهندسية" : "Library"],
      ["projects", "projects.html", ar ? "المشروعات" : "Projects"],
      ["ask", "ask.html", ar ? "اسأل المهندس" : "Ask the engineer"]
    ];
'''
s = s.replace(old, new)
open(p, 'w').write(s)
print('nav updated:', 'ask.html' in open(p).read())
