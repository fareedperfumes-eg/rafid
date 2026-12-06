/* Generated curriculum: specialties loaded from the syllabus bundles.
   Every title here is the volume's own chapter title. */

(function(){
  var newTracks = [
 {
  "id": "water-science",
  "icon": "book",
  "title": {
   "ar": "علوم المياه والهيدروليكا",
   "en": ""
  },
  "short": {
   "ar": "الأساس المشترك لكل التخصصات",
   "en": ""
  },
  "desc": {
   "ar": "المجلد الذي تبنى عليه بقية التخصصات: خصائص الماء، الوحدات، الهيدروستاتيكا، الطاقة والاستمرارية، والقياس.",
   "en": ""
  },
  "levels": [
   {
    "id": "water-science-v1",
    "title": {
     "ar": "المجلد G0: الأساس المشترك",
     "en": ""
    },
    "topics": [
     "wsgv101",
     "wsgv102",
     "wsgv103",
     "wsgv104",
     "wsgv105",
     "wsgv106",
     "wsgv107",
     "wsgv108",
     "wsgv109",
     "wsgv110",
     "wsgv111",
     "wsgv112",
     "wsgv113",
     "wsgv114",
     "wsgv115",
     "wsgv116"
    ]
   }
  ]
 }
];
  newTracks.forEach(function(t){ window.TRACKS.unshift(t); });
  var tr_floods = window.TRACKS.filter(function(x){return x.id==="floods";})[0];
  if (tr_floods) { tr_floods.levels = tr_floods.levels.concat([
 {
  "id": "floods-v1",
  "title": {
   "ar": "المجلد الأول: الهيدرولوجيا والأرصاد وأساسيات الفيضانات",
   "en": ""
  },
  "topics": [
   "flvv101",
   "flvv102",
   "flvv103",
   "flvv104",
   "flvv105",
   "flvv106",
   "flvv107",
   "flvv108",
   "flvv109",
   "flvv110",
   "flvv111",
   "flvv112",
   "flvv113",
   "flvv114",
   "flvv115",
   "flvv116",
   "flvv117"
  ]
 }
]); }
  var tr_desalination = window.TRACKS.filter(function(x){return x.id==="desalination";})[0];
  if (tr_desalination) { tr_desalination.levels = tr_desalination.levels.concat([
 {
  "id": "desalination-v1",
  "title": {
   "ar": "المجلد الأول: الأساسيات والكيمياء والتكنولوجيات",
   "en": ""
  },
  "topics": [
   "dsvv101",
   "dsvv102",
   "dsvv103",
   "dsvv104",
   "dsvv105",
   "dsvv106",
   "dsvv107"
  ]
 },
 {
  "id": "desalination-v2",
  "title": {
   "ar": "المجلد الثاني: هندسة التناضح العكسي وتصميم المحطات",
   "en": ""
  },
  "topics": [
   "dsvv201",
   "dsvv202",
   "dsvv203",
   "dsvv204",
   "dsvv205",
   "dsvv206",
   "dsvv207",
   "dsvv208",
   "dsvv209",
   "dsvv210",
   "dsvv211",
   "dsvv212",
   "dsvv213"
  ]
 },
 {
  "id": "desalination-v3",
  "title": {
   "ar": "المجلد الثالث: التشغيل والصيانة والتحكم",
   "en": ""
  },
  "topics": [
   "dsvv301",
   "dsvv302",
   "dsvv303",
   "dsvv304",
   "dsvv305",
   "dsvv306",
   "dsvv307",
   "dsvv308",
   "dsvv309",
   "dsvv310"
  ]
 },
 {
  "id": "desalination-v4",
  "title": {
   "ar": "المجلد الرابع: التطبيقات الصناعية والقاموس الهندسي",
   "en": ""
  },
  "topics": [
   "dsvv401",
   "dsvv402",
   "dsvv403",
   "dsvv404",
   "dsvv405",
   "dsvv406",
   "dsvv407",
   "dsvv408",
   "dsvv409"
  ]
 }
]); }
  var tr_drinking_water = window.TRACKS.filter(function(x){return x.id==="drinking-water";})[0];
  if (tr_drinking_water) { tr_drinking_water.levels = tr_drinking_water.levels.concat([
 {
  "id": "drinking-water-v1",
  "title": {
   "ar": "المجلد الأول: جودة المياه والمصادر",
   "en": ""
  },
  "topics": [
   "dwtv101",
   "dwtv102",
   "dwtv103",
   "dwtv104",
   "dwtv105",
   "dwtv106",
   "dwtv107",
   "dwtv108",
   "dwtv109",
   "dwtv110",
   "dwtv111",
   "dwtv112",
   "dwtv113",
   "dwtv114",
   "dwtv115",
   "dwtv116",
   "dwtv117"
  ]
 },
 {
  "id": "drinking-water-v2",
  "title": {
   "ar": "المجلد الثاني: المعالجة التقليدية للمياه السطحية",
   "en": ""
  },
  "topics": [
   "dwtv201",
   "dwtv202",
   "dwtv203",
   "dwtv204",
   "dwtv205",
   "dwtv206",
   "dwtv207",
   "dwtv208",
   "dwtv209",
   "dwtv210",
   "dwtv211",
   "dwtv212",
   "dwtv213",
   "dwtv214",
   "dwtv215",
   "dwtv216",
   "dwtv217",
   "dwtv218"
  ]
 },
 {
  "id": "drinking-water-v3",
  "title": {
   "ar": "المجلد الثالث: التطهير وكيمياء المياه والملوثات",
   "en": ""
  },
  "topics": [
   "dwtv301",
   "dwtv302",
   "dwtv303",
   "dwtv304",
   "dwtv305",
   "dwtv306",
   "dwtv307",
   "dwtv308",
   "dwtv309",
   "dwtv310",
   "dwtv311"
  ]
 }
]); }
  var tr_groundwater = window.TRACKS.filter(function(x){return x.id==="groundwater";})[0];
  if (tr_groundwater) { tr_groundwater.levels = tr_groundwater.levels.concat([
 {
  "id": "groundwater-v1",
  "title": {
   "ar": "المجلد الأول: علوم الأرض والهيدروجيولوجيا",
   "en": ""
  },
  "topics": [
   "gwvv101",
   "gwvv102",
   "gwvv103",
   "gwvv104",
   "gwvv105",
   "gwvv106",
   "gwvv107",
   "gwvv108",
   "gwvv109",
   "gwvv110",
   "gwvv111",
   "gwvv112",
   "gwvv113",
   "gwvv114",
   "gwvv115",
   "gwvv116"
  ]
 },
 {
  "id": "groundwater-v2",
  "title": {
   "ar": "المجلد الثاني: الاستكشاف والجيوفيزياء والتحقيقات الحقلية",
   "en": ""
  },
  "topics": [
   "gwvv201",
   "gwvv202",
   "gwvv203",
   "gwvv204",
   "gwvv205",
   "gwvv206",
   "gwvv207",
   "gwvv208",
   "gwvv209",
   "gwvv210",
   "gwvv211",
   "gwvv212",
   "gwvv213",
   "gwvv214",
   "gwvv215"
  ]
 }
]); }
  window.TOPICS.push.apply(window.TOPICS, [
 {
  "id": "wsgv101",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 4,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الماء في الطبيعة والدورة الهيدرولوجية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الماء في الطبيعة والدورة الهيدرولوجية",
   "en": ""
  }
 },
 {
  "id": "wsgv102",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 3,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "خصائص الماء والوحدات الهندسية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: خصائص الماء والوحدات الهندسية",
   "en": ""
  }
 },
 {
  "id": "wsgv103",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 4,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الهيدروستاتيكا",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الهيدروستاتيكا",
   "en": ""
  }
 },
 {
  "id": "wsgv104",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 2,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "معادلة الطاقة والاستمرارية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: معادلة الطاقة والاستمرارية",
   "en": ""
  }
 },
 {
  "id": "wsgv105",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 5,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "التدفق في الأنابيب",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التدفق في الأنابيب",
   "en": ""
  }
 },
 {
  "id": "wsgv106",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 9,
   "examples": 2,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "التدفق في القنوات المفتوحة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التدفق في القنوات المفتوحة",
   "en": ""
  }
 },
 {
  "id": "wsgv107",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 2,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "التدفق عبر المنشآت",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التدفق عبر المنشآت",
   "en": ""
  }
 },
 {
  "id": "wsgv108",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 7,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "التدفق في الوسط المسامي",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التدفق في الوسط المسامي",
   "en": ""
  }
 },
 {
  "id": "wsgv109",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 7,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الهيدرولوجيا الإحصائية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الهيدرولوجيا الإحصائية",
   "en": ""
  }
 },
 {
  "id": "wsgv110",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 6,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "المطر والجريان",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المطر والجريان",
   "en": ""
  }
 },
 {
  "id": "wsgv111",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 6,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "نقل الرواسب",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: نقل الرواسب",
   "en": ""
  }
 },
 {
  "id": "wsgv112",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 7,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "ميكانيكا التربة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: ميكانيكا التربة",
   "en": ""
  }
 },
 {
  "id": "wsgv113",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 3,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الجيوتكنيك والجيوسينثيتيك",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الجيوتكنيك والجيوسينثيتيك",
   "en": ""
  }
 },
 {
  "id": "wsgv114",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 3,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "كيمياء المياه",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: كيمياء المياه",
   "en": ""
  }
 },
 {
  "id": "wsgv115",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 1,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "القياس وعدم اليقين",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: القياس وعدم اليقين",
   "en": ""
  }
 },
 {
  "id": "wsgv116",
  "track": "water-science",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 1,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الاقتصاد والكميات والبرمجيات",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الاقتصاد والكميات والبرمجيات",
   "en": ""
  }
 },
 {
  "id": "flvv101",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "مدخل إلى هندسة السيول",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مدخل إلى هندسة السيول",
   "en": ""
  }
 },
 {
  "id": "flvv102",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الدورة الهيدرولوجية ومكوناتها",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الدورة الهيدرولوجية ومكوناتها",
   "en": ""
  }
 },
 {
  "id": "flvv103",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 0,
   "examples": 1,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "تكوّن الأمطار وأنواعها وخصائصها في المناطق الجافة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: تكوّن الأمطار وأنواعها وخصائصها في المناطق الجافة",
   "en": ""
  }
 },
 {
  "id": "flvv104",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 1,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "قياس الأمطار: الشبكات والأجهزة والبدائل",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: قياس الأمطار: الشبكات والأجهزة والبدائل",
   "en": ""
  }
 },
 {
  "id": "flvv105",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "مراقبة الجودة ومعالجة البيانات الناقصة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مراقبة الجودة ومعالجة البيانات الناقصة",
   "en": ""
  }
 },
 {
  "id": "flvv106",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 4,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "المتوسط المساحي للأمطار ومعامل التخفيض",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المتوسط المساحي للأمطار ومعامل التخفيض",
   "en": ""
  }
 },
 {
  "id": "flvv107",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 6,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "تحليل التكرار ومنحنيات الشدة والمدة والتكرار",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: تحليل التكرار ومنحنيات الشدة والمدة والتكرار",
   "en": ""
  }
 },
 {
  "id": "flvv108",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 0,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "العواصف التصميمية والتوزيع الزمني",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: العواصف التصميمية والتوزيع الزمني",
   "en": ""
  }
 },
 {
  "id": "flvv109",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 8,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الفواقد والتسلل ونماذجها",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الفواقد والتسلل ونماذجها",
   "en": ""
  }
 },
 {
  "id": "flvv110",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "توليد الجريان وزمن التركيز والتأخر",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: توليد الجريان وزمن التركيز والتأخر",
   "en": ""
  }
 },
 {
  "id": "flvv111",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 5,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "نظرية وحدة الهيدروغراف",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: نظرية وحدة الهيدروغراف",
   "en": ""
  }
 },
 {
  "id": "flvv112",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "التوجيه والموازنة المائية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التوجيه والموازنة المائية",
   "en": ""
  }
 },
 {
  "id": "flvv113",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 0,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "أنواع الفيضانات وتصنيفها",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أنواع الفيضانات وتصنيفها",
   "en": ""
  }
 },
 {
  "id": "flvv114",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 6,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "فيضانات موثقة في مصر والإقليم ودروسها",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: فيضانات موثقة في مصر والإقليم ودروسها",
   "en": ""
  }
 },
 {
  "id": "flvv115",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "المناخ والتباين وعدم السكون",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المناخ والتباين وعدم السكون",
   "en": ""
  }
 },
 {
  "id": "flvv116",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 4,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "عدم اليقين في الهيدرولوجيا",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: عدم اليقين في الهيدرولوجيا",
   "en": ""
  }
 },
 {
  "id": "flvv117",
  "track": "floods",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 0,
   "examples": 0,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "حالة العلم والفجوات البحثية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: حالة العلم والفجوات البحثية",
   "en": ""
  }
 },
 {
  "id": "desv1-x",
  "track": "desalination",
  "level": 1,
  "status": "outline",
  "min": 0,
  "title": {
   "ar": "حالة الفن والفجوات البحثية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد بلا مادة مستخرجة: لا معادلات ولا لوحات ولا مصطلحات في الحزمة. يُبنى عندما تتوفر مادته.",
   "en": ""
  }
 },
 {
  "id": "desv2-x",
  "track": "desalination",
  "level": 2,
  "status": "outline",
  "min": 0,
  "title": {
   "ar": "حالة الفن والفجوات البحثية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد بلا مادة مستخرجة: لا معادلات ولا لوحات ولا مصطلحات في الحزمة. يُبنى عندما تتوفر مادته.",
   "en": ""
  }
 },
 {
  "id": "desv3-x",
  "track": "desalination",
  "level": 3,
  "status": "outline",
  "min": 0,
  "title": {
   "ar": "حالة الفن والفجوات البحثية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد بلا مادة مستخرجة: لا معادلات ولا لوحات ولا مصطلحات في الحزمة. يُبنى عندما تتوفر مادته.",
   "en": ""
  }
 },
 {
  "id": "desv4-x",
  "track": "desalination",
  "level": 4,
  "status": "outline",
  "min": 0,
  "title": {
   "ar": "حالة الفن والفجوات البحثية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد بلا مادة مستخرجة: لا معادلات ولا لوحات ولا مصطلحات في الحزمة. يُبنى عندما تتوفر مادته.",
   "en": ""
  }
 },
 {
  "id": "dsvv101",
  "track": "desalination",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 0,
   "figures": 3
  },
  "min": 30,
  "title": {
   "ar": "مدخل إلى تحلية المياه",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مدخل إلى تحلية المياه",
   "en": ""
  }
 },
 {
  "id": "dsvv102",
  "track": "desalination",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 5,
   "examples": 3,
   "figures": 3
  },
  "min": 30,
  "title": {
   "ar": "أساسيات علوم المياه",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أساسيات علوم المياه",
   "en": ""
  }
 },
 {
  "id": "dsvv103",
  "track": "desalination",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 1,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "كيمياء مياه البحر",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: كيمياء مياه البحر",
   "en": ""
  }
 },
 {
  "id": "dsvv104",
  "track": "desalination",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 4,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "معايير جودة المياه وتحليلها",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: معايير جودة المياه وتحليلها",
   "en": ""
  }
 },
 {
  "id": "dsvv105",
  "track": "desalination",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 5,
   "examples": 3,
   "figures": 3
  },
  "min": 30,
  "title": {
   "ar": "أساسيات معالجة المياه",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أساسيات معالجة المياه",
   "en": ""
  }
 },
 {
  "id": "dsvv106",
  "track": "desalination",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 0,
   "examples": 3,
   "figures": 6
  },
  "min": 30,
  "title": {
   "ar": "نظرة عامة على تكنولوجيات التحلية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: نظرة عامة على تكنولوجيات التحلية",
   "en": ""
  }
 },
 {
  "id": "dsvv107",
  "track": "desalination",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 2,
   "examples": 3,
   "figures": 4
  },
  "min": 30,
  "title": {
   "ar": "الأسس العلمية للتناضح العكسي",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الأسس العلمية للتناضح العكسي",
   "en": ""
  }
 },
 {
  "id": "dsvv201",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 2,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "نظرة شاملة على عملية التناضح العكسي لمياه البحر",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: نظرة شاملة على عملية التناضح العكسي لمياه البحر",
   "en": ""
  }
 },
 {
  "id": "dsvv202",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 2,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "هندسة مآخذ مياه البحر",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: هندسة مآخذ مياه البحر",
   "en": ""
  }
 },
 {
  "id": "dsvv203",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "هندسة المعالجة الأولية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: هندسة المعالجة الأولية",
   "en": ""
  }
 },
 {
  "id": "dsvv204",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 3,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "منظومات الجرعات الكيميائية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: منظومات الجرعات الكيميائية",
   "en": ""
  }
 },
 {
  "id": "dsvv205",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 1,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "هندسة الأغشية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: هندسة الأغشية",
   "en": ""
  }
 },
 {
  "id": "dsvv206",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 1,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "تشكيلات أنظمة SWRO",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: تشكيلات أنظمة SWRO",
   "en": ""
  }
 },
 {
  "id": "dsvv207",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 3,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "المضخات عالية الضغط والهيدروليكا",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المضخات عالية الضغط والهيدروليكا",
   "en": ""
  }
 },
 {
  "id": "dsvv208",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "أجهزة استرجاع الطاقة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أجهزة استرجاع الطاقة",
   "en": ""
  }
 },
 {
  "id": "dsvv209",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 2,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "هندسة المعالجة اللاحقة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: هندسة المعالجة اللاحقة",
   "en": ""
  }
 },
 {
  "id": "dsvv210",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "المعدات الميكانيكية والكهربائية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المعدات الميكانيكية والكهربائية",
   "en": ""
  }
 },
 {
  "id": "dsvv211",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "منهجية التصميم الكاملة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: منهجية التصميم الكاملة",
   "en": ""
  }
 },
 {
  "id": "dsvv212",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "برامج الهندسة وأدوات التصميم",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: برامج الهندسة وأدوات التصميم",
   "en": ""
  }
 },
 {
  "id": "dsvv213",
  "track": "desalination",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 2,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الطاقة والاقتصاد",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الطاقة والاقتصاد",
   "en": ""
  }
 },
 {
  "id": "dsvv301",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "تشغيل المحطة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: تشغيل المحطة",
   "en": ""
  }
 },
 {
  "id": "dsvv302",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 2,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "مراقبة أداء التناضح العكسي",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مراقبة أداء التناضح العكسي",
   "en": ""
  }
 },
 {
  "id": "dsvv303",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 1,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "تلوث الأغشية والترسبات",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: تلوث الأغشية والترسبات",
   "en": ""
  }
 },
 {
  "id": "dsvv304",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "التنظيف الكيميائي في الموقع",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التنظيف الكيميائي في الموقع",
   "en": ""
  }
 },
 {
  "id": "dsvv305",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "حفظ الأغشية وفحصها بعد الاستخدام",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: حفظ الأغشية وفحصها بعد الاستخدام",
   "en": ""
  }
 },
 {
  "id": "dsvv306",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "استكشاف الأعطال",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: استكشاف الأعطال",
   "en": ""
  }
 },
 {
  "id": "dsvv307",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 1,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "القياس والتحكم",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: القياس والتحكم",
   "en": ""
  }
 },
 {
  "id": "dsvv308",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 1,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "مخططات PFD وP&ID",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مخططات PFD وP&ID",
   "en": ""
  }
 },
 {
  "id": "dsvv309",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "هندسة الصيانة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: هندسة الصيانة",
   "en": ""
  }
 },
 {
  "id": "dsvv310",
  "track": "desalination",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 2,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "إدارة البيئة والصحة والسلامة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: إدارة البيئة والصحة والسلامة",
   "en": ""
  }
 },
 {
  "id": "dsvv401",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 2,
   "figures": 4
  },
  "min": 30,
  "title": {
   "ar": "التحلية الحرارية بالتفصيل",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التحلية الحرارية بالتفصيل",
   "en": ""
  }
 },
 {
  "id": "dsvv402",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 1,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "إدارة المحلول المركّز والهندسة البيئية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: إدارة المحلول المركّز والهندسة البيئية",
   "en": ""
  }
 },
 {
  "id": "dsvv403",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "دراسات حالة صناعية حقيقية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: دراسات حالة صناعية حقيقية",
   "en": ""
  }
 },
 {
  "id": "dsvv404",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "مشروع تصميم SWRO تعليمي كامل",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مشروع تصميم SWRO تعليمي كامل",
   "en": ""
  }
 },
 {
  "id": "dsvv405",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "أحدث الابتكارات والتقنيات المستقبلية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أحدث الابتكارات والتقنيات المستقبلية",
   "en": ""
  }
 },
 {
  "id": "dsvv406",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "التطوير المهني للمهندس",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التطوير المهني للمهندس",
   "en": ""
  }
 },
 {
  "id": "dsvv407",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الإعداد للمقابلات الفنية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الإعداد للمقابلات الفنية",
   "en": ""
  }
 },
 {
  "id": "dsvv408",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "المعجم العربي الإنجليزي الشامل",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المعجم العربي الإنجليزي الشامل",
   "en": ""
  }
 },
 {
  "id": "dsvv409",
  "track": "desalination",
  "level": 4,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "مكتبة المراجع الموحدة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مكتبة المراجع الموحدة",
   "en": ""
  }
 },
 {
  "id": "dwtv101",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 1,
   "examples": 1,
   "figures": 5
  },
  "min": 30,
  "title": {
   "ar": "منظومة مياه الشرب كنظام صحة عامة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: منظومة مياه الشرب كنظام صحة عامة",
   "en": ""
  }
 },
 {
  "id": "dwtv102",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 8,
   "formulas": 3,
   "examples": 2,
   "figures": 3
  },
  "min": 30,
  "title": {
   "ar": "دورة المياه والمصادر",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: دورة المياه والمصادر",
   "en": ""
  }
 },
 {
  "id": "dwtv103",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 8,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "الخصائص الفيزيائية للمياه",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الخصائص الفيزيائية للمياه",
   "en": ""
  }
 },
 {
  "id": "dwtv104",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 8,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "الخصائص الكيميائية للمياه",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الخصائص الكيميائية للمياه",
   "en": ""
  }
 },
 {
  "id": "dwtv105",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 8,
   "formulas": 3,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "كيمياء أساسية للمهندس",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: كيمياء أساسية للمهندس",
   "en": ""
  }
 },
 {
  "id": "dwtv106",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 7,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "الأحياء الدقيقة في مياه الشرب",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الأحياء الدقيقة في مياه الشرب",
   "en": ""
  }
 },
 {
  "id": "dwtv107",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 7,
   "formulas": 1,
   "examples": 0,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الأمراض المنقولة بالمياه",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الأمراض المنقولة بالمياه",
   "en": ""
  }
 },
 {
  "id": "dwtv108",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 8,
   "formulas": 0,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "معايير جودة مياه الشرب",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: معايير جودة مياه الشرب",
   "en": ""
  }
 },
 {
  "id": "dwtv109",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 8,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "أخذ العينات والرصد",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أخذ العينات والرصد",
   "en": ""
  }
 },
 {
  "id": "dwtv110",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 3,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "توصيف المياه الخام واختيار قيم التصميم",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: توصيف المياه الخام واختيار قيم التصميم",
   "en": ""
  }
 },
 {
  "id": "dwtv111",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الحواجز المتعددة واعتمادات الإزالة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الحواجز المتعددة واعتمادات الإزالة",
   "en": ""
  }
 },
 {
  "id": "dwtv112",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "اختيار قطار المعالجة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: اختيار قطار المعالجة",
   "en": ""
  }
 },
 {
  "id": "dwtv113",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 7,
   "formulas": 3,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الرياضيات والوحدات والاتزان الكتلي",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الرياضيات والوحدات والاتزان الكتلي",
   "en": ""
  }
 },
 {
  "id": "dwtv114",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 3,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "نظرية المفاعلات وزمن التلامس",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: نظرية المفاعلات وزمن التلامس",
   "en": ""
  }
 },
 {
  "id": "dwtv115",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 1,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "حماية المصدر",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: حماية المصدر",
   "en": ""
  }
 },
 {
  "id": "dwtv116",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "البيانات وعدم اليقين",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: البيانات وعدم اليقين",
   "en": ""
  }
 },
 {
  "id": "dwtv117",
  "track": "drinking-water",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "حالة الفن وفجوات البحث والقراءات المقترحة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: حالة الفن وفجوات البحث والقراءات المقترحة",
   "en": ""
  }
 },
 {
  "id": "dwtv201",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 8,
   "formulas": 3,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "المآخذ والمصافي وحجز الشوائب",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المآخذ والمصافي وحجز الشوائب",
   "en": ""
  }
 },
 {
  "id": "dwtv202",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 7,
   "formulas": 3,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "المعالجة الأولية والأكسدة المسبقة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المعالجة الأولية والأكسدة المسبقة",
   "en": ""
  }
 },
 {
  "id": "dwtv203",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 2,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "كيمياء التخثير",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: كيمياء التخثير",
   "en": ""
  }
 },
 {
  "id": "dwtv204",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 2,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الخلط السريع",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الخلط السريع",
   "en": ""
  }
 },
 {
  "id": "dwtv205",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 2,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "التلبيد",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التلبيد",
   "en": ""
  }
 },
 {
  "id": "dwtv206",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 2,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الترسيب",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الترسيب",
   "en": ""
  }
 },
 {
  "id": "dwtv207",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 2,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "المروّقات المتقدمة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المروّقات المتقدمة",
   "en": ""
  }
 },
 {
  "id": "dwtv208",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 2,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "التعويم بالهواء المذاب",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التعويم بالهواء المذاب",
   "en": ""
  }
 },
 {
  "id": "dwtv209",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 2,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الترشيح السريع بالجاذبية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الترشيح السريع بالجاذبية",
   "en": ""
  }
 },
 {
  "id": "dwtv210",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الغسيل وتشغيل المرشحات",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الغسيل وتشغيل المرشحات",
   "en": ""
  }
 },
 {
  "id": "dwtv211",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الترشيح البطيء والبدائل",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الترشيح البطيء والبدائل",
   "en": ""
  }
 },
 {
  "id": "dwtv212",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "اختبار الجرة وتحديد الجرعة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: اختبار الجرة وتحديد الجرعة",
   "en": ""
  }
 },
 {
  "id": "dwtv213",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "أنظمة جرعات الكيماويات",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أنظمة جرعات الكيماويات",
   "en": ""
  }
 },
 {
  "id": "dwtv214",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 1,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "البروفيل الهيدروليكي للمحطة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: البروفيل الهيدروليكي للمحطة",
   "en": ""
  }
 },
 {
  "id": "dwtv215",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "خزان الماء النقي وتخطيط الموقع",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: خزان الماء النقي وتخطيط الموقع",
   "en": ""
  }
 },
 {
  "id": "dwtv216",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 0,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "تصميم متكامل لمحطة 50,000 م3/يوم",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: تصميم متكامل لمحطة 50,000 م3/يوم",
   "en": ""
  }
 },
 {
  "id": "dwtv217",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 1,
   "formulas": 1,
   "examples": 0,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "أنماط الفشل وتشخيص الأعطال",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أنماط الفشل وتشخيص الأعطال",
   "en": ""
  }
 },
 {
  "id": "dwtv218",
  "track": "drinking-water",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 0,
   "examples": 0,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "حالة الفن وما لا يزال مفتوحاً",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: حالة الفن وما لا يزال مفتوحاً",
   "en": ""
  }
 },
 {
  "id": "dwtv301",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 2,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "أساسيات التطهير",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أساسيات التطهير",
   "en": ""
  }
 },
 {
  "id": "dwtv302",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 1,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "كيمياء الكلور",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: كيمياء الكلور",
   "en": ""
  }
 },
 {
  "id": "dwtv303",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 2,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "CT والتعطيل وأحواض التماس",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: CT والتعطيل وأحواض التماس",
   "en": ""
  }
 },
 {
  "id": "dwtv304",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 2,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الأوزون والأشعة فوق البنفسجية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الأوزون والأشعة فوق البنفسجية",
   "en": ""
  }
 },
 {
  "id": "dwtv305",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 1,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الكلورامين والمتبقي في الشبكة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الكلورامين والمتبقي في الشبكة",
   "en": ""
  }
 },
 {
  "id": "dwtv306",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 2,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "المنتجات الثانوية للتطهير",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المنتجات الثانوية للتطهير",
   "en": ""
  }
 },
 {
  "id": "dwtv307",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 1,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الاستقرار الكيميائي والتحكم في التآكل",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الاستقرار الكيميائي والتحكم في التآكل",
   "en": ""
  }
 },
 {
  "id": "dwtv308",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 1,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الطحالب والسموم السيانوبكتيرية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الطحالب والسموم السيانوبكتيرية",
   "en": ""
  }
 },
 {
  "id": "dwtv309",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 1,
   "formulas": 1,
   "examples": 0,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الطعم والرائحة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الطعم والرائحة",
   "en": ""
  }
 },
 {
  "id": "dwtv310",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 1,
   "formulas": 1,
   "examples": 1,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الملوثات الناشئة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الملوثات الناشئة",
   "en": ""
  }
 },
 {
  "id": "dwtv311",
  "track": "drinking-water",
  "level": 3,
  "status": "built",
  "counts": {
   "terms": 1,
   "formulas": 0,
   "examples": 0,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "خطة سلامة المياه والخاتمة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: خطة سلامة المياه والخاتمة",
   "en": ""
  }
 },
 {
  "id": "gwvv101",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 1,
   "examples": 1,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "مدخل إلى هندسة المياه الجوفية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مدخل إلى هندسة المياه الجوفية",
   "en": ""
  }
 },
 {
  "id": "gwvv102",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الصخور والمعادن وأصل المسامية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الصخور والمعادن وأصل المسامية",
   "en": ""
  }
 },
 {
  "id": "gwvv103",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "التراكيب الجيولوجية والطبقات والخرائط",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التراكيب الجيولوجية والطبقات والخرائط",
   "en": ""
  }
 },
 {
  "id": "gwvv104",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 1,
   "examples": 3,
   "figures": 3
  },
  "min": 30,
  "title": {
   "ar": "جيولوجيا مصر الإقليمية والخزانات الجوفية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: جيولوجيا مصر الإقليمية والخزانات الجوفية",
   "en": ""
  }
 },
 {
  "id": "gwvv105",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "الدورة الهيدرولوجية والميزان المائي",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الدورة الهيدرولوجية والميزان المائي",
   "en": ""
  }
 },
 {
  "id": "gwvv106",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "النطاق غير المشبع والمنطقة المشبعة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: النطاق غير المشبع والمنطقة المشبعة",
   "en": ""
  }
 },
 {
  "id": "gwvv107",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 3
  },
  "min": 30,
  "title": {
   "ar": "المسامية وأنواعها",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المسامية وأنواعها",
   "en": ""
  }
 },
 {
  "id": "gwvv108",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "النفاذية والتوصيل الهيدروليكي",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: النفاذية والتوصيل الهيدروليكي",
   "en": ""
  }
 },
 {
  "id": "gwvv109",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "الناقلية ومعاملات التخزين",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الناقلية ومعاملات التخزين",
   "en": ""
  }
 },
 {
  "id": "gwvv110",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 2,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "أنواع الخزانات الجوفية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أنواع الخزانات الجوفية",
   "en": ""
  }
 },
 {
  "id": "gwvv111",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "الهيد والضاغط والسطح البيزومتري",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الهيد والضاغط والسطح البيزومتري",
   "en": ""
  }
 },
 {
  "id": "gwvv112",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 3
  },
  "min": 30,
  "title": {
   "ar": "السريان: دارسي، السرعة الفعلية، وشبكات السريان",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: السريان: دارسي، السرعة الفعلية، وشبكات السريان",
   "en": ""
  }
 },
 {
  "id": "gwvv113",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "معادلات السريان والظروف الحدية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: معادلات السريان والظروف الحدية",
   "en": ""
  }
 },
 {
  "id": "gwvv114",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "التغذية والتفريغ والينابيع والأنهار",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التغذية والتفريغ والينابيع والأنهار",
   "en": ""
  }
 },
 {
  "id": "gwvv115",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 0,
   "examples": 2,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "قراءة السجلات والخرائط وقواعد البيانات",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: قراءة السجلات والخرائط وقواعد البيانات",
   "en": ""
  }
 },
 {
  "id": "gwvv116",
  "track": "groundwater",
  "level": 1,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 3,
   "examples": 3,
   "figures": 2
  },
  "min": 30,
  "title": {
   "ar": "الرياضيات والوحدات والتحليل الإحصائي اللازم",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الرياضيات والوحدات والتحليل الإحصائي اللازم",
   "en": ""
  }
 },
 {
  "id": "gwvv201",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "منهجية الاستكشاف ودراسة المكتب",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: منهجية الاستكشاف ودراسة المكتب",
   "en": ""
  }
 },
 {
  "id": "gwvv202",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 1,
   "examples": 3,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "الاستشعار عن بعد وGIS في الاستكشاف",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الاستشعار عن بعد وGIS في الاستكشاف",
   "en": ""
  }
 },
 {
  "id": "gwvv203",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 0,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "مبادئ الجيوفيزياء وحدود التفسير",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: مبادئ الجيوفيزياء وحدود التفسير",
   "en": ""
  }
 },
 {
  "id": "gwvv204",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 1,
   "examples": 2,
   "figures": 1
  },
  "min": 30,
  "title": {
   "ar": "المقاومة الكهربائية والجس الكهربائي VES",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: المقاومة الكهربائية والجس الكهربائي VES",
   "en": ""
  }
 },
 {
  "id": "gwvv205",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 2,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "التصوير المقاومي ERT والاستقطاب المستحث IP",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: التصوير المقاومي ERT والاستقطاب المستحث IP",
   "en": ""
  }
 },
 {
  "id": "gwvv206",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الكهرومغناطيسي TEM/EM وVLF",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الكهرومغناطيسي TEM/EM وVLF",
   "en": ""
  }
 },
 {
  "id": "gwvv207",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 1,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "السيزمي والجاذبية والمغناطيسية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: السيزمي والجاذبية والمغناطيسية",
   "en": ""
  }
 },
 {
  "id": "gwvv208",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 3,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الرادار الأرضي GPR",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الرادار الأرضي GPR",
   "en": ""
  }
 },
 {
  "id": "gwvv209",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 6,
   "formulas": 0,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الجس في الآبار (Borehole Logging)",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الجس في الآبار (Borehole Logging)",
   "en": ""
  }
 },
 {
  "id": "gwvv210",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 1,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الأعمال الحقلية والمساحة والتوثيق",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الأعمال الحقلية والمساحة والتوثيق",
   "en": ""
  }
 },
 {
  "id": "gwvv211",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 2,
   "examples": 3,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "أخذ العينات وتحليل المياه في الموقع",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: أخذ العينات وتحليل المياه في الموقع",
   "en": ""
  }
 },
 {
  "id": "gwvv212",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 4,
   "formulas": 0,
   "examples": 2,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "الاختبارات الحقلية التمهيدية",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: الاختبارات الحقلية التمهيدية",
   "en": ""
  }
 },
 {
  "id": "gwvv213",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "تقرير التحقيق واختيار موقع الحفر",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: تقرير التحقيق واختيار موقع الحفر",
   "en": ""
  }
 },
 {
  "id": "gwvv214",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "تمارين تفسير محلولة",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: تمارين تفسير محلولة",
   "en": ""
  }
 },
 {
  "id": "gwvv215",
  "track": "groundwater",
  "level": 2,
  "status": "built",
  "counts": {
   "terms": 5,
   "formulas": 0,
   "examples": 0,
   "figures": 0
  },
  "min": 30,
  "title": {
   "ar": "حالة الفن وفجوات البحث",
   "en": ""
  },
  "summary": {
   "ar": "فصل من المجلد: حالة الفن وفجوات البحث",
   "en": ""
  }
 }
]);
})();
