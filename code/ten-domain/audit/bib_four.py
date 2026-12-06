p = '/tmp/build/g0/ch18.py'
s = open(p, encoding='utf-8').read()
i = s.index('H2("c18-6"')
head = s[:i]
new = '''H2("c18-6", "أ-6", "الببليوغرافيا بأربعة أقسام")


def bucket(kind):
    k = kind or ""
    if "كود" in k or "قيم تنفيذية" in k or "منشور فني" in k:
        return 1
    if "بحث" in k or "منشور" in k or "منشورة" in k or "تجريبية" in k:
        return 2
    if "كتاب" in k or "مرجع عربي" in k or "مراجع متخصصة" in k:
        return 3
    return 4


NAMES = {1: "معايير وأكواد ومنشورات فنية",
         2: "أبحاث وعلاقات منشورة",
         3: "كتب ومراجع (غير رسمية حيث يُقال ذلك)",
         4: "مبادئ وبيانات وممارسة هندسية"}
_B = {1: [], 2: [], 3: [], 4: []}
for code, claim, kind, note, fname in REG:
    _B[bucket(kind)].append(code)
P("الرموز في السجل مصنّفة هنا بحسب نوع المصدر، لا بحسب أهميته. والتصنيف مقصود: القارئ يحتاج أن يعرف، قبل أن يثق برقم، هل جاء من معيار رسمي أم من بحث منشور أم من كتاب غير رسمي أم من ممارسة.")
for b in (1, 2, 3, 4):
    P("<b>%s:</b> %d رمزاً — %s." % (NAMES[b], len(_B[b]), "، ".join(sorted(_B[b])) if _B[b] else "لا رمز في هذا القسم بعد"))
P("الاستشهاد الكامل (المؤلف، العنوان، الطبعة، السنة، المعرّف الرقمي) يُضاف للرمز عند قراءته في نسخة بين يديّ. وما لم يُقرأ يبقى بالرمز وبنوع المصدر فقط، ولا يُكتب له عنوان من الذاكرة.")
'''
open(p, 'w', encoding='utf-8').write(head + new)
print('bibliography regrouped into four sections')
