# مولّد فيديوهات مَجْرَى — إعادة الرندر من المصدر

كل فيديو شرح في مَجْرَى بيتولّد من تلات حاجات: **ملف مشاهد HTML** + **ملف توقيتات JSON** + **ملف صوت**. مفيش فيديو نهائي بلا مصدر.

## اللي في المجلد

```
engine.js          المحرّك: رسم الكانفس، النص العربي، عزل الاتجاه، الألوان
capture.js         الرندر: بيقرا مقاس الكانفس من الصفحة ويرندر مقطع فيديو
still.js           فريم واحد (للمراجعة قبل الرندر الكامل)
videos/            ٢٠ ملف مشاهد — كل مشهد مرسوم بإحداثياته
timelines/         توقيت كل مشهد بالثانية (fps = 30)
audio/             الصوت المعتمد لكل فيديو (m4a)
sheets/            شيتات الأرقام (مرجع بشري، مش جزء من الرندر)
manifest.csv       الخريطة: سلسلة → حلقة → ملف مشاهد → توقيت → صوت → اسم الملف النهائي
```

## إعادة رندر فيديو واحد

المطلوب: `node`, `ffmpeg`, `google-chrome`, و`puppeteer-core` (المسار `/tmp/vid/node_modules/puppeteer-core` في `capture.js` — عدّله لو مختلف).

```bash
# 1) المدة الكلية من التوقيتات
node -e "const t=require('./timelines/e0804_timeline.json');console.log(t.scenes.reduce((a,s)=>a+s.dur,0))"

# 2) رندر المقاطع (كل مقطع في أمر منفصل — الكانفس بيرندر أسرع من الوقت الحقيقي ~1.5×)
node capture.js videos/video0804.html timelines/e0804_timeline.json seg0.mp4 --start 0     --end 34.59
node capture.js videos/video0804.html timelines/e0804_timeline.json seg1.mp4 --start 34.59 --end 79.06
node capture.js videos/video0804.html timelines/e0804_timeline.json seg2.mp4 --start 79.06 --end 105.58

# 3) تجميع + دمج الصوت + ليمتر
printf "file '%s'\n" "$PWD/seg0.mp4" "$PWD/seg1.mp4" "$PWD/seg2.mp4" > concat.txt
ffmpeg -f concat -safe 0 -i concat.txt -c copy -y all.mp4
ffmpeg -i all.mp4 -i audio/e0804_audio.m4a -map 0:v -map 1:a -c:v copy \
  -af "alimiter=limit=0.85:level=false" -c:a aac -b:a 160k -shortest \
  -movflags +faststart -y out.mp4

# 4) التحقق (إلزامي)
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate \
  -show_entries format=duration,size -of default=nw=1 out.mp4
ffmpeg -hide_banner -i out.mp4 -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume"
```

**المقاس المطلوب: 1920×1080 · 16:9 · 30fps · max_volume ≤ −1.0 dB · mean بين −19 و−14.**

## مزج الصوت من الويفات (لو الصوت محتاج يتعمل من جديد)

الويفات بتوصل من صاحب النص (٨ مقاطع لكل درس). سلسلة المزج المقفولة:

```
loudnorm=I=-16:TP=-1.5:LRA=11, aresample=48000, alimiter=limit=0.85:level=false, apad
```

كل مقطع بيتحط قبله ٠.٤٥ ثانية سكوت، وآخر الفيديو ١.٣ ثانية ذيل. الليمتر لازم يتكرر على الدمج النهائي (`-af alimiter=limit=0.85:level=false`) وإلا الملف بيوصل 0.0 dB.

## قواعد التصميم المقفولة

- كانفس **1920×1080**، خلفية `#0B1622`، كارت واحد كبير `#132437`، ذهبي `#D6A756`، تركواز `#4FC3C0`.
- **عمودين جنب بعض** جوه الكارت: يمين = العناصر/الجدول (الترتيب المنطوق من اليمين)، شمال = رسم بيشرح الفكرة. **مفيش عمود فاضي.**
- **كل عنصر مكتمل الظهور عند ٥٥٪ من المشهد** — راجع فريم عند ٧٨٪.
- **الأرقام لاتينية على الشاشة**، وأرقام الصفحات في سطر المصدر عربية.
- **سطر المصدر على كل مشهد**: «الدرس: <عنوان الدرس> · مَجْرَى».
- **كابشن عربي جملة تحت كل مشهد** — يقول اللي المشهد بيقوله، مش عنوان معاد.
- **بانر «الحلقة الجاية»** في آخر مشهد، والكابشن مايكررش اسم الحلقة.
- أي حاجة لاتينية جوه جملة عربية: **عزل اتجاه** (`engine.js` بيعملها تلقائيًا بـU+2066…U+2069)، ولو السطر صغير ومزدحم: **سطرين منفصلين**.
- مفيش صورة أو موسيقى من بره. كل الرسم على الكانفس.

## إعادة الرسم لصيغة جديدة

القالب الأفقي هو الافتراضي من 08-04 ورايح. تحويل فيديو قديم = إعادة ترتيب مشاهده على المساحة الأفقية بنفس المحتوى بالحرف (نفس المشاهد، نفس الأرقام، نفس الكابشن) — مش إعادة كتابة، ومش تحويل آلي من mp4.
