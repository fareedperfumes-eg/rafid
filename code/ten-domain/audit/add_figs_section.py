p = '/tmp/build/g0/ch18.py'
s = open(p, encoding='utf-8').read()
if 'figs.json' in s:
    print('already')
else:
    block = '''

H2("c18-2", "أ-2", "قائمة الأشكال")
FIGS = load('/tmp/build/g0/figs.json', [])
if FIGS:
    P("خمسة أشكال في المجلد. الصفحة المذكورة هي الصفحة التي طُبع عليها الشكل في هذا البناء، لا في بناء سابق.")
    T(["الشكل", "الصفحة"], [[f['caption'], str(f['page'])] for f in FIGS], w=["85%", "15%"])
else:
    P("ملف قائمة الأشكال غير موجود في هذا البناء، فالقائمة لا تُعرض. وهذا نقص يُقال ولا يُخفى.")
'''
    open(p, 'w', encoding='utf-8').write(s + block)
    print('figures list section added to ch18')
