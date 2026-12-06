import io, os, re, sys

OLD_RUN = '[0-9A-Za-z\\u0660-\\u0669 \\u00d7\\u00f7+\\u2212=.,:;/\\u2044()\\[\\]\\u00b2\\u00b3\\u2070\\u2074-\\u2079\\u207a\\u207b%\\u2248\\u00b7\\u03c0\\u03c1\\u03a9\\u00b0\\u2032\\u2033\'"_-]{3,}'
NEW_RUN = '[0-9A-Za-z\\u0660-\\u0669 \\u00d7\\u00f7+\\u2212=.,:;/\\u2044()\\[\\]\\u00b2\\u00b3\\u2070\\u2074-\\u2079\\u207a\\u207b%\\u2248\\u00b7\\u03c0\\u03c1\\u03a9\\u00b0\\u2032\\u2033\\u221a\\u221b\\u221c\\u215f\'"_-]{3,}'
OLD_HASO = '_HASO = _re.compile(r"[=\\u00d7\\u00f7+\\u2212\\u2248/%\\u2044]")'
NEW_HASO = '_HASO = _re.compile(r"[=\\u00d7\\u00f7+\\u2212\\u2248/%\\u2044\\u221a\\u221b\\u221c]")'
OLD_HASO2 = '_HASO = _re.compile(r"[=\\u00d7\\u00f7+\\u2212\\u2248/%]")'
NEW_HASO2 = '_HASO = _re.compile(r"[=\\u00d7\\u00f7+\\u2212\\u2248/%\\u2044\\u221a\\u221b\\u221c]")'

for path in sys.argv[1:]:
    s = io.open(path, encoding='utf-8').read()
    n = 0
    if OLD_RUN in s:
        s = s.replace(OLD_RUN, NEW_RUN)
        n += 1
    if OLD_HASO in s:
        s = s.replace(OLD_HASO, NEW_HASO)
        n += 1
    elif OLD_HASO2 in s:
        s = s.replace(OLD_HASO2, NEW_HASO2)
        n += 1
    io.open(path, 'w', encoding='utf-8').write(s)
    print(path, 'replacements', n, '| sqrt in run:', '\\u221a' in s)
