/* صفحة محاضرة من مواد الدكتور راني: أوراق المراجعة + ملف الواجب. لا محتوى مؤلَّف هنا. */
window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};

window.TOPIC_CONTENT["gw-dewatering"] = {
 "id": "gw-dewatering",
 "track": "groundwater",
 "title": {
  "ar": "نزح المياه والتدعيم",
  "en": ""
 },
 "summary": {
  "ar": "اختيار نظام نزح المياه وحساباته، من Assignment 02 وأوراق المراجعة. الصفحة تغطي ما في الملفات: اختيار النظام وحساب النقاط والتصرف؛ أنظمة التدعيم نفسها مش في الملفات فمش على الصفحة.",
  "en": ""
 },
 "minutes": 25,
 "levels": [
  {
   "n": 1,
   "kind": "understand",
   "goal": {
    "ar": "تعرف أنظمة نزح المياه الأربعة، ومتى يُستخدم كل واحد، وحد الشفط اللي بيحكم نقاط السحب.",
    "en": ""
   },
   "lesson": {
    "intro": {
     "ar": "من جدول الأنظمة وشرح حد الشفط في أوراق المراجعة، ومن Assignment 02.",
     "en": ""
    },
    "blocks": [
     {
      "t": "h",
      "ar": "متى يُستخدم كل نظام"
     },
     {
      "t": "table",
      "caption": {
       "ar": "جدول الأنظمة كما ورد في أوراق المراجعة.",
       "en": ""
      },
      "head": [
       {
        "ar": "النظام",
        "en": ""
       },
       {
        "ar": "متى يُستخدم",
        "en": ""
       }
      ],
      "rows": [
       [
        {
         "ar": "Sump pumping",
         "en": ""
        },
        {
         "ar": "ضحل، تربة متماسكة قليلة النفاذية، تسرب بسيط، مستقر",
         "en": ""
        }
       ],
       [
        {
         "ar": "Single-stage wellpoints",
         "en": ""
        },
        {
         "ar": "رمل، خفض متوسط (حوالي 5 م أو أقل)",
         "en": ""
        }
       ],
       [
        {
         "ar": "Multi-stage wellpoints",
         "en": ""
        },
        {
         "ar": "حفر أعمق في رمل مع مساحة لمصاطب (Benches)",
         "en": ""
        }
       ],
       [
        {
         "ar": "Deep wells + submersible pumps",
         "en": ""
        },
        {
         "ar": "حفر عميق، نفاذية عالية (رمل وزلط)، مفيش مساحة للمصاطب",
         "en": ""
        }
       ]
      ]
     },
     {
      "t": "p",
      "ar": "حد الشفط في نقاط السحب: بتشتغل بالشفط. نظريًا أقصى رفع حوالي 10 م، وعمليًا حوالي 5 إلى 6 م بسبب Suction-lift وHydraulic losses، عشان كده نعمل مراحل (Stages) للأعمق."
     },
     {
      "t": "p",
      "ar": "ليه نقاط كتير متقاربة؟ في الرمل الناعم كل نقطة بتصرف قليل، فبنوزع التجميع على نقاط كتير صغيرة حول الحفر."
     },
     {
      "t": "callout",
      "kind": "note",
      "title": {
       "ar": "خلاصة للحفظ",
       "en": ""
      },
      "ar": "ضحل ومتماسك = Sump · رمل حتى 5 م = Wellpoints · أعمق + مصاطب = Multi-stage · أعمق + مفيش مساحة = Deep wells."
     }
    ]
   },
   "map": {
    "root": {
     "ar": "نزح المياه والتدعيم",
     "en": ""
    },
    "branches": [
     {
      "label": {
       "ar": "الأنظمة الأربعة ومتى تُستخدم",
       "en": ""
      },
      "children": [
       {
        "ar": "Sump",
        "en": ""
       },
       {
        "ar": "Wellpoints",
        "en": ""
       },
       {
        "ar": "Multi-stage",
        "en": ""
       },
       {
        "ar": "Deep wells",
        "en": ""
       }
      ]
     },
     {
      "label": {
       "ar": "حد الشفط",
       "en": ""
      },
      "children": [
       {
        "ar": "10 م نظريًا",
        "en": ""
       },
       {
        "ar": "5 إلى 6 م عمليًا",
        "en": ""
       },
       {
        "ar": "مراحل للأعمق",
        "en": ""
       }
      ]
     },
     {
      "label": {
       "ar": "الحساب",
       "en": ""
      },
      "children": [
       {
        "ar": "N = المحيط ÷ المسافة",
        "en": ""
       },
       {
        "ar": "Q = N × q",
        "en": ""
       },
       {
        "ar": "Q = K·i·A",
        "en": ""
       }
      ]
     }
    ]
   },
   "quiz": [
    {
     "kind": "case",
     "q": {
      "ar": "An excavation in sand is 4 m deep. The groundwater table is 1 m below ground level. Which is a reasonable preliminary dewatering option for the moderate drawdown?",
      "en": ""
     },
     "options": [
      {
       "ar": "Single-stage wellpoints",
       "en": "Single-stage wellpoints"
      },
      {
       "ar": "Deep wells are always mandatory",
       "en": "Deep wells are always mandatory"
      },
      {
       "ar": "Sump pumping is always safest",
       "en": "Sump pumping is always safest"
      },
      {
       "ar": "No dewatering is needed",
       "en": "No dewatering is needed"
      }
     ],
     "answer": 0,
     "tag": "concept",
     "explain": {
      "ar": "خفض محدود حوالي 3 م في رمل: نقاط سحب مرحلة واحدة كافية.",
      "en": ""
     }
    },
    {
     "kind": "case",
     "q": {
      "ar": "A 12 m deep excavation is planned in sandy soil. Sufficient working space is available for stable benches. Which alternative can be considered instead of deep wells?",
      "en": ""
     },
     "options": [
      {
       "ar": "One row of conventional wellpoints at surface",
       "en": "One row of conventional wellpoints at surface"
      },
      {
       "ar": "Multi-stage wellpoints installed on benches",
       "en": "Multi-stage wellpoints installed on benches"
      },
      {
       "ar": "Surface runoff channels only",
       "en": "Surface runoff channels only"
      },
      {
       "ar": "No groundwater control",
       "en": "No groundwater control"
      }
     ],
     "answer": 1,
     "tag": "concept",
     "explain": {
      "ar": "المصاطب تسمح بتركيب نقاط سحب على مراحل متتابعة، فنعدي حد الشفط.",
      "en": ""
     }
    },
    {
     "kind": "case",
     "q": {
      "ar": "A 14 m deep excavation is planned in highly permeable sand and gravel with restricted space for benches. Which is a reasonable preliminary choice?",
      "en": ""
     },
     "options": [
      {
       "ar": "Only surface sump pumping",
       "en": "Only surface sump pumping"
      },
      {
       "ar": "Single-stage wellpoints",
       "en": "Single-stage wellpoints"
      },
      {
       "ar": "Deep wells with submersible pumps",
       "en": "Deep wells with submersible pumps"
      },
      {
       "ar": "No system is necessary",
       "en": "No system is necessary"
      }
     ],
     "answer": 2,
     "tag": "concept",
     "explain": {
      "ar": "عمق كبير ونفاذية عالية ومفيش مصاطب: آبار عميقة بمضخات غاطسة.",
      "en": ""
     }
    },
    {
     "kind": "case",
     "q": {
      "ar": "A shallow excavation in low-permeability cohesive soil receives only minor seepage. The excavation base and slopes are stable. Which approach can be considered?",
      "en": ""
     },
     "options": [
      {
       "ar": "Sump pumping with controlled collection",
       "en": "Sump pumping with controlled collection"
      },
      {
       "ar": "Large deep-well field is always necessary",
       "en": "Large deep-well field is always necessary"
      },
      {
       "ar": "Several stages of wellpoints are always required",
       "en": "Several stages of wellpoints are always required"
      },
      {
       "ar": "No inspection of stability is needed",
       "en": "No inspection of stability is needed"
      }
     ],
     "answer": 0,
     "tag": "concept",
     "explain": {
      "ar": "التسرب قليل والتربة مستقرة: سحب بالحوض مع تجميع منظم.",
      "en": ""
     }
    },
    {
     "kind": "concept",
     "q": {
      "ar": "In fine sand with relatively low individual well yields, why might multiple closely spaced wellpoints be advantageous?",
      "en": ""
     },
     "options": [
      {
       "ar": "Each wellpoint must produce a very large flow",
       "en": "Each wellpoint must produce a very large flow"
      },
      {
       "ar": "They distribute collection through many small intake points",
       "en": "They distribute collection through many small intake points"
      },
      {
       "ar": "They remove the need for a vacuum pump",
       "en": "They remove the need for a vacuum pump"
      },
      {
       "ar": "They always work in impermeable clay",
       "en": "They always work in impermeable clay"
      }
     ],
     "answer": 1,
     "tag": "concept",
     "explain": {
      "ar": "كل نقطة تصرف قليل، فالتجميع يتوزع على نقاط كتير صغيرة حول الحفر.",
      "en": ""
     }
    },
    {
     "kind": "concept",
     "q": {
      "ar": "What mainly limits the drawdown achievable from one stage of conventional suction wellpoints?",
      "en": ""
     },
     "options": [
      {
       "ar": "Diameter of excavation only",
       "en": "Diameter of excavation only"
      },
      {
       "ar": "Colour of the wellpoint pipe",
       "en": "Colour of the wellpoint pipe"
      },
      {
       "ar": "Suction-lift and hydraulic losses",
       "en": "Suction-lift and hydraulic losses"
      },
      {
       "ar": "Number of excavation machines",
       "en": "Number of excavation machines"
      }
     ],
     "answer": 2,
     "tag": "concept",
     "explain": {
      "ar": "مبدأ الشفط: أقصى رفع نظري حوالي 10 م والعملي حوالي 5 إلى 6 م بسبب الفواقد الهيدروليكية.",
      "en": ""
     }
    }
   ]
  },
  {
   "n": 2,
   "kind": "apply",
   "goal": {
    "ar": "تحسب عدد نقاط السحب على خط مقفول، والتصرف الكلي، وأثر K على التصرف.",
    "en": ""
   },
   "lesson": {
    "intro": {
     "ar": "المعادلات الثلاث كما وردت في أوراق المراجعة، وأمثلة Assignment 02.",
     "en": ""
    },
    "blocks": [
     {
      "t": "formula",
      "lines": [
       "N = Perimeter ÷ Spacing"
      ],
      "cap": {
       "ar": "عدد النقاط على خط مقفول.",
       "en": ""
      },
      "noteKind": "lesson"
     },
     {
      "t": "formula",
      "lines": [
       "Q = N × q"
      ],
      "cap": {
       "ar": "التصرف الكلي لو كل النقط متساوية.",
       "en": ""
      },
      "noteKind": "lesson"
     },
     {
      "t": "formula",
      "lines": [
       "Q = K · i · A"
      ],
      "cap": {
       "ar": "قانون دارسي: التصرف يتناسب طرديًا مع K، فلو K زادت مع ثبات السمك والميل، التسرب بيزيد.",
       "en": ""
      },
      "noteKind": "lesson"
     },
     {
      "t": "p",
      "ar": "مثال من Assignment 02: محيط الخط 120 م والمسافة 2 م، فـ N = 120 ÷ 2 = 60 نقطة. ولو 60 نقطة كل واحدة تصرف 1.5 م3/ساعة، فـ Q = 60 × 1.5 = 90 م3/ساعة."
     },
     {
      "t": "callout",
      "kind": "note",
      "title": {
       "ar": "حدود الأرقام",
       "en": ""
      },
      "ar": "قيم المسافة بين النقاط والتصرف الفردي في Assignment 02 افتراضات تمرين مبسطة، وليست معايير تصميم معتمدة."
     }
    ]
   },
   "example": {
    "title": {
     "ar": "مثال محلول — عدد النقاط والتصرف الكلي (Assignment 02)",
     "en": ""
    },
    "lead": {
     "ar": "خط نقاط سحب مقفول محيطه 120 م والمسافة بين النقاط 2 م، وكل نقطة تصرف 1.5 م3/ساعة. المطلوب: عدد النقاط، والتصرف الكلي.",
     "en": ""
    },
    "given": [
     {
      "k": {
       "ar": "المعطيات كما وردت في Assignment 02",
       "en": ""
      },
      "v": "Perimeter = 120 m · Spacing = 2 m · q = 1.5 m³/h"
     }
    ],
    "steps": [
     {
      "h": {
       "ar": "الخطوة 1",
       "en": ""
      },
      "calc": [
       "N = 120 ÷ 2 = 60 wellpoints"
      ],
      "note": ""
     },
     {
      "h": {
       "ar": "الخطوة 2",
       "en": ""
      },
      "calc": [
       "Q = 60 × 1.5 = 90 m³/h"
      ],
      "note": ""
     }
    ],
    "verdict": {
     "ar": "60 نقطة سحب، وتصرف كلي 90 م3/ساعة بافتراض تشغيل كل النقاط بنفس التصرف.",
     "en": ""
    }
   },
   "exam": {
    "intro": {
     "ar": "أسئلة على حساب النقاط والتصرف وأثر K، من Assignment 02. النجاح من 70%.",
     "en": ""
    },
    "questions": [
     {
      "kind": "calc",
      "q": {
       "ar": "A closed wellpoint line follows a 120 m perimeter. If the specified nominal spacing is 2 m, how many wellpoints are needed for a preliminary evenly spaced estimate?",
       "en": ""
      },
      "options": [
       {
        "ar": "30 wellpoints",
        "en": "30 wellpoints"
       },
       {
        "ar": "40 wellpoints",
        "en": "40 wellpoints"
       },
       {
        "ar": "60 wellpoints",
        "en": "60 wellpoints"
       },
       {
        "ar": "120 wellpoints",
        "en": "120 wellpoints"
       }
      ],
      "answer": 2,
      "tag": "calc",
      "explain": {
       "ar": "N = 120 ÷ 2 = 60 wellpoints.",
       "en": ""
      }
     },
     {
      "kind": "calc",
      "q": {
       "ar": "If 60 wellpoints each discharge 1.5 m3/h, what is the total nominal pumping rate, ignoring losses and nonuniformity?",
       "en": ""
      },
      "options": [
       {
        "ar": "40 m3/h",
        "en": "40 m3/h"
       },
       {
        "ar": "60 m3/h",
        "en": "60 m3/h"
       },
       {
        "ar": "90 m3/h",
        "en": "90 m3/h"
       },
       {
        "ar": "120 m3/h",
        "en": "120 m3/h"
       }
      ],
      "answer": 2,
      "tag": "calc",
      "explain": {
       "ar": "Q = 60 × 1.5 = 90 m3/h.",
       "en": ""
      }
     },
     {
      "kind": "concept",
      "q": {
       "ar": "For the same saturated thickness and hydraulic gradient, if soil hydraulic conductivity K increases, how does potential seepage flow generally change?",
       "en": ""
      },
      "options": [
       {
        "ar": "It generally increases",
        "en": "It generally increases"
       },
       {
        "ar": "It becomes zero",
        "en": "It becomes zero"
       },
       {
        "ar": "It is independent of K",
        "en": "It is independent of K"
       },
       {
        "ar": "It must decrease",
        "en": "It must decrease"
       }
      ],
      "answer": 0,
      "tag": "calc",
      "explain": {
       "ar": "من قانون دارسي: Q يتناسب طرديًا مع K عند ثبات باقي العوامل.",
       "en": ""
      }
     },
     {
      "kind": "case",
      "q": {
       "ar": "Which information set is most useful before finalizing a dewatering system selection?",
       "en": ""
      },
      "options": [
       {
        "ar": "Only excavation depth",
        "en": "Only excavation depth"
       },
       {
        "ar": "Only the available pump brand",
        "en": "Only the available pump brand"
       },
       {
        "ar": "Soil layers, K, groundwater head, target drawdown, site geometry and stability",
        "en": "Soil layers, K, groundwater head, target drawdown, site geometry and stability"
       },
       {
        "ar": "Only the number of workers",
        "en": "Only the number of workers"
       }
      ],
      "answer": 2,
      "tag": "concept",
      "explain": {
       "ar": "الاختيار يعتمد على طبقات التربة وK ومنسوب المياه والخفض المطلوب وهندسة الموقع والاستقرار، مش العمق وبس.",
       "en": ""
      }
     }
    ]
   }
  },
  {
   "n": 3,
   "kind": "decide",
   "goal": {
    "ar": "تختار النظام من بيانات الموقع، وتفرّق بين ما يحكم الاختيار وما لا يحكمه.",
    "en": ""
   },
   "lesson": {
    "intro": {
     "ar": "قاعدة الاختيار من أوراق المراجعة، والحالات الستة في Assignment 02.",
     "en": ""
    },
    "blocks": [
     {
      "t": "p",
      "ar": "قبل الاختيار لازم نعرف: طبقات التربة، K، منسوب المياه، الخفض المطلوب، هندسة الموقع، والاستقرار (مش العمق وبس)."
     },
     {
      "t": "ul",
      "items": [
       {
        "ar": "حفر 4 م في رمل ومنسوب المياه 1 م: خفض محدود حوالي 3 م، فنقاط سحب مرحلة واحدة كافية.",
        "en": ""
       },
       {
        "ar": "حفر 12 م في رمل مع مساحة مصاطب: مراحل متتابعة على المصاطب، فنعدي حد الشفط.",
        "en": ""
       },
       {
        "ar": "حفر 14 م ونفاذية عالية بلا مساحة: آبار عميقة بمضخات غاطسة.",
        "en": ""
       },
       {
        "ar": "حفر ضحل في تربة متماسكة وتسرب بسيط ومستقر: سحب بالحوض مع تجميع منظم.",
        "en": ""
       },
       {
        "ar": "رمل ناعم بتصرف قليل لكل نقطة: نقاط كتير متقاربة توزّع التجميع.",
        "en": ""
       },
       {
        "ar": "الحد الحاكم في مرحلة واحدة: الرفع بالشفط والفقد الهيدروليكي، مش عمق الحفر.",
        "en": ""
       }
      ]
     },
     {
      "t": "p",
      "ar": "الحالات الستة دي هي أسئلة Assignment 02 نفسها، ومحلولة في بنك المصدر باختيارها وتعليلها."
     }
    ]
   },
   "decision": {
    "title": {
     "ar": "قرار: اختيار نظام نزح المياه لموقع حفر",
     "en": ""
    },
    "scenario": {
     "ar": "أمامك موقع حفر ومعطياته: العمق، ومنسوب المياه، وطبقات التربة وقيمتها K، والمساحة المتاحة للمصاطب، والخفض المطلوب، وحالة الاستقرار. المطلوب اختيار نظام نزح مبدئي مع تعليل، لا حساب فقط، والقول صراحة بما لا تعرفه عن الموقع.",
     "en": ""
    },
    "roles": [
     {
      "ar": "مهندس التصميم: يبني الحساب ويحدد المعادلة والوحدات.",
      "en": ""
     },
     {
      "ar": "مهندس الموقع: يقيس ويسجل ما يجده على الأرض.",
      "en": ""
     },
     {
      "ar": "مدير المشروع: يوازن الوقت والكلفة والمسؤولية.",
      "en": ""
     },
     {
      "ar": "الجهة التنظيمية: تسأل عن الأساس المرجعي والحدود.",
      "en": ""
     },
     {
      "ar": "المالك: يتحمل أثر القرار على التشغيل.",
      "en": ""
     }
    ],
    "steps": [
     {
      "ar": "اكتب المعطيات التي بين يديك ومصدر كل واحدة، وافصل المقيس من المفترض.",
      "en": ""
     },
     {
      "ar": "اختر المعادلة من الملف واكتب حدودها بوحداتها قبل التعويض.",
      "en": ""
     },
     {
      "ar": "اذكر ما لا تعرفه صراحة، ولا تملأ الفراغ برقم بلا مصدر.",
      "en": ""
     },
     {
      "ar": "اعرض خيارين على الأقل مع أثر كل خيار على التشغيل والكلفة.",
      "en": ""
     },
     {
      "ar": "اكتب القرار ومن يتحمله ومن يراجعه.",
      "en": ""
     }
    ],
    "record": [
     {
      "ar": "المعطيات ووحداتها ومصدرها",
      "en": ""
     },
     {
      "ar": "النظام المختار وسبب استبعاد البدائل",
      "en": ""
     },
     {
      "ar": "ما لا تعرفه وما ستحتاجه من فحص",
      "en": ""
     },
     {
      "ar": "من يراجع القرار",
      "en": ""
     }
    ],
    "good": {
     "ar": "قرار يذكر المعطيات الستة، ويستبعد الأنظمة الأخرى بسبب مكتوب من الملف، ويصرّح بما ينقصه قبل التصميم.",
     "en": ""
    }
   },
   "interview": [
    {
     "q": {
      "ar": "حفر 14 م في رمل وزلط عالي النفاذية ومفيش مساحة للمصاطب: تختار إيه وليه؟",
      "en": ""
     },
     "a": {
      "ar": "آبار عميقة بمضخات غاطسة: عمق كبير ونفاذية عالية ومفيش مساحة للمصاطب.",
      "en": ""
     },
     "hint": {
      "ar": "الحفر عميق والتربة عالية النفاذية ولا توجد مساحة كافية للمصاطب.",
      "en": ""
     }
    },
    {
     "q": {
      "ar": "ليه بنعمل مراحل متتابعة بدل مرحلة شفط واحدة في الحفر الأعمق؟",
      "en": ""
     },
     "a": {
      "ar": "لأن حد الشفط في نقاط السحب حوالي 5 إلى 6 م عمليًا بسبب Suction-lift والفواقد الهيدروليكية، فبنعمل مراحل للأعمق.",
      "en": ""
     },
     "hint": {
      "ar": "اربط إجابتك بمبدأ الرفع بالشفط وليس بعمق الحفر فقط.",
      "en": ""
     }
    },
    {
     "q": {
      "ar": "إيه المعلومات اللي لازم تكون معاك قبل ما تختار نظام النزح؟",
      "en": ""
     },
     "a": {
      "ar": "طبقات التربة، K، منسوب المياه، الخفض المطلوب، هندسة الموقع، والاستقرار. مش العمق وبس.",
      "en": ""
     },
     "hint": {
      "ar": "اختيار النظام لا يعتمد على عمق الحفر وحده.",
      "en": ""
     }
    }
   ]
  }
 ],
 "related": [],
 "volume": 0,
 "source": {
  "file": "Groundwater Hydrology – Exam Prep + Assignment 02",
  "hash": "",
  "kind": "exam-prep + assignment bundle"
 },
 "counts": {
  "terms": 6,
  "formulas": 3,
  "examples": 1,
  "figures": 0
 },
 "bank": [
  {
   "tag": "concept",
   "q": {
    "ar": "An excavation in sand is 4 m deep. The groundwater table is 1 m below ground level. Which is a reasonable preliminary dewatering option for the moderate drawdown?",
    "en": ""
   },
   "a": {
    "ar": "single-stage wellpoints",
    "en": ""
   }
  },
  {
   "tag": "concept",
   "q": {
    "ar": "A 12 m deep excavation is planned in sandy soil. Sufficient working space is available for stable benches. Which alternative can be considered instead of deep wells?",
    "en": ""
   },
   "a": {
    "ar": "multi-stage wellpoints on benches",
    "en": ""
   }
  },
  {
   "tag": "concept",
   "q": {
    "ar": "A 14 m deep excavation is planned in highly permeable sand and gravel with restricted space for benches. Which is a reasonable preliminary choice?",
    "en": ""
   },
   "a": {
    "ar": "deep wells with submersible pumps",
    "en": ""
   }
  },
  {
   "tag": "concept",
   "q": {
    "ar": "A shallow excavation in low-permeability cohesive soil receives only minor seepage. The excavation base and slopes are stable. Which approach can be considered?",
    "en": ""
   },
   "a": {
    "ar": "sump pumping with controlled collection",
    "en": ""
   }
  },
  {
   "tag": "concept",
   "q": {
    "ar": "In fine sand with relatively low individual well yields, why might multiple closely spaced wellpoints be advantageous?",
    "en": ""
   },
   "a": {
    "ar": "they distribute collection through many small intake points",
    "en": ""
   }
  },
  {
   "tag": "concept",
   "q": {
    "ar": "What mainly limits the drawdown achievable from one stage of conventional suction wellpoints?",
    "en": ""
   },
   "a": {
    "ar": "suction-lift and hydraulic losses",
    "en": ""
   }
  },
  {
   "tag": "calc",
   "q": {
    "ar": "A closed wellpoint line follows a 120 m perimeter. If the specified nominal spacing is 2 m, how many wellpoints are needed for a preliminary evenly spaced estimate?",
    "en": ""
   },
   "a": {
    "ar": "60 wellpoints",
    "en": ""
   }
  },
  {
   "tag": "calc",
   "q": {
    "ar": "If 60 wellpoints each discharge 1.5 m3/h, what is the total nominal pumping rate, ignoring losses and nonuniformity?",
    "en": ""
   },
   "a": {
    "ar": "90 m3/h",
    "en": ""
   }
  },
  {
   "tag": "calc",
   "q": {
    "ar": "For the same saturated thickness and hydraulic gradient, if soil hydraulic conductivity K increases, how does potential seepage flow generally change?",
    "en": ""
   },
   "a": {
    "ar": "it generally increases",
    "en": ""
   }
  },
  {
   "tag": "concept",
   "q": {
    "ar": "Which information set is most useful before finalizing a dewatering system selection?",
    "en": ""
   },
   "a": {
    "ar": "soil layers, K, groundwater head, target drawdown, site geometry and stability",
    "en": ""
   }
  }
 ]
};
