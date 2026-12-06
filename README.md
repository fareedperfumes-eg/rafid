# مَجْرَى · MAJRA ACADEMY

مستودع واحد، لينك واحد: https://fareedperfumes-eg.github.io/rafid/

## المعمارية

- **قاعدة الكود (هذا المستودع، فرع `main`)**: تطبيق Next.js 15 (App Router) + TypeScript + Tailwind،
  تصدير ثابت (`output: "export"`). الكود في `src/`، نموذج البيانات في `prisma/schema.prisma`،
  الاختبارات في `tests/`، وسكربتات البناء والنشر في `scripts/`.
- **النشر (فرع `gh-pages`)**: ناتج البناء فقط. GitHub Pages بيخدم منه على المسار `/rafid/`.
  فرع `gh-pages` مولَّد آليًا — ما تعدّلش فيه بإيدك.
- **الموقع القديم**: صفحاته وملفاته لسه في `main` (نفس المسارات القديمة)، وبتتنسخ عند النشر
  جوه `/rafid/archive/`، وكل مسار قديم ليه تحويل صح أو نسخة أرشيف. فرع `legacy-static`
  فيه حالة الموقع القديم كاملة قبل الدمج.

## التشغيل

```bash
npm install
npm run dev      # التطوير
npm test         # اختبارات القيم المرجعية
npm run build    # بناء ثابت (بدون basePath)
```

## النشر — المسار الوحيد

```bash
GITHUB_TOKEN=<توكن بصلاحية repo> npm run deploy
```

`npm run deploy` بيعمل: بناء بـ `basePath=/rafid` → تجميع الناتج مع الأرشيف والتحويلات →
دفع إلى `gh-pages`. أي تعديل بيوصل للحيّ من غير أي خطوة بشرية.

## المسارات الحالية

| المسار | المحتوى |
| --- | --- |
| `/rafid/` | الرئيسية |
| `/rafid/curriculum/` | المنهج: ٢٤ سلسلة، ٧ مستويات، ١٢ مسارًا، ١٩ صف متطلبات |
| `/rafid/library/` | المكتبة: مجلداتنا + سجل المصادر SRC |
| `/rafid/calculators/` | الحاسبات: مانينج، فرويد، هدار |
| `/rafid/lessons/manning-equation/` | الدرس النموذجي بتبويباته |
| `/rafid/archive/` | نسخة الموقع القديم كما كانت |

---

## أرشيف: الموقع القديم

# مَجْرَى · MAJRA ACADEMY — منصة هندسة المياه

موقع تعليمي ثابت لهندسة الري والهيدروليكا: مسارات ومجلدات وفصول، درس ثم مثال محلول ثم امتحان. العربية أولًا مع تبديل إلى الإنجليزية. لا سيرفر ولا خطوة بناء ولا حزم خارجية.

## التشغيل

افتح `index.html` في المتصفح. هذا كل شيء.

وإن أردت سيرفرًا محليًا (لأن بعض الصفحات تقرأ ملفات مجاورة):

```
python3 -m http.server 8000
```

ثم افتح `http://localhost:8000`.

## ما في الريبو

| المسار | ما فيه |
| --- | --- |
| `*.html` (45 صفحة) | صفحات الموقع: الرئيسية، المسارات، الموضوع، المكتبة، الكورسات، الامتحانات، المختبر، لوحة الطالب، الإنجازات، البحث، المشروعات، المنهج |
| `assets/css/` | نظام التصميم: `majra.css` هوية المنصة، و`style.css` البنية الأساسية |
| `assets/js/` | التشغيل: `core.js` الحالة واللغة والتقدم، `pages*.js` صفحات، `exam.js` محرك الامتحان، `covers.js` أغلفة المسارات، `motion.js` الحركة |
| `data/` | المحتوى والأرقام: المسارات والموضوعات والمجلدات والمراجع وبنك الأسئلة وفهرس المكتبة |
| `content/` | نصوص الدروس لكل تخصص |
| `library/` | فهرس المكتبة الهندسية، وحدة مستقلة بنمطها |
| `sims/` | فهرس المحاكيات التدريسية، وكل محاكاة ملف مستقل |
| `code/` | وحدات التطبيق (المصادقة، الوصول، التحويل، الشهادة) واختباراتها |
| `tools/` | سكربتات التوليد والفحص الذاتي |
| `design/` | رموز التصميم ومخططاته |

## الحالة

- ثابت بالكامل: لا خادم ولا قاعدة بيانات. ما هو محلي مكتوب عليه أنه محلي (النتائج والتقدم في هذا المتصفح).
- الفهرس بيانات لا ملفات: كتب المكتبة تُذكر ببياناتها ولا تُستضاف ولا يُشار إلى نسخة منها.
- الاختبارات:

```
node --test code/app/auth/tests/auth.test.js
node --test code/app/transfer/tests/transfer.test.js
node --test code/app/access/tests/access.test.js
node --test code/app/achievement/tests/certificate.test.js
```

وفي المتصفح، مع سيرفر محلي على المنفذ 8767:

```
node code/app/access/tests/gate.browser.js http://127.0.0.1:8767 <path-to-puppeteer-core>
node code/app/access/tests/content-gate.browser.js http://127.0.0.1:8767 <path-to-puppeteer-core>
node code/app/transfer/tests/transfer.browser.js http://127.0.0.1:8767 <path-to-puppeteer-core>
```

## النشر

GitHub Pages من الفرع `main`. بعد كل رفع، الموقع يُبنى في دقيقة أو دقيقتين. التفاصيل في `DEPLOY.md`.

https://fareedperfumes-eg.github.io/rafid/
