/* وحدتان في المنهج لهما صفحة محاضرة مبنية من ملفات الدكتور راني:
   نزح المياه والتدعيم (سلسلة 20)، والآبار: التصميم المبدئي بطريقة البئر المكافئ (سلسلة 06).
   المحتوى في data/topic-gw-dewatering.js و data/topic-gw-wells.js. */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
  { id: "gw-dewatering", track: "groundwater", level: 3, status: "built", min: 25,
    title: { ar: "نزح المياه والتدعيم", en: "Dewatering system selection and calculations" },
    summary: { ar: "اختيار النظام من بيانات الموقع، وحساب عدد نقاط السحب والتصرف، من Assignment 02 وأوراق المراجعة.", en: "Choosing the system from site data, and the wellpoint count and discharge, from Assignment 02 and the exam-prep sheets." },
    outline: [
      { ar: "متى يُستخدم كل نظام: Sump · Wellpoints · Multi-stage · Deep wells", en: "When each system applies" },
      { ar: "حد الشفط وليه بنعمل مراحل", en: "The suction limit and why stages exist" },
      { ar: "N = المحيط ÷ المسافة و Q = N × q", en: "N = perimeter ÷ spacing and Q = N × q" }
    ] },
  { id: "gw-wells", track: "groundwater", level: 3, status: "built", min: 30,
    title: { ar: "الآبار: التصميم المبدئي بطريقة البئر المكافئ", en: "Preliminary deep-well design, equivalent well method" },
    summary: { ar: "عدد الآبار المحيطة بحفر مستطيل: نصف القطر المكافئ والناقلية والتصرف والتشغيل والاحتياطي، من Assignment 03.", en: "Well count around a rectangular excavation: equivalent radius, transmissivity, discharge, duty and standby, from Assignment 03." },
    outline: [
      { ar: "البئر المكافئ: لماذا بئر واحد كبير", en: "Why one hypothetical well" },
      { ar: "re = √(A/π) · T = Kb · Q = 2πTs / ln(R/re)", en: "The three equations" },
      { ar: "آبار التشغيل والاحتياطي وحدود الطريقة", en: "Duty, standby and the method's limits" }
    ] }
);
