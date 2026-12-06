/* ==========================================================================
   Topic content in three levels: cl-seepage (canal lining).
   Level 1 understand, level 2 compute, level 3 decide.
   Generated once from the earlier single-page topic, then edited by hand.
   ========================================================================== */
window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};
window.TOPIC_CONTENT['cl-seepage'] = {
  "id": "cl-seepage",
  "track": "canal-lining",
  "title": {
    "ar": "فواقد التسرب: حسابها وتقييم جدوى التبطين",
    "en": "Seepage losses: computing them and testing whether lining pays"
  },
  "summary": {
    "ar": "ثلاثة مستويات: تفهم الفواقد ومصادرها، ثم تحسبها وتقيّم الجدوى، ثم تقرر أين تُنفق الميزانية وتدافع عن القرار.",
    "en": "Three levels: understand losses and their sources, compute them and test viability, then decide where the budget goes and defend the decision."
  },
  "minutes": 95,
  "levels": [
    {
      "n": 1,
      "kind": "understand",
      "goal": {
        "ar": "تفهم من أين يذهب الماء، وتميّز التسرب من بقية الفواقد، وتقرأ المقطع والمحيط المبلل.",
        "en": "Understand where the water goes, tell seepage from other losses, and read the section and wetted perimeter."
      },
      "lesson": {
        "intro": {
          "ar": "قناة ترابية بطول خمسة كيلومترات تفقد ماءً كل يوم، ولا أحد يرى أين يذهب. هذا الموضوع يعطي طريقة لحساب الفقد، وتحويله إلى رقم سنوي، ثم قرار مكتوب: هل يستحق التبطين تكلفته أم لا.",
          "en": "A five-kilometre earthen canal loses water every day and nobody sees where it goes. This topic gives a method to compute the loss, turn it into an annual figure, and reach a written decision: is lining worth its cost, or not."
        },
        "blocks": [
          {
            "t": "p",
            "ar": "الخطأ الشائع في هذا الموضوع هو البدء بالحل. يبدأ كثيرون بـ«نبطّن القناة» ثم يبحثون عن تبرير. الترتيب الصحيح معاكس: نعرف أولًا كم نفقد، ونعرف من أين، ثم نختبر إن كان إصلاح ذلك يستحق ما سيدفع.",
            "en": "The common mistake is to start with the solution. Many begin with \"line the canal\" and then look for a justification. The correct order is the reverse: find out how much is lost and where, then test whether fixing it is worth what it costs."
          },
          {
            "t": "h",
            "ar": "١. أين يذهب الماء",
            "en": "1. Where the water goes"
          },
          {
            "t": "p",
            "ar": "ما يسمى «فواقد القناة» ليس شيئًا واحدًا. هو أربعة مصادر مختلفة، لكل واحد سبب وعلاج مختلف:",
            "en": "What we call canal losses is not one thing. It is four different sources, each with its own cause and its own remedy:"
          },
          {
            "t": "ul",
            "items": [
              {
                "ar": "<strong>التسرب</strong> عبر قاع القناة وجوانبها إلى التربة. هو المصدر الأكبر عادة، وهو الوحيد الذي يعالجه التبطين مباشرة.",
                "en": "<strong>Seepage</strong> through the bed and banks into the soil. Usually the largest, and the only one lining addresses directly."
              },
              {
                "ar": "<strong>التبخر</strong> من سطح الماء المكشوف. يزداد في الصيف وفي القنوات العريضة البطيئة، ولا يوقفه التبطين.",
                "en": "<strong>Evaporation</strong> from the exposed water surface. It grows in summer and in wide, slow canals, and lining does not stop it."
              },
              {
                "ar": "<strong>فواقد المنشآت</strong> عند السحارات والهدارات والبوابات غير المحكمة، وهي فواقد موضعية يمكن رصدها بالعين.",
                "en": "<strong>Structure losses</strong> at culverts, weirs and leaking gates. These are local and visible."
              },
              {
                "ar": "<strong>فواقد التشغيل</strong> من زيادة التصريف أو سوء المناوبات أو السحب غير المقنن على طول القناة.",
                "en": "<strong>Operating losses</strong> from over-release, poor rotation or unauthorised offtakes along the canal."
              }
            ]
          },
          {
            "t": "p",
            "ar": "التمييز بينها ليس تنظيمًا أكاديميًا. لو قدّرت أن قناتك تفقد 15% وقررت التبطين، ثم تبيّن أن نصف الفقد من بوابة غير محكمة، ستكون قد أنفقت المال على الجزء الخطأ.",
            "en": "Telling them apart is not academic housekeeping. If you estimate 15% loss and decide to line, then discover half of it comes from one leaking gate, you have spent the money on the wrong part."
          },
          {
            "t": "h",
            "ar": "٢. كيف نقيس التسرب",
            "en": "2. How seepage is measured"
          },
          {
            "t": "p",
            "ar": "ثلاث طرق عملية، مرتبة من الأقوى إلى الأسرع. الطريقة الأولى تُعطي رقمًا يمكن الدفاع عنه، والثانية تُعطي تقديرًا سريعًا، والثالثة تُعطي رقمًا أوليًا قبل النزول إلى الموقع.",
            "en": "Three practical methods, from strongest to fastest. The first gives a number you can defend, the second a quick estimate, the third a first figure before going to site."
          },
          {
            "t": "h3",
            "ar": "أ) طريقة الاستمرارية: الداخل ناقص الخارج",
            "en": "a) Continuity: inflow minus outflow"
          },
          {
            "t": "p",
            "ar": "قِس التصرف الداخل عند بداية المقطع والتصرف الخارج عند نهايته، في نفس الوقت، على نفس المنسوب. الفرق هو الفقد الكلي في ذلك المقطع، ويُقسم على المساحة المبللة ليعطي معدلًا لكل متر مربع.",
            "en": "Measure the inflow at the head of the reach and the outflow at its end, at the same time and the same water level. The difference is the total loss in that reach; divide it by the wetted area to get a rate per square metre."
          },
          {
            "t": "formula",
            "lines": [
              "Q_loss = Q_in − Q_out   (m³/s)",
              "q_s = Q_loss × 86,400 / A_w   (m³/m²/day)"
            ],
            "cap": {
              "ar": "معامل 86,400 يحوّل الثانية إلى يوم. القياس يجب أن يكون في حالة استقرار، بلا سحب أو تصريف جانبي أثناءه.",
              "en": "The 86,400 factor converts seconds to a day. The measurement must be at steady state, with no offtakes or inflow during the test."
            }
          },
          {
            "t": "p",
            "ar": "الشرط الحرج هنا هو دقة قياس التصرف. إذا كان خطأ القياس ±5% والفرق المقاس 4%، فالنتيجة بلا معنى. لذلك تُستخدم في القنوات الصغيرة هدارات أو مقاييس معايرة، وفي الكبيرة أجهزة دوبلر أو التخفيف.",
            "en": "The critical condition is flow measurement accuracy. If measurement error is ±5% and the measured difference is 4%, the result means nothing. So small canals use weirs or calibrated sections, and large ones use Doppler or dilution gauging."
          },
          {
            "t": "callout",
            "kind": "warn",
            "title": {
              "ar": "تحقق قبل أن تثق",
              "en": "Check before you trust"
            },
            "ar": "قِس التصرف مرتين على الأقل في يومين مختلفين. إذا اختلف الرقمان أكثر من 20%، فالمشكلة في القياس أو في وجود سحب جانبي، لا في القناة.",
            "en": "Measure the flow at least twice on two different days. If the two figures differ by more than 20%, the problem is the measurement or an unnoticed offtake, not the canal."
          },
          {
            "t": "h3",
            "ar": "ب) تجربة الحوض المدرّج: قياس مباشر",
            "en": "b) Ponding test: direct measurement"
          },
          {
            "t": "p",
            "ar": "تُغلق قطعة من القناة بسدادتين، وتُملأ إلى منسوب معلوم، ثم يُقاس هبوط المنسوب مع الزمن. هذا يقيس التسرب مباشرة، بلا حاجة لقياس تصرف، لكنه يحتاج ماءً وأيامًا وتجفيفًا.",
            "en": "Close a length of canal with two plugs, fill it to a known level, and record the fall of that level over time. This measures seepage directly, without flow gauging, but it needs water, days and dewatering."
          },
          {
            "t": "formula",
            "lines": [
              "q_s = (A_water × Δh) / (Δt × A_w)"
            ],
            "cap": {
              "ar": "A_water مساحة سطح الماء في الحوض، Δh الهبوط بالمتر، Δt الزمن بالأيام، A_w المساحة المبللة للقاع والجوانب.",
              "en": "A_water is the pond surface area, Δh the fall in metres, Δt the time in days, and A_w the wetted area of bed and banks."
            }
          },
          {
            "t": "p",
            "ar": "احسب التبخر في نفس الفترة واطرحه، وإلا حسبته تسربًا. وفي الأيام الحارة يكون التبخر من حوض صغير بسرعة قد تصل إلى نسبة معتبرة من الهبوط.",
            "en": "Subtract evaporation over the same period, or you will count it as seepage. On hot days a small pond can evaporate a noticeable share of the fall."
          },
          {
            "t": "h3",
            "ar": "ج) تقدير دارسي: رقم أولي",
            "en": "c) Darcy estimate: a first figure"
          },
          {
            "t": "p",
            "ar": "التسرب جريان في وسط مسامي، فيخضع لقانون دارسي. للمقاطع الترابية القريبة من التشبع، يمكن تقدير التدرج الهيدروليكي بين 0.1 و0.3 من عمق الماء إلى عرض القناة، ثم يُضرب في الموصلية الهيدروليكية للتربة:",
            "en": "Seepage is flow through a porous medium, so it follows Darcy's law. For near-saturated earthen sections, the hydraulic gradient can be estimated between 0.1 and 0.3, from water depth against canal width, then multiplied by the soil's hydraulic conductivity:"
          },
          {
            "t": "formula",
            "lines": [
              "q_s = k × i"
            ],
            "cap": {
              "ar": "k بالموصلية الهيدروليكية (م/يوم) من اختبار موقعي أو معملي، وi التدرج الهيدروليكي التقديري.",
              "en": "k is hydraulic conductivity in m/day from a field or laboratory test, i the estimated hydraulic gradient."
            }
          },
          {
            "t": "p",
            "ar": "هذا تقدير، لا قياس. يُستخدم لاختيار ما إذا كان الموقع يستحق تجربة حوض أصلًا، ولا يُستخدم في تقرير جدوى نهائي.",
            "en": "This is an estimate, not a measurement. Use it to decide whether a site deserves a ponding test at all, never in a final feasibility report."
          },
          {
            "t": "h",
            "ar": "٣. المساحة المبللة: شكل القناة يحدد الخسارة",
            "en": "3. Wetted area: shape sets the loss"
          },
          {
            "t": "p",
            "ar": "التسرب يتناسب مع السطح الملامس للماء، لا مع طول القناة وحده. قناة عميقة ضيقة تفقد أقل من قناة عريضة ضحلة تحمل نفس التصرف، لأن سطحها المبلل أصغر. لذلك يُحسب المحيط المبلل أولًا.",
            "en": "Seepage scales with the wetted surface, not with canal length alone. A deep narrow canal loses less than a wide shallow one carrying the same flow, because its wetted surface is smaller. So compute the wetted perimeter first."
          },
          {
            "t": "formula",
            "lines": [
              "P = b + 2y √(1 + m²)",
              "A_w = P × L"
            ],
            "cap": {
              "ar": "b عرض القاع، y عمق الماء، m الميل الأفقي لكل وحدة رأسية (1.5 يعني 1.5H : 1V)، L طول المقطع.",
              "en": "b is bed width, y water depth, m the horizontal slope per unit vertical (1.5 means 1.5H : 1V), and L the reach length."
            }
          },
          {
            "t": "figure",
            "caption": {
              "ar": "مقطع قناة شبه منحرفة: عرض القاع b، عمق الماء y، وميل الجانب 1.5H:1V. الخط المتقطع هو المحيط المبلل الذي تُحسب عليه الفواقد.",
              "en": "Trapezoidal canal section: bed width b, water depth y, side slope 1.5H:1V. The dashed line is the wetted perimeter the losses are computed on."
            },
            "svg": "\n<svg viewBox=\"0 0 560 230\" role=\"img\" aria-label=\"Canal cross section\">\n  <defs>\n    <pattern id=\"hatch\" width=\"7\" height=\"7\" patternTransform=\"rotate(45)\" patternUnits=\"userSpaceOnUse\">\n      <line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"7\" stroke=\"#c8bda6\" stroke-width=\"1.6\"/>\n    </pattern>\n  </defs>\n  <line x1=\"20\" y1=\"77\" x2=\"540\" y2=\"77\" stroke=\"#c9c1af\" stroke-width=\"1\" stroke-dasharray=\"3 4\"/>\n  <polygon points=\"70,77 180,150 380,150 490,77\" fill=\"#f5f2ea\" stroke=\"#0d5c63\" stroke-width=\"2\"/>\n  <polygon points=\"100,97 460,97 380,150 180,150\" fill=\"#dcebe9\" stroke=\"none\"/>\n  <line x1=\"100\" y1=\"97\" x2=\"460\" y2=\"97\" stroke=\"#0d5c63\" stroke-width=\"1.6\" stroke-dasharray=\"6 3\"/>\n  <polygon points=\"70,77 180,150 380,150 490,77\" fill=\"url(#hatch)\" opacity=\".55\" stroke=\"none\"/>\n  <line x1=\"180\" y1=\"150\" x2=\"380\" y2=\"150\" stroke=\"#0d5c63\" stroke-width=\"3\"/>\n  <g stroke=\"#41535d\" stroke-width=\"1\" fill=\"#41535d\" font-family=\"Plex Arabic, sans-serif\" font-size=\"12\">\n    <line x1=\"180\" y1=\"168\" x2=\"380\" y2=\"168\"/>\n    <line x1=\"180\" y1=\"163\" x2=\"180\" y2=\"173\"/><line x1=\"380\" y1=\"163\" x2=\"380\" y2=\"173\"/>\n    <text x=\"280\" y=\"186\" text-anchor=\"middle\">b = 6.0 m</text>\n    <line x1=\"280\" y1=\"97\" x2=\"280\" y2=\"150\"/>\n    <line x1=\"275\" y1=\"97\" x2=\"285\" y2=\"97\"/><line x1=\"275\" y1=\"150\" x2=\"285\" y2=\"150\"/>\n    <text x=\"292\" y=\"128\" text-anchor=\"start\">y = 1.6 m</text>\n    <text x=\"96\" y=\"62\" text-anchor=\"middle\">1.5H : 1V</text>\n    <text x=\"486\" y=\"62\" text-anchor=\"middle\">1.5H : 1V</text>\n    <text x=\"520\" y=\"118\" text-anchor=\"middle\" fill=\"#0d5c63\" font-weight=\"600\">P</text>\n    <line x1=\"512\" y1=\"122\" x2=\"452\" y2=\"112\" stroke=\"#0d5c63\"/>\n  </g>\n</svg>"
          },
          {
            "t": "h",
            "ar": "٤. أرقام استرشادية",
            "en": "4. Indicative figures"
          },
          {
            "t": "p",
            "ar": "الجدول التالي نطاقات شائعة في أدبيات الري للتقدير الأولي فقط. لا تُدخل رقمًا منه في تقرير جدوى دون معايرة على موقعك: التربة والتنفيذ والعمق كلها تغيّر النتيجة أضعافًا.",
            "en": "The table gives ranges common in irrigation literature for first estimates only. Never carry a number from it into a feasibility report without site calibration: soil, workmanship and depth change the result several-fold."
          },
          {
            "t": "table",
            "caption": {
              "ar": "معدلات تسرب استرشادية. المصدر العام: أدلة الري والقنوات، وتُستبدل بقياس موقعي.",
              "en": "Indicative seepage rates. General source: irrigation and canal manuals; replace with a site measurement."
            },
            "head": [
              {
                "ar": "حالة القاع والجوانب",
                "en": "Bed and bank condition"
              },
              {
                "ar": "معدل التسرب (م³/م²/يوم)",
                "en": "Seepage rate (m³/m²/day)"
              },
              {
                "ar": "ملاحظة",
                "en": "Note"
              }
            ],
            "rows": [
              [
                {
                  "ar": "رملية جيدة النفاذية",
                  "en": "Pervious sand"
                },
                {
                  "ar": "0.30 – 1.00",
                  "en": "0.30 – 1.00"
                },
                {
                  "ar": "أعلى نطاق، يحتاج قياسًا مؤكدًا",
                  "en": "Upper range, confirm by test"
                }
              ],
              [
                {
                  "ar": "طميية رملية",
                  "en": "Sandy loam"
                },
                {
                  "ar": "0.08 – 0.30",
                  "en": "0.08 – 0.30"
                },
                {
                  "ar": "الأكثر شيوعًا في الترع الترابية",
                  "en": "Most common in earthen canals"
                }
              ],
              [
                {
                  "ar": "طينية متماسكة",
                  "en": "Cohesive clay"
                },
                {
                  "ar": "0.02 – 0.08",
                  "en": "0.02 – 0.08"
                },
                {
                  "ar": "تتشقق صيفًا فيزيد التسرب",
                  "en": "Cracks in summer, raising loss"
                }
              ],
              [
                {
                  "ar": "خرسانة بفواصل مسدودة",
                  "en": "Concrete, sealed joints"
                },
                {
                  "ar": "0.005 – 0.020",
                  "en": "0.005 – 0.020"
                },
                {
                  "ar": "الفواصل هي مصدر الفقد",
                  "en": "Joints are the loss path"
                }
              ],
              [
                {
                  "ar": "خرسانة قديمة متشققة",
                  "en": "Old cracked concrete"
                },
                {
                  "ar": "0.03 – 0.10",
                  "en": "0.03 – 0.10"
                },
                {
                  "ar": "قد تقترب من الترابية",
                  "en": "Can approach an unlined canal"
                }
              ],
              [
                {
                  "ar": "غشاء صناعي سليم",
                  "en": "Sound geomembrane"
                },
                {
                  "ar": "0.001 – 0.005",
                  "en": "0.001 – 0.005"
                },
                {
                  "ar": "الفقد من التمزق والوصلات",
                  "en": "Loss comes from tears and seams"
                }
              ]
            ],
            "numeric": [
              1
            ]
          },
          {
            "t": "callout",
            "kind": "note",
            "title": {
              "ar": "لماذا النطاق واسع إلى هذا الحد؟",
              "en": "Why the range is so wide"
            },
            "ar": "لأن التسرب ليس خاصية تربة فقط. هو خاصية تربة وتدرج هيدروليكي وسطح ملامس. قناة في تربة طميية بعمق متر قد تفقد ضعف قناة في نفس التربة بعمق نصف متر، لنفس المساحة المبللة.",
            "en": "Because seepage is not a soil property alone. It is soil, gradient and contact surface together. A canal one metre deep in sandy loam can lose twice as much as a half-metre canal in the same soil with the same wetted area."
          }
        ]
      },
      "map": {
        "root": {
          "ar": "فواقد التسرب والجدوى",
          "en": "Seepage loss and viability"
        },
        "branches": [
          {
            "label": {
              "ar": "القياس",
              "en": "Measurement"
            },
            "children": [
              {
                "ar": "الاستمرارية: داخل − خارج",
                "en": "Continuity: in − out"
              },
              {
                "ar": "تجربة الحوض المدرّج",
                "en": "Ponding test"
              },
              {
                "ar": "دارسي: q = k·i",
                "en": "Darcy: q = k·i"
              },
              {
                "ar": "طرح التبخر والتكرار",
                "en": "Subtract evaporation, repeat"
              }
            ]
          },
          {
            "label": {
              "ar": "الحساب",
              "en": "Computation"
            },
            "children": [
              {
                "ar": "المحيط المبلل P",
                "en": "Wetted perimeter P"
              },
              {
                "ar": "المساحة المبللة A_w = P·L",
                "en": "Wetted area A_w = P·L"
              },
              {
                "ar": "الوفر السنوي",
                "en": "Annual saving"
              },
              {
                "ar": "الوحدات: م³/يوم ← م³/سنة",
                "en": "Units: m³/day → m³/yr"
              }
            ]
          },
          {
            "label": {
              "ar": "الاقتصاد",
              "en": "Economics"
            },
            "children": [
              {
                "ar": "قيمة الماء البديلة",
                "en": "Alternative water value"
              },
              {
                "ar": "معامل العائد CRF",
                "en": "Capital recovery factor"
              },
              {
                "ar": "المنفعة / التكلفة",
                "en": "Benefit / cost"
              },
              {
                "ar": "تحليل الحساسية",
                "en": "Sensitivity"
              }
            ]
          },
          {
            "label": {
              "ar": "القرار",
              "en": "Decision"
            },
            "children": [
              {
                "ar": "تبطين كامل",
                "en": "Full lining"
              },
              {
                "ar": "تبطين جزئي",
                "en": "Partial lining"
              },
              {
                "ar": "معالجة موضعية",
                "en": "Local repair"
              },
              {
                "ar": "رفض مكتوب بالأرقام",
                "en": "Documented refusal"
              }
            ]
          },
          {
            "label": {
              "ar": "الأخطاء",
              "en": "Failure modes"
            },
            "children": [
              {
                "ar": "قياس تصرف غير دقيق",
                "en": "Inaccurate flow gauging"
              },
              {
                "ar": "تجاهل فواقد المنشآت",
                "en": "Ignoring structure losses"
              },
              {
                "ar": "نسيان الصيانة والأعشاب",
                "en": "Forgetting maintenance and weeds"
              },
              {
                "ar": "افتراض بلا مصدر",
                "en": "Unsourced assumption"
              }
            ]
          }
        ]
      },
      "quiz": [
        {
          "q": {
            "ar": "أي مصدر من مصادر الفقد يعالجه التبطين مباشرة؟",
            "en": "Which loss source does lining address directly?"
          },
          "options": [
            {
              "ar": "التسرب عبر القاع والجوانب",
              "en": "Seepage through bed and banks"
            },
            {
              "ar": "التبخر",
              "en": "Evaporation"
            },
            {
              "ar": "السحب غير المقنن",
              "en": "Unauthorised offtake"
            }
          ],
          "answer": 0,
          "tag": "concept",
          "explain": {
            "ar": "التبطين يقطع مسار الماء في التربة. التبخر والسحب يبقيان، وكلاهما يحتاج إجراءً آخر.",
            "en": "Lining cuts the path through the soil. Evaporation and offtake remain and need different measures."
          }
        },
        {
          "q": {
            "ar": "ما وحدة معدل التسرب q_s؟",
            "en": "What is the unit of the seepage rate q_s?"
          },
          "options": [
            {
              "ar": "م³/يوم",
              "en": "m³/day"
            },
            {
              "ar": "م³/م²/يوم",
              "en": "m³/m²/day"
            },
            {
              "ar": "م/ث",
              "en": "m/s"
            }
          ],
          "answer": 1,
          "tag": "concept",
          "explain": {
            "ar": "معدل لكل وحدة مساحة مبللة. التصرف الكلي Q_loss وحده يكون م³/يوم.",
            "en": "A rate per unit wetted area. Total discharge Q_loss is in m³/day."
          }
        },
        {
          "q": {
            "ar": "أي طريقة تعطي رقم تسرب يمكن الدفاع عنه أمام جهة ممولة؟",
            "en": "Which method gives a seepage figure you can defend to a funder?"
          },
          "options": [
            {
              "ar": "جدول من كتاب",
              "en": "A table from a book"
            },
            {
              "ar": "تجربة حوض أو قياس تصرف موثوق",
              "en": "A ponding test or reliable flow gauging"
            },
            {
              "ar": "تقدير بالعين",
              "en": "Visual estimate"
            }
          ],
          "answer": 1,
          "tag": "field",
          "explain": {
            "ar": "الجدول للتقدير الأولي. القرار يحتاج قياس الموقع نفسه.",
            "en": "Tables are for first estimates. A decision needs a measurement of that site."
          }
        },
        {
          "q": {
            "ar": "ماذا يحدث للمحيط المبلل إذا زاد عمق الماء في نفس القناة؟",
            "en": "What happens to the wetted perimeter as water depth rises in the same canal?"
          },
          "options": [
            {
              "ar": "يزيد",
              "en": "It increases"
            },
            {
              "ar": "ينقص",
              "en": "It decreases"
            },
            {
              "ar": "لا يتغير",
              "en": "It stays the same"
            }
          ],
          "answer": 0,
          "tag": "concept",
          "explain": {
            "ar": "P = b + 2y√(1+m²)، فالزيادة في y تزيد الطول الملامس للماء، ومنه المساحة المبللة.",
            "en": "P = b + 2y√(1+m²), so a rise in y lengthens the wetted surface and the wetted area."
          }
        },
        {
          "q": {
            "ar": "أي عبارة صحيحة عن الفاقد الكلي في القناة؟",
            "en": "Which statement about total canal loss is correct?"
          },
          "options": [
            {
              "ar": "يساوي التسرب دائمًا",
              "en": "It always equals seepage"
            },
            {
              "ar": "يجمع التسرب والتبخر وفواقد المنشآت والتشغيل",
              "en": "It combines seepage, evaporation, structure and operating losses"
            },
            {
              "ar": "يُقاس بالعين",
              "en": "It is measured by eye"
            }
          ],
          "answer": 1,
          "tag": "concept",
          "explain": {
            "ar": "أربعة مصادر مختلفة، ولذلك يُفصل بينها قبل أي قرار تبطين.",
            "en": "Four different sources, which is why they are separated before any lining decision."
          }
        },
        {
          "q": {
            "ar": "لماذا تُحسب المساحة المبللة A_w قبل أي حساب مالي؟",
            "en": "Why is wetted area A_w computed before any financial calculation?"
          },
          "options": [
            {
              "ar": "لأنها أساس كل رقم لاحق",
              "en": "Because everything later rests on it"
            },
            {
              "ar": "لأنها مطلوبة في العقد",
              "en": "Because the contract asks for it"
            },
            {
              "ar": "لأنها تعطي التبخر",
              "en": "Because it gives evaporation"
            }
          ],
          "answer": 0,
          "tag": "concept",
          "explain": {
            "ar": "الوفر = فرق المعدل × المساحة المبللة × الزمن، فالمساحة هي الرابط بين المعدل والتصرف.",
            "en": "Saving = rate difference × wetted area × time, so the area links the rate to the discharge."
          }
        }
      ]
    },
    {
      "n": 2,
      "kind": "compute",
      "goal": {
        "ar": "تحسب الفواقد والوفر والجدوى بأرقام مشروعك، وتصل إلى نسبة منفعة إلى تكلفة تدافع عنها.",
        "en": "Compute losses, saving and viability with your own project numbers, and reach a benefit-cost ratio you can defend."
      },
      "lesson": {
        "intro": {
          "ar": "المستوى الثاني يحوّل الفهم إلى حساب. المعادلات هنا قليلة، والانتباه كله في الوحدات وفي ترتيب الخطوات.",
          "en": "Level two turns understanding into computation. The formulas are few; the attention goes to units and the order of steps."
        },
        "blocks": [
          {
            "t": "h",
            "ar": "٥. من الفواقد إلى الوفر",
            "en": "5. From losses to saving"
          },
          {
            "t": "p",
            "ar": "بعد أن يصبح لديك معدل تسرب مقاس، يصبح الوفر حسابًا مباشرًا: الفرق بين معدل التسرب قبل التبطين وبعده، مضروبًا في المساحة المبللة وفي عدد أيام السنة.",
            "en": "Once you have a measured seepage rate, the saving is direct arithmetic: the difference between the unlined and lined rate, multiplied by wetted area and by the days in a year."
          },
          {
            "t": "formula",
            "lines": [
              "Q_saved = (q_unlined − q_lined) × A_w × 365"
            ],
            "cap": {
              "ar": "النتيجة بالمتر المكعب في السنة، وهي الوحدة التي تُقارن بها التكلفة.",
              "en": "The result is in cubic metres per year, the unit that compares against cost."
            }
          },
          {
            "t": "p",
            "ar": "هذا الوفر هيدروليكي، أي ماء يبقى في القناة. قيمته المالية ليست سعر البيع دائمًا: في الري المدعوم، قيمة الماء الموفَّر هي قيمة استخدامه البديل، أي ما كان سيُنتج لو وصل إلى أرض أخرى أو خُزّن أو لم يُضخ من بئر.",
            "en": "This saving is hydraulic: water that stays in the canal. Its money value is not always a sale price. Under subsidised irrigation, the value of saved water is its alternative use: what it would have produced on other land, in storage, or as groundwater not pumped."
          },
          {
            "t": "h",
            "ar": "٦. هل يستحق التبطين تكلفته؟",
            "en": "6. Is lining worth its cost?"
          },
          {
            "t": "p",
            "ar": "التكلفة الرأسمالية للتبطين تُدفع مرة واحدة، والوفر يتكرر سنويًا. المقارنة الصحيحة ليست بين التكلفة والوفر السنوي مباشرة، بل بين قسط سنوي مكافئ للتكلفة والوفر السنوي. القسط يُحسب بمعامل العائد الرأسمالي:",
            "en": "The capital cost of lining is paid once; the saving repeats every year. The correct comparison is not cost against annual saving, but an annual equivalent of the cost against the annual saving. That annual equivalent uses the capital recovery factor:"
          },
          {
            "t": "formula",
            "lines": [
              "CRF = i(1+i)ⁿ / ((1+i)ⁿ − 1)",
              "Annual cost = Capital × CRF"
            ],
            "cap": {
              "ar": "i سعر الفائدة الحقيقي، n عمر المنشأ بالسنوات. عند 12% وعشرين سنة يكون المعامل 0.1339.",
              "en": "i is the real discount rate, n the design life in years. At 12% over twenty years the factor is 0.1339."
            }
          },
          {
            "t": "p",
            "ar": "ثم تُقارن: نسبة المنفعة إلى التكلفة = الوفر السنوي × قيمة الماء ÷ القسط السنوي. إذا كانت أقل من واحد، فالتبطين لا يُبرر بقيمة الماء وحدها في هذا الموقع، وهذا نتيجة مشروعة تُكتب كما هي.",
            "en": "Then compare: benefit-cost ratio equals annual saving times water value, divided by the annual cost. Below one, lining is not justified by water value alone at that site, and that is a legitimate result to write down as it stands."
          },
          {
            "t": "ul",
            "items": [
              {
                "ar": "إذا كانت النسبة أقل من 1: ابحث عن المنافع غير المائية قبل أن ترفض، ثم ارفض إن بقيت أقل.",
                "en": "Below 1: look for the non-water benefits before rejecting, then reject if it stays below."
              },
              {
                "ar": "بين 1 و1.3: النتيجة حساسة لكل افتراض. لا تُبنَ على رقم واحد.",
                "en": "Between 1 and 1.3: the result is sensitive to every assumption. Do not rest it on one number."
              },
              {
                "ar": "أعلى من 1.3: القرار متين أمام تغير معقول في التكلفة أو القيمة.",
                "en": "Above 1.3: the decision holds against a reasonable change in cost or value."
              }
            ]
          },
          {
            "t": "callout",
            "kind": "pro",
            "title": {
              "ar": "ما لا يدخل في الحساب عادة ويجب أن يدخل",
              "en": "What usually gets left out and should not"
            },
            "ar": "تكلفة إزالة الأعشاب سنويًا، وفقد الأرض عند الجوانب، وتكلفة إعادة التأهيل الدوري للقناة الترابية، وتأثير السرعة على منشآت التحكم، وأثر تقليل الرشح على الأراضي المجاورة. في مواقع كثيرة تُغيّر هذه البنود القرار وحده.",
            "en": "Annual weed removal, land lost along the banks, periodic rehabilitation of the earthen canal, the effect of higher velocity on control structures, and the effect of reduced seepage on adjacent land. At many sites these items alone change the decision."
          }
        ]
      },
      "example": {
        "title": {
          "ar": "قناة بطول 5 كم: من القياس إلى القرار",
          "en": "A 5 km canal: from measurement to decision"
        },
        "lead": {
          "ar": "المثال كامل بالأرقام. الافتراضات المالية توضيحية وتُستبدل بأسعار مشروعك؛ الحساب الهيدروليكي هو المقصود تعلمه.",
          "en": "A complete numerical example. The financial assumptions are illustrative and must be replaced with your project's prices; the hydraulic computation is what you are learning."
        },
        "given": [
          {
            "k": {
              "ar": "طول المقطع L",
              "en": "Reach length L"
            },
            "v": "5,000 m"
          },
          {
            "k": {
              "ar": "عرض القاع b",
              "en": "Bed width b"
            },
            "v": "6.0 m"
          },
          {
            "k": {
              "ar": "ميل الجانب m",
              "en": "Side slope m"
            },
            "v": "1.5 H : 1 V"
          },
          {
            "k": {
              "ar": "عمق الماء y",
              "en": "Water depth y"
            },
            "v": "1.6 m"
          },
          {
            "k": {
              "ar": "موصلية التربة k",
              "en": "Soil conductivity k"
            },
            "v": "0.50 m/day"
          },
          {
            "k": {
              "ar": "التدرج التقديري i",
              "en": "Assumed gradient i"
            },
            "v": "0.15"
          },
          {
            "k": {
              "ar": "تسرب البطانة المقترحة",
              "en": "Proposed lining seepage"
            },
            "v": "0.012 m³/m²/day"
          },
          {
            "k": {
              "ar": "تكلفة التبطين",
              "en": "Lining cost"
            },
            "v": "420 EGP/m²"
          },
          {
            "k": {
              "ar": "قيمة الماء الموفَّر",
              "en": "Value of saved water"
            },
            "v": "0.75 EGP/m³"
          },
          {
            "k": {
              "ar": "الفائدة والعمر",
              "en": "Rate and life"
            },
            "v": "12% / 20 yr"
          }
        ],
        "steps": [
          {
            "h": {
              "ar": "الخطوة 1: المحيط المبلل",
              "en": "Step 1: wetted perimeter"
            },
            "calc": [
              "P = b + 2y√(1 + m²)",
              "P = 6.0 + 2(1.6)√(1 + 2.25)",
              "P = 6.0 + 5.769 = 11.77 m"
            ]
          },
          {
            "h": {
              "ar": "الخطوة 2: المساحة المبللة",
              "en": "Step 2: wetted area"
            },
            "calc": [
              "A_w = P × L = 11.77 × 5,000",
              "A_w = 58,844 m²"
            ]
          },
          {
            "h": {
              "ar": "الخطوة 3: معدل التسرب الحالي",
              "en": "Step 3: current seepage rate"
            },
            "calc": [
              "q = k × i = 0.50 × 0.15",
              "q = 0.075 m³/m²/day"
            ],
            "note": {
              "ar": "لو توفرت تجربة حوض، يُستخدم رقمها بدلًا من هذا التقدير.",
              "en": "If a ponding test exists, use its figure instead of this estimate."
            }
          },
          {
            "h": {
              "ar": "الخطوة 4: الفقد السنوي قبل التبطين",
              "en": "Step 4: annual loss before lining"
            },
            "calc": [
              "Q_loss = 0.075 × 58,844 = 4,413 m³/day",
              "Annual = 4,413 × 365 = 1,610,866 m³/yr"
            ]
          },
          {
            "h": {
              "ar": "الخطوة 5: الفقد بعد التبطين",
              "en": "Step 5: loss after lining"
            },
            "calc": [
              "Q_lined = 0.012 × 58,844 = 706 m³/day",
              "Annual = 706 × 365 = 257,740 m³/yr"
            ]
          },
          {
            "h": {
              "ar": "الخطوة 6: الوفر",
              "en": "Step 6: the saving"
            },
            "calc": [
              "Q_saved = 4,413 − 706 = 3,707 m³/day",
              "Annual saving = 3,707 × 365 = 1,353,127 m³/yr"
            ]
          },
          {
            "h": {
              "ar": "الخطوة 7: قيمة الوفر",
              "en": "Step 7: value of the saving"
            },
            "calc": [
              "Benefit = 1,353,127 × 0.75",
              "Benefit = 1,014,845 EGP/yr"
            ]
          },
          {
            "h": {
              "ar": "الخطوة 8: التكلفة والقسط السنوي",
              "en": "Step 8: capital and annual cost"
            },
            "calc": [
              "Capital = 58,844 × 420 = 24,714,652 EGP",
              "CRF(12%, 20) = 0.1339",
              "Annual cost = 24,714,652 × 0.1339 = 3,308,767 EGP/yr"
            ]
          },
          {
            "h": {
              "ar": "الخطوة 9: الاختبار",
              "en": "Step 9: the test"
            },
            "calc": [
              "B/C = 1,014,845 / 3,308,767 = 0.31",
              "Payback = 24,714,652 / 1,014,845 = 24.4 years"
            ],
            "note": {
              "ar": "العمر المصمم 20 سنة، فالاسترداد البسيط أطول من عمر البطانة.",
              "en": "Design life is 20 years, so simple payback runs longer than the lining's life."
            }
          }
        ],
        "sensitivity": {
          "title": {
            "ar": "الخطوة 10: حساسية النتيجة لقيمة الماء",
            "en": "Step 10: sensitivity to water value"
          },
          "head": [
            {
              "ar": "قيمة الماء (جنيه/م³)",
              "en": "Water value (EGP/m³)"
            },
            {
              "ar": "الوفر السنوي (جنيه)",
              "en": "Annual benefit (EGP)"
            },
            {
              "ar": "المنفعة/التكلفة",
              "en": "B/C"
            }
          ],
          "rows": [
            [
              "0.75",
              "1,014,845",
              "0.31"
            ],
            [
              "1.50",
              "2,029,691",
              "0.61"
            ],
            [
              "2.50",
              "3,382,818",
              "1.02"
            ],
            [
              "3.00",
              "4,059,382",
              "1.23"
            ]
          ]
        },
        "verdict": {
          "ar": "<strong>القرار:</strong> عند قيمة ماء 0.75 جنيه للمتر المكعب، التبطين غير مبرر بقيمة الماء وحدها في هذا الموقع: النسبة 0.31 والاسترداد 24.4 سنة مقابل عمر 20 سنة. لا يُرفض المشروع بهذا، بل يُعاد فتحه بثلاثة أسئلة: ما قيمة الماء البديلة الحقيقية عند هذا الموقع؟ وكم توفّر إزالة الأعشاب وإعادة التأهيل سنويًا؟ وهل تبطين جزئي لأضعف 1.5 كم يعطي نسبة أفضل بكلفة أقل؟ إن كانت القيمة 2.5 جنيه أو أكثر، تنقلب النتيجة إلى 1.02 وتصبح الحساسية نفسها هي القرار.",
          "en": "<strong>Decision:</strong> at a water value of 0.75 EGP/m³, lining is not justified by water value alone here: B/C is 0.31 and payback 24.4 years against a 20-year life. That does not close the project; it reopens it with three questions: what is the real alternative value of water at this site, how much does weed control and rehabilitation save each year, and would lining only the weakest 1.5 km give a better ratio at lower cost? At 2.5 EGP/m³ or above the ratio crosses to 1.02, and that sensitivity is itself the decision."
        }
      },
      "exam": {
        "intro": null,
        "questions": [
          {
            "q": {
              "ar": "أي مصدر من مصادر الفقد لا يعالجه تبطين القناة؟",
              "en": "Which loss source is not addressed by lining the canal?"
            },
            "options": [
              {
                "ar": "التسرب عبر القاع",
                "en": "Seepage through the bed"
              },
              {
                "ar": "التبخر من سطح الماء المكشوف",
                "en": "Evaporation from the exposed water surface"
              },
              {
                "ar": "التسرب عبر الجوانب",
                "en": "Seepage through the banks"
              },
              {
                "ar": "التسرب عبر فواصل البطانة القديمة",
                "en": "Seepage through joints of an old lining"
              }
            ],
            "answer": 1,
            "explain": {
              "ar": "التبطين يقطع مسار الماء في التربة، لكن سطح الماء يبقى مكشوفًا للهواء. التبخر لا يتغير بالتبطين، بل قد تزيد نسبته من إجمالي الفقد لأن الفقد الكلي ينخفض.",
              "en": "Lining cuts the path through the soil, but the water surface stays exposed to air. Evaporation is unchanged by lining, and can even grow as a share of total loss as the total falls."
            }
          },
          {
            "q": {
              "ar": "قناة شبه منحرفة عرض قاعها 4.0 م، وعمق الماء 1.2 م، وميل الجانب 2.0H:1V. ما المحيط المبلل؟",
              "en": "A trapezoidal canal has bed width 4.0 m, water depth 1.2 m and side slope 2.0H:1V. What is the wetted perimeter?"
            },
            "options": [
              {
                "ar": "8.00 م",
                "en": "8.00 m"
              },
              {
                "ar": "9.37 م",
                "en": "9.37 m"
              },
              {
                "ar": "10.40 م",
                "en": "10.40 m"
              },
              {
                "ar": "6.40 م",
                "en": "6.40 m"
              }
            ],
            "answer": 1,
            "explain": {
              "ar": "P = b + 2y√(1+m²) = 4.0 + 2(1.2)√5 = 4.0 + 5.37 = 9.37 م. الرقم 8.00 ناتج نسيان الجذر، و10.40 ناتج جمع 2y مرتين.",
              "en": "P = b + 2y√(1+m²) = 4.0 + 2(1.2)√5 = 4.0 + 5.37 = 9.37 m. The 8.00 option comes from dropping the square root; 10.40 from adding 2y twice."
            }
          },
          {
            "q": {
              "ar": "ما الذي تقيسه تجربة الحوض المدرّج مباشرة؟",
              "en": "What does a ponding test measure directly?"
            },
            "options": [
              {
                "ar": "التبخر من سطح القناة",
                "en": "Evaporation from the canal surface"
              },
              {
                "ar": "معدل التسرب عبر القاع والجوانب",
                "en": "The seepage rate through bed and banks"
              },
              {
                "ar": "خشونة القناة بعد التبطين",
                "en": "Canal roughness after lining"
              },
              {
                "ar": "التصرف الداخل عند رأس القناة",
                "en": "Inflow at the canal head"
              }
            ],
            "answer": 1,
            "explain": {
              "ar": "تُغلق قطعة من القناة وتُملأ، ويُقاس هبوط المنسوب مع الزمن. الناتج تسرب مباشر، بشرط طرح التبخر في نفس الفترة.",
              "en": "A length is plugged and filled, and the fall in level is recorded over time. The result is direct seepage, provided evaporation over the same period is subtracted."
            }
          },
          {
            "q": {
              "ar": "إذا تضاعفت الموصلية الهيدروليكية للتربة مع ثبات التدرج، فإن التسرب:",
              "en": "If soil hydraulic conductivity doubles at constant gradient, seepage:"
            },
            "options": [
              {
                "ar": "يتضاعف",
                "en": "doubles"
              },
              {
                "ar": "يبقى ثابتًا",
                "en": "stays the same"
              },
              {
                "ar": "ينخفض إلى النصف",
                "en": "halves"
              },
              {
                "ar": "يتضاعف أربع مرات",
                "en": "quadruples"
              }
            ],
            "answer": 0,
            "explain": {
              "ar": "قانون دارسي خطي في k: q = k·i. مضاعفة k تضاعف q ما دام التدرج ثابتًا، وهو ما يفسر حساسية النتيجة لنوع التربة.",
              "en": "Darcy's law is linear in k: q = k·i. Doubling k doubles q at constant gradient, which is why the result is so sensitive to soil type."
            }
          },
          {
            "q": {
              "ar": "مساحة مبللة 30,000 م² ومعدل تسرب 0.06 م³/م²/يوم. ما الفقد اليومي؟",
              "en": "Wetted area 30,000 m² and seepage rate 0.06 m³/m²/day. What is the daily loss?"
            },
            "options": [
              {
                "ar": "180 م³/يوم",
                "en": "180 m³/day"
              },
              {
                "ar": "1,800 م³/يوم",
                "en": "1,800 m³/day"
              },
              {
                "ar": "18,000 م³/يوم",
                "en": "18,000 m³/day"
              },
              {
                "ar": "500 م³/يوم",
                "en": "500 m³/day"
              }
            ],
            "answer": 1,
            "explain": {
              "ar": "30,000 × 0.06 = 1,800 م³/يوم. اضرب المعدل في المساحة، لا في الطول.",
              "en": "30,000 × 0.06 = 1,800 m³/day. Multiply the rate by area, not by length."
            }
          },
          {
            "q": {
              "ar": "ما الإجراء الأنسب لتقليل الفقد من فواصل بطانة خرسانية؟",
              "en": "What is the best measure against loss through concrete lining joints?"
            },
            "options": [
              {
                "ar": "زيادة سمك البطانة إلى 20 سم",
                "en": "Increase lining thickness to 20 cm"
              },
              {
                "ar": "تقليل عدد الفواصل وسدّها بمادة مرنة",
                "en": "Reduce joint count and seal them with a flexible material"
              },
              {
                "ar": "زيادة ميل جوانب القناة",
                "en": "Steepen the side slopes"
              },
              {
                "ar": "الصب في يوم حار وجاف",
                "en": "Pour on a hot dry day"
              }
            ],
            "answer": 1,
            "explain": {
              "ar": "الفواصل هي مسار الفقد الرئيسي في البطانة السليمة. السمك لا يغلق فتحة، والصب الحار يزيد الانكماش والتشقق.",
              "en": "Joints are the main loss path in an otherwise sound lining. Thickness does not close a gap, and hot-weather pouring increases shrinkage cracking."
            }
          },
          {
            "q": {
              "ar": "لماذا يُستخدم معامل العائد الرأسمالي (CRF) في تقييم التبطين؟",
              "en": "Why is the capital recovery factor (CRF) used in evaluating lining?"
            },
            "options": [
              {
                "ar": "لتحويل التكلفة الرأسمالية إلى قسط سنوي مكافئ",
                "en": "To convert capital cost into an equivalent annual payment"
              },
              {
                "ar": "لحساب معدل التسرب من التربة",
                "en": "To compute the soil seepage rate"
              },
              {
                "ar": "لتصحيح أثر التبخر",
                "en": "To correct for evaporation"
              },
              {
                "ar": "لحساب معامل الخشونة بعد التبطين",
                "en": "To compute roughness after lining"
              }
            ],
            "answer": 0,
            "explain": {
              "ar": "المقارنة العادلة تكون بين تدفقات سنوية. CRF يحوّل مبلغًا يُدفع مرة واحدة إلى قسط سنوي على عمر المنشأ وبفائدة معلنة.",
              "en": "A fair comparison is between annual flows. CRF turns a lump sum into an annual payment over the design life at a stated rate."
            }
          },
          {
            "q": {
              "ar": "قناة توفر 2,000 م³/يوم بعد التبطين. كم توفر في السنة؟",
              "en": "A canal saves 2,000 m³/day after lining. How much in a year?"
            },
            "options": [
              {
                "ar": "73,000 م³",
                "en": "73,000 m³"
              },
              {
                "ar": "365,000 م³",
                "en": "365,000 m³"
              },
              {
                "ar": "730,000 م³",
                "en": "730,000 m³"
              },
              {
                "ar": "7,300,000 م³",
                "en": "7,300,000 m³"
              }
            ],
            "answer": 2,
            "explain": {
              "ar": "2,000 × 365 = 730,000 م³/سنة. الوفر السنوي هو الرقم الذي يُضرب في قيمة الماء.",
              "en": "2,000 × 365 = 730,000 m³/yr. The annual figure is what gets multiplied by the water value."
            }
          },
          {
            "q": {
              "ar": "حسبت نسبة منفعة إلى تكلفة = 0.31 لعمر 20 سنة. ما التفسير الصحيح؟",
              "en": "You computed a benefit-cost ratio of 0.31 over 20 years. What is the correct reading?"
            },
            "options": [
              {
                "ar": "يجب رفض المشروع نهائيًا",
                "en": "The project must be rejected outright"
              },
              {
                "ar": "النتيجة مشروعة: التبطين غير مبرر بقيمة الماء وحدها، وتُعاد المراجعة بالمنافع غير المائية وبالتبطين الجزئي",
                "en": "A legitimate result: lining is not justified by water value alone, and the case reopens with non-water benefits and partial lining"
              },
              {
                "ar": "النتيجة خطأ حسابي بالضرورة",
                "en": "The result must be an arithmetic error"
              },
              {
                "ar": "الحل زيادة سمك البطانة",
                "en": "The fix is a thicker lining"
              }
            ],
            "answer": 1,
            "explain": {
              "ar": "نسبة أقل من واحد تعني أن قيمة الماء وحدها لا تكفي. القرار الهندسي يضمّ إليها تكلفة الصيانة والأعشاب والأرض، وقد يختار تبطينًا جزئيًا. أما اعتبارها خطأً فهي عادة إنكار نتيجة لا تعجب.",
              "en": "A ratio below one means water value alone does not cover it. The engineering decision adds maintenance, weed and land costs, and may choose partial lining. Treating it as an error is usually refusing an unwelcome result."
            }
          },
          {
            "q": {
              "ar": "قبل استخدام معدل تسرب من جدول أدبيات في تقرير جدوى، ما الخطوة اللازمة؟",
              "en": "Before using a literature seepage rate in a feasibility report, what is required?"
            },
            "options": [
              {
                "ar": "استخدامه كما هو لأنه من مرجع معتمد",
                "en": "Use it as published because the source is recognised"
              },
              {
                "ar": "معايرته بقياس أو اختبار موقعي",
                "en": "Calibrate it against a site measurement or test"
              },
              {
                "ar": "أخذ أعلى قيمة في الجدول",
                "en": "Take the highest value in the table"
              },
              {
                "ar": "أخذ متوسط الجدول دون تعديل",
                "en": "Take the table average unchanged"
              }
            ],
            "answer": 1,
            "explain": {
              "ar": "الجدول للتقدير الأولي فقط. التربة والتنفيذ والعمق تغيّر الرقم أضعافًا، والتقرير يُبنى على قياس الموقع لا على النطاق العام.",
              "en": "The table is for first estimates only. Soil, workmanship and depth change the figure several-fold, and the report must rest on a site measurement, not a general range."
            }
          }
        ]
      }
    },
    {
      "n": 3,
      "kind": "decide",
      "goal": {
        "ar": "تقرر بقيود ميزانية ووقت، وتوثّق قرارك، وتعرف حدود طريقتك.",
        "en": "Decide under budget and time constraints, record your decision, and know the limits of your method."
      },
      "lesson": {
        "intro": {
          "ar": "المستوى الثالث هو ما يحدث بعد أن يصبح الرقم صحيحًا: ماذا تفعل به، ومن يشاركك القرار، وما الذي تكتبه حتى يستطيع غيرك مراجعته.",
          "en": "Level three is what happens after the number is right: what you do with it, who shares the decision, and what you write so another engineer can review it."
        },
        "blocks": [
          {
            "t": "h",
            "ar": "٧. حدود الطريقة",
            "en": "7. Limits of the method"
          },
          {
            "t": "ul",
            "items": [
              {
                "ar": "الطريقة تعطي متوسطًا لمقطع كامل. التسرب غير منتظم: أجزاء من القاع تفقد أضعاف غيرها، والتبطين الكامل قد يكون مبالغة حيث تكفي معالجة موضعية.",
                "en": "The method gives an average for a whole reach. Seepage is uneven: parts of the bed lose several times more than others, and full lining may be excessive where local treatment would do."
              },
              {
                "ar": "لا تصلح للقنوات المبطنة أصلًا ببطانة متدهورة دون فحص بصري وتقدير نسبة التلف.",
                "en": "It does not apply to already-lined canals with deteriorated lining without a visual survey and a damage estimate."
              },
              {
                "ar": "لا تحسب أثر التبطين على مناسيب المياه أسفل القناة. تقليل التسرب يرفع المنسوب أحيانًا ويخفضه في مواضع أخرى، وهذا موضوع مستقل.",
                "en": "It does not capture the effect of lining on water levels downstream. Reduced seepage can raise levels in one place and lower them in another, which is a separate topic."
              },
              {
                "ar": "قيمة الماء الموفَّر افتراض سياسي واقتصادي، لا رقم هندسي. اكتب مصدره في التقرير.",
                "en": "The value of saved water is a policy and economic assumption, not an engineering constant. State its source in the report."
              }
            ]
          },
          {
            "t": "h",
            "ar": "٨. الخلاصة",
            "en": "8. Summary"
          },
          {
            "t": "ol",
            "items": [
              {
                "ar": "افصل مصادر الفقد قبل أن تحسب أي شيء.",
                "en": "Separate the loss sources before computing anything."
              },
              {
                "ar": "قِس التصرف بدقة كافية، أو استخدم تجربة الحوض. الفرق بين رقمين غير موثوقين ليس قياسًا.",
                "en": "Measure flow well enough, or use a ponding test. The difference between two unreliable numbers is not a measurement."
              },
              {
                "ar": "احسب المحيط المبلل والمساحة المبللة، فهما أساس كل رقم لاحق.",
                "en": "Compute wetted perimeter and wetted area; everything later rests on them."
              },
              {
                "ar": "حوّل الوفر إلى قيمة سنوية وقارنه بقسط سنوي، لا بتكلفة إجمالية.",
                "en": "Turn the saving into an annual value and compare it with an annual equivalent, not a lump sum."
              },
              {
                "ar": "اكتب افتراضاتك صريحة، فالقرار الجيد هو الذي يمكن لغيرك مراجعته.",
                "en": "State your assumptions plainly: a good decision is one another engineer can review."
              }
            ]
          }
        ]
      },
      "decision": {
        "title": {
          "ar": "قرار: أين تُنفق ميزانية التبطين؟",
          "en": "Decision: where does the lining budget go?"
        },
        "scenario": {
          "ar": "قناة بطول 12 كم، مساحة مبللة 140,000 م²، والميزانية المعتمدة تكفي تبطين 60% منها فقط. القياسات على ثلاثة مقاطع أعطت معدلات تسرب 0.09 و0.05 و0.02 م³/م²/يوم، ومقطع واحد يعاني انهيار جوانب متكررًا وإزالة أعشاب سنوية مكلفة. مدير التشغيل يريد البدء بالمقطع الأطول، ومسؤول الميزانية يريد أرخص سعر متر، والمزارعون يشتكون من نقص الماء في نهاية القناة.",
          "en": "A 12 km canal with 140,000 m² of wetted area; the approved budget covers only 60% of it. Measurements on three reaches gave seepage rates of 0.09, 0.05 and 0.02 m³/m²/day, and one reach has repeated bank failure and costly annual weed removal. The operations manager wants to start with the longest reach, the budget officer wants the cheapest metre, and farmers complain of short water at the tail."
        },
        "roles": [
          {
            "ar": "مهندس التصميم: يحسب الوفر لكل مقطع ويقترح التوزيع.",
            "en": "Design engineer: computes the saving per reach and proposes the allocation."
          },
          {
            "ar": "مدير التشغيل: يعرف تاريخ الأعطال والأعشاب ومواعيد المناوبات.",
            "en": "Operations manager: knows the failure history, weeds and rotation dates."
          },
          {
            "ar": "مسؤول الميزانية: يقيّد السقف ويطلب تبرير كل جنيه.",
            "en": "Budget officer: holds the ceiling and asks for justification of every pound."
          },
          {
            "ar": "ممثل المزارعين: يقيس الأثر في نهاية القناة.",
            "en": "Farmers representative: measures the effect at the tail."
          }
        ],
        "steps": [
          {
            "ar": "رتّب المقاطع بمعدل الفقد لا بالطول.",
            "en": "Rank the reaches by loss rate, not by length."
          },
          {
            "ar": "احسب الوفر السنوي لكل مقطع بالجنيه، ثم اقسمه على تكلفته.",
            "en": "Compute the annual saving in money per reach, then divide by its cost."
          },
          {
            "ar": "أضف المنافع غير المائية للمقطع الذي ينهار: إزالة الأعشاب، فقد الأرض، تكرار الإصلاح.",
            "en": "Add the non-water benefits for the failing reach: weed removal, land loss, repeat repair."
          },
          {
            "ar": "اقترح خطة على مرحلتين: 60% الآن، والمتبقي بطلب ميزانية قائم على القياس.",
            "en": "Propose two phases: 60% now, the rest in a budget request built on measurement."
          },
          {
            "ar": "اكتب ما ستراقبه بعد التنفيذ: منسوب نهاية القناة، عدد الأعشاب، تكلفة الإصلاح.",
            "en": "Write what you will monitor after construction: tail level, weed counts, repair cost."
          }
        ],
        "record": [
          {
            "ar": "المقاطع المختارة وسبب استبعاد الباقي، بالأرقام.",
            "en": "Reaches chosen and why the rest were excluded, in numbers."
          },
          {
            "ar": "افتراض قيمة الماء ومصدره.",
            "en": "The water value assumption and its source."
          },
          {
            "ar": "المنافع غير المائية التي أُدخلت في القرار.",
            "en": "The non-water benefits entered into the decision."
          },
          {
            "ar": "مؤشرات المتابعة وموعد أول مراجعة.",
            "en": "Monitoring indicators and the first review date."
          }
        ],
        "good": {
          "ar": "القرار المقبول يبدأ بأعلى مقطع فقدًا ويبرر كل جنيه، ويربط الجزء المؤجل بقياس لاحق لا بوعد. القرار الضعيف يبدأ بالمقطع الأطول أو بأرخص سعر متر، وينتهي بلا مؤشرات متابعة.",
          "en": "A sound decision starts with the highest-loss reach, justifies every pound, and ties the deferred part to a later measurement rather than a promise. A weak one starts with the longest reach or the cheapest metre and ends with no monitoring."
        }
      },
      "interview": [
        {
          "q": {
            "ar": "كيف تقيس فواقد التسرب في قناة قائمة تعمل بالفعل؟",
            "en": "How would you measure seepage losses in a canal already in service?"
          },
          "a": {
            "ar": "أبدأ باختيار مقطع مستقر بلا سحب جانبي، وأقيس التصرف الداخل والخارج في نفس الوقت وعلى نفس المنسوب. إن كان الفرق قريبًا من خطأ القياس، أنتقل إلى تجربة حوض على قطعة مسدودة. أطرح التبخر، وأعيد القياس في يوم آخر، وأسجل كل فتحة على المقطع قبل أن أعتمد رقمًا.",
            "en": "I start by choosing a stable reach with no offtakes, and measure inflow and outflow at the same time and level. If the difference sits within measurement error, I move to a ponding test on a plugged length. I subtract evaporation, repeat on another day, and record every outlet on the reach before adopting a number."
          },
          "hint": {
            "ar": "يبحث عن: دقة القياس، الاستقرار، طرح التبخر، والتكرار. من يذكر التكرار يعرف أن الرقم الواحد لا يُبنى عليه قرار.",
            "en": "Listening for: measurement accuracy, steady state, evaporation, repetition. Whoever mentions repeating knows a single number cannot carry a decision."
          }
        },
        {
          "q": {
            "ar": "متى تنصح بعدم تبطين قناة؟",
            "en": "When would you advise against lining a canal?"
          },
          "a": {
            "ar": "حين يكون الفقد من المنشآت لا من الجسم، أو حين تكون قيمة الماء البديلة منخفضة فتصبح النسبة أقل من واحد ولا توجد منافع أخرى، أو حين لا تتوفر صيانة تُبقي البطانة سليمة، أو حين يكون الرشح مفيدًا للخزان الجوفي والأراضي المجاورة. الرفض هنا قرار هندسي مكتوب بأرقام، لا تردد.",
            "en": "When the loss comes from structures rather than the body, when the alternative value of water is low enough that the ratio falls below one with no other benefits, when there is no maintenance capacity to keep the lining sound, or when seepage feeds the aquifer and adjacent land usefully. Refusing here is a written engineering decision with numbers, not hesitation."
          },
          "hint": {
            "ar": "المطلوب أن يذكر أن التبطين ليس خيرًا مطلقًا، وأن يفرّق بين مصادر الفقد.",
            "en": "Wanted: lining is not automatically good, and the loss sources are separated first."
          }
        },
        {
          "q": {
            "ar": "خرسانة أم غشاء صناعي؟ كيف تختار؟",
            "en": "Concrete or geomembrane? How do you choose?"
          },
          "a": {
            "ar": "الخرسانة أقوى ميكانيكيًا وأسهل في الصيانة المعتادة، لكنها تشق وتفقد عند الفواصل وتحتاج أساسًا مستقرًا. الغشاء أقل نفاذية وأسرع تنفيذًا وأرخص في كثير من المواقع، لكنه يتأذى بالثقب والأشعة ويحتاج تثبيتًا جيدًا في الخنادق ووصلات ملحومة بفحص. القرار يعتمد على التربة والنحر المتوقع وتوفر العمالة المدربة وإمكانية الصيانة، لا على سعر المتر وحده.",
            "en": "Concrete is mechanically stronger and easier to maintain conventionally, but it cracks, loses at joints and needs a stable subgrade. A geomembrane is far less permeable, faster to install and often cheaper, but it is vulnerable to puncture and UV and needs proper anchor trenches and tested seams. The choice rests on soil, expected scour, skilled labour and maintenance capacity, not on price per square metre alone."
          },
          "hint": {
            "ar": "يبحث عن مخاطر كل بديل لا عن محاسن كل منهما فقط.",
            "en": "Looking for the risks of each option, not only the advantages."
          }
        },
        {
          "q": {
            "ar": "ما الذي يحكم سمك البطانة الخرسانية في قناة؟",
            "en": "What governs the thickness of concrete canal lining?"
          },
          "a": {
            "ar": "في القنوات الصغيرة لا يحكمه إجهاد الانحناء بل التنفيذ: سماكة تكفي لتغطية التسليح أو للتماسك، وتقاوم الطفو عند التفريغ، وتتحمل حركة الأساس. لذلك تُستخدم سماكات عملية من 8 إلى 12 سم مع تسليح أو شبكة، وتُزاد عند المرور أو الصيانة بالمركبات. الفواصل والتحكم في الشروخ أهم من السمك في تحديد العمر.",
            "en": "In small canals it is not flexural stress that governs but construction: enough thickness to cover reinforcement or hold together, resist uplift when dewatered, and tolerate subgrade movement. So practical thicknesses of 8 to 12 cm are used with mesh or reinforcement, increased where vehicles pass. Joints and crack control matter more than thickness for service life."
          },
          "hint": {
            "ar": "الإجابة الجيدة تذكر الطفو والتنفيذ، لا معادلة إجهاد فقط.",
            "en": "A good answer mentions uplift and constructability, not just a stress formula."
          }
        },
        {
          "q": {
            "ar": "المالك يريد حذف الفواصل لتوفير التكلفة. ماذا تفعل؟",
            "en": "The owner wants to delete the joints to save cost. What do you do?"
          },
          "a": {
            "ar": "أشرح أن الحذف لا يمنع الشروخ بل يجعلها عشوائية، وأن إصلاح شرخ عشوائي تحت الماء أغلى من فاصل مصمم. أقترح تباعدًا أوسع مع فواصل مستحدثة وسد مرن، وأحسب الوفر الحقيقي بعد إضافة تكلفة الإصلاح المتوقعة، وأوثّق القرار والمسؤولية في محضر. لا أوافق شفهيًا ولا أعتمد لوحة تحذف الفواصل بلا بديل.",
            "en": "I explain that deleting joints does not prevent cracking, it makes the cracks random, and repairing a random crack under water costs more than a designed joint. I propose wider spacing with induced joints and a flexible seal, compute the real saving after adding expected repair cost, and record the decision and its responsibility in the minutes. I do not agree verbally and I do not approve a sheet that removes joints with no substitute."
          },
          "hint": {
            "ar": "المطلوب موقف واضح مع بديل وتوثيق، لا رفض مجرد ولا قبول صامت.",
            "en": "Wanted: a clear position with an alternative and a record, not bare refusal or silent acceptance."
          }
        }
      ]
    }
  ],
  "bank": [
    {
      "tag": "concept",
      "q": {
        "ar": "لماذا لا يكفي طول القناة لحساب فواقدها؟",
        "en": "Why is canal length alone not enough to compute losses?"
      },
      "a": {
        "ar": "لأن التسرب يتناسب مع السطح الملامس للماء. قناتان بنفس الطول تختلفان في المحيط المبلل تختلف فواقدهما، ولذلك يُحسب P ثم A_w = P × L.",
        "en": "Because seepage scales with the wetted surface. Two canals of equal length with different wetted perimeters lose different amounts, so P is computed first and A_w = P × L."
      }
    },
    {
      "tag": "calc",
      "q": {
        "ar": "احسب المحيط المبلل لقناة b = 5.0 م، y = 1.0 م، m = 1.0.",
        "en": "Compute the wetted perimeter for b = 5.0 m, y = 1.0 m, m = 1.0."
      },
      "a": {
        "ar": "P = 5.0 + 2(1.0)√2 = 5.0 + 2.83 = 7.83 م.",
        "en": "P = 5.0 + 2(1.0)√2 = 5.0 + 2.83 = 7.83 m."
      }
    },
    {
      "tag": "field",
      "q": {
        "ar": "كيف تعرف أن الفقد المقاس ليس تسربًا بل سحبًا جانبيًا غير مسجل؟",
        "en": "How do you know a measured loss is seepage and not an unrecorded offtake?"
      },
      "a": {
        "ar": "بمسح المقطع بصريًا وتسجيل كل فتحة وبوابة، وبإعادة القياس في يوم آخر. السحب الجانبي يظهر كفرق كبير ومتغير بين القراءات، والتسرب يظهر ثابتًا تقريبًا عند نفس المنسوب.",
        "en": "Walk the reach and record every outlet and gate, then repeat the measurement on another day. An offtake shows as a large, variable difference between runs; seepage stays roughly constant at the same water level."
      }
    },
    {
      "tag": "concept",
      "q": {
        "ar": "ما الفرق بين q_s و Q_loss؟",
        "en": "What is the difference between q_s and Q_loss?"
      },
      "a": {
        "ar": "q_s معدل لكل وحدة مساحة مبللة (م³/م²/يوم)، وQ_loss تصرف كلي (م³/يوم) لمقطع محدد. الأول يصلح للمقارنة بين المواقع، والثاني للحساب المالي.",
        "en": "q_s is a rate per unit wetted area (m³/m²/day); Q_loss is a total flow (m³/day) for a given reach. The first compares sites; the second feeds the money calculation."
      }
    },
    {
      "tag": "calc",
      "q": {
        "ar": "قناة تفقد 0.09 م³/م²/يوم على مساحة 40,000 م². ما الفقد اليومي والسنوي؟",
        "en": "A canal loses 0.09 m³/m²/day over 40,000 m². Daily and annual loss?"
      },
      "a": {
        "ar": "3,600 م³/يوم، و1,314,000 م³/سنة (3,600 × 365).",
        "en": "3,600 m³/day and 1,314,000 m³/yr (3,600 × 365)."
      }
    },
    {
      "tag": "decision",
      "q": {
        "ar": "متى يكون التبطين مبررًا رغم أن حسابه المائي ضعيف؟",
        "en": "When is lining justified even though its water case is weak?"
      },
      "a": {
        "ar": "عندما تكون المنافع الأخرى كبيرة: انهيار جوانب يهدد أراضي ومباني، أعشاب تحتاج إزالة سنوية مكلفة، صعوبة صيانة متكررة، أو اشتراطات سلامة ومناسيب في شبكة مزدحمة. تُكتب هذه المنافع بأرقام لا بعبارات.",
        "en": "When other benefits are large: bank failure threatening land and buildings, costly annual weed removal, repeated maintenance difficulty, or safety and level requirements in a congested network. Write those benefits as numbers, not adjectives."
      }
    },
    {
      "tag": "field",
      "q": {
        "ar": "ما الشروط التي تجعل تجربة الحوض بلا قيمة؟",
        "en": "What conditions make a ponding test worthless?"
      },
      "a": {
        "ar": "تسرب من السدادات نفسها، هبوط منسوب بسبب سحب قريب، عدم طرح التبخر، أو مدة قصيرة لا تكفي لاستقرار التربة. كل واحد منها يعطي رقمًا مضخمًا.",
        "en": "Leakage past the plugs, level fall caused by nearby pumping, evaporation not subtracted, or a test too short for the soil to stabilise. Each one inflates the figure."
      }
    },
    {
      "tag": "concept",
      "q": {
        "ar": "لماذا تُستخدم قيمة الماء البديلة لا سعر البيع في الري المدعوم؟",
        "en": "Why use the alternative value of water rather than a sale price under subsidised irrigation?"
      },
      "a": {
        "ar": "لأن الماء لا يُباع بسعره الحقيقي، فسعر البيع يعطي منفعة منخفضة مصطنعة. القيمة البديلة تقدّر ما ينتجه المتر المكعب في أفضل استخدام آخر.",
        "en": "Because water is not sold at its real price, so the sale price gives an artificially low benefit. The alternative value estimates what a cubic metre produces in its next best use."
      }
    },
    {
      "tag": "calc",
      "q": {
        "ar": "احسب CRF عند فائدة 10% وعمر 25 سنة.",
        "en": "Compute CRF at 10% over 25 years."
      },
      "a": {
        "ar": "CRF = 0.10(1.10)²⁵ / ((1.10)²⁵ − 1) = 1.0835 / 9.8347 = 0.1102.",
        "en": "CRF = 0.10(1.10)²⁵ / ((1.10)²⁵ − 1) = 1.0835 / 9.8347 = 0.1102."
      }
    },
    {
      "tag": "concept",
      "q": {
        "ar": "ما أثر التبطين على معامل مانينج وعلى السرعة؟",
        "en": "What does lining do to Manning n and to velocity?"
      },
      "a": {
        "ar": "يقل n من نحو 0.025 إلى 0.015 في الخرسانة، فترتفع السرعة لنفس التصرف. الفائدة تصرف أكبر في نفس المقطع، والخطر نحر أكبر أسفل المنشآت وارتفاع في منسوب الطاقة.",
        "en": "n falls from about 0.025 to 0.015 for concrete, so velocity rises at the same discharge. The gain is more capacity in the same section; the risk is more scour below structures and a higher energy level."
      }
    },
    {
      "tag": "decision",
      "q": {
        "ar": "لماذا يُفضّل أحيانًا تبطين جزء من القناة لا كلها؟",
        "en": "Why is lining part of a canal sometimes better than lining all of it?"
      },
      "a": {
        "ar": "لأن التسرب غير منتظم. تُقاس المقاطع وتُرتّب بمعدل الفقد، فيُبطّن أعلاها فقدًا أولًا. النسبة إلى التكلفة تتحسن لأن المال يذهب إلى حيث يعمل.",
        "en": "Because seepage is uneven. Reaches are measured and ranked by loss rate, and the worst are lined first. The benefit-cost ratio improves because the money goes where it works."
      }
    },
    {
      "tag": "field",
      "q": {
        "ar": "ما أول ما تفحصه في قناة مبطنة قديمة قبل أن تقرر إعادة التبطين؟",
        "en": "What do you inspect first in an old lined canal before deciding to reline?"
      },
      "a": {
        "ar": "الفواصل والشروخ الطولية ومناطق انفصال البطانة عن الأساس. الفواصل المفتوحة تُفسر معظم الفقد، وترقيعها أرخص بكثير من إعادة التبطين.",
        "en": "Joints, longitudinal cracks and areas where the lining has separated from the subgrade. Open joints explain most of the loss, and sealing them is far cheaper than relining."
      }
    },
    {
      "tag": "calc",
      "q": {
        "ar": "تكلفة 300 جنيه/م² على 12,000 م². ما التكلفة الرأسمالية والقسط السنوي عند CRF = 0.13؟",
        "en": "Cost 300 EGP/m² over 12,000 m². Capital and annual cost at CRF = 0.13?"
      },
      "a": {
        "ar": "3,600,000 جنيه، والقسط 468,000 جنيه/سنة.",
        "en": "3,600,000 EGP, and 468,000 EGP/yr."
      }
    },
    {
      "tag": "concept",
      "q": {
        "ar": "لماذا لا يُحسب التبخر ضمن q_s في تجربة الحوض؟",
        "en": "Why is evaporation not part of q_s in a ponding test?"
      },
      "a": {
        "ar": "لأنه ليس تسربًا إلى التربة. يُطرح من الهبوط المقاس، وإلا حُسب مصدر فقد آخر على أنه تسرب وأُفرط في تقدير جدوى التبطين.",
        "en": "Because it is not seepage into the soil. It is subtracted from the measured fall, otherwise a different loss source is counted as seepage and the lining case is overstated."
      }
    },
    {
      "tag": "decision",
      "q": {
        "ar": "ما الذي يجعلك ترفض التبطين الخرساني في موقع معين؟",
        "en": "What would make you reject concrete lining at a given site?"
      },
      "a": {
        "ar": "عدم القدرة على التجفيف والتحكم في الماء الأرضي، أو أساس ضعيف يهبط ويتشقق، أو عدم وجود صيانة تمنع تكسر البطانة، أو أن التكلفة لا تُقابلها منفعة على عمر قصير.",
        "en": "Inability to dewater and control groundwater, a weak subgrade that settles and cracks, no maintenance capacity to keep the lining intact, or a cost with no matching benefit over a short life."
      }
    },
    {
      "tag": "field",
      "q": {
        "ar": "كيف تضبط جودة بطانة خرسانية أثناء التنفيذ بأقل اختبارات؟",
        "en": "How do you control concrete lining quality during construction with the fewest tests?"
      },
      "a": {
        "ar": "سماكة مقاسة بعينة منتظمة، فحص الفواصل، ومعالجة مسجلة بالزمن. هذه الثلاثة تكشف معظم العيوب التي تظهر بعد سنة.",
        "en": "Thickness measured at regular samples, joint inspection, and curing recorded by time. These three catch most defects that show up a year later."
      }
    },
    {
      "tag": "concept",
      "q": {
        "ar": "ما الفرق بين الفاقد المائي في القناة والفاقد في شبكة مياه الشرب؟",
        "en": "How does canal loss differ from loss in a drinking water network?"
      },
      "a": {
        "ar": "فاقد القناة تسرب إلى التربة قد يعود جزء منه إلى الخزان الجوفي، وفاقد الشبكة مضغوط ويظهر كنضوح أو انفجار. الأول يُقاس بالتصرف، والثاني بميزان المياه والتدفق الليلي.",
        "en": "Canal loss seeps into the soil and part may return to the aquifer; network loss is pressurised and shows as leaks or bursts. The first is measured by flow, the second by water balance and night flow."
      }
    },
    {
      "tag": "decision",
      "q": {
        "ar": "إذا طلب المالك تقليل التكلفة بإلغاء الفواصل، ما ردك المكتوب؟",
        "en": "If the owner asks to cut cost by removing joints, what is your written reply?"
      },
      "a": {
        "ar": "أن إلغاء الفواصل لا يلغي الشروخ، بل ينقلها إلى مواقع غير محكومة، فيصبح الإصلاح أصعب وأغلى. البديل المقترح: تباعد أوسع مع فواصل مستحدثة وسد مناسب، وتوثيق القرار في محضر.",
        "en": "That removing joints does not remove cracking, it relocates it to uncontrolled positions where repair is harder and costlier. The counter-proposal: wider spacing with induced joints and proper sealing, with the decision recorded in the minutes."
      }
    }
  ],
  "related": [
    "cl-thickness",
    "cl-hydraulics",
    "cl-quantities",
    "cl-construction"
  ]
};
