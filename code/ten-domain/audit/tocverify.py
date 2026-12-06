# -*- coding: utf-8 -*-
"""Verify the printed table of contents: every HTML entry, its title AND its number.

One normaliser is used on both sides (bidi controls, tatweel, ZWJ/ZWNJ and tashkeel
stripped, NFKC, alef/ta-marbuta/alef-maqsura/hamza folded, spaces collapsed).

The printed contents number is a FOOTER number, so a physical -> footer map is built
once from each page's own footer ("صفحة N من M"). Pages with no footer are recorded
and reported. Headings are searched on the page text collapsed to one string, so a
heading that wraps over two printed lines is still found.

usage: tocverify.py <vol>        exit 1 when any entry fails, exit 2 when unreadable
"""
import re
import subprocess
import sys
import unicodedata

PDF = {'g0': '/tmp/build/g0/g0.pdf', 'ir': '/tmp/build/ir/ir.pdf',
       'cl': '/tmp/build/cl/cl.pdf', 'dm': '/tmp/build/dm/dm.pdf'}
BIDI = [0x200E, 0x200F, 0x202A, 0x202B, 0x202C, 0x202D, 0x202E,
        0x2066, 0x2067, 0x2068, 0x2069, 0x061C, 0x0640, 0x200C, 0x200D]
TASHKEEL = list(range(0x064B, 0x0660)) + [0x0670, 0x0653, 0x0654, 0x0655]
FOLD = {'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ة': 'ه', 'ى': 'ي', 'ؤ': 'و', 'ئ': 'ي'}


def norm(s):
    s = ''.join(c for c in s if ord(c) not in BIDI and ord(c) not in TASHKEEL)
    s = unicodedata.normalize('NFKC', s)
    s = ''.join(FOLD.get(c, c) for c in s)
    return re.sub(r'\s+', ' ', s).strip()


def strip_prefix(s):
    s = re.sub('^[\\u0621-\\u064A]+\\s*[-\\u2013]\\s*\\d+\\s*', '', s)
    s = re.sub('^\\s*\\d+(?:\\.\\d+)*\\s*[.:\\-]?\\s*', '', s)
    return s.strip(' .:·-|')


def pages(path):
    """[{k, footer, lines, flat}] with the footer number read from the page itself."""
    r = subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout.strip():
        print('TOCVERIFY: could not read %s' % path)
        sys.exit(2)
    out = []
    for k, raw in enumerate(r.stdout.split('\f'), 1):
        text = norm(raw)
        m = re.findall('صفحه\\s*(\\d{1,3})\\s*من', text)
        out.append({'k': k, 'footer': int(m[-1]) if m else None,
                    'lines': [norm(l) for l in raw.splitlines() if l.strip()],
                    'flat': text})
    return out


def contents(pgs):
    """(printed contents lines, set of physical page numbers that carry them)."""
    lines, cps = [], set()
    started = False
    for pg in pgs:
        dot = [l for l in pg['lines'] if l.count('.') >= 8]
        if not dot:
            if started:
                break
            continue
        started = True
        cps.add(pg['k'])
        lines.extend(dot)
    return lines, cps


def number_after(lines, title):
    cands = [title, title.replace(':', ''), title.replace(':', ' ')]
    if ':' in title:
        cands.append(title.split(':')[0].strip())
        cands.append(title.split(':')[0].replace(':', '').strip())
    cands = [c for c in cands if c]
    for k, line in enumerate(lines):
        nxt = lines[k + 1] if k + 1 < len(lines) else ''
        for hay in (line, line + ' ' + nxt):
            for c in cands:
                if c in hay:
                    tail = hay[hay.find(c) + len(c):]
                    m = re.search('(?<!\\d)(\\d{1,3})(?!\\d)', tail)
                    if m:
                        return int(m.group(1))
    return None


def heading_footer(pgs, cps, title):
    """The footer number of the page where this heading is printed."""
    head = ' '.join(title.split()[:6])
    for pg in pgs:
        if pg['k'] in cps:
            continue
        if title in pg['flat']:
            return pg['footer'], pg['k']
    for pg in pgs:
        if pg['k'] in cps:
            continue
        if head and head in pg['flat']:
            return pg['footer'], pg['k']
    return None, None


def html_entries(vol):
    src = open('/tmp/build/%s/%s.html' % (vol, vol), encoding='utf-8').read()
    out = []
    for m in re.finditer('<li class="(l[12])"[^>]*>(.*?)</li>', src, re.S):
        body = m.group(2)
        if 'href="#' not in body:
            continue
        t = norm(re.sub('<[^>]+>', ' ', re.sub('<span class="pg">.*?</span>', ' ', body)))
        t = strip_prefix(re.sub(r'\s*[.·]{3,}.*$', '', t))
        if t:
            out.append(t)
    return out


def main(vol):
    path = PDF.get(vol)
    if not path:
        print('TOCVERIFY: unknown volume %s' % vol)
        return 2
    pgs = pages(path)
    no_footer = [pg['k'] for pg in pgs if pg['footer'] is None]
    lines, cps = contents(pgs)
    entries = html_entries(vol)
    if not entries or not lines:
        print('TOCVERIFY %s: %d HTML entries, %d contents lines - cannot compare'
              % (vol, len(entries), len(lines)))
        return 2

    found = num_ok = 0
    bad = []
    for title in entries:
        printed = number_after(lines, title)
        if printed is None:
            bad.append((title, 'title not found on a printed contents line'))
            continue
        found += 1
        footer, phys = heading_footer(pgs, cps, title)
        if footer is None:
            bad.append((title, 'printed page %d, but the heading page has no footer number (physical %s)' % (printed, phys)))
        elif footer != printed:
            bad.append((title, 'printed page %d but the heading prints on page %d' % (printed, footer)))
        else:
            num_ok += 1

    print('TOCVERIFY %s: %d entries | %d titles found | %d numbers match | %d failed | pages without a footer: %d'
          % (vol, len(entries), found, num_ok, len(bad), len(no_footer)))
    for title, why in bad[:3]:
        print('  FAIL: %s -> %s' % (title[:55], why))
    return 0 if not bad else 1


if __name__ == '__main__':
    sys.exit(max(main(v) for v in sys.argv[1:]) if len(sys.argv) > 1 else 2)
