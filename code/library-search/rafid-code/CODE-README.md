# كود البحث الموحّد وموديول المكتبة — أرشيف الكود فقط

كل ملف هنا كود مكتوب باليد، ومكانه في المستودع مذكور معه. الملفات المولّدة والبيانات (فهرس البحث `data/search-unified.js`، فهرس المكتبة `library/library-index.json`) **غير مضمّنة** عمدًا: تُبنى من الكود والبيانات الأصلية.

## البحث الموحّد

| الملف في الأرشيف | مكانه في المستودع | الدور |
|---|---|---|
| `search/assets/js/search-core.js` | `assets/js/search-core.js` | نواة البحث: التطبيع العربي، التقطيع، بناء الفهرس المقلوب، القاموس، الترتيب، التظليل. تعمل في المتصفح (UMD) وفي Node |
| `search/assets/js/pages-search.js` | `assets/js/pages-search.js` | واجهة صفحة البحث: تجميع النتائج بالنوع، العدّادات، حالة الرابط، وضع القياس `?bench=1` |
| `search/assets/css/search.css` | `assets/css/search.css` | تنسيقات صفحة البحث وحدها |
| `search/search.html` | `search.html` | الصفحة، بترتيب تحميل السكربتات (البيانات ثم النواة ثم الواجهة ثم `App.boot`) |
| `search/tools/build-search.mjs` | `tools/build-search.mjs` | مولّد الفهرس: يقرأ `data/` كما يقرأها المتصفح ويكتب `data/search-unified.js` |
| `search/data/search-terms.js` | `data/search-terms.js` | قاموس مصطلحات البحث عربي/إنجليزي (436 صفًا، 1287 صيغة). مصدر مكتوب باليد، لا يُولَّد |

إعادة بناء الفهرس بعد أي إضافة محتوى:

```bash
node tools/build-search.mjs              # يكتب data/search-unified.js
node tools/build-search.mjs --stats out.json
node tools/build-search.mjs --no-questions
```

## موديول المكتبة

| الملف في الأرشيف | مكانه في المستودع | الدور |
|---|---|---|
| `library/index.html` | `library/index.html` | صفحة المكتبة الهندسية |
| `library/library.css` | `library/library.css` | تنسيقاتها |
| `library/library.js` | `library/library.js` | البحث والتصفية والعرض من `library-index.json` |

`library/library-index.json` و`library-index.js` ملفات بيانات مولّدة من كتالوج المكتبة، وليست في الأرشيف.

## ما ليس في الأرشيف

- **مولّد فهرس المكتبة الأصلي** (`build-index.py`) وسكربت شجرة الدرايف: كانا سكربتات تشغيل لمرة واحدة ولم يُرفعا للمستودع، وضاعا مع تصفير مساحة العمل. لا يحتاجهما الموقع للتشغيل؛ يُستبدلان بمولّد الكتالوج الجديد الذي يُبنى من المانيفست.
- **المخرجات:** `data/search-unified.js`، `library/library-index.json/js`، واللقطات.
