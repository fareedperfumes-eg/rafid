p = '/tmp/audit/coverage.py'
s = open(p, encoding='utf-8').read()
s = s.replace(
    "    signs_src = len(re.findall(r'[+\\u2212]', text))",
    "    signs_src = len(re.findall(r'[\\w\\)\\]]\\s*[+\\u2212]\\s*[\\w\\(\\[]', text))")
s = s.replace("'عدّ الإشارات في نص المستند'", "'عدّ نمط التعبير في النص'")
s = s.replace("rows.append(('أمثلة محلولة', v, red.get('modelled', 0), ex_src,",
              "rows.append(('أمثلة محلولة (مفحوصة)', v, red.get('modelled', 0), red.get('examples_in_volume', ex_src),")
s = s.replace("    rows.append(('بنود الفهرس', v, pg.get('toc_checked', 0), toc_src,",
              "    tc = jload('/tmp/build/%s/tocaudit.json' % v, {})\n"
              "    saw_toc = tc.get('on_page', 0) if v != 'g0' else pg.get('toc_checked', 0)\n"
              "    rows.append(('بنود الفهرس', v, saw_toc, toc_src,")
s = s.replace("ch_src = len(re.findall(r'<h1\\b', html))",
              "ch_src = len(re.findall(r'<h1\\b', html)) - 1  # one h1 is the contents page")
open(p, 'w', encoding='utf-8').write(s)
print('coverage patched')
