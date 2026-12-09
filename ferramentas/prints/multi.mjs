// uso: node multi.mjs W H hora tag:bay-id[:aberta] [tag:bay-id ...]
// várias fotos numa sessão só do Chrome (servidor na porta 8765 já rodando)
import { spawn } from "node:child_process"; import fs from "node:fs";
const [W, H, hora] = [+process.argv[2], +process.argv[3], process.argv[4]];
const alvos = process.argv.slice(5);
const port = 9700 + (W % 31) + Math.floor(Math.random() * 40);
const ch = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", `--remote-debugging-port=${port}`, "about:blank"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 3500));
const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send("Runtime.enable"); await send("Log.enable");
ws.addEventListener("message", e => { const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown") console.log("EXC", JSON.stringify(m.params.exceptionDetails).slice(0, 500));
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") console.log("ERR", JSON.stringify(m.params.args).slice(0, 300));
  if (m.method === "Log.entryAdded" && m.params.entry.level === "error" && !/open-meteo|429/.test(m.params.entry.text + (m.params.entry.url || ""))) console.log("LOG", m.params.entry.text.slice(0, 300), m.params.entry.url || ""); });
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: (W < 600 ? 2 : 1), mobile: W < 600 });
await send("Page.navigate", { url: "http://127.0.0.1:8765/?h=" + hora }); await new Promise(r => setTimeout(r, 7000));
for (const a of alvos) {
  const [tag, bay, modo, desl] = a.split(":");
  await send("Runtime.evaluate", { expression: `(()=>{const w=document.querySelector("#walk"),e=document.getElementById("${bay}");
    w.scrollLeft=e.offsetLeft+e.offsetWidth/2-innerWidth/2+(${+(desl || 0)})*innerWidth;
    ${modo === "aberta" ? `e.classList.remove("fechada");e.querySelector(".aviso").textContent="Aberto";` : ""}
    ${modo === "fechada" ? `e.classList.add("fechada");e.querySelector(".aviso").textContent="Fechado";` : ""}})()` });
  await new Promise(r => setTimeout(r, 2200));
  const r = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
  fs.writeFileSync(`/tmp/intro/m-${tag}.jpg`, Buffer.from(r.result.data, "base64"));
  console.log("ok", tag);
}
ch.kill(); process.exit(0);
