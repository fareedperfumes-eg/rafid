/* ==========================================================================
   Topic content: fl-peak — Estimating peak discharge (rational method).
   Written for this platform. Three levels: understand, compute, decide.
   All arithmetic is computed in full and shown step by step.
   ========================================================================== */
(function () {
  "use strict";
  window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};

  window.TOPIC_CONTENT["fl-peak"] = {
    id: "fl-peak",
    track: "floods",
    title: { ar: "حساب التصرف الأقصى", en: "Estimating peak discharge" },
    summary: {
      ar: "كيف تصل من مساحة ومطر إلى رقم واحد بالثانية، ولماذا هذا الرقم يحدد حجم المنشأة كلها. الطريقة العقلانية بمدخلاتها وحدودها، ثم قرار التصميم.",
      en: "How you get from a catchment and a storm to one number in cubic metres per second, and why that number sizes the whole structure. The rational method with its inputs and limits, then the design decision."
    },
    minutes: 34,
    levels: [
      /* ================================================================== L1 */
      {
        n: 1,
        kind: "understand",
        goal: {
          ar: "تعرف ما يقيسه التصرف الأقصى، وتقرأ فترة العودة قراءة صحيحة، وتميّز المدخلات الثلاثة للطريقة العقلانية.",
          en: "Know what peak discharge measures, read a return period correctly, and tell the three inputs of the rational method apart."
        },
        lesson: {
          intro: {
            ar: "كل منشأة تصريف تبدأ برقم واحد: أقصى تصرف سيصلها. هذا المستوى يعطي معنى الرقم قبل أي حساب.",
            en: "Every drainage structure starts from one number: the largest flow that will reach it. This level gives that number its meaning before any arithmetic."
          },
          blocks: [
            { t: "h", ar: "١. ما الذي يُقاس فعلًا", en: "1. What is actually being measured" },
            { t: "p", ar: "التصرف الأقصى هو أعلى معدل مرور للماء في مقطع، بالمتر المكعب في الثانية. ليس حجم المطر، وليس حجم الماء الكلي، بل المعدل اللحظي الأعلى. منشأة التصريف لا تغرق لأن المطر كثير، بل لأن المعدل تجاوز ما صُممت له في ساعة معينة.", en: "Peak discharge is the highest rate at which water passes a section, in cubic metres per second. It is not the rainfall depth, and not the total volume, but the highest instantaneous rate. A drainage structure does not fail because the rain was heavy, but because the rate exceeded what it was sized for at a particular hour." },
            { t: "h", ar: "٢. فترة العودة ليست عمر المنشأة", en: "2. A return period is not the life of the structure" },
            { t: "p", ar: "فترة العودة 25 سنة تعني أن احتمال تجاوز هذا التصرف في أي سنة 4% (1 مقسومة على 25). لا تعني أن الفيضان يأتي مرة كل 25 سنة بانتظام. الاحتمال تراكمي: على مدى 30 سنة يكون احتمال تجاوز تصرف الـ25 سنة مرة على الأقل نحو 71%.", en: "A 25-year return period means the chance of exceeding that discharge in any single year is 4% (1 divided by 25). It does not mean the flood arrives once every 25 years on a schedule. The probability accumulates: over 30 years the chance of exceeding the 25-year flow at least once is about 71%." },
            { t: "callout", kind: "warn", title: { ar: "الخطأ الشائع", en: "The common mistake" }, ar: "«فيضان الـ25 سنة يأتي كل 25 سنة». لا. هو تصرف له احتمال 4% كل سنة، وقد يأتي مرتين في عشر سنوات ثم يغيب أربعين.", en: "\"The 25-year flood comes every 25 years.\" No. It is a discharge with a 4% chance each year; it can come twice in ten years and then be absent for forty." },
            { t: "h", ar: "٣. الطريقة العقلانية: ثلاثة أرقام", en: "3. The rational method: three numbers" },
            { t: "formula", lines: ["Q = C × i × A / 360"], cap: { ar: "Q بالمتر المكعب في الثانية، i شدة المطر بالمليمتر في الساعة، A المساحة بالهكتار. الرقم 360 يحوّل الوحدات فقط. بالكيلومتر المربع تصبح الصيغة Q = 0.278 × C × i × A.", en: "Q in cubic metres per second, i rainfall intensity in mm per hour, A area in hectares. The 360 is unit conversion only. With area in square kilometres the form is Q = 0.278 × C × i × A." } },
            { t: "p", ar: "ثلاثة أرقام فقط: كم من المطر يتحول إلى جريان (C)، وبأي شدة تمطر لمدة تساوي زمن التركيز (i)، وعلى أي مساحة تسقط (A). كل خطأ في هذه الطريقة تقريبًا يعود إلى أحد الثلاثة.", en: "Only three numbers: how much of the rain becomes runoff (C), at what intensity it falls for a duration equal to the time of concentration (i), and over what area (A). Almost every error in this method comes back to one of the three." },
            { t: "h", ar: "٤. معامل الجريان C", en: "4. The runoff coefficient C" },
            { t: "p", ar: "C هو نسبة المطر الذي يصل إلى المخرج. الباقي يُحتجز على السطح أو يتسرب أو يتبخر. القيمة تتبع نوع السطح ودرجة تشبعه، لا ذوق المهندس.", en: "C is the share of the rain that reaches the outlet. The rest is stored on the surface, infiltrates or evaporates. The value follows the surface type and how wet it already is, not the engineer's taste." },
            { t: "table", caption: { ar: "قيم إرشادية لمعامل الجريان", en: "Indicative runoff coefficients" }, head: [{ ar: "نوع السطح", en: "Surface" }, { ar: "C", en: "C" }], rows: [
              [{ ar: "حدائق ومسطحات خضراء", en: "Lawns and green areas" }, "0.05 – 0.25"],
              [{ ar: "سكني منفصل", en: "Detached residential" }, "0.30 – 0.50"],
              [{ ar: "سكني كثيف وعمارات", en: "Dense residential, apartment blocks" }, "0.50 – 0.70"],
              [{ ar: "تجاري ومراكز", en: "Commercial and centres" }, "0.70 – 0.95"],
              [{ ar: "أسفلت وخرسانة", en: "Asphalt and concrete" }, "0.85 – 0.95"]
            ], numeric: [1] },
            { t: "p", ar: "حين تختلف الأسطح تُوزن القيم بالمساحة: C المركّب = مجموع (مساحة كل جزء × معامله) مقسومًا على المساحة الكلية. الوزن بالمساحة لا بالعدد.", en: "Where surfaces differ, the values are weighted by area: composite C is the sum of (each part's area × its coefficient) divided by the total area. The weighting is by area, never by count." },
            { t: "h", ar: "٥. الشدة وزمن التركيز", en: "5. Intensity and time of concentration" },
            { t: "p", ar: "زمن التركيز Tc هو الزمن الذي يحتاجه الماء من أبعد نقطة في الحوض ليصل إلى المخرج. الشدة i تُقرأ من منحنى الشدة والمدة والتكرار عند مدة تساوي Tc بالضبط. اختيار مدة أقصر يعطي شدة أعلى وتصرفًا مبالغًا فيه، ومدة أطول تعطي تصرفًا أقل من الواقع.", en: "The time of concentration Tc is how long water takes to travel from the farthest point of the catchment to the outlet. The intensity i is read from the intensity-duration-frequency curve at a duration equal to Tc exactly. A shorter duration gives a higher intensity and an overstated flow; a longer one understates it." },
            { t: "formula", lines: ["Tc = 0.0195 × L^0.77 × S^-0.385"], cap: { ar: "كيربتش: Tc بالدقائق، L طول أطول مسار بالمتر، S الميل بالمتر لكل متر. صالحة لأحواض صغيرة ذات قناة واضحة.", en: "Kirpich: Tc in minutes, L the longest flow path in metres, S the slope in m/m. Valid for small catchments with a defined channel." } },
            { t: "h", ar: "٦. حدود الطريقة", en: "6. Where the method stops" },
            { t: "ul", items: [
              { ar: "<strong>المساحة</strong>: تصلح حتى نحو 200 هكتار، والأفضل تحت 50. فوق ذلك يصبح افتراض سقوط المطر في وقت واحد على الحوض كله ضعيفًا.", en: "<strong>Area</strong>: usable up to about 200 hectares, best under 50. Beyond that the assumption that rain falls on the whole catchment at once weakens." },
              { ar: "<strong>لا تعطي حجمًا</strong>: الناتج تصرف أقصى فقط. حجم الفيضان يحتاج هيدروغراف أو حساب حجم.", en: "<strong>No volume</strong>: the result is a peak only. Flood volume needs a hydrograph or a volume method." },
              { ar: "<strong>لا تراعي التخزين</strong>: بحيرة أو حقل مفتوح أو حوض تجميع يغيّر التصرف، والطريقة لا تراه.", en: "<strong>No storage</strong>: a lake, a floodplain or a detention basin changes the peak, and the method cannot see it." },
              { ar: "<strong>C ثابت</strong>: تفترض أن المعامل لا يتغير خلال العاصفة، وهذا غير صحيح في الأمطار الطويلة.", en: "<strong>C is constant</strong>: it assumes the coefficient does not change during the storm, which is untrue in long rain." }
            ] },
            { t: "callout", kind: "", title: { ar: "ماذا تفعل حين تتجاوز الحدود", en: "What to do past the limits" }, ar: "تنتقل إلى طريقة أخرى: هيدروغراف وحدة، أو منحنى رقم المنحدر، أو نموذج هيدرولوجي، وتكتب في التقرير أي طريقة استخدمت ولماذا. الخطأ ليس في اختيار الطريقة، بل في استخدام طريقة صغيرة على حوض كبير بلا ذكر.", en: "Move to another method: a unit hydrograph, the curve number approach, or a hydrological model, and state in the report which method you used and why. The error is not in choosing a method, but in using a small-catchment method on a large catchment without saying so." }
          ]
        },
        map: {
          root: { ar: "التصرف الأقصى", en: "Peak discharge" },
          branches: [
            { label: { ar: "المدخلات", en: "Inputs" }, children: [
              { ar: "C معامل الجريان", en: "C runoff coefficient" },
              { ar: "i شدة عند Tc", en: "i intensity at Tc" },
              { ar: "A المساحة", en: "A area" },
              { ar: "Tc زمن التركيز", en: "Tc time of concentration" }
            ] },
            { label: { ar: "التكرار", en: "Frequency" }, children: [
              { ar: "احتمال سنوي = 1/T", en: "annual chance = 1/T" },
              { ar: "احتمال تراكمي", en: "cumulative chance" },
              { ar: "اختيار T حسب المنشأة", en: "T chosen by structure" }
            ] },
            { label: { ar: "الحدود", en: "Limits" }, children: [
              { ar: "مساحة صغيرة", en: "small area" },
              { ar: "بلا تخزين", en: "no storage" },
              { ar: "بلا حجم", en: "no volume" }
            ] },
            { label: { ar: "بدائل", en: "Alternatives" }, children: [
              { ar: "هيدروغراف وحدة", en: "unit hydrograph" },
              { ar: "رقم المنحدر", en: "curve number" },
              { ar: "نموذج هيدرولوجي", en: "hydrological model" }
            ] }
          ]
        },
        quiz: [
          {
            q: { ar: "فترة عودة 50 سنة تعني:", en: "A 50-year return period means:" },
            options: [
              { ar: "الفيضان يأتي مرة كل 50 سنة", en: "the flood comes once every 50 years" },
              { ar: "احتمال تجاوزه في أي سنة 2%", en: "a 2% chance of exceedance in any year" },
              { ar: "عمر المنشأة 50 سنة", en: "the structure's life is 50 years" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "1 مقسومة على 50 = 2% كل سنة. هذا احتمال سنوي لا موعد.", en: "1 divided by 50 = 2% per year. That is an annual probability, not a date." }
          },
          {
            q: { ar: "أي مدة تُقرأ عندها شدة المطر في الطريقة العقلانية؟", en: "At which duration is the rainfall intensity read in the rational method?" },
            options: [
              { ar: "ساعة كاملة دائمًا", en: "always one full hour" },
              { ar: "مدة تساوي زمن التركيز", en: "a duration equal to the time of concentration" },
              { ar: "مدة العاصفة المقاسة", en: "the measured storm duration" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "أقصى تصرف يحدث حين يستمر المطر مدة Tc، لأن الحوض كله يصبح مساهمًا عندها.", en: "The peak occurs when rain lasts for Tc, because by then the whole catchment is contributing." }
          },
          {
            q: { ar: "حوض 20 هكتارًا: 8 هكتار C=0.8 و12 هكتار C=0.3. ما C المركّب؟", en: "A 20 ha catchment: 8 ha at C=0.8 and 12 ha at C=0.3. What is the composite C?" },
            options: [
              { ar: "0.55", en: "0.55" },
              { ar: "0.50", en: "0.50" },
              { ar: "0.65", en: "0.65" }
            ],
            answer: 1, tag: "calc",
            explain: { ar: "(8×0.8 + 12×0.3) ÷ 20 = (6.4 + 3.6) ÷ 20 = 10 ÷ 20 = 0.50.", en: "(8×0.8 + 12×0.3) ÷ 20 = (6.4 + 3.6) ÷ 20 = 10 ÷ 20 = 0.50." }
          },
          {
            q: { ar: "ما الذي لا تعطيه الطريقة العقلانية؟", en: "What does the rational method not give?" },
            options: [
              { ar: "التصرف الأقصى", en: "the peak discharge" },
              { ar: "حجم الفيضان", en: "the flood volume" },
              { ar: "تأثير المساحة", en: "the effect of area" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "الناتج تصرف لحظي. الحجم يحتاج هيدروغراف أو حساب حجم مستقل.", en: "The output is an instantaneous flow. Volume needs a hydrograph or a separate volume calculation." }
          },
          {
            q: { ar: "مساحة 40 هكتارًا وC=0.6 وi=80 ملم/ساعة. التصرف الأقصى:", en: "40 ha, C=0.6, i=80 mm/h. The peak discharge is:" },
            options: [
              { ar: "5.3 م³/ث", en: "5.3 m³/s" },
              { ar: "8.9 م³/ث", en: "8.9 m³/s" },
              { ar: "2.7 م³/ث", en: "2.7 m³/s" }
            ],
            answer: 0, tag: "calc",
            explain: { ar: "Q = 0.6 × 80 × 40 ÷ 360 = 1920 ÷ 360 = 5.33 م³/ث.", en: "Q = 0.6 × 80 × 40 ÷ 360 = 1920 ÷ 360 = 5.33 m³/s." }
          },
          {
            q: { ar: "حوض 400 هكتار بمساحة واحدة: ما الإجراء الصحيح؟", en: "A single 400 ha catchment: what is the right step?" },
            options: [
              { ar: "استخدام الطريقة العقلانية كما هي", en: "use the rational method as it stands" },
              { ar: "طريقة أخرى مع ذكر سبب الانتقال في التقرير", en: "another method, with the reason for the switch stated in the report" },
              { ar: "تقسيم المساحة على اثنين لتصغير الرقم", en: "halve the area to shrink the number" }
            ],
            answer: 1, tag: "field",
            explain: { ar: "فوق حدود الطريقة تنتقل إلى هيدروغراف أو نموذج، وتوثّق الانتقال. تصغير المساحة حسابيًا خطأ يخفي المشكلة.", en: "Past the method's limits you move to a hydrograph or a model, and document the switch. Shrinking the area arithmetically hides the problem." }
          }
        ]
      },
      /* ================================================================== L2 */
      {
        n: 2,
        kind: "compute",
        goal: {
          ar: "تحسب C المركّب وTc والتصرف الأقصى بأرقام مشروعك، وتختبر النتيجة قبل أن تعتمدها.",
          en: "Compute composite C, Tc and peak discharge with your own project numbers, and test the result before you rely on it."
        },
        lesson: {
          intro: {
            ar: "الحساب نفسه قصير. الطول كله في تجهيز المدخلات وفي اختبار النتيجة بعد ظهورها.",
            en: "The arithmetic itself is short. The length is in preparing the inputs and testing the result once it appears."
          },
          blocks: [
            { t: "h", ar: "١. ترتيب العمل", en: "1. The order of work" },
            { t: "ol", items: [
              { ar: "قسّم الحوض إلى أجزاء متجانسة في نوع السطح، وسجّل مساحة كل جزء ومعامله.", en: "Split the catchment into parts that are uniform in surface type, and record each part's area and coefficient." },
              { ar: "احسب C المركّب موزونًا بالمساحة.", en: "Compute the composite C weighted by area." },
              { ar: "حدّد أطول مسار جريان وطوله وميله، ثم احسب Tc.", en: "Identify the longest flow path, its length and slope, then compute Tc." },
              { ar: "اقرأ i من منحنى المحطة عند مدة Tc وفترة العودة المطلوبة.", en: "Read i from the station curve at duration Tc and the required return period." },
              { ar: "احسب Q، ثم اختبر النتيجة قبل كتابتها.", en: "Compute Q, then test the result before writing it down." }
            ] },
            { t: "h", ar: "٢. الوحدات هي أكثر موضع للخطأ", en: "2. Units are where most errors live" },
            { t: "p", ar: "الصيغة Q = C i A / 360 تريد المساحة بالهكتار والشدة بالمليمتر في الساعة. إن أدخلت المساحة بالكيلومتر المربع في هذه الصيغة نقصت النتيجة مئة مرة، وإن أدخلتها بالمتر المربع زادت عشرة آلاف مرة. اكتب الوحدة بجانب كل رقم قبل الضرب.", en: "The form Q = C i A / 360 wants area in hectares and intensity in mm per hour. Enter area in square kilometres and the answer is a hundred times too small; in square metres and it is ten thousand times too large. Write the unit beside every number before multiplying." },
            { t: "h", ar: "٣. اختيار i: نقطة تُقرأ لا تُخمَّن", en: "3. Choosing i: a point read, not guessed" },
            { t: "p", ar: "منحنى الشدة والمدة والتكرار يعطي شدة لكل مدة ولكل فترة عودة. تُقرأ عند مدة تساوي Tc وبفترة العودة التي يحددها معيار المنشأة، لا التي تعجب المصمم. إن لم يوجد منحنى للموقع، استُخدم أقرب محطة مماثلة في المناخ وسُجّل ذلك في التقرير.", en: "An intensity-duration-frequency curve gives an intensity for each duration and each return period. It is read at a duration equal to Tc and at the return period the structure's standard sets, not the one the designer likes. Where no curve exists for the site, the nearest climatically similar station is used and that is recorded in the report." },
            { t: "h", ar: "٤. اختبار النتيجة قبل اعتمادها", en: "4. Test the result before adopting it" },
            { t: "p", ar: "اقسم التصرف على المساحة بالكيلومتر المربع لتحصل على التصرف النوعي. الأحواض الحضرية الصغيرة تعطي عادة بين 5 و20 م³/ث لكل كيلومتر مربع في فترة 25 سنة. رقم خارج هذا النطاق كثيرًا يعني خطأ وحدات أو خطأ في الشدة.", en: "Divide the discharge by the area in square kilometres to get the specific discharge. Small urban catchments usually give between 5 and 20 m³/s per square kilometre at the 25-year period. A number far outside that range means a unit error or an intensity error." },
            { t: "h", ar: "٥. الحساسية ليست ترفًا", en: "5. Sensitivity is not decoration" },
            { t: "p", ar: "المدخلات الثلاثة غير متساوية في أثرها. تغيير C من 0.67 إلى 0.78 يرفع التصرف 16%، وتغيير Tc من 30 إلى 20 دقيقة يرفعه 22% لأن الشدة ترتفع. اعرف أي مدخل يحرّك النتيجة أكثر عندك، وراقبه في الميدان.", en: "The three inputs do not carry equal weight. Moving C from 0.67 to 0.78 raises the flow by 16%, and moving Tc from 30 to 20 minutes raises it by 22% because the intensity rises. Know which input moves your result most, and watch that one in the field." },
            { t: "callout", kind: "", title: { ar: "ما يُكتب في التقرير", en: "What goes in the report" }, ar: "المساحات والمعاملات وجدول C المركّب، وطول المسار وميله وصيغة Tc، ومنحنى الشدة المستخدم ومصدره، وفترة العودة وسبب اختيارها. الرقم وحده بلا هذه السلسلة لا يُراجع ولا يُدافَع عنه.", en: "The areas and coefficients with the composite C table, the path length and slope with the Tc formula, the intensity curve used and its source, and the return period with the reason it was chosen. A number alone, without that chain, cannot be reviewed or defended." }
          ]
        },
        example: {
          title: { ar: "قناة بطول 5 كم: من القياس إلى القرار", en: "A 5 km canal: from measurement to decision" },
          lead: {
            ar: "حوض حضري مختلط مساحته 45 هكتارًا يصرف إلى منشأة واحدة. المعطيات من مسح الموقع ومن منحنى المحطة. الأرقام كاملة، وكل خطوة قابلة للتكرار على حوضك.",
            en: "A mixed urban catchment of 45 hectares drains to one structure. The data come from a site survey and the station curve. The numbers are complete, and every step repeats on your own catchment."
          },
          given: [
            { k: { ar: "سكني 18 هكتارًا", en: "Residential 18 ha" }, v: "C = 0.55" },
            { k: { ar: "تجاري 12 هكتارًا", en: "Commercial 12 ha" }, v: "C = 0.85" },
            { k: { ar: "طرق مرصوفة 10 هكتارات", en: "Paved roads 10 ha" }, v: "C = 0.90" },
            { k: { ar: "حدائق 5 هكتارات", en: "Parks 5 ha" }, v: "C = 0.20" },
            { k: { ar: "أطول مسار L", en: "Longest path L" }, v: "1,250 m" },
            { k: { ar: "ميل المسار S", en: "Path slope S" }, v: "0.008" },
            { k: { ar: "شدة 25 سنة عند 30 دقيقة", en: "25-year intensity at 30 min" }, v: "74.6 mm/h" }
          ],
          steps: [
            { h: { ar: "الخطوة 1: C المركّب", en: "Step 1: composite C" }, calc: [
              "Σ(A × C) = 18×0.55 + 12×0.85 + 10×0.90 + 5×0.20",
              "Σ(A × C) = 9.90 + 10.20 + 9.00 + 1.00 = 30.10 ha",
              "C = 30.10 ÷ 45 = 0.669 → 0.67"
            ] },
            { h: { ar: "الخطوة 2: زمن التركيز", en: "Step 2: time of concentration" }, calc: [
              "Tc = 0.0195 × 1250^0.77 × 0.008^(−0.385)",
              "1250^0.77 = 242.5 · 0.008^(−0.385) = 6.417",
              "Tc = 0.0195 × 242.5 × 6.417 = 30.3 min"
            ], note: { ar: "نقرأ الشدة عند 30 دقيقة، وهي أقرب مدة على المنحنى.", en: "We read the intensity at 30 minutes, the nearest duration on the curve." } },
            { h: { ar: "الخطوة 3: الشدة عند Tc", en: "Step 3: intensity at Tc" }, calc: [
              "من منحنى المحطة، فترة 25 سنة، مدة 30 دقيقة",
              "i = 74.6 mm/h"
            ], note: { ar: "المدة والقيمة من نفس المنحنى. لا تُخلط شدة ساعة مع Tc نصف ساعة.", en: "Duration and value come from the same curve. A one-hour intensity is never paired with a half-hour Tc." } },
            { h: { ar: "الخطوة 4: التصرف الأقصى", en: "Step 4: peak discharge" }, calc: [
              "Q = C × i × A ÷ 360",
              "Q = 0.67 × 74.6 × 45 ÷ 360",
              "Q = 2,249 ÷ 360 = 6.25 m³/s"
            ] },
            { h: { ar: "الخطوة 5: اختبار النتيجة", en: "Step 5: testing the result" }, calc: [
              "q = Q ÷ A(km²) = 6.25 ÷ 0.45 = 13.9 m³/s/km²",
              "النطاق المعتاد 5 – 20 → الرقم داخل النطاق"
            ], note: { ar: "لو خرج الرقم 0.14 أو 139 لكان الخطأ في الوحدات لا في الطبيعة.", en: "Had it come out 0.14 or 139, the error would be in units, not in nature." } },
            { h: { ar: "الخطوة 6: أثر المدخلات", en: "Step 6: what the inputs do" }, calc: [
              "C = 0.78 بدل 0.67 → Q = 7.27 m³/s (+16%)",
              "Tc = 20 دقيقة → i = 90.7 → Q = 7.60 m³/s (+22%)",
              "A = 49.5 ha (+10%) → Q = 6.87 m³/s (+10%)"
            ] }
          ],
          sensitivity: {
            title: { ar: "الخطوة 7: جدول الحساسية", en: "Step 7: sensitivity table" },
            head: [{ ar: "الحالة", en: "Case" }, { ar: "Q (م³/ث)", en: "Q (m³/s)" }, { ar: "التغير", en: "Change" }],
            rows: [
              ["الأساس", "6.25", "—"],
              [{ ar: "C = 0.78 (تكثيف عمراني)", en: "C = 0.78 (infill)" }, "7.27", "+16%"],
              [{ ar: "i +20%", en: "i +20%" }, "7.50", "+20%"],
              [{ ar: "Tc = 20 دقيقة", en: "Tc = 20 min" }, "7.60", "+22%"],
              [{ ar: "A +10%", en: "A +10%" }, "6.87", "+10%"]
            ]
          },
          verdict: {
            ar: "<strong>النتيجة:</strong> التصرف التصميمي لفترة 25 سنة هو 6.25 م³/ث، وهو الرقم الذي تُصمَّم عليه المنشأة. الحساسية تقول إن أكبر خطر على هذا الرقم ليس المطر بل التغيير العمراني: كل تكثيف يرفع C ويرفع الشدة المطلوبة، وTc يقصر حين تُرصف مسارات جديدة. لذلك يُصمم المنشأ بهامش، ويُعاد الحساب عند أي توسع، ولا يُترك الرقم ثابتًا عشرين سنة.",
            en: "<strong>The result:</strong> the 25-year design discharge is 6.25 m³/s, and that is the number the structure is sized on. The sensitivity says the biggest threat to that number is not the rain but urban change: every infill raises C and the intensity required, and Tc shortens as paths are paved. So the structure is designed with headroom, the calculation is redone at any expansion, and the number is not left standing for twenty years."
          }
        },
        exam: {
          intro: null,
          questions: [
            {
              q: { ar: "حوض 30 هكتارًا: 10 هكتار C=0.85 و20 هكتار C=0.40. ما C المركّب؟", en: "A 30 ha catchment: 10 ha at C=0.85 and 20 ha at C=0.40. What is the composite C?" },
              options: [{ ar: "0.55", en: "0.55" }, { ar: "0.62", en: "0.62" }, { ar: "0.50", en: "0.50" }, { ar: "0.72", en: "0.72" }],
              answer: 0,
              explain: { ar: "(10×0.85 + 20×0.40) ÷ 30 = (8.5 + 8.0) ÷ 30 = 16.5 ÷ 30 = 0.55.", en: "(10×0.85 + 20×0.40) ÷ 30 = (8.5 + 8.0) ÷ 30 = 16.5 ÷ 30 = 0.55." }
            },
            {
              q: { ar: "مسار 900 م بميل 0.01. ما Tc بطريقة كيربتش تقريبًا؟", en: "A 900 m path at slope 0.01. What is Tc by Kirpich, approximately?" },
              options: [{ ar: "12 دقيقة", en: "12 minutes" }, { ar: "22 دقيقة", en: "22 minutes" }, { ar: "35 دقيقة", en: "35 minutes" }, { ar: "45 دقيقة", en: "45 minutes" }],
              answer: 1,
              explain: { ar: "900^0.77 = 188.3 و0.01^(−0.385) = 5.888، إذن Tc = 0.0195 × 188.3 × 5.888 = 21.6 دقيقة، أي نحو 22 دقيقة.", en: "900^0.77 = 188.3 and 0.01^(−0.385) = 5.888, so Tc = 0.0195 × 188.3 × 5.888 = 21.6 minutes, about 22." }
            },
            {
              q: { ar: "ماذا يحدث للتصرف إذا قرأت الشدة عند مدة أطول من Tc؟", en: "What happens to the flow if you read the intensity at a duration longer than Tc?" },
              options: [{ ar: "يزيد", en: "it rises" }, { ar: "ينقص", en: "it falls" }, { ar: "لا يتغير", en: "it does not change" }, { ar: "يصبح صفرًا", en: "it becomes zero" }],
              answer: 1,
              explain: { ar: "الشدة تنقص بزيادة المدة على المنحنى، فالناتج أقل من الواقع. هذا خطأ غير آمن لأنه يصغّر المنشأة.", en: "Intensity falls as duration rises on the curve, so the result understates the flow. That is an unsafe error because it undersizes the structure." }
            },
            {
              q: { ar: "Q = 4.2 م³/ث على مساحة 0.60 كم². ما التصرف النوعي؟", en: "Q = 4.2 m³/s over 0.60 km². What is the specific discharge?" },
              options: [{ ar: "2.5 م³/ث/كم²", en: "2.5 m³/s/km²" }, { ar: "7.0 م³/ث/كم²", en: "7.0 m³/s/km²" }, { ar: "25 م³/ث/كم²", en: "25 m³/s/km²" }, { ar: "0.14 م³/ث/كم²", en: "0.14 m³/s/km²" }],
              answer: 1,
              explain: { ar: "4.2 ÷ 0.60 = 7.0. الرقم داخل النطاق الحضري المعتاد.", en: "4.2 ÷ 0.60 = 7.0. Within the usual urban range." }
            },
            {
              q: { ar: "أي مدخل يرفع التصرف أكثر عند قصره؟", en: "Which input raises the flow most when it shortens?" },
              options: [{ ar: "زمن التركيز", en: "time of concentration" }, { ar: "المساحة", en: "area" }, { ar: "لا شيء", en: "none of them" }, { ar: "المسافة الأفقية", en: "the horizontal distance" }],
              answer: 0,
              explain: { ar: "قصر Tc يرفع الشدة المقروءة من المنحنى، فيرتفع التصرف. لهذا تُرصف المسارات فيقصر الزمن ويزيد الخطر.", en: "A shorter Tc raises the intensity read from the curve, so the flow rises. That is why paved paths shorten the time and increase the risk." }
            },
            {
              q: { ar: "حوض مساحته 350 هكتارًا بلا تخزين. ما الأنسب؟", en: "A 350 ha catchment with no storage. What is the right approach?" },
              options: [{ ar: "الطريقة العقلانية مباشرة", en: "the rational method directly" }, { ar: "طريقة تعطي هيدروغراف مع ذكر السبب", en: "a method that gives a hydrograph, with the reason stated" }, { ar: "ضرب الناتج في 2", en: "multiply the result by 2" }, { ar: "استخدام C = 1", en: "use C = 1" }],
              answer: 1,
              explain: { ar: "فوق حدود المساحة تحتاج طريقة تراعي توزيع المطر زمنيًا ومكانيًا. التضعيف أو C=1 ليست حلولًا بل إخفاء للمشكلة.", en: "Past the area limit you need a method that handles the time and space distribution of rain. Doubling or C=1 are not solutions, they hide the problem." }
            },
            {
              q: { ar: "ما معنى فترة عودة 10 سنوات لمنشأة عمرها 30 سنة؟", en: "What does a 10-year return period mean for a 30-year-old structure's design life?" },
              options: [{ ar: "ثلاث مرات بالضبط", en: "exactly three events" }, { ar: "احتمال التجاوز مرة على الأقل نحو 96%", en: "about a 96% chance of at least one exceedance" }, { ar: "لا تجاوز إطلاقًا", en: "no exceedance at all" }, { ar: "احتمال 10% فقط", en: "only a 10% chance" }],
              answer: 1,
              explain: { ar: "1 − (1 − 0.10)^30 = 1 − 0.042 = 0.958، أي نحو 96%. لهذا تُختار فترات أطول للمنشآت المهمة.", en: "1 − (1 − 0.10)^30 = 1 − 0.042 = 0.958, about 96%. That is why longer periods are chosen for important structures." }
            },
            {
              q: { ar: "أي عبارة عن الطريقة العقلانية صحيحة؟", en: "Which statement about the rational method is correct?" },
              options: [{ ar: "تعطي حجم الفيضان بدقة", en: "it gives flood volume accurately" }, { ar: "تفترض سقوط المطر على الحوض كله بانتظام", en: "it assumes rain falls uniformly on the whole catchment" }, { ar: "تصلح لأي مساحة", en: "it works for any area" }, { ar: "تراعي التخزين في البحيرات", en: "it accounts for lake storage" }],
              answer: 1,
              explain: { ar: "افتراض السقوط المنتظم هو أساس الصيغة، وهو ما يحدّها في المساحات الكبيرة.", en: "Uniform rainfall is the assumption the formula rests on, and it is what limits the method on large areas." }
            },
            {
              q: { ar: "Q = 0.55 × 62 × 25 ÷ 360. ما الناتج؟", en: "Q = 0.55 × 62 × 25 ÷ 360. What is the result?" },
              options: [{ ar: "2.37 م³/ث", en: "2.37 m³/s" }, { ar: "4.73 م³/ث", en: "4.73 m³/s" }, { ar: "1.18 م³/ث", en: "1.18 m³/s" }, { ar: "23.7 م³/ث", en: "23.7 m³/s" }],
              answer: 0,
              explain: { ar: "0.55 × 62 = 34.1 و34.1 × 25 = 852.5 و852.5 ÷ 360 = 2.37 م³/ث.", en: "0.55 × 62 = 34.1; 34.1 × 25 = 852.5; 852.5 ÷ 360 = 2.37 m³/s." }
            },
            {
              q: { ar: "قبل كتابة رقم التصرف في التقرير، ما الخطوة التي لا تُترك؟", en: "Before writing the discharge in the report, which step is never skipped?" },
              options: [{ ar: "تقريب الرقم إلى أقرب عشرة", en: "rounding to the nearest ten" }, { ar: "اختبار التصرف النوعي وتوثيق المدخلات", en: "testing the specific discharge and documenting the inputs" }, { ar: "مقارنته بتقدير زميل", en: "comparing it with a colleague's estimate" }, { ar: "زيادته 20% احتياطًا", en: "adding 20% for safety" }],
              answer: 1,
              explain: { ar: "الاختبار يكشف خطأ الوحدات، والتوثيق يجعل الرقم قابلًا للمراجعة. الزيادة العشوائية ليست احتياطًا هندسيًا.", en: "The test catches unit errors, and the documentation makes the number reviewable. A random uplift is not engineering headroom." }
            }
          ]
        }
      },
      /* ================================================================== L3 */
      {
        n: 3,
        kind: "decide",
        goal: {
          ar: "تختار فترة العودة لمنشأة حقيقية، وتقارن الكلفة بالضرر المتوقع، وتكتب قرارك بحدوده.",
          en: "Choose the return period for a real structure, weigh cost against expected damage, and write your decision with its limits."
        },
        lesson: {
          intro: {
            ar: "الرقم صار عندك. السؤال الآن: أي رقم تصمم عليه، ومن يتحمل نتيجة الاختيار؟",
            en: "You have the number. The question now: which number do you design to, and who carries the consequence of the choice?"
          },
          blocks: [
            { t: "h", ar: "١. فترة العودة قرار لا حساب", en: "1. The return period is a decision, not a calculation" },
            { t: "p", ar: "الحساب يعطي تصرفًا لكل فترة. اختيار الفترة يعني اختيار مستوى الخطر المقبول: كم مرة نقبل أن يغمر الطريق، ومن يدفع ثمن ذلك. هذا قرار يُتخذ بمشاركة الجهة المالكة والمشغّل، ويُكتب في التصميم.", en: "The calculation gives a discharge for each period. Choosing the period means choosing the accepted level of risk: how often we accept the road being overtopped, and who pays for it. That decision is taken with the owner and the operator, and written into the design." },
            { t: "h", ar: "٢. الكلفة والضرر في ميزان واحد", en: "2. Cost and damage on one scale" },
            { t: "p", ar: "منشأة أكبر تكلف أكثر مرة واحدة، وتغرق أقل كل سنة. المقارنة الصحيحة سنوية: الكلفة الرأسمالية موزعة على العمر بمعامل العائد الرأسمالي، مضافًا إليها الضرر المتوقع سنويًا. الضرر المتوقع = احتمال التجاوز × كلفة الضرر عند التجاوز.", en: "A bigger structure costs more once, and floods less every year. The right comparison is annual: capital spread over the life by the capital recovery factor, plus the expected annual damage. Expected damage = chance of exceedance × damage cost when it happens." },
            { t: "h", ar: "٣. ما لا يدخل في الجدول", en: "3. What the table leaves out" },
            { t: "ul", items: [
              { ar: "أيام إغلاق الطريق وتعطيل الناس، وهي غالبًا أكبر من كلفة ترميم العبارة.", en: "Days of road closure and disruption, usually larger than the cost of repairing the culvert." },
              { ar: "وصول الإسعاف والدفاع المدني أثناء الفيضان.", en: "Ambulance and civil defence access during the flood." },
              { ar: "خطر الأرواح عند عبور الماء للطريق، وهو لا يُسعَّر بجنيه.", en: "Risk to life when water crosses the road, which is not priced in pounds." },
              { ar: "المعيار التصميمي لفئة الطريق، وهو حد أدنى لا يُنزل عنه مهما قال الحساب.", en: "The design standard for the road class, which is a floor the arithmetic cannot go below." }
            ] },
            { t: "callout", kind: "warn", title: { ar: "الحساب يقترح، لا يقرر", en: "Arithmetic proposes, it does not decide" }, ar: "حين يقول الجدول إن الأرخص أفضل، لا يعني ذلك أن الأرخص هو الصحيح. يعني أن عليك أن تكتب من يتحمل الخطر المتبقي، وكيف يُدار. القرار بلا هذه الفقرة ناقص.", en: "When the table says the cheapest is best, that does not make the cheapest right. It means you must write down who carries the residual risk and how it is managed. A decision without that paragraph is incomplete." }
          ]
        },
        decision: {
          title: { ar: "قرار: أي عبارة تعبر هذا الطريق؟", en: "Decision: which culvert crosses this road?" },
          scenario: {
            ar: "طريق ريفي رئيسي يعبر مصرفًا يصرف حوضًا حضريًا مساحته 45 هكتارًا، وهو الحوض نفسه في المثال: C = 0.67، وTc = 30 دقيقة. العبارة القائمة ضيقة وتغمر الطريق كل شتاء تقريبًا. أمامك ثلاثة خيارات بعروض أسعار: عبارة لفترة 10 سنوات بـ1.8 مليون جنيه، أو 25 سنة بـ2.6 مليون، أو 50 سنة بـ3.9 مليون. كلفة الضرر عند الغمر 900 ألف للعبارة الصغيرة و1.2 مليون للوسطى و1.4 مليون للكبيرة، لأن الأكبر يقلل أثر الغمر لكن لا يلغيه. عمر التصميم 30 سنة ونسبة الخصم 12%. إدارة الطرق تريد الأرخص، والدفاع المدني يريد الأكبر.",
            en: "A main rural road crosses a drain that serves a 45 ha urban catchment, the same catchment as the worked example: C = 0.67, Tc = 30 minutes. The existing culvert is undersized and the road is overtopped almost every winter. Three priced options are on the table: a 10-year culvert at 1.8 million EGP, 25-year at 2.6 million, or 50-year at 3.9 million. Damage when it overtops is 900 thousand for the small culvert, 1.2 million for the middle and 1.4 million for the large, because a larger culvert reduces the effect of overtopping but does not remove it. Design life is 30 years and the discount rate is 12%. The roads department wants the cheapest; civil defence wants the largest."
          },
          roles: [
            { ar: "مهندس التصريف: يحسب التصرف لكل فترة ويقارن الخيارات سنويًا.", en: "Drainage engineer: computes the discharge for each period and compares the options annually." },
            { ar: "إدارة الطرق: تحمل ميزانية الإنشاء وتاريخ الإغلاق.", en: "Roads department: holds the construction budget and the closure record." },
            { ar: "الدفاع المدني: يتعامل مع الفيضان وسلامة العابرين.", en: "Civil defence: deals with the flood and the safety of road users." },
            { ar: "مسؤول الميزانية: يطلب تبرير كل زيادة في الكلفة الرأسمالية.", en: "Budget officer: asks for justification of every increase in capital cost." }
          ],
          steps: [
            { ar: "حدد المعيار الأدنى لفئة الطريق قبل النظر في الأرقام.", en: "Fix the minimum standard for the road class before looking at the numbers." },
            { ar: "احسب التصرف عند الفترات الثلاث من نفس المنحنى: 5.18 و6.25 و7.36 م³/ث.", en: "Compute the discharge at the three periods from the same curve: 5.18, 6.25 and 7.36 m³/s." },
            { ar: "حوّل الكلفة الرأسمالية إلى سنوية بمعامل 0.1241، وأضف الضرر المتوقع سنويًا.", en: "Convert capital to annual at 0.1241, and add the expected annual damage." },
            { ar: "قارن الخيارات بالتزايد لا بالإجمال: ما الذي يشتريه كل مليون إضافي؟", en: "Compare incrementally, not in totals: what does each extra million buy?" },
            { ar: "أضف ما لا يُسعَّر، ثم اكتب من يتحمل الخطر المتبقي ومسار الفيضان عند التجاوز.", en: "Add what is not priced, then write who carries the residual risk and where the water goes when it overtops." }
          ],
          record: [
            { ar: "الفترة المختارة والمعيار الذي فرضها.", en: "The period chosen and the standard that required it." },
            { ar: "التصرف المحسوب لكل فترة ومصدر منحنى الشدة.", en: "The computed discharge per period and the source of the intensity curve." },
            { ar: "الكلفة السنوية والضرر المتوقع لكل خيار، وافتراضات الضرر.", en: "Annual cost and expected damage per option, with the damage assumptions." },
            { ar: "المنافع غير المسعّرة التي رجحت القرار.", en: "The unpriced benefits that tipped the decision." },
            { ar: "مسار الفيضان عند التجاوز، ومؤشرات المتابعة، وموعد أول مراجعة.", en: "The overflow path, the monitoring indicators, and the date of the first review." }
          ],
          good: {
            ar: "القرار المقبول يبدأ بالمعيار: طريق رئيسي لا يُقبل أن يغمر كل شتاء، فالحد الأدنى 25 سنة. الحساب السنوي يعطي 313 ألفًا للـ10 و371 ألفًا للـ25 و512 ألفًا للـ50، أي أن الـ10 أرخص على الجدول وحده. الفرق بين الـ10 والـ25 هو 99 ألفًا سنويًا مقابل 42 ألفًا من الضرر المتفادى، لكنه يشتري أيضًا ثلاثة إغلاقات أقل في الثلاثين سنة ووصولًا مضمونًا للإسعاف. الـ50 لا يشتري شيئًا يُذكر: 161 ألفًا سنويًا مقابل 20 ألفًا. القرار: عبارة 25 سنة، مع مسار فيضان محدد، ومؤشر قياس سنوي، ومراجعة عند أي تكثيف عمراني يرفع C. القرار الضعيف يبدأ بالأرخص أو بالأكبر، وينتهي بلا مسار فيضان ولا مراجعة.",
            en: "A sound decision starts with the standard: a main road cannot be overtopped every winter, so the floor is 25 years. The annual comparison gives 313 thousand for the 10-year, 371 thousand for the 25-year and 512 thousand for the 50-year, so the 10-year is cheapest on the table alone. The step from 10 to 25 costs 99 thousand a year against 42 thousand of avoided damage, but it also buys three fewer closures in thirty years and guaranteed ambulance access. The 50-year buys little: 161 thousand a year for 20 thousand. The decision: a 25-year culvert, with a defined overflow path, an annual measurement indicator, and a review at any urban infill that raises C. A weak decision starts with the cheapest or the largest, and ends with no overflow path and no review."
          }
        },
        interview: [
          {
            q: { ar: "كيف تقيس فواقد التسرب في حوض حضري قبل تصميم عبارة؟", en: "How do you pin down runoff in an urban catchment before sizing a culvert?" },
            a: { ar: "أبدأ بالمسح لا بالمعادلة: أرسم حدود الحوض وأقيس المساحات حسب نوع السطح. بعدها أختار C لكل جزء من جدول معتمد، وأوزن بالمساحة. ثم أحدد أطول مسار وأقيس طوله وميله على الطبيعة لا على الخريطة فقط، وأحسب Tc. أخيرًا آخذ الشدة من منحنى محطة قريبة مماثلة المناخ، وأسجل كل افتراض. الحساب عشر دقائق؛ التوثيق هو العمل.", en: "I start with the survey, not the equation: draw the catchment boundary and measure areas by surface type. Then I assign C per part from a recognised table and weight by area. Then I fix the longest path and measure its length and slope on the ground, not only on the map, and compute Tc. Finally I take the intensity from a nearby climatically similar station curve, and record every assumption. The arithmetic is ten minutes; the documentation is the work." },
            hint: { ar: "أظهر أن الترتيب هو مسح ثم معاملات ثم زمن ثم شدة.", en: "Show that the order is survey, coefficients, time, then intensity." }
          },
          {
            q: { ar: "مالك المشروع يطلب تصغير العبارة لتوفير 300 ألف. ماذا تفعل؟", en: "The owner asks you to shrink the culvert to save 300 thousand. What do you do?" },
            a: { ar: "لا أرفض ولا أنفذ بصمت. أحسب الفرق: كم يرتفع احتمال الغمر، وكم يوم إغلاق إضافي في السنة، وهل يتغير مسار الفيضان إلى ما يضر طرفًا ثالثًا. أعرض عليه الرقمين معًا: التوفير مرة واحدة مقابل كلفة سنوية متوقعة. إن قرر المضي، أكتب القرار باسمه في التقرير مع مسار الفيضان والمراجعة. القرار قراره، والتوثيق مسؤوليتي.", en: "I neither refuse nor comply silently. I compute the difference: how much the overtopping chance rises, how many extra closure days a year, and whether the overflow path shifts onto a third party. I put both numbers to the owner: a one-off saving against an expected annual cost. If they decide to proceed, I record the decision under their name with the overflow path and the review. The decision is theirs; the documentation is mine." },
            hint: { ar: "الفرق بين الطاعة والمسؤولية المهنية هو التوثيق.", en: "The difference between obedience and professional responsibility is documentation." }
          },
          {
            q: { ar: "ما الفرق بين تصرف التصميم وتصرف الطوارئ؟", en: "What separates a design discharge from an emergency discharge?" },
            a: { ar: "تصرف التصميم يُحسب لفترة تختارها المعايير وتُبنى عليه المنشأة، ويقبل مالكها مستوى الخطر. تصرف الطوارئ يُحسب لأسوأ حالة معقولة، ويُستخدم لخطة الإخلاء ولتحديد المناطق التي ستغمر. الأول قرار إنشاء، والثاني قرار استجابة. الخلط بينهما يجعل الناس يثقون بمنشأة صُممت لغير ما يظنون.", en: "A design discharge is computed for a period the standards set, the structure is built for it, and the owner accepts the risk. An emergency discharge is computed for a reasonable worst case and used for the evacuation plan and to map what will flood. The first is a construction decision, the second a response decision. Confusing them makes people trust a structure for something it was not sized to do." },
            hint: { ar: "الأول للبناء والثاني للخطة.", en: "One is for building, the other for planning." }
          },
          {
            q: { ar: "حوض صغير يعطي تصرفًا نوعيًا 40 م³/ث/كم². ما أول ما تشك فيه؟", en: "A small catchment gives 40 m³/s/km². What do you suspect first?" },
            a: { ar: "أشك في الوحدات قبل الطبيعة: مساحة بالكيلومتر بدل الهكتار، أو شدة مقروءة عند مدة قصيرة جدًا، أو C مسند إلى سطح غير موجود. أراجع الأرقام الثلاثة واحدًا واحدًا. إن صحّت كلها فالموقع استثنائي فعلًا ويحتاج تحققًا ميدانيًا بقياس أو بشاهد محلي.", en: "I suspect the units before nature: area in kilometres instead of hectares, an intensity read at a very short duration, or a C assigned to a surface that is not there. I check all three inputs one by one. If they are all right, the site is genuinely exceptional and needs field checking by measurement or a local witness." },
            hint: { ar: "الرقم الشاذ يُشخَّص من الداخل إلى الخارج.", en: "An odd number is diagnosed from the inside out." }
          },
          {
            q: { ar: "متى ترفض استخدام الطريقة العقلانية في تقرير رسمي؟", en: "When do you refuse to use the rational method in a formal report?" },
            a: { ar: "أرفضها حين تكون المساحة فوق حدها بلا مبرر، أو حين يوجد تخزين مؤثر لا تمثله، أو حين يُطلب حجم فيضان لا تصرف، أو حين لا يوجد منحنى شدة موثوق ويُطلب مني تخمين الشدة. في كل حالة أكتب البديل وسببه. الرفض بلا بديل تعطيل؛ القبول بلا تحفظ خطأ.", en: "I refuse it when the area is past its limit with no justification, when significant storage exists that it cannot represent, when a flood volume is required rather than a peak, or when no credible intensity curve exists and I am asked to guess one. In each case I state the alternative and the reason. Refusing with no alternative blocks the work; accepting with no reservation is the error." },
            hint: { ar: "الحدود الأربعة: مساحة، تخزين، حجم، شدة.", en: "Four limits: area, storage, volume, intensity." }
          }
        ]
      }
    ],
    bank: [
      { tag: "concept", q: { ar: "لماذا نحتاج تصرفًا لا مطرًا لتصميم عبارة؟", en: "Why does a culvert need a discharge rather than a rainfall depth?" }, a: { ar: "لأن العبارة تُقاس بسعة التمرير بالمتر المكعب في الثانية. المطر عمق، والعمق لا يخبرك بالمعدل الذي سيصل. التحويل من عمق إلى تصرف هو عمل الحساب الهيدرولوجي.", en: "Because the culvert is sized by conveyance in cubic metres per second. Rain is a depth, and depth does not tell you the rate that will arrive. Converting depth to discharge is what the hydrological calculation does." } },
      { tag: "concept", q: { ar: "هل التصرف الأقصى يحدث عند نهاية العاصفة؟", en: "Does the peak discharge occur at the end of the storm?" }, a: { ar: "لا. يحدث حين تصبح كل أجزاء الحوض مساهمة، أي عند مدة تساوي Tc، ثم يثبت ما دام المطر مستمرًا بنفس الشدة، وينقص بعد توقفه. لذلك لا علاقة له بطول العاصفة بعد Tc.", en: "No. It occurs when every part of the catchment is contributing, that is at a duration equal to Tc; it then holds while rain continues at that intensity and falls after it stops. Storm length beyond Tc does not raise the peak." } },
      { tag: "calc", q: { ar: "لماذا الرقم 360 في الصيغة؟", en: "Why the 360 in the formula?" }, a: { ar: "تحويل وحدات فقط: هكتار = 10,000 م²، والساعة = 3,600 ثانية، فالمعامل 10,000 ÷ 3,600 = 2.78، ويُستخدم 360 لأن الشدة بالمليمتر والمساحة بالهكتار في الصيغة Q = C i A ÷ 360. بالكيلومتر المربع يصبح المعامل 0.278.", en: "Unit conversion only: a hectare is 10,000 m² and an hour is 3,600 s, so the factor is 10,000 ÷ 3,600 = 2.78; the 360 form follows from intensity in mm and area in hectares. With area in square kilometres the factor becomes 0.278." } },
      { tag: "calc", q: { ar: "كيف توزن C لعدة أسطح؟", en: "How is C weighted across several surfaces?" }, a: { ar: "بالنسبة إلى المساحة: C = Σ(Ai × Ci) ÷ ΣAi. الوزن بعدد الأسطح أو بمتوسط حسابي بسيط خطأ شائع يغيّر الناتج كثيرًا حين تختلف المساحات.", en: "By area: C = Σ(Ai × Ci) ÷ ΣAi. Weighting by the number of surfaces, or a plain average, is a common error that shifts the result a lot when areas differ." } },
      { tag: "calc", q: { ar: "ما وحدة Tc في صيغة كيربتش؟", en: "What is the unit of Tc in Kirpich?" }, a: { ar: "الدقائق، بشرط أن يكون L بالمتر وS بالمتر لكل متر. إدخال L بالكيلومتر يعطي زمنًا أصغر بمرات ويُصغّر التصرف.", en: "Minutes, provided L is in metres and S in m/m. Entering L in kilometres gives a time smaller by orders of magnitude and undersizes the discharge." } },
      { tag: "field", q: { ar: "كيف تحدد أطول مسار على الطبيعة؟", en: "How do you fix the longest path in the field?" }, a: { ar: "أمشي المسار أو أتبعه على صورة جوية حديثة، وأبدأ من أبعد نقطة تصرف فعلًا لا من أبعد نقطة في الحدود. أسجل نقاط التغير في الميل، وأستخدم الميل المتوسط للمسار كله.", en: "I walk it or trace it on a recent aerial image, starting from the farthest point that actually drains, not the farthest point on the boundary. I note the slope breaks and use the average slope of the whole path." } },
      { tag: "field", q: { ar: "ما الذي يجعل C أعلى مما في الجدول؟", en: "What makes C higher than the table value?" }, a: { ar: "التشبع السابق للمطر، والانحدار الشديد، وسوء الصيانة الذي يسد المصارف فيزيد الجريان السطحي. الجدول يعطي مدى، واختيار الطرف الأعلى يُبرَّر بحالة الموقع.", en: "Antecedent saturation, steep slopes, and poor maintenance that blocks drains and increases surface flow. The table gives a range; choosing its upper end needs a site reason." } },
      { tag: "concept", q: { ar: "ما معنى فترة العودة 100 سنة لسكان وادٍ؟", en: "What does a 100-year return period mean to valley residents?" }, a: { ar: "احتمال 1% كل سنة، أي 26% على مدى 30 سنة. لا يعني الأمان لقرن، ويعني أن الجيل نفسه قد يراه.", en: "A 1% chance each year, about 26% over 30 years. It does not mean a century of safety, and it means one generation may see it." } },
      { tag: "decision", q: { ar: "من يختار فترة العودة؟", en: "Who chooses the return period?" }, a: { ar: "المعيار الفني يضع حدًا أدنى بحسب نوع المنشأة وأهميتها، والمالك يقرر ما فوقه بعد أن يرى الكلفة والضرر. المصمم يوضح الفرق ولا يختار بدلًا عنه بصمت.", en: "The technical standard sets a floor by structure type and importance, and the owner decides above it after seeing cost and damage. The designer explains the difference and does not choose silently on their behalf." } },
      { tag: "decision", q: { ar: "متى يكون اختيار الفترة الأطول خطأً؟", en: "When is choosing the longer period a mistake?" }, a: { ar: "حين تكون الزيادة في الكلفة الرأسمالية أكبر بكثير من الضرر المتفادى، وتُسحب من ميزانية أعمال أخرى أكثر إلحاحًا. المنشأة المبالغ فيها ليست احتياطًا مجانيًا؛ لها كلفة فرصة.", en: "When the added capital far exceeds the avoided damage and is taken from more urgent works. An oversized structure is not free insurance; it has an opportunity cost." } },
      { tag: "concept", q: { ar: "ما الفرق بين الطريقة العقلانية وطريقة رقم المنحدر؟", en: "How does the rational method differ from the curve number method?" }, a: { ar: "العقلانية تعطي تصرفًا أقصى من ثلاثة أرقام وتصلح لأحواض صغيرة. رقم المنحدر يعطي عمق جريان من خصائص التربة والغطاء ثم هيدروغراف، ويصلح لمساحات أكبر ويعطي حجمًا. الثانية أكثر عملًا وأكثر إخبارًا.", en: "The rational method gives a peak from three numbers and suits small catchments. The curve number method gives runoff depth from soil and cover then a hydrograph, suits larger areas and gives volume. The second is more work and tells you more." } },
      { tag: "calc", q: { ar: "كيف تتعامل مع حوض يصرف إلى بحيرة ثم إلى المخرج؟", en: "How do you treat a catchment draining to a lake before the outlet?" }, a: { ar: "البحيرة تخزين يقطع القمة، والطريقة العقلانية لا تراه فتعطي تصرفًا أعلى من الواقع. الحل توجيه هيدروغراف عبر التخزين، أو حساب تصرف الداخل ثم توجيهه. إن استُخدمت العقلانية، يُذكر أنها تعطي حدًا أعلى.", en: "The lake is storage that cuts the peak, and the rational method cannot see it, so it overstates the outflow. Route a hydrograph through the storage, or compute the inflow and route it. If the rational method is used, state that it gives an upper bound." } },
      { tag: "field", q: { ar: "ما أول ما تفحصه في عبارة قائمة تغمر سنويًا؟", en: "What do you check first in an existing culvert that overtops every year?" }, a: { ar: "أقيس المقطع الفعلي والمنسوب، وأتحقق من عدم وجود سد أو ترسيب، ثم أقارن السعة بالتصرف المحسوب. كثير من حالات الغمر سببها ترسيب أو إهمال لا تصميم.", en: "I measure the actual opening and level, check for a blockage or sediment, then compare capacity with the computed discharge. Many overtopping cases are siltation or neglect, not design." } },
      { tag: "concept", q: { ar: "هل التصرف النوعي ثابت للمناطق الحضرية؟", en: "Is specific discharge constant for urban areas?" }, a: { ar: "لا، لكنه يقع في نطاق متعارف عليه للأحواض الصغيرة، ويختلف بالمناخ وكثافة العمران. استخدامه كاختبار معقولية لا كبديل عن الحساب.", en: "No, but it falls in a recognised range for small catchments and varies with climate and density. Use it as a plausibility check, never as a substitute for the calculation." } },
      { tag: "calc", q: { ar: "كيف تحسب معامل العائد الرأسمالي؟", en: "How is the capital recovery factor computed?" }, a: { ar: "CRF = i(1+i)^n ÷ ((1+i)^n − 1). عند 12% و30 سنة: 0.12 × 29.96 ÷ 28.96 = 0.1241، أي أن كل مليون جنيه رأس مال يكلّف 124,100 جنيه سنويًا.", en: "CRF = i(1+i)^n ÷ ((1+i)^n − 1). At 12% over 30 years: 0.12 × 29.96 ÷ 28.96 = 0.1241, so every million of capital costs 124,100 a year." } },
      { tag: "decision", q: { ar: "لماذا نقارن الخيارات بالتزايد لا بالإجمال؟", en: "Why compare options incrementally rather than in totals?" }, a: { ar: "لأن القرار ليس بين كل شيء ولا شيء، بل بين خطوة وأخرى. السؤال الصحيح: ما الذي يشتريه المليون الإضافي سنويًا، وهل يستحق؟ الإجمالي يخفي هذه المقارنة.", en: "Because the choice is not between everything and nothing but between one step and the next. The right question: what does the extra million buy per year, and is it worth it? Totals hide that comparison." } },
      { tag: "field", q: { ar: "ما الذي يجب أن يظهر في مذكرة حساب التصرف؟", en: "What must a discharge calculation note contain?" }, a: { ar: "خريطة الحوض والمساحات، وجدول C، ومسار Tc وطوله وميله، ومنحنى الشدة ومصدره والمدة المقروءة، والفترة وسببها، والتصرف الناتج، واختبار التصرف النوعي. بلا هذه السلسلة لا يمكن لأحد مراجعة الرقم.", en: "The catchment map and areas, the C table, the Tc path with length and slope, the intensity curve, its source and the duration read, the period and its reason, the resulting discharge, and the specific discharge check. Without that chain nobody can review the number." } },
      { tag: "concept", q: { ar: "هل زيادة احتياط 20% على التصرف تغني عن الحساسية؟", en: "Does a 20% uplift replace a sensitivity check?" }, a: { ar: "لا. الاحتياط العشوائي يخفي أي مدخل هو الخطر الحقيقي. الحساسية تسمّي المدخل الذي يحرّك النتيجة، فتعرف ما تراقبه في الميدان وتكتبه في التقرير.", en: "No. A blanket uplift hides which input is the real risk. Sensitivity names the input that moves the result, so you know what to watch in the field and what to write in the report." } }
    ],
    related: ["fl-types", "fl-hydrograph", "fl-urban", "fl-structures"]
  };
})();
