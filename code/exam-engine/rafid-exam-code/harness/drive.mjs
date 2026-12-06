import fs from 'node:fs';
const args = process.argv.slice(2);
const opt = {};
for (let i = 0; i < args.length; i += 2) opt[args[i].replace(/^--/, '')] = args[i + 1];
const steps = JSON.parse(fs.readFileSync(opt.steps, 'utf8'));
const base = opt.base || 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function newTarget(url) {
  const r = await fetch(base + '/json/new?' + encodeURIComponent(url), { method: 'PUT' });
  if (!r.ok) throw new Error('new target ' + r.status + ' ' + (await r.text()));
  return await r.json();
}

let t = await newTarget(opt.url || 'about:blank');
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Runtime.consoleAPICalled') logs.push('console.' + m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description ?? a.type).join(' '));
  if (m.method === 'Log.entryAdded') logs.push('log.' + m.params.entry.level + ': ' + m.params.entry.text);
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Page.javascriptDialogOpening') {
    logs.push('dialog: ' + m.params.type + ' :: ' + m.params.message.slice(0, 80));
    ws.send(JSON.stringify({ id: ++id, method: 'Page.handleJavaScriptDialog', params: { accept: true } }));
  }
};
function send(method, params = {}, ms = 20000) {
  const mid = ++id;
  return new Promise((res, rej) => {
    const to = setTimeout(() => { pend.delete(mid); res({ __timeout: true, ms }); }, ms);
    pend.set(mid, (m) => { clearTimeout(to); res(m); });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}
async function evalJS(expr, ms = 20000) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, ms);
  if (r.__timeout) return { timeout: true };
  if (r.error) return { error: JSON.stringify(r.error) };
  const d = r.result?.result;
  if (r.result?.exceptionDetails) return { exception: r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text };
  return { value: d?.value };
}
async function click(sel, ms = 20000) {
  const box = await evalJS(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height};})()`, ms);
  if (box.timeout) return { timeout: true, at: 'measure' };
  if (!box.value) return { missing: sel };
  const { x, y } = box.value;
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', clickCount: 0 });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
  await sleep(30);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
  return { clicked: sel, x: Math.round(x), y: Math.round(y), w: Math.round(box.value.w) };
}

await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
const out = [];
for (const s of steps) {
  const label = s.label || s.click || s.eval || s.shot || s.wait;
  let r;
  if (s.wait) { await sleep(s.wait); r = { waited: s.wait }; }
  else if (s.click) r = await click(s.click, s.timeout || 20000);
  else if (s.eval) r = await evalJS(s.eval, s.timeout || 20000);
  else if (s.clickAll) {
    const n = s.max || 40;
    let done = 0, errs = [];
    for (let k = 0; k < n; k++) {
      const b = await evalJS(`(()=>{const l=document.querySelectorAll(${JSON.stringify(s.clickAll)});const e=l[${k}];if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,tag:e.tagName,cls:e.className};})()`, 15000);
      if (b.timeout) { errs.push('timeout measuring #' + k); break; }
      if (!b.value) break;
      const { x, y } = b.value;
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', clickCount: 0 });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
      await sleep(20);
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
      done++;
      await sleep(s.gap || 40);
    }
    r = { clickedAll: s.clickAll, done, errs };
  }
  else if (s.type) {
    const f = await evalJS(`(()=>{const e=document.querySelectorAll(${JSON.stringify(s.type.sel)})[${s.type.index || 0}];if(!e)return null;e.scrollIntoView({block:'center'});e.focus();const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    if (f.timeout) r = { timeout: true, at: 'focus' };
    else if (!f.value) r = { missing: s.type.sel };
    else {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: f.value.x, y: f.value.y, button: 'left', buttons: 1, clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: f.value.x, y: f.value.y, button: 'left', buttons: 0, clickCount: 1 });
      await send('Input.insertText', { text: String(s.type.text) });
      r = { typed: s.type.text };
    }
  }
  else if (s.shot) {
    const cap = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, 30000);
    if (cap.__timeout) r = { timeout: true };
    else { fs.writeFileSync(s.shot, Buffer.from(cap.result.data, 'base64')); r = { shot: s.shot }; }
  }
  out.push({ step: label, result: r });
  if (r.timeout) { out.push({ step: 'ABORT', result: 'renderer unresponsive' }); break; }
}
console.log(JSON.stringify({ steps: out, logs: logs.slice(-25) }, null, 1));
await fetch(base + '/json/close/' + t.id).catch(() => {});
ws.close();
process.exit(0);
