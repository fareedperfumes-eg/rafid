/* ==========================================================================
   Topic content: gw-darcy — Darcy's law and flow through porous media.
   Written for this platform. Three levels. Arithmetic shown in full.
   ========================================================================== */
(function () {
  "use strict";
  window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};

  window.TOPIC_CONTENT["gw-darcy"] = {
    id: "gw-darcy",
    track: "groundwater",
    title: { ar: "قانون دارسي والتدفق في الوسط المسامي", en: "Darcy's law and flow through porous media" },
    summary: {
      ar: "قانون واحد يعطي تصرفًا من فرق منسوب ومسافة: Q = K·i·A. منه تُحسب التغذية والفواقد والسحب وأزمنة انتقال الملوث، وفيه أكثر ما يُساء استخدامه.",
      en: "One law gives a discharge from a head difference and a distance: Q = K·i·A. From it come recharge, seepage, pumping and contaminant travel times, and it is where misuse is most common."
    },
    minutes: 28,
    levels: [
      /* ================================================================== L1 */
      {
        n: 1,
        kind: "understand",
        goal: {
          ar: "تقرأ قانون دارسي بحدوده: ما الذي يقيسه كل رمز، ولماذا q ليست سرعة الماء، وأين يتوقف القانون عن الصحة.",
          en: "Read Darcy's law with its limits: what each symbol measures, why q is not the water's velocity, and where the law stops holding."
        },
        lesson: {
          intro: {
            ar: "الماء في التربة والرمل والصخر لا يجري في أنابيب، بل يزحف بين الحبيبات. دارسي قاس هذا الزحف في أعمدة رمل سنة 1856، وما زال القانون نفسه هو الذي نحسب به حتى اليوم.",
            en: "Water in soil, sand and rock does not run in pipes; it creeps between grains. Darcy measured that creep in sand columns in 1856, and the same law is what we compute with today."
          },
          blocks: [
            { t: "h", ar: "١. القانون في سطر", en: "1. The law in one line" },
            { t: "formula", lines: [
              "Q = K · i · A",
              "i = Δh / L",
              "q = Q / A = K · i",
              "v = q / n_e",
              "T = K · b"
            ], cap: { ar: "Q بال متر المكعب في اليوم، وK بالمتر في اليوم، وA بال متر المربع، وi بلا وحدة.", en: "Q in cubic metres a day, K in metres a day, A in square metres, and i has no unit." } },
            { t: "p", ar: "<strong>Q</strong> التصرف الكلي عبر مقطع. <strong>K</strong> التوصيلية الهيدروليكية: قدرة الوسط على تمرير الماء. <strong>i</strong> الميل الهيدروليكي: فرق المنسوب على المسافة. <strong>A</strong> مساحة المقطع الذي يعبره الماء. <strong>T</strong> التوصيلية الكلية: K مضروبة في سماكة الطبقة، وتُستخدم للطبقات الجوفية لأنها تجمع قدرة الطبقة كلها.", en: "<strong>Q</strong> total discharge through a section. <strong>K</strong> hydraulic conductivity: the medium's ability to pass water. <strong>i</strong> hydraulic gradient: head difference over distance. <strong>A</strong> the section the water crosses. <strong>T</strong> transmissivity: K times the layer thickness, used for aquifers because it sums the whole layer's capacity." },
            { t: "h", ar: "٢. الميل يُقاس لا يُفترض", en: "2. The gradient is measured, not assumed" },
            { t: "p", ar: "i يحتاج قراءتين: منسوب الماء في بئرين أو بيزومترين على مسافة L معلومة. الفرق Δh مقسومًا على L هو الميل، واتجاه التدفق من الأعلى إلى الأدنى. بلا قراءتين لا يوجد ميل، بل رقم مخمّن. والقراءتان لهما تاريخ: منسوب الشتاء يختلف عن منسوب الصيف في نفس البئر.", en: "i needs two readings: water level in two wells or piezometers a known distance L apart. Δh divided by L is the gradient, and flow goes from high to low. Without two readings there is no gradient, only a guessed number. And the readings carry a date: the winter level differs from the summer level in the same well." },
            { t: "h", ar: "٣. K خاصية الوسط والسائل معًا", en: "3. K belongs to the medium and the fluid together" },
            { t: "p", ar: "K تتحدد بحجم الحبيبات ودرجة فرزها وشكل المسام، وبشقوق الصخر إن كان مفتوحًا، وباللزوجة التي تتغير مع حرارة الماء. رتب الحجم المتعارفة في المراجع: الحصى عشرات إلى مئات الأمتار في اليوم، الرمل من نحو 1 إلى عشرات، الغرين أجزاء من المتر إلى متر، والطين أقل من جزء من الألف. هذه رتب للاستدلال فقط؛ الرقم الذي يُصمم عليه يأتي من اختبار ضخ أو تجربة على عينة الموقع، لا من جدول.", en: "K is set by grain size and sorting, by pore shape, by rock fractures where the rock is open, and by viscosity, which changes with water temperature. Orders of magnitude in the references: gravel tens to hundreds of metres a day, sand about 1 to tens, silt fractions of a metre to a metre, clay below a thousandth. Those orders are for orientation only; the number you design on comes from a pumping test or a test on a site sample, not from a table." },
            { t: "h", ar: "٤. q ليست سرعة الماء", en: "4. q is not the water's velocity" },
            { t: "p", ar: "q هي التصرف على مساحة المقطع كله، بما فيها الحبيبات. الماء لا يعبر الحبيبات، بل يمر في المسام فقط، فسرعته الحقيقية أعلى: v = q ÷ n_e، حيث n_e المسامية الفعّالة. الفرق ليس تفصيلًا: زمن انتقال ملوث يُحسب بـv لا بـq، وقد يختلف الرقمان بمعامل ثلاثة أو أربعة. المسامية الفعّالة للرمل عادة بين 0.20 و0.35، وللطين أعلى لكن الماء فيها قليل الحركة.", en: "q is discharge over the whole section, grains included. Water does not cross grains, only pores, so its real velocity is higher: v = q ÷ n_e, where n_e is effective porosity. The difference is not a detail: a contaminant travel time is computed with v, not q, and the two can differ by a factor of three or four. Effective porosity for sand is usually 0.20 to 0.35; clay is higher but its water barely moves." },
            { t: "h", ar: "٥. حدود الصلاحية", en: "5. Where the law stops" },
            { t: "ul", items: [
              { ar: "<strong>رقائقي فقط</strong>: في الحصى الخشن والكهوف والشقوق الواسعة يصبح التدفق مضطربًا، ودارسي يعطي رقمًا أقل من الواقع.", en: "<strong>Laminar only</strong>: in coarse gravel, caves and wide fractures the flow turns turbulent and Darcy understates it." },
              { ar: "<strong>حالة مستقرة</strong>: القانون يعطي تصرفًا عند ميل ثابت. سلوك المناسيب مع الزمن يحتاج معامل التخزين، وهو خارج هذا القانون.", en: "<strong>Steady state</strong>: the law gives a discharge at a fixed gradient. How levels change with time needs storativity, which is outside this law." },
              { ar: "<strong>وسط متجانس تقريبًا</strong>: في وسط شديد الاختلاف يعطي القانون متوسطًا، والمتوسط قد يخفي الطبقة التي تتحكم فعلًا.", en: "<strong>Roughly homogeneous</strong>: in a very variable medium the law returns an average, and the average can hide the layer that actually controls." },
              { ar: "<strong>ميل معلوم</strong>: لا يوجد ميل بلا قياسين، ولا يوجد تصرف بلا ميل.", en: "<strong>A known gradient</strong>: no gradient without two measurements, no discharge without a gradient." }
            ] },
            { t: "h", ar: "٦. الطبقات والاتجاه", en: "6. Layers and direction" },
            { t: "p", ar: "في أرض مكوّنة من طبقات، التوصيلية في اتجاه الطبقات تُحسب بمتوسط مرجح بالسماكة، وفي الاتجاه العمودي عليها بمتوسط توافقي: K_perp = Σb ÷ Σ(b/K). النتيجة أن الطبقة الضعيفة تحكم التسرب الرأسي، وأن K الأفقية أكبر من العمودية عادة بثلاثة إلى عشرة أضعاف. لهذا يبطئ الطين الرأسي كثيرًا ولا يمنع الأفقي.", en: "In layered ground, conductivity along the layers is a thickness-weighted mean, and across them a harmonic mean: K_perp = Σb ÷ Σ(b/K). The consequence is that the weak layer governs vertical leakage, and horizontal K is usually three to ten times the vertical. That is why a clay band slows vertical flow a lot and does not stop horizontal flow." },
            { t: "callout", kind: "warn", title: { ar: "K من الجدول ليست تصميمًا", en: "A table K is not a design" }, ar: "الخطأ المتكرر أن تُؤخذ K من جدول لتربة «رملية» ثم يُبنى عليها تصرف مصرف أو سحب بئر. الجدول يعطي رتبة، والموقع يعطي رقمًا. الفرق بين K = 1 وK = 20 في نفس الرمل يعني عشرين ضعفًا في التصرف، ويغيّر قرار التبطين أو عدد الآبار.", en: "The recurring error is taking K from a table for \"sandy\" soil and building a drain's discharge or a well's yield on it. A table gives an order; a site gives a number. The gap between K = 1 and K = 20 in the same sand is twenty times the discharge, and it changes the lining decision or the number of wells." },
            { t: "callout", kind: "", title: { ar: "ما يُكتب في المذكرة", en: "What goes in the note" }, ar: "مواقع القياس والمسافة بينها، وΔh وتاريخ القراءة، وK ومصدرها (اختبار ضخ، عينة، مرجع)، وسماكة الطبقة b، وT، والمسامية الفعّالة إن استُخدمت سرعة، وافتراض الاستقرار، وفحص إن كان التدفق لا يزال رقميًا.", en: "Measurement points and the distance between them, Δh and the reading date, K and its source (pumping test, sample, reference), the layer thickness b, T, effective porosity if a velocity is used, the steady-state assumption, and a check that the flow is still laminar." }
          ]
        },
        map: {
          root: { ar: "التدفق في الوسط المسامي", en: "Flow through porous media" },
          branches: [
            { label: { ar: "المدخلات", en: "Inputs" }, children: [
              { ar: "K التوصيلية", en: "K conductivity" },
              { ar: "i الميل", en: "i gradient" },
              { ar: "A المقطع", en: "A section" }
            ] },
            { label: { ar: "القياس", en: "Measurement" }, children: [
              { ar: "بيزومتران", en: "two piezometers" },
              { ar: "Δh وL", en: "Δh and L" },
              { ar: "تاريخ القراءة", en: "reading date" }
            ] },
            { label: { ar: "السرعات", en: "Velocities" }, children: [
              { ar: "q تصرفية", en: "q Darcy" },
              { ar: "v حقيقية", en: "v seepage" },
              { ar: "n_e مسامية فعّالة", en: "n_e porosity" }
            ] },
            { label: { ar: "الحدود", en: "Limits" }, children: [
              { ar: "رقائقي", en: "laminar" },
              { ar: "مستقر", en: "steady" },
              { ar: "متجانس", en: "homogeneous" }
            ] },
            { label: { ar: "الطبقات", en: "Layers" }, children: [
              { ar: "K موازية", en: "parallel K" },
              { ar: "K عمودية", en: "perpendicular K" },
              { ar: "T = K·b", en: "T = K·b" }
            ] }
          ]
        },
        quiz: [
          {
            q: { ar: "ما وحدة الميل الهيدروليكي i؟", en: "What is the unit of the hydraulic gradient i?" },
            options: [
              { ar: "متر", en: "metre" },
              { ar: "بلا وحدة", en: "none" },
              { ar: "متر في اليوم", en: "metre per day" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "i نسبة بين طولين: فرق منسوب على مسافة، فالوحدات تُختصر.", en: "i is a ratio of two lengths, a head difference over a distance, so the units cancel." }
          },
          {
            q: { ar: "ماذا تعني K؟", en: "What does K mean?" },
            options: [
              { ar: "سرعة الماء في المسام", en: "the water's velocity in the pores" },
              { ar: "قدرة الوسط على تمرير الماء", en: "the medium's ability to pass water" },
              { ar: "كمية الماء المخزنة", en: "the water stored" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "K توصيلية: تصرف على مساحة عند ميل يساوي واحدًا. المخزون مسألة أخرى تحتاج معامل تخزين.", en: "K is conductivity: discharge per area at unit gradient. Storage is a different matter needing storativity." }
          },
          {
            q: { ar: "K = 8 م/يوم، i = 0.005، A = 1,200 م². ما Q؟", en: "K = 8 m/day, i = 0.005, A = 1,200 m². What is Q?" },
            options: [{ ar: "48 م³/يوم", en: "48 m³/day" }, { ar: "4.8 م³/يوم", en: "4.8 m³/day" }, { ar: "480 م³/يوم", en: "480 m³/day" }],
            answer: 0, tag: "calc",
            explain: { ar: "8 × 0.005 × 1,200 = 48 م³/يوم.", en: "8 × 0.005 × 1,200 = 48 m³/day." }
          },
          {
            q: { ar: "q = 0.06 م/يوم وn_e = 0.30. ما سرعة الماء الحقيقية؟", en: "q = 0.06 m/day and n_e = 0.30. What is the real velocity?" },
            options: [{ ar: "0.02 م/يوم", en: "0.02 m/day" }, { ar: "0.20 م/يوم", en: "0.20 m/day" }, { ar: "0.06 م/يوم", en: "0.06 m/day" }],
            answer: 1, tag: "calc",
            explain: { ar: "v = q ÷ n_e = 0.06 ÷ 0.30 = 0.20 م/يوم.", en: "v = q ÷ n_e = 0.06 ÷ 0.30 = 0.20 m/day." }
          },
          {
            q: { ar: "طبقة K = 10 م/يوم وسماكتها 20 م. ما T؟", en: "A layer with K = 10 m/day and thickness 20 m. What is T?" },
            options: [{ ar: "0.5 م²/يوم", en: "0.5 m²/day" }, { ar: "200 م²/يوم", en: "200 m²/day" }, { ar: "30 م²/يوم", en: "30 m²/day" }],
            answer: 1, tag: "calc",
            explain: { ar: "T = K × b = 10 × 20 = 200 م²/يوم.", en: "T = K × b = 10 × 20 = 200 m²/day." }
          },
          {
            q: { ar: "متى يعطي دارسي رقمًا أقل من الواقع؟", en: "When does Darcy give a number below reality?" },
            options: [
              { ar: "في الرمل الناعم", en: "in fine sand" },
              { ar: "في الحصى الخشن والشقوق الواسعة", en: "in coarse gravel and wide fractures" },
              { ar: "في الطين", en: "in clay" }
            ],
            answer: 1, tag: "field",
            explain: { ar: "حين يصبح التدفق غير رقمي. في الحصى والشقوق الكبيرة يحتاج المرء إلى علاقة غير خطية أو إلى اختبار ميداني.", en: "When the flow stops being laminar. In gravel and large fractures you need a non-linear relation or a field test." }
          }
        ]
      },
      /* ================================================================== L2 */
      {
        n: 2,
        kind: "compute",
        goal: {
          ar: "تحسب تصرفًا عبر طبقة محصورة من قراءتين وK مقيسة، وتتحقق من الناتج مرتين، وتفرّق بين التصرف وزمن الانتقال.",
          en: "Compute the flow through a confined layer from two readings and a measured K, check the result twice, and separate discharge from travel time."
        },
        lesson: {
          intro: {
            ar: "الحساب خمس دقائق. ما يستغرق وقتًا هو التأكد أن الميل من قراءتين في نفس اليوم، وأن K من الموقع لا من جدول.",
            en: "The arithmetic takes five minutes. What takes time is confirming the gradient came from two readings on the same day and that K is from the site, not a table."
          },
          blocks: [
            { t: "h", ar: "١. ترتيب العمل", en: "1. The order of work" },
            { t: "ol", items: [
              { ar: "ارسم المقطع: الطبقة، وسماكتها b، والبئران، والمسافة L.", en: "Draw the section: the layer, its thickness b, the two wells, the distance L." },
              { ar: "احسب i = Δh ÷ L، واكتب تاريخ القراءتين.", en: "Compute i = Δh ÷ L and write the date of both readings." },
              { ar: "خذ K من اختبار أو عينة، واكتب مصدرها ونطاقها.", en: "Take K from a test or a sample, and write its source and range." },
              { ar: "احسب Q = K · i · A، حيث A = b × عرض المقطع.", en: "Compute Q = K · i · A, with A = b × the section width." },
              { ar: "تحقق مرتين: مرة بـT · i · العرض، ومرة بمعقولية الرقم.", en: "Check twice: once with T · i · width, once for plausibility." },
              { ar: "إن أردت زمن الانتقال، احسب v = q ÷ n_e ثم t = L ÷ v.", en: "If you need travel time, compute v = q ÷ n_e then t = L ÷ v." }
            ] },
            { t: "h", ar: "٢. التحقق المزدوج", en: "2. The double check" },
            { t: "p", ar: "التحقق الأول حسابي: Q = T · i · W يجب أن يعطي الرقم نفسه، لأن T = K·b وA = b·W. إن اختلفا فخطأ في الوحدات أو في السماكة. التحقق الثاني معقولي: تصرف بضعة لترات في الثانية عبر مقطع طبقة جوفية رقم معتاد، وأربعمائة لتر في الثانية رقم يحتاج تفسيرًا.", en: "The first check is arithmetic: Q = T · i · W must give the same number, because T = K·b and A = b·W. If they differ, a unit or a thickness is wrong. The second is plausibility: a few litres a second through an aquifer section is an ordinary number, and four hundred litres a second needs an explanation." },
            { t: "h", ar: "٣. التصرف لا يخبرك بزمن الانتقال", en: "3. Discharge does not tell you travel time" },
            { t: "p", ar: "Q يقول كم يمر في اليوم، ولا يقول كم يستغرق الوصول. زمن الانتقال يحتاج سرعة، والسرعة تحتاج مسامية فعّالة. في نفس المثال قد يتغير الزمن من سنتين إلى ست سنوات بتغيير n_e من 0.35 إلى 0.15، والتصرف لا يتغير فيه شيء. لهذا تُكتب المسامية بجانب K، ولا تُترك ضمنيًا.", en: "Q says how much passes in a day, not how long the trip takes. Travel time needs a velocity, and velocity needs effective porosity. In the same example the time can move from two years to six by changing n_e from 0.35 to 0.15, while the discharge does not move at all. That is why porosity is written beside K, never left implicit." },
            { t: "callout", kind: "", title: { ar: "الرقم الذي يُراجع أولًا", en: "The number reviewed first" }, ar: "في المراجعة، أول ما يُفحص هو i: هل القراءتان من نفس اليوم، وهل المسافة أفقية أم على امتداد الطبقة، وهل إحدى القراءتين من بئر مضخوخ حديثًا. الميل هو أكثر مدخل يُخطأ فيه.", en: "In review, i is checked first: are both readings from the same day, is the distance horizontal or along the layer, and was one reading taken in a recently pumped well. The gradient is the input most often got wrong." }
          ]
        },
        example: {
          title: { ar: "طبقة محصورة: من قراءتين إلى تصرف", en: "A confined layer: from two readings to a discharge" },
          lead: {
            ar: "طبقة رملية محصورة بين طبقتين طينيتين، سماكتها 25 مترًا. بئران على مسافة 400 متر، وفرق المنسوب بينهما 2.4 متر في نفس اليوم. K من اختبار ضخ سابق 12 مترًا في اليوم، والمسامية الفعّالة المقدرة 0.25، وعرض المقطع المدروس 300 متر.",
            en: "A sand layer confined between two clay layers, 25 m thick. Two wells 400 m apart with a head difference of 2.4 m on the same day. K from an earlier pumping test is 12 m/day, estimated effective porosity 0.25, and the section width studied is 300 m."
          },
          given: [
            { k: { ar: "المسافة L", en: "Distance L" }, v: "400 m" },
            { k: { ar: "فرق المنسوب Δh", en: "Head difference Δh" }, v: "2.4 m" },
            { k: { ar: "التوصيلية K", en: "Conductivity K" }, v: "12 m/day" },
            { k: { ar: "السماكة b", en: "Thickness b" }, v: "25 m" },
            { k: { ar: "عرض المقطع W", en: "Section width W" }, v: "300 m" },
            { k: { ar: "المسامية الفعّالة n_e", en: "Effective porosity n_e" }, v: "0.25" }
          ],
          steps: [
            { h: { ar: "الخطوة 1: الميل", en: "Step 1: the gradient" }, calc: [
              "i = Δh ÷ L",
              "i = 2.4 ÷ 400 = 0.006"
            ] },
            { h: { ar: "الخطوة 2: مساحة المقطع", en: "Step 2: the section" }, calc: [
              "A = b × W",
              "A = 25 × 300 = 7,500 m²"
            ] },
            { h: { ar: "الخطوة 3: التصرف", en: "Step 3: the discharge" }, calc: [
              "Q = K · i · A",
              "Q = 12 × 0.006 × 7,500 = 540 m³/day"
            ], note: { ar: "540 مترًا مكعبًا في اليوم تعادل 6.25 لترًا في الثانية.", en: "540 m³ a day is 6.25 litres a second." } },
            { h: { ar: "الخطوة 4: التحقق الأول", en: "Step 4: the first check" }, calc: [
              "T = K · b = 12 × 25 = 300 m²/day",
              "Q = T · i · W = 300 × 0.006 × 300 = 540 m³/day ✓"
            ] },
            { h: { ar: "الخطوة 5: السرعتان", en: "Step 5: the two velocities" }, calc: [
              "q = Q ÷ A = 540 ÷ 7,500 = 0.072 m/day",
              "v = q ÷ n_e = 0.072 ÷ 0.25 = 0.288 m/day"
            ], note: { ar: "سبعة سنتيمترات في اليوم تصرفية، وثمانية وعشرون سنتيمترًا سرعة ماء فعلية. الماء أسرع بأربعة أضعاف مما يوحي الرقم الأول.", en: "Seven centimetres a day as a Darcy velocity, twenty-eight as the water's actual speed. The water moves four times faster than the first number suggests." } },
            { h: { ar: "الخطوة 6: زمن الانتقال", en: "Step 6: travel time" }, calc: [
              "t = L ÷ v = 400 ÷ 0.288 = 1,389 day",
              "t ≈ 3.8 سنة"
            ] }
          ],
          sensitivity: {
            title: { ar: "الخطوة 7: الحساسية", en: "Step 7: sensitivity" },
            head: [{ ar: "الحالة", en: "Case" }, { ar: "التصرف (م³/يوم)", en: "Q (m³/day)" }, { ar: "زمن الانتقال", en: "Travel time" }],
            rows: [
              [{ ar: "الأساس", en: "Base" }, "540", "3.8 سنة"],
              [{ ar: "K = 8 م/يوم", en: "K = 8 m/day" }, "360", "5.7 سنة"],
              [{ ar: "الميل أعلى بـ50%", en: "gradient 50% higher" }, "810", "2.5 سنة"],
              [{ ar: "b = 40 م", en: "b = 40 m" }, "864", "3.8 سنة"],
              [{ ar: "n_e = 0.35", en: "n_e = 0.35" }, "540", "5.3 سنة"]
            ]
          },
          verdict: {
            ar: "<strong>النتيجة:</strong> التصرف 540 مترًا مكعبًا في اليوم، أي 6.25 لترًا في الثانية، ويتحقق بطريقتين. لكن أكبر خطر على هذا الحساب ليس K بل الميل والمسامية: الميل يحرّك التصرف والزمن معًا، والمسامية تحرّك الزمن وحده ولا تُقاس بسهولة. لذلك في أي مسألة انتقال ملوث أو تغذية، يُكتب الميل بتارخيه والمسامية كنطاق لا كرقم واحد، ويُحسب الزمن عند طرفي النطاق.",
            en: "<strong>The result:</strong> the discharge is 540 m³ a day, that is 6.25 l/s, and it checks by two routes. But the biggest risk to this calculation is not K; it is the gradient and the porosity: the gradient moves discharge and time together, while porosity moves time alone and is not easily measured. So in any contaminant travel or recharge question, the gradient is written with its date and porosity as a range rather than a single number, and time is computed at both ends of the range."
          }
        },
        exam: {
          intro: null,
          questions: [
            {
              q: { ar: "Δh = 1.8 م وL = 300 م. ما i؟", en: "Δh = 1.8 m and L = 300 m. What is i?" },
              options: [{ ar: "0.006", en: "0.006" }, { ar: "0.06", en: "0.06" }, { ar: "166.7", en: "166.7" }, { ar: "0.6", en: "0.6" }],
              answer: 0,
              explain: { ar: "1.8 ÷ 300 = 0.006.", en: "1.8 ÷ 300 = 0.006." }
            },
            {
              q: { ar: "K = 5 م/يوم، i = 0.004، A = 2,000 م². ما Q؟", en: "K = 5 m/day, i = 0.004, A = 2,000 m². What is Q?" },
              options: [{ ar: "40 م³/يوم", en: "40 m³/day" }, { ar: "400 م³/يوم", en: "400 m³/day" }, { ar: "4 م³/يوم", en: "4 m³/day" }, { ar: "80 م³/يوم", en: "80 m³/day" }],
              answer: 0,
              explain: { ar: "5 × 0.004 × 2,000 = 40 م³/يوم.", en: "5 × 0.004 × 2,000 = 40 m³/day." }
            },
            {
              q: { ar: "K = 8 م/يوم وb = 30 م. ما T؟", en: "K = 8 m/day and b = 30 m. What is T?" },
              options: [{ ar: "3.75 م²/يوم", en: "3.75 m²/day" }, { ar: "240 م²/يوم", en: "240 m²/day" }, { ar: "38 م²/يوم", en: "38 m²/day" }, { ar: "2,400 م²/يوم", en: "2,400 m²/day" }],
              answer: 1,
              explain: { ar: "T = 8 × 30 = 240 م²/يوم.", en: "T = 8 × 30 = 240 m²/day." }
            },
            {
              q: { ar: "q = 0.05 م/يوم وn_e = 0.20. ما v؟", en: "q = 0.05 m/day and n_e = 0.20. What is v?" },
              options: [{ ar: "0.01 م/يوم", en: "0.01 m/day" }, { ar: "0.25 م/يوم", en: "0.25 m/day" }, { ar: "0.10 م/يوم", en: "0.10 m/day" }, { ar: "4 م/يوم", en: "4 m/day" }],
              answer: 1,
              explain: { ar: "0.05 ÷ 0.20 = 0.25 م/يوم.", en: "0.05 ÷ 0.20 = 0.25 m/day." }
            },
            {
              q: { ar: "v = 0.4 م/يوم والمسافة 200 م. زمن الانتقال؟", en: "v = 0.4 m/day over 200 m. Travel time?" },
              options: [{ ar: "80 يومًا", en: "80 days" }, { ar: "500 يوم", en: "500 days" }, { ar: "50 يومًا", en: "50 days" }, { ar: "5,000 يوم", en: "5,000 days" }],
              answer: 1,
              explain: { ar: "200 ÷ 0.4 = 500 يوم.", en: "200 ÷ 0.4 = 500 days." }
            },
            {
              q: { ar: "أي عامل لا يغيّر K مباشرة؟", en: "Which factor does not change K directly?" },
              options: [{ ar: "درجة فرز الحبيبات", en: "grain sorting" }, { ar: "حرارة الماء", en: "water temperature" }, { ar: "لون الماء", en: "water colour" }, { ar: "حجم الحبيبات", en: "grain size" }],
              answer: 2,
              explain: { ar: "اللون ليس خاصية هيدروليكية. الحرارة تغيّر اللزوجة فتغيّر K، والحبيبات والفرز يغيّران المسام.", en: "Colour is not a hydraulic property. Temperature changes viscosity and so K; grains and sorting change the pores." }
            },
            {
              q: { ar: "طبقتان سماكة كل منهما 10 م، K لهما 1 و100. التوصيلية المكافئة للتدفق الموازي للطبقات:", en: "Two layers each 10 m thick with K of 1 and 100. The equivalent conductivity for flow parallel to the layers:" },
              options: [{ ar: "50.5 م/يوم", en: "50.5 m/day" }, { ar: "1.98 م/يوم", en: "1.98 m/day" }, { ar: "101 م/يوم", en: "101 m/day" }, { ar: "10 م/يوم", en: "10 m/day" }],
              answer: 0,
              explain: { ar: "(10×1 + 10×100) ÷ 20 = 1,010 ÷ 20 = 50.5. وفي الاتجاه العمودي 20 ÷ (10/1 + 10/100) = 1.98، وهو فرق يستحق التذكير.", en: "(10×1 + 10×100) ÷ 20 = 1,010 ÷ 20 = 50.5. Across the layers it is 20 ÷ (10/1 + 10/100) = 1.98, a difference worth remembering." }
            },
            {
              q: { ar: "ماذا يحدث للتصرف إن تضاعف فرق المنسوب وبقيت المسافة كما هي؟", en: "What happens to the discharge if the head difference doubles and the distance stays the same?" },
              options: [{ ar: "يتضاعف", en: "it doubles" }, { ar: "ينخفض للنصف", en: "it halves" }, { ar: "لا يتغير", en: "it does not change" }, { ar: "يتضاعف أربع مرات", en: "it quadruples" }],
              answer: 0,
              explain: { ar: "Q يتناسب طرديًا مع i، وi يتناسب طرديًا مع Δh.", en: "Q is proportional to i, and i is proportional to Δh." }
            },
            {
              q: { ar: "في حصى خشن تصرف سريع، ماذا يحدث لقانون دارسي؟", en: "In fast flow through coarse gravel, what happens to Darcy's law?" },
              options: [{ ar: "يبقى دقيقًا", en: "it stays exact" }, { ar: "يعطي رقمًا أقل من الواقع", en: "it understates the flow" }, { ar: "يعطي رقمًا أعلى من الواقع", en: "it overstates the flow" }, { ar: "يصبح بلا معنى تمامًا", en: "it becomes meaningless" }],
              answer: 1,
              explain: { ar: "العلاقة الخطية تنكسر عند التدفق غير الرقائقي، فيحتاج المرء علاقة غير خطية أو قياسًا ميدانيًا. الناتج أقل من الواقع، وهو خطأ غير آمن.", en: "The linear relation breaks at non-laminar flow, so a non-linear relation or a field measurement is needed. The result is below reality, which is an unsafe error." }
            },
            {
              q: { ar: "موقع فيه طبقة طينية رقيقة وسط رمل، وأُخذ K متوسطة للموقع كله. ما الخطر؟", en: "A site with a thin clay band inside sand, with one average K for the whole site. What is the risk?" },
              options: [{ ar: "لا خطر، المتوسط يكفي", en: "no risk, the average is enough" }, { ar: "المتوسط يخفي أن الطين يحكم التسرب الرأسي", en: "the average hides that the clay governs vertical leakage" }, { ar: "الطين يزيد التصرف", en: "the clay increases the discharge" }, { ar: "يجب استخدام K الطين وحدها دائمًا", en: "the clay's K must always be used alone" }],
              answer: 1,
              explain: { ar: "المتوسط الحسابي يبالغ في التوصيلية العمودية. الصحيح متوسط توافقي، أو حساب كل طبقة على حدة.", en: "The arithmetic mean overstates vertical conductivity. The right move is a harmonic mean, or computing each layer separately." }
            }
          ]
        }
      },
      /* ================================================================== L3 */
      {
        n: 3,
        kind: "decide",
        goal: {
          ar: "تختار موقع حقل آبار بين بديلين، وتحسب عدد الآبار والأرض والأثر على جار، وتكتب شرطًا للمراقبة بدل وعد بالأمان.",
          en: "Choose between two well-field sites, compute the wells, the land and the effect on a neighbour, and write a monitoring condition instead of a promise of safety."
        },
        lesson: {
          intro: {
            ar: "قانون دارسي يعطي تصرفًا عند ميل. السؤال في الميدان معكوس: كم بئرًا، وأين، ومن يتأثر؟ الرقم نفسه يُحسب من الجهة الأخرى.",
            en: "Darcy's law gives a discharge at a gradient. In the field the question is reversed: how many wells, where, and who is affected? The same arithmetic is worked from the other side."
          },
          blocks: [
            { t: "h", ar: "١. من التصرف إلى السحب", en: "1. From seepage to abstraction" },
            { t: "p", ar: "حين يُسحب الماء من بئر، ينخفض المنسوب حوله على شكل قمع. العلاقة المستقرة لبئر في طبقة محصورة: Q = 2π · T · s ÷ ln(R/r)، حيث s الهبوط المسموح في البئر، وr نصف قطر البئر، وR نصف قطر التأثير. هذه علاقة تقريبية تفترض الاستقرار والتجانس، وتصلح للمقارنة بين موقعين لا للتصميم النهائي.", en: "When water is pumped from a well, the head falls around it in a cone. The steady relation for a well in a confined layer is Q = 2π · T · s ÷ ln(R/r), where s is the permitted drawdown at the well, r the well radius and R the radius of influence. It is an approximate relation assuming steady state and homogeneity, good for comparing two sites, not for final design." },
            { t: "h", ar: "٢. الهبوط المسموح قيد لا خيار", en: "2. Permitted drawdown is a constraint, not a choice" },
            { t: "p", ar: "s ليس رقمًا يختاره المهندس للراحة. هو أقل قيمة من: عمق المضخة المتاح، وسماكة الطبقة المنتجة، والمسافة إلى سطح ماء مالح أو إلى طبقة لا يُراد سحبها. في المواقع القريبة من واجهة ملحية، الهبوط الزائد يسحب الماء المالح إلى البئر، والقيد هنا نوعية لا كمية.", en: "s is not a number the engineer picks for convenience. It is the smallest of: the available pump setting, the producing layer's thickness, and the distance to saline water or to a layer that must not be drawn on. Near a saline interface, excess drawdown pulls salt water into the well, and there the constraint is quality, not quantity." },
            { t: "h", ar: "٣. عدد الآبار ليس قسمة", en: "3. Well count is not a division" },
            { t: "p", ar: "قسمة الطلب على إنتاج بئر واحد تعطي عددًا متفائلًا. الآبار المتقاربة يتداخل مخاريطها، فيقل إنتاج كل بئر عن إنتاجه منفردًا. لهذا تُختبر مجموعة آبار لا بئر واحد، وتُترك مسافة بين الآبار تُذكر في التصميم، وتُحسب الزيادة في الهبوط بسبب الجار قبل اعتماد العدد.", en: "Dividing the demand by one well's yield gives an optimistic number. Nearby wells interfere, so each produces less than it did alone. That is why a group is tested rather than a single well, a spacing is stated in the design, and the extra drawdown caused by neighbouring wells is computed before the count is adopted." },
            { t: "h", ar: "٤. الأثر على الجار جزء من الحساب", en: "4. The neighbour's well is part of the calculation" },
            { t: "p", ar: "الهبوط عند بئر جار على مسافة معروفة يُحسب من نفس العلاقة: s = Q ÷ (2πT) × ln(R ÷ المسافة). رقم قد يبدو صغيرًا، لكنه يتراكم مع كل بئر جديد، وفي سنة جفاف يضاف إلى انخفاض طبيعي. لهذا يُكتب حد للهبوط عند الجار، ويُركّب بيزومتر للمراقبة، ويُتفق على إجراء إن تجاوزه.", en: "Drawdown at a neighbour's well a known distance away comes from the same relation: s = Q ÷ (2πT) × ln(R ÷ distance). The number may look small, but it accumulates with every new well, and in a dry year it adds to a natural decline. So a drawdown limit is written at the neighbour, a monitoring piezometer is installed, and an action is agreed if it is passed." },
            { t: "h", ar: "٥. ما يُكتب في القرار", en: "5. What the decision records" },
            { t: "ul", items: [
              { ar: "T المقيسة لكل موقع وطريقة قياسها وتاريخه.", en: "Measured T for each site, how and when." },
              { ar: "الهبوط المسموح ومصدر القيد: مضخة، سماكة، واجهة ملحية.", en: "Permitted drawdown and the source of the constraint: pump, thickness, saline interface." },
              { ar: "عدد الآبار والمسافة بينها والأرض التي تشغلها.", en: "Number of wells, spacing, and the land they occupy." },
              { ar: "الهبوط عند الجار، وحد المراقبة، والإجراء عند تجاوزه.", en: "Drawdown at the neighbour, the monitoring limit, and the action if it is passed." },
              { ar: "افتراضات R وr والاستقرار، وما يلزم لاختبارها قبل التنفيذ.", en: "The R, r and steady-state assumptions, and what must be tested before construction." }
            ] },
            { t: "callout", kind: "warn", title: { ar: "الرقم الذي لا يُترك في التقرير", en: "The number that must not be left in the report" }, ar: "R = 300 متر قيمة مفترضة في هذا المستوى. كتابتها بلا كلمة «مفترضة» تجعل قارئ التقرير يظنها مقيسة، ثم تُبنى عليها قرارات. اكتب الافتراض، واكتب ما يتغير إن كان الرقم غيره.", en: "R = 300 m is an assumed value at this level. Writing it without the word \"assumed\" makes the report's reader take it as measured, and decisions get built on it. Write the assumption, and write what changes if the number is different." }
          ]
        },
        decision: {
          title: { ar: "قرار: من أين يُسحب ألفا متر مكعب في اليوم؟", en: "Decision: where does 2,000 m³ a day come from?" },
          scenario: {
            ar: "مشروع ريّ صغير يحتاج 2,000 متر مكعب في اليوم في الذروة. أمامك موقعان على مسافة كيلومترين. الموقع A: رمل سميك، T المقيسة 300 م²/يوم، والهبوط المسموح 2.0 متر لأن الطبقة سميكة ولا خطر ملحي. الموقع B: طبقة أرقّ، T المقيسة 120 م²/يوم، والهبوط المسموح متر واحد فقط لأن الموقع قريب من واجهة ماء مالح. نصف قطر البئر 0.2 متر، ونصف قطر التأثير المفترض 300 متر. بئر جار يبعد 80 مترًا عن حدود الموقع A و400 متر عن الموقع B. أرض الموقع B مملوكة لثلاثة ملاك ولا يوجد اتفاق بعد. تكاليف الحفر في هذا التدريب أرقام سيناريو للتمرين، تُستبدل بعروض أسعار حقيقية.",
            en: "A small irrigation scheme needs 2,000 m³ a day at peak. Two sites are two kilometres apart. Site A: thick sand, measured T of 300 m²/day, permitted drawdown 2.0 m because the layer is thick and there is no salinity risk. Site B: a thinner layer, measured T of 120 m²/day, permitted drawdown of only one metre because the site sits near a saline interface. Well radius 0.2 m and an assumed radius of influence of 300 m. A neighbouring well is 80 m from the edge of site A and 400 m from site B. Site B's land belongs to three owners with no agreement yet. Drilling costs in this exercise are scenario figures, to be replaced by real quotations."
          },
          roles: [
            { ar: "مهندس المياه الجوفية: يفسّر اختبار الضخ ويحسب العدد والأثر.", en: "Groundwater engineer: reads the pumping test and computes the count and the impact." },
            { ar: "المالك أو الجمعية: يتحمل الكلفة والأرض ويقرر.", en: "Owner or association: carries the cost and the land, and decides." },
            { ar: "صاحب البئر الجار: يحمل الهبوط في بئره.", en: "Neighbouring well owner: carries the drawdown in their well." },
            { ar: "الحفّار: يعرف ما وجده في الآبار القريبة وسجل الطبقات.", en: "Driller: knows what nearby wells found and the layer log." },
            { ar: "جهة الترخيص: تحدد السحب المسموح وشرط القياس.", en: "Licensing authority: sets the permitted abstraction and the metering condition." }
          ],
          steps: [
            { ar: "ثبّت الهبوط المسموح لكل موقع ومصدر القيد قبل أي حساب.", en: "Fix the permitted drawdown per site and the source of the constraint before any calculation." },
            { ar: "احسب إنتاج البئر الواحد: Q = 2πT·s ÷ ln(R/r)، وln(300/0.2) = 7.31.", en: "Compute one well's yield: Q = 2πT·s ÷ ln(R/r), with ln(300/0.2) = 7.31." },
            { ar: "اقسم الطلب على إنتاج البئر، ثم زد العدد بسبب التداخل، واحسب الأرض اللازمة.", en: "Divide demand by the well yield, then raise the count for interference and compute the land needed." },
            { ar: "احسب الهبوط عند البئر الجار لكل موقع، وقارنه بما يحتمله.", en: "Compute the drawdown at the neighbouring well for each site and compare it with what it can take." },
            { ar: "اكتب شرط المراقبة والإجراء عند تجاوز الحد، ثم القرار ومن اتخذه.", en: "Write the monitoring condition and the action if the limit is passed, then the decision and who took it." }
          ],
          record: [
            { ar: "T لكل موقع، واختبار الضخ الذي أعطاها، وتاريخه.", en: "T for each site, the pumping test that produced it, and its date." },
            { ar: "الهبوط المسموح ومصدره: مضخة، سماكة، واجهة ملحية.", en: "Permitted drawdown and its source: pump, thickness, saline interface." },
            { ar: "إنتاج البئر والعدد والمسافة والأرض، وافتراض R وr.", en: "Well yield, count, spacing, land, and the R and r assumptions." },
            { ar: "الهبوط عند الجار وحد المراقبة.", en: "Drawdown at the neighbour and the monitoring limit." },
            { ar: "ما يلزم اختباره قبل التنفيذ: مجموعة آبار، ونوعية ماء، وسجل مناسيب.", en: "What must be tested before construction: a well group, water quality, a level record." }
          ],
          good: {
            ar: "القرار يبدأ بالقيد لا بالكلفة. ln(300/0.2) = 7.31، فإنتاج البئر في A = 2π × 300 × 2.0 ÷ 7.31 = 515 مترًا مكعبًا في اليوم، وفي B = 2π × 120 × 1.0 ÷ 7.31 = 103 أمتار. الطلب 2,000 متر مكعب يحتاج أربعة آبار في A (2,062) أو عشرين بئرًا في B (2,062). الأرض بمسافة 150 مترًا بين الآبار: 9 هكتارات في A و45 في B، والأخيرة على أرض ثلاثة ملاك بلا اتفاق. الهبوط عند البئر الجار على 80 مترًا في A = 515 ÷ (2π×300) × ln(300/80) = 0.36 متر، وفي B على 400 متر = 0.18 متر فقط، لأن الآبار أبعد ولأن السحب أقل لكل بئر. القرار المقبول: أربعة آبار في A مع بيزومتر مراقبة عند البئر الجار وحد هبوط 0.5 متر وإجراء مكتوب عند تجاوزه، وعدّاد سحب على كل بئر، وقياس ملوحة سنوي، واختبار مجموعة آبار قبل التنفيذ للتأكد من التداخل. القرار الضعيف: عشرون بئرًا في B لأن أثرها على الجار أصغر، مع أن العدد نفسه يضاعف الصيانة ويستهلك 45 هكتارًا، وواجهة مالحة على متر واحد من الهبوط قيد سينكسر في أول سنة جفاف.",
            en: "The decision starts with the constraint, not the cost. With ln(300/0.2) = 7.31, a well at A yields 2π × 300 × 2.0 ÷ 7.31 = 515 m³ a day, and at B 2π × 120 × 1.0 ÷ 7.31 = 103 m³. The 2,000 m³ demand needs four wells at A (2,062) or twenty at B (2,062). Land at 150 m spacing: 9 hectares at A and 45 at B, the latter on three owners' land with no agreement. Drawdown at the neighbour's well is 515 ÷ (2π×300) × ln(300/80) = 0.36 m at A over 80 m, and only 0.18 m at B over 400 m, because the wells are further away and each draws less. The sound decision: four wells at A with a monitoring piezometer at the neighbour's well, a 0.5 m drawdown limit and a written action if it is passed, a meter on every well, an annual salinity check, and a well-group test before construction to confirm interference. The weak decision: twenty wells at B because their effect on the neighbour is smaller, when that count doubles maintenance, takes 45 hectares, and a saline interface one metre away is a constraint that will break in the first dry year."
          }
        },
        interview: [
          {
            q: { ar: "كيف تحصل على K للتصميم؟", en: "How do you get K for a design?" },
            a: { ar: "باختبار ضخ في الموقع إن أمكن، أو اختبار رفع/إنزال في بئر قائم، أو تجربة على عينة. علاقات حجم الحبيبات تُستخدم للتحقق من الرتبة لا لإعطاء الرقم. أكتب الطريقة والتاريخ والنطاق، وأستخدم الطرف المحافظ في الحساب إن كان القرار حساسًا.", en: "By a pumping test on site where possible, or a slug test in an existing well, or a test on a sample. Grain-size correlations are for checking the order, not for producing the number. I write the method, the date and the range, and use the conservative end in the calculation when the decision is sensitive." },
            hint: { ar: "اختبار أولًا، جدول للتحقق فقط.", en: "Test first, table only to check." }
          },
          {
            q: { ar: "بئر أعطى 500 م³/يوم في اختبار. هل تبني أربعة وتأخذ 2,000؟", en: "A well gave 500 m³/day in a test. Do you build four and take 2,000?" },
            a: { ar: "لا. الآبار تتداخل فيقل إنتاج كل واحد. أطلب اختبار مجموعة أو على الأقل أحسب الزيادة في الهبوط بسبب الآبار المجاورة، وأترك مسافة مكتوبة، وأتحقق بعد التنفيذ بعدّاد ومنسوب. الرقم 2,000 يحتاج دليلًا من مجموعة لا من بئر واحد.", en: "No. Wells interfere and each yields less. I ask for a group test or at least compute the extra drawdown from the neighbouring wells, state a spacing, and verify after construction with meters and levels. The 2,000 needs evidence from a group, not from one well." },
            hint: { ar: "التداخل يقلل الإنتاج.", en: "Interference reduces yield." }
          },
          {
            q: { ar: "الهبوط في الميدان أكبر من المحسوب. ما أول ما تراجعه؟", en: "Field drawdown is larger than computed. What do you review first?" },
            a: { ar: "أفصل فقد البئر عن فقد التكوين: الهبوط داخل البئر يشمل مقاومة المصافي والغلاف، وهو ليس خاصية طبقة. ثم أراجع الحدود: تغذية قريبة، أو تسرب من طبقة مجاورة، أو R أصغر مما افترضت، أو تباعد غير متجانس. وأراجع التطوير: بئر لم يُطوَّر جيدًا يعطي هبوطًا أكبر لنفس السحب.", en: "I separate well loss from formation loss: drawdown inside the well includes screen and gravel pack resistance, which is not a layer property. Then I review boundaries: nearby recharge, leakage from an adjacent layer, an R smaller than assumed, or anisotropic spacing. And I review development: a poorly developed well gives more drawdown for the same abstraction." },
            hint: { ar: "بئر أم طبقة؟ ثم الحدود.", en: "Well or layer? Then boundaries." }
          },
          {
            q: { ar: "متى لا تصلح علاقة دارسي المستقرة في قرار سحب؟", en: "When does the steady Darcy relation fail as a basis for an abstraction decision?" },
            a: { ar: "حين يكون السحب موسميًا قصيرًا فالمناسيب لا تستقر، وحين توجد حدود قريبة كنهر أو بحيرة أو بحر، وحين تكون الطبقة شديدة اللامتجانس أو مكسورة، وحين يكون الهبوط نفسه مقيدًا بنوعية الماء. في هذه الحالات يُستخدم تحليل عابر أو نموذج، ويُذكر السبب.", en: "When abstraction is short and seasonal so levels never settle, when there are nearby boundaries such as a river, lake or sea, when the layer is strongly heterogeneous or fractured, and when drawdown is limited by water quality. In those cases a transient analysis or a model is used, with the reason stated." },
            hint: { ar: "لا استقرار، أو حدود، أو نوعية.", en: "No steady state, or boundaries, or quality." }
          },
          {
            q: { ar: "ما الذي تكتبه ليكون السحب قابلًا للمراجعة بعد خمس سنوات؟", en: "What do you write so the abstraction can be reviewed five years later?" },
            a: { ar: "T وطريقة قياسها، والهبوط المسموح ومصدره، والعدد والمسافة، وافتراض R وr، ومنسوب البداية في كل بئر، وحد الهبوط عند الجار، وموضع البيزومتر، وبرنامج القياس: عدّاد، ومنسوب، وملوحة، وتاريخ أول مراجعة. بلا منسوب بداية لا يمكن إثبات أن الهبوط حدث بعدنا أو قبله.", en: "T and how it was measured, the permitted drawdown and its source, the count and spacing, the R and r assumptions, the starting level in every well, the neighbour's drawdown limit, the piezometer location, and the measurement programme: meter, level, salinity, and the first review date. Without a starting level you cannot show whether the decline happened after you or before." },
            hint: { ar: "منسوب بداية، وحد، وبرنامج قياس.", en: "A starting level, a limit, a measurement programme." }
          }
        ]
      }
    ],
    bank: [
      { tag: "concept", q: { ar: "لماذا i بلا وحدة؟", en: "Why is i dimensionless?" }, a: { ar: "لأنه فرق طول على طول. الوحدات تُختصر، ويبقى رقم صغير عادة بين 0.001 و0.05 في الطبقات الجوفية الطبيعية، وأكبر قرب آبار السحب.", en: "It is a length difference over a length. The units cancel and a small number remains, usually between 0.001 and 0.05 in natural aquifers, larger near pumping wells." } },
      { tag: "concept", q: { ar: "ما الفرق بين K وT؟", en: "What separates K from T?" }, a: { ar: "K خاصية المادة، وT خاصية الطبقة: K مضروبة في سماكتها. طبقة سميكة ذات K متوسطة قد تكون أكثر إنتاجًا من طبقة رقيقة عالية K، ولهذا تُستخدم T في حساب الآبار.", en: "K is a property of the material; T is a property of the layer: K times its thickness. A thick layer of moderate K can out-produce a thin layer of high K, which is why wells are computed with T." } },
      { tag: "concept", q: { ar: "لماذا q ليست السرعة؟", en: "Why is q not a velocity?" }, a: { ar: "لأنها تصرف على المقطع كله بما فيه الحبيبات. الماء يمر في المسام فقط، فسرعته الحقيقية v = q ÷ n_e أعلى. أي حساب زمن انتقال يستخدم v.", en: "Because it is discharge over the whole section including grains. Water passes through pores only, so the real velocity v = q ÷ n_e is higher. Any travel-time calculation uses v." } },
      { tag: "calc", q: { ar: "K = 3 م/يوم وi = 0.01. ما q؟", en: "K = 3 m/day and i = 0.01. What is q?" }, a: { ar: "q = K·i = 0.03 م/يوم، أي 3 سنتيمترات في اليوم.", en: "q = K·i = 0.03 m/day, that is 3 centimetres a day." } },
      { tag: "calc", q: { ar: "T = 150 م²/يوم وi = 0.004 وعرض 500 م. ما Q؟", en: "T = 150 m²/day, i = 0.004, width 500 m. What is Q?" }, a: { ar: "Q = T·i·W = 150 × 0.004 × 500 = 300 م³/يوم.", en: "Q = T·i·W = 150 × 0.004 × 500 = 300 m³/day." } },
      { tag: "calc", q: { ar: "كيف تحسب التوصيلية المكافئة لطبقات متوازية؟", en: "How is equivalent conductivity computed for parallel layers?" }, a: { ar: "بمتوسط مرجح بالسماكة: K = Σ(bi·Ki) ÷ Σbi. وفي الاتجاه العمودي متوسط توافقي: K = Σbi ÷ Σ(bi/Ki). الأول دائمًا أكبر من الثاني.", en: "By a thickness-weighted mean: K = Σ(bi·Ki) ÷ Σbi. Across the layers it is harmonic: K = Σbi ÷ Σ(bi/Ki). The first is always larger than the second." } },
      { tag: "calc", q: { ar: "q = 0.09 م/يوم وn_e = 0.30 والمسافة 150 م. زمن الانتقال؟", en: "q = 0.09 m/day, n_e = 0.30, distance 150 m. Travel time?" }, a: { ar: "v = 0.09 ÷ 0.30 = 0.30 م/يوم، وt = 150 ÷ 0.30 = 500 يوم، أي نحو سنة وأربعة أشهر.", en: "v = 0.09 ÷ 0.30 = 0.30 m/day, and t = 150 ÷ 0.30 = 500 days, about a year and four months." } },
      { tag: "calc", q: { ar: "بئر في طبقة T = 200 م²/يوم وs = 3 م وR = 250 م وr = 0.15 م. إنتاجه التقريبي؟", en: "A well in a layer with T = 200 m²/day, s = 3 m, R = 250 m, r = 0.15 m. Its approximate yield?" }, a: { ar: "ln(250/0.15) = 7.42، إذن Q = 2π × 200 × 3 ÷ 7.42 = 508 مترًا مكعبًا في اليوم.", en: "ln(250/0.15) = 7.42, so Q = 2π × 200 × 3 ÷ 7.42 = 508 m³ a day." } },
      { tag: "field", q: { ar: "كيف تتأكد أن قراءتي المنسوب صالحتان لحساب الميل؟", en: "How do you know two level readings are fit for a gradient?" }, a: { ar: "نفس اليوم أو نفس الأسبوع بلا سحب قريب، ومنسوب مستقر لا متذبذب، ومسافة مقيسة أفقيًا على امتداد الطبقة، ومرجع منسوب واحد، وتوثيق أي بئر مضخوخ حديثًا واستُبعد.", en: "Same day or week with no nearby pumping, a settled rather than fluctuating level, a distance measured horizontally along the layer, one datum, and a note of any recently pumped well excluded." } },
      { tag: "field", q: { ar: "ما أول ما تفحصه إذا كان بئر جديد يعطي ماءً عكرًا ورمليًا؟", en: "What do you check first when a new well gives cloudy sandy water?" }, a: { ar: "تطوير البئر والمصافي: قد يكون الحفر أنتج غرينًا لم يُطوَّر، أو المصافي أوسع من الحصى. هذا يؤثر في الهبوط أيضًا لأن مقاومة البئر تزيد. لا يُحكم على الطبقة قبل استكمال التطوير.", en: "Well development and screens: drilling may have produced fines that were never developed out, or the screen slots may be wider than the gravel pack. This also raises drawdown because well loss increases. The layer is not judged before development is complete." } },
      { tag: "field", q: { ar: "كيف تقيس منسوب الماء في بئر بدقة كافية؟", en: "How do you measure a water level accurately enough?" }, a: { ar: "بمقياس منسوب كهربائي أو شريط مدرج معروف الطول، وبمرجع منسوب ثابت معلوم، وبعد استقرار كافٍ بعد السحب. تُسجل القيمة والوقت ومن قام بالقياس. المنسوب الذي يُقرأ على فوهة غير موثقة لا يُستخدم في حساب.", en: "With an electric dip meter or a graduated tape of known length, against a fixed known datum, after enough time to settle post-pumping. The value, time and who measured it are recorded. A level read at an unsurveyed well head is not used in a calculation." } },
      { tag: "concept", q: { ar: "لماذا K العمودية أقل من الأفقية؟", en: "Why is vertical K usually below horizontal?" }, a: { ar: "لأن الرواسب تُرتّب أفقيًا فتوضع الطبقات الضعيفة عوائق أمام التدفق الرأسي، بينما يستطيع الماء الأفقي أن يتجاوزها. النسبة عادة بين 3 و10، وتزيد في التربة الطبقية.", en: "Because sediments settle in horizontal beds, so weak layers block vertical flow while horizontal flow can bypass them. The ratio is usually 3 to 10, higher in bedded soil." } },
      { tag: "concept", q: { ar: "هل يمكن استخدام دارسي لحساب تسرب من قناة؟", en: "Can Darcy compute seepage from a canal?" }, a: { ar: "نعم مع تعديل: الميل يتغير تحت القناة، ويُستخدم حل خاص أو شبكة تدفق. الصيغة البسيطة تعطي تقديرًا أوليًا فقط، ويُصحح بقياس فعلي للفواقد إن كان القرار كبيرًا.", en: "Yes with modification: the gradient varies under the canal, so a specific solution or a flow net is used. The simple form gives only a first estimate and is corrected by measuring the actual loss when the decision is large." } },
      { tag: "decision", q: { ar: "من يقرر السحب المسموح؟", en: "Who decides the permitted abstraction?" }, a: { ar: "جهة الترخيص، بناءً على دراسة وبيانات. المهندس يعرض الأثر المتوقع ويوثق القيود، ولا يقرر بدلًا عنها. السحب بلا ترخيص ليس مسألة فنية بل مسؤولية قانونية.", en: "The licensing authority, on the basis of a study and data. The engineer presents the expected impact and documents the constraints, and does not decide for them. Abstraction without a licence is a legal responsibility, not a technical one." } },
      { tag: "decision", q: { ar: "متى يكون الهبوط عند الجار سببًا كافيًا لتغيير الموقع؟", en: "When is drawdown at a neighbour enough to change the site?" }, a: { ar: "حين يزيد على ما يحتمله بئر الجار أو محصوله، أو حين يقع الجار على أرض لا يستطيع التعويض عنها، أو حين يتكرر الهبوط كل سنة بلا مراقبة. القرار يحتاج رقمًا وحدًا وإجراء، لا تقديرًا.", en: "When it exceeds what the neighbour's well or crop can take, when the neighbour has no way to be compensated, or when the drawdown recurs yearly with no monitoring. The decision needs a number, a limit and an action, not an estimate." } },
      { tag: "decision", q: { ar: "ما قيمة منسوب البداية في قرار السحب؟", en: "What is a baseline level worth in an abstraction decision?" }, a: { ar: "بدونه لا يمكن إثبات أن أي انخفاض لاحق سببه السحب الجديد. هو أرخص بند في المشروع وأكثرها حماية للمهندس والمالك معًا.", en: "Without it you cannot show that any later decline was caused by the new abstraction. It is the cheapest item in the project and the one that protects engineer and owner alike." } },
      { tag: "concept", q: { ar: "ما الفرق بين الطبقة المحصورة وغير المحصورة في هذه الحسابات؟", en: "How do confined and unconfined layers differ in these calculations?" }, a: { ar: "في المحصورة تكون السماكة ثابتة وT ثابتة تقريبًا، والمنسوب يعلو سماكة الطبقة. في غير المحصورة تنخفض السماكة مع الهبوط، فتتغير T أثناء السحب، ويُستخدم حل خاص أو حساب مرحلي.", en: "In a confined layer the thickness is fixed and T roughly constant, with the level rising above the layer. In an unconfined layer the saturated thickness falls as the level drops, so T changes during pumping and a specific solution or a stepped calculation is used." } },
      { tag: "calc", q: { ar: "لماذا يظهر ln في معادلة البئر؟", en: "Why does ln appear in the well equation?" }, a: { ar: "لأن مساحة التدفق تزيد مع نصف القطر (2πr·b)، فيقل الميل مع البعد عن البئر. تكامل ذلك يعطي اللوغاريتم الطبيعي، ولهذا معظم الهبوط يحدث قريبًا من البئر.", en: "Because the flow area grows with radius (2πr·b), so the gradient falls with distance from the well. Integrating that gives the natural logarithm, which is why most of the drawdown happens close to the well." } },
      { tag: "field", q: { ar: "ماذا تفعل قبل حفر بئر في موقع جديد؟", en: "What do you do before drilling a well on a new site?" }, a: { ar: "أقرأ سجل الآبار القريبة، وأسأل الحفار عن الطبقات والمناسيب، وأتحقق من الترخيص، وأثبت منسوبًا مرجعيًا، وأخطط لاختبار ضخ بعد الحفر. الحفر بلا خطة اختبار يهدر البئر نفسه.", en: "I read nearby well logs, ask the driller about layers and levels, check the licence, establish a reference level, and plan a pumping test after drilling. Drilling with no test plan wastes the well itself." } }
    ],
    related: ["gw-aquifer", "gw-well", "gw-pumping", "gw-salinity"]
  };
})();
