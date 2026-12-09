# -*- coding: utf-8 -*-
"""واجهة قديمة لـ`build_ep` — المولّد الموحّد في `gen/build_ep.py`.

الملف ده مبقى فيه تنفيذ: كل حاجة بقت في مكان واحد، عشان أي تعديل في القالب أو في
المشاهد يتعمل مرة واحدة. سايبه لأن `gen/co_s1_e1.py` و`co_s1_e2.py` لسه
بيستوردوا `build_ep` منه.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from build_ep import (  # noqa: F401,E402
    build_ep,
    scene_body,
    series_label,
    row,
    WH,
    TQ,
    GOLD,
    SOFT,
)
