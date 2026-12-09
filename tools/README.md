هذه نسخة المصدر الواحدة لأدوات قالب الرسم.

مواضعها في majra-platform:
  tools/layout.js          -> tools/video/layout.js
  tools/retrofit_layout.py -> tools/video/retrofit_layout.py
  tools/tpl_head.py        -> tools/video/gen/tpl_head.py
  tools/build_ep.py        -> tools/video/gen/build_ep.py

layout.js بيتحمّل من videos/*.html كـ ../layout.js، فلازم يكون في tools/video/.
