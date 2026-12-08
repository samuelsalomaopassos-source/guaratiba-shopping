import { spawn } from "node:child_process";
const port=9850; const ch=spawn("google-chrome",["--headless=new","--no-sandbox",`--remote-debugging-port=${port}`,"about:blank"],{stdio:"ignore"});
await new Promise(r=>setTimeout(r,3500));
const list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws=new WebSocket(list.find(t=>t.type==="page").webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(pend[m.id]){pend[m.id](m);delete pend[m.id];}};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:3,mobile:true});
await send("Emulation.setCPUThrottlingRate",{rate:4});
await send("Page.navigate",{url:"http://127.0.0.1:8765/?h=20"}); await new Promise(r=>setTimeout(r,9000));
const r=await send("Runtime.evaluate",{expression:`(async()=>{const w=document.querySelector("#walk"),e=document.getElementById("b-farmacia-harmonize");const ts=[];let last=performance.now();
 const x0=e.offsetLeft+e.offsetWidth/2-innerWidth/2; for(let i=0;i<90;i++){ w.scrollLeft=x0+Math.sin(i/12)*innerWidth*.6; await new Promise(r=>requestAnimationFrame(r)); const n=performance.now(); ts.push(n-last); last=n; }
 ts.sort((a,b)=>a-b); return JSON.stringify({mediana:ts[45].toFixed(1),p90:ts[81].toFixed(1),max:ts[89].toFixed(1), elementosSVG: e.querySelectorAll('svg *').length});})()`,awaitPromise:true,returnByValue:true});
console.log("rolagem com CPU 4x mais lenta (ms por quadro):", r.result.result.value);
ch.kill(); process.exit(0);
