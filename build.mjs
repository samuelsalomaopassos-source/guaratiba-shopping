// Build para Windows/PowerShell (o mesmo que o build.sh faz, sem bash nem Python).
// Uso: node build.mjs <pasta da main> [caminho do esbuild]
//   ex.: node build.mjs ..\site C:\esb\node_modules\.bin\esbuild.cmd
// Copia site/ para o clone da main, minifica JS e CSS e gera o sw.js com a lista do essencial.
// Diferença do build.sh: o precache só leva os logos e arquivos da marca que alguma página usa.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import zlib from "node:zlib";

const SRC = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "site");
const DST = path.resolve(process.argv[2] || "");
const ESB = process.argv[3] || "esbuild";
if (!process.argv[2] || !fs.existsSync(path.join(DST, ".git"))) { console.error("informe a pasta da main (clone com .git)"); process.exit(1); }

// llms.txt, JSON-LD do index.html e lastmod do sitemap saem do data.js (grava na fonte, para o commit mostrar)
execFileSync(process.execPath, [path.join(path.dirname(SRC), "ferramentas", "agentes", "gera.mjs")], { stdio: "inherit" });

// o mascote em gzip: o CDN não comprime .glb, então o site baixa o .bin e abre no navegador (intro.js); o .glb fica de reserva
fs.writeFileSync(path.join(SRC, "guaratibinha.bin"), zlib.gzipSync(fs.readFileSync(path.join(SRC, "guaratibinha.glb")), { level: 9 }));

const manter = new Set([".git", ".nojekyll"]);
const ignorar = new Set([".taste-skill", "credits.json", "netlify.toml"]);
for (const n of fs.readdirSync(DST)) if (!manter.has(n)) fs.rmSync(path.join(DST, n), { recursive: true, force: true });
const copia = (s, d) => {
  if (fs.statSync(s).isDirectory()) {
    fs.mkdirSync(d, { recursive: true });
    for (const n of fs.readdirSync(s)) if (!ignorar.has(n) && !n.endsWith(".pyc")) copia(path.join(s, n), path.join(d, n));
  } else fs.copyFileSync(s, d);
};
for (const n of fs.readdirSync(SRC)) if (!manter.has(n) && !ignorar.has(n)) copia(path.join(SRC, n), path.join(DST, n));

const esb = (arq, extra) => execFileSync(ESB, [path.join(DST, arq), "--minify", ...extra, "--allow-overwrite", "--outfile=" + path.join(DST, arq), "--log-level=warning"], { stdio: "inherit", shell: /\.cmd$/i.test(ESB) });
for (const f of ["app.js", "sky.js", "data.js", "intro.js", "la-taverna/taverna.js"]) esb(f, ["--target=es2019"]);
for (const f of ["styles.css", "la-taverna/taverna.css"]) esb(f, []);

const d = new Date(), p2 = n => String(n).padStart(2, "0");
const ver = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}${p2(d.getHours())}${p2(d.getMinutes())}`;
const ler = f => fs.readFileSync(path.join(DST, f), "utf8");
const h = ler("index.html");
const usado = ler("index.html") + ler("app.js") + ler("styles.css") + ler("data.js") + ler("intro.js");
const lista = dir => fs.readdirSync(path.join(DST, dir)).sort();
let ess = ["./", "index.html"];
ess.push(...[...h.matchAll(/(?:href|src)="((?:styles\.css|data\.js|sky\.js|app\.js|intro\.js)\?v=\d+)"/g)].map(m => m[1]));
ess.push("assets/fonts/jost-latin.woff2", "assets/favicon.svg");
ess.push(...lista("assets/tex").map(f => "assets/tex/" + f));
ess.push(...lista("assets/logos").filter(f => usado.includes(`"${f.replace(/\.webp$/, "")}"`)).map(f => "assets/logos/" + f));
ess.push(...lista("assets/marca").filter(f => usado.includes(f)).map(f => "assets/marca/" + f));
ess.push("assets/coqueiro-copa-p.webp");   // as copas da frente têm 3 tamanhos: o service worker guarda só o que o aparelho usar
// sem repetidos: com um item em dobro o addAll falha e o service worker não instala
ess = [...new Set(ess)].filter(e => e === "./" || fs.existsSync(path.join(DST, e.split("?")[0])));
fs.writeFileSync(path.join(DST, "sw.js"), ler("sw.js").replace("__VERSAO__", ver).replace("__ESSENCIAL__", JSON.stringify(ess)));
esb("sw.js", []);
console.log("sw", ver, ess.length, "itens");
