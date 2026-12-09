// qa-numbers.test.js — regression cases for tools/numbers.js
// Run: node tools/qa-numbers.test.js   (exit 0 = all pass)
const { wordsToNumbers, voNumbers } = require('./numbers.js');
const cases = [
  ['مية تلاتة وستين', 163], ['تلات مية وخمسة وعشرين', 325], ['خمس مية اتنين وتلاتين', 532],
  ['خمسمية اتنين وتلاتين', 532], ['مية وتمانين', 180], ['مية وعشرين', 120],
  ['مية ألف', 100000], ['تمان مية ألف', 800000], ['تلاتمية', 300], ['تمنمية', 800],
  ['خمسة عشر فاصلة صفر أربعة واحد', 15.041], ['ألفين وستماية', 2600], ['ستماية', 600],
  ['سبعماية', 700], ['واحد فاصلة ستة وخمسين', 1.56],
  ['صفر فاصلة أربعة مية وخمسة وعشرين', 0.425], ['أربعة فاصلة ستة وسبعين', 4.76],
  ['فقده فاصلة تمانية وخمسين', 0.58], ['خمسة عشر فاصلة صفر أربعة واحد', 15.041],
  ['خمسة ونص', 5.5], ['قدم وردم', null], ['نص بنود', null], ['مية', null],
];
let bad = 0;
for (const [s, exp] of cases) {
  const got = wordsToNumbers(s);
  const ok = exp === null ? got.length === 0 : got.includes(exp);
  if (!ok) bad++;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + JSON.stringify(s) + ' -> ' + JSON.stringify(got));
}
// جملة حقيقية من co-s1/e15: تلات أرقام مركبة في جملة واحدة
const sent = wordsToNumbers('وبحلول 2100 الأرقام أكبر: مية تلاتة وستين، وتلات مية وخمسة وعشرين، وخمس مية اتنين وتلاتين.');
if (JSON.stringify(sent) !== JSON.stringify([163, 325, 532])) { bad++; console.log('FAIL  sentence -> ' + JSON.stringify(sent)); }
else console.log('PASS  sentence (words) -> [163,325,532]');
const sentVo = [...voNumbers('وبحلول 2100 الأرقام أكبر: مية تلاتة وستين، وتلات مية وخمسة وعشرين، وخمس مية اتنين وتلاتين.').spoken];
if (JSON.stringify(sentVo) !== JSON.stringify([2100, 163, 325, 532])) { bad++; console.log('FAIL  sentence (vo) -> ' + JSON.stringify(sentVo)); }
else console.log('PASS  sentence (vo) -> [2100,163,325,532]');
// قايمة أرقام مستقلة مش رقم واحد
if (JSON.stringify(wordsToNumbers('خمسين وأربعين')) !== JSON.stringify([50, 40])) { bad++; console.log('FAIL  list'); }
else console.log('PASS  list -> [50,40]');
for (const [s, exp] of [['2400', 2400], ['0.0422', 0.0422]]) {
  const got = [...voNumbers(s).spoken];
  if (!got.includes(exp)) { bad++; console.log('FAIL  vo ' + s + ' -> ' + JSON.stringify(got)); }
  else console.log('PASS  vo ' + s + ' -> ' + JSON.stringify(got));
}
console.log(bad ? bad + ' FAILED' : 'ALL PASS');
process.exit(bad ? 1 : 0);
