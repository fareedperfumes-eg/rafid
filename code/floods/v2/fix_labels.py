p = 'ch02.py'
s = open(p, encoding='utf-8').read()
s = s.replace('<text x="428" y="197" font-size="8.6" fill="#16697f">30 م: 4 خلايا</text>',
              '<text x="250" y="197" text-anchor="end" font-size="8.6" fill="#16697f">30 م: 4 خلايا</text>')
s = s.replace('<text x="428" y="225" font-size="8.6" fill="#8a6d10">10 م: 12 خلية</text>',
              '<text x="250" y="225" text-anchor="end" font-size="8.6" fill="#8a6d10">10 م: 12 خلية</text>')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
