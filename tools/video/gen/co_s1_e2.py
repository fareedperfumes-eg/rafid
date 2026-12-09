# -*- coding: utf-8 -*-
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from _mine import build_ep
from build import WH, TQ, GOLD, SOFT

ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
D = json.load(open(os.path.join(ROOT, 'content/series/co-s1/e2.json'), encoding='utf-8'))
NX = json.load(open(os.path.join(ROOT, 'content/series/co-s1/e3.json'), encoding='utf-8'))

M = {'title': D['title']['ar'],
     'en': D['title']['en'].upper(),
     'src': 'المصدر: USACE EM 1110-2-1100 (CEM) — Part II, Ch.1 «Water Wave Mechanics»',
     'src2': 'الفصل II-1 · §II-1-2 · II-1-3',
     'next': NX['title']['ar']}

S = [
{'cap': 'قبل أي حساب: موجة إيه؟',
 'js': ["ctx.save();ctx.beginPath();ctx.strokeStyle=WH;ctx.lineWidth=6;"
        "for(var i=0;i<=120;i++){var x=170+i*6,y=520-70*Math.sin(i/120*Math.PI*4);"
        "if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();\n"
        "dash(170,640,900,640,SOFT,3,a);\n"
        "arw(180,700,760,700,GOLD,4,14,a);\n"
        "lbl('الطول',470,745,GOLD,24,a);\n"
        "arw(830,450,830,630,TQ,4,14,a);\n"
        "lbl('الارتفاع',880,540,TQ,22,a);\n"
        "lbl('العمق',300,690,SOFT,22,a);"],
 'rows': [(380,'الطول كام',WH,42),(480,'الدور كام',WH,42),(580,'العمق اللي بتمشي فيه',WH,34)],
 'subs': [(680,'التلاتة دول بيحددوا كل حاجة بعدهم')]},

{'cap': 'التصنيف بالعمق النسبي: العمق على الطول',
 'js': ["rectFill(150,350,760,120,'rgba(46,127,150,0.38)',TQ,a);\n"
        "rectFill(150,490,760,120,'rgba(46,127,150,0.24)',TQ,a);\n"
        "rectFill(150,630,760,120,'rgba(46,127,150,0.12)',TQ,a);\n"
        "line2(150,750,910,750,SOFT,4,a);\n"
        "lbl('عميق',240,420,WH,26,a);\n"
        "lbl('متوسط',240,560,WH,26,a);\n"
        "lbl('ضحل',240,700,WH,26,a);"],
 'rows': [(390,'ماء عميق: أكبر من 0.5',WH,32),(510,'ماء متوسط: من 0.05 لـ0.5',WH,32),
          (630,'ماء ضحل: أقل من 0.05',WH,32)],
 'subs': [(710,'والقاع بيأثر على الموجة بدرجات')]},

{'cap': 'في الماء العميق: قانون واحد بسيط',
 'js': ["ctx.save();ctx.beginPath();ctx.strokeStyle=SOFT;ctx.lineWidth=3;ctx.moveTo(170,690);ctx.lineTo(880,690);ctx.moveTo(170,690);ctx.lineTo(170,400);ctx.stroke();ctx.restore();\n"
        "line2(180,660,700,520,WH,6,seg(p,0.06,0.30));\n"
        "ctx.save();ctx.beginPath();ctx.strokeStyle=GOLD;ctx.lineWidth=6;for(var i=0;i<=60;i++){var t=i/60,x=180+520*t,y=680-200*t*t;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();\n"
        "lbl('السرعة مع الدور',700,600,WH,26,seg(p,0.12,0.36));\n"
        "lbl('الطول مع مربع الدور',700,430,GOLD,26,seg(p,0.18,0.42));\n"
        "lbl('الدور T',470,745,SOFT,24,seg(p,0.24,0.48));\n"
        "lbl('مثال: الدور 10 ثواني',1790,575,WH,34,seg(p,0.11,0.34),'right');\n"
        "lbl('الطول 156 متر',1790,635,TQ,36,seg(p,0.17,0.39),'right');\n"
        ""],
 'eqs': [(335,'=','1.56 × T','السرعة',WH),(445,'=','1.56 × T²','الطول',WH),(755,'=','g ÷ 2π = 1.56','المعامل',TQ)]},

{'cap': 'نفس القانون بوحدات تانية: 5.12',
 'js': ["rectFill(180,420,320,200,'rgba(46,127,150,0.30)',TQ,a);\n"
        "rectFill(540,420,320,200,'rgba(214,167,86,0.30)',GOLD,a);\n"
        "line2(230,470,450,470,TQ,4,a);line2(230,450,230,490,TQ,4,a);line2(450,450,450,490,TQ,4,a);\n"
        "line2(590,470,810,470,GOLD,4,a);line2(590,450,590,490,GOLD,4,a);line2(810,450,810,490,GOLD,4,a);\n"
        "lbl('متر',340,555,WH,30,a);\n"
        "lbl('قدم',700,555,WH,30,a);"],
 'rows': [(380,'1.56 في النظام المتري',WH,36),(490,'5.12 في النظام الإنجليزي',GOLD,36),
          (600,'نفس الموجة، الرقم بيتغير',WH,30)],
 'subs': [(690,'والغلط هنا بيكسر الحساب كله')]},

{'cap': 'التقريب له حدود: 9% عند 0.25',
 'js': ["line2(180,720,900,720,SOFT,4,a);\nline2(180,720,180,380,SOFT,4,a);\n"
        "ctx.save();ctx.beginPath();ctx.strokeStyle=TQ;ctx.lineWidth=6;"
        "for(var i=0;i<=100;i++){var x=200+i*6.8,y=700-i*i*0.028;"
        "if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();\n"
        "rectFill(250,560,22,22,GOLD,null,a);\n"
        "lbl('0.25',320,590,GOLD,24,a);\n"
        "lbl('العمق النسبي',560,780,SOFT,22,a);\n"
        "lbl('الخطأ',230,400,SOFT,22,a);"],
 'rows': [(390,'عند عمق نسبي 0.25',WH,34),(480,'الخطأ في السرعة 9%',GOLD,38),
          (580,'وبيكبر في الطاقة والانكسار',WH,30)]},

{'cap': 'عند 0.5 القاع بعيد والقيمة واحدة',
 'js': ["rectFill(160,700,760,60,'rgba(154,176,194,0.30)',SOFT,a);\n"
        "ctx.save();ctx.beginPath();ctx.strokeStyle=WH;ctx.lineWidth=5;"
        "for(var i=0;i<=100;i++){var x=180+i*7,y=470-40*Math.sin(i/100*Math.PI*3);"
        "if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();\n"
        "arw(560,520,560,690,SOFT,3,12,a);\n"
        "lbl('القاع',540,760,SOFT,24,a);"],
 'rows': [(390,'قيمة الدالة 0.9964',WH,36),(480,'يعني القاع مش حاسس بالموجة',WH,32)],
 'subs': [(580,'والتأثير بيبقى واحد تقريبًا')]},

{'cap': 'السجل مئات الموجات، والمهندس بيحوّله لأرقام',
 'js': ["[0,1,2,3,4,5,6].forEach(function(i){var h=200-i*24;"
        "rectFill(200+i*90,700-h,60,h,'rgba(46,127,150,0.65)',TQ,a);});\n"
        "line2(180,700,880,700,SOFT,4,a);\n"
        "lbl('من الأطول للأقصر',540,760,SOFT,22,a);"],
 'rows': [(390,'ارتفاع معتبر',WH,36),(480,'متوسط أعلى 10',WH,36),(570,'أقصى موجة',WH,36)],
 'subs': [(670,'تلات أرقام بتتحسب من نفس السجل')]},

{'cap': 'المثال المطبوع: 10 و 12.7 و 18.6',
 'js': ["[0,1,2].forEach(function(i){var h=[240,305,450][i];"
        "rectFill(240+i*220,700-h,120,h,['rgba(46,127,150,0.85)','rgba(214,167,86,0.85)','rgba(184,83,58,0.85)'][i],null,a);});\n"
        "line2(200,700,900,700,SOFT,4,a);\n"
        "lbl('معتبر',300,745,WH,22,a);\n"
        "lbl('أعلى 10%',520,745,WH,22,a);\n"
        "lbl('أقصى',740,745,WH,22,a);"],
 'rows': [(370,'الارتفاع المعتبر 10 m',WH,32),(470,'الموجة اللي بتتجاوزها 10% = 12.7 m',WH,28),
          (570,'أقصى موجة في سجل 1000 موجة = 18.6 m',WH,26)]},

{'cap': 'الرقم اللي في النشرة مش اللي بتحسب عليه',
 'js': ["rectFill(180,470,320,60,'rgba(46,127,150,0.70)',TQ,a);\n"
        "rectFill(180,380,470,60,'rgba(184,83,58,0.55)',GOLD,a);\n"
        "arw(690,410,690,500,GOLD,4,14,a);\n"
        "lbl('18.6',760,420,GOLD,24,a);\n"
        "lbl('10',620,510,TQ,24,a);"],
 'rows': [(380,'10 هو الارتفاع المعتبر',WH,32),(480,'18.6 هو أقصى موجة متوقعة',GOLD,32),
          (580,'التصميم على 10 بيطلع قصير',WH,30)]},

{'cap': 'رايلي بيبالغ في الموجات الكبيرة',
 'js': ["line2(180,720,900,720,SOFT,4,a);\n"
        "ctx.save();ctx.beginPath();ctx.strokeStyle=TQ;ctx.lineWidth=6;"
        "for(var i=0;i<=100;i++){var x=200+i*6.8,y=700-Math.exp(-Math.pow((i-10)/26,2))*300;"
        "if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();\n"
        "ctx.save();ctx.beginPath();ctx.strokeStyle=GOLD;ctx.lineWidth=5;ctx.setLineDash([10,10]);"
        "for(var i=0;i<=100;i++){var x=200+i*6.8,y=700-Math.exp(-Math.pow((i-8)/18,2))*260;"
        "if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();\n"
        "lbl('رايلي',300,380,TQ,22,a);\n"
        "lbl('قياس',760,430,GOLD,22,a);"],
 'rows': [(390,'توزيع رايلي رياضي',WH,34),(480,'وبيبالغ في الماء الضحل',GOLD,32),
          (570,'لأن الكبيرة بتتكسر قبله',WH,30)]},

{'cap': 'عند الشاطئ كل رقم بيتغير',
 'js': ["line2(160,700,900,520,SOFT,5,a);\n"
        "rectFill(160,700,740,20,'rgba(46,127,150,0.25)',TQ,a);\n"
        "arw(250,420,420,470,TQ,4,14,a);\n"
        "lbl('الموجة بتتقصّر',560,400,TQ,24,a);\n"
        "lbl('وبتزيد ارتفاعًا',560,455,GOLD,24,a);"],
 'rows': [(380,'الطول بيقل',WH,36),(480,'الارتفاع بيزيد',WH,36),(580,'والاتجاه بيتغير',WH,36)]},

{'cap': 'الخلاصة: النوع الأول، وبعده المعادلة',
 'boxes': [(150,370,320,110,'نوع الماء',TQ,28),(520,370,320,110,'المعادلة',GOLD,28),
           (150,530,320,110,'نوع الرقم',TQ,28)],
 'rows': [(390,'واسأل نفسك دايمًا',WH,36),(490,'ارتفاع معتبر ولا أقصى موجة',WH,30),
          (590,'ولو خلطت النوعين الأرقام تطلع متسقة وهي غلط',WH,24)]}
]

assert len(S) == len(D['script']['scenes']), (len(S), len(D['script']['scenes']))
build_ep('co-s1', 'e2', M, S)
