/* ==========================================================================
   Curriculum, part B: floods, groundwater, irrigation and drainage,
   desalination, drinking water.
   ========================================================================== */

window.TRACKS.push({
  id: "floods",
  icon: "flood",
  title: { ar: "الفيضانات ومياه الأمطار", en: "Floods and stormwater" },
  short: { ar: "الهيدرولوجيا، الحماية، وإدارة المخاطر", en: "Hydrology, protection and risk" },
  desc: {
    ar: "الفيضان ليس رقمًا واحدًا في تقرير. المسار يفصل أنواع الفيضان أولًا، ثم يحسب التصرف الأقصى والهيدروجراف، ثم ينتقل إلى منشآت الحماية وإدارة المخاطر.",
    en: "A flood is not one number in a report. The track separates flood types first, then computes peak flow and hydrographs, then moves to protection works and risk management."
  },
  levels: [
    { id: "f1", title: { ar: "الفهم الهيدرولوجي", en: "Hydrological base" }, topics: ["fl-types", "fl-peak", "fl-hydrograph"] },
    { id: "f2", title: { ar: "الحماية والمنشآت", en: "Protection works" }, topics: ["fl-urban", "fl-dams", "fl-structures"] },
    { id: "f3", title: { ar: "الإدارة والإنذار", en: "Management and warning" }, topics: ["fl-warning", "fl-risk"] }
  ]
});

window.TOPICS.push(
  { id: "fl-types", track: "floods", level: 1, status: "outline", min: 24,
    title: { ar: "أنواع الفيضانات وتصنيفها", en: "Flood types and classification" },
    summary: { ar: "وميضي، نهري، حضري، ساحلي، وفيضان المروحة: لكل نوع فيزياء مختلفة واستجابة مختلفة.", en: "Flash, river, urban, coastal and alluvial fan: each has different physics and needs a different response." },
    outline: [
      { ar: "الفيضان الوميضي ووقت التركيز القصير", en: "Flash floods and short time of concentration" },
      { ar: "الفيضان النهري والسهول الفيضية", en: "River floods and floodplains" },
      { ar: "الفيضان الساحلي وارتفاع البحر", en: "Coastal flooding and sea-level rise" }
    ] },
  { id: "fl-peak", track: "floods", level: 1, status: "built", min: 34,
    title: { ar: "حساب التصرف الأقصى", en: "Estimating peak discharge" },
    summary: { ar: "الطريقة العقلانية، منحنى التكرار، والفرق بين تقدير التصميم وتقدير الطوارئ.", en: "Rational method, frequency curves, and the difference between a design estimate and an emergency one." },
    outline: [
      { ar: "معامل الجريان ومعناه الحقيقي", en: "The runoff coefficient and what it means" },
      { ar: "شدة المطر وزمن التركيز", en: "Rainfall intensity and time of concentration" },
      { ar: "فترة العودة وحدود استخدامها", en: "Return period and its limits" }
    ] },
  { id: "fl-hydrograph", track: "floods", level: 1, status: "outline", min: 24,
    title: { ar: "زمن التركيز والهيدروجراف", en: "Time of concentration and hydrographs" },
    summary: { ar: "كيف يتحول المطر إلى تصرف على المحور الزمني، ولماذا تهم حجوم الموجة لا القمة فقط.", en: "How rain becomes discharge over time, and why wave volume matters as much as the peak." },
    outline: [
      { ar: "بناء هيدروجراف الوحدة", en: "Building a unit hydrograph" },
      { ar: "حجوم الموجة وتخزين السهول", en: "Wave volumes and floodplain storage" },
      { ar: "التحقق من النموذج بحدث مقاس", en: "Calibrating against a measured event" }
    ] },
  { id: "fl-urban", track: "floods", level: 2, status: "outline", min: 26,
    title: { ar: "حماية المدن من مياه الأمطار", en: "Urban stormwater protection" },
    summary: { ar: "شبكات التصريف والسعة والاختناقات، وما تفعله الأسطح والرصف قبل أن تصل المياه إلى الشبكة.", en: "Drainage networks, capacity and bottlenecks, and what roofs and paving do before water reaches the network." },
    outline: [
      { ar: "زمن التركيز في المدينة الصغيرة", en: "Time of concentration in a dense city" },
      { ar: "السعة الهيدروليكية للشبكة والاختناق", en: "Network capacity and surcharge" },
      { ar: "الحلول المصدرية والتخزين", en: "Source control and storage" }
    ] },
  { id: "fl-dams", track: "floods", level: 2, status: "outline", min: 28,
    title: { ar: "السدود والحواجز والترع الحماية", en: "Dams, barriers and flood channels" },
    summary: { ar: "أنواع السدود الصغيرة، ومتى يكون السد الترابي خيارًا أسوأ من قناة تحويل.", en: "Small dam types, and when an earth dam is worse than a diversion channel." },
    outline: [
      { ar: "السد الترابي: النواة والفلتر والهدار", en: "Earth dam: core, filter and spillway" },
      { ar: "مفيض الطوارئ كعنصر أمان", en: "Emergency spillway as the safety element" },
      { ar: "حماية القاع من النحر أسفل المفيض", en: "Scour protection below the spillway" }
    ] },
  { id: "fl-structures", track: "floods", level: 2, status: "outline", min: 24,
    title: { ar: "منشآت تصريف السيول", en: "Flood discharge structures" },
    summary: { ar: "البرابخ والقنوات والمصارف الجبلية: المقاطع التي تعمل تحت ظروف حقيقية لا نظرية.", en: "Culverts, channels and mountain drains: sections that work under real, not ideal, conditions." },
    outline: [
      { ar: "حمل الرواسب والحصى", en: "Sediment and gravel load" },
      { ar: "المقاطع المركبة والسرعة الحرجة", en: "Compound sections and critical velocity" },
      { ar: "مصائد الحصى وتفريغها", en: "Gravel traps and cleaning" }
    ] },
  { id: "fl-warning", track: "floods", level: 3, status: "outline", min: 22,
    title: { ar: "الإنذار المبكر والتقييم الميداني", en: "Early warning and field assessment" },
    summary: { ar: "مطر المدينة ليس أساس الإنذار، والقراءة الفعلية على الوادي هي التي تنقذ.", en: "Rain in the city is not the warning trigger; the reading in the wadi is." },
    outline: [
      { ar: "شبكة رصد المطر والمناسيب", en: "Rain and level gauge network" },
      { ar: "حدود الإنذار وقنوات التبليغ", en: "Warning thresholds and channels" },
      { ar: "التقييم السريع بعد الحدث", en: "Rapid post-event assessment" }
    ] },
  { id: "fl-risk", track: "floods", level: 3, status: "outline", min: 24,
    title: { ar: "إدارة مخاطر الفيضان", en: "Flood risk management" },
    summary: { ar: "الخطر = احتمال × أثر. كيف تترجم إلى قرارات استخدام أرض ومنشآت وصيانة.", en: "Risk equals probability times consequence, translated into land use, works and maintenance decisions." },
    outline: [
      { ar: "خرائط الخطر ودرجاته", en: "Hazard maps and classes" },
      { ar: "التعرض والأثر على المنشآت", en: "Exposure and asset impact" },
      { ar: "ترتيب الحلول: منع، تخفيف، استعداد", en: "Ranking prevention, mitigation, preparedness" }
    ] }
);

window.TRACKS.push({
  id: "groundwater",
  icon: "ground",
  title: { ar: "المياه الجوفية", en: "Groundwater" },
  short: { ar: "الخزان، الآبار، الاختبارات والإدارة", en: "Aquifers, wells, testing and management" },
  desc: {
    ar: "المياه الجوفية تُدار بأرقام لا بانطباعات. المسار يبني الفهم الهيدرولوجي للخزان، ثم ينتقل إلى الآبار واختبارات الضخ، وينتهي بالملوحة والتغذية وإدارة السحب.",
    en: "Groundwater is managed with numbers, not impressions. The track builds the aquifer's hydrological picture, moves to wells and pumping tests, and ends with salinity, recharge and abstraction management."
  },
  levels: [
    { id: "w1", title: { ar: "الأساسيات", en: "Foundations" }, topics: ["gw-aquifer", "gw-darcy"] },
    { id: "w2", title: { ar: "الآبار والاختبارات", en: "Wells and tests" }, topics: ["gw-well", "gw-pumping"] },
    { id: "w3", title: { ar: "الإدارة والحماية", en: "Management and protection" }, topics: ["gw-salinity", "gw-recharge"] }
  ]
});

window.TOPICS.push(
  { id: "gw-aquifer", track: "groundwater", level: 1, status: "outline", min: 24,
    title: { ar: "الخزان الجوفي وأنواعه", en: "Aquifer types" },
    summary: { ar: "حر ومحصورة وشبه محصورة: الفرق الذي يحدد كيف يتصرف البئر عند السحب.", en: "Unconfined, confined and leaky: the difference that decides how a well behaves under pumping." },
    outline: [
      { ar: "سطح الماء والمنسوب البيزومتري", en: "Water table versus piezometric head" },
      { ar: "قابلية التخزين ومعامل التخزين", en: "Storativity and storage coefficient" },
      { ar: "الخزان المصري: الوادي والدلتا والحجر الرملي", en: "Egyptian aquifers: valley, delta, Nubian sandstone" }
    ] },
  { id: "gw-darcy", track: "groundwater", level: 1, status: "built", min: 26,
    title: { ar: "قانون دارسي والموصلية الهيدروليكية", en: "Darcy's law and hydraulic conductivity" },
    summary: { ar: "المعادلة التي يقوم عليها كل حساب جوفي، وحدود صلاحيتها في التربة والطمي والصخر.", en: "The equation behind every groundwater calculation, and where it stops applying." },
    outline: [
      { ar: "التدرج الهيدروليكي والتصرف النوعي", en: "Hydraulic gradient and specific discharge" },
      { ar: "الموصلية مقابل النفاذية", en: "Conductivity versus permeability" },
      { ar: "القياس المعملي والحقلي", en: "Laboratory and field measurement" }
    ] },
  { id: "gw-well", track: "groundwater", level: 2, status: "outline", min: 28,
    title: { ar: "عمق البئر والفلتر: التباعد والاختراق وتصميم الشبكة", en: "Well depth and screen: spacing, penetration and screen design" },
    summary: { ar: "البئر نفسه بيتعمل إزاي: العمق والتباعد والاختراق وطول الشبكة المبللة ومعيار الفلتر.", en: "How the well itself is made: depth, spacing, penetration, wetted screen length and the filter criterion." },
    outline: [
      { ar: "عمق البئر والتباعد بين الآبار", en: "Well depth and spacing" },
      { ar: "الاختراق لا يقل عن ضعف الهبوط", en: "Penetration at least twice the drawdown" },
      { ar: "طول الشبكة المبللة ومعيار الفلتر (Cu)", en: "Wetted screen length and the filter uniformity coefficient" }
    ] },
  { id: "gw-pumping", track: "groundwater", level: 2, status: "outline", min: 26,
    title: { ar: "اختبارات الضخ وتحليل البيانات", en: "Pumping tests and analysis" },
    summary: { ar: "اختبار قصير مقابل اختبار طويل، وماذا تعني استقامة المنحنى وما يعنيه انحناؤه.", en: "Short versus long tests, and what a straight or curved drawdown plot tells you." },
    outline: [
      { ar: "تصميم الاختبار ومراقبة الآبار", en: "Test design and observation wells" },
      { ar: "تحليل السحب والزمن", en: "Drawdown-time analysis" },
      { ar: "حدود الخزان من بيانات الاختبار", en: "Boundary effects from test data" }
    ] },
  { id: "gw-salinity", track: "groundwater", level: 3, status: "outline", min: 24,
    title: { ar: "الملوحة والتلوث وحماية الخزان", en: "Salinity, contamination and aquifer protection" },
    summary: { ar: "تداخل ماء البحر وتراكم الأملاح: كيف تراقب ما لا يُرى وتقرر قبل أن يتدهور الخزان.", en: "Seawater intrusion and salt build-up: monitoring what you cannot see before the aquifer degrades." },
    outline: [
      { ar: "التوازن الملحي وتداخل ماء البحر", en: "Salt balance and seawater intrusion" },
      { ar: "مصادر التلوث من السطح", en: "Surface contamination pathways" },
      { ar: "شبكة رصد ونقاط تحكم", en: "Monitoring network and control points" }
    ] },
  { id: "gw-recharge", track: "groundwater", level: 3, status: "outline", min: 22,
    title: { ar: "التغذية الاصطناعية وإدارة السحب", en: "Managed recharge and abstraction" },
    summary: { ar: "إعادة الماء إلى الأرض بشرط ألا تفسد جودته، وحساب السحب الآمن للخزان.", en: "Returning water to the ground without spoiling its quality, and computing safe yield." },
    outline: [
      { ar: "أحواض التغذية وشروط الموقع", en: "Recharge basins and siting conditions" },
      { ar: "السحب الآمن وميزان الخزان", en: "Safe yield and aquifer balance" },
      { ar: "قياس الأثر بعد التغذية", en: "Measuring the effect of recharge" }
    ] }
);

window.TRACKS.push({
  id: "irrigation",
  icon: "irrigation",
  title: { ar: "الري والصرف", en: "Irrigation and drainage" },
  short: { ar: "الاحتياج المائي، الشبكات، والصرف الحقلي", en: "Water demand, networks and field drainage" },
  desc: {
    ar: "المسار الذي يربط المحصول بالمتر المكعب. يبدأ من البخر-نتح وكفاءة الري، ثم شبكات الري الحديث، وينتهي بالصرف المغطى والمفتوح.",
    en: "The track that connects the crop to the cubic metre. It starts with evapotranspiration and irrigation efficiency, moves to modern irrigation networks, and ends with subsurface and open drainage."
  },
  levels: [
    { id: "i1", title: { ar: "احتياجات المياه", en: "Water demand" }, topics: ["ir-et", "ir-efficiency"] },
    { id: "i2", title: { ar: "شبكات الري", en: "Irrigation networks" }, topics: ["ir-drip", "ir-surface"] },
    { id: "i3", title: { ar: "الصرف", en: "Drainage" }, topics: ["ir-tile", "ir-open"] }
  ]
});

window.TOPICS.push(
  { id: "ir-et", track: "irrigation", level: 1, status: "built", min: 26,
    title: { ar: "البخر-نتح والاحتياج المائي", en: "Evapotranspiration and crop demand" },
    summary: { ar: "من بيانات الطقس إلى احتياج المحصول، ومن الاحتياج إلى تصرف التصميم.", en: "From weather data to crop demand, and from demand to design discharge." },
    outline: [
      { ar: "البخر-نتح المرجعي ومعامل المحصول", en: "Reference ET and crop coefficient" },
      { ar: "المطر الفعّال وكفاءة المطر", en: "Effective rainfall" },
      { ar: "الاحتياج عند الذروة لا المتوسط", en: "Peak demand, not average" }
    ] },
  { id: "ir-efficiency", track: "irrigation", level: 1, status: "outline", min: 22,
    title: { ar: "كفاءة الري وأنظمة النقل", en: "Irrigation efficiency and conveyance" },
    summary: { ar: "كفاءة النقل والحقل والتوزيع: أين يضيع الماء فعلًا في المنظومة.", en: "Conveyance, field and distribution efficiency: where the water actually goes." },
    outline: [
      { ar: "أنواع الكفاءة ومعانيها", en: "Efficiency terms and meanings" },
      { ar: "الفاقد في النقل والتوزيع", en: "Losses in conveyance and distribution" },
      { ar: "المناوبات وتأثيرها", en: "Rotation schedules and their effect" }
    ] },
  { id: "ir-drip", track: "irrigation", level: 2, status: "outline", min: 28,
    title: { ar: "تصميم شبكات الري بالتنقيط والرش", en: "Drip and sprinkler network design" },
    summary: { ar: "التصرف والضغط والانتظام: كيف تضمن أن آخر نقطة في الشبكة تأخذ حقها.", en: "Flow, pressure and uniformity: making sure the last emitter gets its share." },
    outline: [
      { ar: "انتظام التصريف ومعامل الاختلاف", en: "Emission uniformity and manufacturer variation" },
      { ar: "حساب الفواقد والقطر الاقتصادي", en: "Losses and economic pipe size" },
      { ar: "الفلترة والتحكم", en: "Filtration and control" }
    ] },
  { id: "ir-surface", track: "irrigation", level: 2, status: "outline", min: 24,
    title: { ar: "الري السطحي والتسوية", en: "Surface irrigation and land grading" },
    summary: { ar: "الري بالغمر والخطوط: التسوية والتصرف هما اللذان يحددان الكفاءة.", en: "Basin and furrow irrigation: grading and inflow rate decide the efficiency." },
    outline: [
      { ar: "التسوية بالليزر وحدودها", en: "Laser grading and its limits" },
      { ar: "تصرف الدخول وزمن التقدم", en: "Inflow rate and advance time" },
      { ar: "الري بالخطوط وتصريفه", en: "Furrow irrigation and cutback" }
    ] },
  { id: "ir-tile", track: "irrigation", level: 3, status: "outline", min: 28,
    title: { ar: "الصرف المغطى: التصميم", en: "Subsurface drainage design" },
    summary: { ar: "التباعد والعمق والمنسوب: المعادلات التي تحمي الأرض من التملح.", en: "Spacing, depth and outlet level: the equations that keep land from salting." },
    outline: [
      { ar: "معادلة هوخهودت ومعاملاتها", en: "Hooghoudt's equation and its terms" },
      { ar: "التباعد والعمق الاقتصادي", en: "Economic spacing and depth" },
      { ar: "المصرف الرئيسي والمنسوب", en: "Collector and outlet level" }
    ] },
  { id: "ir-open", track: "irrigation", level: 3, status: "outline", min: 22,
    title: { ar: "المصارف المفتوحة والصرف الحقلي", en: "Open drains and field drainage" },
    summary: { ar: "المصارف المكشوفة: المقطع والمنسوب ومشاكل الأعشاب والنحر.", en: "Open drains: section, level, and the weed and scour problems that follow." },
    outline: [
      { ar: "المقطع الهيدروليكي والسرعة الدنيا", en: "Hydraulic section and minimum velocity" },
      { ar: "المنسوب أسفل الأرض الزراعية", en: "Level below agricultural land" },
      { ar: "الصيانة والأعشاب", en: "Maintenance and weed control" }
    ] }
);

window.TRACKS.push({
  id: "desalination",
  icon: "desal",
  title: { ar: "تحلية المياه", en: "Desalination" },
  short: { ar: "التقنيات، التناضح العكسي، والتشغيل", en: "Technologies, reverse osmosis, operation" },
  desc: {
    ar: "التحلية قرار طاقة وكيمياء قبل أن تكون قرار ماء. المسار يقارن التقنيات، ثم يفصّل التناضح العكسي، وينتهي بالطاقة والتكاليف وإدارة الرجيع.",
    en: "Desalination is an energy and chemistry decision before it is a water decision. The track compares technologies, details reverse osmosis, and closes with energy, cost and brine management."
  },
  levels: [
    { id: "x1", title: { ar: "الأساسيات", en: "Foundations" }, topics: ["dsl-feed", "dsl-compare"] },
    { id: "x2", title: { ar: "التناضح العكسي", en: "Reverse osmosis" }, topics: ["dsl-ro", "dsl-recovery"] },
    { id: "x3", title: { ar: "التشغيل والاقتصاد", en: "Operation and economics" }, topics: ["dsl-energy"] }
  ]
});

window.TOPICS.push(
  { id: "dsl-feed", track: "desalination", level: 1, status: "outline", min: 22,
    title: { ar: "خصائص مياه التغذية", en: "Feed water characteristics" },
    summary: { ar: "الملوحة والعكارة والكيمياء: ما يحدد التقنية قبل أي حساب تصميمي.", en: "Salinity, turbidity and chemistry: what picks the technology before design starts." },
    outline: [
      { ar: "تحليل مياه البحر والمياه قليلة الملوحة", en: "Seawater and brackish water analysis" },
      { ar: "مؤشرات التشبع والترسيب", en: "Saturation indices and scaling" },
      { ar: "العكارة والطحالب والملوثات", en: "Turbidity, algae and contaminants" }
    ] },
  { id: "dsl-compare", track: "desalination", level: 1, status: "outline", min: 24,
    title: { ar: "مقارنة التقنيات الحرارية والغشائية", en: "Thermal versus membrane technologies" },
    summary: { ar: "MSF وMED والتناضح العكسي: أين تتفوق كل تقنية ولماذا تراجعت الحرارية.", en: "MSF, MED and RO: where each wins, and why thermal has retreated." },
    outline: [
      { ar: "الطاقة النوعية لكل تقنية", en: "Specific energy by technology" },
      { ar: "الجودة والتحمل ونوع التغذية", en: "Quality, tolerance and feed type" },
      { ar: "الشراكة مع محطات الطاقة", en: "Coupling with power plants" }
    ] },
  { id: "dsl-ro", track: "desalination", level: 2, status: "built", min: 30,
    title: { ar: "تصميم منظومة التناضح العكسي", en: "Designing an RO train" },
    summary: { ar: "الضغط والتدفق والغشاء: كيف تُصمم مرحلة واحدة ثم مراحل متعددة.", en: "Pressure, flux and membrane: designing one stage, then arrays." },
    outline: [
      { ar: "الضغط الأسموزي والضغط المطلوب", en: "Osmotic and applied pressure" },
      { ar: "التدفق النوعي وعدد الأغشية", en: "Flux and membrane count" },
      { ar: "المعالجة الأولية ومنع الترسيب", en: "Pretreatment and antiscalant" }
    ] },
  { id: "dsl-recovery", track: "desalination", level: 2, status: "outline", min: 24,
    title: { ar: "الاستخلاص وإدارة الرجيع", en: "Recovery and brine management" },
    summary: { ar: "كل نقطة استخلاص إضافية تعني رجيعًا أكثر تركيزًا: أين يقف الحد.", en: "Every extra point of recovery makes denser brine: where the limit sits." },
    outline: [
      { ar: "حساب نسبة الاستخلاص", en: "Computing recovery" },
      { ar: "تصريف الرجيع وأثره البيئي", en: "Brine discharge and its effect" },
      { ar: "استرجاع الأملاح والمعادن", en: "Salt and mineral recovery" }
    ] },
  { id: "dsl-energy", track: "desalination", level: 3, status: "outline", min: 26,
    title: { ar: "الطاقة والتكاليف والكيمياء", en: "Energy, cost and chemistry" },
    summary: { ar: "استرجاع الطاقة والكلفة النوعية للمتر المكعب: كيف تُبنى المقارنة بين عرضين.", en: "Energy recovery and cost per cubic metre: building a fair comparison between two bids." },
    outline: [
      { ar: "أجهزة استرجاع الطاقة", en: "Energy recovery devices" },
      { ar: "الكلفة النوعية وبند الكهرباء", en: "Unit cost and the power line item" },
      { ar: "معالجة المياه المنتجة", en: "Post-treatment of product water" }
    ] }
);

window.TRACKS.push({
  id: "drinking-water",
  icon: "water",
  title: { ar: "مياه الشرب", en: "Drinking water" },
  short: { ar: "الجودة، المعالجة، والشبكات", en: "Quality, treatment and networks" },
  desc: {
    ar: "من المأخذ إلى الصنبور. المسار يبدأ بمواصفات الجودة، ثم مراحل المعالجة، وينتهي بتصميم الشبكات وتشغيل المحطات والفاقد.",
    en: "From intake to tap. The track starts with quality standards, moves through treatment stages, and ends with network design, plant operation and water loss."
  },
  levels: [
    { id: "p1", title: { ar: "الجودة والمعالجة", en: "Quality and treatment" }, topics: ["dw-quality", "dw-coag", "dw-filter"] },
    { id: "p2", title: { ar: "الشبكات والمحطات", en: "Networks and plants" }, topics: ["dw-network", "dw-tanks"] },
    { id: "p3", title: { ar: "التشغيل", en: "Operation" }, topics: ["dw-ops", "dw-loss"] }
  ]
});

window.TOPICS.push(
  { id: "dw-quality", track: "drinking-water", level: 1, status: "outline", min: 22,
    title: { ar: "مواصفات مياه الشرب", en: "Drinking water standards" },
    summary: { ar: "الحدود المسموحة وأساسها الصحي، وكيف تُترجم إلى أهداف معالجة.", en: "Permissible limits and their health basis, translated into treatment targets." },
    outline: [
      { ar: "المعايير الفيزيائية والكيميائية والحيوية", en: "Physical, chemical and biological parameters" },
      { ar: "الحدود المصرية ومنظمة الصحة العالمية", en: "Egyptian and WHO limits" },
      { ar: "الفحص الدوري وخطة العينات", en: "Routine testing and sampling plan" }
    ] },
  { id: "dw-coag", track: "drinking-water", level: 1, status: "outline", min: 28,
    title: { ar: "الترويب والترسيب", en: "Coagulation and sedimentation" },
    summary: { ar: "الجرعة المثلى واختبار الجرة ومعدل التحميل السطحي: أرقام تُقاس لا تُخمّن.", en: "Optimum dose, jar test and surface loading rate: values measured, not guessed." },
    outline: [
      { ar: "اختبار الجرة وتفسير نتائجه", en: "Jar test and reading the result" },
      { ar: "معدل التحميل السطحي وزمن المكث", en: "Surface loading rate and detention time" },
      { ar: "الرواسب والتخلص منها", en: "Sludge and its disposal" }
    ] },
  { id: "dw-filter", track: "drinking-water", level: 1, status: "outline", min: 26,
    title: { ar: "الترشيح والتعقيم", en: "Filtration and disinfection" },
    summary: { ar: "المرشحات السريعة والغسل العكسي، ثم الكلور والمنتج الثانوي.", en: "Rapid filters and backwash, then chlorine and disinfection by-products." },
    outline: [
      { ar: "معدل الترشيح ودورة الغسل", en: "Filtration rate and backwash cycle" },
      { ar: "الكلور المتبقي والجرعة", en: "Residual chlorine and dose" },
      { ar: "المنتجات الثانوية للتعقيم", en: "Disinfection by-products" }
    ] },
  { id: "dw-network", track: "drinking-water", level: 2, status: "outline", min: 30,
    title: { ar: "تصميم شبكات التوزيع", en: "Distribution network design" },
    summary: { ar: "الطلب والضغط والقطر: كيف تحسب شبكة تصل إلى آخر مشترك بضغط كافٍ.", en: "Demand, pressure and diameter: a network that reaches the last customer with enough pressure." },
    outline: [
      { ar: "معاملات الطلب اليومي والذروة", en: "Daily and peak demand factors" },
      { ar: "التحليل الهيدروليكي والحلقات", en: "Hydraulic analysis and loops" },
      { ar: "الضغط الأدنى عند أبعد نقطة", en: "Minimum pressure at the furthest point" }
    ] },
  { id: "dw-tanks", track: "drinking-water", level: 2, status: "outline", min: 24,
    title: { ar: "الخزانات والمحطات", en: "Reservoirs and pumping stations" },
    summary: { ar: "سعة التخزين ومناوبات الضخ واختيار المضخات.", en: "Storage capacity, pumping schedules and pump selection." },
    outline: [
      { ar: "حساب سعة التخزين من منحنى الاستهلاك", en: "Storage from the demand curve" },
      { ar: "منحنى المضخة ونقطة التشغيل", en: "Pump curve and operating point" },
      { ar: "الحماية من الطرق المائي", en: "Water hammer protection" }
    ] },
  { id: "dw-ops", track: "drinking-water", level: 3, status: "outline", min: 22,
    title: { ar: "تشغيل المحطات والصيانة", en: "Plant operation and maintenance" },
    summary: { ar: "سجلات التشغيل والمناوبة والطوارئ: ما يبقي المحطة تعمل بعد أول عطل.", en: "Operating logs, shifts and emergencies: what keeps a plant running past its first failure." },
    outline: [
      { ar: "سجل التشغيل اليومي", en: "The daily operating log" },
      { ar: "خطة الصيانة الوقائية", en: "Preventive maintenance plan" },
      { ar: "التعامل مع توقف المصدر", en: "Responding to source loss" }
    ] },
  { id: "dw-loss", track: "drinking-water", level: 3, status: "built", min: 24,
    title: { ar: "الفاقد المائي في الشبكات", en: "Non-revenue water" },
    summary: { ar: "تسرب الشبكة والقياس والفوترة: كيف يُحسب الفاقد ويُقسَّم قبل أن يُعالج.", en: "Leakage, metering and billing: splitting losses before fixing them." },
    outline: [
      { ar: "الفاقد الحقيقي والظاهري", en: "Real and apparent losses" },
      { ar: "ميزان المياه والقياس الليلي", en: "Water balance and night flow" },
      { ar: "أولويات خفض الفاقد", en: "Prioritising loss reduction" }
    ] }
);
