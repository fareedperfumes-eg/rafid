/* ==========================================================================
   Self-test for the tutor: runs the retrieval and the calculators headless.

     node tools/tutor-test.js

   No browser and no page: it loads data/tutor-index.js and assets/js/tutor.js
   into a sandbox exactly as tutor.html does, then asks the questions below.
   Prints, for each one, the mode (answer / not on the platform), the chapter
   it landed on, and the calculator result when one ran.
   ========================================================================== */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = path.resolve(__dirname, "..");

var sandbox = { window: {}, console: console };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, "data/tutor-index.js"), "utf8"), sandbox, { filename: "tutor-index.js" });
vm.runInContext(fs.readFileSync(path.join(ROOT, "assets/js/tutor.js"), "utf8"), sandbox, { filename: "tutor.js" });

var Tutor = sandbox.window.Tutor;
Tutor.load(sandbox.window.TUTOR_INDEX);

var QUESTIONS = [
  /* --- computational --- */
  { id: 1, kind: "calc", q: "قناة شبه منحرفة عرض قاعها b = 6 م وعمق الماء y = 1.2 م وميل الجوانب z = 1.5 ومعامل الخشونة n = 0.025 وميل خط الطاقة S = 0.0004. ما التصرف؟",
    expect: { calc: "manning-q", chapter: "wsgv106" } },
  { id: 2, kind: "calc", q: "ما العمق الطبيعي لقناة عرض قاعها b = 4 م وميل جوانبها z = 1 ومعامل خشونة n = 0.02 وميل S = 0.001 وهي تحمل تصرفًا Q = 5 م³/ث؟",
    expect: { calc: "manning-y", chapter: "wsgv106" } },
  { id: 3, kind: "calc", q: "فقد الاحتكاك في أنبوب: التصرف Q = 0.03 م³/ث والقطر D = 200 مم والطول L = 500 م والخشونة المطلقة ε = 0.25 مم. ما الفقد؟",
    expect: { calc: "darcy-hf", chapter: "wsgv105" } },
  { id: 4, kind: "calc", q: "احسب الفقد في أنبوب بهازن-ويليامز: Q = 0.05 م³/ث و D = 250 مم و L = 1000 م ومعامل C = 120.",
    expect: { calc: "hw-hf", chapter: "wsgv105" } },
  { id: 5, kind: "calc", q: "بئر في وسط مسامي: الموصلية K = 10 م/يوم وفرق المنسوب Δh = 4 م وطول المسار L = 200 م ومساحة المقطع A = 50 م². ما التصرف بدارسي؟",
    expect: { calc: "gw-darcy", chapter: "gw-darcy" } },

  /* --- definitional --- */
  { id: 6, kind: "def", q: "ما الفرق بين الفواقد الحقيقية والفواقد الظاهرة في شبكة المياه؟", expect: { chapter: "dw-loss" } },
  { id: 7, kind: "def", q: "ما هو العمق الحرج في القنوات المفتوحة ولماذا يهم؟", expect: { chapter: "wsgv106" } },
  { id: 8, kind: "def", q: "ما هو عدد فرود وماذا يعني في القناة؟", expect: { chapter: "wsgv106" } },
  { id: 9, kind: "def", q: "كيف يعمل التناضح العكسي في تحلية المياه؟", expect: { chapter: ["dsvv201", "dsl-ro", "dsvv107"] } },

  /* --- not on the platform --- */
  { id: 10, kind: "outside", q: "كيف أبرمج متحكم Arduino لقياس منسوب الماء في خزان؟", expect: { mode: "none" } }
];

function pad(s, n) {
  s = String(s == null ? "" : s);
  while (s.length < n) s += " ";
  return s;
}

var pass = 0, fail = 0, lines = [];
lines.push("tutor self-test · index built " + sandbox.window.TUTOR_INDEX.built);
lines.push("chapters " + Tutor.data.meta.chapters + " · lessons " + Tutor.data.meta.lessons +
  " · examples " + Tutor.data.meta.examples + " · bank " + Tutor.data.meta.bank + " · library " + Tutor.data.meta.library);

QUESTIONS.forEach(function (item) {
  var res = Tutor.ask(item.q, { lang: "ar" });
  var row = { id: item.id, mode: res.mode };
  var ok = true, why = [];

  if (item.expect.mode) {
    ok = res.mode === item.expect.mode;
    if (!ok) why.push("mode " + res.mode + " ≠ " + item.expect.mode);
  }
  if (item.expect.chapter) {
    var got = res.chapter ? res.chapter.id : (res.best ? res.best.doc.ch.id : "-");
    var want = [].concat(item.expect.chapter);
    ok = ok && want.indexOf(got) !== -1;
    if (want.indexOf(got) === -1) why.push("chapter " + got + " not in " + want.join("/"));
  }
  if (item.expect.calc) {
    var gotCalc = res.calc ? res.calc.id : "-";
    ok = ok && gotCalc === item.expect.calc;
    if (gotCalc !== item.expect.calc) why.push("calc " + gotCalc + " ≠ " + item.expect.calc);
  }

  var calcLine = "";
  if (res.calc) {
    var vals = {};
    res.calc.fields.forEach(function (f) { if (res.calc.values[f.k] !== undefined) vals[f.k] = res.calc.values[f.k]; });
    var out = Tutor.compute(res.calc.id, vals);
    if (out && out.out) {
      calcLine = out.out.label + " = " + Tutor.fnum(out.out.value, 4) + " " + out.out.unit;
      if (!(out.out.value > 0) || !isFinite(out.out.value)) { ok = false; why.push("calc value not finite"); }
    } else {
      calcLine = "calc error " + (out && out.error);
      ok = false; why.push("calc did not run: " + (out && out.error));
    }
  }

  if (ok) pass++; else fail++;

  lines.push("");
  lines.push("[" + item.id + "] " + item.kind + " — " + (ok ? "PASS" : "FAIL"));
  lines.push("  Q: " + item.q);
  lines.push("  mode: " + res.mode +
    (res.mode === "answer"
      ? " · chapter " + res.chapter.ch + " «" + res.chapter.titleAr + "» · passage " + res.passage.p +
        " · score " + Tutor.fnum(res.score, 2) + " · coverage " + Math.round(res.cover * 100) + "%"
      : " · best score " + (res.best ? Tutor.fnum(res.best.score, 2) : "-") +
        " · best coverage " + (res.best ? Math.round(res.best.cover * 100) + "%" : "-")));
  if (res.mode === "answer") {
    var first = (res.answer[0] || {}).s || "";
    lines.push("  answer: " + first.slice(0, 190) + (first.length > 190 ? "…" : ""));
    lines.push("  equations: " + (res.formulas.length ? res.formulas.map(function (f) { return f.lines[0]; }).join(" | ") : "—"));
    lines.push("  worked example: " + (res.example ? res.example.title + " → " + res.example.href : "—"));
  } else {
    (res.nearest || []).forEach(function (n) {
      lines.push("  nearest: chapter " + n.chapter.ch + " «" + n.chapter.titleAr + "» score " + Tutor.fnum(n.score, 2));
    });
  }
  if (calcLine) lines.push("  computed: " + calcLine);
  if (!ok) {
    lines.push("  why: " + why.join("; "));
    (res.ranked || []).forEach(function (r) {
      lines.push("  ranked: " + r.id + " ch" + r.ch + " score " + Tutor.fnum(r.score, 1) + " cover " + Math.round(r.cover * 100) + "%");
    });
  }
});

/* ---- the six samples the page offers, run as written ---- */
lines.push("");
lines.push("the page's own sample questions");
var chipCalc = 0;
(Tutor.samples || []).forEach(function (s, i) {
  var r = Tutor.ask(s.ar, { lang: "ar" });
  var out = "no calculator";
  if (r.calc) {
    var v = {};
    r.calc.fields.forEach(function (f) { if (r.calc.values[f.k] !== undefined) v[f.k] = r.calc.values[f.k]; });
    var o = Tutor.compute(r.calc.id, v);
    out = r.calc.id + (o.out ? " → " + Tutor.fnum(o.out.value, 4) + " " + o.out.unit : " → " + o.error);
    if (o.out) chipCalc++;
  }
  lines.push("  [" + (i + 1) + "] " + r.mode + " · " + (r.chapter ? "ch" + r.chapter.ch : "-") + " · " + out);
});
if (chipCalc < 2) { fail++; lines.push("  FAIL: fewer than two samples reached a calculator"); } else pass++;

/* ---- the same equations, checked against the platform's own simulators ---- */
lines.push("");
lines.push("calculator cross-check against the platform's simulators");
var sim = Tutor.compute("darcy-hf", { Q: 0.03, D: 200, L: 500, eps: 0.25, nu: 1.004e-6, g: 9.81 });
/* sims/darcy-weisbach.html: Q 30 L/s, D 200 mm, L 500 m, eps 0.25 mm */
var g = 9.81, nu = 1.004e-6, D = 0.2, Q = 0.03, A = Math.PI * D * D / 4, V = Q / A, Re = V * D / nu;
var eps = 0.00025;
var f = 0.25 / Math.pow(Math.log10(eps / (3.7 * D) + 5.74 / Math.pow(Math.max(Re, 1e3), 0.9)), 2);
var hfSim = f * (500 / D) * V * V / (2 * g);
var hfMine = sim.out.value;
var diff = Math.abs(hfMine - hfSim) / hfSim;
lines.push("  darcy hf: tutor " + Tutor.fnum(hfMine, 4) + " m · sim formula " + Tutor.fnum(hfSim, 4) + " m · diff " + (diff * 100).toFixed(4) + "%");
if (diff > 1e-9) fail++; else pass++;

/* Hazen-Williams: the chapter's V = 0.849 C R^0.63 S^0.54 against the sim's 10.67 form */
var hw = Tutor.compute("hw-hf", { Q: 0.05, D: 250, L: 1000, C: 120 });
var D2 = 0.25, Q2 = 0.05;
var hSim = 10.67 * 1000 * Math.pow(Q2, 1.852) / (Math.pow(120, 1.852) * Math.pow(D2, 4.87));
var rel = Math.abs(hw.out.value - hSim) / hSim;
lines.push("  hazen-williams hf: tutor (chapter form) " + Tutor.fnum(hw.out.value, 3) + " m · sim form " + Tutor.fnum(hSim, 3) + " m · diff " + (rel * 100).toFixed(2) + "%");
if (rel > 0.05) fail++; else pass++;

/* Manning: independent check of the same numbers */
var man = Tutor.compute("manning-q", { b: 6, y: 1.2, z: 1.5, n: 0.025, S: 0.0004 });
var A3 = 6 * 1.2 + 1.5 * 1.2 * 1.2, P3 = 6 + 2 * 1.2 * Math.sqrt(1 + 2.25);
var Q3 = (1 / 0.025) * A3 * Math.pow(A3 / P3, 2 / 3) * Math.sqrt(0.0004);
lines.push("  manning Q: tutor " + Tutor.fnum(man.out.value, 4) + " m³/s · independent " + Tutor.fnum(Q3, 4) + " m³/s");
if (Math.abs(man.out.value - Q3) > 1e-9) fail++; else pass++;

/* Normal depth must reproduce the discharge it was solved for */
var nd = Tutor.compute("manning-y", { Q: 5, b: 4, z: 1, n: 0.02, S: 0.001 });
lines.push("  normal depth: y = " + Tutor.fnum(nd.out.value, 4) + " m · check Q = " + Tutor.fnum(nd.rows[nd.rows.length - 1].val, 4) + " m³/s (asked 5)");
if (Math.abs(nd.rows[nd.rows.length - 1].val - 5) > 1e-3) fail++; else pass++;

/* ---- the same question in the shapes a learner actually types ----
   Ten ways of asking the continuity question (symbols, plain words, Arabic-Indic
   digits, English, a student's own phrasing) and three for each of the other
   seven calculators. Each must reach its calculator and give the same number. */
lines.push("");
lines.push("the same questions in the shapes a learner types (10 phrasings of continuity, 3 of each other calculator)");

var PHRASES = [
  ["continuity", 4, "A1 = 0.5 م² و V1 = 2 م/ث و A2 = 0.25 م²، ما السرعة V2؟"],
  ["continuity", 4, "مقطع مساحته 0.5 م² بسرعة 2 م/ث يضيق إلى مقطع 0.25 م²، ما السرعة؟"],
  ["continuity", 4, "مقطع مساحته ٠٫٥ م² وسرعته ٢ م/ث يضيق إلى ٠٫٢٥ م²، ما السرعة الجديدة؟"],
  ["continuity", 4, "Water flows from a 0.5 m2 section at 2 m/s into a 0.25 m2 section. What is the velocity?"],
  ["continuity", 4, "عندي ماسورة بتضيق من 0.5 لـ 0.25 متر مربع والمياه جواها بسرعة 2 متر في الثانية، السرعة بعد التضييق كام؟"],
  ["continuity", 4, "الاستمرارية: مقطع 0.5 متر مربع سرعة 2 متر/ثانية ثم 0.25 متر مربع"],
  ["continuity", 4, "قناة تضيق من مقطع 0.5 م² إلى 0.25 م² والسرعة في الأول 2 م/ث. احسب السرعة في الثاني."],
  ["continuity", 4, "مساحة المقطع الأول 0.5 م²، السرعة الأولى 2 م/ث، مساحة المقطع الثاني 0.25 م². المطلوب السرعة الثانية."],
  ["continuity", 4, "A1=0.5, V1=2, A2=0.25 — find V2"],
  ["continuity", 4, "الماء يمر من مقطع مساحته 0.5 متر مربع بسرعة 2 متر في الثانية ثم يضيق إلى مقطع مساحته 0.25 متر مربع. ما سرعة الماء بعد التضييق؟"],

  ["manning-q", 7.0131, "قناة شبه منحرفة عرض قاعها 6 م وعمق الماء 1.2 م وميل الجوانب 1.5 ومعامل الخشونة 0.025 والميل 0.0004. ما التصرف؟"],
  ["manning-q", 7.0131, "b = 6 م، y = 1.2 م، z = 1.5، n = 0.025، S = 0.0004 — التصرف؟"],
  ["manning-q", 7.0131, "A trapezoidal channel: bed width 6 m, water depth 1.2 m, side slope 1.5, roughness 0.025, slope 0.0004. What is the discharge?"],

  ["manning-y", 0.8643, "ما العمق الطبيعي لقناة عرض قاعها 4 م وميل جوانبها 1 ومعامل خشونة 0.02 وميل 0.001 وهي تحمل تصرفًا 5 م³/ث؟"],
  ["manning-y", 0.8643, "normal depth: b = 4, z = 1, n = 0.02, S = 0.001, Q = 5 m3/s"],
  ["manning-y", 0.8643, "قناة عرضها 4 متر وميل جوانبها 1 وخشونتها 0.02 وميلها 0.001 تتصرف 5 متر مكعب في الثانية. ما العمق الطبيعي؟"],

  ["darcy-hf", 2.5777, "فقد الاحتكاك في أنبوب: التصرف 0.03 متر مكعب في الثانية، والقطر 200 مم، والطول 500 متر، والخشونة 0.25 مم. ما الفقد؟"],
  ["darcy-hf", 2.5777, "Q = 0.03, D = 200 mm, L = 500 m, ε = 0.25 mm — head loss?"],
  ["darcy-hf", 2.5777, "أنبوب قطره 200 مم وطوله 500 متر يمر به 0.03 متر مكعب في الثانية وخشونته المطلقة 0.25 مم. احسب فقد الاحتكاك."],

  ["hw-hf", 5.0227, "احسب الفقد في أنبوب بهازن-ويليامز: Q = 0.05 م³/ث و D = 250 مم و L = 1000 م ومعامل C = 120."],
  ["hw-hf", 5.0227, "فقد الضغط بطريقة هازن وليامز: التصرف 0.05 متر مكعب في الثانية، القطر 250 مم، الطول 1000 متر، معامل هازن 120."],
  ["hw-hf", 5.0227, "Hazen-Williams head loss: Q = 0.05 m3/s, D = 250 mm, L = 1000 m, C = 120"],

  ["jump", 1.0892, "قناة عرضها b = 5 م وعمقها قبل القفزة y1 = 0.4 م وسرعتها V1 = 4.46 م/ث. ما العمق المترافق؟"],
  ["jump", 1.0892, "قفزة مائية في قناة عرضها 5 م: العمق قبلها 0.4 م والسرعة قبلها 4.46 م/ث. ما العمق المترافق بعدها؟"],
  ["jump", 1.0892, "hydraulic jump: channel width 5 m, depth before the jump 0.4 m, velocity before 4.46 m/s. What is the sequent depth?"],

  ["seepage-pond", 0.001, "بركة مساحتها A_water = 200 م² ونقص منسوبها dh = 0.05 م في زمن dt = 2 يوم ومساحة الحوض A_w = 5000 م². ما معدل التسرب؟"],
  ["seepage-pond", 0.001, "تجربة حوض: مساحة سطح الماء 200 م²، الهبوط 0.05 م، الزمن 2 يوم، المساحة المبللة 5000 م². احسب معدل التسرب."],
  ["seepage-pond", 0.001, "pond seepage test: water surface 200 m2, drop 0.05 m, time 2 days, wetted area 5000 m2. What is the seepage rate?"],

  ["gw-darcy", 10, "بئر في وسط مسامي: الموصلية K = 10 م/يوم وفرق المنسوب Δh = 4 م وطول المسار L = 200 م ومساحة المقطع A = 50 م². ما التصرف بدارسي؟"],
  ["gw-darcy", 10, "طبقة مسامية موصليتها 10 متر في اليوم وفرق المنسوب 4 متر وطول المسار 200 متر ومساحة المقطع 50 متر مربع. ما التصرف بدارسي؟"],
  ["gw-darcy", 10, "Darcy flow: K = 10 m/day, Δh = 4 m, L = 200 m, A = 50 m2. What is the discharge?"]
];

var phrased = 0, phrasedBad = [];
PHRASES.forEach(function (c) {
  var r = Tutor.ask(c[2], { lang: "ar" });
  var got = null;
  if (r.calc && r.calc.ready) {
    var v = {};
    r.calc.fields.forEach(function (f) { if (r.calc.values[f.k] !== undefined) v[f.k] = r.calc.values[f.k]; });
    var o = Tutor.compute(r.calc.id, v);
    if (o && o.out) got = { id: r.calc.id, v: o.out.value };
  }
  var ok = got && got.id === c[0] && Math.abs(got.v - c[1]) / Math.abs(c[1]) < 0.02;
  if (ok) { phrased++; pass++; }
  else {
    fail++;
    phrasedBad.push("  FAIL " + c[0] + " " + c[1] + " → " + (got ? got.id + " " + Tutor.fnum(got.v, 4) : r.mode) + " · " + c[2]);
  }
});
lines.push("  " + phrased + " / " + PHRASES.length + " phrasings reached their calculator with the same result");
phrasedBad.forEach(function (l) { lines.push(l); });

lines.push("");
lines.push("result: " + pass + " pass, " + fail + " fail");
console.log(lines.join("\n"));
process.exit(fail ? 1 : 0);
