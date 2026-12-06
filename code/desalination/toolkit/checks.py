# -*- coding: utf-8 -*-
from checks_v5 import V5
try:
    from checks_v4 import V4
except ImportError:
    V4 = []
CHECKS = V5 + V4
