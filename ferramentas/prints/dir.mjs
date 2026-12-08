import { spawn } from "node:child_process"; import fs from "node:fs";
// uso: node dir.mjs W H nome "o que buscar" "" hora   (abre a Busca na hora pedida, digita e tira o print da resposta)
const [W,H,tag,hash,sel,hora]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5],process.argv[6]||"",process.argv[7]||"11"];
const port=9790+(W%13); const ch=spawn("google-chrome",["--headless=new","--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader",`--remote-debugging-port=${port}`,"about:blank"],{stdio:"ignore"});
await new Promise(r=>setTimeout(r,4000));
const list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws=new WebSocket(list.find(t=>t.type==="page").webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==="Runtime.exceptionThrown")console.log("EXC",JSON.stringify(m.params.exceptionDetails).slice(0,300));if(pend[m.id]){pend[m.id](m);delete pend[m.id];}};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride",{width:W,height:H,deviceScaleFactor:(W<600?2:1),mobile:W<600});
await send("Page.navigate",{url:"http://127.0.0.1:8765/?h="+hora}); await new Promise(r=>setTimeout(r,12000)); await send("Runtime.evaluate",{expression:`document.querySelector("#btnLojas").click()`}); await new Promise(r=>setTimeout(r,900)); await send("Runtime.evaluate",{expression:`(()=>{const b=document.querySelector("#busca");b.value=${JSON.stringify(hash)};b.dispatchEvent(new Event("input",{bubbles:true}));})()`}); await new Promise(r=>setTimeout(r,1200));
if(sel){await send("Runtime.evaluate",{expression:`(()=>{const s=document.querySelector(".loja-scroll"),e=document.querySelector(${JSON.stringify(sel)});if(s&&e)s.scrollTop=e.getBoundingClientRect().top-s.getBoundingClientRect().top+s.scrollTop-90;})()`}); await new Promise(r=>setTimeout(r,1500));}
const r=await send("Page.captureScreenshot",{format:"jpeg",quality:82});fs.writeFileSync(`/tmp/intro/d-${tag}.jpg`,Buffer.from(r.result.data,"base64"));
ch.kill(); process.exit(0);
