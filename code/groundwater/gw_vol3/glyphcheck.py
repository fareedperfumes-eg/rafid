"""فحص المحارف الأجنبية وموضع علامة النسبة في نسخة مبنية."""
import re, sys, glob, pymupdf

BAD = {'\u06a9': 'U+06A9 ک', '\u06cc': 'U+06CC ی', '\u06c1': 'U+06C1 ہ',
       '\u06d2': 'U+06D2 ے', '\u06c3': 'U+06C3', '\u06d5': 'U+06D5', '\u06ba': 'U+06BA'}

def scan_pdf(path):
    d = pymupdf.open(path)
    bad, pct = [], []
    for i, p in enumerate(d, 1):
        t = p.get_text()
        for ch, name in BAD.items():
            if ch in t:
                bad.append((i, name))
        flat = t.replace('\n', ' ')
        for m in re.finditer(r'.{0,4}%', flat):
            if not re.search(r'[0-9\u0660-\u0669]\s*%$', m.group(0)):
                pct.append((i, m.group(0)))
    return d.page_count, bad, pct

def scan_src(patterns):
    hits, mixed = [], []
    for f in patterns:
        s = open(f, encoding='utf-8').read()
        for ch, name in BAD.items():
            if ch in s:
                hits.append((f, name, s.count(ch)))
        for ln in s.split('\n'):
            if re.search(r'[\u0660-\u0669]', ln) and re.search(r'[0-9]', ln) and re.search(r'[\u0600-\u06ff]', ln):
                mixed.append((f, ln.strip()[:80]))
    return hits, mixed

if __name__ == '__main__':
    pdf = sys.argv[1] if len(sys.argv) > 1 else 'vol2_draft.pdf'
    pages, bad, pct = scan_pdf(pdf)
    hits, mixed = scan_src(sorted(glob.glob('ch*.py')) + ['back.py', 'main.py'] + sorted(glob.glob('vol*.html')))
    print('pages', pages)
    print('bad code points in PDF:', bad if bad else 'none')
    print('bad code points in sources:', hits if hits else 'none')
    print('mixed digit lines in sources:', len(mixed))
    print('percent contexts without a preceding digit:', pct if pct else 'none')
    sys.exit(1 if (bad or hits or mixed) else 0)
