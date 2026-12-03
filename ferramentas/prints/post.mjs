import { spawn } from "node:child_process"; import fs from "node:fs";
const [W,H,tag]=[+process.argv[2],+process.argv[3],process.argv[4]];
const port=9780+(W%17); const ch=spawn("google-chrome",["--headless=new","--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader",`--remote-debugging-port=${port}`,"about:blank"],{stdio:"ignore"});
await new Promise(r=>setTimeout(r,4000));
const list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws=new WebSocket(list.find(t=>t.type==="page").webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(pend[m.id]){pend[m.id](m);delete pend[m.id];}};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
await send("Emulation.setDeviceMetricsOverride",{width:W,height:H,deviceScaleFactor:1,mobile:W<600});
await send("Page.navigate",{url:"http://127.0.0.1:8765/"}); await new Promise(r=>setTimeout(r,7000)); {const p=+process.argv[5],h=process.argv[6]; if(h){await send("Page.navigate",{url:"http://127.0.0.1:8765/?h="+h});await new Promise(r=>setTimeout(r,7000));} await send("Runtime.evaluate",{expression:`(()=>{const w=document.querySelector("#walk"),z=document.getElementById("praca");const z0=z.offsetLeft-innerWidth*.7,z1=z.offsetLeft+z.offsetWidth-innerWidth;w.scrollLeft=z0+${p}*(z1-z0);})()`}); await new Promise(r=>setTimeout(r,2500));}
const r=await send("Page.captureScreenshot",{format:"jpeg",quality:82});fs.writeFileSync(`/tmp/intro/p-${tag}.jpg`,Buffer.from(r.result.data,"base64"));
ch.kill(); process.exit(0);
