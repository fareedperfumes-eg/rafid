// iso-wrap.test.js — عزل الأرقام والنص اللاتيني في engine.js (isoWrap)
// القاعدة اللي بيتحرس عليها: الرن المعزول ما يخلصش بعلامة ترقيم.
// «1.54.» كانت بتتعزل كلها، فالنقطة بتظهر على يمين الرقم بدل ما تقفل الجملة.
// التشغيل: node tools/video/iso-wrap.test.js   (exit 0 = كله عدّى)
const fs = require('fs'), path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8');
const g = {};
(new Function('global', src + ';global.isoWrap=isoWrap;'))(g);
const isoWrap = g.isoWrap;

const LRI = '\u2066', PDI = '\u2069';
const PUNCT = /[.,:؛،+\/\u2013\u2212-]$/;

// الحالات: [النص, وصف]
const CASES = [
  ['لأس 1.54. ولو العمق أكبر من 0.14', 'نقطة آخر الجملة بعد رقم عشري'],
  ['1.54.', 'رقم ونقطة لوحده'],
  ['0.3048,', 'فاصلة بعد رقم'],
  ['1.54', 'رقم عشري سليم'],
  ['ص 7 إلى 19', 'أرقام في جملة عربية'],
  ['مادة 75 «USBR Linings for Irrigation Canals» — الفصل I', 'نص لاتيني بين تنصيص'],
  ['العمق 0.14 م والمسافة 12.5 كم', 'أرقام بوحدات'],
  ['التكلفة 2,570 ميل ونسبة 4.7%', 'أرقام بفواصل ونسبة'],
  // الحالات اللي بتفشل قبل الإصلاح: وجود حرف لاتيني في نفس السطر بيرمي الرن على LAT
  ['النسبة 1.54. والمرجع (USBR)', 'نقطة بعد رقم عشري + لاتيني في نفس السطر'],
  ['عند 0.3048, في USBR', 'فاصلة بعد رقم + لاتيني في نفس السطر'],
  ['لأس 1.54. ولو (USBR)', 'نقطة بعد رقم + لاتيني في نفس السطر'],
  ['USBR 1.54. الفصل I', 'لاتيني في أول السطر ونقطة بعد رقم'],
];

function isolates(s) {
  const out = [];
  let i = 0;
  while ((i = s.indexOf(LRI, i)) >= 0) {
    const j = s.indexOf(PDI, i + 1);
    if (j < 0) { out.push(null); break; }   // قوس مفتوح من غير قفل
    out.push(s.slice(i + 1, j));
    i = j + 1;
  }
  return out;
}

function run() {
  const fails = [];
  for (const [s, why] of CASES) {
    const r = isoWrap(s);
    // ١) توازن الأقواس
    const nL = (r.match(new RegExp(LRI, 'g')) || []).length;
    const nP = (r.match(new RegExp(PDI, 'g')) || []).length;
    if (nL !== nP) fails.push(why + ' — LRI/PDI مش متوازنين: ' + nL + '/' + nP + ' ← ' + JSON.stringify(r));
    // ٢) مفيش رن معزول بيخلص بعلامة ترقيم
    for (const t of isolates(r)) {
      if (t === null) { fails.push(why + ' — قوس من غير قفل ← ' + JSON.stringify(r)); continue; }
      if (PUNCT.test(t)) fails.push(why + ' — رن معزول بيخلص بترقيم: ' + JSON.stringify(t) + ' ← ' + JSON.stringify(r));
    }
    // ٣) مفيش علامة ترقيم ضاعت أو اتكررت
    const strip = x => x.split(LRI).join('').split(PDI).join('');
    if (strip(r) !== s) fails.push(why + ' — النص اتغيّر غير العزل: ' + JSON.stringify(strip(r)) + ' ≠ ' + JSON.stringify(s));
  }
  // ٤) الحالة اللي اتقاست في ir-s1-e8 بالحرف
  const t = isoWrap('× العمق مرفوع لأس 1.54. ولو العمق أكبر من 0.14');
  if (!t.includes(LRI + '1.54' + PDI)) fails.push('ir-s1-e8 — «1.54» مش معزولة لوحدها ← ' + JSON.stringify(t));
  if (t.includes(LRI + '1.54.' + PDI)) fails.push('ir-s1-e8 — النقطة داخلة في العزل ← ' + JSON.stringify(t));
  return fails;
}

module.exports = { runIsoTests: run };

if (require.main === module) {
  const fails = run();
  fails.forEach(f => console.log('FAIL  ' + f));
  console.log(fails.length ? fails.length + ' FAILED من ' + (CASES.length + 1) + ' حالة' : 'ALL PASS (' + (CASES.length + 1) + ' حالة)');
  process.exit(fails.length ? 1 : 0);
}
