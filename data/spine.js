/* Spine: core three gated levels, then three gated levels per specialty.
   Topic ids come from the curriculum data; level names describe what each level holds.
   PASS is the single threshold for a level check. */
window.SPINE = {
 "pass": 70,
 "levels": {
  "CL1": {
   "id": "CL1",
   "ar": "المستوى الأول · فواقد التسرب وجدوى التبطين",
   "en": "Level 1 · Seepage loss and whether lining pays",
   "sub": {
    "ar": "حساب الفقد من مقطع القناة، ثم مقارنته بتكلفة البطانة",
    "en": "Computing the loss from the section, then weighing it against the cost of lining"
   },
   "topics": [
    "cl-seepage"
   ],
   "questions": 18
  },
  "IR1": {
   "id": "IR1",
   "ar": "المستوى الأول · الاحتياج المائي والبخر-نتح",
   "en": "Level 1 · Water requirement and evapotranspiration",
   "sub": {
    "ar": "الاحتياج المائي للمحصول من البخر-نتح وكفاءة الري",
    "en": "Crop water requirement from evapotranspiration and irrigation efficiency"
   },
   "topics": [
    "ir-et"
   ],
   "questions": 18
  },
  "C1": {
   "id": "C1",
   "ar": "المستوى التأسيسي",
   "en": "Foundation",
   "sub": {
    "ar": "الماء والوحدات والهيدروستاتيكا والقياس",
    "en": "Water, units, hydrostatics, measurement"
   },
   "topics": [
    "wsgv101",
    "wsgv102",
    "wsgv103",
    "wsgv104"
   ],
   "questions": 64
  },
  "C2": {
   "id": "C2",
   "ar": "المستوى الجامعي",
   "en": "University",
   "sub": {
    "ar": "الطاقة والاستمرارية والتدفق في الأنابيب والقنوات والمنشآت والوسط المسامي",
    "en": "Energy, continuity, pipe and channel flow, structures, porous media"
   },
   "topics": [
    "wsgv105",
    "wsgv106",
    "wsgv107",
    "wsgv108"
   ],
   "questions": 64
  },
  "C3": {
   "id": "C3",
   "ar": "المستوى المهني",
   "en": "Professional",
   "sub": {
    "ar": "الهيدرولوجيا والرواسب والتربة والكيمياء والاقتصاد",
    "en": "Hydrology, sediment, soils, chemistry, economics"
   },
   "topics": [
    "wsgv109",
    "wsgv110",
    "wsgv111",
    "wsgv112",
    "wsgv113",
    "wsgv114",
    "wsgv115",
    "wsgv116"
   ],
   "questions": 128
  },
  "F1": {
   "id": "F1",
   "ar": "المستوى الأول · الأرصاد وتحليل المطر",
   "en": "Level 1 · Rainfall and records",
   "sub": {
    "ar": "شبكات القياس وجودة البيانات والمتوسط المساحي",
    "en": "Rain gauges, data quality, areal rainfall"
   },
   "topics": [
    "flvv101",
    "flvv102",
    "flvv103",
    "flvv104",
    "flvv105",
    "flvv106"
   ],
   "questions": 96
  },
  "F2": {
   "id": "F2",
   "ar": "المستوى الثاني · التصميم الهيدرولوجي",
   "en": "Level 2 · Hydrological design",
   "sub": {
    "ar": "التكرار والعواصف والفواقد والجريان والهيدروغراف والتوجيه",
    "en": "Frequency, design storms, losses, runoff, hydrograph, routing"
   },
   "topics": [
    "flvv107",
    "flvv108",
    "flvv109",
    "flvv110",
    "flvv111",
    "flvv112"
   ],
   "questions": 96
  },
  "F3": {
   "id": "F3",
   "ar": "المستوى الثالث · الفيضانات والمخاطر",
   "en": "Level 3 · Floods and risk",
   "sub": {
    "ar": "أنواع الفيضانات والتصرف الأقصى والمناخ وعدم اليقين",
    "en": "Flood types, peak discharge, climate, uncertainty"
   },
   "topics": [
    "fl-peak",
    "flvv113",
    "flvv114",
    "flvv115",
    "flvv116",
    "flvv117"
   ],
   "questions": 96
  },
  "G1": {
   "id": "G1",
   "ar": "المستوى الأول · علوم الأرض والخزان",
   "en": "Level 1 · Geology and the aquifer",
   "sub": {
    "ar": "الصخور والتراكيب والجيولوجيا الإقليمية والمسامية والخزانات",
    "en": "Rocks, structures, regional geology, porosity, aquifer types"
   },
   "topics": [
    "gwvv101",
    "gwvv102",
    "gwvv103",
    "gwvv104",
    "gwvv105",
    "gwvv106",
    "gwvv107",
    "gwvv108",
    "gwvv109",
    "gwvv110"
   ],
   "questions": 160
  },
  "G2": {
   "id": "G2",
   "ar": "المستوى الثاني · السريان ومعادلاته",
   "en": "Level 2 · Flow and its equations",
   "sub": {
    "ar": "الهيد والناقلية ودارسي وشبكات السريان والظروف الحدية والاستكشاف",
    "en": "Head, transmissivity, Darcy, flow nets, boundaries, exploration"
   },
   "topics": [
    "gw-darcy",
    "gwvv111",
    "gwvv112",
    "gwvv113",
    "gwvv114",
    "gwvv115",
    "gwvv116",
    "gwvv201",
    "gwvv202",
    "gwvv203",
    "gw-wells",
    "gw-dewatering",
    "gw-well"
   ],
   "questions": 160
  },
  "G3": {
   "id": "G3",
   "ar": "المستوى الثالث · الجيوفيزياء والتحقيقات",
   "en": "Level 3 · Geophysics and field work",
   "sub": {
    "ar": "المقاومة والسيزمي والرادار والجس والاختبارات والتقرير",
    "en": "Resistivity, seismic, GPR, logging, tests, reporting"
   },
   "topics": [
    "gwvv204",
    "gwvv205",
    "gwvv206",
    "gwvv207",
    "gwvv208",
    "gwvv209",
    "gwvv210",
    "gwvv211",
    "gwvv212",
    "gwvv213",
    "gwvv214",
    "gwvv215"
   ],
   "questions": 192
  },
  "D1": {
   "id": "D1",
   "ar": "المستوى الأول · الأساسيات والكيمياء",
   "en": "Level 1 · Fundamentals and chemistry",
   "sub": {
    "ar": "علوم المياه وكيمياء مياه البحر والجودة والتكنولوجيات",
    "en": "Water science, seawater chemistry, quality, technologies"
   },
   "topics": [
    "dsvv101",
    "dsvv102",
    "dsvv103",
    "dsvv104",
    "dsvv105",
    "dsvv106",
    "dsvv107"
   ],
   "questions": 112
  },
  "D2": {
   "id": "D2",
   "ar": "المستوى الثاني · هندسة التناضح العكسي",
   "en": "Level 2 · RO engineering",
   "sub": {
    "ar": "المآخذ والمعالجة الأولية والأغشية والمضخات والاسترجاع والتصميم",
    "en": "Intakes, pretreatment, membranes, pumps, energy recovery, design"
   },
   "topics": [
    "dsl-ro",
    "dsvv201",
    "dsvv202",
    "dsvv203",
    "dsvv204",
    "dsvv205",
    "dsvv206",
    "dsvv207",
    "dsvv208",
    "dsvv209",
    "dsvv210",
    "dsvv211",
    "dsvv212",
    "dsvv213"
   ],
   "questions": 224
  },
  "D3": {
   "id": "D3",
   "ar": "المستوى الثالث · التشغيل والتطبيقات",
   "en": "Level 3 · Operation and applications",
   "sub": {
    "ar": "التشغيل والأعطال والتحكم والبيئة والحالات والمعجم",
    "en": "Operation, faults, control, environment, cases, glossary"
   },
   "topics": [
    "dsvv301",
    "dsvv302",
    "dsvv303",
    "dsvv304",
    "dsvv305",
    "dsvv306",
    "dsvv307",
    "dsvv308",
    "dsvv309",
    "dsvv310",
    "dsvv401",
    "dsvv402",
    "dsvv403",
    "dsvv404",
    "dsvv405",
    "dsvv406",
    "dsvv407",
    "dsvv408",
    "dsvv409"
   ],
   "questions": 304
  },
  "W1": {
   "id": "W1",
   "ar": "المستوى الأول · الجودة والمصادر",
   "en": "Level 1 · Quality and sources",
   "sub": {
    "ar": "الخصائص والمعايير والرصد والقطار وحماية المصدر",
    "en": "Properties, standards, monitoring, train, source protection"
   },
   "topics": [
    "dwtv101",
    "dwtv102",
    "dwtv103",
    "dwtv104",
    "dwtv105",
    "dwtv106",
    "dwtv107",
    "dwtv108",
    "dwtv109",
    "dwtv110",
    "dwtv111",
    "dwtv112",
    "dwtv113",
    "dwtv114",
    "dwtv115",
    "dwtv116",
    "dwtv117"
   ],
   "questions": 272
  },
  "W2": {
   "id": "W2",
   "ar": "المستوى الثاني · المعالجة التقليدية",
   "en": "Level 2 · Conventional treatment",
   "sub": {
    "ar": "المآخذ والترويب والترسيب والترشيح والجرعات والتصميم",
    "en": "Intakes, coagulation, settling, filtration, dosing, design"
   },
   "topics": [
    "dwtv201",
    "dwtv202",
    "dwtv203",
    "dwtv204",
    "dwtv205",
    "dwtv206",
    "dwtv207",
    "dwtv208",
    "dwtv209",
    "dwtv210",
    "dwtv211",
    "dwtv212",
    "dwtv213",
    "dwtv214",
    "dwtv215",
    "dwtv216",
    "dwtv217",
    "dwtv218"
   ],
   "questions": 288
  },
  "W3": {
   "id": "W3",
   "ar": "المستوى الثالث · التطهير والشبكات",
   "en": "Level 3 · Disinfection and networks",
   "sub": {
    "ar": "الكلور وCT والأوزون والأشعة والثوابت والتآكل والفاقد",
    "en": "Chlorine, CT, ozone, UV, by-products, corrosion, losses"
   },
   "topics": [
    "dw-loss",
    "dwtv301",
    "dwtv302",
    "dwtv303",
    "dwtv304",
    "dwtv305",
    "dwtv306",
    "dwtv307",
    "dwtv308",
    "dwtv309",
    "dwtv310",
    "dwtv311"
   ],
   "questions": 192
  }
 },
 "core": [
  "C1",
  "C2",
  "C3"
 ],
 "specialties": [
  {
   "id": "core",
   "ar": "المسار الأساسي",
   "en": "Core path",
   "status": "built",
   "levels": [
    "C1",
    "C2",
    "C3"
   ],
   "note_ar": "ثلاثة مستويات يشترك فيها كل طالب قبل التخصص.",
   "note_en": "Three levels every student takes before specialising."
  },
  {
   "id": "floods",
   "ar": "الفيضانات والسيول",
   "en": "Floods and stormwater",
   "status": "built",
   "levels": [
    "F1",
    "F2",
    "F3"
   ],
   "note_ar": "",
   "note_en": ""
  },
  {
   "id": "groundwater",
   "ar": "المياه الجوفية",
   "en": "Groundwater",
   "status": "built",
   "levels": [
    "G1",
    "G2",
    "G3"
   ],
   "note_ar": "",
   "note_en": ""
  },
  {
   "id": "drinking-water",
   "ar": "معالجة مياه الشرب",
   "en": "Drinking water treatment",
   "status": "built",
   "levels": [
    "W1",
    "W2",
    "W3"
   ],
   "note_ar": "",
   "note_en": ""
  },
  {
   "id": "desalination",
   "ar": "التحلية",
   "en": "Desalination",
   "status": "built",
   "levels": [
    "D1",
    "D2",
    "D3"
   ],
   "note_ar": "",
   "note_en": ""
  },
  {
   "id": "technical-office",
   "ar": "المكتب الفني",
   "en": "Technical office",
   "status": "shelf",
   "levels": [],
   "note_ar": "شعبة الري والهيدروليكا تعمل بالمكتب الفني يوميًا: المستخلصات والحصر والمراجعة. المستويات الثلاثة مكانها محفوظ ولم تُبنَ بعد.",
   "note_en": "Quantities, payment certificates and review. The three levels are kept and not built yet."
  },
  {
   "id": "project-management",
   "ar": "إدارة المشروعات",
   "en": "Project management",
   "status": "shelf",
   "levels": [],
   "note_ar": "الجدول الزمني والموارد والعقود وإدارة المخاطر في مشروعات الري. مكان محفوظ.",
   "note_en": "Schedules, resources, contracts, risk. Shelf kept."
  },
  {
   "id": "software",
   "ar": "البرامج والنمذجة",
   "en": "Software and modelling",
   "status": "shelf",
   "levels": [],
   "note_ar": "AutoCAD وCivil 3D وHEC-RAS وEPANET وGIS وExcel. مكان محفوظ.",
   "note_en": "AutoCAD, Civil 3D, HEC-RAS, EPANET, GIS, Excel. Shelf kept."
  },
  {
   "id": "research",
   "ar": "البحث المتقدم",
   "en": "Advanced research",
   "status": "shelf",
   "levels": [],
   "note_ar": "النمذجة العددية وتحليل المخاطر وإدارة الموارد. مكان محفوظ.",
   "note_en": "Numerical modelling, risk, resource management. Shelf kept."
  },
  {
   "id": "surveying",
   "ar": "المساحة",
   "en": "Surveying",
   "status": "shelf",
   "levels": [],
   "note_ar": "ثمانية فصول مكتوبة كعناوين فقط، ولم تُكتب دروسها بعد.",
   "note_en": "Eight chapter outlines written; lessons not built yet."
  },
  {
   "id": "design",
   "ar": "التصميم الهندسي",
   "en": "Engineering design",
   "status": "shelf",
   "levels": [],
   "note_ar": "سبعة فصول كعناوين فقط.",
   "note_en": "Seven chapter outlines only."
  },
  {
   "id": "canal-lining",
   "ar": "تبطين القنوات",
   "en": "Canal lining",
   "status": "building",
   "levels": [
    "CL1"
   ],
   "note_ar": "مستوى واحد مبني بفصل واحد من ثمانية.",
   "note_en": "One of eight chapters built."
  },
  {
   "id": "irrigation",
   "ar": "الري والصرف",
   "en": "Irrigation and drainage",
   "status": "building",
   "levels": [
    "IR1"
   ],
   "note_ar": "مستوى واحد مبني بفصل واحد من ستة.",
   "note_en": "One of six chapters built."
  },
  {
   "id": "shop-drawing",
   "ar": "الرسم الهندسي وشوب دروينج",
   "en": "Engineering drawing",
   "status": "shelf",
   "levels": [],
   "note_ar": "سبعة فصول كعناوين فقط.",
   "note_en": "Seven chapter outlines only."
  }
 ]
};
