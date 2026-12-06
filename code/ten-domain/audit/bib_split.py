# -*- coding: utf-8 -*-
"""Rewrite G0 appendix أ-6 as two sections: what I read, and what I have not read.

Main's decision: 46 codes with no author and no title are not a bibliography.
Section 1 carries full references for sources actually read; section 2 lists the
rest as research debts, code and kind only, with no title written from memory.
"""
import io

NEW = '''H2("c18-6", "أ-6", "الببليوغرافيا: ما قرأته وما لم أقرأه")

READ = ["S-102", "S-111", "S-114"]

P("قائمة رموز ليست ببليوغرافيا: القارئ لا يستطيع أن يتحقق من رمز. فالصفحة مقسومة قسمين صريحين: ما قرأته فعلاً بمرجعه الكامل، وما لم أقرأه وهو مسجّل دَيناً بحثياً لا مرجعاً. والقسم الثاني أطول، وهذا هو الوضع الحقيقي لا خلل في الترتيب.")

P("<b>1. مصادر قرأتها</b>")

T(["المعرّف", "المرجع الكامل", "ما قرأته منه", "أين يُستخدم"], [
 ["S-102",
  "<bdi>Alemu, H.; Kaptué, A.; Senay, G.; Wimberly, M.; Henebry, G. (2015). Evapotranspiration in the Nile Basin: Identifying Dynamics and Drivers, 2002-2011. Water, 7(9), 4914-4931. DOI: 10.3390/w7094914</bdi>",
  "النص الكامل، نسخة مفتوحة برخصة CC BY",
  "اتجاهات التبخر ومناحيها في حوض النيل"],
 ["S-111",
  "ميكانيكا الموائع، د. عصام محمد عبد الماجد وآخرون، الدار السودانية للكتب، الطبعة الثانية 2001 (نسخة ممسوحة في مكتبة العمل)",
  "المقدمة والفهرس وقائمة الرموز والمصطلحات، لا المتن",
  "مقابلة المصطلحات في 6.9، ولا قيمة تصميمية منه"],
 ["S-114",
  "شبكات الري والصرف: التخطيط والتصميم الهندسي لشبكات الري والصرف (نسخة ممسوحة من prof-eng.net، 387 صفحة؛ وفهرس المكتبة لا يذكر لها مؤلفاً ولا سنة)",
  "قسم 7.5 بالاستخراج الآلي من نسخة ممسوحة",
  "الممارسة والمصطلح في 7.5، ولا قيمة تصميمية منه"],
], w=["10%", "44%", "24%", "22%"])

P("ثلاثة مصادر قُرئت من ستة وأربعين رمزاً. واثنان منها كتابان غير رسميين، ويُقال ذلك عند كل استخدام لا هنا فقط. ولا يُنسب إلى أي منها رقم تصميمي في هذا المجلد؛ ما يُنقل منها مصطلح أو وصف ممارسة.")

P("<b>2. مصادر لم تُقرأ (ديون بحثية)</b>")

P("الرموز التالية مسجّلة بنوع مصدرها فقط: بلا مؤلف ولا عنوان ولا سنة، لأن كتابة عنوان من الذاكرة أسوأ من الفراغ. وكل واحد منها دَين بحثي لا مرجع: يُقرأ في نسخة بين يديّ، ثم يُنقل إلى القسم الأول بمرجعه الكامل. والكود المصري (S-133) نسخته المصورة في مكتبة العمل، ولم يُقرأ منه بند واحد بعد، ولذلك لا يُذكر رقم بند منه في هذا المجلد.")


def bucket(kind):
    k = kind or ""
    if "مبدأ" in k:
        return 4
    if "كود" in k or "قيم تنفيذية" in k or "منشور فني" in k:
        return 1
    if "بحث" in k or "منشور" in k or "منشورة" in k or "تجريبية" in k:
        return 2
    if "كتاب" in k or "مرجع عربي" in k or "مراجع متخصصة" in k:
        return 3
    return 4


NAMES = {1: "معايير وأكواد ومنشورات فنية",
         2: "أبحاث وعلاقات منشورة",
         3: "كتب ومراجع غير رسمية",
         4: "مبادئ وبيانات وممارسة هندسية"}
_B = {1: [], 2: [], 3: [], 4: []}
_rows = 0
for code, claim, kind, note, fname in REG:
    _rows += 1
    if code in READ:
        continue
    if code not in _B[bucket(kind)]:
        _B[bucket(kind)].append(code)
_all = sorted({r[0] for r in REG})
_seen = sorted(c for b in (1, 2, 3, 4) for c in _B[b])
if set(_seen) & set(READ):
    raise SystemExit("a code is listed as read and as unread at once")
if sorted(_seen + READ) != _all:
    raise SystemExit("bibliography lost or duplicated a code: %d unread + %d read vs %d in register"
                     % (len(_seen), len(READ), len(_all)))
if len(_seen) + len(READ) != len(_all):
    raise SystemExit("count mismatch")

for b in (1, 2, 3, 4):
    P("<b>%s:</b> %d رمزاً — %s." % (NAMES[b], len(_B[b]), "، ".join(sorted(_B[b])) if _B[b] else "لا رمز في هذا القسم بعد"))

P("والحساب: %d قرئت + %d لم تُقرأ = %d رمزاً، وهو عدد الرموز في السجل، مقابل %d صفاً فيه، لأن رمزاً واحداً (S-103) يسند جملتين في فصلين." % (len(READ), len(_seen), len(_all), _rows))

P("الاستشهاد الكامل (المؤلف، العنوان، الطبعة، السنة، الصفحات، المعرّف الرقمي) يُكتب للرمز حين تُقرأ نسخته، ويُنقل عندها إلى القسم الأول. ولا يُكتب له عنوان قبل ذلك.")
'''

p = '/tmp/build/g0/ch18.py'
src = io.open(p, encoding='utf-8').read()
i = src.index('H2("c18-6"')
io.open(p, 'w', encoding='utf-8').write(src[:i] + NEW)
print('rewritten: dropped %d chars, wrote %d' % (len(src) - i, len(NEW)))
