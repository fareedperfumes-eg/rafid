p = '/tmp/build/g0/ch18.py'
s = open(p, encoding='utf-8').read()
if 'c18-4' in s:
    print('already')
else:
    block = '''

H2("c18-4", "أ-4", "الفهرس")
IDX = load('/tmp/build/g0/index.json', [])
if IDX:
    P("الفهرس التالي مبني على نص هذا البناء: كل رقم صفحة هنا هو صفحة طُبع فيها المصطلح فعلاً. استُثنيت صفحات المحتويات والملحق نفسه، لأن ذكر المصطلح فيها ليس إحالة عليه. "
      "المصطلحات المدرجة %d، وإجمالي الإحالات %d." % (len(IDX), sum(len(o['pages']) for o in IDX)))
    T(["المصطلح", "الصفحات"], [[o['term'], '، '.join(str(x) for x in o['pages'])] for o in IDX],
      cls="figlist", w=["30%", "70%"])
else:
    P("ملف الفهرس غير موجود في هذا البناء، فالفهرس لا يُعرض. وهذا نقص يُقال ولا يُخفى.")
'''
    open(p, 'w', encoding='utf-8').write(s + block)
    print('index section added')
