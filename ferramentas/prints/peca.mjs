// uso: node peca.mjs seletor largura altura saida.png [hora]
// abre o site, copia o elemento (com os estilos computados das variáveis do :root) e fotografa grande, isolado
import { spawn } from "node:child_process"; import fs from "node:fs";
const [sel, W, H, out, hora] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5], process.argv[6] || "20"];
const port = 9600 + Math.floor(Math.random() * 90);
const ch = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", `--remote-debugging-port=${port}`, "about:blank"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 3500));
const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 820, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://127.0.0.1:8765/?h=" + hora }); await new Promise(r => setTimeout(r, 6000));
const r = await send("Runtime.evaluate", { expression: `(()=>{const e=document.querySelector(${JSON.stringify(sel)});
  document.body.innerHTML='';document.body.style.cssText='margin:0;background:#222;overflow:hidden';
  const c=document.createElement('div');c.style.cssText='position:fixed;left:0;top:0;width:${W}px;height:${H}px';c.appendChild(e);
  e.style.cssText+=';position:absolute;inset:0;width:100%;height:100%;left:0;top:0;right:auto;bottom:auto;filter:none';document.body.appendChild(c);return !!e})()`, returnByValue: true });
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await new Promise(r => setTimeout(r, 800));
const s = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync(out, Buffer.from(s.result.data, "base64")); console.log("ok", r.result.result.value);
ch.kill(); process.exit(0);
