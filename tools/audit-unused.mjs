#!/usr/bin/env node
/* Which scripts a page loads and never reads.
 *
 * Static name matching is not enough: a file can be referenced by a shared
 * bundle and still never run on that page (the bank index was doing that on
 * exams.html). This walks every page in a real browser, puts a getter on each
 * global the loaded files define, and counts the reads the page actually makes.
 * A file whose globals are read zero times is reported; a file read only after
 * an interaction is not, so anything reported should still be confirmed with a
 * click before it is deleted.
 *
 * Usage:  node tools/audit-unused.mjs [--json] [--interact]
 *   CHROME=/usr/bin/google-chrome  (or any puppeteer-core executablePath)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const asJson = args.includes("--json");

let puppeteer;
for (const spec of [process.env.PUPPETEER_CORE, "puppeteer-core"].filter(Boolean)) {
  try { puppeteer = (await import(spec)).default; break; } catch {}
}
if (!puppeteer) {
  console.error("audit-unused: puppeteer-core not found. npm i -D puppeteer-core, or set PUPPETEER_CORE=/path/to/node_modules/puppeteer-core");
  process.exit(2);
}
const exe = process.env.CHROME || "/usr/bin/google-chrome";
if (!fs.existsSync(exe)) {
  console.error("audit-unused: no browser at " + exe + " (set CHROME=...)");
  process.exit(2);
}

const GLOBALS = /window\.([A-Za-z_$][\w$]*)\s*=/g;
const globalsOf = (file) => {
  const s = fs.readFileSync(file, "utf8");
  return [...new Set([...s.matchAll(GLOBALS)].map((m) => m[1]))];
};

const sources = {};
for (const dir of ["data", "assets/js", "design"]) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs)) {
    if (!f.endsWith(".js")) continue;
    const rel = dir + "/" + f;
    const g = globalsOf(path.join(root, rel));
    if (g.length) sources[rel] = g;
  }
}

const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html")).sort();
const browser = await puppeteer.launch({ executablePath: exe, args: ["--no-sandbox"] });
const report = {};
for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const loaded = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]).filter((s) => sources[s]);
  if (!loaded.length) continue;
  const p = await browser.newPage();
  await p.evaluateOnNewDocument((loaded, sources) => {
    window.__reads = {};
    for (const src of loaded) for (const g of sources[src]) {
      let val;
      try {
        Object.defineProperty(window, g, {
          configurable: true,
          get() { if (val !== undefined) window.__reads[g] = (window.__reads[g] || 0) + 1; return val; },
          set(v) { val = v; },
        });
      } catch {}
    }
  }, loaded, sources);
  await p.goto("file://" + path.join(root, page), { waitUntil: "load", timeout: 60000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 1500));
  const reads = await p.evaluate(() => window.__reads || {});
  const dead = loaded.filter((src) => sources[src].every((g) => (reads[g] || 0) === 0));
  if (dead.length) report[page] = dead;
  await p.close();
}
await browser.close();

if (asJson) {
  console.log(JSON.stringify(report, null, 1));
} else {
  const byFile = {};
  for (const [page, files] of Object.entries(report)) for (const f of files) (byFile[f] ||= []).push(page);
  const rows = Object.entries(byFile).sort((a, b) => fs.statSync(path.join(root, b[0])).size - fs.statSync(path.join(root, a[0])).size);
  if (!rows.length) console.log("audit-unused: every loaded script is read on every page.");
  for (const [file, pages2] of rows) {
    const kb = Math.round(fs.statSync(path.join(root, file)).size / 1024);
    console.log(`${String(kb).padStart(6)} KB  ${file.padEnd(30)} zero reads on ${pages2.length} page(s): ${pages2.slice(0, 6).join(", ")}${pages2.length > 6 ? " …" : ""}`);
  }
  console.log("\nzero reads at load is a lead, not a verdict: confirm with the interaction that would use it before deleting.");
}
