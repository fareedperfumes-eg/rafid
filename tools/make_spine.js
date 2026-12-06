/* Builds data/spine.js: core 3 gated levels + 3 gated levels per specialty.
   Topic ids come from the curriculum data; nothing is invented. Run from /downloads/platform. */
global.window = {};
const fs = require("fs");
const R = "/downloads/platform/";
["brand.js", "curriculum-a.js", "curriculum-b.js", "curriculum-gen.js", "levels.js"].forEach(f => require(R + "data/" + f));
fs.readdirSync(R + "data").filter(f => f.startsWith("topic-")).forEach(f => require(R + "data/" + f));
const TOP = window.TOPICS || [];
const TC = window.TOPIC_CONTENT || {};

const built = TOP.filter(t => t.status === "built");
const byId = {};
built.forEach(t => { byId[t.id] = t; });

function num(id) { const m = id.match(/^([a-z]+)(\d)(\d\d)$/); return m ? { p: m[1], a: +m[2], b: +m[3] } : null; }

/* explicit placement rules: which level of its specialty a built topic belongs to */
function place(t) {
  const n = num(t.id);
  if (n) {
    const v = n.a * 100 + n.b;
    if (n.p === "wsgv") return v <= 104 ? "C1" : v <= 108 ? "C2" : "C3";
    if (n.p === "flvv") return v <= 106 ? "F1" : v <= 112 ? "F2" : "F3";
    if (n.p === "gwvv") return n.a === 1 ? (v <= 110 ? "G1" : "G2") : (v <= 203 ? "G2" : "G3");
    if (n.p === "dsvv") return n.a === 1 ? "D1" : n.a === 2 ? "D2" : "D3";
    if (n.p === "dwtv") return n.a === 1 ? "W1" : n.a === 2 ? "W2" : "W3";
  }
  const fixed = { "fl-peak": "F3", "dsl-ro": "D2", "dw-loss": "W3", "gw-darcy": "G2" };
  return fixed[t.id] || null;
}

const slots = {};
built.forEach(t => { const s = place(t); if (s) (slots[s] = slots[s] || []).push(t.id); });
const order = ids => ids; // curriculum order is already the order built topics were listed

/* level names: what each level actually holds */
const LEVELS = {
  C1: { ar: "المستوى التأسيسي", en: "Foundation", sub_ar: "الماء والوحدات والهيدروستاتيكا والقياس", sub_en: "Water, units, hydrostatics, measurement" },
  C2: { ar: "المستوى الجامعي", en: "University", sub_ar: "الطاقة والاستمرارية والتدفق في الأنابيب والقنوات والمنشآت والوسط المسامي", sub_en: "Energy, continuity, pipe and channel flow, structures, porous media" },
  C3: { ar: "المستوى المهني", en: "Professional", sub_ar: "الهيدرولوجيا والرواسب والتربة والكيمياء والاقتصاد", sub_en: "Hydrology, sediment, soils, chemistry, economics" },

  F1: { ar: "المستوى الأول · الأرصاد وتحليل المطر", en: "Level 1 · Rainfall and records", sub_ar: "شبكات القياس وجودة البيانات والمتوسط المساحي", sub_en: "Rain gauges, data quality, areal rainfall" },
  F2: { ar: "المستوى الثاني · التصميم الهيدرولوجي", en: "Level 2 · Hydrological design", sub_ar: "التكرار والعواصف والفواقد والجريان والهيدروغراف والتوجيه", sub_en: "Frequency, design storms, losses, runoff, hydrograph, routing" },
  F3: { ar: "المستوى الثالث · الفيضانات والمخاطر", en: "Level 3 · Floods and risk", sub_ar: "أنواع الفيضانات والتصرف الأقصى والمناخ وعدم اليقين", sub_en: "Flood types, peak discharge, climate, uncertainty" },

  G1: { ar: "المستوى الأول · علوم الأرض والخزان", en: "Level 1 · Geology and the aquifer", sub_ar: "الصخور والتراكيب والجيولوجيا الإقليمية والمسامية والخزانات", sub_en: "Rocks, structures, regional geology, porosity, aquifer types" },
  G2: { ar: "المستوى الثاني · السريان ومعادلاته", en: "Level 2 · Flow and its equations", sub_ar: "الهيد والناقلية ودارسي وشبكات السريان والظروف الحدية والاستكشاف", sub_en: "Head, transmissivity, Darcy, flow nets, boundaries, exploration" },
  G3: { ar: "المستوى الثالث · الجيوفيزياء والتحقيقات", en: "Level 3 · Geophysics and field work", sub_ar: "المقاومة والسيزمي والرادار والجس والاختبارات والتقرير", sub_en: "Resistivity, seismic, GPR, logging, tests, reporting" },

  D1: { ar: "المستوى الأول · الأساسيات والكيمياء", en: "Level 1 · Fundamentals and chemistry", sub_ar: "علوم المياه وكيمياء مياه البحر والجودة والتكنولوجيات", sub_en: "Water science, seawater chemistry, quality, technologies" },
  D2: { ar: "المستوى الثاني · هندسة التناضح العكسي", en: "Level 2 · RO engineering", sub_ar: "المآخذ والمعالجة الأولية والأغشية والمضخات والاسترجاع والتصميم", sub_en: "Intakes, pretreatment, membranes, pumps, energy recovery, design" },
  D3: { ar: "المستوى الثالث · التشغيل والتطبيقات", en: "Level 3 · Operation and applications", sub_ar: "التشغيل والأعطال والتحكم والبيئة والحالات والمعجم", sub_en: "Operation, faults, control, environment, cases, glossary" },

  W1: { ar: "المستوى الأول · الجودة والمصادر", en: "Level 1 · Quality and sources", sub_ar: "الخصائص والمعايير والرصد والقطار وحماية المصدر", sub_en: "Properties, standards, monitoring, train, source protection" },
  W2: { ar: "المستوى الثاني · المعالجة التقليدية", en: "Level 2 · Conventional treatment", sub_ar: "المآخذ والترويب والترسيب والترشيح والجرعات والتصميم", sub_en: "Intakes, coagulation, settling, filtration, dosing, design" },
  W3: { ar: "المستوى الثالث · التطهير والشبكات", en: "Level 3 · Disinfection and networks", sub_ar: "الكلور وCT والأوزون والأشعة والثوابت والتآكل والفاقد", sub_en: "Chlorine, CT, ozone, UV, by-products, corrosion, losses" },
};

const levelIds = ["C1", "C2", "C3", "F1", "F2", "F3", "G1", "G2", "G3", "D1", "D2", "D3", "W1", "W2", "W3"];
const out = { pass: 70, levels: {}, core: ["C1", "C2", "C3"], specialties: [] };
levelIds.forEach(id => {
  const L = LEVELS[id], ts = slots[id] || [];
  out.levels[id] = {
    id: id, ar: L.ar, en: L.en, sub: { ar: L.sub_ar, en: L.sub_en },
    topics: ts, questions: ts.reduce((a, tid) => a + (((TC[tid] || {}).levels || []).reduce((x, l) => x + (l.quiz || []).length + ((l.exam || {}).questions || []).length, 0)), 0)
  };
});

const SPEC = [
  { id: "core", ar: "المسار الأساسي", en: "Core path", status: "built", levels: ["C1", "C2", "C3"], note_ar: "ثلاثة مستويات يشترك فيها كل طالب قبل التخصص.", note_en: "Three levels every student takes before specialising." },
  { id: "floods", ar: "الفيضانات والسيول", en: "Floods and stormwater", status: "built", levels: ["F1", "F2", "F3"], note_ar: "", note_en: "" },
  { id: "groundwater", ar: "المياه الجوفية", en: "Groundwater", status: "built", levels: ["G1", "G2", "G3"], note_ar: "", note_en: "" },
  { id: "drinking-water", ar: "معالجة مياه الشرب", en: "Drinking water treatment", status: "built", levels: ["W1", "W2", "W3"], note_ar: "", note_en: "" },
  { id: "desalination", ar: "التحلية", en: "Desalination", status: "built", levels: ["D1", "D2", "D3"], note_ar: "", note_en: "" },
  { id: "technical-office", ar: "المكتب الفني", en: "Technical office", status: "shelf", levels: [], note_ar: "شعبة الري والهيدروليكا تعمل بالمكتب الفني يوميًا: المستخلصات والحصر والمراجعة. المستويات الثلاثة مكانها محفوظ ولم تُبنَ بعد.", note_en: "Quantities, payment certificates and review. The three levels are kept and not built yet." },
  { id: "project-management", ar: "إدارة المشروعات", en: "Project management", status: "shelf", levels: [], note_ar: "الجدول الزمني والموارد والعقود وإدارة المخاطر في مشروعات الري. مكان محفوظ.", note_en: "Schedules, resources, contracts, risk. Shelf kept." },
  { id: "software", ar: "البرامج والنمذجة", en: "Software and modelling", status: "shelf", levels: [], note_ar: "AutoCAD وCivil 3D وHEC-RAS وEPANET وGIS وExcel. مكان محفوظ.", note_en: "AutoCAD, Civil 3D, HEC-RAS, EPANET, GIS, Excel. Shelf kept." },
  { id: "research", ar: "البحث المتقدم", en: "Advanced research", status: "shelf", levels: [], note_ar: "النمذجة العددية وتحليل المخاطر وإدارة الموارد. مكان محفوظ.", note_en: "Numerical modelling, risk, resource management. Shelf kept." },
  { id: "surveying", ar: "المساحة", en: "Surveying", status: "shelf", levels: [], note_ar: "ثمانية فصول مكتوبة كعناوين فقط، ولم تُكتب دروسها بعد.", note_en: "Eight chapter outlines written; lessons not built yet." },
  { id: "design", ar: "التصميم الهندسي", en: "Engineering design", status: "shelf", levels: [], note_ar: "سبعة فصول كعناوين فقط.", note_en: "Seven chapter outlines only." },
  { id: "canal-lining", ar: "تبطين القنوات", en: "Canal lining", status: "shelf", levels: [], note_ar: "فصل واحد مبني من ثمانية.", note_en: "One of eight chapters built." },
  { id: "irrigation", ar: "الري والصرف", en: "Irrigation and drainage", status: "shelf", levels: [], note_ar: "فصل واحد مبني من ستة.", note_en: "One of six chapters built." },
  { id: "shop-drawing", ar: "الرسم الهندسي وشوب دروينج", en: "Engineering drawing", status: "shelf", levels: [], note_ar: "سبعة فصول كعناوين فقط.", note_en: "Seven chapter outlines only." }
];
out.specialties = SPEC;

const js = "/* Spine: core three gated levels, then three gated levels per specialty.\n" +
  "   Topic ids come from the curriculum data; level names describe what each level holds.\n" +
  "   PASS is the single threshold for a level check. */\n" +
  "window.SPINE = " + JSON.stringify(out, null, 1) + ";\n";
fs.writeFileSync(R + "data/spine.js", js);

/* review table */
let missing = built.filter(t => !place(t) && ["water-science", "floods", "groundwater", "desalination", "drinking-water"].indexOf(t.track) !== -1);
levelIds.forEach(id => {
  console.log(id.padEnd(3), String((out.levels[id].topics || []).length).padStart(3), "topics", String(out.levels[id].questions).padStart(4), "q", "|", out.levels[id].ar);
});
console.log("unassigned built topics in the five:", missing.map(t => t.id).join(",") || "none");
console.log("total assigned", levelIds.reduce((a, id) => a + out.levels[id].topics.length, 0), "of built", built.length);
