# videos/ — تجميع ملفات html للرندر

البرانش ده مستودع تجميع مؤقت: كل وكيل بيدفع فيه ملفات `videos/<series>-e<N>.html`
اللي عنده، عشان نعرف كام حلقة اتألفت فعلًا وكام لأ.

## الاسم

`videos/<series>-e<N>.html` — نفس الاسم اللي في `majra-platform/tools/video/videos/`.
مثال: `videos/hy-s1-e1.html`.

## الدفع

```sh
git clone --depth 1 -b render-consolidation https://github.com/fareedperfumes-eg/rafid.git rafid-html
cd rafid-html
mkdir -p videos
cp /path/to/videos/<series>-e*.html videos/
git add videos
git commit -m "html: <series> (<N> ملف)"
git pull --no-rebase --no-edit origin render-consolidation
git push origin HEAD:render-consolidation
```

- `git pull --no-rebase` قبل الدفع عشان لو وكيل تاني دفع قبلك.
- ادفع ملفاتك بس. متمسحش ملف حد تاني.
- متعملش rebase ومتعملش force.
