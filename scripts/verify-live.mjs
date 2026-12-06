#!/usr/bin/env node
// Opens the deployed site at /rafid, records every failed request, and screenshots
// the real pages served from the live URL.
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.VERIFY_BASE || "https://fareedperfumes-eg.github.io/rafid";
const OUT = process.env.VERIFY_OUT || "/downloads/rafid-shots";
mkdirSync(OUT, { recursive: true });

const failures = [];
const consoleErrors = [];
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 2 });
page.on("response", (r) => {
  if (r.status() >= 400) failures.push(`${r.status()} ${r.url()}`);
});
page.on("requestfailed", (r) => failures.push(`FAILED ${r.url()} ${r.failure()?.errorText}`));
page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200));
});

const settle = async () => {
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 600));
};
const setInput = async (selector, value) => {
  await page.$eval(selector, (el, v) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
};
const visit = async (path) => {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
  await settle();
};

await visit("/");
const fontUsed = await page.evaluate(() => {
  const el = document.querySelector("h1");
  return { family: getComputedStyle(el).fontFamily, loaded: document.fonts.check("700 24px Cairo") };
});
console.log("font:", JSON.stringify(fontUsed));
await page.screenshot({ path: `${OUT}/01-home.png` });

await visit("/tracks/");
await page.screenshot({ path: `${OUT}/02-tracks.png` });

await visit("/curriculum/");
await page.screenshot({ path: `${OUT}/03-curriculum.png` });
await page.screenshot({ path: `${OUT}/03b-curriculum-full.png`, fullPage: true });
const seriesCount = await page.evaluate(() => document.querySelectorAll("details").length);

await visit("/library/");
await page.screenshot({ path: `${OUT}/04-library.png` });

await visit("/calculators/");
await setInput("#manning-b", "4");
await setInput("#manning-z", "2");
await setInput("#manning-y", "1.5");
await setInput("#manning-n", "0.022");
await setInput("#manning-S", "0.0012");
await settle();
const calcText = await page.evaluate(() => document.body.innerText.match(/A\s*=?\s*[\d.]+|R\s*=?\s*[\d.]+|V\s*=?\s*[\d.]+|Q\s*=?\s*[\d.]+/g));
await page.screenshot({ path: `${OUT}/05-calculators.png` });

await visit("/lessons/manning-equation/");
await page.screenshot({ path: `${OUT}/06-lesson-read.png` });
await page.click("#lesson-tab-solve");
await settle();
await page.screenshot({ path: `${OUT}/07-lesson-solve.png` });

await visit("/lesson/manning-equation/");
const lessonAliasOk = await page.evaluate(() => document.body.innerText.includes("مانينج"));
await page.screenshot({ path: `${OUT}/08-lesson-alias.png` });

await visit("/about/");
await page.screenshot({ path: `${OUT}/09-about.png` });

// redirect من المسار القديم
await page.goto(`${BASE}/tracks.html`, { waitUntil: "networkidle0" });
await settle();
const redirectUrl = page.url();

// صفحة غير موجودة
const resp404 = await page.goto(`${BASE}/nope-not-a-page/`, { waitUntil: "domcontentloaded" });
const code404 = resp404.status();

const mobile = await browser.newPage();
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true });
await mobile.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await mobile.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 500));
await mobile.screenshot({ path: `${OUT}/10-mobile-home.png` });
await mobile.goto(`${BASE}/curriculum/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
await mobile.screenshot({ path: `${OUT}/11-mobile-curriculum.png` });

await browser.close();
console.log("series <details> on curriculum:", seriesCount);
console.log("calculator numbers:", JSON.stringify(calcText));
console.log("old /tracks.html landed on:", redirectUrl);
console.log("404 page status:", code404);
console.log("lesson alias ok:", lessonAliasOk);
console.log("console errors:", consoleErrors.length, JSON.stringify(consoleErrors.slice(0, 5)));
console.log("FAILURES:", failures.length);
for (const f of failures) console.log("  ", f);
