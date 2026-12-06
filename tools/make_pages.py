import os, re

ROOT = '/downloads/platform'
PAGES = {
    'start': ('ابدأ رحلتك', 'تحديد المستوى واختبار قصير يبدأ من عندك'),
    'courses': ('الكورسات', 'كل المقررات: تخصصات ومجلدات وفصول'),
    'lectures': ('المحاضرات', 'الدروس مرتبة، ومنها تبدأ أو تكمل من حيث توقفت'),
    'lab': ('المختبر التفاعلي', 'محاكاة هيدروليكية تُغيّر مدخلاتها وترى الأثر'),
    'bank': ('بنك الأسئلة', 'أسئلة حسب الموضوع والمستوى'),
    'exams': ('الامتحانات', 'اختبارات قصيرة وامتحانات تجريبية'),
    'projects': ('المشروعات', 'حالات هندسية وقرارات مكتوبة'),
    'ask': ('اسأل المهندس', 'سؤال وجواب بين المتعلمين، قراءة فقط'),
    'dashboard': ('لوحة الطالب', 'ما أنجزته، ونقاط ضعفك، وما التالي'),
    'admin': ('الإدارة', 'إدارة محلية للدروس والأسئلة والطلاب'),
    'level': ('المستوى', 'فصول المستوى وامتحانه وحد النجاح'),
    'player': ('مشغّل الدروس', 'درس واحد في المرة، بملاحظات وعلامات مرجعية ومتابعة'),
}

shell = open(os.path.join(ROOT, 'approach.html')).read()
scripts = re.search(r'(<script src="data/brand\.js"></script>.*?<script>App\.boot\(\);)', shell, re.S).group(1)
if 'data/levels.js' not in scripts:
    scripts = scripts.replace('<script src="data/brand.js"></script>',
                              '<script src="data/brand.js"></script>\n<script src="data/levels.js"></script>')
if 'data/spine.js' not in scripts:
    scripts = scripts.replace('<script src="data/levels.js"></script>',
                              '<script src="data/levels.js"></script>\n<script src="data/spine.js"></script>')
if 'pages-site.js' not in scripts:
    scripts = scripts.replace('<script src="assets/js/pages-learn.js"></script>',
                              '<script src="assets/js/pages-learn.js"></script>\n<script src="assets/js/pages-site.js"></script>')

tpl = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | رافد</title>
<meta name="description" content="{desc}">
<meta name="color-scheme" content="light">
<link rel="stylesheet" href="assets/css/style.css">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
</head>
<body data-page="{key}" data-nav="{key}">
<main id="main"></main>
{scripts}</script>
</body>
</html>
'''

for key, (title, desc) in PAGES.items():
    open(os.path.join(ROOT, key + '.html'), 'w').write(
        tpl.format(key=key, title=title, desc=desc, scripts=scripts))
print('pages written:', len(PAGES))

# every existing page also gets levels.js and the spine files
for f in os.listdir(ROOT):
    if not f.endswith('.html'):
        continue
    path = os.path.join(ROOT, f)
    h = open(path).read()
    if 'data/levels.js' not in h and 'data/brand.js' in h:
        h = h.replace('<script src="data/brand.js"></script>',
                      '<script src="data/brand.js"></script>\n<script src="data/levels.js"></script>')
        open(path, 'w').write(h)
    h = open(path).read()
    if 'data/spine.js' not in h and 'data/levels.js' in h:
        h = h.replace('<script src="data/levels.js"></script>',
                      '<script src="data/levels.js"></script>\n<script src="data/spine.js"></script>')
        open(path, 'w').write(h)
    h = open(path).read()
    if 'assets/js/player.js' not in h and 'assets/js/spine.js' in h:
        h = h.replace('<script src="assets/js/spine.js"></script>',
                      '<script src="assets/js/spine.js"></script>\n<script src="assets/js/player.js"></script>')
        open(path, 'w').write(h)
    h = open(path).read()
    if 'assets/js/spine.js' not in h and 'assets/js/pages-site.js' in h:
        h = h.replace('<script src="assets/js/pages-site.js"></script>',
                      '<script src="assets/js/pages-site.js"></script>\n<script src="assets/js/spine.js"></script>')
        open(path, 'w').write(h)
print('spine files wired into pages')
