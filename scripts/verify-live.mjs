#!/usr/bin/env node
// Opens the deployed GitHub Pages site, records every failed request, and screenshots
// the real pages served from the live URL.
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const BASE = "https://fareedperfumes-eg.github.io/majra-platform";
const OUT = "/downloads/majra-live-shots";
mkdirSync(OUT, { recursive: true });

const failures = [];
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

await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await settle();
const fontUsed = await page.evaluate(() => {
  const el = document.querySelector("h1");
  return { family: getComputedStyle(el).fontFamily, loaded: document.fonts.check('700 24px Cairo') };
});
console.log("font:", JSON.stringify(fontUsed));
await page.screenshot({ path: `${OUT}/live-01-home.png` });

await page.goto(`${BASE}/calculators/`, { waitUntil: "networkidle0" });
await settle();
await setInput("#manning-b", "4");
await setInput("#manning-z", "2");
await setInput("#manning-y", "1.5");
await setInput("#manning-n", "0.022");
await setInput("#manning-S", "0.0012");
await settle();
const results = await page.evaluate(() =>
  Array.from(document.querySelectorAll("dl, .num")).slice(0, 0).map((n) => n.textContent),
);
await page.screenshot({ path: `${OUT}/live-02-calculator.png` });

await page.goto(`${BASE}/lessons/manning-equation/`, { waitUntil: "networkidle0" });
await settle();
await page.screenshot({ path: `${OUT}/live-03-lesson.png` });
await page.click("#lesson-tab-solve");
await settle();
await page.screenshot({ path: `${OUT}/live-04-lesson-solve.png` });

await page.goto(`${BASE}/library/`, { waitUntil: "networkidle0" });
await settle();
await page.screenshot({ path: `${OUT}/live-05-library.png` });

const mobile = await browser.newPage();
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true });
await mobile.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await mobile.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 500));
await mobile.screenshot({ path: `${OUT}/live-06-mobile.png` });

await browser.close();
console.log("FAILURES:", failures.length);
for (const f of failures) console.log("  ", f);
