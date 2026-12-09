// qa-numbers.test.js — regression cases for tools/numbers.js
// Run: node tools/qa-numbers.test.js   (exit 0 = all pass)
// أو: const {runNumberTests}=require('./qa-numbers.test.js') من qa.js — بيرجع مصفوفة الفشل
const { wordsToNumbers, voNumbers } = require('./numbers.js');

const CASES = [
  ['مية تلاتة وستين', 163], ['تلات مية وخمسة وعشرين', 325], ['خمس مية اتنين وتلاتين', 532],
  ['خمسمية اتنين وتلاتين', 532], ['مية وتمانين', 180], ['مية وعشرين', 120],
  ['مية ألف', 100000], ['تمان مية ألف', 800000], ['تلاتمية', 300], ['تمنمية', 800],
  ['ستماية', 600], ['سبعماية', 700],
  ['خمسة عشر فاصلة صفر أربعة واحد', 15.041], ['ألفين وستماية', 2600],
  ['واحد فاصلة ستة وخمسين', 1.56], ['صفر فاصلة أربعة مية وخمسة وعشرين', 0.425],
  ['أربعة فاصلة ستة وسبعين', 4.76], ['فقده فاصلة تمانية وخمسين', 0.58],
  ['خمسة ونص', 5.5],
  ['قدم وردم', null], ['نص بنود', null], ['مية', null],
];

function runNumberTests() {
  const fails = [];
  for (const [s, exp] of CASES) {
    const got = wordsToNumbers(s);
    const ok = exp === null ? got.length === 0 : got.includes(exp);
    if (!ok) fails.push(JSON.stringify(s) + ' → ' + JSON.stringify(got) + ' (المتوقع ' + exp + ')');
  }
  const sent = wordsToNumbers('وبحلول 2100 الأرقام أكبر: مية تلاتة وستين، وتلات مية وخمسة وعشرين، وخمس مية اتنين وتلاتين.');
  if (JSON.stringify(sent) !== JSON.stringify([163, 325, 532])) fails.push('جملة words → ' + JSON.stringify(sent));
  const sentVo = [...voNumbers('وبحلول 2100 الأرقام أكبر: مية تلاتة وستين، وتلات مية وخمسة وعشرين، وخمس مية اتنين وتلاتين.').spoken];
  if (JSON.stringify(sentVo) !== JSON.stringify([2100, 163, 325, 532])) fails.push('جملة vo → ' + JSON.stringify(sentVo));
  if (JSON.stringify(wordsToNumbers('خمسين وأربعين')) !== JSON.stringify([50, 40])) fails.push('قايمة أرقام');
  // VO_CASES: أرقام منطوقة — لازم تتطابق بالحرف (t6 · 2026-12-09)
  for (const [vo, exp] of [
    ['مية وتنين وسبعين', [172]],
    ['خمسة وخمسين ونص', [55.5]],
    ['اتنين وتسعين ونص', [92.5]],
    ['مليونين ونص', [2500000]],
    ['تلاتة من عشرة وخمسة من عشرة', [0.3, 0.5]],
    ['خمسة عشر من المية', [0.15]],
    ['عشرين من الألف', [0.02]],
    ['سبعتاشر ونص من الألف', [0.0175]],
    ['نص البحث', []],
    ['نص متر', [0.5]],
  ]) {
    const got = [...voNumbers(vo).spoken].sort((a, b) => a - b);
    const want = exp.slice().sort((a, b) => a - b);
    if (JSON.stringify(got) !== JSON.stringify(want)) fails.push('vo «' + vo + '» → ' + JSON.stringify(got) + ' (المتوقع ' + JSON.stringify(want) + ')');
  }
  for (const [s, exp] of [['2400', 2400], ['0.0422', 0.0422]]) {
    const got = [...voNumbers(s).spoken];
    if (!got.includes(exp)) fails.push('vo ' + s + ' → ' + JSON.stringify(got));
  }
  return fails;
}

module.exports = { runNumberTests };

// QA_GUARD: بيتشغّل كسكربت بس — require() من qa.js ميقفلش العملية
if (require.main === module) {
  const fails = runNumberTests();
  fails.forEach(f => console.log('FAIL  ' + f));
  console.log(fails.length ? fails.length + ' FAILED' : 'ALL PASS');
  process.exit(fails.length ? 1 : 0);
}
