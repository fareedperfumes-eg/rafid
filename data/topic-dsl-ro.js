/* ==========================================================================
   Topic content: dsl-ro — reverse osmosis: recovery, pressure and energy.
   Written for this platform. Three levels. Arithmetic shown in full.
   ========================================================================== */
(function () {
  "use strict";
  window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};

  window.TOPIC_CONTENT["dsl-ro"] = {
    id: "dsl-ro",
    track: "desalination",
    title: { ar: "التناضح العكسي: الاسترجاع والضغط والطاقة", en: "Reverse osmosis: recovery, pressure and energy" },
    summary: {
      ar: "الغشاء يمرر الماء لا الملح، لكنه يحتاج ضغطًا يتجاوز الضغط الأسموزي للماء المركز. من هنا تُحسب الاسترجاع والطاقة وحجم الرجيع، وهي ثلاثة أرقام تُدفع مرة واحدة في التصميم.",
      en: "The membrane passes water and not salt, but it needs pressure above the osmotic pressure of the concentrate. From that come recovery, energy and brine volume, three numbers paid for once in the design."
    },
    minutes: 32,
    levels: [
      /* ================================================================== L1 */
      {
        n: 1,
        kind: "understand",
        goal: {
          ar: "تفهم لماذا يحتاج التناضح العكسي ضغطًا، وكيف يرفع الاسترجاع التركيز والضغط والطاقة، وأين يقف الترسيب سدًا أمام الطموح.",
          en: "Understand why reverse osmosis needs pressure, how recovery raises concentration, pressure and energy, and where scaling blocks ambition."
        },
        lesson: {
          intro: {
            ar: "لو وضعت ماءً مالحًا وماءً عذبًا على جانبي غشاء، انتقل العذب إلى المالح. هذا هو التناضح الطبيعي. لعكسه تحتاج ضغطًا أكبر من الضغط الذي دفعه، وكل رقم في هذه الوحدة يُشتق من هذه الجملة.",
            en: "Put salt water and fresh water on either side of a membrane and the fresh water moves to the salt side. That is natural osmosis. To reverse it you need a pressure greater than the one that drove it, and every number in this unit is derived from that sentence."
          },
          blocks: [
            { t: "h", ar: "١. الضغط الأسموزي", en: "1. Osmotic pressure" },
            { t: "formula", lines: [
              "π = i · c · R · T",
              "π ≈ 0.85 bar per gram per litre of NaCl at 25 °C"
            ], cap: { ar: "i عدد الأيونات (2 لملح الطعام)، وc التركيز بالمول، وR ثابت الغازات، وT الحرارة المطلقة. ماء البحر 35 جرامًا في اللتر يعطي نحو 30 بارًا.", en: "i is the ion count (2 for common salt), c the concentration in moles, R the gas constant and T absolute temperature. Seawater at 35 grams per litre gives about 30 bar." } },
            { t: "p", ar: "الضغط المطلوب ليس الضغط الأسموزي للماء الداخل، بل للماء المركز الخارج من الغشاء، لأنه الأكثر ملوحة، ويُضاف إليه ضغط دفع صافٍ يكفي لتمرير الماء. لذلك يرتفع الضغط مع الاسترجاع: كلما أخذت ماءً عذبًا أكثر من نفس التغذية، زاد تركيز الباقي.", en: "The required pressure is not the osmotic pressure of the feed but of the concentrate leaving the membrane, which is saltier, plus a net driving pressure enough to push water through. That is why pressure rises with recovery: the more permeate you take from the same feed, the more concentrated what remains." },
            { t: "h", ar: "٢. الاسترجاع وعامل التركيز", en: "2. Recovery and the concentration factor" },
            { t: "formula", lines: [
              "r = Qp / Qf",
              "CF = 1 / (1 − r)",
              "Qf · Cf = Qp · Cp + Qc · Cc"
            ], cap: { ar: "r الاسترجاع، Qp الماء المنتج، Qf التغذية، Qc الرجيع. معادلة الكتلة هي التي تتحقق بها الحسابات.", en: "r is recovery, Qp the permeate, Qf the feed, Qc the concentrate. The mass balance is what the arithmetic is checked against." } },
            { t: "p", ar: "عند استرجاع 45% يصبح عامل التركيز 1.82، أي أن الرجيع أكثر ملوحة من التغذية بنحو 82%. عند 75% يصبح 4.0. هذا الرقم هو ما يحدد الضغط، والطاقة، وخطر الترسيب، وليس الاسترجاع وحده.", en: "At 45% recovery the concentration factor is 1.82, so the concentrate is about 82% saltier than the feed. At 75% it is 4.0. That number sets the pressure, the energy and the scaling risk, not recovery on its own." },
            { t: "h", ar: "٣. الترسيب هو الحد الحقيقي", en: "3. Scaling is the real limit" },
            { t: "p", ar: "كلما ارتفع التركيز اقتربت أملاح قليلة الذوبان من التشبع: كربونات الكالسيوم، وكبريتات الكالسيوم، والسيليكا. عند التشبع تترسب على الغشاء وتسدّه، ويلزم لذلك معالجة أولية وتشتيت للترسيب وحدّ أقصى للاسترجاع. الحد الأقصى ليس رقمًا عامًا: يُحسب من تحليل الماء نفسه ومن مواصفات الغشاء.", en: "As concentration rises, sparingly soluble salts approach saturation: calcium carbonate, calcium sulphate and silica. At saturation they deposit on the membrane and block it, which is why pretreatment, antiscalant and a maximum recovery are needed. That maximum is not a general number: it comes from the water analysis and the membrane specification." },
            { t: "h", ar: "٤. الطاقة", en: "4. Energy" },
            { t: "formula", lines: [
              "Power (kW) = Q (m³/h) × P (bar) ÷ 36",
              "SEC = (Qf · P − η · Qc · P) ÷ (36 · Qp)"
            ], cap: { ar: "المعادلة الثانية تفترض استرجاع طاقة من الرجيع بكفاءة η. بدون استرجاع تُحذف الحد الثاني.", en: "The second line assumes energy recovery from the concentrate at efficiency η. Without recovery the second term is dropped." } },
            { t: "p", ar: "استرجاع الطاقة من الرجيع هو ما خفّض كلفة التحلية أكثر من أي تحسين آخر في الغشاء: الرجيع يخرج بضغط قريب من ضغط التغذية، وضغطه طاقة مدفوعة. وحدة بلا استرجاع طاقة تستهلك ضعف ما تستهلكه وحدة بها، لنفس الماء ونفس الغشاء.", en: "Energy recovery from the concentrate cut desalination cost more than any membrane improvement: the concentrate leaves at close to the feed pressure, and that pressure is paid-for energy. A unit without recovery uses about twice what a unit with it uses, for the same water and the same membrane." },
            { t: "h", ar: "٥. الغشاء لا يفعل كل شيء", en: "5. The membrane does not do everything" },
            { t: "ul", items: [
              { ar: "الملح لا يُحجز كله: نسبة صغيرة تمر، فالماء المنتج يحتاج قياسًا لا افتراضًا.", en: "Not all salt is rejected: a small fraction passes, so the permeate is measured, not assumed." },
              { ar: "الحرارة ترفع التمرير وترفع مرور الملح معه، فيتغير الأداء بين الشتاء والصيف.", en: "Temperature raises flux and salt passage with it, so performance shifts between winter and summer." },
              { ar: "الماء المنتج ماء مقطّر تقريبًا: يحتاج تثبيتًا وإضافة أملاح قبل الشبكة، وإلا تآكلت المواسير.", en: "The permeate is nearly distilled water: it needs stabilisation and minerals before the network, or pipes corrode." },
              { ar: "الرجيع ماء مالح مركّز: تصريفه قرار بيئي وتكلفة، لا مخرج جانبي.", en: "The concentrate is concentrated brine: disposing of it is an environmental decision and a cost, not a side outlet." }
            ] },
            { t: "callout", kind: "warn", title: { ar: "الرقم الذي يُسأل عنه دائمًا", en: "The number always asked for" }, ar: "«كم كيلوواط ساعة للمتر المكعب؟» لا معنى له بلا ثلاثة أرقام معه: الاسترجاع، وملوحة التغذية، وهل يوجد استرجاع طاقة. الرقم وحده يُقارن بأرقام لا تُقارن.", en: "\"How many kilowatt hours per cubic metre?\" means nothing without three numbers beside it: the recovery, the feed salinity, and whether energy is recovered. On its own it gets compared with numbers that are not comparable." },
            { t: "callout", kind: "", title: { ar: "ما يُكتب في مذكرة التصميم", en: "What goes in the design note" }, ar: "ملوحة التغذية وحرارتها، والاسترجاع وعامل التركيز، وضغط التشغيل وضغط الدفع الصافي، ونسبة الحجز وملوحة المنتج، والطاقة النوعية مع ذكر وجود استرجاع الطاقة وكفاءته، وحجم الرجيع وطريقة تصريفه، والحد الذي فرضه الترسيب ومصدره.", en: "Feed salinity and temperature, recovery and concentration factor, operating pressure and net driving pressure, rejection and permeate salinity, specific energy with the presence and efficiency of energy recovery, concentrate volume and its disposal route, and the scaling limit with its source." }
          ]
        },
        map: {
          root: { ar: "التناضح العكسي", en: "Reverse osmosis" },
          branches: [
            { label: { ar: "الضغط", en: "Pressure" }, children: [
              { ar: "π أسموزي", en: "osmotic π" },
              { ar: "ضغط دفع صافٍ", en: "net driving pressure" },
              { ar: "ضغط التشغيل", en: "operating pressure" }
            ] },
            { label: { ar: "الاسترجاع", en: "Recovery" }, children: [
              { ar: "r = Qp/Qf", en: "r = Qp/Qf" },
              { ar: "CF = 1/(1−r)", en: "CF = 1/(1−r)" },
              { ar: "حجم الرجيع", en: "brine volume" }
            ] },
            { label: { ar: "الطاقة", en: "Energy" }, children: [
              { ar: "قدرة المضخة", en: "pump power" },
              { ar: "استرجاع الطاقة", en: "energy recovery" },
              { ar: "kWh/m³", en: "kWh/m³" }
            ] },
            { label: { ar: "الحدود", en: "Limits" }, children: [
              { ar: "تشبع وترسيب", en: "saturation and scaling" },
              { ar: "حرارة", en: "temperature" },
              { ar: "تصريف الرجيع", en: "brine disposal" }
            ] }
          ]
        },
        quiz: [
          {
            q: { ar: "ما الذي يحدد الضغط المطلوب؟", en: "What sets the required pressure?" },
            options: [
              { ar: "الضغط الأسموزي للتغذية", en: "the feed's osmotic pressure" },
              { ar: "الضغط الأسموزي للماء المركز", en: "the concentrate's osmotic pressure" },
              { ar: "ضغط الشبكة بعد المحطة", en: "the network pressure after the plant" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "الغشاء يواجه الماء الأكثر ملوحة عند مخرجه، فالضغط يُحسب عليه مضافًا إليه ضغط الدفع الصافي.", en: "The membrane faces its saltiest water at the outlet, so pressure is set on that plus the net driving pressure." }
          },
          {
            q: { ar: "ما عامل التركيز عند استرجاع 50%؟", en: "What is the concentration factor at 50% recovery?" },
            options: [{ ar: "1.5", en: "1.5" }, { ar: "2.0", en: "2.0" }, { ar: "3.0", en: "3.0" }],
            answer: 1, tag: "calc",
            explain: { ar: "1 ÷ (1 − 0.5) = 2.0، أي أن الرجيع ضعف ملوحة التغذية.", en: "1 ÷ (1 − 0.5) = 2.0, so the concentrate is twice the feed salinity." }
          },
          {
            q: { ar: "استرجاع 40% وتغذية 100 م³/ساعة. ما حجم الرجيع؟", en: "40% recovery on 100 m³/h feed. What is the concentrate flow?" },
            options: [{ ar: "40 م³/ساعة", en: "40 m³/h" }, { ar: "60 م³/ساعة", en: "60 m³/h" }, { ar: "140 م³/ساعة", en: "140 m³/h" }],
            answer: 1, tag: "calc",
            explain: { ar: "المنتج 40، والرجيع 100 − 40 = 60 م³/ساعة.", en: "Permeate is 40, concentrate is 100 − 40 = 60 m³/h." }
          },
          {
            q: { ar: "ما الذي يحدّ الاسترجاع عمليًا؟", en: "What limits recovery in practice?" },
            options: [
              { ar: "قوة المضخة", en: "pump strength" },
              { ar: "تشبع الأملاح قليلة الذوبان وترسبها", en: "saturation and deposition of sparingly soluble salts" },
              { ar: "حجم خزان المنتج", en: "product tank size" }
            ],
            answer: 1, tag: "concept",
            explain: { ar: "الضغط يمكن زيادته، لكن الترسيب يسد الغشاء. الحد يُحسب من تحليل الماء ومواصفات الغشاء.", en: "Pressure can be raised, but scaling blocks the membrane. The limit comes from the water analysis and the membrane specification." }
          },
          {
            q: { ar: "ماذا يفعل استرجاع الطاقة من الرجيع؟", en: "What does energy recovery from the concentrate do?" },
            options: [
              { ar: "يخفض الطاقة النوعية بلا تغيير الماء المنتج", en: "it lowers specific energy without changing the permeate" },
              { ar: "يزيد الاسترجاع", en: "it raises recovery" },
              { ar: "يحسّن ملوحة المنتج", en: "it improves permeate salinity" }
            ],
            answer: 0, tag: "concept",
            explain: { ar: "الرجيع يخرج بضغط عالٍ، واستعادة هذا الضغط تخفض الطاقة المطلوبة لنفس الإنتاج.", en: "The concentrate leaves at high pressure, and recovering that pressure cuts the energy needed for the same output." }
          },
          {
            q: { ar: "لماذا يحتاج الماء المنتج تثبيتًا قبل الشبكة؟", en: "Why does the permeate need stabilisation before the network?" },
            options: [
              { ar: "لأنه مالح جدًا", en: "because it is too salty" },
              { ar: "لأنه قليل الأملاح فيتآكل المواسير", en: "because it is mineral-poor and corrodes pipes" },
              { ar: "لأن لونه غير مقبول", en: "because its colour is unacceptable" }
            ],
            answer: 1, tag: "field",
            explain: { ar: "الماء شبه المقطّر يهاجم المعدن والخرسانة. يُضاف كالسيوم وقلوية ويُضبط الرقم الهيدروجيني قبل الضخ.", en: "Near-distilled water attacks metal and concrete. Calcium and alkalinity are added and pH is set before pumping." }
          }
        ]
      },
      /* ================================================================== L2 */
      {
        n: 2,
        kind: "compute",
        goal: {
          ar: "تحسب ملوحة الرجيع والضغط المطلوب والطاقة النوعية لوحدة تناضح عكسي، وتتحقق من الحساب بميزان الكتلة.",
          en: "Compute concentrate salinity, required pressure and specific energy for an RO unit, and check the arithmetic against the mass balance."
        },
        lesson: {
          intro: {
            ar: "أربعة أرقام تدخل: التغذية وملوحتها، والاسترجاع، ونسبة الحجز، وضغط الدفع الصافي. كل ما بعدها نتائج، وأي خطأ في الاسترجاع يمضي إلى الضغط والطاقة والرجيع معًا.",
            en: "Four numbers go in: feed flow and salinity, recovery, rejection and net driving pressure. Everything after that is a result, and an error in recovery travels into pressure, energy and brine together."
          },
          blocks: [
            { t: "h", ar: "١. ترتيب العمل", en: "1. The order of work" },
            { t: "ol", items: [
              { ar: "احسب المنتج والرجيع من التغذية والاسترجاع.", en: "Compute permeate and concentrate from feed and recovery." },
              { ar: "احسب ملوحة المنتج من نسبة الحجز.", en: "Compute permeate salinity from rejection." },
              { ar: "أغلق ميزان الكتلة لتحصل على ملوحة الرجيع.", en: "Close the mass balance to get concentrate salinity." },
              { ar: "احسب الضغط الأسموزي للرجيع، ثم أضف ضغط الدفع الصافي.", en: "Compute the concentrate's osmotic pressure, then add the net driving pressure." },
              { ar: "احسب القدرة ثم الطاقة النوعية، مع استرجاع الطاقة وبدونه.", en: "Compute power then specific energy, with and without energy recovery." },
              { ar: "تحقق: هل الطاقة النوعية معقولة لوحدة مياه مالحة بهذا الاسترجاع؟", en: "Check: is the specific energy plausible for a saline-water unit at this recovery?" }
            ] },
            { t: "h", ar: "٢. ميزان الكتلة هو الفحص", en: "2. The mass balance is the check" },
            { t: "p", ar: "ملوحة الرجيع ليست ضرب الملوحة في عامل التركيز فقط، بل حاصل قسمة كتلة الملح المتبقية على حجم الرجيع. الفرق بين الطريقتين صغير عند الحجز العالي، لكن كتابة المعادلة كاملة تكشف خطأ الاسترجاع فورًا، لأن الكتلة لا تكذب.", en: "Concentrate salinity is not simply feed salinity times the concentration factor; it is the remaining salt mass divided by the concentrate volume. The gap between the two methods is small at high rejection, but writing the full equation catches a recovery error immediately, because mass does not lie." },
            { t: "h", ar: "٣. الطاقة مع الاسترجاع وبدونه", en: "3. Energy with and without recovery" },
            { t: "p", ar: "احسب الرقمين دائمًا. الفرق بينهما هو ما يبرر كلفة وحدة استرجاع الطاقة أو ينفيها، وهو فرق كبير: في مثال هذه الوحدة ينزل الرقم من 4.25 إلى 2.03 كيلوواط ساعة للمتر المكعب، أي أن نصف الطاقة كان يذهب في الرجيع.", en: "Always compute both numbers. The gap is what justifies the cost of an energy recovery device or rules it out, and it is large: in this unit's example the figure drops from 4.25 to 2.03 kWh per cubic metre, meaning half the energy was leaving with the concentrate." },
            { t: "callout", kind: "warn", title: { ar: "الطاقة النوعية بلا سياق", en: "Specific energy without context" }, ar: "2 كيلوواط ساعة للمتر المكعب ليست إنجازًا ولا إخفاقًا بذاتها. تُقارن بوحدة أخرى عند نفس الملوحة ونفس الاسترجاع ونفس نوع استرجاع الطاقة. تغيير أي واحد منها يجعل المقارنة باطلة.", en: "2 kWh per cubic metre is neither an achievement nor a failure on its own. It is compared with another unit at the same salinity, the same recovery and the same type of energy recovery. Changing any one makes the comparison void." }
          ]
        },
        example: {
          title: { ar: "وحدة 100 متر مكعب في الساعة: من التغذية إلى الطاقة", en: "A 100 m³/h unit: from feed to energy" },
          lead: {
            ar: "وحدة تناضح عكسي على ماء مالح بملوحة 35 جرامًا في اللتر، وتغذية 100 متر مكعب في الساعة، واسترجاع 45%، ونسبة حجز 99.5%، وضغط دفع صافٍ 15 بارًا، واسترجاع طاقة بكفاءة 95%. الملوحة والحرارة من تحليل ماء الموقع، والباقي مواصفات الوحدة.",
            en: "An RO unit on 35 g/L saline water, 100 m³/h feed, 45% recovery, 99.5% rejection, 15 bar net driving pressure, and energy recovery at 95% efficiency. Salinity and temperature come from the site's water analysis; the rest are unit specifications."
          },
          given: [
            { k: { ar: "التغذية Qf", en: "Feed Qf" }, v: "100 m³/h" },
            { k: { ar: "ملوحة التغذية Cf", en: "Feed salinity Cf" }, v: "35,000 mg/L" },
            { k: { ar: "الاسترجاع r", en: "Recovery r" }, v: "45%" },
            { k: { ar: "نسبة الحجز", en: "Rejection" }, v: "99.5%" },
            { k: { ar: "ضغط الدفع الصافي", en: "Net driving pressure" }, v: "15 bar" },
            { k: { ar: "كفاءة استرجاع الطاقة", en: "Energy recovery efficiency" }, v: "95%" }
          ],
          steps: [
            { h: { ar: "الخطوة 1: المنتج والرجيع", en: "Step 1: permeate and concentrate" }, calc: [
              "Qp = 100 × 0.45 = 45 m³/h",
              "Qc = 100 − 45 = 55 m³/h"
            ] },
            { h: { ar: "الخطوة 2: ملوحة المنتج", en: "Step 2: permeate salinity" }, calc: [
              "Cp = 35,000 × (1 − 0.995) = 175 mg/L"
            ] },
            { h: { ar: "الخطوة 3: ميزان الكتلة", en: "Step 3: the mass balance" }, calc: [
              "Cc = (100 × 35,000 − 45 × 175) ÷ 55",
              "Cc = (3,500,000 − 7,875) ÷ 55 = 63,493 mg/L"
            ], note: { ar: "عامل التركيز 1.818 يعطي 63,636، والفرق 143 ملليجرامًا في اللتر فقط. الطريقتان متقاربتان هنا، وميزان الكتلة هو الذي يُكتب.", en: "The concentration factor 1.818 gives 63,636, a difference of only 143 mg/L. The two methods agree here, and the mass balance is the one written down." } },
            { h: { ar: "الخطوة 4: الضغط الأسموزي للرجيع", en: "Step 4: concentrate osmotic pressure" }, calc: [
              "π = 2 × (63.493 ÷ 58.44) × 0.08314 × 298",
              "π = 53.8 bar"
            ] },
            { h: { ar: "الخطوة 5: ضغط التشغيل", en: "Step 5: operating pressure" }, calc: [
              "P = 53.8 + 15 = 68.8 bar ≈ 69 bar"
            ] },
            { h: { ar: "الخطوة 6: الطاقة بدون استرجاع", en: "Step 6: energy without recovery" }, calc: [
              "Power = 100 × 69 ÷ 36 = 191.7 kW",
              "SEC = 191.7 ÷ 45 = 4.26 kWh/m³"
            ] },
            { h: { ar: "الخطوة 7: الطاقة مع الاسترجاع", en: "Step 7: energy with recovery" }, calc: [
              "Recovered = 55 × 69 × 0.95 ÷ 36 = 100.1 kW",
              "Net = 191.7 − 100.1 = 91.6 kW",
              "SEC = 91.6 ÷ 45 = 2.04 kWh/m³"
            ] }
          ],
          sensitivity: {
            title: { ar: "الخطوة 8: الحساسية", en: "Step 8: sensitivity" },
            head: [{ ar: "الحالة", en: "Case" }, { ar: "الضغط (بار)", en: "Pressure (bar)" }, { ar: "kWh/m³ مع الاسترجاع", en: "kWh/m³ with recovery" }, { ar: "الرجيع (م³/س)", en: "Brine (m³/h)" }],
            rows: [
              [{ ar: "الأساس 45%", en: "Base 45%" }, "68.8", "2.04", "55"],
              [{ ar: "استرجاع 40%", en: "Recovery 40%" }, "64.4", "1.92", "60"],
              [{ ar: "استرجاع 35%", en: "Recovery 35%" }, "60.6", "1.84", "65"],
              [{ ar: "بلا استرجاع طاقة", en: "No energy recovery" }, "68.8", "4.26", "55"],
              [{ ar: "ملوحة التغذية 42 جم/ل", en: "Feed 42 g/L" }, "64.0", "1.90", "55"]
            ]
          },
          verdict: {
            ar: "<strong>النتيجة:</strong> الوحدة تنتج 45 مترًا مكعبًا في الساعة، ورجيعها 55 مترًا مكعبًا بملوحة 63,493 ملليجرامًا في اللتر، وتحتاج 69 بارًا. الطاقة النوعية 2.04 كيلوواط ساعة للمتر المكعب مع استرجاع الطاقة، و4.26 بدونه، أي أن الاسترجاع يوفّر نصف الطاقة. الحساسية تقول إن خفض الاسترجاع إلى 35% يخفض الطاقة إلى 1.84 لكنه يرفع الرجيع إلى 65 مترًا مكعبًا في الساعة، وأن ملوحة التغذية الأعلى ترفع الضغط والطاقة معًا. لا يوجد «أفضل استرجاع» بلا كلفة تصريف الرجيع وكلفة الطاقة في القرار نفسه.",
            en: "<strong>The result:</strong> the unit makes 45 m³/h with 55 m³/h of concentrate at 63,493 mg/L and needs 69 bar. Specific energy is 2.04 kWh per cubic metre with recovery and 4.26 without, so recovery saves half the energy. The sensitivity says dropping recovery to 35% lowers energy to 1.84 but raises the concentrate to 65 m³/h, and a saltier feed raises both pressure and energy. There is no \"best recovery\" without the brine disposal cost and the energy cost in the same decision."
          }
        },
        exam: {
          intro: null,
          questions: [
            {
              q: { ar: "منتج 30 وتغذية 120. ما الاسترجاع؟", en: "Permeate 30 and feed 120. What is the recovery?" },
              options: [{ ar: "25%", en: "25%" }, { ar: "40%", en: "40%" }, { ar: "20%", en: "20%" }, { ar: "75%", en: "75%" }],
              answer: 0,
              explain: { ar: "30 ÷ 120 = 0.25.", en: "30 ÷ 120 = 0.25." }
            },
            {
              q: { ar: "تغذية 100 م³/ساعة بملوحة 30 جرامًا في اللتر، منتج 40، وملوحة المنتج 150 ملليجرامًا. ملوحة الرجيع:", en: "Feed 100 m³/h at 30 g/L, permeate 40, permeate salinity 150 mg/L. Concentrate salinity:" },
              options: [{ ar: "49.9 جرامًا في اللتر", en: "49.9 g/L" }, { ar: "45 جرامًا في اللتر", en: "45 g/L" }, { ar: "60 جرامًا في اللتر", en: "60 g/L" }, { ar: "36 جرامًا في اللتر", en: "36 g/L" }],
              answer: 0,
              explain: { ar: "(100×30 − 40×0.150) ÷ 60 = (3,000 − 6) ÷ 60 = 49.9 جرامًا في اللتر.", en: "(100×30 − 40×0.150) ÷ 60 = (3,000 − 6) ÷ 60 = 49.9 g/L." }
            },
            {
              q: { ar: "ما الضغط الأسموزي لمحلول 40 جرامًا في اللتر من كلوريد الصوديوم عند 25 درجة؟", en: "What is the osmotic pressure of a 40 g/L sodium chloride solution at 25 °C?" },
              options: [{ ar: "نحو 34 بارًا", en: "about 34 bar" }, { ar: "نحو 20 بارًا", en: "about 20 bar" }, { ar: "نحو 60 بارًا", en: "about 60 bar" }, { ar: "نحو 8 بارات", en: "about 8 bar" }],
              answer: 0,
              explain: { ar: "π = 2 × (40 ÷ 58.44) × 0.08314 × 298 = 33.9 بارًا، أي نحو 0.85 بار لكل جرام في اللتر.", en: "π = 2 × (40 ÷ 58.44) × 0.08314 × 298 = 33.9 bar, about 0.85 bar per gram per litre." }
            },
            {
              q: { ar: "ضغط أسموزي للرجيع 50 بارًا وضغط الدفع الصافي 15. ضغط التشغيل التقريبي:", en: "Concentrate osmotic pressure 50 bar and net driving pressure 15. Approximate operating pressure:" },
              options: [{ ar: "65 بارًا", en: "65 bar" }, { ar: "35 بارًا", en: "35 bar" }, { ar: "50 بارًا", en: "50 bar" }, { ar: "80 بارًا", en: "80 bar" }],
              answer: 0,
              explain: { ar: "50 + 15 = 65 بارًا.", en: "50 + 15 = 65 bar." }
            },
            {
              q: { ar: "تغذية 100 م³/ساعة عند 65 بارًا، منتج 40، بلا استرجاع طاقة. الطاقة النوعية:", en: "Feed 100 m³/h at 65 bar, permeate 40, no energy recovery. Specific energy:" },
              options: [{ ar: "4.51 kWh/m³", en: "4.51 kWh/m³" }, { ar: "1.81 kWh/m³", en: "1.81 kWh/m³" }, { ar: "2.26 kWh/m³", en: "2.26 kWh/m³" }, { ar: "6.50 kWh/m³", en: "6.50 kWh/m³" }],
              answer: 0,
              explain: { ar: "القدرة = 100 × 65 ÷ 36 = 180.6 كيلوواط، والطاقة النوعية = 180.6 ÷ 40 = 4.51.", en: "Power = 100 × 65 ÷ 36 = 180.6 kW, and specific energy = 180.6 ÷ 40 = 4.51." }
            },
            {
              q: { ar: "ما الذي يفعله رفع الاسترجاع بالرجيع؟", en: "What does raising recovery do to the concentrate?" },
              options: [{ ar: "يقل حجمه وتزيد ملوحته", en: "less volume, more salinity" }, { ar: "يزيد حجمه وتقل ملوحته", en: "more volume, less salinity" }, { ar: "لا يغيّر شيئًا", en: "nothing changes" }, { ar: "يقل حجمه وتقل ملوحته", en: "less volume, less salinity" }],
              answer: 0,
              explain: { ar: "الرجيع أقل حجمًا لأن جزءًا أكبر صار منتجًا، وأكثر ملوحة لأن نفس كتلة الملح بقيت في ماء أقل.", en: "Less volume because more became permeate, and saltier because the same salt mass stays in less water." }
            },
            {
              q: { ar: "ملوحة تغذية 40,000 ونسبة حجز 99.5%. ملوحة المنتج:", en: "Feed 40,000 mg/L at 99.5% rejection. Permeate salinity:" },
              options: [{ ar: "200 mg/L", en: "200 mg/L" }, { ar: "2,000 mg/L", en: "2,000 mg/L" }, { ar: "40 mg/L", en: "40 mg/L" }, { ar: "500 mg/L", en: "500 mg/L" }],
              answer: 0,
              explain: { ar: "40,000 × 0.005 = 200 ملليجرامًا في اللتر.", en: "40,000 × 0.005 = 200 mg/L." }
            },
            {
              q: { ar: "لماذا ترتفع الطاقة النوعية مع الاسترجاع العالي رغم قلة التغذية؟", en: "Why does specific energy rise with high recovery despite less feed?" },
              options: [
                { ar: "لأن الرجيع أكثر ملوحة فيرتفع الضغط المطلوب", en: "because the concentrate is saltier and the pressure higher" },
                { ar: "لأن الغشاء يصبح أسمك", en: "because the membrane thickens" },
                { ar: "لأن المضخة تعمل أبطأ", en: "because the pump runs slower" },
                { ar: "لأن الحرارة تنخفض", en: "because the temperature falls" }
              ],
              answer: 0,
              explain: { ar: "الضغط يتبع الضغط الأسموزي للرجيع، وكل رفع في الضغط يُدفع لكل متر مكعب منتج.", en: "Pressure follows the concentrate's osmotic pressure, and every increase is paid on every cubic metre produced." }
            },
            {
              q: { ar: "ما الذي يجعل مقارنة الطاقة النوعية بين وحدتين غير صحيحة؟", en: "What makes a specific-energy comparison between two units invalid?" },
              options: [
                { ar: "اختلاف الملوحة أو الاسترجاع أو وجود استرجاع الطاقة", en: "different salinity, recovery or energy recovery" },
                { ar: "اختلاف حجم الخزان", en: "different tank size" },
                { ar: "اختلاف لون الأنابيب", en: "different pipe colour" },
                { ar: "اختلاف عدد العاملين", en: "different staff count" }
              ],
              answer: 0,
              explain: { ar: "الرقم بلا هذه الثلاثة لا يُقارن. الوحدة التي تستهلك أقل قد تعمل على ماء أقل ملوحة أو باسترجاع أعلى.", en: "Without those three the number is not comparable. The lower-consuming unit may be running on less salty water or at higher recovery." }
            },
            {
              q: { ar: "ما أول ما تفعله إذا ارتفع ضغط التشغيل تدريجيًا على نفس التغذية؟", en: "What do you do first when operating pressure creeps up on the same feed?" },
              options: [
                { ar: "أفحص الترسيب والتلوث ودرجة الحرارة قبل زيادة الضغط", en: "check scaling, fouling and temperature before raising pressure" },
                { ar: "أرفع الضغط حتى يعود الإنتاج", en: "raise pressure until output returns" },
                { ar: "أغيّر الغشاء فورًا", en: "replace the membrane at once" },
                { ar: "أخفض الاسترجاع بلا قياس", en: "lower recovery without measuring" }
              ],
              answer: 0,
              explain: { ar: "ارتفاع الضغط عند ثبات التغذية علامة انسداد أو تغير حرارة، ورفع الضغط يخفي السبب ويزيد الترسيب. التشخيص قبل العلاج.", en: "Rising pressure at constant feed signals blockage or a temperature change; raising pressure hides the cause and worsens scaling. Diagnose before treating." }
            }
          ]
        }
      },
      /* ================================================================== L3 */
      {
        n: 3,
        kind: "decide",
        goal: {
          ar: "تختار استرجاعًا لوحدة قائمة بمقارنة الطاقة وتصريف الرجيع معًا، وتحدد السعر الذي ينقلب عنده القرار.",
          en: "Choose a recovery for an existing unit by comparing energy and brine disposal together, and state the price at which the decision flips."
        },
        lesson: {
          intro: {
            ar: "الاسترجاع الأعلى يعني ماءً أكثر من نفس التغذية، ورجيعًا أقل، وضغطًا أعلى، وطاقة أكثر لكل متر مكعب. الأربعة معًا هم القرار، وأي مقارنة بأحدهم وحده مضللة.",
            en: "Higher recovery means more water from the same feed, less concentrate, higher pressure and more energy per cubic metre. The four together are the decision, and comparing on one of them misleads."
          },
          blocks: [
            { t: "h", ar: "١. ما يشتريه كل خيار", en: "1. What each option buys" },
            { t: "p", ar: "رفع الاسترجاع من 40% إلى 45% يقلل التغذية المطلوبة لكل متر مكعب منتج، ويقلل حجم الرجيع المراد تصريفه، مقابل ضغط أعلى وطاقة أعلى. الخيار لا يُحسم بالطاقة وحدها ولا بحجم الرجيع وحده، بل بمجموع الكلفتين.", en: "Raising recovery from 40% to 45% cuts the feed needed per cubic metre produced and cuts the concentrate to be disposed of, at the price of higher pressure and more energy. The choice is settled neither by energy alone nor by brine volume alone, but by the sum of the two costs." },
            { t: "h", ar: "٢. سعر التصريف يحدد الجواب", en: "2. The disposal price decides it" },
            { t: "p", ar: "الفرق بين خيارين يمكن تلخيصه في سعر واحد: عند أي كلفة لتصريف المتر المكعب يتساوى الخياران. هذا الرقم هو أنفع ما يُكتب في المذكرة، لأنه يجعل القرار صالحًا حتى يتغير السعر، ويعرف القارئ متى يُعاد النظر فيه.", en: "The gap between two options reduces to a single price: at what cost per cubic metre of disposal do they break even. That figure is the most useful line in the note, because it keeps the decision valid until the price moves, and tells the reader when to revisit it." },
            { t: "h", ar: "٣. الترسيب لا يظهر في الجدول", en: "3. Scaling does not appear in the table" },
            { t: "p", ar: "كل رفع للاسترجاع يرفع عامل التركيز ويقرب الأملاح من التشبع. كلفة هذا لا تظهر في جدول الطاقة: تنظيف أكثر، وعمر غشاء أقصر، واحتمال توقف. لذلك يُكتب حد الترسيب بجانب القرار، ويُقاس التشغيل بعده لا يُفترض.", en: "Every rise in recovery raises the concentration factor and brings salts closer to saturation. That cost is absent from the energy table: more cleaning, shorter membrane life, a chance of stoppage. So the scaling limit is written beside the decision, and operation after it is measured, not assumed." },
            { t: "h", ar: "٤. ما يُقاس شهريًا", en: "4. What is measured monthly" },
            { t: "ul", items: [
              { ar: "الضغط المعياري: الضغط مقسومًا على التدفق عند حرارة مرجعية، وارتفاعه يعني تلوثًا أو ترسيبًا.", en: "Normalised pressure: pressure divided by flow at a reference temperature; a rise means fouling or scaling." },
              { ar: "الطاقة النوعية الفعلية مقابل المحسوبة، والفرق تفسيره.", en: "Actual against computed specific energy, with the gap explained." },
              { ar: "ملوحة المنتج، وارتفاعها يعني تدهور الغشاء أو زيادة المرور.", en: "Permeate salinity; a rise means membrane degradation or increased passage." },
              { ar: "حجم الرجيع الفعلي وكلفة تصريفه الحقيقية.", en: "Actual concentrate volume and the real disposal cost." }
            ] },
            { t: "callout", kind: "warn", title: { ar: "الرقم الذي يُنسى", en: "The number that gets forgotten" }, ar: "كثير من المقارنات تحسب الطاقة ولا تحسب تصريف الرجيع، ثم تُفاجأ المحطة بأن كلفة التصريف أكبر من كلفة الطاقة. اكتب كلفة التصريف في نفس الجدول، ولو كانت مقدّرة بمدى.", en: "Many comparisons cost the energy and forget the brine, and the plant then discovers the disposal cost exceeds the energy cost. Put disposal in the same table, even as an estimated range." }
          ]
        },
        decision: {
          title: { ar: "قرار: أي استرجاع لوحدة تنتج 40 مترًا مكعبًا في الساعة؟", en: "Decision: which recovery for a unit producing 40 m³/h?" },
          scenario: {
            ar: "وحدة قائمة على ماء بملوحة 35 جرامًا في اللتر، مطلوب منها 40 مترًا مكعبًا في الساعة من المنتج. نسبة الحجز 99.5%، وضغط الدفع الصافي 15 بارًا، وكفاءة استرجاع الطاقة 95%. أمامك ثلاثة استرجاعات: 35% و40% و45%. سعر الطاقة 1.5 جنيه للكيلوواط ساعة، وكلفة تصريف الرجيع 0.5 جنيه للمتر المكعب، وكلاهما قيمة توضيحية للتمرين تُستبدل بكلفة الجهة. جهة البيئة تطلب أقل حجم رجيع ممكن، ومسؤول الطاقة يطلب أقل فاتورة، ومورد الأغشية يحذر من الترسيب فوق 45%.",
            en: "An existing unit on 35 g/L water must deliver 40 m³/h of permeate. Rejection is 99.5%, net driving pressure 15 bar and energy recovery efficiency 95%. Three recoveries are on the table: 35%, 40% and 45%. Energy costs 1.5 EGP per kWh and concentrate disposal 0.5 EGP per cubic metre, both illustrative exercise values to be replaced by the utility's own costs. The environmental authority asks for the smallest possible brine volume, the energy officer for the smallest bill, and the membrane supplier warns about scaling above 45%."
          },
          roles: [
            { ar: "مدير المحطة: يوازن الإنتاج والتشغيل والصيانة.", en: "Plant manager: balances output, operation and maintenance." },
            { ar: "مسؤول الطاقة: يحسب الفاتورة ويطلب أقل كيلوواط ساعة.", en: "Energy officer: computes the bill and asks for the lowest kWh." },
            { ar: "جهة البيئة: تحدد ما يُقبل من حجم الرجيع وملوحته.", en: "Environmental authority: sets what brine volume and salinity are acceptable." },
            { ar: "مورد الأغشية: يحدد حد الترسيب وضمان الغشاء.", en: "Membrane supplier: states the scaling limit and the membrane warranty." },
            { ar: "المالك: يقرر بعد أن يرى الكلفة السنوية الكاملة.", en: "Owner: decides after seeing the full annual cost." }
          ],
          steps: [
            { ar: "ثبّت الطلب (40 م³/ساعة) واحسب التغذية والرجيع لكل استرجاع.", en: "Fix the demand (40 m³/h) and compute feed and concentrate for each recovery." },
            { ar: "احسب لكل استرجاع: عامل التركيز، وملوحة الرجيع، والضغط، والطاقة النوعية.", en: "For each recovery compute the concentration factor, concentrate salinity, pressure and specific energy." },
            { ar: "حوّل إلى كلفة سنوية: طاقة زائد تصريف رجيع، بنفس الأسعار للثلاثة.", en: "Convert to annual cost: energy plus brine disposal, at the same prices for all three." },
            { ar: "احسب سعر التصريف الذي يتساوى عنده الخياران المتجاوران.", en: "Compute the disposal price at which adjacent options break even." },
            { ar: "اكتب الحد الذي فرضه التورّد أو الترسيب، وما يُقاس شهريًا، وتاريخ المراجعة.", en: "Write the limit set by the supplier or by scaling, what is measured monthly, and the review date." }
          ],
          record: [
            { ar: "ملوحة التغذية وحرارتها ونسبة الحجز وضغط الدفع الصافي وكفاءة استرجاع الطاقة.", en: "Feed salinity and temperature, rejection, net driving pressure and energy recovery efficiency." },
            { ar: "لكل استرجاع: التغذية، الرجيع، عامل التركيز، الضغط، الطاقة النوعية.", en: "Per recovery: feed, concentrate, concentration factor, pressure, specific energy." },
            { ar: "الكلفة السنوية الكاملة وسعر التصريف الذي ينقلب عنده القرار.", en: "The full annual cost and the disposal price at which the decision flips." },
            { ar: "حد الترسيب ومصدره، وما يحدث إن تجاوزه التشغيل.", en: "The scaling limit and its source, and what happens if operation passes it." },
            { ar: "مؤشرات المتابعة الشهرية وتاريخ أول مراجعة.", en: "Monthly monitoring indicators and the first review date." }
          ],
          good: {
            ar: "الحساب على الطلب الثابت 40 مترًا مكعبًا في الساعة: عند 35% تكون التغذية 114.3 مترًا والرجيع 74.3، والطاقة النوعية 1.84، والفاتورة السنوية 966,540 جنيهًا للطاقة و325,371 للتصريف، أي 1,291,911. عند 40%: تغذية 100 ورجيع 60، وطاقة 1.92، والكلفة 1,010,163 و262,800، أي 1,272,963. عند 45%: تغذية 88.9 ورجيع 48.9، وطاقة 2.03، والكلفة 1,066,423 و214,133، أي 1,280,557. الأقل كلفة هو 40%، وليس أعلى استرجاع. وسعر الانقلاب بين 40% و45% هو 56,261 جنيهًا مقابل 97,333 مترًا مكعبًا من الرجيع، أي 0.58 جنيه للمتر المكعب: إن تجاوزت كلفة التصريف هذا الرقم صار 45% أفضل. القرار المقبول: التشغيل عند 40% الآن، مع قياس الضغط المعياري والطاقة النوعية وملوحة المنتج شهريًا، وإعادة النظر عند تغير سعر التصريف أو عند اقتراب عامل التركيز من حد الترسيب. القرار الضعيف: اختيار 45% لأن الرجيع أقل، أو 35% لأن الطاقة أقل، أو اختيار 45% ثم رفع الضغط باستمرار لعلاج ترسيب لم يُحسب.",
            en: "With demand fixed at 40 m³/h: at 35% the feed is 114.3 m³/h and concentrate 74.3, specific energy 1.84, and the annual bill 966,540 EGP for energy and 325,371 for disposal, so 1,291,911. At 40%: feed 100, concentrate 60, energy 1.92, cost 1,010,163 and 262,800, so 1,272,963. At 45%: feed 88.9, concentrate 48.9, energy 2.03, cost 1,066,423 and 214,133, so 1,280,557. The cheapest is 40%, not the highest recovery. The break-even disposal price between 40% and 45% is 56,261 EGP against 97,333 m³ of brine, that is 0.58 EGP per cubic metre: above that disposal cost, 45% wins. The sound decision: run at 40% now, measure normalised pressure, specific energy and permeate salinity monthly, and revisit when the disposal price changes or the concentration factor approaches the scaling limit. The weak decision: choosing 45% because there is less brine, or 35% because there is less energy, or choosing 45% and then raising pressure repeatedly to treat scaling that was never costed."
          }
        },
        interview: [
          {
            q: { ar: "لماذا لا يكون أعلى استرجاع هو الأفضل؟", en: "Why is the highest recovery not the best?" },
            a: { ar: "لأن كل نقطة استرجاع إضافية ترفع تركيز الرجيع وضغطه وطاقته، وتقرب الأملاح من التشبع. الجدول السنوي يكشف أن الأفضل عادة في الوسط، وسعر تصريف الرجيع هو ما يحرك الجواب يمينًا أو يسارًا.", en: "Because every extra point of recovery raises concentrate concentration, pressure and energy, and brings salts closer to saturation. The annual table usually puts the best in the middle, and the brine disposal price is what moves the answer either way." },
            hint: { ar: "الوسط عادة، والتصريف يحدد الاتجاه.", en: "Usually the middle; disposal sets the direction." }
          },
          {
            q: { ar: "كيف تحسب كلفة الترسيب وأنت لا تعرفها بدقة؟", en: "How do you cost scaling when you do not know it precisely?" },
            a: { ar: "لا أخترع رقمًا. أكتب حد الترسيب من مواصفات الغشاء وتحليل الماء، وأذكر أن كلفة الترسيب غير مسعّرة في الجدول، وأضع مؤشرًا يقيسها بعد التشغيل: الضغط المعياري وعدد التنظيفات في السنة. بعد سنة يصبح للكلفة رقم حقيقي يُضاف.", en: "I do not invent a number. I write the scaling limit from the membrane specification and the water analysis, state that its cost is not priced in the table, and set an indicator that measures it after commissioning: normalised pressure and cleanings per year. After a year the cost has a real number to add." },
            hint: { ar: "حد مكتوب، وكلفة غير مسعّرة، ومؤشر بعد التشغيل.", en: "A stated limit, an unpriced cost, an indicator after commissioning." }
          },
          {
            q: { ar: "مسؤول الطاقة يقول إن الاسترجاع الأعلى يخفض التغذية فيخفض الطاقة. أين الخطأ؟", en: "The energy officer says higher recovery cuts the feed and so cuts energy. Where is the error?" },
            a: { ar: "في الوحدة التي يقيسها: الطاقة النوعية تُحسب لكل متر مكعب منتج لا لكل متر مكعب تغذية. التغذية تقل، لكن الضغط يرتفع أكثر من انخفاض الحجم عند الاسترجاعات العالية، فترتفع الطاقة النوعية. الرقم الذي يهم هو للمتر المكعب المُنتَج.", en: "In the unit he is measuring: specific energy is per cubic metre produced, not per cubic metre fed. The feed does fall, but pressure rises more than the volume falls at high recovery, so specific energy rises. The number that matters is per cubic metre produced." },
            hint: { ar: "الوحدة: لكل متر مكعب منتج.", en: "The unit: per cubic metre produced." }
          },
          {
            q: { ar: "جهة البيئة تطلب أقل رجيع ممكن. ماذا تعرض عليها؟", en: "The environmental authority asks for the least brine possible. What do you put to them?" },
            a: { ar: "الجدول كاملًا: حجم الرجيع وملوحته عند كل استرجاع، والكلفة السنوية، وسعر الانقلاب. ثم أعرض خيارًا ثالثًا لا يظهر في الجدول عادة: تحسين المعالجة الأولية للسماح باسترجاع أعلى بأمان. الطلب البيئي مشروع، والحل ليس دائمًا اختيار أعلى استرجاع اليوم بلا معالجة.", en: "The whole table: brine volume and salinity at each recovery, the annual cost, and the break-even price. Then I put a third option that is usually missing: better pretreatment to allow higher recovery safely. The environmental ask is legitimate, and the answer is not always choosing the highest recovery today without pretreatment." },
            hint: { ar: "اعرض الجدول، ثم خيار المعالجة الأولية.", en: "Show the table, then the pretreatment option." }
          },
          {
            q: { ar: "ما أول ما تقيسه بعد أسبوع من التشغيل؟", en: "What do you measure first after a week of operation?" },
            a: { ar: "الضغط المعياري والتدفق وملوحة المنتج والحرارة، لأنها تكشف إن كان الغشاء يعمل كما وُعد. ثم الطاقة النوعية الفعلية مقابل المحسوبة. أي فرق كبير يعني افتراضًا خاطئًا في نسبة الحجز أو ضغط الدفع الصافي أو كفاءة استرجاع الطاقة، ويُصحح قبل أن يصبح عادة.", en: "Normalised pressure, flow, permeate salinity and temperature, because they show whether the membrane performs as promised. Then actual against computed specific energy. A large gap means a wrong assumption in rejection, net driving pressure or energy recovery efficiency, and it is corrected before it becomes habit." },
            hint: { ar: "الضغط المعياري والملوحة والحرارة.", en: "Normalised pressure, salinity, temperature." }
          }
        ]
      }
    ],
    bank: [
      { tag: "concept", q: { ar: "لماذا يحتاج التناضح العكسي ضغطًا؟", en: "Why does reverse osmosis need pressure?" }, a: { ar: "لأن الماء ينتقل طبيعيًا من الأقل ملوحة إلى الأكثر. لعكسه يجب تجاوز الضغط الأسموزي للماء المركز بضغط دفع صافٍ إضافي.", en: "Because water naturally moves from less salty to saltier. Reversing it means exceeding the concentrate's osmotic pressure with an additional net driving pressure." } },
      { tag: "concept", q: { ar: "ما الفرق بين نسبة الحجز وملوحة المنتج؟", en: "What separates rejection from permeate salinity?" }, a: { ar: "الحجز نسبة مئوية من ملوحة التغذية لا تمر، والمنتج هو الناتج بالملليجرام في اللتر. حجز 99.5% على تغذية 40,000 يعطي منتجًا 200.", en: "Rejection is the percentage of feed salinity that does not pass; permeate salinity is the result in mg/L. 99.5% rejection on a 40,000 feed gives 200." } },
      { tag: "calc", q: { ar: "تغذية 80 ومنتج 28. الاسترجاع؟", en: "Feed 80 and permeate 28. Recovery?" }, a: { ar: "28 ÷ 80 = 0.35، أي 35%.", en: "28 ÷ 80 = 0.35, that is 35%." } },
      { tag: "calc", q: { ar: "عامل التركيز عند استرجاع 60%؟", en: "Concentration factor at 60% recovery?" }, a: { ar: "1 ÷ 0.4 = 2.5، أي أن الرجيع أكثر ملوحة بنسبة 150%.", en: "1 ÷ 0.4 = 2.5, so the concentrate is 150% saltier." } },
      { tag: "calc", q: { ar: "كيف تحسب قدرة مضخة تغذية 120 م³/ساعة عند 65 بارًا؟", en: "How do you compute the power of a 120 m³/h feed pump at 65 bar?" }, a: { ar: "القدرة = Q × P ÷ 36 = 120 × 65 ÷ 36 = 216.7 كيلوواط، وهذا تقدير هيدروليكي بلا كفاءة المضخة.", en: "Power = Q × P ÷ 36 = 120 × 65 ÷ 36 = 216.7 kW, a hydraulic estimate without pump efficiency." } },
      { tag: "calc", q: { ar: "منتج 50 وتغذية 125 عند 60 بارًا مع استرجاع طاقة 90% من رجيع 75. الطاقة النوعية؟", en: "Permeate 50 from 125 feed at 60 bar with 90% energy recovery on 75 of concentrate. Specific energy?" }, a: { ar: "قدرة التغذية 125×60÷36 = 208.3، والمستعادة 75×60×0.9÷36 = 112.5، والصافي 95.8 كيلوواط، أي 1.92 كيلوواط ساعة للمتر المكعب.", en: "Feed power 125×60÷36 = 208.3, recovered 75×60×0.9÷36 = 112.5, net 95.8 kW, that is 1.92 kWh per cubic metre." } },
      { tag: "calc", q: { ar: "ما الضغط الأسموزي لماء بملوحة 25 جرامًا في اللتر؟", en: "What is the osmotic pressure of water at 25 g/L?" }, a: { ar: "نحو 0.85 × 25 = 21.2 بارًا بالتقريب، وبالحساب الكامل 21.2 بارًا.", en: "About 0.85 × 25 = 21.2 bar, and the full calculation gives 21.2 bar." } },
      { tag: "field", q: { ar: "كيف تعرف أن الغشاء بدأ يتلوث؟", en: "How do you know the membrane is fouling?" }, a: { ar: "بارتفاع الضغط المعياري عند نفس التدفق والحرارة، أو انخفاض التدفق عند نفس الضغط، أو ارتفاع ملوحة المنتج. الضغط الخام وحده لا يكفي لأن الحرارة تغيّره.", en: "By a rise in normalised pressure at the same flow and temperature, a fall in flow at the same pressure, or a rise in permeate salinity. Raw pressure alone is not enough because temperature moves it." } },
      { tag: "field", q: { ar: "ما أثر انخفاض حرارة التغذية في الشتاء؟", en: "What does colder feed water do in winter?" }, a: { ar: "يقل التدفق عبر الغشاء فيحتاج ضغطًا أعلى لنفس الإنتاج، وتقل نسبة مرور الملح قليلًا. لذلك تُقارن الأرقام عند حرارة مرجعية لا كما هي.", en: "Flux falls so more pressure is needed for the same output, and salt passage drops slightly. That is why figures are compared at a reference temperature rather than as read." } },
      { tag: "field", q: { ar: "ما الذي يجب قياسه في الرجيع قبل التصريف؟", en: "What must be measured in the concentrate before disposal?" }, a: { ar: "الحجم والملوحة والكثافة ودرجة الحرارة، وأي مواد كيميائية أُضيفت في المعالجة الأولية. التصريف بلا هذه الأرقام لا يمكن تقييمه بيئيًا ولا تسعيره.", en: "Volume, salinity, density and temperature, and any chemicals added in pretreatment. Disposal without those figures can be neither assessed environmentally nor priced." } },
      { tag: "concept", q: { ar: "لماذا لا يكفي غشاء واحد لكل ماء؟", en: "Why is one membrane not right for every water?" }, a: { ar: "لأن الأغشية تختلف في نسبة الحجز والضغط المسموح ومقاومة التلوث. ماء سطحي عكر يحتاج معالجة أولية وتصميمًا مختلفًا عن ماء بئر صافٍ، والغشاء يُختار للماء لا العكس.", en: "Because membranes differ in rejection, allowable pressure and fouling resistance. Turbid surface water needs different pretreatment and design from clear well water, and the membrane is chosen for the water, not the other way round." } },
      { tag: "concept", q: { ar: "ما الذي يفعله استرجاع الطاقة عمليًا؟", en: "What does energy recovery actually do?" }, a: { ar: "يأخذ ضغط الرجيع الخارج ويعيده إلى التغذية، فيخفض قدرة المضخة المطلوبة. الفرق بين وجوده وغيابه في وحدات المياه المالحة يقارب النصف.", en: "It takes the pressure of the outgoing concentrate and returns it to the feed, cutting the pump power needed. The difference between having it and not is close to half in saline-water units." } },
      { tag: "concept", q: { ar: "هل الماء المنتج جاهز للشبكة؟", en: "Is the permeate ready for the network?" }, a: { ar: "لا. هو قليل الأملاح جدًا ويهاجم المواسير والخرسانة. يحتاج إضافة كالسيوم وقلوية وضبط رقم هيدروجيني، وقد يحتاج خلطًا مع ماء آخر.", en: "No. It is very low in minerals and attacks pipes and concrete. It needs calcium and alkalinity addition, pH adjustment, and sometimes blending with other water." } },
      { tag: "decision", q: { ar: "من يقرر الاسترجاع؟", en: "Who decides the recovery?" }, a: { ar: "المالك بعد أن يرى الكلفة السنوية الكاملة والحد الذي يفرضه الترسيب. المصمم يعرض الجدول وسعر الانقلاب، ولا يختار بدلًا عنه خيارًا يبدو أرخص في الطاقة فقط.", en: "The owner, after seeing the full annual cost and the limit set by scaling. The designer presents the table and the break-even price, and does not choose for them an option that only looks cheaper on energy." } },
      { tag: "decision", q: { ar: "كيف تتعامل مع طلب بيئي بتقليل حجم الرجيع؟", en: "How do you handle an environmental request to cut brine volume?" }, a: { ar: "بجدول يبين الحجم والملوحة والكلفة عند كل استرجاع، ثم بخيار المعالجة الأولية الذي يسمح باسترجاع أعلى بأمان. الطلب مشروع، والرد يكون بأرقام لا برفض أو قبول.", en: "With a table showing volume, salinity and cost at each recovery, then with the pretreatment option that allows higher recovery safely. The request is legitimate, and the answer is numbers, not refusal or acceptance." } },
      { tag: "decision", q: { ar: "متى تعيد النظر في قرار الاسترجاع؟", en: "When do you revisit the recovery decision?" }, a: { ar: "عند تغير سعر الطاقة أو سعر التصريف، أو تغير ملوحة التغذية، أو تجاوز مؤشر الترسيب حدًا محددًا. القرار بلا تاريخ مراجعة يصبح عادة لا قرارًا.", en: "When the energy or disposal price changes, when feed salinity changes, or when the scaling indicator passes a stated limit. A decision with no review date becomes a habit, not a decision." } },
      { tag: "field", q: { ar: "ما أول ما تفحصه إذا ارتفعت ملوحة المنتج فجأة؟", en: "What do you check first when permeate salinity jumps?" }, a: { ar: "أفحص الأغشية والأختام أولًا: ختم تالف أو غشاء مثقوب يمرر ماءً مالحًا مباشرة. ثم الضغط والحرارة، ثم نسبة الحجز المحسوبة. الارتفاع المفاجئ عيب ميكانيكي عادة لا كيمياء.", en: "I check membranes and seals first: a failed seal or a perforated membrane passes salty water straight through. Then pressure and temperature, then the computed rejection. A sudden jump is usually mechanical, not chemical." } },
      { tag: "calc", q: { ar: "لماذا 36 في معادلة القدرة؟", en: "Why 36 in the power equation?" }, a: { ar: "تحويل وحدات: متر مكعب في الساعة مضروبًا في بار يعطي 100 كيلوجول في الساعة، أي 1/36 كيلوواط. الرقم ثابت لا يعتمد على النظام.", en: "Unit conversion: cubic metres an hour times bar gives 100 kilojoules an hour, that is 1/36 of a kilowatt. The constant is independent of the system." } }
    ],
    related: ["dsl-feed", "dsl-recovery", "dsl-energy", "dsl-compare"]
  };
})();
