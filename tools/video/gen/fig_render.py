# -*- coding: utf-8 -*-
"""fig_render.py — راسم الرسمات الموثّقة: `table` · `curve` · `bars`.

المشهد مابيشيلش داتا. بيشاور على `numbers[].id` في نفس الحلقة (شوف
SCHEMA-fig.md)، والراسم بيقرا الرقم من `numbers[]` ويرسمه، وبيطبع مرجعه
(`src` + `page`) جوه اللوحة نفسها. مفيش رقم بيتكتب بالإيد هنا.

الأنواع التلاتة:
  · `table` — عمود وصف وعمود قيمة، صف لكل رقم. بياخد أي رقم، حتى لو نص حر
    زي «من 3 إلى 4.5».
  · `bars`  — أعمدة أفقية بنسبة القيمة. بيحتاج ٢–٦ أرقام، كلهم رقم قابل
    للقياس، وكلهم بنفس الوحدة (الوحدة بتتقري من آخر قوس في `what`).
  · `curve` — خط بين النقاط بترتيب `ids`. بيحتاج ٣–٦ أرقام بنفس الشرطين.

الوحدة: لو الأرقام بوحدات مختلفة، `bars` و`curve` بيرفضوا. الرسم اللي بيقارن
قدم بمتر مش رسم، وده غلط بيتشاف بعين الراوي مش بيتلقط بحاكم.

الاتجاه: القارئ عربي، فالصفوف والأعمدة والمحور بيمشوا من اليمين للشمال —
أول رقم في `ids` على اليمين.

الاستخدام من build_ep:
    js = fig_js(fig, numbers, where)
وبيرجع كود JS جوه المشهد، بيتنفّذ في `draw(p)` بتاعه.
"""
import re

ISO = re.compile('[\u2066\u2067\u2068\u2069\u200e\u200f]')
# المساحة المتاحة: شمال الفاصل (x=975)، تحت الشريط العلوي، فوق سطر المصدر
# في الفوتر (y=872). الكارت بيتقاس على محتواه ويتوسّط رأسيًا جوه المساحة دي.
FX, FY, FW, FH = 150, 248, 780, 590
PAD = 26
VAL_COL = 150          # عرض عمود القيمة في الجدول
SRC_STRIP = 54          # شريط المرجع في آخر الكارت
TYPES = ('table', 'curve', 'bars', 'diagram')
# مقفول في الباس ده بقرار: bars/curve بيرسموا علاقة بين أرقام، والعلاقة قرار
# تحريري. الكود موجود ومتقفل، وبيتفتح بسطر واحد لما حد يختار الأرقام بإيده.
OPEN_TYPES = ('table',)
_NUM = re.compile(r'^-?\d+(?:\.\d+)?$')


def jsq(v):
    """تهريب نص جوه لترال JS — نفس قاعدة build_ep._jsq."""
    return (str(v if v is not None else '')
            .replace('\\', '\\\\').replace("'", "\\'")
            .replace('\n', ' ').replace('\r', ' '))


def clean(v):
    """قيمة الرقم للعرض: من غير عزل، ومن غير مسافات زيادة."""
    return ISO.sub('', str(v if v is not None else '')).strip()


def safe(s):
    """نص عربي آمن للحارس: علامة المقارنة تتلفّ في عزل، والكسر بمسافات يتلزق."""
    s = clean(s)
    s = re.sub(r'(\d)\s+/\s+(\d)', r'\1/\2', s)
    s = re.sub(r'([<>\u2264\u2265])', '\u2066\\1\u2069', s)
    return s


def number_of(v):
    """قيمة قابلة للرسم، أو None لو النص مش رقم واحد (زي «من 3 إلى 4.5»)."""
    s = clean(v).replace('\u066b', '.').replace('%', '').replace(',', '')
    return float(s) if _NUM.match(s) else None


def unit_of(what):
    """الوحدة = آخر قوس في الوصف («قدم مكعب على التانية») — فاضية لو مفيش."""
    m = re.findall(r'\(([^)]*)\)', str(what or ''))
    return m[-1].strip() if m else ''


def row_label(entry, labels, fallback=None):
    """نص الصف: من `fig.labels` لو الكاتب كتبه، وإلا `what` من numbers[].

    `what` موثّق بس طويل (٦٠–٨٠ حرف)، والجدول اللي فيه ٦ صفوف مش هيستحمل
    الأسطر دي. اللي بيكتب الـfig بيختصر الصف بكلمة أو اتنين، والأصل بيفضل
    في numbers[] زي ما هو.
    """
    key = str(entry.get('id') or '')
    v = (labels or {}).get(key)
    return clean(v) if str(v or '').strip() else clean(fallback if fallback is not None else entry.get('what'))


def trunc(s, n):
    s = clean(s)
    return s if len(s) <= n else s[:n - 1].rstrip() + '…'


def _source_line(entries):
    """«المصدر · <وثيقة> · ص <صفحات>» — صفحة واحدة لكل وثيقة، والسطر بيتقصّر
    عشان يفضل جوه اللوحة."""
    groups, order = {}, []
    for e in entries:
        src = clean(e.get('src'))
        page = clean(e.get('page'))
        if not src or not page:
            continue
        if src not in groups:
            groups[src] = []
            order.append(src)
        if page not in groups[src]:
            groups[src].append(page)
    if not order:
        return ''
    parts = ['%s · ص %s' % (trunc(src, 26), '، '.join(groups[src])) for src in order[:2]]
    return trunc('المصدر · ' + ' · '.join(parts), 62)


def _resolve(fig, numbers, where):
    """بيرجّع (النوع، [(id, entry)]) أو يرفع SystemExit برسالة واضحة."""
    t = fig.get('type')
    if t not in TYPES:
        raise SystemExit('%s — نوع fig «%s» مش من: %s' % (where, t, ' · '.join(TYPES)))
    if t == 'diagram':
        raise SystemExit('%s — diagram مش من الراسم ده (شغل تاني، شوف SCHEMA-fig.md)' % where)
    if t not in OPEN_TYPES:
        raise SystemExit('%s — النوع «%s» مقفول في الباس ده (%s بس)'
                         % (where, t, ' · '.join(OPEN_TYPES)))
    by_id = {}
    for n in numbers:
        if n.get('id'):
            by_id.setdefault(str(n['id']), n)
    picked = []
    for i in (fig.get('ids') or []):
        e = by_id.get(str(i))
        if e is None:
            raise SystemExit('%s — id «%s» مش موجود في numbers[]' % (where, i))
        picked.append((str(i), e))
    return t, picked


def _need_plottable(t, picked, where):
    """شروط bars/curve: ٢–٦ (و٣–٦ للمنحنى)، أرقام مقاسة، ووحدة واحدة."""
    n = len(picked)
    lo = 3 if t == 'curve' else 2
    if not lo <= n <= 6:
        raise SystemExit('%s — %s بياخد %d–٦ أرقام، والـids فيها %d' % (where, t, lo, n))
    vals = []
    for i, e in picked:
        v = number_of(e.get('v'))
        if v is None:
            raise SystemExit('%s — الرقم «%s» مش قيمة واحدة (%s) — يتحوّل لـtable'
                             % (where, i, clean(e.get('v'))))
        vals.append(v)
    units = {unit_of(e.get('what')) for _, e in picked}
    if len(units) != 1 or '' in units:
        raise SystemExit('%s — %s محتاج وحدة واحدة معروفة، والوحدات: %s'
                         % (where, t, ' · '.join(sorted(u or '(مفيش)' for u in units))))
    return vals


# --- المقاسات -----------------------------------------------------------------
def _table_row_h(n):
    return min(112.0, 470.0 / max(1, n))


def _table_block(n):
    return _table_row_h(n) * max(1, n) + 26


def _est(s, size):
    """عرض تقديري بالبكسل لنص عربي — ٠٫٥٢ من حجم الخط للحرف.
    تقدير متحفظ عن المقاس الحقيقي، فالسطر بيفضل جوه عموده."""
    return len(clean(s)) * size * 0.52


def _wrap_est(text, size, max_w, max_lines):
    """تقسيم لأسطر بعرض تقديري، وبـ«…» لو النص أطول من الأسطر المسموحة."""
    words = clean(text).split()
    lines, cur = [], ''
    for w in words:
        cand = (cur + ' ' + w).strip()
        if cur and _est(cand, size) > max_w:
            lines.append(cur)
            cur = w
            if len(lines) == max_lines:
                break
        else:
            cur = cand
    if cur and len(lines) < max_lines:
        lines.append(cur)
    if not lines:
        return ['']
    if len(' '.join(lines)) < len(clean(text)):
        lines[-1] = lines[-1].rstrip('، ').rstrip() + '…'
    return lines[:max_lines]


def _bar_item_h(n):
    return min(112.0, 456.0 / max(1, n))


def _bars_block(n):
    return _bar_item_h(n) * max(1, n) + 26


def _curve_block():
    return 430.0


def _src_js(entries):
    line = _source_line(entries)
    if not line:
        return []
    return ["   lbl('%s',%d,FY+FH-18,SOFT,18,a,'right');"
            % (jsq(safe(line)), FX + FW - PAD)]


# --- الأنواع -------------------------------------------------------------------
def _table_js(picked, labels=None):
    """صف لكل رقم: القيمة في عمود على الشمال، والوصف ملفوف على اليمين.

    الوصف في المحتوى الحقيقي طويل (٦٠–٨٠ حرف)، فالسطر الواحد كان بيزحف على
    عمود القيمة. هنا بيتقاس بعرض العمود وبيتلف سطرين، وبعدهم «…».
    """
    out = []
    n = len(picked)
    row_h = _table_row_h(n)
    lines_max = 3 if row_h >= 100 else (2 if row_h >= 74 else 1)
    # حجم الخط بيتحسب من ارتفاع الصف ومن عدد الأسطر، فالأسطر ما تخرجش عن صفها
    size = int(min(26, row_h * 0.9 / (1 + 1.3 * (lines_max - 1))))
    desc_w = FW - 2 * PAD - VAL_COL - 14
    top = 26.0
    for k, (i, e) in enumerate(picked):
        y0 = top + row_h * k
        lines = _wrap_est(row_label(e, labels), size, desc_w, lines_max)
        base = y0 + row_h * (0.34 if len(lines) >= 3 else (0.44 if len(lines) == 2 else 0.60))
        out.append("   lbl('%s',%d,FY+%.1f,GOLD,%d,a,'right');"
                   % (jsq(safe(clean(e.get('v')))), FX + PAD + VAL_COL, base, size + 3))
        for j, ln in enumerate(lines):
            out.append("   lbl('%s',%d,FY+%.1f,WH,%d,a,'right');"
                       % (jsq(safe(ln)), FX + FW - PAD, base + j * size * 1.3, size))
        if k:
            ly = y0 - row_h * 0.12
            out.append("   line2(%d,FY+%.1f,%d,FY+%.1f,'rgba(42,69,96,1)',2,a*0.7);"
                       % (FX + PAD, ly, FX + FW - PAD, ly))
    return out


def _bars_js(picked, vals):
    """أعمدة أفقية من اليمين للشمال: طول العمود نسبة القيمة."""
    out = []
    n = len(picked)
    mx = max(vals) or 1.0
    item_h = _bar_item_h(n)
    bar_h = min(28.0, item_h * 0.34)
    x_right = FX + FW - PAD
    span = FW - 2 * PAD - 90   # مساحة لرقم القيمة عند آخر عمود
    top = 26.0
    for k, ((i, e), v) in enumerate(zip(picked, vals)):
        y0 = top + item_h * k
        out.append("   lbl('%s',%d,FY+%.1f,WH,%d,a,'right');"
                   % (jsq(safe(trunc(e.get('what'), 44))), x_right, y0 + item_h * 0.30,
                      int(min(23, item_h * 0.30))))
        w = max(8.0, span * (v / mx))
        out.append("   rectFill(%.1f,FY+%.1f,%.1f,%.1f,'rgba(79,195,192,0.55)',TQ,a);"
                   % (x_right - w, y0 + item_h * 0.44, w, bar_h))
        out.append("   lbl('%s',%.1f,FY+%.1f,GOLD,%d,a,'right');"
                   % (jsq(safe(clean(e.get('v')))), x_right - w - 12,
                      y0 + item_h * 0.44 + bar_h * 0.74, int(min(24, item_h * 0.32))))
    return out


def _curve_js(picked, vals):
    """نقاط بترتيب ids: الأولى على اليمين (القارئ بيمشي من اليمين للشمال)."""
    out = []
    n = len(vals)
    lo, hi = min(vals), max(vals)
    rng = (hi - lo) or 1.0
    x_right, x_left = FX + FW - PAD - 40, FX + PAD + 100
    y_top, y_bot = 26.0 + 60, _curve_block() - 66
    step = (x_right - x_left) / (n - 1)
    pts = []
    for k, v in enumerate(vals):
        x = x_right - step * k
        y = y_bot - (y_bot - y_top) * ((v - lo) / rng)
        pts.append((x, y))
    out.append("   line2(%d,FY+%.0f,%d,FY+%.0f,'rgba(42,69,96,1)',2,a*0.85);"
               % (x_left - 24, y_bot, x_right + 24, y_bot))
    out.append("   line2(%d,FY+%.0f,%d,FY+%.0f,'rgba(42,69,96,1)',2,a*0.85);"
               % (x_right + 24, y_top - 16, x_right + 24, y_bot + 10))
    for k in range(n - 1):
        out.append("   line2(%.1f,FY+%.1f,%.1f,FY+%.1f,TQ,4,a);"
                   % (pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]))
    for k, ((i, e), v) in enumerate(zip(picked, vals)):
        x, y = pts[k]
        out.append("   rectFill(%.1f,FY+%.1f,14,14,GOLD,null,a);" % (x - 7, y - 7))
        # القيمة فوق النقطة، ومنزلقة لبرّه لو النقطة لازقة في المحور
        ly = y - 32 if y - 32 > y_top - 30 else y + 44
        out.append("   lbl('%s',%.1f,FY+%.1f,GOLD,22,a,'center');"
                   % (jsq(safe(clean(e.get('v')))), x, ly))
        out.append("   lbl('%d',%.1f,FY+%.0f,SOFT,20,a,'center');" % (k + 1, x, y_bot + 28))
    return out


def fig_js(fig, numbers, where='fig'):
    """كود JS لرسمة واحدة جوه المشهد. بيرفع SystemExit لو fig مش قابلة للرسم."""
    t, picked = _resolve(fig, numbers, where)
    labels = fig.get('labels') or {}
    if t == 'table':
        block, body = _table_block(len(picked)), _table_js(picked, labels)
    elif t == 'bars':
        vals = _need_plottable(t, picked, where)
        block, body = _bars_block(len(picked)), _bars_js(picked, vals)
    else:
        vals = _need_plottable(t, picked, where)
        block, body = _curve_block(), _curve_js(picked, vals)
    # الكارت بيتقاس على محتواه ويتوسّط رأسيًا — مفيش فراغ ميت
    fh = int(block + SRC_STRIP)
    fy = int(FY + max(0, (FH - fh) / 2))
    out = ["{const FX=%d,FY=%d,FW=%d,FH=%d;" % (FX, fy, FW, fh),
           "   card(FX,FY,FW,FH,a*0.9,'rgba(214,167,86,0.30)');"]
    out += body
    out += _src_js([e for _, e in picked])
    out.append("  }")
    return '\n'.join(out)
