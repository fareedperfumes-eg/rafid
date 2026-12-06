/* assets/js/opt-shuffle.js — ترتيب الاختيارات في مكان واحد.
   المشكلة اللي الملف ده بيحلها: في البنك الإجابة الصح متخزنة أول اختيار في
   910 من 936 سؤال. أي واجهة بتعرض الاختيارات بترتيب التخزين بتخلي الطالب
   اللي يدوس الأول كل مرة ياخد 97%. الحل مش إعادة كتابة البيانات، الحل ترتيب
   عرض واحد بيتحسب من الـid: ثابت (نفس السؤال بيتعرض بنفس الترتيب في كل
   رسم)، ومتوازن (كل مكان للإجابة الصح بياخد نفس عدده في الورقة).
   مستخدم في: assets/js/exam.js، assets/js/pages-topic.js.
   الاستخدام:
     OPT.plan([{key:"a:1", a:0, n:3}, ...]) -> {"a:1": [2,0,1], ...}
     الترتيب الراجع هو ترتيب الخيارات المعروضة: order[pos] = فهرس الخيار في البيانات. */
(function () {
  function hash(s) {
    var h = 2166136261;
    s = String(s == null ? "" : s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function perm(n, seed) {
    var out = [], i;
    for (i = 0; i < n; i++) out.push(i);
    var r = rng(seed);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }
  /* plan: لكل مجموعة بنفس عدد الاختيارات، العناصر بتترتب بالـkey، والعنصر
     رقم i بياخد مكان الإجابة i % n. يعني التوزيع متساوي بالبناء، مش بالحظ. */
  function plan(entries) {
    var byLen = {}, out = {};
    (entries || []).forEach(function (e) {
      if (!e || !e.n || e.n < 2) return;
      (byLen[e.n] = byLen[e.n] || []).push(e);
    });
    Object.keys(byLen).forEach(function (n) {
      var len = +n;
      var list = byLen[n].slice().sort(function (x, y) { return x.key < y.key ? -1 : x.key > y.key ? 1 : 0; });
      list.forEach(function (e, i) {
        var o = perm(len, hash(e.key));
        if (typeof e.a === "number" && e.a >= 0 && e.a < len) {
          var target = i % len, pos = o.indexOf(e.a);
          if (pos !== target) { var t = o[target]; o[target] = o[pos]; o[pos] = t; }
        }
        out[e.key] = o;
      });
    });
    return out;
  }
  window.OPT = { hash: hash, rng: rng, perm: perm, plan: plan };
})();
