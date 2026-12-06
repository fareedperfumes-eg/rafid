/* ==========================================================================
   Topic content: ir-et — evapotranspiration and crop water demand.
   Written for this platform. Three levels. Arithmetic shown in full.
   ========================================================================== */
(function () {
  "use strict";
  window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};

  window.TOPIC_CONTENT["ir-et"] = {
    id: "ir-et",
    track: "irrigation",
    title: { ar: "البخر-نتح والاحتياج المائي", en: "Evapotranspiration and crop demand" },
    summary: {
      ar: "من بيانات الطقس إلى احتياج المحصول، ومن الاحتياج إلى تصرف التصميم. السلسلة التي يبدأ منها كل تصميم ريّ، وأكثر موضع تُدفع فيه أرقام بلا مصدر.",
      en: "From weather data to crop demand, and from demand to a design discharge. The chain every irrigation design starts from, and the place where numbers are most often quoted without a source."
    },
    minutes: 30,
    levels: [
      /* ================================================================== L1 */
      {
        n: 1,
        kind: "understand",
        goal: {
          ar: "تفصل بين طلب الجو وطلب المحصول، وتتبع السلسلة من ETo إلى تصرف التصميم، وتعرف أين تدخل الكفاءة.",
          en: "Separate the atmosphere's demand from the crop's, follow the chain from ETo to a design discharge, and know where efficiency enters."
        },
        lesson: {
          intro: {
            ar: "الاحتياج المائي ليس رقمًا واحدًا في كتاب. هو سلسلة من خمس خطوات، كل خطوة لها مصدر. هذا المستوى يعطي السلسلة معناها.",
            en: "Crop water demand is not one number in a book. It is a chain of five steps, and every step has a source. This level gives the chain its meaning."
          },
          blocks: [
            { t: "h", ar: "١. السلسلة كاملة", en: "1. The whole chain" },
            { t: "ol", items: [
              { ar: "الطلب الجوي ETo: كم يطلب الهواء من سطح مرجعي.", en: "Atmospheric demand ETo: how much the air asks of a reference surface." },
              { ar: "معامل المحصول Kc: كم يختلف محصولك عن ذلك السطح.", en: "Crop coefficient Kc: how your crop differs from that surface." },
              { ar: "احتياج المحصول ETc = Kc × ETo.", en: "Crop demand ETc = Kc × ETo." },
              { ar: "المطر الفعّال Pe: الجزء الذي يصل إلى جذور المحصول فعلًا.", en: "Effective rainfall Pe: the part that actually reaches the crop's roots." },
              { ar: "الاحتياج الصافي NIR = ETc − Pe، ثم الإجمالي بالقسمة على الكفاءة.", en: "Net requirement NIR = ETc − Pe, then gross by dividing by efficiency." }
            ] },
            { t: "h", ar: "٢. ETo يخص الجو لا المحصول", en: "2. ETo belongs to the weather, not the crop" },
            { t: "p", ar: "البخر-نتح المرجعي هو ما يفقده سطح عشبي مرجعي محدد تحت ظروف المحطة. لذلك يُحسب من الطقس وحده: الإشعاع، والحرارة، والرطوبة، والريح. إن تغيّر المحصول لا يتغيّر ETo، بل يتغيّر Kc.", en: "Reference evapotranspiration is what a defined reference grass surface loses under the station's conditions. It is therefore computed from weather alone: radiation, temperature, humidity, wind. Change the crop and ETo does not move; Kc does." },
            { t: "h", ar: "٣. Kc يتغير خلال الموسم", en: "3. Kc changes through the season" },
            { t: "p", ar: "المحصول لا يستهلك الماء بنفس المعدل من الإنبات إلى الحصاد. أربع مراحل: البداية، النمو، منتصف الموسم، النهاية. Kc يرتفع حتى منتصف الموسم ثم ينخفض. تصميم الري على Kc البداية يبني منشأة أصغر من الحاجة.", en: "A crop does not use water at the same rate from sowing to harvest. Four stages: initial, development, mid-season, late. Kc rises to mid-season then falls. Designing on the initial Kc builds a system smaller than the need." },
            { t: "callout", kind: "warn", title: { ar: "الخطأ الشائع", en: "The common mistake" }, ar: "استخدام متوسط Kc للموسم كله في حساب تصرف التصميم. المتوسط يعطي تصرفًا متوسطًا، والتصرف المتوسط لا يروي في ذروة الطلب.", en: "Using a season-average Kc for the design discharge. An average gives an average flow, and an average flow does not irrigate at peak demand." },
            { t: "h", ar: "٤. المطر الفعّال", en: "4. Effective rainfall" },
            { t: "p", ar: "لا كل المطر يصل إلى الجذور: بعضه يتبخر من السطح، وبعضه يجري، وبعضه ينزل أكثر من عمق الجذور. تُقدَّر النسبة الفعّالة من بيانات المحطة بمعامل محلي بين 0.6 و0.8 من المطر الشهري، ويُكتب المعامل ومصدره في التقرير. الرقم الذي بلا مصدر لا يُعتمد.", en: "Not all rain reaches the roots: some evaporates from the surface, some runs off, some goes below the root zone. The effective share is estimated from station records with a local coefficient between 0.6 and 0.8 of monthly rain, and the coefficient and its source are written in the report. A number with no source is not adopted." },
            { t: "h", ar: "٥. من الاحتياج إلى التصرف", en: "5. From demand to discharge" },
            { t: "formula", lines: ["ETc = Kc × ETo", "NIR = ETc − Pe", "Gross = NIR ÷ efficiency", "Q (l/s) = Gross(mm/day) × A(ha) × 2.778 ÷ t(hours)"], cap: { ar: "المليمتر على الهكتار يساوي عشرة أمتار مكعبة. المعامل 2.778 يحوّل مترًا مكعبًا في الساعة إلى لتر في الثانية.", en: "One millimetre over one hectare is ten cubic metres. The 2.778 converts cubic metres per hour to litres per second." } },
            { t: "h", ar: "٦. الكفاءة ليست رقمًا واحدًا", en: "6. Efficiency is not one number" },
            { t: "ul", items: [
              { ar: "<strong>الرّي السطحي</strong>: 0.55 إلى 0.75، ويعتمد على طول الخط وتسرّبه.", en: "<strong>Surface</strong>: 0.55 to 0.75, set by run length and leakage." },
              { ar: "<strong>الرش</strong>: 0.70 إلى 0.85، وتُخصم منه فواقد الريح والتبخر.", en: "<strong>Sprinkler</strong>: 0.70 to 0.85, with wind and evaporation losses taken off." },
              { ar: "<strong>التنقيط</strong>: 0.85 إلى 0.95 في التربة الرملية، وأقل في تربة ثقيلة بلا صيانة.", en: "<strong>Drip</strong>: 0.85 to 0.95 on sandy soil, lower in heavy soil without maintenance." },
              { ar: "<strong>نقل الماء</strong>: كفاءة القناة والمسقى تُضرب في كفاءة الحقل، لا تُجمع معها.", en: "<strong>Conveyance</strong>: canal and mesqa efficiency multiply field efficiency, they are not added." }
            ] },
            { t: "callout", kind: "", title: { ar: "ما يُكتب في التقرير", en: "What goes in the report" }, ar: "مصدر ETo وسنوات القياس، وجدول Kc ومراحله، ومعامل المطر الفعّال، وكفاءة النقل وكفاءة الحقل كل على حدة، وساعات التشغيل المفترضة. بلا هذه الخمسة لا يمكن مراجعة التصرف.", en: "The source of ETo and the years of record, the Kc table with its stages, the effective rainfall coefficient, conveyance and field efficiency separately, and the assumed operating hours. Without those five the discharge cannot be reviewed." }
          ]
        },
        map: {
          root: { ar: "الاحتياج والتصرف", en: "Demand and discharge" },
          branches: [
            { label: { ar: "الطلب الجوي", en: "Atmospheric demand" }, children: [
              { ar: "إشعاع وحرارة", en: "radiation and temperature" },
              { ar: "رطوبة وريح", en: "humidity and wind" },
              { ar: "ETo من المحطة", en: "ETo from the station" }
            ] },
            { label: { ar: "المحصول", en: "The crop" }, children: [
              { ar: "Kc بالمراحل", en: "Kc by stage" },
              { ar: "عمق الجذور", en: "root depth" },
              { ar: "ETc", en: "ETc" }
            ] },
            { label: { ar: "المطر", en: "Rain" }, children: [
              { ar: "معامل فعّال", en: "effective coefficient" },
              { ar: "Pe", en: "Pe" }
            ] },
            { label: { ar: "الكفاءة", en: "Efficiency" }, children: [
              { ar: "نقل", en: "conveyance" },
              { ar: "حقل", en: "field" },
              { ar: "تصرف التصميم", en: "design discharge" }
            ] }
          ]
        },
        quiz: [
          {
            q: { ar: "ما الذي يعتمد عليه ETo؟", en: "What does ETo depend on?" },
            options: [
              { ar: "نوع المحصول", en: "the crop type" },
              { ar: "بيانات الطقس فقط", en: "weather data only" },
              { ar: "نوع التربة", en: "the soil type" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "ETo يخص سطحًا مرجعيًا واحدًا وظروف الجو. المحصول يدخل عبر Kc.", en: "ETo is about one reference surface and the weather. The crop enters through Kc." }
          },
          {
            q: { ar: "على أي Kc يُحسب تصرف التصميم؟", en: "Which Kc is the design discharge computed on?" },
            options: [
              { ar: "متوسط الموسم", en: "the season average" },
              { ar: "قيمة منتصف الموسم أو أعلى طلب", en: "the mid-season value, or the highest demand" },
              { ar: "قيمة مرحلة البداية", en: "the initial stage value" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "المنشأة تُصمم لأعلى طلب لا لمتوسطه، وإلا نقصت في الذروة.", en: "The system is sized for the highest demand, not the average, or it falls short at peak." }
          },
          {
            q: { ar: "ETo = 5.0 وKc = 1.2. ما ETc؟", en: "ETo = 5.0 and Kc = 1.2. What is ETc?" },
            options: [{ ar: "4.2 ملم/يوم", en: "4.2 mm/day" }, { ar: "6.0 ملم/يوم", en: "6.0 mm/day" }, { ar: "5.2 ملم/يوم", en: "5.2 mm/day" }],
            answer: 1, tag: "calc",
            explain: { ar: "ETc = 1.2 × 5.0 = 6.0 ملم/يوم.", en: "ETc = 1.2 × 5.0 = 6.0 mm/day." }
          },
          {
            q: { ar: "ETc = 6.0 ومطر فعّال 1.5 ملم/يوم. ما NIR؟", en: "ETc = 6.0 and effective rain 1.5 mm/day. What is NIR?" },
            options: [{ ar: "7.5", en: "7.5" }, { ar: "4.5", en: "4.5" }, { ar: "6.0", en: "6.0" }],
            answer: 1, tag: "calc",
            explain: { ar: "NIR = 6.0 − 1.5 = 4.5 ملم/يوم.", en: "NIR = 6.0 − 1.5 = 4.5 mm/day." }
          },
          {
            q: { ar: "كفاءة الحقل 0.75 والنقل 0.80. كيف تُجمع؟", en: "Field efficiency 0.75 and conveyance 0.80. How do they combine?" },
            options: [{ ar: "بالجمع: 1.55", en: "added: 1.55" }, { ar: "بالضرب: 0.60", en: "multiplied: 0.60" }, { ar: "بالمتوسط: 0.775", en: "averaged: 0.775" }],
            answer: 1, tag: "calc",
            explain: { ar: "0.75 × 0.80 = 0.60. الكفاءات تُضرب لأن كل مرحلة تفقد من المتبقي.", en: "0.75 × 0.80 = 0.60. Efficiencies multiply because each stage loses part of what is left." }
          },
          {
            q: { ar: "مطر شهري 40 ملم ومعامل فعّال 0.7. كم يصل إلى الجذور تقريبًا؟", en: "Monthly rain 40 mm at an effective coefficient of 0.7. What roughly reaches the roots?" },
            options: [{ ar: "28 ملم", en: "28 mm" }, { ar: "40 ملم", en: "40 mm" }, { ar: "57 ملم", en: "57 mm" }],
            answer: 0, tag: "field",
            explain: { ar: "40 × 0.7 = 28 ملم. الباقي يتبخر أو يجري أو ينزل أعمق من الجذور.", en: "40 × 0.7 = 28 mm. The rest evaporates, runs off or goes below the roots." }
          }
        ]
      },
      /* ================================================================== L2 */
      {
        n: 2,
        kind: "compute",
        goal: {
          ar: "تحسب احتياج محصولك من بيانات محطة حقيقية، وتصل إلى تصرف باللتر في الثانية، وتختبر الرقم قبل اعتماده.",
          en: "Compute your crop's demand from real station data, reach a discharge in litres per second, and test the number before adopting it."
        },
        lesson: {
          intro: {
            ar: "الحساب خمس خطوات متتالية. الخطأ في خطوة واحدة يمضي إلى النهاية بلا تحذير.",
            en: "The calculation is five steps in sequence. An error in one step travels to the end without warning."
          },
          blocks: [
            { t: "h", ar: "١. ترتيب العمل", en: "1. The order of work" },
            { t: "ol", items: [
              { ar: "اختر شهر الذروة لا الشهر المتوسط، واحسب عليه.", en: "Choose the peak month, not the average, and compute on it." },
              { ar: "خُذ ETo للمحطة في ذلك الشهر، وسجّل مصدره وعدد سنوات القياس.", en: "Take the station's ETo for that month and record its source and years of record." },
              { ar: "اختر Kc لمرحلة منتصف الموسم من جدول معتمد أو تجربة محلية.", en: "Take the mid-season Kc from a recognised table or a local trial." },
              { ar: "اطرح المطر الفعّال، ثم اقسم على كفاءة النقل وكفاءة الحقل.", en: "Subtract effective rain, then divide by conveyance and field efficiency." },
              { ar: "حوّل إلى تصرف بساعات التشغيل الفعلية لا بالساعات النظرية.", en: "Convert to discharge using actual operating hours, not nominal ones." }
            ] },
            { t: "h", ar: "٢. ساعات التشغيل هي قرار لا رقم", en: "2. Operating hours are a decision, not a number" },
            { t: "p", ar: "المضخة لا تعمل 24 ساعة في الواقع: صيانة، ومناوبات، وقطع كهرباء. استخدام 24 ساعة يعطي تصرفًا أصغر من الحاجة، ثم تُشغَّل المنشأة أكثر من طاقتها. اكتب الساعات المفترضة وسببها، وتحقق منها مع المشغّل.", en: "A pump does not run 24 hours in reality: maintenance, rotations, power cuts. Using 24 hours gives a discharge smaller than the need, and the system is then run beyond its capacity. Write the assumed hours and their reason, and check them with the operator." },
            { t: "h", ar: "٣. اختبار النتيجة", en: "3. Testing the result" },
            { t: "p", ar: "اضرب التصرف في ساعات التشغيل لتعود إلى الحجم اليومي، وقارنه بالاحتياج الإجمالي. ثم اسأل: هل هذا التصرف معقول لحجم المساحة؟ الري السطحي في مصر يعطي عادة بين 0.6 و1.2 لتر/ثانية للهكتار في الذروة، والتنقيط أقل. رقم خارج النطاق كثيرًا يعني خطأ كفاءة أو ساعات.", en: "Multiply the discharge by operating hours to return to the daily volume and compare it with gross demand. Then ask whether the discharge is plausible for the area. Surface irrigation in Egypt typically gives 0.6 to 1.2 l/s per hectare at peak, drip less. A number far outside that means an efficiency or hours error." },
            { t: "h", ar: "٤. أثر كل مدخل", en: "4. What each input does" },
            { t: "p", ar: "الكفاءة والمطر أكثر مدخلين يحرّكان النتيجة عندنا. رفع الكفاءة من 0.65 إلى 0.85 يخفض التصرف 24%، وغياب المطر يرفعه 10%. الأول بيد المهندس، والثاني بيد الطقس، وكلاهما يجب أن يظهر في الحساسية.", en: "Efficiency and rainfall are the two inputs that move our result most. Raising efficiency from 0.65 to 0.85 cuts the discharge by 24%, and no rain raises it by 10%. The first is in the engineer's hands, the second in the weather's, and both belong in the sensitivity." },
            { t: "callout", kind: "", title: { ar: "ما لا يفعله الحساب", en: "What the calculation does not do" }, ar: "لا يخبرك إن كان الماء موجودًا. التصرف المحسوب هو الطلب؛ التأكد من توفره مسألة حقوق مياه ومناوبات، وهي الخطوة التالية بعد هذا المستوى.", en: "It does not tell you whether the water exists. The computed discharge is the demand; confirming supply is a matter of water rights and rotation, and that is the step after this level." }
          ]
        },
        example: {
          title: { ar: "قطعة قمح 12 هكتارًا: من الطقس إلى المضخة", en: "A 12 ha wheat field: from weather to pump" },
          lead: {
            ar: "قطعة 12 هكتارًا تُروى بالرّي السطحي من مسقى. المعطيات من محطة قريبة ومن جدول Kc للمحصول. الشهر الحرج كانون الأول، وهو شهر الذروة للقمح في هذا الموقع.",
            en: "A 12 hectare field irrigated by surface flow from a mesqa. The data come from a nearby station and the crop's Kc table. The critical month is December, the wheat peak at this site."
          },
          given: [
            { k: { ar: "ETo في كانون الأول", en: "ETo in December" }, v: "3.2 mm/day" },
            { k: { ar: "Kc منتصف الموسم", en: "Mid-season Kc" }, v: "1.15" },
            { k: { ar: "مطر كانون الأول", en: "December rain" }, v: "14 mm/month" },
            { k: { ar: "معامل المطر الفعّال", en: "Effective rain coefficient" }, v: "0.70" },
            { k: { ar: "كفاءة الحقل", en: "Field efficiency" }, v: "0.75" },
            { k: { ar: "كفاءة المسقى", en: "Mesqa efficiency" }, v: "1.00" },
            { k: { ar: "المساحة A", en: "Area A" }, v: "12 ha" },
            { k: { ar: "ساعات التشغيل", en: "Operating hours" }, v: "18 h/day" }
          ],
          steps: [
            { h: { ar: "الخطوة 1: احتياج المحصول", en: "Step 1: crop demand" }, calc: [
              "ETc = Kc × ETo",
              "ETc = 1.15 × 3.2 = 3.68 mm/day"
            ] },
            { h: { ar: "الخطوة 2: المطر الفعّال", en: "Step 2: effective rainfall" }, calc: [
              "Pe = 0.70 × 14 = 9.8 mm/month",
              "Pe = 9.8 ÷ 30 = 0.33 mm/day"
            ], note: { ar: "نوزّع المطر على أيام الشهر. الطريقة الخشنة مقبولة في التقدير الأول، وتُستبدل بطريقة شهرية عند التصميم النهائي.", en: "Rain is spread over the days of the month. That is acceptable for a first estimate and is replaced by a monthly method at final design." } },
            { h: { ar: "الخطوة 3: الاحتياج الصافي", en: "Step 3: net requirement" }, calc: [
              "NIR = ETc − Pe",
              "NIR = 3.68 − 0.33 = 3.35 mm/day"
            ] },
            { h: { ar: "الخطوة 4: الاحتياج الإجمالي", en: "Step 4: gross requirement" }, calc: [
              "Gross = NIR ÷ (efficiency_field × efficiency_mesqa)",
              "Gross = 3.35 ÷ (0.75 × 1.00) = 4.47 mm/day"
            ] },
            { h: { ar: "الخطوة 5: الحجم اليومي", en: "Step 5: daily volume" }, calc: [
              "V = Gross × 10 × A",
              "V = 4.47 × 10 × 12 = 536.5 m³/day"
            ], note: { ar: "المليمتر على الهكتار = 10 م³، وهذا ثابت لا يتغير.", en: "One millimetre over one hectare is 10 m³, a constant." } },
            { h: { ar: "الخطوة 6: التصرف", en: "Step 6: the discharge" }, calc: [
              "Q = V ÷ t = 536.5 ÷ 18 = 29.8 m³/h",
              "Q = 29.8 ÷ 3.6 = 8.28 l/s"
            ] },
            { h: { ar: "الخطوة 7: اختبار المعقولية", en: "Step 7: plausibility check" }, calc: [
              "q = Q ÷ A = 8.28 ÷ 12 = 0.69 l/s per ha",
              "النطاق للري السطحي 0.6 – 1.2 → داخل النطاق"
            ] }
          ],
          sensitivity: {
            title: { ar: "الخطوة 8: الحساسية", en: "Step 8: sensitivity" },
            head: [{ ar: "الحالة", en: "Case" }, { ar: "التصرف (ل/ث)", en: "Discharge (l/s)" }, { ar: "التغير", en: "Change" }],
            rows: [
              [{ ar: "الأساس", en: "Base" }, "8.28", "—"],
              [{ ar: "كفاءة الحقل 0.65", en: "Field efficiency 0.65" }, "9.55", "+15%"],
              [{ ar: "كفاءة الحقل 0.85", en: "Field efficiency 0.85" }, "7.31", "−12%"],
              [{ ar: "بلا مطر فعّال", en: "No effective rain" }, "9.09", "+10%"],
              [{ ar: "Kc = 1.25", en: "Kc = 1.25" }, "9.07", "+10%"]
            ]
          },
          verdict: {
            ar: "<strong>النتيجة:</strong> الطلب في شهر الذروة 8.28 لتر/ثانية على مدى 18 ساعة، أي 536 مترًا مكعبًا في اليوم. أكبر مخاطرة على هذا الرقم ليست الطقس بل الكفاءة: إن كان المسقى يسرّب فعلًا فلن تكون كفاءته 1.00، وسيرتفع الطلب. قبل شراء المضخة، قِس تسرب المسقى، فإن ثبت أنه يسرّب فالتبطين يخفض الطلب أكثر من تكبير المضخة، ويخفض معه فاتورة الطاقة كل سنة.",
            en: "<strong>The result:</strong> peak-month demand is 8.28 l/s over 18 hours, that is 536 m³ a day. The biggest risk to the number is not the weather but efficiency: if the mesqa actually leaks, its efficiency is not 1.00 and demand rises. Before buying the pump, measure the mesqa's loss; if it leaks, lining cuts demand more than a bigger pump would, and cuts the energy bill every year with it."
          }
        },
        exam: {
          intro: null,
          questions: [
            {
              q: { ar: "ETo = 4.5 وKc = 0.95. ما ETc؟", en: "ETo = 4.5 and Kc = 0.95. What is ETc?" },
              options: [{ ar: "4.28 ملم/يوم", en: "4.28 mm/day" }, { ar: "5.45 ملم/يوم", en: "5.45 mm/day" }, { ar: "3.55 ملم/يوم", en: "3.55 mm/day" }, { ar: "4.5 ملم/يوم", en: "4.5 mm/day" }],
              answer: 0,
              explain: { ar: "4.5 × 0.95 = 4.275 ملم/يوم.", en: "4.5 × 0.95 = 4.275 mm/day." }
            },
            {
              q: { ar: "ETc = 5.2 ومطر فعّال 0.7 ملم/يوم وكفاءة 0.8. ما الاحتياج الإجمالي؟", en: "ETc = 5.2, effective rain 0.7 mm/day, efficiency 0.8. What is gross demand?" },
              options: [{ ar: "5.63 ملم/يوم", en: "5.63 mm/day" }, { ar: "7.38 ملم/يوم", en: "7.38 mm/day" }, { ar: "4.50 ملم/يوم", en: "4.50 mm/day" }, { ar: "6.25 ملم/يوم", en: "6.25 mm/day" }],
              answer: 0,
              explain: { ar: "(5.2 − 0.7) ÷ 0.8 = 4.5 ÷ 0.8 = 5.63 ملم/يوم.", en: "(5.2 − 0.7) ÷ 0.8 = 4.5 ÷ 0.8 = 5.63 mm/day." }
            },
            {
              q: { ar: "احتياج إجمالي 6 ملم/يوم على 20 هكتارًا. الحجم اليومي:", en: "Gross demand 6 mm/day over 20 ha. Daily volume:" },
              options: [{ ar: "120 م³", en: "120 m³" }, { ar: "1,200 م³", en: "1,200 m³" }, { ar: "12,000 م³", en: "12,000 m³" }, { ar: "600 م³", en: "600 m³" }],
              answer: 1,
              explain: { ar: "6 × 10 × 20 = 1,200 م³/يوم.", en: "6 × 10 × 20 = 1,200 m³/day." }
            },
            {
              q: { ar: "1,200 م³/يوم على 16 ساعة تشغيل. التصرف:", en: "1,200 m³/day over 16 operating hours. The discharge:" },
              options: [{ ar: "20.8 ل/ث", en: "20.8 l/s" }, { ar: "75 ل/ث", en: "75 l/s" }, { ar: "12.5 ل/ث", en: "12.5 l/s" }, { ar: "33.3 ل/ث", en: "33.3 l/s" }],
              answer: 0,
              explain: { ar: "1,200 ÷ 16 = 75 م³/ساعة، و75 ÷ 3.6 = 20.8 ل/ث.", en: "1,200 ÷ 16 = 75 m³/h; 75 ÷ 3.6 = 20.8 l/s." }
            },
            {
              q: { ar: "أي شهر يُحسب عليه التصرف؟", en: "Which month is the discharge computed on?" },
              options: [{ ar: "أعلى شهر طلبًا", en: "the highest-demand month" }, { ar: "متوسط السنة", en: "the annual average" }, { ar: "أمطر شهر", en: "the wettest month" }, { ar: "أول شهر في الموسم", en: "the first month of the season" }],
              answer: 0,
              explain: { ar: "التصميم لأعلى طلب. المتوسط يعطي منشأة لا تكفي في الذروة.", en: "Design for the highest demand. An average gives a system that falls short at peak." }
            },
            {
              q: { ar: "كفاءة نقل 0.85 وكفاءة حقل 0.70. الكفاءة الكلية:", en: "Conveyance 0.85 and field 0.70. Overall efficiency:" },
              options: [{ ar: "0.60", en: "0.60" }, { ar: "0.78", en: "0.78" }, { ar: "1.55", en: "1.55" }, { ar: "0.15", en: "0.15" }],
              answer: 0,
              explain: { ar: "0.85 × 0.70 = 0.595 ≈ 0.60.", en: "0.85 × 0.70 = 0.595, about 0.60." }
            },
            {
              q: { ar: "ما أثر مضاعفة ساعات التشغيل من 12 إلى 24 على التصرف المطلوب؟", en: "What does doubling operating hours from 12 to 24 do to the required discharge?" },
              options: [{ ar: "ينخفض إلى النصف", en: "it halves" }, { ar: "يتضاعف", en: "it doubles" }, { ar: "لا يتغير", en: "it does not change" }, { ar: "ينخفض الربع", en: "it drops by a quarter" }],
              answer: 0,
              explain: { ar: "نفس الحجم على ضعف الزمن يعني نصف التصرف، بشرط أن تكون الشبكة قادرة على ذلك.", en: "The same volume over twice the time means half the discharge, provided the network can carry it." }
            },
            {
              q: { ar: "مطر شهري 60 ملم ومعامل 0.65. المطر الفعّال:", en: "Monthly rain 60 mm at coefficient 0.65. Effective rain:" },
              options: [{ ar: "39 ملم", en: "39 mm" }, { ar: "60 ملم", en: "60 mm" }, { ar: "92 ملم", en: "92 mm" }, { ar: "21 ملم", en: "21 mm" }],
              answer: 0,
              explain: { ar: "60 × 0.65 = 39 ملم.", en: "60 × 0.65 = 39 mm." }
            },
            {
              q: { ar: "حقل يعطي 1.5 لتر/ثانية للهكتار في الذروة. ماذا تستنتج؟", en: "A field needing 1.5 l/s per hectare at peak. What do you conclude?" },
              options: [{ ar: "رقم معتاد للري السطحي", en: "normal for surface irrigation" }, { ar: "أعلى من النطاق المعتاد ويحتاج مراجعة الكفاءة والساعات", en: "above the usual range and needs efficiency and hours checked" }, { ar: "خطأ حتمًا في المساحة", en: "certainly an area error" }, { ar: "طبيعي للتنقيط", en: "normal for drip" }],
              answer: 1,
              explain: { ar: "النطاق المعتاد للري السطحي 0.6 إلى 1.2. الرقم أعلى، والمراجعة تبدأ بالكفاءة وساعات التشغيل قبل الشك في المساحة.", en: "The usual surface range is 0.6 to 1.2. This is above it; the review starts with efficiency and hours before doubting the area." }
            },
            {
              q: { ar: "قبل شراء مضخة أكبر لقطعة يعاني ريّها من نقص الماء، ما أول إجراء؟", en: "Before buying a bigger pump for a field short of water, what comes first?" },
              options: [{ ar: "قياس فواقد المسقى وكفاءة الحقل", en: "measure mesqa loss and field efficiency" }, { ar: "زيادة ساعات التشغيل بلا قياس", en: "increase hours without measuring" }, { ar: "تغيير المحصول", en: "change the crop" }, { ar: "تقليل المساحة المزروعة", en: "reduce the planted area" }],
              answer: 0,
              explain: { ar: "كثير من حالات النقص سببها الفواقد لا الطلب. القياس قبل الشراء يوفّر ثمن المضخة وطاقتها.", en: "Much shortage is loss, not demand. Measuring before buying saves both the pump and its energy." }
            }
          ]
        }
      },
      /* ================================================================== L3 */
      {
        n: 3,
        kind: "decide",
        goal: {
          ar: "تواجه مسقى لا تكفي مياهه أرضه، وترتب المعالجات، وتكتب من يحمل العجز بدل أن تخفيه في رقم كفاءة متفائل.",
          en: "Face a mesqa whose water does not cover its land, order the remedies, and write down who carries the shortfall instead of hiding it in an optimistic efficiency."
        },
        lesson: {
          intro: {
            ar: "أصعب لحظة في هذا العمل ليست الحساب، بل أن تقول إن الماء لا يكفي. أكثر الأخطاء شيوعًا أن يُشترى مضخة أكبر لمياه لا تزيد.",
            en: "The hardest moment in this work is not the arithmetic; it is saying that the water is not enough. The most common error is buying a bigger pump for water that does not increase."
          },
          blocks: [
            { t: "h", ar: "١. الطلب شيء والحق في الماء شيء آخر", en: "1. Demand and water right are different things" },
            { t: "p", ar: "التصرف المحسوب هو ما تحتاجه الأرض. ما يُسمح لك بسحبه يحدده ترخيص المسقى ومناوبات الإدارة العامة للري وجمعية مستخدمي المسقى. الفرق بين الاثنين هو المسألة الحقيقية، والحل الهندسي يعمل على الطلب فقط. هذه الصفحة لا تعطي نسبة قانونية ولا تصرفًا مسموحًا: تلك أرقام تُطلب من الإدارة ومن ترخيص المسقى، لا تُفترض.", en: "The computed discharge is what the land needs. What you are allowed to draw is set by the mesqa permit, the irrigation district's rotations and the water users' association. The gap between the two is the real problem, and engineering only works on the demand side. This page states no legal share and no permitted discharge: those figures are obtained from the district and the mesqa permit, never assumed." },
            { t: "h", ar: "٢. العجز يظهر في نهاية المسقى", en: "2. The shortfall appears at the tail" },
            { t: "p", ar: "الماء يأخذ أولًا عند رأس المسقى. إن كان المعروض أقل من الطلب، فالذي يفقد محصوله هو مزارع النهاية، وهو أقل من يستطيع الدفاع عن نفسه. لذلك قرار التوزيع قرار جمعي: جدول مناوبات مكتوب ومعلن، وقياس عند الرأس وعند النهاية، لا اجتهاد فردي كل يوم.", en: "Water is taken first at the head of the mesqa. If supply is below demand, the farmer who loses the crop is the one at the tail, and that is the person least able to defend themselves. So allocation is a collective decision: a written, published rotation schedule, and measurement at the head and at the tail, not a daily individual judgement." },
            { t: "h", ar: "٣. ترتيب المعالجات", en: "3. The order of remedies" },
            { t: "ol", items: [
              { ar: "قِس أولًا: فواقد المسقى، وكفاءة الحقل، وساعات التشغيل الفعلية.", en: "Measure first: mesqa loss, field efficiency, actual operating hours." },
              { ar: "اخفض الطلب: تبطين المسقى يرفع كفاءة النقل، والتسوية بالليزر وتقصير خطوط الري ترفع كفاءة الحقل.", en: "Cut demand: lining raises conveyance efficiency; laser levelling and shorter runs raise field efficiency." },
              { ar: "مدّد الزمن: ساعات تشغيل أطول تخفض التصرف المطلوب بنفس الحجم، إن سمحت المناوبة.", en: "Extend the time: longer hours lower the required discharge for the same volume, if the rotation allows." },
              { ar: "قلّل المساحة أو غيّر المحصول: قرار اقتصادي يخص المزارع، لا قرار هندسي يُتخذ عنه.", en: "Reduce area or change crop: an economic decision for the farmer, not an engineering decision taken for them." },
              { ar: "اطلب ماءً إضافيًا: هذا تفاوض على حق ماء، له مساره الرسمي، ولا يُحلّ بمضخة.", en: "Ask for more water: that is a negotiation over a water right with its official route, and no pump solves it." }
            ] },
            { t: "h", ar: "٤. الكلفة والمنفعة لا تقعان على الشخص نفسه", en: "4. Cost and benefit do not fall on the same person" },
            { t: "p", ar: "تبطين المسقى يدفعه أعضاء الجمعية، ومنفعته الكبرى عند نهاية المسقى. لهذا لا يكفي أن يكون التبطين مجديًا حسابيًا؛ يحتاج اتفاقًا على من يدفع وكيف يُقسَّم. المذكرة التي تذكر الكلفة والمنفعة بلا هذا الاتفاق تبقى نصف قرار.", en: "Lining the mesqa is paid for by the association's members, and its biggest benefit lands at the tail. So it is not enough for lining to be worthwhile arithmetically; it needs agreement on who pays and how it is shared. A note that gives cost and benefit without that agreement is half a decision." },
            { t: "h", ar: "٥. ماذا يُكتب في المذكرة", en: "5. What the note contains" },
            { t: "ul", items: [
              { ar: "الطلب المحسوب والمصدر، والمعروض الفعلي المقيس.", en: "The computed demand with its source, and the measured actual supply." },
              { ar: "الفجوة بالأرقام ونسبتها، لا وصفًا عامًا للنقص.", en: "The gap in numbers and as a percentage, not a general description of shortage." },
              { ar: "أثر كل معالجة على الطلب، مرتّبة بالكلفة والزمن.", en: "Each remedy's effect on demand, ordered by cost and time." },
              { ar: "حصة نهاية المسقى في المناوبة، وكيف تُقاس.", en: "The tail's share in the rotation, and how it is measured." },
              { ar: "ما تقرر، ومن قرر، وما بقي مفتوحًا مع تاريخ مراجعة.", en: "What was decided, who decided, and what stays open with a review date." }
            ] },
            { t: "callout", kind: "warn", title: { ar: "الكفاءة ليست بابًا للتهريب", en: "Efficiency is not an escape hatch" }, ar: "كتابة كفاءة 0.90 بدل 0.75 تُخرج رقمًا مريحًا وتُخفي عجزًا حقيقيًا. الكفاءة تُقاس أو تُؤخذ من مصدر، وإن لم تُقس فتُكتب كافتراض مع نطاق، ويُحسب أثرها في الحساسية.", en: "Writing 0.90 instead of 0.75 produces a comfortable number and hides a real shortfall. Efficiency is measured or taken from a source; if it is not measured it is written as an assumption with a range, and its effect goes into the sensitivity." }
          ]
        },
        decision: {
          title: { ar: "قرار: 40 هكتارًا على 30 لترًا في الثانية", en: "Decision: 40 hectares on 30 litres a second" },
          scenario: {
            ar: "مسقى يخدم 40 هكتارًا، تصرفه المسموح 30 لترًا في الثانية، ونافذة الضخ 20 ساعة في اليوم. في تموز (يوليو)، وهو شهر الذروة: ETo = 4.5 ملم/يوم، وKc لمنتصف الموسم = 1.10، ولا مطر فعّال. كفاءة الحقل المقيسة 0.75، وكفاءة المسقى المقيسة 0.80. الحساب يعطي طلبًا 45.8 لترًا في الثانية، أي 3,300 متر مكعب في اليوم، والمعروض 2,160 مترًا مكعبًا، أي عجز 1,140 مترًا مكعبًا في اليوم (34.5%). المزارع عند نهاية المسقى يشتكي من جفاف، والمزارع عند الرأس يقول إنه يروي كعادته. جمعية المستخدمين تريد تبطين المسقى، ومهندس الإدارة يريد الالتزام بالمناوبة، والمزارع يريد ماءً أكثر. كلف التبطين والتسوية في هذا التدريب أرقام سيناريو للتمرين فقط، وتُستبدل في العمل بعروض أسعار حقيقية.",
            en: "A mesqa serves 40 hectares with a permitted discharge of 30 litres a second and a pumping window of 20 hours a day. In July, the peak month: ETo = 4.5 mm/day, mid-season Kc = 1.10, no effective rain. Measured field efficiency is 0.75 and measured mesqa efficiency 0.80. The calculation gives a demand of 45.8 l/s, that is 3,300 m³ a day, against a supply of 2,160 m³, a shortfall of 1,140 m³ a day (34.5%). The farmer at the tail complains of drying, the farmer at the head says he irrigates as usual. The users' association wants the mesqa lined, the district engineer wants the rotation respected, the farmer wants more water. The lining and levelling costs in this exercise are scenario figures only, to be replaced by real quotations in practice."
          },
          roles: [
            { ar: "مهندس الري: يحسب الطلب ويقيس الفواقد ويكتب الخيارات.", en: "Irrigation engineer: computes demand, measures losses, writes the options." },
            { ar: "رئيس جمعية مستخدمي المسقى: يمثل الأعضاء ويقرر التبطين ومن يدفع.", en: "Chair of the water users' association: represents the members, decides on lining and who pays." },
            { ar: "مهندس الإدارة العامة للري: يمسك المناوبة والتصرف المسموح.", en: "District irrigation engineer: holds the rotation and the permitted discharge." },
            { ar: "مزارع نهاية المسقى: يحمل العجز في محصوله.", en: "Tail-end farmer: carries the shortfall in their crop." },
            { ar: "أمين صندوق الجمعية: يطلب أن تكون الكلفة على من ينتفع بها.", en: "Association treasurer: asks that the cost fall on those who benefit." }
          ],
          steps: [
            { ar: "قِس المعروض عند الرأس والفواقد على طول المسقى قبل أي حساب.", en: "Measure the supply at the head and the losses along the mesqa before any calculation." },
            { ar: "احسب الطلب من ETo وKc والكفاءتين، وقارنه بالمعروض في نفس الوحدة.", en: "Compute demand from ETo, Kc and the two efficiencies, and compare it with supply in the same unit." },
            { ar: "احسب أثر كل معالجة على الطلب: التبطين وحده، التسوية وحدها، الاثنان معًا.", en: "Compute each remedy's effect on demand: lining alone, levelling alone, both." },
            { ar: "احسب ما يتبقى من عجز بعد كل خيار، ثم أضف الزمن (ساعات أطول) أو خفض المساحة.", en: "Compute the remaining shortfall after each option, then add time (longer hours) or reduce area." },
            { ar: "اكتب من يدفع، ومن ينتفع، وحصة النهاية، وتاريخ أول قياس بعد التنفيذ.", en: "Write who pays, who benefits, the tail's share, and the date of the first measurement after works." }
          ],
          record: [
            { ar: "الطلب المحسوب والمعروض المقيس، ووحدتهما، وفرق التاريخ بينهما.", en: "Computed demand and measured supply, their units, and the dates they refer to." },
            { ar: "الكفاءتان: مقيسة أم مفترضة، ومن أين.", en: "Both efficiencies: measured or assumed, and from where." },
            { ar: "أثر كل خيار بالأرقام ونسبة العجز المتبقي.", en: "Each option's effect in numbers and its remaining shortfall percentage." },
            { ar: "المعالجة المختارة وسبب استبعاد غيرها.", en: "The remedy chosen and why the others were set aside." },
            { ar: "من يتحمل العجز المتبقي هذا الموسم، ومتى يُراجع.", en: "Who carries the remaining shortfall this season, and when it is reviewed." }
          ],
          good: {
            ar: "القرار المبني على الأرقام يبدأ بالقياس: المعروض 2,160 مترًا مكعبًا في اليوم مقابل طلب 3,300، أي 45.8 لترًا في الثانية. التبطين وحده يرفع كفاءة النقل من 0.80 إلى 0.95 فينزل الطلب إلى 38.6 لترًا في الثانية، والعجز إلى 619 مترًا مكعبًا (22%). التسوية وحدها تعطي 40.4 لترًا. الاثنان معًا يعطيان 34.1 لترًا و2,452 مترًا مكعبًا، أي عجز 292 مترًا مكعبًا (12%). تمديد الضخ إلى 24 ساعة يرفع المعروض إلى 2,592 مترًا مكعبًا، فيغطي الطلب بهامش 5.4%، لكنه يلغي نافذة الصيانة ويحتاج موافقة الإدارة. بدونه، المساحة التي يغطيها المعروض بكفاءة 0.8075 هي 35.2 هكتارًا. القرار المقبول: تنفيذ التبطين والتسوية هذا الموسم لأنهما في يد الجمعية ويخفضان الطلب، مع خفض المساحة المزروعة إلى 35 هكتارًا حتى يُحسم تمديد الساعات، ومناوبة مكتوبة تُعطي نهاية المسقى حصة معلومة، وقياس للفواقد بعد التبطين للتحقق من 0.95. القرار الضعيف: مضخة أكبر عند الرأس، فلا تزيد الماء المسموح، وتزيد سحب الرأس على حساب النهاية.",
            en: "A decision built on the numbers starts with measurement: supply of 2,160 m³ a day against a demand of 3,300, that is 45.8 l/s. Lining alone lifts conveyance from 0.80 to 0.95 and brings demand to 38.6 l/s, with the shortfall down to 619 m³ (22%). Levelling alone gives 40.4 l/s. Both together give 34.1 l/s and 2,452 m³, a shortfall of 292 m³ (12%). Extending pumping to 24 hours raises supply to 2,592 m³, covering demand with a 5.4% margin, but it removes the maintenance window and needs the district's agreement. Without it, the area the supply covers at 0.8075 efficiency is 35.2 hectares. The sound decision: carry out the lining and levelling this season because both are in the association's hands and both cut demand, reduce the planted area to 35 hectares until the extended hours are settled, write a rotation that gives the tail a known share, and measure the loss after lining to verify the 0.95. The weak decision: a bigger pump at the head, which does not increase the permitted water and takes more from the head at the tail's expense."
          }
        },
        interview: [
          {
            q: { ar: "المزارع يقول إن الأرض عطشى والترخيص يقول إن الماء يكفي. كيف تحسم؟", en: "The farmer says the land is thirsty and the permit says the water is enough. How do you settle it?" },
            a: { ar: "أقيس ولا أجادل: تصرف عند الرأس بعداد أو بقياس زمني معروف الحجم، وكفاءة حقل بقياس عمق ماء الري في حوض محدد، وساعات تشغيل فعلية من سجل. بعدها يصبح النقاش على أرقام. في معظم الحالات يظهر أن المعروض أقل من الترخيص، أو أن الفواقد أكبر مما يُظن، أو أن الاثنين.", en: "I measure rather than argue: discharge at the head by meter or a timed volume, field efficiency by measuring the depth applied in a known basin, and actual hours from a log. Then the discussion is about numbers. Most cases show the supply below the permit, or losses larger than assumed, or both." },
            hint: { ar: "ثلاثة قياسات: تصرف، وعمق، وساعات.", en: "Three measurements: discharge, depth, hours." }
          },
          {
            q: { ar: "الجمعية تريد تبطين المسقى أولًا. هل توافق فورًا؟", en: "The association wants the mesqa lined first. Do you agree straight away?" },
            a: { ar: "أوافق على القياس قبله. التبطين مجدٍ إن كانت الفواقد في المسقى هي المشكلة الكبرى؛ فإن كانت كفاءة الحقل 0.60 فالتبطين يخفض الطلب قليلًا ويبقى العجز. أرتب المعالجات بحسب أثرها المقيس على الطلب لا بحسب سهولة تمويلها، وأعرض على الجمعية الأثر المتوقع لكل خيار قبل أن تدفع.", en: "I agree on measuring before it. Lining pays if mesqa loss is the dominant problem; if field efficiency is 0.60, lining cuts demand only a little and the shortfall stays. I order remedies by measured effect on demand, not by how easy they are to fund, and put the expected effect of each to the association before they spend." },
            hint: { ar: "المعالجة تتبع أكبر فقد، لا أسهل تمويل.", en: "The remedy follows the largest loss, not the easiest funding." }
          },
          {
            q: { ar: "لماذا لا يُحلّ العجز بمضخة أكبر؟", en: "Why does a bigger pump not solve the shortfall?" },
            a: { ar: "لأن سقف الماء هو الترخيص والمناوبة، لا قدرة المضخة. المضخة الأكبر ترفع السحب عند الرأس وتُسرّع وصول الماء إلى من هو أقرب، فتنقل العجز إلى نهاية المسقى بلا زيادة في الحجم الكلي. وقد تُسبب انخفاضًا في المنسوب أمام مآخذ الآخرين.", en: "Because the ceiling is the permit and the rotation, not the pump's capacity. A bigger pump raises the draw at the head and gets water to the nearest users faster, moving the shortfall to the tail without adding volume. It can also drop the level at other intakes." },
            hint: { ar: "السقف إداري لا ميكانيكي.", en: "The ceiling is administrative, not mechanical." }
          },
          {
            q: { ar: "كيف تكتب حصة نهاية المسقى في المناوبة؟", en: "How do you write the tail's share into the rotation?" },
            a: { ar: "بالزمن والحجم معًا: أيام وأوقات محددة، وحجم متوقع لكل فدان، وقياس عند النهاية يتحقق من الوصول. أضيف قاعدة للأيام التي يقل فيها المعروض: تُقطع الحصة من الرأس أولًا لا من النهاية، لأن النهاية لا تحتمل التأجيل أكثر من مرة.", en: "In both time and volume: fixed days and hours, an expected volume per feddan, and a measurement at the tail that confirms delivery. I add a rule for low-supply days: the cut comes off the head first, not the tail, because the tail cannot absorb repeated deferral." },
            hint: { ar: "زمن وحجم وقياس، وقاعدة لأيام النقص.", en: "Time, volume, measurement, and a rule for low days." }
          },
          {
            q: { ar: "ما الذي يجعل قرارك ضعيفًا حتى لو كانت أرقامك صحيحة؟", en: "What makes your decision weak even when your numbers are right?" },
            a: { ar: "أن أكتب الطلب وأترك التوزيع والكلفة بلا قرار: من يدفع، ومن يحمل العجز هذا الموسم، وكيف يُقاس. الأرقام الصحيحة مع توزيع غامض تعيد المشكلة إلى نهاية المسقى بصمت. القرار الضعيف أيضًا أن أختار بدل المزارع تقليل مساحته بلا أن أعرض عليه أثر كل خيار.", en: "Writing the demand and leaving allocation and cost undecided: who pays, who carries this season's shortfall, how it is measured. Right numbers with vague allocation quietly return the problem to the tail. Another weak decision is choosing to cut the farmer's area for them without putting each option's effect in front of them." },
            hint: { ar: "القرار يشمل التوزيع والكلفة لا الحساب فقط.", en: "A decision covers allocation and cost, not just arithmetic." }
          }
        ]
      }
    ],
    bank: [
      { tag: "concept", q: { ar: "لماذا يُحسب تصرف التصميم على شهر الذروة؟", en: "Why is the design discharge computed on the peak month?" }, a: { ar: "لأن المنشأة تُقاس بأقصى ما يُطلب منها. الحساب على المتوسط يعطي منشأة تعمل جيدًا معظم الموسم وتنقص في الأسبوع الحرج، والنقص في الذروة هو ما يحرق المحصول.", en: "Because a system is sized by its heaviest demand. An average gives one that performs most of the season and falls short in the critical week, and a peak shortfall is what burns the crop." } },
      { tag: "concept", q: { ar: "ما الفرق بين كفاءة النقل وكفاءة الحقل؟", en: "What separates conveyance efficiency from field efficiency?" }, a: { ar: "النقل هو ما يفقده الماء في الطريق من المصدر إلى الحقل: تسرب وتبخر. الحقل هو ما يفقده داخل القطعة: توزيع غير متساوٍ، وجريان سطحي، وتسرب عميق. كل واحدة تُقاس موضعها، ولا تُستبدل واحدة بالأخرى.", en: "Conveyance is what water loses on the way from source to field: seepage and evaporation. Field is what it loses inside the plot: uneven distribution, runoff and deep percolation. Each is measured where it happens, and one is not substituted for the other." } },
      { tag: "calc", q: { ar: "ETc = 4.8 ملم/يوم وكفاءة كلية 0.64. ما الاحتياج الإجمالي؟", en: "ETc = 4.8 mm/day and overall efficiency 0.64. What is gross demand?" }, a: { ar: "4.8 ÷ 0.64 = 7.5 ملم/يوم، أي 75 مترًا مكعبًا للهكتار في اليوم.", en: "4.8 ÷ 0.64 = 7.5 mm/day, that is 75 m³ per hectare per day." } },
      { tag: "calc", q: { ar: "لماذا نضرب الكفاءات ولا نجمعها؟", en: "Why multiply efficiencies rather than add them?" }, a: { ar: "لأن كل مرحلة تفقد نسبة من المتبقي لا من الأصل. 0.8 ثم 0.75 تعني أن 80% يصل إلى الحقل ثم 75% من ذلك يُستخدم، أي 0.6. الجمع يعطي 1.55 وهو مستحيل.", en: "Because each stage loses a share of what remains, not of the original. 0.8 then 0.75 means 80% reaches the field and 75% of that is used, so 0.6. Adding gives 1.55, which is impossible." } },
      { tag: "calc", q: { ar: "طلب 3,300 م³/يوم على 22 ساعة تشغيل. التصرف؟", en: "Demand of 3,300 m³/day over 22 operating hours. The discharge?" }, a: { ar: "3,300 ÷ 22 = 150 مترًا مكعبًا في الساعة، و150 ÷ 3.6 = 41.7 لترًا في الثانية.", en: "3,300 ÷ 22 = 150 m³/h, and 150 ÷ 3.6 = 41.7 l/s." } },
      { tag: "calc", q: { ar: "معروض 30 لترًا في الثانية على 20 ساعة. كم مترًا مكعبًا في اليوم؟", en: "A supply of 30 l/s over 20 hours. How many cubic metres a day?" }, a: { ar: "30 × 3.6 = 108 أمتار مكعبة في الساعة، و108 × 20 = 2,160 مترًا مكعبًا في اليوم.", en: "30 × 3.6 = 108 m³/h, and 108 × 20 = 2,160 m³/day." } },
      { tag: "calc", q: { ar: "كم هكتارًا يغطي 2,160 م³/يوم باحتياج إجمالي 6.13 ملم/يوم؟", en: "How many hectares do 2,160 m³/day cover at 6.13 mm/day gross?" }, a: { ar: "6.13 ملم تعني 61.3 مترًا مكعبًا للهكتار، و2,160 ÷ 61.3 = 35.2 هكتارًا.", en: "6.13 mm is 61.3 m³ per hectare, and 2,160 ÷ 61.3 = 35.2 hectares." } },
      { tag: "calc", q: { ar: "ما معامل التحويل من م³/ساعة إلى لتر/ثانية؟", en: "What is the conversion from m³/h to l/s?" }, a: { ar: "القسمة على 3.6. متر مكعب في الساعة يساوي 1,000 لتر في 3,600 ثانية، أي 0.2778 لتر في الثانية.", en: "Divide by 3.6. One cubic metre an hour is 1,000 litres in 3,600 seconds, that is 0.2778 l/s." } },
      { tag: "calc", q: { ar: "رفع كفاءة الحقل من 0.70 إلى 0.82 يخفض الطلب بنسبة كم؟", en: "Raising field efficiency from 0.70 to 0.82 cuts demand by what share?" }, a: { ar: "الطلب يتناسب عكسيًا مع الكفاءة: 0.70 ÷ 0.82 = 0.854، أي انخفاض 14.6% مع ثبات باقي المدخلات.", en: "Demand varies inversely with efficiency: 0.70 ÷ 0.82 = 0.854, a 14.6% fall with other inputs unchanged." } },
      { tag: "field", q: { ar: "كيف تقيس كفاءة الحقل في حوض صغير؟", en: "How do you measure field efficiency in a small basin?" }, a: { ar: "أقيس الحجم الداخل إلى الحوض بعداد أو بزمن وتصرف معروفين، وأقيس عمق الماء المضافة فعلًا من فرق المناسوب أو بمسطرة في نقاط محددة، وأحسب الاحتياج الصافي من ETc في تلك الفترة. النسبة بين الصافي والمضاف هي الكفاءة.", en: "I measure the volume entering the basin by meter or by timed known discharge, measure the depth actually added from level difference or by rule at set points, and compute net requirement from ETc for that period. The ratio of net to applied is the efficiency." } },
      { tag: "field", q: { ar: "ما أول ما تفحصه إن كان مزارع النهاية يقول إن الماء لا يصل؟", en: "What do you check first when the tail-end farmer says water does not arrive?" }, a: { ar: "أفحص المقطع والمنسوب في آخر المسقى: ترسيب، أو نباتات، أو مأخذ غير قانوني، أو انخفاض منسوب الرأس. ثم أقيس الوصول عند النهاية في يوم مناوبة حقيقي. الفحص الميداني يسبق أي إعادة تصميم.", en: "I check the section and level at the end of the mesqa: silt, weeds, an unauthorised intake, or a low head level. Then I measure delivery at the tail on a real rotation day. Field inspection comes before any redesign." } },
      { tag: "field", q: { ar: "كيف تتحقق من أثر التبطين بعد تنفيذه؟", en: "How do you verify the effect of lining after it is done?" }, a: { ar: "بقياس الفواقد بنفس الطريقة قبل وبعد: تصرف عند الرأس ومآخذ معلومة على طول المسقى، والفرق هو الفقد. بلا قياس بعد التنفيذ تبقى الكفاءة المفترضة 0.95 وعدًا لا رقمًا.", en: "By measuring loss the same way before and after: discharge at the head and known offtakes along the mesqa, with the difference as loss. Without a post-works measurement, the assumed 0.95 stays a promise, not a number." } },
      { tag: "concept", q: { ar: "هل يمكن تصميم منشأة ري على كفاءة 0.95 للتنقيط في تربة طينية بلا صيانة؟", en: "Can a drip system be designed at 0.95 efficiency on clay soil with no maintenance?" }, a: { ar: "لا. الكفاءة العالية مشروطة بجودة الماء والفلترة والصيانة. في تربة ثقيلة بماء عكر بلا فلترة وصيانة، الكفاءة الفعلية أقل بكثير، والتصميم على 0.95 يُنتج منشأة تنقص ماءها في الواقع.", en: "No. High efficiency depends on water quality, filtration and maintenance. On heavy soil with turbid water and no filtration or upkeep, the real efficiency is far lower, and designing at 0.95 produces a system that runs short in practice." } },
      { tag: "concept", q: { ar: "ما معنى حق الماء في التصميم؟", en: "What does a water right mean for design?" }, a: { ar: "أن التصرف المتاح قد يكون أقل من الطلب المحسوب، فيُصمَّم على المتاح مع كتابة العجز وأثره، أو يُعاد النظر في المحصول والمساحة. الحق ليس رقمًا هندسيًا يُغيَّر بالحساب؛ يُطلب من جهته.", en: "That the available discharge may be below the computed demand, so you design to what is available and write the shortfall and its effect, or reconsider the crop and area. A right is not an engineering number to be changed by arithmetic; it is sought through its own authority." } },
      { tag: "concept", q: { ar: "لماذا يكون التصرف النوعي للتنقيط أقل من الري السطحي؟", en: "Why is the specific discharge for drip below surface irrigation?" }, a: { ar: "لأن الكفاءة أعلى ولأن الماء يوضع عند الجذور بلا ري للقطعة كلها، ولأن الري متكرر بكميات صغيرة. الطلب اليومي واحد تقريبًا، لكن التصرف اللحظي والساعات يختلفان.", en: "Because efficiency is higher, water is placed at the roots without wetting the whole plot, and irrigation is frequent and small. Daily demand is much the same, but the instantaneous discharge and the hours differ." } },
      { tag: "decision", q: { ar: "من يقرر خفض المساحة المزروعة؟", en: "Who decides to reduce the planted area?" }, a: { ar: "المزارع، بعد أن يرى أثر كل خيار على محصوله. المهندس يعرض الأرقام ويشرح العواقب، ولا يقرر بدلًا عنه. القرار الاقتصادي ليس من صلاحيات المصمم، لكن إخفاء الحاجة إليه خطأ مهني.", en: "The farmer, after seeing each option's effect on their crop. The engineer presents the numbers and explains the consequences, and does not decide for them. An economic decision is not the designer's, but hiding that it is needed is a professional error." } },
      { tag: "decision", q: { ar: "متى ترفض التوقيع على تصميم ري؟", en: "When do you refuse to sign an irrigation design?" }, a: { ar: "حين يُطلب مني تصرف أكبر من الترخيص بلا مسار رسمي، أو كفاءة أعلى من المقيس بلا مصدر، أو حين يُملى عليّ توزيع يُلقي العجز على النهاية بلا علمها. أكتب سبب الرفض والبديل؛ الرفض بلا بديل تعطيل.", en: "When I am asked for a discharge above the permit with no official route, or an efficiency above the measured one with no source, or when an allocation is dictated that dumps the shortfall on the tail without their knowledge. I write the reason and the alternative; refusal with no alternative blocks the work." } },
      { tag: "decision", q: { ar: "ما الذي يجعل مذكرة الري قابلة للمراجعة بعد سنتين؟", en: "What makes an irrigation note reviewable two years later?" }, a: { ar: "أن تحمل مصادر ETo وKc، والكفاءات وطريقة قياسها وتاريخه، وساعات التشغيل ومصدرها، والتصرف المسموح ورقم الترخيص، والقرار ومن اتخذه. المراجع يعيد الحساب بأرقامك نفسها ويكتشف إن تغيّر شيء.", en: "That it carries the sources of ETo and Kc, the efficiencies with how and when they were measured, the operating hours and their source, the permitted discharge and permit reference, and the decision with who took it. A reviewer redoes the calculation on your own numbers and sees what has changed." } }
    ],
    related: ["ir-efficiency", "ir-surface", "ir-drip", "ir-open"]
  };
})();
