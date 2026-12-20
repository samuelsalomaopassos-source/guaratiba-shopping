const path = require("path"), base = "C:/Users/samue/Work/clientes/shopping-guaratiba/.claude/ferramentas/";
const pup = require(base + "lighthouse/node_modules/puppeteer-core"), sharp = require(base + "gltf/node_modules/sharp");
(async () => {
  const b = await pup.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-win64/chrome-headless-shell.exe", args: ["--no-sandbox"] });
  const p = await b.newPage(); await p.setViewport({ width: 1260, height: 420 });
  await p.goto("file:///" + path.resolve(__dirname, "placa.html").replace(/\\/g, "/")); await p.evaluate(() => document.fonts.ready);
  const png = await (await p.$("#p")).screenshot(); await b.close();
  require("fs").writeFileSync(path.join(__dirname, "placa.png"), png);
  await sharp(png).resize(840, 280).webp({ quality: 86 }).toFile(path.join(__dirname, "../../../site/assets/logos/salao-letreiro.webp"));
  console.log("ok");
})();
