/* ==========================================================================
   Curriculum, part A: surveying, shop drawing, design, canal lining.
   Topic objects are the unit of progress. A topic is 'built' only when it has
   a written lesson; everything else is an 'outline' with a documented scope.
   ========================================================================== */
window.TRACKS = window.TRACKS || [];
window.TOPICS = window.TOPICS || [];

window.TRACKS.push({
  id: "surveying",
  icon: "survey",
  title: { ar: "المساحة", en: "Surveying" },
  short: { ar: "القياس والضبط والتوقيع المساحي", en: "Measurement, control and setting out" },
  desc: {
    ar: "المساحة هي أول ما يُطلب من مهندس المياه وأكثر ما يُخطئ فيه. المسار يبدأ من ضبط الجهاز والخطأ المسموح، ثم ينتقل إلى القطاعات العرضية وحساب الحجوم، وينتهي برصد المنشآت القائمة.",
    en: "Surveying is the first thing asked of a water engineer and the easiest place to be wrong. The track starts with instrument control and permissible error, moves to cross sections and volume computation, and ends with monitoring of structures already in service."
  },
  levels: [
    { id: "s1", title: { ar: "أساسيات القياس والضبط", en: "Measurement and control" }, topics: ["sv-levels", "sv-datum", "sv-error"] },
    { id: "s2", title: { ar: "مساحة الأعمال المائية", en: "Surveying water works" }, topics: ["sv-sections", "sv-setting-out", "sv-monitoring"] },
    { id: "s3", title: { ar: "مساحة المياه", en: "Water surveying" }, topics: ["sv-bathymetry", "sv-levels-datum"] }
  ]
});

window.TOPICS.push(
  { id: "sv-levels", track: "surveying", level: 1, status: "outline", min: 22,
    title: { ar: "الميزان والتوتال ستاشن وGNSS: متى تستخدم أي جهاز", en: "Level, total station and GNSS: which instrument when" },
    summary: { ar: "حدود كل جهاز من حيث الدقة والمدى وظروف الموقع، وكيف تختار بينها قبل أن تنزل إلى الموقع.", en: "Each instrument's accuracy, range and site conditions, and how to choose before you go to site." },
    outline: [
      { ar: "دقة الميزان مقابل دقة التوتال ستاشن مقابل GNSS في القياس الفرقي", en: "Level vs total station vs GNSS in differential measurement" },
      { ar: "الضبط الحر والضبط المغلق وأثر كل منهما على الخطأ المتراكم", en: "Free versus closed traverse and accumulated error" },
      { ar: "اختيار الجهاز من دقة العمل المطلوبة لا من توفره", en: "Choosing from required accuracy, not availability" }
    ] },
  { id: "sv-datum", track: "surveying", level: 1, status: "outline", min: 18,
    title: { ar: "المناسيب والمراجع ونظام الإحداثيات", en: "Levels, benchmarks and coordinate systems" },
    summary: { ar: "الفرق بين المنسوب النسبي والمطلق، وكيف تربط عملًا محليًا بشبكة الدولة دون أن تفقد الاتساق.", en: "Relative and absolute levels, and how to tie local work to the national network without losing consistency." },
    outline: [
      { ar: "روبير المشروع والروبير القومي ومخاطر الخلط بينهما", en: "Project benchmark versus national benchmark" },
      { ar: "التحويل بين الأنظمة ومصدر الثقة في الإحداثيات", en: "Datum transformation and the source of coordinate truth" },
      { ar: "توثيق المناسيب في تقرير مساحي قابل للمراجعة", en: "Documenting levels in a reviewable survey report" }
    ] },
  { id: "sv-error", track: "surveying", level: 1, status: "outline", min: 20,
    title: { ar: "دقة القياس ومصادر الخطأ", en: "Measurement accuracy and sources of error" },
    summary: { ar: "الخطأ العشوائي والمنتظم، وأثر انكسار الشعاع ودرجة الحرارة على قراءة القامة، وكيف تحسب الخطأ المسموح.", en: "Random and systematic error, refraction and temperature effects on staff readings, and how to set the permissible misclosure." },
    outline: [
      { ar: "الخطأ المسموح كدالة لطول المسار", en: "Permissible misclosure as a function of traverse length" },
      { ar: "الانكسار والانحناء الأرضي في القراءات الطويلة", en: "Refraction and curvature in long sights" },
      { ar: "تصحيح القراءات قبل حساب المناسيب", en: "Correcting readings before computing levels" }
    ] },
  { id: "sv-sections", track: "surveying", level: 2, status: "outline", min: 26,
    title: { ar: "القطاعات العرضية للترع وحساب الحجوم", en: "Canal cross sections and volume computation" },
    summary: { ar: "أخذ القطاع في مكانه الصحيح، ثم حساب الحفر والردم بطريقة المساحة المتوسطة وحدودها.", en: "Taking the section at the right station, then computing cut and fill by average end area and its limits." },
    outline: [
      { ar: "تباعد القطاعات وتمثيلها للشكل الحقيقي", en: "Section spacing and whether it represents the real shape" },
      { ar: "المساحة المتوسطة مقابل المنشور ومتى يخطئ كل منهما", en: "Average end area versus prismoidal method" },
      { ar: "حساب الحجوم مع التوسيع والصيانة", en: "Volumes with widening and maintenance allowance" }
    ] },
  { id: "sv-setting-out", track: "surveying", level: 2, status: "outline", min: 24,
    title: { ar: "التوقيع المساحي للمنشآت المائية", en: "Setting out hydraulic structures" },
    summary: { ar: "توقيع المحاور والمناسيب لسحارة أو هدار، والأخطاء التي تُكتشف بعد صب الخرسانة.", en: "Setting axes and levels for a culvert or regulator, and the errors found after concrete is poured." },
    outline: [
      { ar: "شبكة المحاور الثابتة خارج منطقة العمل", en: "A stable axis grid outside the work area" },
      { ar: "توقيع المناسيب على الشدة الخشبية قبل الصب", en: "Marking levels on formwork before pouring" },
      { ar: "التحقق المتبادل قبل الاعتماد", en: "Independent check before sign-off" }
    ] },
  { id: "sv-monitoring", track: "surveying", level: 2, status: "outline", min: 22,
    title: { ar: "رصد الهبوط والتشوه", en: "Settlement and deformation monitoring" },
    summary: { ar: "شبكة نقاط ثابتة، قراءات متكررة، وحدود إنذار مكتوبة قبل أن تبدأ الحركة.", en: "Stable reference points, repeat readings, and alarm thresholds written before movement starts." },
    outline: [
      { ar: "تصميم شبكة الرصد ونقاط المرجع العميقة", en: "Monitoring network and deep reference points" },
      { ar: "الدورية ودقة القراءة المطلوبة", en: "Frequency and required reading precision" },
      { ar: "حدود الإنذار وربطها بقرار هندسي", en: "Alarm thresholds tied to an engineering decision" }
    ] },
  { id: "sv-bathymetry", track: "surveying", level: 3, status: "outline", min: 24,
    title: { ar: "رصد المقاطع المغمورة وحساب السعة", en: "Bathymetric sections and capacity" },
    summary: { ar: "قياس القاع تحت الماء، وتحويل المقاطع إلى منحنى سعة يمكن الاعتماد عليه في التشغيل.", en: "Measuring the bed under water and turning sections into a capacity curve operations can trust." },
    outline: [
      { ar: "أجهزة القياس المغمور وتصحيح منسوب الماء", en: "Sounding equipment and water-level correction" },
      { ar: "منحنى السعة والمساحة مع المنسوب", en: "Capacity and area curves against level" },
      { ar: "عدم اليقين وأثره على قرار التطهير", en: "Uncertainty and its effect on dredging decisions" }
    ] },
  { id: "sv-levels-datum", track: "surveying", level: 3, status: "outline", min: 20,
    title: { ar: "ربط مناسيب المياه بمنسوب البحر", en: "Tying water levels to sea level" },
    summary: { ar: "الربط بين مقياس المياه ومنسوب مرجعي واحد، ولماذا يفسد مشروعًا كاملًا أن يُقرأ كل مقياس على روبير مختلف.", en: "Tying gauges to one reference level, and why separate benchmarks can ruin a whole scheme." },
    outline: [
      { ar: "مقاييس المياه وأنواعها", en: "Gauge types and installation" },
      { ar: "الربط المغلق بين المقاييس", en: "Closed loop between gauges" },
      { ar: "أرشفة القراءات وتصحيحها", en: "Archiving and correcting readings" }
    ] }
);

window.TRACKS.push({
  id: "shop-drawing",
  icon: "drawing",
  title: { ar: "الرسم الهندسي وشوب دروينج", en: "Engineering drawing and shop drawings" },
  short: { ar: "من لوحة التصميم إلى لوحة تُبنى منها", en: "From design sheet to buildable sheet" },
  desc: {
    ar: "الشوب دروينج هو المكان الذي يتحول فيه التصميم إلى تعليمات. المسار يعلّم قراءة اللوحة أولًا، ثم إعداد لوحة تنفيذ كاملة، ثم ضبطها وتوثيقها بعد التنفيذ.",
    en: "Shop drawings are where design becomes instruction. The track teaches reading a sheet first, then producing a complete construction sheet, then controlling and recording it after construction."
  },
  levels: [
    { id: "d1", title: { ar: "قراءة اللوحات", en: "Reading sheets" }, topics: ["sd-read", "sd-sections"] },
    { id: "d2", title: { ar: "إعداد الشوب دروينج", en: "Producing shop drawings" }, topics: ["sd-design-to-shop", "sd-rebar", "sd-coordination"] },
    { id: "d3", title: { ar: "الضبط والتوثيق", en: "Control and record" }, topics: ["sd-review", "sd-asbuilt"] }
  ]
});

window.TOPICS.push(
  { id: "sd-read", track: "shop-drawing", level: 1, status: "outline", min: 20,
    title: { ar: "قراءة لوحات المنشآت المائية", en: "Reading hydraulic structure sheets" },
    summary: { ar: "الخطة والمقطع والتفصيلة والجدول: كيف تقرأ اللوحة كوحدة واحدة بدلًا من صور منفصلة.", en: "Plan, section, detail and schedule: reading a sheet as one document instead of separate pictures." },
    outline: [
      { ar: "ترتيب اللوحة ومقياس كل جزء", en: "Sheet layout and scale of each view" },
      { ar: "الرموز والخطوط ونظام الإحالات", en: "Symbols, line weights and callouts" },
      { ar: "جداول الكميات وربطها بالتفاصيل", en: "Quantity schedules tied to details" }
    ] },
  { id: "sd-sections", track: "shop-drawing", level: 1, status: "outline", min: 18,
    title: { ar: "المقاطع والتفاصيل والجداول", en: "Sections, details and schedules" },
    summary: { ar: "كيف تُقرأ تفصيلة تسليح أو وصلة تمدد دون أن تفقد موقعها في المنشأ.", en: "Reading a rebar or expansion-joint detail without losing its place in the structure." },
    outline: [
      { ar: "اتجاه المقطع وموقع القطع", en: "Section direction and cut location" },
      { ar: "تفاصيل الوصلات والفواصل", en: "Joint and connection details" },
      { ar: "قراءة جدول التسليح", en: "Reading a bar bending schedule" }
    ] },
  { id: "sd-design-to-shop", track: "shop-drawing", level: 2, status: "outline", min: 26,
    title: { ar: "من التصميم إلى لوحة التنفيذ", en: "From design to construction sheet" },
    summary: { ar: "ما الذي تضيفه لوحة التنفيذ على لوحة التصميم، ومن يملك قرار الإضافة.", en: "What a construction sheet adds to a design sheet, and who owns each addition." },
    outline: [
      { ar: "تثبيت الأبعاد التنفيذية", en: "Fixing construction dimensions" },
      { ar: "التفاصيل الناقصة وكيف تُطلب", en: "Missing details and how to request them" },
      { ar: "حدود التغيير المسموح دون اعتماد المصمم", en: "Change limits that do not need the designer" }
    ] },
  { id: "sd-rebar", track: "shop-drawing", level: 2, status: "outline", min: 24,
    title: { ar: "التسليح وتفاصيله", en: "Reinforcement and its details" },
    summary: { ar: "الغطاء والتراكب والقص والانحناء: الأرقام التي تحددها المواصفة لا الذوق.", en: "Cover, lap, cut-off and bend: values set by specification, not preference." },
    outline: [
      { ar: "الغطاء الاسمي في الأجزاء الملامسة للماء", en: "Nominal cover in water-retaining elements" },
      { ar: "أطوال التراكب ومناطقها", en: "Lap lengths and locations" },
      { ar: "تفاصيل الفتحات والاختراقات", en: "Openings and penetrations" }
    ] },
  { id: "sd-coordination", track: "shop-drawing", level: 2, status: "outline", min: 22,
    title: { ar: "التنسيق بين التخصصات", en: "Coordination between disciplines" },
    summary: { ar: "تعارض التسليح مع فتحة أو ماسورة: كيف يُكتشف على الورق لا في الموقع.", en: "Rebar clashing with an opening or pipe: finding it on paper, not on site." },
    outline: [
      { ar: "مصفوفة التعارضات", en: "The clash matrix" },
      { ar: "أولوية أي تخصص عند التعارض", en: "Which discipline wins a clash" },
      { ar: "توثيق القرار في محضر", en: "Recording the decision" }
    ] },
  { id: "sd-review", track: "shop-drawing", level: 3, status: "outline", min: 20,
    title: { ar: "مراجعة اللوحات وسجل التعديلات", en: "Sheet review and revision log" },
    summary: { ar: "قائمة مراجعة قصيرة تمنع أشهر أخطاء اللوحات، وسجل يجعل كل تعديل قابلًا للتتبع.", en: "A short checklist that catches the common sheet errors, and a log that makes every change traceable." },
    outline: [
      { ar: "قائمة مراجعة قبل الإصدار", en: "Pre-issue checklist" },
      { ar: "ترقيم الإصدارات والتعديلات", en: "Revision numbering" },
      { ar: "توزيع الإصدار الصحيح على الموقع", en: "Getting the right revision to site" }
    ] },
  { id: "sd-asbuilt", track: "shop-drawing", level: 3, status: "outline", min: 18,
    title: { ar: "لوحات كما نُفِّذ والتوثيق", en: "As-built drawings and records" },
    summary: { ar: "ما يجب أن تحمله لوحة كما نُفِّذ، ولماذا تُكتب أثناء العمل لا بعده.", en: "What an as-built sheet must carry, and why it is written during the work, not after." },
    outline: [
      { ar: "الفرق بين as-built وrecord drawing", en: "As-built versus record drawing" },
      { ar: "القياسات التي تُؤخذ قبل الردم", en: "Measurements taken before backfill" },
      { ar: "ملف المنشأ النهائي", en: "The final structure file" }
    ] }
);

window.TRACKS.push({
  id: "design",
  icon: "design",
  title: { ar: "التصميم الهندسي", en: "Engineering design" },
  short: { ar: "الأحمال والعناصر ومنشآت الري", en: "Loads, elements and irrigation structures" },
  desc: {
    ar: "التصميم في هندسة المياه يبدأ من الهيدروليكا وينتهي بالخرسانة. المسار يبني أساس التحليل، ثم يطبّقه على السحارات والهدارات والمنظمات، وينتهي بتصميم قناة كاملة من المقطع إلى اللوحة.",
    en: "Design in water engineering starts with hydraulics and ends with concrete. The track builds the analysis base, applies it to culverts, weirs and regulators, and closes with a complete canal design from section to sheet."
  },
  levels: [
    { id: "g1", title: { ar: "أساسيات التحليل", en: "Analysis base" }, topics: ["ds-loads", "ds-rc"] },
    { id: "g2", title: { ar: "منشآت الري", en: "Irrigation structures" }, topics: ["ds-culvert", "ds-weir", "ds-transitions"] },
    { id: "g3", title: { ar: "التصميم المتكامل", en: "Integrated design" }, topics: ["ds-canal", "ds-stability"] }
  ]
});

window.TOPICS.push(
  { id: "ds-loads", track: "design", level: 1, status: "outline", min: 24,
    title: { ar: "الأحمال والتوليفات للمنشآت المائية", en: "Loads and combinations for water structures" },
    summary: { ar: "الوزن الذاتي والماء والتربة والطفو: أيها يحكم التصميم ومتى ينقلب الترتيب.", en: "Self weight, water, soil and uplift: which governs, and when the order reverses." },
    outline: [
      { ar: "حالات التحميل: تشغيل، إيقاف، فيضان، زلزال", en: "Load cases: operating, empty, flood, seismic" },
      { ar: "الطفو والتحقق من الاستقرار", en: "Uplift and stability checks" },
      { ar: "معاملات الأمان الجزئية", en: "Partial safety factors" }
    ] },
  { id: "ds-rc", track: "design", level: 1, status: "outline", min: 26,
    title: { ar: "تصميم الخرسانة المسلحة للعناصر المائية", en: "Reinforced concrete for water-retaining elements" },
    summary: { ar: "الحد الأدنى للتسليح والغطاء والتحكم في الشروخ: ما يميز العنصر الملامس للماء.", en: "Minimum reinforcement, cover and crack control: what makes a water-facing element different." },
    outline: [
      { ar: "التحكم في الشروخ كشرط ديمومة", en: "Crack control as a durability requirement" },
      { ar: "الغطاء والسماكات الدنيا", en: "Cover and minimum thickness" },
      { ar: "التسليح في الوجهين", en: "Reinforcement on both faces" }
    ] },
  { id: "ds-culvert", track: "design", level: 2, status: "outline", min: 28,
    title: { ar: "السحارات والبرابخ", en: "Culverts and cross-drainage" },
    summary: { ar: "اختيار القطر والمنسوب، والتحقق من التصرف تحت التحكم الداخل والخارج.", en: "Sizing and level selection, checked under inlet and outlet control." },
    outline: [
      { ar: "التحكم الداخلي والخارجي", en: "Inlet versus outlet control" },
      { ar: "فقد الدخول والاحتكاك", en: "Entrance loss and friction" },
      { ar: "حماية المصب من النحر", en: "Outlet scour protection" }
    ] },
  { id: "ds-weir", track: "design", level: 2, status: "outline", min: 24,
    title: { ar: "الهدارات والمنظمات", en: "Weirs and regulators" },
    summary: { ar: "معايرة الهدار، واختيار نوع المنظم، وأثر ذلك على التحكم في المناوبات.", en: "Weir calibration, regulator type, and the effect on rotation control." },
    outline: [
      { ar: "معادلات الهدار وأثر التقارب", en: "Weir equations and end contraction" },
      { ar: "أنواع المنظمات ومقارنتها", en: "Regulator types compared" },
      { ar: "التحكم في المناسيب أسفل المنشأ", en: "Downstream level control" }
    ] },
  { id: "ds-transitions", track: "design", level: 2, status: "outline", min: 22,
    title: { ar: "القطاعات المائية والانتقالات", en: "Hydraulic sections and transitions" },
    summary: { ar: "الانتقال من مقطع إلى آخر بأقل فقد وأقل اضطراب، ومتى تحتاج نموذجًا.", en: "Moving from one section to another with least loss and least disturbance, and when you need a model." },
    outline: [
      { ar: "طول الانتقال وزاوية التوسيع", en: "Transition length and flare angle" },
      { ar: "الفقد الموضعي ومعاملاته", en: "Local losses and coefficients" },
      { ar: "الاهتزاز والفراغ عند السرعات العالية", en: "Vibration and cavitation at high velocity" }
    ] },
  { id: "ds-canal", track: "design", level: 3, status: "outline", min: 32,
    title: { ar: "تصميم قناة كاملة: من الهيدروليكا إلى اللوحة", en: "A complete canal design: hydraulics to sheet" },
    summary: { ar: "تمرين متكامل: تصرف التصميم، المقطع، المنسوب، البطانة، الكميات، ثم اللوحة.", en: "An integrated exercise: design flow, section, level, lining, quantities, then the sheet." },
    outline: [
      { ar: "اختيار المقطع الأمثل اقتصاديًا", en: "Selecting the least-cost section" },
      { ar: "التحقق من السرعات والمناسيب", en: "Checking velocities and levels" },
      { ar: "من الحساب إلى جدول الكميات", en: "From calculation to bill of quantities" }
    ] },
  { id: "ds-stability", track: "design", level: 3, status: "outline", min: 26,
    title: { ar: "استقرار المنشآت وأساساتها", en: "Structural and foundation stability" },
    summary: { ar: "الانقلاب والانزلاق والإجهاد المسموح على التربة، ولماذا يفشل منشأ سليم إنشائيًا.", en: "Overturning, sliding and allowable bearing, and why a sound structure still fails." },
    outline: [
      { ar: "معاملات الأمان للانقلاب والانزلاق", en: "Factors of safety for overturning and sliding" },
      { ar: "الهبوط المتفاوت وحدوده", en: "Differential settlement limits" },
      { ar: "الرفع المائي أسفل الأساس", en: "Uplift under the foundation" }
    ] }
);

window.TRACKS.push({
  id: "canal-lining",
  icon: "lining",
  title: { ar: "تبطين القنوات", en: "Canal lining" },
  short: { ar: "الفواقد، التصميم، التنفيذ والحصر", en: "Losses, design, construction and quantities" },
  desc: {
    ar: "مسار مبني بالكامل. يبدأ من سؤال بسيط: كم يخسر الترع من الماء، ومن أين؟ ثم يمضي إلى حساب الفواقد، وتقييم جدوى التبطين اقتصاديًا، وتصميم السمك والفواصل، وينتهي بالتنفيذ والحصر.",
    en: "A fully built track. It starts from a simple question: how much water does a canal lose, and where? Then it moves to measuring and computing losses, testing whether lining pays, sizing thickness and joints, and ends with construction and quantity take-off."
  },
  levels: [
    { id: "l1", title: { ar: "الأساسيات", en: "Foundations" }, topics: ["cl-why", "cl-types"] },
    { id: "l2", title: { ar: "التصميم والحساب", en: "Design and calculation" }, topics: ["cl-seepage", "cl-thickness", "cl-hydraulics"] },
    { id: "l3", title: { ar: "التنفيذ والحصر", en: "Construction and quantities" }, topics: ["cl-construction", "cl-quantities", "cl-maintenance"] }
  ]
});

window.TOPICS.push(
  { id: "cl-why", track: "canal-lining", level: 1, status: "outline", min: 20,
    title: { ar: "لماذا نبطّن القنوات؟", en: "Why line a canal at all" },
    summary: { ar: "الفواقد ليست رقمًا واحدًا: تسرب وتبخر وأعشاب وصيانة. من يفهم مصادرها يعرف ما يمكن أن يعالجه التبطين.", en: "Losses are not one number: seepage, evaporation, weeds, maintenance. Knowing the sources tells you what lining can and cannot fix." },
    outline: [
      { ar: "مصادر الفواقد الأربعة وحجم كل منها", en: "The four loss sources and their scale" },
      { ar: "ما يعالجه التبطين وما لا يعالجه", en: "What lining fixes and what it does not" },
      { ar: "الفواقد غير المائية: الأعشاب والسلامة والصيانة", en: "Non-water costs: weeds, safety, maintenance" }
    ] },
  { id: "cl-types", track: "canal-lining", level: 1, status: "outline", min: 26,
    title: { ar: "أنواع البطانات ومقارنتها", en: "Lining types compared" },
    summary: { ar: "خرسانة، تبطين طيني مرصوص، أغشية geomembrane، طوب وحجر: أي نوع لأي تربة وأي ميزانية.", en: "Concrete, compacted clay, geomembrane, masonry: which type for which soil and budget." },
    outline: [
      { ar: "معايير الاختيار: النفاذية، المرونة، مقاومة النحر", en: "Selection criteria: permeability, flexibility, scour resistance" },
      { ar: "التبطين الخرساني ومحدودية الفواصل", en: "Concrete lining and the joint problem" },
      { ar: "الأغشية الصناعية وتفاصيل تثبيتها", en: "Geomembranes and their anchorage details" }
    ] },
  { id: "cl-seepage", track: "canal-lining", level: 2, status: "built", min: 38,
    title: { ar: "فواقد التسرب: حسابها وتقييم جدوى التبطين", en: "Seepage losses: computing them and testing whether lining pays" },
    summary: { ar: "كيف تقيس التسرب، وكيف تحوّله إلى متر مكعب في السنة، وكيف تقرر إن كان التبطين يستحق تكلفته. موضوع كامل بدرس ومثال محلول وامتحان.", en: "How to measure seepage, convert it to cubic metres a year, and decide whether lining is worth its cost. A complete topic with lesson, worked example and exam." },
    outline: [
      { ar: "قياس التسرب بطريقة الاستمرارية وتجربة الحوض", en: "Measuring seepage by continuity and ponding" },
      { ar: "المساحة المبللة والوفر السنوي", en: "Wetted area and annual saving" },
      { ar: "معامل العائد الرأسمالي وتقييم الجدوى", en: "Capital recovery factor and the benefit test" }
    ] },
  { id: "cl-thickness", track: "canal-lining", level: 2, status: "outline", min: 26,
    title: { ar: "تصميم سمك البطانة والفواصل", en: "Lining thickness and joint design" },
    summary: { ar: "السمك يحكمه التنفيذ والطفو أكثر مما يحكمه الإجهاد، والفواصل هي التي تحدد عمر البطانة.", en: "Thickness is governed by constructability and uplift more than stress, and joints decide the lining's life." },
    outline: [
      { ar: "السماكات الدنيا العملية وأسبابها", en: "Practical minimum thickness and why" },
      { ar: "تباعد الفواصل ومواد سدها", en: "Joint spacing and sealants" },
      { ar: "التحقق من الطفو أثناء التفريغ", en: "Uplift check during dewatering" }
    ] },
  { id: "cl-hydraulics", track: "canal-lining", level: 2, status: "outline", min: 22,
    title: { ar: "الهيدروليكا بعد التبطين", en: "Hydraulics after lining" },
    summary: { ar: "الخشونة تقل والسرعة تزيد: ما يكسبه التصرف وما تخسره المناسيب أسفل القناة.", en: "Roughness drops and velocity rises: what the capacity gains and what downstream levels lose." },
    outline: [
      { ar: "معامل مانينج قبل التبطين وبعده", en: "Manning n before and after lining" },
      { ar: "أثر السرعة على النحر والمنشآت", en: "Velocity effects on scour and structures" },
      { ar: "إعادة حساب منسوب التشغيل", en: "Recomputing the operating level" }
    ] },
  { id: "cl-construction", track: "canal-lining", level: 3, status: "outline", min: 24,
    title: { ar: "خطوات التنفيذ وضبط الجودة", en: "Construction sequence and quality control" },
    summary: { ar: "التجفيف والتسوية والصب والمعالجة: أين تُصنع معظم عيوب البطانة.", en: "Dewatering, trimming, pouring and curing: where most lining defects are made." },
    outline: [
      { ar: "تحضير الأساس والتجفيف", en: "Subgrade preparation and dewatering" },
      { ar: "الصب والمعالجة واختبارات القبول", en: "Pouring, curing and acceptance tests" },
      { ar: "العيوب الشائعة وكيف تُمنع", en: "Common defects and prevention" }
    ] },
  { id: "cl-quantities", track: "canal-lining", level: 3, status: "outline", min: 22,
    title: { ar: "حصر الكميات والتكاليف", en: "Quantity take-off and cost" },
    summary: { ar: "من المساحة المبللة إلى بنود العقد: كيف تُحصر بطانة قناة دون أن تُنسى بندًا.", en: "From wetted area to contract items: taking off a lining job without dropping a line." },
    outline: [
      { ar: "بنود الحصر: تنظيف، حفر، خرسانة، فواصل", en: "Items: cleaning, excavation, concrete, joints" },
      { ar: "الهالك والتوسيع والاحتياطي", en: "Waste, laps and contingency" },
      { ar: "مقارنة العروض على أساس موحد", en: "Comparing bids on one basis" }
    ] },
  { id: "cl-maintenance", track: "canal-lining", level: 3, status: "outline", min: 20,
    title: { ar: "الصيانة وإعادة التأهيل", en: "Maintenance and rehabilitation" },
    summary: { ar: "البطانة تتقادم: كيف تقرأ علامات التدهور وتقرر بين الترقيع وإعادة التبطين.", en: "Linings age: reading deterioration and choosing between patching and relining." },
    outline: [
      { ar: "أنماط التدهور وأسبابها", en: "Deterioration patterns and causes" },
      { ar: "الترقيع الموضعي مقابل إعادة التبطين", en: "Local patching versus relining" },
      { ar: "خطة صيانة دورية بسيطة", en: "A simple periodic maintenance plan" }
    ] }
);
