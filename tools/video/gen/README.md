# ملاحظات `tools/video/gen`

## ١) `page.screenshot({clip})` بيرجّع صورة فاضية على الكانفس

على كانفس الفيديو (1920×1080) `puppeteer` مع `clip` بيرجّع صورة فاضية بحجم ثابت
حوالي ٩١٢٠ بايت. من غير `clip` الصورة بتطلع سليمة. **وكيلين مستقلين وقعوا في
الفخ ده وافتكروا إن الرسم ميت.**

الطريقة الصح لأي فريم:

```js
await page.setViewport({ width: 1920, height: 1080 });
await page.screenshot({ path: out });            // من غير clip
// أو: صوّر الصفحة كلها وبعدين اقص بالـsharp/ffmpeg
```

وقبل ما تقول «الرسم ميت»: افتح الفريم وشوفه، مش بس حجم الملف.

## ٢) أي فحص تسريب صفوف/أشكال لازم يسخّن الأول

`renderFrame(i)` أول استدعاء ليه بيعمل تمريرة قياس على **كل** المشاهد ويسجّل
الـVO كله. فلو عدّيت من غير تسخين، أول مشهد في الحلقة بياخد عدّ كل المشاهد
ويطلع «LEAK» كذّاب على مشهد ٠ في كل حلقة.

السخّن يعني:

```js
for (let i = 0; i < SCENES.length; i++) { try { renderFrame(i, 0.96); } catch (e) {} }
// بعد كده ابدأ تعدّ
```

`gen/scene-kinds.js` بيسخّن جوه نفسه، فاستخدمه بدل ما تكتب عدّاد جديد.

## ٣) عدّ المشاهد: استخدم `gen/scene-kinds.js` ومتقيسش بنفسك

```bash
node tools/video/gen/scene-kinds.js videos/            # كل html في مجلد
node tools/video/gen/scene-kinds.js --build --json     # يبني كل content/series في /tmp ويصنّف
```

بيطبع لكل سلسلة: `scenes | drawing | wants-none | rows-only`، والتعريف الوحيد
مكتوب فوق الملف. أي رقم مش خارج من السكريبت ده رقم تاني بتعريف تاني.

## ٤) فحص إن الـhtml سليم قبل الرندر (الطريقة الصح)

`vm.runInThisContext` على الملف كله **غلط**: الملف html مش JS، فكل ملف بيرجع DEAD
وكل الحلقات تبان ميتة. الصح: استخرج جوه `<script>` اللي من غير `src` (البلوك اللي
فيه `const SCENES=[`) واعمله compile لوحده:

```js
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(file, 'utf8');
const i = html.indexOf('const SCENES=[');
const start = html.lastIndexOf('<script>', i) + '<script>'.length;
const code = html.slice(start, html.indexOf('</script>', i));
new vm.Script(code);        // بيرمي SyntaxError لو الملف ميت
```

أو على كل مجلد: `node --check` على كل بلوك مستخرج.

## ٥) أي نص بيتكتب جوه لترال JS لازم يتهرّب

`src:'__SRC__'` و`title:'__TITLE__'` في `tpl_head.py`، و`caption:'%s'` في
`build_ep.py`: أي علامة `'` في النص بتقفل اللترال والملف كله يموت
(`User's Manual` · `DON'T CLEAN IT LATER` · `7 C's`). **٢٦ حلقة من ٤١٤ كانت ميتة
بالسبب ده.** الحل: `build_ep._jsq()` على كل نص بيتحط في `'...'` — بيهرّب `\` و`'`
والسطر الجديد. متحطش نص خام في لترال تاني.
