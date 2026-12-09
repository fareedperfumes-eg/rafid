# -*- coding: utf-8 -*-
"""واجهة قديمة لـ`build_ep` — المولّد الموحّد في `gen/build_ep.py`.

`gen/ep*.py` بتستورد `from build import *` وتستعمل الثوابت و`scene_body` وتنادي
`build(ep, M, S)`. كل ده بقى في `build_ep.py`، والملف ده بيعيد التصدير بس —
مفيش نسخة تانية من القالب أو من المساعدات هنا.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from build_ep import (  # noqa: F401,E402
    WH,
    TQ,
    GOLD,
    SOFT,
    build_ep,
    scene_body,
    series_label,
    row,
    win,
)


def build(ep, meta, scenes):
    """التوقيع القديم: حلقات ir-s1 بـ`e<N>` — بيمر على المولّد الموحّد."""
    return build_ep("ir-s1", ep, meta, scenes)
