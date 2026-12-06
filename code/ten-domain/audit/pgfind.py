t = open('/tmp/g0b.txt', encoding='utf-8').read().split('\f')
for n, p in enumerate(t, 1):
    marks = []
    if 'أ-6' in p or 'الببليوغرافيا' in p:
        marks.append('BIB')
    if 'أ-5' in p or 'المسرد' in p:
        marks.append('GLOSS')
    if 'أ-4' in p:
        marks.append('IDX')
    if 'أ-3' in p:
        marks.append('PATH')
    if marks:
        print('page', n, ','.join(marks))
print('total pages', len(t))
print('---- second to last ----')
print(t[-2][:1500])
