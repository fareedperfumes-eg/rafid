/* ==========================================================================
   Topic content: dw-loss — water losses in distribution networks.
   Written for this platform. Three levels. Arithmetic shown in full.
   ========================================================================== */
(function () {
  "use strict";
  window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};

  window.TOPIC_CONTENT["dw-loss"] = {
    id: "dw-loss",
    track: "drinking-water",
    title: { ar: "فواقد المياه في شبكات التوزيع", en: "Water losses in distribution networks" },
    summary: {
      ar: "الماء يُنتج ويُعالَج ويُضخ ثم يضيع قبل العداد. حساب الميزان، وفصل الفواقد الحقيقية عن الظاهرة، وأين يذهب أول جنيه في الإصلاح.",
      en: "Water is produced, treated and pumped, then lost before the meter. Building the balance, separating real from apparent losses, and where the first pound of repair money goes."
    },
    minutes: 30,
    levels: [
      /* ================================================================== L1 */
      {
        n: 1,
        kind: "understand",
        goal: {
          ar: "تفصل الفواقد الحقيقية عن الظاهرة، وتبني ميزان ماء مغلقًا، وتعرف لماذا النسبة المئوية مؤشر خادع.",
          en: "Separate real from apparent losses, build a closed water balance, and know why a percentage is a misleading indicator."
        },
        lesson: {
          intro: {
            ar: "كل متر مكعب يُنتج ويُعالَج ويُضخ، ثم لا يصل إلى عداد. الفرق ليس رقمًا واحدًا بل مجموع بنود، وكل بند له علاج مختلف.",
            en: "Every cubic metre is produced, treated and pumped, then does not reach a meter. The difference is not one number but a set of items, and each item has a different remedy."
          },
          blocks: [
            { t: "h", ar: "١. الميزان", en: "1. The balance" },
            { t: "formula", lines: [
              "Input = Billed metered + Billed unmetered + Unbilled authorised + Apparent losses + Real losses",
              "NRW = Input − Billed authorised",
              "Real losses per connection = Real losses ÷ number of connections"
            ], cap: { ar: "الميزان يجب أن يُغلق: مجموع البنود يساوي الداخل. إن لم يُغلق فبند واحد على الأقل مقدّر لا مقيس.", en: "The balance must close: the items must add to the input. If it does not close, at least one item is estimated rather than measured." } },
            { t: "p", ar: "الداخل هو ما يُقاس عند مدخل المنطقة بعداد. المفوتر المقيس هو مجموع عدادات المشتركين. المفوتر غير المقيس حالات قليلة بلا عداد. غير المفوتر المرخّص هو استهلاك مشروع: إطفاء، ورشع شوارع، ومبانٍ حكومية بلا عداد. الباقي ينقسم إلى فواقد ظاهرة وحقيقية.", en: "Input is what is measured at the district inlet by meter. Billed metered is the sum of customer meters. Billed unmetered is the few cases with no meter. Unbilled authorised is legitimate use: firefighting, street washing, unmetered public buildings. What remains splits into apparent and real losses." },
            { t: "h", ar: "٢. ظاهرة وحقيقية", en: "2. Apparent and real" },
            { t: "ul", items: [
              { ar: "<strong>ظاهرة</strong>: ماء وصل إلى العميل ولم يُحسب: عداد يقيس أقل، وتوصيل غير قانوني، وسجل غير محدّث. العلاج: عدادات وسجلات وتفتيش.", en: "<strong>Apparent</strong>: water reached the customer and was not counted: a meter under-reading, an illegal connection, an out-of-date register. Remedy: meters, records, inspection." },
              { ar: "<strong>حقيقية</strong>: ماء خرج من الشبكة ولم يصل أحدًا: تسرب، وانفجار، وفيضان خزان. العلاج: ضغط، وكشف، وإصلاح، وإدارة.", en: "<strong>Real</strong>: water left the network and reached nobody: leakage, bursts, tank overflow. Remedy: pressure, detection, repair, management." }
            ] },
            { t: "callout", kind: "warn", title: { ar: "الخلط بينهما يضيع المال", en: "Mixing them wastes money" }, ar: "استبدال العدادات لا يوقف تسربًا، وخفض الضغط لا يحل توصيلًا غير قانوني. الخلط يجعل البرنامج يُنفق على البند الخطأ ثم يُعلن أن الفواقد «عنيدة».", en: "Replacing meters does not stop a leak, and cutting pressure does not fix an illegal connection. Mixing them spends the programme's money on the wrong item and then calls the losses stubborn." },
            { t: "h", ar: "٣. النسبة المئوية مؤشر خادع", en: "3. A percentage is a misleading indicator" },
            { t: "p", ar: "الفواقد كنسبة من الداخل تنخفض حين يقل الاستهلاك، بلا إصلاح واحد: إن قلّ الداخل 10% بقي الفقد كما هو والنسبة تنزل من 36.2% إلى 29.1%. لهذا تُقارن الشبكات بالفواقد لكل وصلة في اليوم (لتر/وصلة/يوم)، وبمؤشر يربط الفقد بالطول والضغط. النسبة تصلح للتقارير العامة، ولا تصلح لقرار.", en: "Losses as a share of input fall when consumption falls, with no repair at all: if input drops 10% the loss stays the same and the ratio falls from 36.2% to 29.1%. So networks are compared by litres per connection per day, and by an index relating loss to length and pressure. A percentage is fine for a public report and useless for a decision." },
            { t: "h", ar: "٤. الضغط يحرّك التسرب", en: "4. Pressure drives leakage" },
            { t: "p", ar: "التسرب من فتحة صغيرة يتناسب مع الجذر التربيعي للضغط، ومن فتحة كبيرة مع الجذر الأول تقريبًا. عمليًا يُستخدم نموذج أسّي: L₁ = L₀ × (P₁/P₀)^N₁، والأس بين 0.5 و2.5 بحسب نوع الفتحات، ويُستخرج من قياس فعلي لا من كتاب. في هذا المستوى نستخدم N₁ = 1 للتوضيح فقط، ويكون الرقم في التقرير مأخوذًا من قياس أو من مرجع مذكور.", en: "Leakage from a small hole follows the square root of pressure, from a large opening roughly the first power. In practice an exponential model is used: L₁ = L₀ × (P₁/P₀)^N₁, with the exponent between 0.5 and 2.5 depending on the opening type, and obtained from field measurement rather than a book. At this level N₁ = 1 is used for illustration only, and the number in a report comes from a measurement or a cited reference." },
            { t: "h", ar: "٥. الاقتصاد: لا أحد يصل إلى صفر", en: "5. The economics: nobody reaches zero" },
            { t: "p", ar: "كل متر مكعب يُوفَّر له كلفة إنتاج، وكل برنامج إنقاذ له كلفة. المستوى الاقتصادي للفقد هو النقطة التي تتساوى فيها الكلفتان، وهو أعلى من الصفر دائمًا. طلب «صفر تسرب» يعني إنفاقًا أكبر من قيمة الماء الموفَّر، ويُقال ذلك بصراحة.", en: "Every cubic metre saved has a production cost, and every recovery programme has a cost. The economic level of leakage is where the two are equal, and it is always above zero. Demanding \"zero leakage\" means spending more than the water is worth, and that should be said plainly." },
            { t: "h", ar: "٦. القياس: منطقة معزولة", en: "6. Measurement: the district metered area" },
            { t: "p", ar: "تُعزل الشبكة في منطقة بعداد على المدخل وعدادات على المشتركين. يُقاس التدفق ليلًا بين الثانية والرابعة، حين يقل الاستهلاك إلى أدنى حد، فما يتبقى هو تسرب. هذا هو الحد الأدنى للتدفق الليلي، ويُقارن بالحساب اليومي للتحقق: إن اختلفا كثيرًا فأحد الرقمين خطأ.", en: "The network is isolated into an area with a meter on the inlet and meters on the customers. Flow is measured at night between two and four, when use is lowest, and what remains is leakage. That is the minimum night flow, and it is compared with the daily calculation as a check: a large disagreement means one of the two is wrong." },
            { t: "callout", kind: "", title: { ar: "ما يُكتب في مذكرة الفواقد", en: "What goes in a loss note" }, ar: "قراءة الداخل وتاريخها ونوع العداد، ومجموع عدادات المشتركين وعددها، وتقدير غير المفوتر المرخّص ومن قدّره، وتقدير الفواقد الظاهرة وطريقته، والفواقد الحقيقية بالحساب وبالقياس الليلي، والضغط المتوسط، وعدد الوصلات، والنتيجة باللتر لكل وصلة في اليوم.", en: "The input reading and its date and meter type, the customer meter total and count, the unbilled authorised estimate and who made it, the apparent loss estimate and its method, real losses by calculation and by night measurement, the average pressure, the connection count, and the result in litres per connection per day." }
          ]
        },
        map: {
          root: { ar: "فواقد الشبكة", en: "Network losses" },
          branches: [
            { label: { ar: "الميزان", en: "The balance" }, children: [
              { ar: "الداخل بعداد", en: "metered input" },
              { ar: "المفوتر", en: "billed" },
              { ar: "غير المفوتر المرخّص", en: "unbilled authorised" }
            ] },
            { label: { ar: "ظاهرة", en: "Apparent" }, children: [
              { ar: "خطأ العداد", en: "meter error" },
              { ar: "توصيل غير قانوني", en: "illegal connection" },
              { ar: "سجل غير محدّث", en: "stale register" }
            ] },
            { label: { ar: "حقيقية", en: "Real" }, children: [
              { ar: "تسرب خلفي", en: "background leakage" },
              { ar: "انفجارات", en: "bursts" },
              { ar: "فيضان خزانات", en: "tank overflow" }
            ] },
            { label: { ar: "المؤشرات", en: "Indicators" }, children: [
              { ar: "لتر/وصلة/يوم", en: "litres per connection" },
              { ar: "النسبة المئوية", en: "percentage" },
              { ar: "الحد الأدنى الليلي", en: "minimum night flow" }
            ] },
            { label: { ar: "العلاج", en: "Remedies" }, children: [
              { ar: "إدارة الضغط", en: "pressure management" },
              { ar: "كشف وإصلاح", en: "detect and repair" },
              { ar: "عدادات وسجلات", en: "meters and records" }
            ] }
          ]
        },
        quiz: [
          {
            q: { ar: "أي بند يُعدّ فقدًا ظاهرًا؟", en: "Which item counts as an apparent loss?" },
            options: [
              { ar: "تسرب من ماسورة", en: "leakage from a pipe" },
              { ar: "عداد يقيس أقل من الحقيقة", en: "a meter reading low" },
              { ar: "فيضان خزان", en: "a tank overflow" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "الماء وصل إلى العميل ولم يُحسب. التسرب والفيضان ماء لم يصل أحدًا، فهو فقد حقيقي.", en: "The water reached the customer and was not counted. Leakage and overflow are water that reached nobody, so they are real losses." }
          },
          {
            q: { ar: "لماذا تُستخدم الفواقد لكل وصلة في اليوم؟", en: "Why use litres per connection per day?" },
            options: [
              { ar: "لأنها لا تتأثر بتغير الاستهلاك", en: "because it is not moved by consumption changes" },
              { ar: "لأنها أسهل في الحساب", en: "because it is easier to compute" },
              { ar: "لأنها مطلوبة قانونًا", en: "because the law requires it" }
            ],
            answer: 0, tag: "concept",
            explain: { ar: "النسبة تنخفض حين يقل الاستهلاك بلا إصلاح. المؤشر بالوصلة يقيس الشبكة لا سلوك المستهلك.", en: "The percentage falls when consumption falls with no repair. The per-connection indicator measures the network, not customer behaviour." }
          },
          {
            q: { ar: "داخل 1,000 م³/يوم، مفوتر 700، غير مفوتر مرخّص 50، ظاهرة 50. ما الفواقد الحقيقية؟", en: "Input 1,000 m³/day, billed 700, unbilled authorised 50, apparent 50. What are the real losses?" },
            options: [{ ar: "200 م³/يوم", en: "200 m³/day" }, { ar: "300 م³/يوم", en: "300 m³/day" }, { ar: "250 م³/يوم", en: "250 m³/day" }],
            answer: 0, tag: "calc",
            explain: { ar: "1,000 − 700 − 50 − 50 = 200 م³/يوم.", en: "1,000 − 700 − 50 − 50 = 200 m³/day." }
          },
          {
            q: { ar: "ماذا يحدث للتسرب إن خُفض الضغط من 50 إلى 40 مترًا والأس 1؟", en: "What happens to leakage if pressure drops from 50 to 40 m with exponent 1?" },
            options: [{ ar: "ينخفض 20%", en: "it falls 20%" }, { ar: "ينخفض 40%", en: "it falls 40%" }, { ar: "لا يتغير", en: "it does not change" }],
            answer: 0, tag: "calc",
            explain: { ar: "40 ÷ 50 = 0.8، أي انخفاض 20%. مع أس أقل من 1 يكون الانخفاض أقل.", en: "40 ÷ 50 = 0.8, a 20% fall. With an exponent below 1 the fall is smaller." }
          },
          {
            q: { ar: "ما الذي يقيسه الحد الأدنى للتدفق الليلي؟", en: "What does the minimum night flow measure?" },
            options: [
              { ar: "أقصى استهلاك في اليوم", en: "the day's peak demand" },
              { ar: "التسرب حين يقل الاستهلاك", en: "leakage when use is lowest" },
              { ar: "كمية الماء المفوترة", en: "the billed volume" }
            ],
            answer: 1, tag: "field",
            explain: { ar: "بين الثانية والرابعة يقل الاستهلاك، فيبقى التسرب وحده تقريبًا مع استهلاك ليلي صغير يُطرح.", en: "Between two and four use is lowest, so leakage remains almost alone, with a small night use to subtract." }
          },
          {
            q: { ar: "هل صفر تسرب هدف اقتصادي؟", en: "Is zero leakage an economic target?" },
            options: [
              { ar: "نعم دائمًا", en: "always" },
              { ar: "لا، المستوى الاقتصادي أعلى من الصفر", en: "no, the economic level is above zero" },
              { ar: "نعم في الشبكات الجديدة فقط", en: "only in new networks" }
            ],
            answer: 1, tag: "decision",
            explain: { ar: "كلفة إنقاذ آخر الأمتار تزيد على قيمة الماء. المستوى الاقتصادي هو حيث تتساوى الكلفتان.", en: "The cost of recovering the last cubic metres exceeds their value. The economic level is where the two costs meet." }
          }
        ]
      },
      /* ================================================================== L2 */
      {
        n: 2,
        kind: "compute",
        goal: {
          ar: "تبني ميزان ماء لمنطقة معزولة، وتتحقق منه بالقياس الليلي، وتحسب أثر خفض الضغط بالأسّ الصحيح.",
          en: "Build a water balance for a metered area, check it against the night measurement, and compute the effect of pressure reduction with the right exponent."
        },
        lesson: {
          intro: {
            ar: "الميزان يُبنى من خمسة أرقام. أربعة منها مقيسة وواحد مقدّر، والخطأ كله يسكن في الخامس.",
            en: "The balance is built from five numbers. Four are measured and one is estimated, and all the error lives in the fifth."
          },
          blocks: [
            { t: "h", ar: "١. ترتيب العمل", en: "1. The order of work" },
            { t: "ol", items: [
              { ar: "اقرأ الداخل عند مدخل المنطقة، وسجّل نوع العداد وتاريخ القراءة.", en: "Read the input at the area inlet, and record the meter type and reading date." },
              { ar: "اجمع عدادات المشتركين وعدد الوصلات، وحدّد فترة الجمع نفسها.", en: "Total the customer meters and the connection count, over the same period." },
              { ar: "قدّر غير المفوتر المرخّص من سجل الجهة، واكتب من قدّره.", en: "Estimate unbilled authorised use from the utility's record, and write who estimated it." },
              { ar: "قدّر الفواقد الظاهرة من عينة عدادات ومسح توصيلات.", en: "Estimate apparent losses from a meter sample and a connection survey." },
              { ar: "اطرح لتحصل على الفواقد الحقيقية، ثم حوّلها إلى لتر لكل وصلة في اليوم.", en: "Subtract to get real losses, then convert to litres per connection per day." },
              { ar: "قارن بالحد الأدنى للتدفق الليلي، وإن اختلفا بأكثر من عشرة في المئة راجع المدخلات.", en: "Compare with the minimum night flow; if they differ by more than ten per cent, review the inputs." }
            ] },
            { t: "h", ar: "٢. التحقق الليلي", en: "2. The night check" },
            { t: "p", ar: "الحد الأدنى للتدفق الليلي يُقاس باللتر في الثانية ويُحوّل إلى متر مكعب في اليوم بضربه في 86.4. يُطرح منه الاستهلاك الليلي المقدر للمشتركين، والباقي تسرب. الاتفاق بين الحساب اليومي والقياس الليلي في حدود عشرة في المئة يعني أن الميزان معقول. الاختلاف الكبير يعني خطأ عداد، أو تسربًا موسميًا، أو بندًا منسيًا كفيضان خزان يحدث ليلًا.", en: "The minimum night flow is measured in litres a second and converted to cubic metres a day by multiplying by 86.4. Estimated customer night use is subtracted and the rest is leakage. Agreement within ten per cent between the daily calculation and the night measurement means the balance is reasonable. A large gap means a meter error, seasonal leakage, or a forgotten item such as a tank overflow that happens at night." },
            { t: "h", ar: "٣. أثر الضغط بالأسّ", en: "3. The pressure effect and its exponent" },
            { t: "formula", lines: [
              "L₁ = L₀ × (P₁ / P₀)^N₁",
              "Saving = L₀ − L₁",
              "Annual value = Saving × 365 × cost per m³"
            ], cap: { ar: "الأس N₁ من القياس أو من مرجع مذكور. استخدام 1 بلا ذكر مصدره خطأ في التوثيق ولو كان الرقم قريبًا من الواقع.", en: "The exponent N₁ comes from measurement or a cited reference. Using 1 without stating its source is a documentation error even when the number is close to reality." } },
            { t: "callout", kind: "warn", title: { ar: "الضغط سلاح ذو حدين", en: "Pressure cuts both ways" }, ar: "خفض الضغط يقلل التسرب ويقلل أيضًا خدمة المشتركين في الأطراف والطوابق العليا. الحد الأدنى للخدمة يُثبَّت أولًا، ثم يُختار الضغط. من يخفض الضغط بلا هذا الحد يبيع ماءً أقل مقابل شكاوى أكثر.", en: "Cutting pressure cuts leakage and also cuts service to customers at the ends and on upper floors. The minimum service level is fixed first, then the pressure is chosen. Whoever cuts pressure without that floor trades water for complaints." }
          ]
        },
        example: {
          title: { ar: "منطقة معزولة 1,200 وصلة: ميزان وأثر ضغط", en: "A metered area of 1,200 connections: balance and pressure effect" },
          lead: {
            ar: "منطقة معزولة بعداد على المدخل و1,200 وصلة. القراءات لشهر واحد. الفواقد الظاهرة مقدّرة من عينة عدادات ومسح توصيلات، وغير المفوتر المرخّص من سجل الجهة. القياس الليلي جرى بين الثانية والرابعة في يومين متتاليين.",
            en: "A metered area with one inlet meter and 1,200 connections. Readings cover one month. Apparent losses are estimated from a meter sample and a connection survey, unbilled authorised use from the utility's record. The night measurement ran between two and four on two consecutive days."
          },
          given: [
            { k: { ar: "الداخل عند المدخل", en: "Input at the inlet" }, v: "1,850 m³/day" },
            { k: { ar: "المفوتر المقيس", en: "Billed metered" }, v: "1,180 m³/day" },
            { k: { ar: "غير المفوتر المرخّص", en: "Unbilled authorised" }, v: "40 m³/day" },
            { k: { ar: "الفواقد الظاهرة", en: "Apparent losses" }, v: "90 m³/day" },
            { k: { ar: "عدد الوصلات", en: "Connections" }, v: "1,200" },
            { k: { ar: "الحد الأدنى الليلي المقيس", en: "Measured minimum night flow" }, v: "7.0 l/s" },
            { k: { ar: "الاستهلاك الليلي المقدر", en: "Estimated customer night use" }, v: "0.5 l/s" },
            { k: { ar: "الضغط المتوسط الحالي", en: "Current average pressure" }, v: "40 m" }
          ],
          steps: [
            { h: { ar: "الخطوة 1: الفواقد الحقيقية", en: "Step 1: real losses" }, calc: [
              "Real = 1,850 − 1,180 − 40 − 90",
              "Real = 540 m³/day"
            ] },
            { h: { ar: "الخطوة 2: الماء غير المفوتر", en: "Step 2: non-revenue water" }, calc: [
              "NRW = 1,850 − 1,180 = 670 m³/day",
              "NRW = 670 ÷ 1,850 = 36.2%"
            ], note: { ar: "النسبة للتقارير فقط. القرار يُبنى على الرقم التالي.", en: "The percentage is for reports only. The decision rests on the next number." } },
            { h: { ar: "الخطوة 3: المؤشر بالوصلة", en: "Step 3: the per-connection figure" }, calc: [
              "540 m³/day ÷ 1,200 = 0.45 m³ per connection per day",
              "= 450 litres per connection per day"
            ] },
            { h: { ar: "الخطوة 4: التحقق الليلي", en: "Step 4: the night check" }, calc: [
              "(7.0 − 0.5) × 86.4 = 561.6 m³/day",
              "الفرق عن الحساب = (561.6 − 540) ÷ 540 = 4.0%"
            ], note: { ar: "القياس أعلى قليلًا من الحساب، والفرق داخل حد العشرة في المئة. لو كان الفرق 30% لكان أحد المدخلين خطأ.", en: "The measurement sits slightly above the calculation and the gap is inside the ten per cent limit. At 30% one of the inputs would be wrong." } },
            { h: { ar: "الخطوة 5: أثر خفض الضغط إلى 30 مترًا", en: "Step 5: cutting pressure to 30 m" }, calc: [
              "L₁ = 540 × (30 ÷ 40)^1 = 405 m³/day",
              "التوفير = 540 − 405 = 135 m³/day (25%)"
            ] },
            { h: { ar: "الخطوة 6: القيمة السنوية", en: "Step 6: the annual value" }, calc: [
              "135 × 365 = 49,275 m³/year",
              "49,275 × 4.5 = 221,738 EGP/year"
            ], note: { ar: "كلفة إنتاج المتر المكعب 4.5 جنيه قيمة توضيحية للتمرين، تُستبدل بكلفة الجهة الحقيقية.", en: "The 4.5 EGP production cost is an illustrative exercise value, to be replaced by the utility's own cost." } }
          ],
          sensitivity: {
            title: { ar: "الخطوة 7: الحساسية", en: "Step 7: sensitivity" },
            head: [{ ar: "الحالة", en: "Case" }, { ar: "الفواقد بعد الخفض", en: "Loss after cut" }, { ar: "التوفير اليومي", en: "Daily saving" }],
            rows: [
              [{ ar: "الأس 1.0 (الأساس)", en: "Exponent 1.0 (base)" }, "405", "135"],
              [{ ar: "الأس 0.5", en: "Exponent 0.5" }, "468", "72"],
              [{ ar: "الأس 1.5", en: "Exponent 1.5" }, "351", "189"],
              [{ ar: "الظاهرة 150 بدل 90", en: "Apparent 150 not 90" }, "360 من 480", "120"],
              [{ ar: "بلا خفض ضغط", en: "No pressure cut" }, "540", "0"]
            ]
          },
          verdict: {
            ar: "<strong>النتيجة:</strong> 540 مترًا مكعبًا في اليوم، أي 450 لترًا لكل وصلة، والميزان يتحقق بالقياس الليلي بفرق 4%. خفض الضغط إلى 30 مترًا يوفّر 135 مترًا مكعبًا في اليوم، وقيمته السنوية 221 ألف جنيه على كلفة 4.5 للجينه. لكن التوفير الحقيقي يتحدد بالأسّ: عند 0.5 يصبح 72 مترًا فقط. لذلك يُقاس الأس في المنطقة قبل الاعتماد على الرقم، ويُثبَّت حد أدنى للخدمة قبل خفض الضغط، وإلا صار التوفير على حساب المشتركين في الأطراف.",
            en: "<strong>The result:</strong> 540 m³ a day, that is 450 litres per connection, and the balance checks against the night measurement within 4%. Cutting pressure to 30 m saves 135 m³ a day, worth 221 thousand EGP a year at 4.5 per cubic metre. But the real saving is set by the exponent: at 0.5 it falls to 72 m³. So the exponent is measured in the area before the number is relied on, and a minimum service level is fixed before pressure is cut, otherwise the saving is taken from customers at the ends."
          }
        },
        exam: {
          intro: null,
          questions: [
            {
              q: { ar: "داخل 2,000، مفوتر 1,300، غير مفوتر مرخّص 60، ظاهرة 100. الفواقد الحقيقية:", en: "Input 2,000, billed 1,300, unbilled authorised 60, apparent 100. Real losses:" },
              options: [{ ar: "540 م³/يوم", en: "540 m³/day" }, { ar: "640 م³/يوم", en: "640 m³/day" }, { ar: "440 م³/يوم", en: "440 m³/day" }, { ar: "700 م³/يوم", en: "700 m³/day" }],
              answer: 0,
              explain: { ar: "2,000 − 1,300 − 60 − 100 = 540 م³/يوم.", en: "2,000 − 1,300 − 60 − 100 = 540 m³/day." }
            },
            {
              q: { ar: "نفس الأرقام و1,500 وصلة. الفواقد لكل وصلة في اليوم:", en: "Same figures with 1,500 connections. Losses per connection per day:" },
              options: [{ ar: "360 لترًا", en: "360 litres" }, { ar: "540 لترًا", en: "540 litres" }, { ar: "0.36 لتر", en: "0.36 litres" }, { ar: "150 لترًا", en: "150 litres" }],
              answer: 0,
              explain: { ar: "540 ÷ 1,500 = 0.36 م³ = 360 لترًا.", en: "540 ÷ 1,500 = 0.36 m³ = 360 litres." }
            },
            {
              q: { ar: "الماء غير المفوتر كنسبة من الداخل في نفس الحالة:", en: "Non-revenue water as a share of input in the same case:" },
              options: [{ ar: "35%", en: "35%" }, { ar: "30%", en: "30%" }, { ar: "27%", en: "27%" }, { ar: "40%", en: "40%" }],
              answer: 0,
              explain: { ar: "2,000 − 1,300 = 700، و700 ÷ 2,000 = 35%.", en: "2,000 − 1,300 = 700, and 700 ÷ 2,000 = 35%." }
            },
            {
              q: { ar: "تدفق ليلي 4 لتر/ثانية. كم مترًا مكعبًا في اليوم؟", en: "A night flow of 4 l/s. How many cubic metres a day?" },
              options: [{ ar: "345.6", en: "345.6" }, { ar: "240", en: "240" }, { ar: "86.4", en: "86.4" }, { ar: "1,440", en: "1,440" }],
              answer: 0,
              explain: { ar: "4 × 86.4 = 345.6 م³/يوم.", en: "4 × 86.4 = 345.6 m³/day." }
            },
            {
              q: { ar: "فواقد 300 م³/يوم، الضغط من 45 إلى 30 مترًا، الأس 1. الفواقد بعد الخفض:", en: "Losses 300 m³/day, pressure 45 to 30 m, exponent 1. Losses after the cut:" },
              options: [{ ar: "200 م³/يوم", en: "200 m³/day" }, { ar: "150 م³/يوم", en: "150 m³/day" }, { ar: "225 م³/يوم", en: "225 m³/day" }, { ar: "250 م³/يوم", en: "250 m³/day" }],
              answer: 0,
              explain: { ar: "30 ÷ 45 = 0.667، و300 × 0.667 = 200 م³/يوم.", en: "30 ÷ 45 = 0.667, and 300 × 0.667 = 200 m³/day." }
            },
            {
              q: { ar: "لماذا لا تُستخدم النسبة المئوية وحدها في القرار؟", en: "Why is a percentage not enough for a decision?" },
              options: [{ ar: "لأنها تتغير بتغير الاستهلاك بلا إصلاح", en: "because it moves with consumption, with no repair" }, { ar: "لأنها صعبة الحساب", en: "because it is hard to compute" }, { ar: "لأنها لا تُقبل في التقارير", en: "because reports reject it" }, { ar: "لأنها تعتمد على عدد الوصلات", en: "because it depends on connection count" }],
              answer: 0,
              explain: { ar: "انخفاض الداخل يخفض النسبة مع بقاء الفقد نفسه. المؤشر بالوصلة يقيس الشبكة لا سلوك المستهلك.", en: "A fall in input lowers the ratio while the loss stays the same. The per-connection indicator measures the network, not customer behaviour." }
            },
            {
              q: { ar: "ميزان أعطى 540 م³/يوم والقياس الليلي 561.6. ماذا تستنتج؟", en: "A balance gives 540 m³/day and the night measurement 561.6. What do you conclude?" },
              options: [{ ar: "أحد الرقمين خطأ بالتأكيد", en: "one of them is certainly wrong" }, { ar: "الفرق 4% ومقبول كمؤشر اتفاق", en: "the 4% gap is acceptable as agreement" }, { ar: "يجب استخدام الرقم الأكبر", en: "the larger number must be used" }, { ar: "القياس الليلي لا يصلح", en: "the night measurement is invalid" }],
              answer: 1,
              explain: { ar: "الفرق داخل حد العشرة في المئة، وهذا اتفاق معقول. الحد ليس قاعدة قانونية بل عرف عملي يُذكر في المذكرة.", en: "The gap is inside the ten per cent limit, which is reasonable agreement. That limit is a working convention to state in the note, not a legal rule." }
            },
            {
              q: { ar: "أي إجراء يعالج الفواقد الظاهرة؟", en: "Which action addresses apparent losses?" },
              options: [{ ar: "إدارة الضغط", en: "pressure management" }, { ar: "استبدال العدادات وتحديث السجل", en: "replacing meters and updating the register" }, { ar: "كشف التسرب", en: "leak detection" }, { ar: "تبطين الخزانات", en: "lining tanks" }],
              answer: 1,
              explain: { ar: "الظاهرة ماء وصل ولم يُحسب، فحلها في القياس والسجل لا في الشبكة.", en: "Apparent loss is water that arrived uncounted, so the fix is in metering and records, not the network." }
            },
            {
              q: { ar: "كلفة إنتاج 5 جنيه/م³ وتوفير 100 م³/يوم. القيمة السنوية:", en: "Production cost 5 EGP/m³ and a saving of 100 m³/day. Annual value:" },
              options: [{ ar: "182,500 جنيه", en: "182,500 EGP" }, { ar: "36,500 جنيه", en: "36,500 EGP" }, { ar: "500 جنيه", en: "500 EGP" }, { ar: "18,250 جنيه", en: "18,250 EGP" }],
              answer: 0,
              explain: { ar: "100 × 365 × 5 = 182,500 جنيه.", en: "100 × 365 × 5 = 182,500 EGP." }
            },
            {
              q: { ar: "ما الخطر الأول في خفض الضغط ليلًا فقط بلا قياس؟", en: "What is the first risk in cutting pressure at night with no measurement?" },
              options: [{ ar: "زيادة الفواقد الظاهرة", en: "apparent losses rise" }, { ar: "انخفاض الخدمة عن الحد الأدنى في بعض المناطق", en: "service falls below the minimum in some areas" }, { ar: "زيادة عدد الوصلات", en: "connections increase" }, { ar: "خطأ في عدادات المشتركين", en: "customer meters err" }],
              answer: 1,
              explain: { ar: "الأطراف والطوابق العليا أول من يتأثر. الحد الأدنى للخدمة يُثبَّت ويُقاس عند الطرف قبل أي خفض.", en: "Ends and upper floors are affected first. The minimum service level is fixed and measured at the end before any cut." }
            }
          ]
        }
      },
      /* ================================================================== L3 */
      {
        n: 3,
        kind: "decide",
        goal: {
          ar: "توزّع ميزانية محدودة على ضغط وعدادات وكشف، وتحسب عائد كل جنيه، وتقول بصراحة ما لا يعود منه مال.",
          en: "Allocate a limited budget across pressure, meters and detection, compute the return on each pound, and say plainly what does not pay back in money."
        },
        lesson: {
          intro: {
            ar: "كل برنامج فواقد يُطالب بثلاثة أشياء: ضغط، وعدادات، وكشف. الميزانية لا تكفي الثلاثة، والقرار هو ترتيب لا اختيار.",
            en: "Every loss programme asks for three things: pressure, meters, detection. The budget does not cover all three, and the decision is an order rather than a choice."
          },
          blocks: [
            { t: "h", ar: "١. العائد يُحسب لكل متر مكعب لا لكل برنامج", en: "1. Return is per cubic metre, not per programme" },
            { t: "p", ar: "المقارنة الصحيحة: كم مترًا مكعبًا في اليوم يعيده كل خيار، وبأي كلفة، وفي أي مدة. خيار يعيد 135 مترًا بكلفة 250 ألفًا أفضل من خيار يعيد 63 مترًا بكلفة 480 ألفًا، حتى لو كان الثاني أسهل إدارياً.", en: "The right comparison: how many cubic metres a day each option recovers, at what cost, over what period. An option recovering 135 m³ for 250 thousand beats one recovering 63 m³ for 480 thousand, even when the second is easier to administer." },
            { t: "h", ar: "٢. الكشف بلا إصلاح لا يوفّر شيئًا", en: "2. Detection without repair saves nothing" },
            { t: "p", ar: "فريق كشف يجد التسريبات، فإن لم يكن هناك فريق إصلاح يغلقها في أيام، عاد التسرب إلى ما كان. لهذا تُموَّل قدرة الإصلاح قبل أو مع الكشف، وتُقاس بأيام الإغلاق لا بعدد التسريبات المكتشفة.", en: "A detection team finds leaks; if no repair crew closes them within days, the leakage returns to where it was. So repair capacity is funded before or with detection, and measured in days-to-close, not in leaks found." },
            { t: "h", ar: "٣. الضغط أولًا لأنه يشتري شيئًا آخر", en: "3. Pressure first, because it buys something else" },
            { t: "p", ar: "خفض الضغط لا يقلل التسرب فقط، بل يقلل عدد الانفجارات في الشبكة، فيقلل كلفة الإصلاح وانقطاع الخدمة. هذه المنفعة لا تظهر في حساب الماء الموفَّر، وهي غالبًا أكبر منه في الشبكات القديمة.", en: "Cutting pressure does not only cut leakage; it cuts the number of bursts, and with them repair cost and service interruption. That benefit does not appear in the water-saved calculation, and in old networks it is often larger than it." },
            { t: "h", ar: "٤. ما لا يُسعَّر في الجدول", en: "4. What the table cannot price" },
            { t: "ul", items: [
              { ar: "انقطاع الخدمة أيامًا في منطقة كاملة، وما يسببه من شكاوى وتعويضات.", en: "Days of lost service in a whole area, with the complaints and claims it brings." },
              { ar: "تلف الطرق والأرصفة من التسرب تحت السطح.", en: "Road and pavement damage from leakage below the surface." },
              { ar: "خطر تلوث عند انخفاض الضغط ودخول ماء خارجي إلى الشبكة.", en: "Contamination risk when low pressure lets external water into the network." },
              { ar: "ثقة المشترك بالجهة، وهي ما يُبنى عليه تحصيل الفواتير.", en: "Customer trust in the utility, which is what bill collection rests on." }
            ] },
            { t: "h", ar: "٥. ما يُكتب في القرار", en: "5. What the decision records" },
            { t: "ul", items: [
              { ar: "الميزان الذي بُني عليه القرار، والفواقد لكل وصلة.", en: "The balance the decision rests on, and losses per connection." },
              { ar: "كل خيار: الماء المعاد، الكلفة، المدة، والعائد السنوي.", en: "Each option: water recovered, cost, duration and annual return." },
              { ar: "الترتيب ولماذا، وما استُبعد ولماذا.", en: "The order and why, and what was set aside and why." },
              { ar: "حد الخدمة الأدنى عند خفض الضغط، وكيف يُقاس.", en: "The minimum service level under pressure reduction, and how it is measured." },
              { ar: "مؤشر المتابعة: لتر/وصلة/يوم، وأيام الإغلاق، وتاريخ أول مراجعة.", en: "The monitoring indicator: litres per connection per day, days-to-close, and the first review date." }
            ] },
            { t: "callout", kind: "warn", title: { ar: "الرقم الذي يجب أن يُقال", en: "The number that must be said" }, ar: "إن كان عائد الكشف أقل من كلفته بكلفة الماء الحالية، قل ذلك. ثم اذكر المنافع غير المسعّرة وحدها. إخفاء الحساب باسم «المصلحة العامة» يفتح الباب لبرنامج لا يمكن الدفاع عنه في المراجعة.", en: "If detection returns less than it costs at the current water cost, say so. Then list the unpriced benefits on their own. Hiding the arithmetic in the name of the public good opens a programme that cannot be defended in review." }
          ]
        },
        decision: {
          title: { ar: "قرار: 800 ألف جنيه على ثلاث أدوات", en: "Decision: 800 thousand pounds across three tools" },
          scenario: {
            ar: "نفس المنطقة: داخل 1,850 مترًا مكعبًا في اليوم، وفواقد حقيقية 540، وظاهرة 90، و1,200 وصلة، وضغط متوسط 40 مترًا. الميزانية المتاحة 800 ألف جنيه لهذا العام. ثلاثة عروض على الطاولة: تركيب صمامات تنظيم ضغط بـ250 ألفًا يعيد 135 مترًا مكعبًا في اليوم، واستبدال 1,200 عداد بـ480 ألفًا يعيد 63 مترًا (70% من الفواقد الظاهرة)، وفريق كشف يعمل بكلفة سنوية 200 ألف ويعيد 162 مترًا (30% من الفواقد الحقيقية). كلفة إنتاج المتر المكعب 4.5 جنيه، وكل الأرقام المالية هنا قيم توضيحية للتمرين تُستبدل بكلفة الجهة وعروض أسعارها. مدير الجهة يريد أسرع نتيجة، ومسؤول الشكاوى يخاف من انخفاض الضغط، وجهة التنظيم تطلب خطة قابلة للقياس.",
            en: "The same area: input 1,850 m³ a day, real losses 540, apparent 90, 1,200 connections, average pressure 40 m. The budget available this year is 800 thousand EGP. Three offers are on the table: pressure reducing valves at 250 thousand recovering 135 m³ a day, replacing 1,200 meters at 480 thousand recovering 63 m³ (70% of apparent losses), and a detection team at 200 thousand a year recovering 162 m³ (30% of real losses). Production cost is 4.5 EGP per cubic metre, and every financial figure here is an illustrative exercise value to be replaced by the utility's cost and quotations. The director wants the fastest result, the complaints officer fears the pressure drop, and the regulator asks for a measurable plan."
          },
          roles: [
            { ar: "مدير الجهة: يريد نتيجة سريعة ويراجع الميزانية.", en: "Utility director: wants a fast result and holds the budget." },
            { ar: "مسؤول الفواقد: يبني الميزان ويحسب العائد لكل خيار.", en: "Loss manager: builds the balance and computes each option's return." },
            { ar: "مسؤول خدمة المشتركين: يتلقى الشكاوى عند خفض الضغط.", en: "Customer service officer: receives the complaints when pressure drops." },
            { ar: "فريق الإصلاح: يحدد أيام الإغلاق الفعلية وقدرته في الشهر.", en: "Repair crew: states the actual days-to-close and monthly capacity." },
            { ar: "جهة التنظيم: تطلب مؤشرًا قابلًا للقياس ومراجعة سنوية.", en: "Regulator: asks for a measurable indicator and an annual review." }
          ],
          steps: [
            { ar: "أعد الميزان أولًا، فإن لم يُغلق فالبرنامج كله بلا أساس.", en: "Rebuild the balance first; if it does not close, the whole programme has no basis." },
            { ar: "احسب لكل خيار الماء المعاد يوميًا، وقيمته السنوية، وكلفته، ومدة الاسترداد.", en: "For each option compute daily water recovered, its annual value, its cost, and its payback." },
            { ar: "قارن الخيارات بالعائد لا بالسهولة الإدارية، وبيّن ما هو كلفة متكررة وما هو رأسمال.", en: "Compare by return, not by administrative ease, and separate recurring cost from capital." },
            { ar: "ثبّت حد الخدمة الأدنى عند خفض الضغط، وحدد كيف يُقاس ومتى يُوقف الخفض.", en: "Fix the minimum service level under the pressure cut, how it is measured and when the cut stops." },
            { ar: "اربط الكشف بقدرة الإصلاح بأيام الإغلاق، واكتب المؤشر وتاريخ المراجعة.", en: "Tie detection to repair capacity through days-to-close, and write the indicator and review date." }
          ],
          record: [
            { ar: "الميزان والفواقد لكل وصلة قبل أي إنفاق.", en: "The balance and losses per connection before any spending." },
            { ar: "كل خيار: الماء المعاد، الكلفة، نوعها، العائد، مدة الاسترداد.", en: "Each option: water recovered, cost, its type, return, payback." },
            { ar: "الترتيب المختار ومبرره، وما أُجّل.", en: "The order chosen and its justification, and what was deferred." },
            { ar: "حد الخدمة الأدنى ومؤشر أيام الإغلاق.", en: "The minimum service level and the days-to-close indicator." },
            { ar: "ما لا يُسعَّر من منافع، مذكور منفصلًا عن الحساب.", en: "The unpriced benefits, listed separately from the arithmetic." }
          ],
          good: {
            ar: "الحساب يبدأ من الميزان: 540 مترًا مكعبًا في اليوم فواقد حقيقية، أي 450 لترًا لكل وصلة. الصمامات: 135 مترًا في اليوم، قيمتها 221,738 جنيهًا سنويًا، ومدة الاسترداد 1.1 سنة. العدادات: 63 مترًا، 103,478 جنيهًا سنويًا، واسترداد 4.6 سنة. الكشف: 162 مترًا، 266,085 جنيهًا سنويًا، مقابل كلفة متكررة 200 ألف، أي صافي 66 ألفًا واسترداد ثلاث سنوات، وهو الأضعف في الحساب. تركيب الصمامات مع الكشف يستهلك 450 ألفًا من 800، ويعيد 297 مترًا في اليوم بقيمة 487,823 جنيهًا سنويًا، ويفي بحد الخدمة عبر قياس الضغط عند أطراف المنطقة. القرار المقبول: الصمامات أولًا مع قياس ضغط عند الطرف، ثم الكشف بشرط تمويل قدرة إصلاح من الباقي بأيام إغلاق لا تزيد على سبعة، ثم العدادات في السنة التالية لأن استردادها أطول. القرار الضعيف: استبدال العدادات أولًا لأنه لا يسبب شكاوى، فيبقى 540 مترًا في اليوم بلا تغيير، أو كشف بلا فريق إصلاح فتعود التسريبات في أسابيع.",
            en: "The arithmetic starts from the balance: 540 m³ a day of real losses, that is 450 litres per connection. Valves: 135 m³ a day, worth 221,738 EGP a year, payback 1.1 years. Meters: 63 m³, 103,478 EGP a year, payback 4.6 years. Detection: 162 m³, 266,085 EGP a year against a recurring cost of 200 thousand, a net 66 thousand and a three-year payback, the weakest of the three in money terms. Valves plus detection spends 450 thousand of the 800 and recovers 297 m³ a day worth 487,823 EGP a year, and meets the service floor through pressure measured at the area's ends. The sound decision: valves first with pressure measured at the ends, then detection conditional on funding repair capacity from what remains, with days-to-close no more than seven, then meters next year because their payback is longest. The weak decision: replacing meters first because they cause no complaints, leaving 540 m³ a day untouched, or detection with no repair crew so the leaks return within weeks."
          }
        },
        interview: [
          {
            q: { ar: "كيف تبني ميزان ماء لشبكة لا تثق بأرقامها؟", en: "How do you build a water balance for a network whose numbers you do not trust?" },
            a: { ar: "أبدأ بمنطقة صغيرة معزولة بعداد على المدخل، لا بالشبكة كلها. أقيس لشهر كامل، وأجمع عدادات المشتركين بنفس الفترة، وأقدّر غير المفوتر المرخّص كتابةً، وأستخدم القياس الليلي للتحقق. إن لم يُغلق الميزان فأبحث عن الفرق في بند منسي: خزان يفيض، أو وصلة غير مسجلة، أو عداد معطوب. الميزان غير المغلق ليس نتيجة، بل سؤال.", en: "I start with one small metered area rather than the whole network. I measure a full month, total the customer meters over the same period, write down the unbilled authorised estimate, and use the night measurement as a check. If the balance does not close I hunt the gap in a forgotten item: an overflowing tank, an unrecorded connection, a dead meter. An unclosed balance is a question, not a result." },
            hint: { ar: "منطقة صغيرة، شهر كامل، وتحقق ليلي.", en: "Small area, full month, night check." }
          },
          {
            q: { ar: "المشتركون يشتكون من ضعف الضغط بعد برنامجك. ماذا تفعل؟", en: "Customers complain of weak pressure after your programme. What do you do?" },
            a: { ar: "أقيس الضغط عند أطراف المنطقة وأعلى الطوابق قبل أي رد. إن كان تحت الحد المتفق عليه أرفع نقطة الضبط حتى يعود، وأوثّق التغيير وأثره على التسرب. الحد الأدنى للخدمة ليس بندًا تفاوضيًا، وبرنامج يوفّر ماءً ويقطع خدمة ليس برنامج فواقد بل نقل مشكلة.", en: "I measure pressure at the area's ends and upper floors before replying. If it is below the agreed floor I raise the set point until it returns, and document the change and its effect on leakage. The service floor is not a bargaining item, and a programme that saves water by cutting service is not a loss programme, it is a transfer of the problem." },
            hint: { ar: "قِس عند الطرف، وأعد الضبط، ووثّق.", en: "Measure at the end, reset, document." }
          },
          {
            q: { ar: "لماذا يكون استرداد العدادات أطول من الصمامات؟", en: "Why do meters take longer to pay back than valves?" },
            a: { ar: "لأن كلفة العداد تخص وصلة واحدة، والماء المعاد من كل وصلة صغير، بينما الصمام يخدم منطقة كاملة بماء معاد كبير وكلفة واحدة. العدادات تبقى ضرورية للسجل والعدالة في الفوترة، لكنها ليست أسرع طريق لتقليل الفقد الفيزيائي.", en: "Because a meter's cost belongs to one connection and the water it recovers is small, while a valve serves a whole area with large recovery and one cost. Meters stay essential for the register and for fair billing, but they are not the fastest route to cutting physical loss." },
            hint: { ar: "كلفة الوصلة مقابل كلفة المنطقة.", en: "Per-connection cost against area cost." }
          },
          {
            q: { ar: "كيف تحكم على برنامج كشف بأنه ناجح؟", en: "How do you judge a detection programme successful?" },
            a: { ar: "بأيام الإغلاق لا بعدد التسريبات المكتشفة، وبالمؤشر بعد سنة: لتر/وصلة/يوم. برنامج يكتشف مئة تسرب ويغلق عشرة منها في الشهر يبدو ناجحًا في تقريره وفاشلًا في الشبكة.", en: "By days-to-close, not by leaks found, and by the indicator a year later: litres per connection per day. A programme that finds a hundred leaks and closes ten a month looks successful on paper and fails in the network." },
            hint: { ar: "أيام الإغلاق، ثم المؤشر.", en: "Days-to-close, then the indicator." }
          },
          {
            q: { ar: "ماذا تفعل إن كان عائد الكشف أقل من كلفته؟", en: "What do you do when detection returns less than it costs?" },
            a: { ar: "أقول الرقم، ثم أعرض المنافع غير المسعّرة منفصلة: انفجارات أقل، وانقطاع أقل، وتلوث أقل خطرًا. وأقترح تعديل البرنامج: كشف موجّه إلى مناطق ذات انفجارات متكررة، أو تأجيله حتى ترتفع كلفة الماء أو تنخفض كلفة الكشف. إخفاء الحساب أسوأ من رفض البرنامج.", en: "I state the number, then present the unpriced benefits separately: fewer bursts, less interruption, lower contamination risk. And I propose adjusting the programme: target detection at areas with repeated bursts, or defer it until water cost rises or detection cost falls. Hiding the arithmetic is worse than refusing the programme." },
            hint: { ar: "قل الرقم، وافصل المنافع، واقترح تعديلًا.", en: "State the number, separate the benefits, propose an adjustment." }
          }
        ]
      }
    ],
    bank: [
      { tag: "concept", q: { ar: "ما الفرق بين الماء غير المفوتر والفواقد الحقيقية؟", en: "What separates non-revenue water from real losses?" }, a: { ar: "غير المفوتر هو كل ما لم يُفوتر: فواقد ظاهرة وحقيقية وغير مفوتر مرخّص. الفواقد الحقيقية جزء منه فقط: الماء الذي خرج ولم يصل أحدًا. الأول مؤشر إداري والثاني مؤشر شبكة.", en: "Non-revenue water is everything not billed: apparent, real and unbilled authorised. Real losses are only part of it: water that left and reached nobody. The first is a management indicator, the second a network indicator." } },
      { tag: "concept", q: { ar: "لماذا تُفضل الفواقد لكل وصلة على النسبة؟", en: "Why prefer losses per connection to a percentage?" }, a: { ar: "لأن النسبة تنخفض حين يقل الاستهلاك بلا إصلاح، وتخفي شبكة سيئة في مدينة قليلة الاستهلاك. المؤشر بالوصلة يقارن الشبكات ببعضها بلا أثر سلوك المستهلك.", en: "Because the percentage falls when consumption falls with no repair, and hides a bad network in a low-consumption city. The per-connection figure compares networks without the effect of customer behaviour." } },
      { tag: "calc", q: { ar: "1,500 م³/يوم و3,000 وصلة. الفواقد لكل وصلة؟", en: "1,500 m³/day and 3,000 connections. Losses per connection?" }, a: { ar: "0.5 م³ لكل وصلة في اليوم، أي 500 لتر.", en: "0.5 m³ per connection per day, that is 500 litres." } },
      { tag: "calc", q: { ar: "كيف تحوّل لترًا في الثانية إلى متر مكعب في اليوم؟", en: "How do you convert litres a second to cubic metres a day?" }, a: { ar: "بالضرب في 86.4: 1 لتر/ثانية = 3.6 م³/ساعة × 24 = 86.4 م³/يوم.", en: "Multiply by 86.4: 1 l/s = 3.6 m³/h × 24 = 86.4 m³/day." } },
      { tag: "calc", q: { ar: "ضغط من 60 إلى 45 مترًا والأس 0.5. نسبة انخفاض التسرب؟", en: "Pressure from 60 to 45 m with exponent 0.5. The fall in leakage?" }, a: { ar: "(45/60)^0.5 = 0.866، أي انخفاض 13.4% فقط. الأس الصغير يجعل خفض الضغط أقل فاعلية بكثير.", en: "(45/60)^0.5 = 0.866, a fall of only 13.4%. A small exponent makes pressure reduction far less effective." } },
      { tag: "calc", q: { ar: "توفير 80 م³/يوم وكلفة الماء 3 جنيهات. القيمة الشهرية؟", en: "A saving of 80 m³/day at a water cost of 3 EGP. Monthly value?" }, a: { ar: "80 × 30 × 3 = 7,200 جنيه شهريًا، أي نحو 87,600 في السنة.", en: "80 × 30 × 3 = 7,200 EGP a month, about 87,600 a year." } },
      { tag: "calc", q: { ar: "كلفة برنامج 400 ألف وعائده السنوي 160 ألفًا. مدة الاسترداد؟", en: "A programme costs 400 thousand and returns 160 thousand a year. Payback?" }, a: { ar: "400 ÷ 160 = 2.5 سنة. إن كانت الكلفة متكررة كل سنة فالعائد الصافي هو الفرق لا العائد كله.", en: "400 ÷ 160 = 2.5 years. If the cost recurs every year, the net return is the difference, not the whole return." } },
      { tag: "calc", q: { ar: "ميزان: داخل 900، مفوتر 600، مرخّص 30، ظاهرة 40. الفواقد لكل وصلة لـ1,000 وصلة؟", en: "Balance: input 900, billed 600, authorised 30, apparent 40, with 1,000 connections. Losses per connection?" }, a: { ar: "الحقيقية = 900 − 600 − 30 − 40 = 230 م³/يوم، ولكل وصلة 0.23 م³ أي 230 لترًا.", en: "Real = 900 − 600 − 30 − 40 = 230 m³/day, and per connection 0.23 m³, that is 230 litres." } },
      { tag: "field", q: { ar: "متى تقيس التدفق الليلي ولماذا؟", en: "When do you measure night flow, and why?" }, a: { ar: "بين الثانية والرابعة صباحًا حين يقل الاستهلاك إلى أدنى حد، فتكون معظم القراءة تسربًا. تُكرر في ليلتين على الأقل، ويُطرح الاستهلاك الليلي المقدر للمشتركين.", en: "Between two and four in the morning when use is lowest, so most of the reading is leakage. It is repeated on at least two nights, and estimated customer night use is subtracted." } },
      { tag: "field", q: { ar: "ما أول ما تفحصه إن كان الميزان لا يُغلق؟", en: "What do you check first when the balance does not close?" }, a: { ar: "فترة القراءة: هل الداخل والمفوتر لنفس الأيام. ثم عدادات معطلة أو مقروءة بالتقدير، ثم بند منسي كخزان يفيض أو وصلة غير مسجلة. الفروق الكبيرة غالبًا في التاريخ لا في الفيزياء.", en: "The reading period: are input and billed for the same days. Then dead or estimated meters, then a forgotten item such as an overflowing tank or an unrecorded connection. Large gaps are usually in dates, not physics." } },
      { tag: "field", q: { ar: "كيف تتحقق من أن العداد يقيس أقل من الحقيقة؟", en: "How do you verify that a meter under-reads?" }, a: { ar: "بعينة تُختبر على معيار، وبمقارنة استهلاك مشتركين متشابهين، وبعدّاد مرجعي على مدخل فرعي. النتيجة تُعمَّم كنسبة على مجموعة، لا على مشترك واحد، وتُكتب طريقة التقدير.", en: "With a sample tested against a standard, by comparing similar customers, and with a reference meter on a sub-inlet. The result is applied as a percentage to a group, not to one customer, and the estimation method is written down." } },
      { tag: "concept", q: { ar: "لماذا لا يكون صفر تسرب هدفًا؟", en: "Why is zero leakage not a target?" }, a: { ar: "لأن كلفة إيجاد وإصلاح أصغر التسريبات تزيد على قيمة الماء الموفَّر، ولأن الإصلاح نفسه يستهلك مواد وفريقًا. المستوى الاقتصادي هو حيث تتساوى الكلفة مع القيمة، ويُذكر بصراحة في الخطة.", en: "Because finding and fixing the smallest leaks costs more than the water is worth, and repair itself consumes materials and crews. The economic level is where cost meets value, and it is stated plainly in the plan." } },
      { tag: "concept", q: { ar: "ما فائدة منطقة معزولة واحدة في شبكة كبيرة؟", en: "What is the use of one metered area in a large network?" }, a: { ar: "تعطي رقمًا يمكن التحقق منه، ثم تُقارن بالمناطق الأخرى. البرنامج الذي يبدأ بشبكة كاملة لا يعرف أين المشكلة، والذي يبدأ بمنطقة يعرف، ثم يوسّع ما نجح.", en: "It gives a number that can be checked, then compared with other areas. A programme starting on the whole network does not know where the problem is; one starting on an area does, and then scales what worked." } },
      { tag: "decision", q: { ar: "من يقرر حد الخدمة الأدنى عند خفض الضغط؟", en: "Who sets the minimum service level under a pressure cut?" }, a: { ar: "الجهة مع جهة التنظيم، ويُقاس عند أطراف الشبكة وأعلى الطوابق. المهندس يقترح الرقم ويبين أثره على التسرب، ولا يقرر بدلًا عن الجهة ما يتحمله المشتركون.", en: "The utility with the regulator, measured at the network's ends and upper floors. The engineer proposes the figure and shows its effect on leakage, and does not decide for the utility what customers will bear." } },
      { tag: "decision", q: { ar: "لماذا تُموَّل قدرة الإصلاح قبل الكشف؟", en: "Why fund repair capacity before detection?" }, a: { ar: "لأن التسريب المكتشف وغير المُغلق يبقى يعمل. الكشف بلا إصلاح يستهلك الميزانية ويُنتج تقارير لا ماءً. أيام الإغلاق هي المؤشر الذي يربط الاثنين.", en: "Because a leak found and not closed keeps running. Detection without repair spends the budget and produces reports instead of water. Days-to-close is the indicator that ties the two together." } },
      { tag: "decision", q: { ar: "متى ترفض برنامج فواقد مقترحًا؟", en: "When do you refuse a proposed loss programme?" }, a: { ar: "حين يقوم على نسبة مئوية بلا ميزان، أو حين يخفض الضغط بلا حد خدمة مقيس، أو حين يعد بماء لا يمكن إصلاحه فعليًا، أو حين تكون أرقامه من جدول لا من قياس. الرفض يُكتب مع بديل.", en: "When it rests on a percentage with no balance, when it cuts pressure with no measured service floor, when it promises water that cannot actually be recovered, or when its figures come from a table rather than a measurement. The refusal is written with an alternative." } },
      { tag: "concept", q: { ar: "كيف يتصل هذا الموضوع بمحطات المعالجة؟", en: "How does this connect to treatment plants?" }, a: { ar: "كل متر مكعب مفقود في الشبكة دُفع ثمن معالجته وضخه. تقليل الفقد يقلل الطلب على المحطة والطاقة، وقد يؤجل توسعة مكلفة. لهذا يُحسب الفقد بكلفة الإنتاج لا بسعر البيع.", en: "Every cubic metre lost in the network was paid for in treatment and pumping. Cutting loss lowers plant load and energy, and can defer a costly expansion. That is why loss is valued at production cost, not at the selling price." } },
      { tag: "field", q: { ar: "ما الذي يجعل قراءة المدخل غير موثوقة؟", en: "What makes an inlet reading unreliable?" }, a: { ar: "عداد خارج نطاق تصرفه، أو قريب من انحناءة أو مضخة، أو غير معاير منذ سنوات، أو مقروء يدويًا بفترات غير منتظمة. أي واحد من هذه يجعل الميزان كله مشكوكًا فيه، ويُصلح قبل الحساب.", en: "A meter outside its flow range, close to a bend or a pump, uncalibrated for years, or read by hand at irregular intervals. Any one of these makes the whole balance doubtful, and is fixed before the arithmetic." } }
    ],
    related: ["dw-network", "dw-ops", "dw-tanks", "dw-quality"]
  };
})();
