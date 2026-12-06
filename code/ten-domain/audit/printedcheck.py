# -*- coding: utf-8 -*-
"""Gate: the numbers printed on the audit page must describe the PDF they sit in.

Reads the printed coverage table out of the built PDF (not from the variables that
produced it), then compares:

  * the printed page count row  against pdfinfo's page count
  * the printed TOC row         against a count of TOC entries read from the PDF's
                                own contents pages (dot leaders + page number)

Arabic labels in pdftotext output carry bidi control characters between the words,
so every line is normalised (controls stripped, NFKC, no tashkeel) before matching,
and the raw line is printed once when a row is found.

usage: printedcheck.py <vol>      exit 1 on any mismatch, exit 2 when the table or
                                  its input cannot be read at all.
"""
import re
import subprocess
import sys
import unicodedata

VOLS = {
    'g0': '/tmp/build/g0/g0.pdf',
    'ir': '/tmp/build/ir/ir.pdf',
    'cl': '/tmp/build/cl/cl.pdf',
    'dm': '/tmp/build/dm/dm.pdf',
}

BIDI = [0x200E, 0x200F, 0x202A, 0x202B, 0x202C, 0x202D, 0x202E,
        0x2066, 0x2067, 0x2068, 0x2069, 0x061C]
TASHKEEL = list(range(0x064B, 0x0660)) + [0x0670, 0x0653, 0x0654, 0x0655]


def norm(s):
    """Strip bidi controls and tashkeel, then NFKC, so Arabic labels match."""
    s = ''.join(c for c in s if ord(c) not in BIDI)
    s = unicodedata.normalize('NFKC', s)
    return ''.join(c for c in s if ord(c) not in TASHKEEL)


def pdftext(path, layout=False):
    cmd = ['pdftotext'] + (['-layout'] if layout else []) + [path, '-']
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout.strip():
        print('PRINTEDCHECK: could not read %s (pdftotext exit %d)' % (path, r.returncode))
        sys.exit(2)
    return r.stdout


def pdfpages(path):
    r = subprocess.run(['pdfinfo', path], capture_output=True, text=True)
    m = re.search(r'Pages:\s+(\d+)', r.stdout)
    if not m:
        print('PRINTEDCHECK: pdfinfo gave no page count for %s' % path)
        sys.exit(2)
    return int(m.group(1))


def row_numbers(text, label):
    """The two integers printed for a coverage row, searched on normalised lines.

    Non-layout pdftotext puts each table cell on its own line, so a row's numbers
    are the first two integer-only lines after the label line.
    """
    lines = [norm(l) for l in text.splitlines()]
    want = norm(label)
    for k, line in enumerate(lines):
        if want in line:
            print('PRINTEDCHECK raw row line: %r' % line.strip()[:120])
            out = []
            for nxt in lines[k + 1:k + 25]:
                t = nxt.strip()
                if re.fullmatch('[0-9]{1,4}', t):
                    out.append(int(t))
                    if len(out) == 2:
                        return out[0], out[1]
            return None
    return None


def toc_entries(text):
    """Count the printed contents entries: lines on the contents pages carrying a
    run of eight or more dots. The text must come from the -layout extraction,
    otherwise one entry is split across several lines. Counting stops at the first
    contents page with no such line, so dot leaders elsewhere do not inflate it.
    """
    pages = [norm(p) for p in text.split('\f')]
    start = None
    for k, page in enumerate(pages):
        if 'المحتويات' in page:
            start = k
            break
    if start is None:
        return 0
    n = 0
    for page in pages[start:]:
        hits = sum(1 for line in page.splitlines() if line.count('.') >= 8)
        if hits == 0 and n:
            break
        n += hits
    return n


def main(vol):
    path = VOLS.get(vol)
    if not path:
        print('PRINTEDCHECK: unknown volume %s' % vol)
        return 2
    text = pdftext(path)
    pages = pdfpages(path)
    bad = []

    r = row_numbers(text, 'صفحات مطبوعة')
    if not r:
        bad.append('the printed page-count row was not found in the PDF')
    else:
        saw, exp = r
        print('printed pages row: %d of %d | pdfinfo pages: %d' % (saw, exp, pages))
        if exp != pages or saw != pages:
            bad.append('printed page count %d/%d does not match pdfinfo %d' % (saw, exp, pages))

    r = row_numbers(text, 'بنود فهرس')
    if not r:
        bad.append('the printed TOC row was not found in the PDF')
    else:
        saw, exp = r
        lay = pdftext(path, layout=True)
        plain = pdftext(path)
        print('PRINTEDCHECK layout[:200]: %r' % norm(lay)[:200])
        print('PRINTEDCHECK plain [:200]: %r' % norm(plain)[:200])
        n = toc_entries(lay)
        print('printed toc row: %d of %d | toc entries counted in the PDF: %d' % (saw, exp, n))
        if not n:
            bad.append('could not count TOC entries in the PDF: the TOC row is unverified')
        else:
            if exp != n:
                bad.append('printed TOC total %d does not match %d entries counted in the PDF' % (exp, n))
            if saw != exp:
                bad.append('printed TOC row says %d of %d: an unchecked entry must print its reason' % (saw, exp))

    if bad:
        for b in bad:
            print('PRINTEDCHECK FAIL: ' + b)
        return 1
    print('printedcheck %s: the audit page describes this PDF' % vol)
    return 0


if __name__ == '__main__':
    sys.exit(max(main(v) for v in sys.argv[1:]) if len(sys.argv) > 1 else 2)
