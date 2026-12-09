// qa-numbers.test.js — regression cases for tools/numbers.js
// Run: node tools/qa-numbers.test.js   (exit 0 = all pass)
const { wordsToNumbers, voNumbers } = require('./numbers.js');
const cases = [
  ['تلات مية وخمسة وعشرين', 325], ['خمسمية اتنين وتلاتين', 532], ['تمان مية ألف', 800000],
  ['خمس مية', 500], ['تلاتمية', 300], ['تمنمية', 800], ['مية ألف', 100000], ['مية وعشرين', 120],
  ['خمسة ونص سنتيمتر', 5.5], ['خمسة ونص', 5.5],
  ['قدم وردم', null], ['نص بنود', null], ['مية', null],
];
let bad = 0;
for (const [s, exp] of cases) {
  const got = wordsToNumbers(s);
  const ok = exp === null ? got.length === 0 : got.includes(exp);
  if (!ok) bad++;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + JSON.stringify(s) + ' -> ' + JSON.stringify(got) + (exp === null ? '  (expect none)' : '  (expect ' + exp + ')'));
}
for (const [s, exp] of [['2400', 2400], ['0.0422', 0.0422]]) {
  const got = [...voNumbers(s).spoken];
  const ok = got.includes(exp);
  if (!ok) bad++;
  console.log((ok ? 'PASS' : 'FAIL') + '  vo ' + s + ' -> ' + JSON.stringify(got));
}
console.log(bad ? bad + ' FAILED' : 'ALL PASS (' + (cases.length + 2) + ' cases)');
process.exit(bad ? 1 : 0);
