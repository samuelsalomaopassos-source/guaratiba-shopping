import { spawn } from "node:child_process"; import fs from "node:fs";
const [W,H,tag]=[+process.argv[2],+process.argv[3],process.argv[4]]; const POS=process.env.POS||'.5';
const port=9780+(W%17); const ch=spawn("google-chrome",["--headless=new","--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader",`--remote-debugging-port=${port}`,"about:blank"],{stdio:"ignore"});
await new Promise(r=>setTimeout(r,4000));
const list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws=new WebSocket(list.find(t=>t.type==="page").webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(pend[m.id]){pend[m.id](m);delete pend[m.id];}};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
await send("Emulation.setDeviceMetricsOverride",{width:W,height:H,deviceScaleFactor:(W<600?2:1),mobile:W<600});
await send("Page.navigate",{url:"http://127.0.0.1:8765/?h="+(process.argv[6]||"20")}); await new Promise(r=>setTimeout(r,7000)); if(process.argv[5]){await send("Runtime.evaluate",{expression:`(()=>{const w=document.querySelector("#walk"),e=document.getElementById("${process.argv[5]}");w.scrollLeft=e.offsetLeft+e.offsetWidth/2-innerWidth*(${POS});})()`}); await new Promise(r=>setTimeout(r,2500));}
await send("Runtime.evaluate",{expression:`(()=>{const b=document.getElementById("b-sorriso-baiano");b.classList.remove("fechada");b.querySelector(".aviso").textContent="Aberto";b.querySelector(".st").textContent="Aberta";})()`}); await new Promise(r=>setTimeout(r,1500));
const r=await send("Page.captureScreenshot",{format:"jpeg",quality:82});fs.writeFileSync(`/tmp/intro/h-${tag}.jpg`,Buffer.from(r.result.data,"base64"));
ch.kill(); process.exit(0);
