/* Drops every search document that points at a chapter with no prose yet.
   Runs after tools/build-search.mjs, on the file the site actually loads, so
   the exclusion does not depend on where in the build a doc was added.
   node tools/prune-search-drafts.mjs */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const box = { window: {} };
vm.createContext(box);
for (const f of ["data/topic-status.js", "data/search-unified.js"]) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), box, { filename: f });
}
const draft = box.window.TOPIC_DRAFT || {};
const payload = box.window.SEARCH_UNIFIED;
if (!payload || !Array.isArray(payload.docs)) {
  console.error("no SEARCH_UNIFIED in data/search-unified.js");
  process.exit(1);
}
const before = payload.docs.length;
const re = /[?&]topic=([^&]+)/;
const dropped = {};
payload.docs = payload.docs.filter((d) => {
  const m = re.exec(d[1] || "");
  if (!m || !draft[decodeURIComponent(m[1])]) return true;
  dropped[d[2]] = (dropped[d[2]] || 0) + 1;
  return false;
});
const head = "/* فهرس البحث الموحّد — مولَّد بـ tools/build-search.mjs ثم tools/prune-search-drafts.mjs، لا يُحرَّر يدويًا.\n" +
  "   " + payload.docs.length + " وثيقة. الفصول اللي لسه قيد الإعداد مستبعدة. */\n";
fs.writeFileSync(path.join(ROOT, "data/search-unified.js"),
  head + "window.SEARCH_UNIFIED = " + JSON.stringify(payload) + ";\n", "utf8");
console.log("search: " + before + " → " + payload.docs.length + " docs, dropped " + JSON.stringify(dropped));
