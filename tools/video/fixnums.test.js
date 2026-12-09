// اختبار دالة fixNums — عزل الرن اللاتيني داخل سطر عربي (المصدر: gen/tpl_head.py)
// القاعدة: النقطة/الفاصلة اللي في آخر الرن تفضل برّه العزل، عشان تاخد اتجاه السطر العربي
// وتقع في آخر السطر بدل ما تلزق في العربي.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'gen', 'tpl_head.py'), 'utf8');
const start = src.indexOf('function fixNums(s){');
if (start < 0) { console.error('FAIL: fixNums مش موجودة في gen/tpl_head.py'); process.exit(1); }
let d = 0, j = src.indexOf('{', start), k = j;
for (; k < src.length; k++) {
  const c = src[k];
  if (c === '{') d++;
  else if (c === '}') { d--; if (!d) { k++; break; } }
}
const body = src.slice(j, k);
const fixNums = new Function('s', body.slice(1, -1));

const L = '\u2066', P = '\u2069';
let bad = 0;
function t(name, got, want) {
  const ok = got === want;
  if (!ok) bad++;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name);
  if (!ok) { console.log('   got : ' + JSON.stringify(got)); console.log('   want: ' + JSON.stringify(want)); }
}

// ١. الرقم العشري: النقطة جوّه العزل (ما تتغيرش)
t('1.54', fixNums('1.54'), L + '1.54' + P);
t('§1.3.3', fixNums('§1.3.3'), '§' + L + '1.3.3' + P);
t('1,250.75', fixNums('1,250.75'), L + '1,250.75' + P);
// ٢. رن لاتيني آخره نقطة: النقطة برّه
t('هنستخدم BIM.', fixNums('هنستخدم BIM.'), 'هنستخدم ' + L + 'BIM' + P + '.');
t('Sherman سنة 1932.', fixNums('Sherman سنة 1932.'), L + 'Sherman' + P + ' سنة ' + L + '1932' + P + '.');
t('Dally and Pope.', fixNums('Dally and Pope.'), L + 'Dally and Pope' + P + '.');
t('K_n.', fixNums('K_n.'), L + 'K_n' + P + '.');
// ٣. باقي علامات آخر الرن
t('PMF,', fixNums('PMF,'), L + 'PMF' + P + ',');
t('least squares:', fixNums('least squares:'), L + 'least squares' + P + ':');
t('HTML؛', fixNums('HTML؛'), L + 'HTML' + P + '؛');
// ٤. نقطة في النص العادي بين رقمين: ما تتشالش
t('2.5 × 3.1', fixNums('2.5 × 3.1'), L + '2.5 × 3.1' + P);
// ٥. توازن العزل في عيّنة
const sample = 'النسبة 1.54 م³/ث وBIM. وSherman سنة 1932. وPMF,';
const s2 = fixNums(sample);
const nl = (s2.match(/\u2066/g) || []).length, np = (s2.match(/\u2069/g) || []).length;
t('توازن LRI/PDI', String(nl) + '/' + String(np), String(nl) + '/' + String(nl));
if (nl !== np) bad++;
console.log(bad ? 'FAILED: ' + bad : 'ALL PASS');
process.exit(bad ? 1 : 0);
