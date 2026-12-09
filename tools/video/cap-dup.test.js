// اختبار بوابة الكابشن (CAP_DUP): الكابشن يتشال لو ≥٣ كلمات و≥٦٠٪ منها في نص الكارت.
// المصدر الحقيقي: _capDup في gen/tpl_head.py + _ndWords/_nearDup في layout.js (الاتنين بيتنفذوا في الـhtml).
const fs = require('fs'), path = require('path');
function grab(file, name) {
  const s = fs.readFileSync(path.join(__dirname, file), 'utf8');
  const st = s.indexOf('function ' + name + '(');
  if (st < 0) return null;
  let d = 0, j = s.indexOf('{', st), k = j;
  for (; k < s.length; k++) { const c = s[k]; if (c === '{') d++; else if (c === '}') { d--; if (!d) { k++; break; } } }
  return s.slice(st, k);
}
const laySrc = fs.readFileSync(path.join(__dirname, 'layout.js'), 'utf8');
const stopLine = (laySrc.match(/^const _NDSTOP = .*;$/m) || [''])[0];
const parts = [stopLine + '\n' + grab('layout.js', '_ndWords'), grab('layout.js', '_nearDup')];
const cap = grab('gen/tpl_head.py', '_capDup');
if (!parts[0] || !parts[1]) { console.error('FAIL: _ndWords/_nearDup مش موجودين في layout.js'); process.exit(1); }
if (!cap) { console.error('FAIL: _capDup مش موجودة في gen/tpl_head.py — بوابة الكابشن لسه حرفية'); process.exit(1); }
const capDup = new Function(parts[0] + '\n' + parts[1] + '\n' + cap + '\nreturn _capDup;')();

let bad = 0;
function t(name, got, want) {
  const ok = got === want;
  if (!ok) bad++;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + (ok ? '' : '  got=' + got + ' want=' + want));
}
const CT6 = 'بعد 16 سنة من الشغل الحصيلة 2570 ميل تبطين على أنواع مختلفة مش نوع واحد';
const CT5 = '4 مسارات مع بعض';
const TITLE = 'التبطين مش كسوة: قرار بيبدأ من مية ضايعة';

t('كابشن مكرر حرفياً (≥٦٠٪) م١٢-ستايل', capDup('بعد 16 سنة: 2570 ميل', CT6, TITLE), true);
t('كابشن بصياغة تانية ٦٧٪ (م٥)', capDup('أربع مسارات مع بعض', CT5, TITLE), true);
t('كابشن جوّه نص الكارت حرفياً', capDup('2570 ميل تبطين', CT6, TITLE), true);
t('كابشن مختلف (٣٣٪) يفضل', capDup('مسارات أنواع مختلفة', CT5, TITLE), false);
t('كابشن كلمتين بس يفضل (<٣)', capDup('مسارات بعض', CT5, TITLE), false);
t('كابشن = عنوان الحلقة يتشال', capDup(TITLE, 'حاجة تانية', TITLE), true);
t('كابشن فاضي يتشال', capDup('', CT6, TITLE), true);
t('كابشن مالوش علاقة يفضل', capDup('خمس حاجات تانية خالص', CT5, TITLE), false);
console.log(bad ? 'FAILED: ' + bad : 'ALL PASS');
process.exit(bad ? 1 : 0);
