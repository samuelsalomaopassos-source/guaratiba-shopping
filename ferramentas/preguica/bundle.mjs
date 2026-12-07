// Gera o site/preguica.js (Three.js 0.170 + o mascote) a partir de cena.src.js, no Windows ou em qualquer sistema.
// Precisa de uma pasta com "npm i esbuild three@0.170.0".
// Uso (rodando de dentro dessa pasta, para achar o esbuild): node <caminho>/bundle.mjs <pasta com node_modules>
import path from "node:path";
import { createRequire } from "node:module";
const mods = path.resolve(process.argv[2] || "node_modules");
const { build } = createRequire(path.join(mods, "x.js"))("esbuild");
const aqui = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
await build({ entryPoints: [path.join(aqui, "cena.src.js")], bundle: true, format: "esm", minify: true, target: "es2019",
  outfile: path.join(aqui, "..", "..", "site", "preguica.js"), nodePaths: [path.join(mods, "node_modules"), mods], logLevel: "warning", legalComments: "none" });
console.log("preguica.js gerado");
