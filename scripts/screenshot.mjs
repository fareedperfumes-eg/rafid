#!/usr/bin/env node
// Drives the exported static site in headless Chrome and saves real screenshots.
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const OUT = "/downloads/majra-shots";
const BASE = process.env.SHOT_BASE || "http://127.0.0.1:4173";
mkdirSync(OUT, { recursive: true });

const setInput = async (page, selector, value) => {
  await page.$eval(
    selector,
    (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    },
    value,
  );
};

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 2 });

const settle = async () => {
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 450));
};

await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await settle();
await page.screenshot({ path: `${OUT}/01-home.png`, fullPage: true });
await page.screenshot({ path: `${OUT}/02-home-top.png` });

await page.goto(`${BASE}/calculators/`, { waitUntil: "networkidle0" });
await settle();
await setInput(page, "#manning-b", "4");
await setInput(page, "#manning-z", "2");
await setInput(page, "#manning-y", "1.5");
await setInput(page, "#manning-n", "0.022");
await setInput(page, "#manning-S", "0.0012");
await settle();
await page.screenshot({ path: `${OUT}/03-calculator-manning.png` });

await page.click("#tab-froude");
await settle();
await page.screenshot({ path: `${OUT}/04-calculator-froude.png` });

await page.goto(`${BASE}/lessons/manning-equation/`, { waitUntil: "networkidle0" });
await settle();
await page.screenshot({ path: `${OUT}/05-lesson-read.png` });
await page.evaluate(() => window.scrollTo(0, 780));
await settle();
await page.screenshot({ path: `${OUT}/06-lesson-equation.png` });

await page.evaluate(() => window.scrollTo(0, 0));
await page.click("#lesson-tab-solve");
await settle();
await page.screenshot({ path: `${OUT}/07-lesson-solve.png` });

await page.click("#lesson-tab-try");
await settle();
await page.evaluate(() => window.scrollTo(0, 520));
await settle();
await page.screenshot({ path: `${OUT}/08-lesson-try-3d.png` });

await page.goto(`${BASE}/library/`, { waitUntil: "networkidle0" });
await settle();
await page.screenshot({ path: `${OUT}/09-library.png`, fullPage: true });

await page.evaluate(() => window.localStorage.setItem("majra:theme", "dark"));
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await settle();
await page.screenshot({ path: `${OUT}/10-home-dark.png` });

const mobile = await browser.newPage();
await mobile.setViewport({ width: 414, height: 900, deviceScaleFactor: 2, isMobile: true });
await mobile.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await mobile.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 400));
await mobile.screenshot({ path: `${OUT}/11-home-mobile.png` });

await browser.close();
console.log("screenshots written to", OUT);
