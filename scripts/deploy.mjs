#!/usr/bin/env node
/**
 * npm run deploy — المسار الوحيد للنشر.
 *
 * يبني الموقع بـ basePath=/rafid ثم يدفع الناتج كامل إلى فرع gh-pages في نفس
 * المستودع (rafid)، وهو الفرع الذي يخدمه GitHub Pages. لا خطوة بشرية بعدها.
 *
 * المطلوب: متغير بيئة GITHUB_TOKEN بصلاحية repo على المستودع.
 *   GITHUB_TOKEN=... npm run deploy
 *
 * ملاحظة: كل صفحة قديمة من موقع rafid القديم تفضل شغالة — إما بتحويل لمسارها
 * الجديد، أو بنسخة أرشيف تحت /rafid/archive/ (تُنسخ آليًا من ملفات المستودع).
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_PATH = "/rafid";
const OWNER_REPO = process.env.GH_REPO || "fareedperfumes-eg/rafid";
const OUT = path.join(ROOT, "out");
const DEPLOY = path.join(ROOT, ".deploy");

/** الصفحات القديمة اللي ليها مقابل في التصميم الجديد. الباقي بيتحول للأرشيف. */
const NEW_EQUIVALENT = {
  "curriculum.html": "/curriculum/",
  "curriculum-levels.html": "/curriculum/",
  "curriculum-maps.html": "/curriculum/",
  "curriculum-paths.html": "/curriculum/",
  "curriculum-release.html": "/curriculum/",
  "curriculum-review.html": "/curriculum/",
  "curriculum-series.html": "/curriculum/",
  "curriculum-standard.html": "/curriculum/",
  "curriculum-state.html": "/curriculum/",
  "tracks.html": "/curriculum/",
  "track.html": "/curriculum/",
  "level.html": "/curriculum/",
  "series.html": "/curriculum/",
  "courses.html": "/curriculum/",
  "approach.html": "/curriculum/",
  "library.html": "/library/",
  "shelf.html": "/library/",
  "references.html": "/library/",
  "reference.html": "/library/",
  "bank.html": "/library/",
  "bank-source.html": "/library/",
  "lab.html": "/calculators/",
  "calc.html": "/calculators/",
  "start.html": "/lessons/manning-equation/",
};

/** مجلدات الموقع القديم اللي بتتنسخ كما هي جوه /archive. */
const LEGACY_DIRS = ["assets", "data", "library", "sims", "design"];
/** مسارات إضافية بتحول للحاسبة. */
const EXTRA_REDIRECTS = { calc: "/calculators/" };

const run = (cmd, opts = {}) => execSync(cmd, { stdio: "inherit", cwd: ROOT, ...opts });

function stub(target) {
  const url = `${BASE_PATH}${target}`;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>مَجْرَى — انتقال</title>
<meta http-equiv="refresh" content="0; url=${url}">
<link rel="canonical" href="${url}">
<script>location.replace(${JSON.stringify(url)}+location.hash);</script>
</head><body style="font-family:system-ui;background:#F1F6F8;color:#263746;padding:2rem;text-align:center">
<p>الصفحة دي اتنقلت. لو ما اتنقلتش لوحدها: <a href="${url}">اضغط هنا</a>.</p></body></html>`;
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  fs.cpSync(from, to, { recursive: true });
}

console.log(`\n▸ 1/4 بناء الموقع (basePath ${BASE_PATH})`);
if (process.env.SKIP_BUILD === "1") {
  console.log("  تخطي البناء — استخدام out/ الموجودة (SKIP_BUILD=1)");
} else {
  run(`npx next build`, { env: { ...process.env, NEXT_PUBLIC_BASE_PATH: BASE_PATH } });
}
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error("البناء لم ينتج out/index.html");

console.log("▸ 2/4 تجهيز مجلد النشر (البناء + الأرشيف + التحويلات)");
fs.rmSync(DEPLOY, { recursive: true, force: true });
fs.cpSync(OUT, DEPLOY, { recursive: true });

const archive = path.join(DEPLOY, "archive");
fs.mkdirSync(archive, { recursive: true });
for (const dir of LEGACY_DIRS) copyDir(path.join(ROOT, dir), path.join(archive, dir));

const legacyPages = fs
  .readdirSync(ROOT)
  .filter((f) => f.endsWith(".html") && fs.statSync(path.join(ROOT, f)).isFile())
  .sort();

for (const page of legacyPages) {
  if (page === "index.html") {
    fs.copyFileSync(path.join(ROOT, page), path.join(archive, "legacy-home.html"));
    continue;
  }
  fs.copyFileSync(path.join(ROOT, page), path.join(archive, page));
  const target = NEW_EQUIVALENT[page] || `/archive/${page}`;
  fs.writeFileSync(path.join(DEPLOY, page), stub(target));
  const stem = page.replace(/\.html$/, "");
  const isNewRoute = fs.existsSync(path.join(OUT, stem, "index.html"));
  if (!isNewRoute) {
    fs.mkdirSync(path.join(DEPLOY, stem), { recursive: true });
    fs.writeFileSync(path.join(DEPLOY, stem, "index.html"), stub(target));
  }
}

for (const [stem, target] of Object.entries(EXTRA_REDIRECTS)) {
  if (fs.existsSync(path.join(OUT, stem, "index.html"))) continue;
  fs.mkdirSync(path.join(DEPLOY, stem), { recursive: true });
  fs.writeFileSync(path.join(DEPLOY, stem, "index.html"), stub(target));
}

fs.writeFileSync(path.join(DEPLOY, ".nojekyll"), "");

console.log("▸ 3/4 عمل كوميت للناتج");
const stamp = new Date().toISOString();
run(`git init -q`, { cwd: DEPLOY });
run(`git checkout -q -b gh-pages`, { cwd: DEPLOY });
run(`git add -A`, { cwd: DEPLOY });
run(
  `git -c user.name="majra-deploy" -c user.email="deploy@majra.local" commit -q -m "deploy ${stamp}"`,
  { cwd: DEPLOY },
);

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!token) {
  console.error(
    "\n✗ مفيش GITHUB_TOKEN. الناتج جاهز في .deploy وانتظر الدفع:\n" +
      `  git -C .deploy push --force https://x-access-token:<TOKEN>@github.com/${OWNER_REPO}.git gh-pages\n`,
  );
  process.exit(1);
}

console.log("▸ 4/4 دفع gh-pages");
run(`git push --force -q https://x-access-token:${token}@github.com/${OWNER_REPO}.git gh-pages`, {
  cwd: DEPLOY,
});
console.log(`\n✓ اتنشر. افتح https://fareedperfumes-eg.github.io${BASE_PATH}/ بعد دقيقة تقريبًا.`);
