/* بنك أسئلة من ملفات المصدر: CII 421 E — Groundwater Hydrology [1]، كلية الهندسة، جامعة الأزهر.
   الأسئلة والأربعة اختيارات والتوضيح العربي منقولة حرفيًا من ملفات الواجبات كما وصلت
   (Assignment 01 · 02 · 03). لا صياغة من عندنا ولا خيار مضاف.
   eq = المعادلة أو الحساب كما يكتب بالحروف اللاتينية، ويُعرض LTR معزولًا حتى لا يقلب العربية.
   ans = الشرح بالعربية، وموجود فقط حين يضيف معنى فوق المعادلة.
   ansTag: "calc" محسوبة من معطيات السؤال نفسه ومعادلات الملف · "hint" مأخوذة من التوضيح العربي في الملف.
   حيث لا يوجد في الملف توضيح ولا معطيات تُحسب تُكتب ans = null ويُذكر السؤال في قائمة المراجعة. */
window.SOURCE_BANK = {
 "v": 2,
 "built": "2026-12-06",
 "source": "CII 421 E — Groundwater Hydrology [1] · Al-Azhar University, Faculty of Engineering · ملفات الدكتور راني",
 "docs": [
  {
   "id": "a1",
   "title": "Assignment 01 — Hydraulic properties of soils and aquifers",
   "topic": "خصائص التربة والخزانات الهيدروليكية",
   "count": 10
  },
  {
   "id": "a2",
   "title": "Assignment 02 — Selection of Construction Dewatering Systems",
   "topic": "نزح المياه في التنفيذ",
   "count": 10,
   "note": "قيم المسافة بين نقاط السحب والتصرف الفردي في الملف افتراضات تمرين مبسطة، وليست معايير تصميم معتمدة (نص نهاية الملف)."
  },
  {
   "id": "a3",
   "title": "Assignment 03 — Preliminary Deep-Well Design Using the Equivalent Well Method",
   "topic": "تصميم الآبار بطريقة البئر المكافئ",
   "count": 11,
   "note": "10 أسئلة محتسبة (A1 وA2 وB1–B6 وC1 وC2) + سؤال إثرائي غير محتسب. حساب البئر المكافئ تقدير تحليلي مبدئي وليس تصميمًا تنفيذيًا؛ التصرف الاسمي للبئر ونسبة الاحتياطي افتراضات تمرين (نص نهاية الملف)."
  }
 ],
 "items": [
  {
   "id": "src-gw-a1-q01",
   "doc": "a1",
   "no": 1,
   "t": "gwvv107",
   "tt": "المسامية وأنواعها",
   "tr": "groundwater",
   "lvl": 1,
   "q": "A soil specimen has a total volume of 1.50 m³ and a void volume of 0.45 m³. What is its porosity?",
   "o": [
    "15%",
    "30%",
    "45%",
    "70%"
   ],
   "a": 1,
   "hint": "احسب نسبة حجم الفراغات إلى الحجم الكلي للعينة، ثم اختر الإجابة الصحيحة.",
   "calc": true,
   "eq": "n = Vv ÷ Vt = 0.45 ÷ 1.50 = 0.30 = 30%"
  },
  {
   "id": "src-gw-a1-q02",
   "doc": "a1",
   "no": 2,
   "t": "gwvv107",
   "tt": "المسامية وأنواعها",
   "tr": "groundwater",
   "lvl": 1,
   "q": "An unconfined soil has a porosity of 0.32 and a specific retention of 0.09. What is its specific yield?",
   "o": [
    "0.41",
    "0.09",
    "0.23",
    "0.032"
   ],
   "a": 2,
   "hint": "استخدم العلاقة بين المسامية الكلية والمياه القابلة للصرف والمياه المحتجزة.",
   "calc": true,
   "eq": "Sy = n − Sr = 0.32 − 0.09 = 0.23"
  },
  {
   "id": "src-gw-a1-q03",
   "doc": "a1",
   "no": 3,
   "t": "gwvv107",
   "tt": "المسامية وأنواعها",
   "tr": "groundwater",
   "lvl": 1,
   "q": "For equal saturated bulk volumes, which material is expected to release more water by gravity based on the lecture values?",
   "o": [
    "Clay: n = 50%, Sy = 2%",
    "Sand: n = 25%, Sy = 22%",
    "Both release the same volume",
    "Not enough information because porosity is always equal to Sy"
   ],
   "a": 1,
   "hint": "قارن المياه التي يمكن صرفها بالجاذبية، وليس المسامية الكلية وحدها.",
   "ans": "الرمل يصرف 22% مقابل 2% للطين؛ المياه المنصرفة تتبع Sy لا n.",
   "calc": false,
   "eq": "Sy: sand 22% vs clay 2%"
  },
  {
   "id": "src-gw-a1-q04",
   "doc": "a1",
   "no": 4,
   "t": "gwvv109",
   "tt": "الناقلية ومعاملات التخزين",
   "tr": "groundwater",
   "lvl": 2,
   "q": "During pumping from a confined aquifer, which mechanism principally releases water from storage?",
   "o": [
    "Gravity drainage of newly unsaturated pores",
    "Evaporation from the water table",
    "Elastic compression of the aquifer skeleton and expansion of pore water",
    "Increase in recharge"
   ],
   "a": 2,
   "hint": "فكّر في التغير الذي يحدث للضغط المسامي والهيكل الحبيبي عند انخفاض الـ hydraulic head.",
   "ans": null,
   "calc": false
  },
  {
   "id": "src-gw-a1-q05",
   "doc": "a1",
   "no": 5,
   "t": "gwvv108",
   "tt": "النفاذية والتوصيل الهيدروليكي",
   "tr": "groundwater",
   "lvl": 1,
   "q": "On a grain-size distribution curve, what does D10 represent?",
   "o": [
    "The diameter retained by 10% of soil mass",
    "The diameter at which 10% by mass is finer",
    "The maximum particle diameter",
    "The diameter corresponding to 90% passing"
   ],
   "a": 1,
   "hint": "حدّد معنى القطر الفعال من نسبة الحبيبات الأدق على منحنى التدرج الحبيبي.",
   "ans": null,
   "calc": false
  },
  {
   "id": "src-gw-a1-q06",
   "doc": "a1",
   "no": 6,
   "t": "gwvv108",
   "tt": "النفاذية والتوصيل الهيدروليكي",
   "tr": "groundwater",
   "lvl": 1,
   "q": "For the same porous medium and fluid density, what happens to hydraulic conductivity K if dynamic viscosity increases?",
   "o": [
    "K increases",
    "K stays unchanged",
    "K decreases",
    "K becomes equal to porosity"
   ],
   "a": 2,
   "hint": "استعن بعلاقة التوصيلية الهيدروليكية بلزوجة السائل، مع ثبات باقي العوامل.",
   "ans": null,
   "calc": false
  },
  {
   "id": "src-gw-a1-q07",
   "doc": "a1",
   "no": 7,
   "t": "gwvv109",
   "tt": "الناقلية ومعاملات التخزين",
   "tr": "groundwater",
   "lvl": 2,
   "q": "A homogeneous aquifer has K = 4 m/day and saturated thickness b = 12 m. What is its transmissivity?",
   "o": [
    "0.33 m/day",
    "16 m²/day",
    "48 m²/day",
    "48 m/day"
   ],
   "a": 2,
   "hint": "احسب الـ Transmissivity من التوصيلية الهيدروليكية والسمك المشبع مع مراعاة الوحدات.",
   "calc": true,
   "eq": "T = K · b = 4 × 12 = 48 m²/day"
  },
  {
   "id": "src-gw-a1-q08",
   "doc": "a1",
   "no": 8,
   "t": "gwvv109",
   "tt": "الناقلية ومعاملات التخزين",
   "tr": "groundwater",
   "lvl": 2,
   "q": "An unconfined aquifer has S ≈ Sy = 0.20. Over an area of 500 m², the water table falls by 1.5 m. Estimate water released from storage.",
   "o": [
    "15 m³",
    "75 m³",
    "150 m³",
    "750 m³"
   ],
   "a": 2,
   "hint": "استخدم معامل التخزين والمساحة ومقدار انخفاض المنسوب لحساب حجم المياه المنصرف.",
   "calc": true,
   "eq": "V = S · A · Δh = 0.20 × 500 × 1.5 = 150 m³"
  },
  {
   "id": "src-gw-a1-q09",
   "doc": "a1",
   "no": 9,
   "t": "gwvv108",
   "tt": "النفاذية والتوصيل الهيدروليكي",
   "tr": "groundwater",
   "lvl": 2,
   "q": "Two horizontal soil layers each have thickness 5 m, with K1 = 10 m/day and K2 = 1 m/day. Which statement is correct?",
   "o": [
    "Kh = Kv = 5.5 m/day",
    "Kh = 1.82 m/day and Kv = 5.5 m/day",
    "Kh = 5.5 m/day and Kv ≈ 1.82 m/day",
    "Kh = Kv = 1 m/day"
   ],
   "a": 2,
   "hint": "قارن متوسط التوصيلية في اتجاه موازٍ للطبقات مع المتوسط في الاتجاه العمودي عليها.",
   "calc": true,
   "eq": "Kh = (10×5 + 1×5) ÷ 10 = 5.5 m/day · Kv = 10 ÷ (5/10 + 5/1) = 10 ÷ 5.5 ≈ 1.82 m/day"
  },
  {
   "id": "src-gw-a1-q10",
   "doc": "a1",
   "no": 10,
   "t": "gwvv108",
   "tt": "النفاذية والتوصيل الهيدروليكي",
   "tr": "groundwater",
   "lvl": 1,
   "q": "Which is the most defensible engineering use of the Hazen grain-size relation for estimating K?",
   "o": [
    "Use it for all clays without testing",
    "Treat it as an unconditional replacement for pumping tests",
    "Apply it within its suitable granular-soil range and verify important designs with tests",
    "Use it to calculate specific yield directly"
   ],
   "a": 2,
   "hint": "اختر الاستخدام الهندسي الصحيح للعلاقة التجريبية، مع الانتباه لحدود صلاحيتها.",
   "ans": null,
   "calc": false
  },
  {
   "id": "src-gw-a2-q01",
   "doc": "a2",
   "no": 1,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "mcq",
   "q": "An excavation in sand is 4 m deep. The groundwater table is 1 m below ground level. Which is a reasonable preliminary dewatering option for the moderate drawdown?",
   "o": [
    "Single-stage wellpoints",
    "Deep wells are always mandatory",
    "Sump pumping is always safest",
    "No dewatering is needed"
   ],
   "a": 0,
   "hint": "الحفر في رمل، ومنسوب المياه قريب من السطح. اختر النظام الذي يحقق خفضًا محدودًا بمرحلة واحدة.",
   "ans": "الخفض المطلوب 3 م، ونقاط السحب أحادية المرحلة تحقق خفضًا محدودًا بمرحلة واحدة في الرمل.",
   "ansTag": "hint",
   "calc": false,
   "eq": "4 − 1 = 3 m"
  },
  {
   "id": "src-gw-a2-q02",
   "doc": "a2",
   "no": 2,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "mcq",
   "q": "A 12 m deep excavation is planned in sandy soil. Sufficient working space is available for stable benches. Which alternative can be considered instead of deep wells?",
   "o": [
    "One row of conventional wellpoints at surface",
    "Multi-stage wellpoints installed on benches",
    "Surface runoff channels only",
    "No groundwater control"
   ],
   "a": 1,
   "hint": "المصاطب تسمح بخفض المياه على مراحل متتابعة بدل الاعتماد على مرحلة شفط واحدة.",
   "ans": "المصاطب تسمح بخفض المياه على مراحل متتابعة، فتُركَّب نقاط سحب متعددة المراحل على المصاطب بدل الآبار العميقة.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a2-q03",
   "doc": "a2",
   "no": 3,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "mcq",
   "q": "A 14 m deep excavation is planned in highly permeable sand and gravel with restricted space for benches. Which is a reasonable preliminary choice?",
   "o": [
    "Only surface sump pumping",
    "Single-stage wellpoints",
    "Deep wells with submersible pumps",
    "No system is necessary"
   ],
   "a": 2,
   "hint": "الحفر عميق والتربة عالية النفاذية ولا توجد مساحة كافية للمصاطب.",
   "ans": "الحفر عميق والتربة عالية النفاذية ولا مساحة للمصاطب؛ فالآبار العميقة بمضخات غاطسة هي الخيار المبدئي.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a2-q04",
   "doc": "a2",
   "no": 4,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "mcq",
   "q": "A shallow excavation in low-permeability cohesive soil receives only minor seepage. The excavation base and slopes are stable. Which approach can be considered?",
   "o": [
    "Sump pumping with controlled collection",
    "Large deep-well field is always necessary",
    "Several stages of wellpoints are always required",
    "No inspection of stability is needed"
   ],
   "a": 0,
   "hint": "التسرب محدود والتربة مستقرة؛ المطلوب جمع المياه التي تصل إلى الحفر.",
   "ans": "التسرب محدود والتربة مستقرة؛ المطلوب جمع المياه التي تصل إلى الحفر فقط، فالسحب بالحوض مع تجميع منضبط يكفي.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a2-q05",
   "doc": "a2",
   "no": 5,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "mcq",
   "q": "In fine sand with relatively low individual well yields, why might multiple closely spaced wellpoints be advantageous?",
   "o": [
    "Each wellpoint must produce a very large flow",
    "They distribute collection through many small intake points",
    "They remove the need for a vacuum pump",
    "They always work in impermeable clay"
   ],
   "a": 1,
   "hint": "فكر في توزيع نقاط السحب حول الحفر بدل الاعتماد على تصرف كبير من بئر واحد.",
   "ans": "نقاط السحب الكثيرة توزّع التجميع على مداخل صغيرة كثيرة حول الحفر بدل الاعتماد على تصرف كبير من بئر واحد.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a2-q06",
   "doc": "a2",
   "no": 6,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "mcq",
   "q": "What mainly limits the drawdown achievable from one stage of conventional suction wellpoints?",
   "o": [
    "Diameter of excavation only",
    "Colour of the wellpoint pipe",
    "Suction-lift and hydraulic losses",
    "Number of excavation machines"
   ],
   "a": 2,
   "hint": "اربط إجابتك بمبدأ الرفع بالشفط وليس بعمق الحفر فقط.",
   "ans": "الحد هو مبدأ الرفع بالشفط والفقد الهيدروليكي في نظام نقاط السحب، وليس عمق الحفر وحده.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a2-q07",
   "doc": "a2",
   "no": 7,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "mcq",
   "q": "A closed wellpoint line follows a 120 m perimeter. If the specified nominal spacing is 2 m, how many wellpoints are needed for a preliminary evenly spaced estimate?",
   "o": [
    "30 wellpoints",
    "40 wellpoints",
    "60 wellpoints",
    "120 wellpoints"
   ],
   "a": 2,
   "hint": "احسب العدد من المحيط والمسافة بين نقاط السحب.",
   "ans": "العدد = المحيط ÷ المسافة بين نقاط السحب = 60 نقطة سحب.",
   "ansTag": "calc",
   "calc": true,
   "eq": "120 ÷ 2 = 60"
  },
  {
   "id": "src-gw-a2-q08",
   "doc": "a2",
   "no": 8,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "mcq",
   "q": "If 60 wellpoints each discharge 1.5 m3/h, what is the total nominal pumping rate, ignoring losses and nonuniformity?",
   "o": [
    "40 m3/h",
    "60 m3/h",
    "90 m3/h",
    "120 m3/h"
   ],
   "a": 2,
   "hint": "احسب مجموع التصرفات بافتراض تشغيل جميع نقاط السحب بنفس التصرف.",
   "ans": "التصرف الكلي = عدد النقاط × تصرف النقطة = 90 م3/ساعة.",
   "ansTag": "calc",
   "calc": true,
   "eq": "60 × 1.5 = 90"
  },
  {
   "id": "src-gw-a2-q09",
   "doc": "a2",
   "no": 9,
   "t": "gwvv112",
   "tt": "السريان: دارسي، السرعة الفعلية، وشبكات السريان",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "mcq",
   "q": "For the same saturated thickness and hydraulic gradient, if soil hydraulic conductivity K increases, how does potential seepage flow generally change?",
   "o": [
    "It generally increases",
    "It becomes zero",
    "It is independent of K",
    "It must decrease"
   ],
   "a": 0,
   "hint": "اعتمد على علاقة Darcy عند ثبات العوامل الأخرى.",
   "ans": "من قانون دارسي: التصرف يتناسب طرديًا مع K عند ثبات السمك والانحدار، فيزيد.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a2-q10",
   "doc": "a2",
   "no": 10,
   "t": "",
   "tt": "سلسلة 20 · التنفيذ والمكتب الفني · نزح المياه والتدعيم",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "mcq",
   "q": "Which information set is most useful before finalizing a dewatering system selection?",
   "o": [
    "Only excavation depth",
    "Only the available pump brand",
    "Soil layers, K, groundwater head, target drawdown, site geometry and stability",
    "Only the number of workers"
   ],
   "a": 2,
   "hint": "اختيار النظام لا يعتمد على عمق الحفر وحده.",
   "ans": "الاختيار يعتمد على طبقات التربة وK ومنسوب المياه والخفض المطلوب وهندسة الموقع والاستقرار، لا على عمق الحفر وحده.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a3-a1",
   "doc": "a3",
   "no": "A1",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 1,
   "kind": "mcq",
   "q": "Why does the Equivalent Well Method use one hypothetical large well?",
   "o": [
    "To estimate total field pumping from an equivalent excavation geometry",
    "To eliminate the need to check drawdown at different locations",
    "To calculate exact discharge from each individual well",
    "To ignore aquifer hydraulic conductivity"
   ],
   "a": 0,
   "hint": "لتمثيل الاستجابة التقريبية لمجموعة الآبار المحيطة بالحفر.",
   "ans": "البئر المكافئ يمثّل الاستجابة التقريبية لمجموعة الآبار المحيطة بالحفر، فيُقدَّر منه التصرف الكلي للموقع.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a3-a2",
   "doc": "a3",
   "no": "A2",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 1,
   "kind": "mcq",
   "q": "Why may the drawdown at a pumping well differ from that at the excavation centre?",
   "o": [
    "Drawdown is uniform at every point",
    "Drawdown depends on distance and superposed effects of wells",
    "Pump colour changes drawdown",
    "There is no hydraulic gradient during pumping"
   ],
   "a": 1,
   "hint": "انخفاض المنسوب يتغير مع المسافة من الآبار ومواقعها.",
   "ans": "الانخفاض يتغير مع المسافة من الآبار ومواقعها، وتراكب تأثيرات الآبار، فلا يكون منتظمًا في كل نقطة.",
   "ansTag": "hint",
   "calc": false
  },
  {
   "id": "src-gw-a3-b1",
   "doc": "a3",
   "no": "B1",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "open",
   "q": "Calculate the outer dimensions of the peripheral well rectangle and its enclosed area, A.",
   "hint": "أبعاد خط الآبار تزيد بمقدار 5 م من كل جانب.",
   "ans": "أبعاد خط الآبار تزيد 5 م من كل جانب، والمساحة المحتواة 3500 م2.",
   "ansTag": "calc",
   "calc": true,
   "bonus": false,
   "eq": "L = 60 + 2×5 = 70 m · B = 40 + 2×5 = 50 m · A = 70 × 50 = 3500 m²"
  },
  {
   "id": "src-gw-a3-b2",
   "doc": "a3",
   "no": "B2",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "open",
   "q": "Calculate the equivalent radius r_e (m).",
   "hint": "استخدم مساحة المستطيل المار بمواقع الآبار.",
   "ans": "نصف القطر المكافئ من مساحة المستطيل المار بمواقع الآبار.",
   "ansTag": "calc",
   "calc": true,
   "bonus": false,
   "eq": "re = √(A ÷ π) = √(3500 ÷ 3.1416) = √1114.08 = 33.38 m"
  },
  {
   "id": "src-gw-a3-b3",
   "doc": "a3",
   "no": "B3",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "open",
   "q": "Calculate transmissivity T (m2/day).",
   "hint": "اضرب معامل النفاذية في سمك الخزان المحصور.",
   "ansTag": "calc",
   "calc": true,
   "bonus": false,
   "eq": "T = K · b = 20 × 15 = 300 m²/day"
  },
  {
   "id": "src-gw-a3-b4",
   "doc": "a3",
   "no": "B4",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "open",
   "q": "Calculate total pumping rate Q in m3/day and m3/h.",
   "hint": "عوّض في معادلة البئر المكافئ ثم حوّل الوحدات.",
   "ans": "التصرف الكلي باليوم، ثم بالساعة بعد القسمة على 24.",
   "ansTag": "calc",
   "calc": true,
   "bonus": false,
   "eq": "Q = 2πTs ÷ ln(R/re) = (2π × 300 × 5) ÷ ln(300 ÷ 33.38) = 9424.78 ÷ 2.1960 = 4292.0 m³/day · 4292.0 ÷ 24 = 178.8 m³/h"
  },
  {
   "id": "src-gw-a3-b5",
   "doc": "a3",
   "no": "B5",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "open",
   "q": "Determine the minimum number of DUTY wells, rounding up to a whole well.",
   "hint": "اقسم التصرف الكلي على التصرف الاسمي للبئر الواحد، ثم قرب لأعلى.",
   "ans": "التصرف الكلي ÷ التصرف الاسمي للبئر، ثم تقريب لأعلى: 12 بئر تشغيل.",
   "ansTag": "calc",
   "calc": true,
   "bonus": false,
   "eq": "178.8 ÷ 15 = 11.92 → 12 wells"
  },
  {
   "id": "src-gw-a3-b6",
   "doc": "a3",
   "no": "B6",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 2,
   "kind": "open",
   "q": "Determine standby wells and total installed wells. State the duty/standby split.",
   "hint": "احتياطي التشغيل لا يُعد تصرفًا إضافيًا مطلوبًا من الخزان.",
   "ans": "12 بئر تشغيل + 3 احتياطي = 15 بئرًا مركّبًا؛ الاحتياطي لا يُضاف كتصرف مطلوب من الخزان.",
   "ansTag": "calc",
   "calc": true,
   "bonus": false,
   "eq": "standby = 20% × 12 = 2.4 → 3 · installed = 12 + 3 = 15"
  },
  {
   "id": "src-gw-a3-c1",
   "doc": "a3",
   "no": "C1",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "open",
   "q": "If the preliminary estimate gives 12 duty wells, can we conclude that the required drawdown will be achieved at EVERY location in the excavation? Give one reason.",
   "hint": "هل عدد الآبار المحسوب وحده يضمن تحقيق الخفض في كل نقاط الحفر؟",
   "ans": "لا. عدد الآبار وحده لا يضمن الخفض في كل نقطة: طريقة البئر المكافئ تقدير تحليلي مبدئي، والانخفاض الفعلي يتغير مع المسافة من الآبار ومواقعها، فالتحقق لازم عند النقاط الحرجة.",
   "ansTag": "hint",
   "calc": false,
   "bonus": false
  },
  {
   "id": "src-gw-a3-c2",
   "doc": "a3",
   "no": "C2",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "open",
   "q": "If hydraulic conductivity K doubles while b, s, R and r_e remain unchanged, how does the calculated total Q change? State the relationship.",
   "hint": "حدد تأثير مضاعفة معامل النفاذية مع ثبات جميع المعطيات الأخرى.",
   "ans": "التصرف يتناسب طرديًا مع K، فمضاعفة K تضاعف Q عند ثبات b وs وR وre.",
   "ansTag": "calc",
   "calc": true,
   "bonus": false,
   "eq": "Q = 2πTs ÷ ln(R/re) · T = K·b → Q ∝ K · K × 2 → Q × 2"
  },
  {
   "id": "src-gw-a3-bonus",
   "doc": "a3",
   "no": "B",
   "t": "",
   "tt": "سلسلة 06 · المياه الجوفية والهيدروجيولوجيا · الآبار: التصميم والإنشاء والتطوير",
   "tr": "groundwater",
   "lvl": 3,
   "kind": "open",
   "q": "Optional bonus (not graded): Would you use exactly the same steady-state discharge equation for an unconfined aquifer? Identify the variable that saturated thickness depends on during drawdown.",
   "hint": "سؤال إثرائي: ما الفرق الأساسي عند تطبيق العلاقة على خزان غير محصور؟",
   "ans": "لا تُستخدم المعادلة نفسها كما هي: في الخزان غير المحصور يتغير السمك المشبوع مع الانخفاض، فالمعادلة تعتمد على السمك المشتغل (h) لا على سمك ثابت b.",
   "ansTag": "hint",
   "calc": false,
   "bonus": true
  }
 ],
 "review": [
  {
   "doc": "a1",
   "no": 4,
   "why": "الإجابة النموذجية (سبب انضغاط الهيكل وتمدد المياه) لم تُنقل بعد من شرح أوراق المراجعة؛ الاختيار الصحيح مثبت، والسبب مطلوب من المصدر لا من عندنا."
  },
  {
   "doc": "a1",
   "no": 5,
   "why": "الإجابة النموذجية (تعريف D10) تحتاج نقل نص الشرح من أوراق المراجعة."
  },
  {
   "doc": "a1",
   "no": 6,
   "why": "الإجابة النموذجية (علاقة K باللزوجة) تحتاج نقل الصيغة كما وردت في المصدر."
  },
  {
   "doc": "a1",
   "no": 10,
   "why": "الإجابة النموذجية (حدود صلاحية علاقة Hazen) تحتاج نقل نص الشرح من أوراق المراجعة."
  }
 ]
};
