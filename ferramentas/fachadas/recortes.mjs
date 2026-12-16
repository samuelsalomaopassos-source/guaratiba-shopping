// Recorta das fotos de fachada (16/dez) os letreiros (a faixa de cima, de poste a poste) e os adesivos opacos dos vidros,
// com a perspectiva corrigida, e grava em WebP na pasta assets/fachadas da fonte.
// Onde a loja tem logo oficial em alta (assets/logos), ele entra por cima da foto (o logo antigo da foto é apagado antes).
// Uso: node recortes.mjs <pasta das fotos fNN.jpg> <pasta de saída> <pasta dos logos> [só-este-nome]
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [, , FOTOS, SAIDA, LOGOS, SO] = process.argv;
mkdirSync(SAIDA, { recursive: true });

// medidas de cada foto: bordas de fora dos postes (px; o módulo vale 436 cm), chão e topo do vidro (px; o vidro tem 268 cm)
const F = {
  wahid: { f: "f01", m: [65, 930], chao: 1100, topo: 570 },
  estruturar: { f: "f02", m: [45, 880], chao: 1100, topo: 595 },
  acaraje: { f: "f03", m: [60, 840], chao: 1118, topo: 660 },
  oral: { f: "f04", m: [80, 1005], chao: 1140, topo: 530 },
  levalava: { f: "f05", m: [45, 845], chao: 1112, topo: 648 },
  pastelao: { f: "f06", m: [30, 850], chao: 1112, topo: 625 },
  salao: { f: "f07", m: [65, 855], chao: 1112, topo: 648 },
  nutri: { f: "f08", m: [95, 845], chao: 1192, topo: 660 },
  sabor: { f: "f09", m: [20, 905], chao: 1130, topo: 600 },
  taverna: { f: "f10", m: [95, 800], chao: 1100, topo: 628 },
  caldos: { f: "f11", m: [75, 905], chao: 1168, topo: 645 },
  peixaria: { f: "f12", m: [160, 840], chao: 1062, topo: 627 },
  croc: { f: "f13", m: [0, 915], chao: 1145, topo: 572 },
  lampiao: { f: "f14", m: [100, 860], chao: 1130, topo: 642 },
  sander: { f: "f17", m: [70, 875], chao: 1118, topo: 612 },
  utililar: { f: "f18", m: [70, 905], chao: 1150, topo: 648 },
  klar: { f: "f21", m: [50, 860], chao: 1112, topo: 625 },
  armazem: { f: "f23", m: [75, 840], chao: 1108, topo: 625 },
  ancorp: { f: "f24", m: [40, 885], chao: 1090, topo: 568 },
};
for (const k in F) { const o = F[k]; o.cx = (o.m[0] + o.m[1]) / 2; o.sh = 436 / (o.m[1] - o.m[0]); o.sv = 268 / (o.chao - o.topo); }

// [loja, arquivo, cantos TL TR BL BR (px da foto), opções]
//   zona: faixa do letreiro; apagar: delogo na foto; clonar: [sx, sy, w, h, dx, dy] copia madeira limpa do poste por cima da vizinha;
//   pintar / limpar: retângulo (px da SAÍDA) pintado de uma cor ou apagado; logo: { arq, caixa: [x, y, w, h] na saída, clarear }
const R = [
  ["wahid", "wahid-placa", [[65, 338], [930, 338], [65, 548], [930, 548]], { zona: 1 }],
  ["wahid", "wahid-cardapio", [[148, 576], [283, 576], [148, 1088], [283, 1088]]],
  ["wahid", "wahid-faixa", [[626, 822], [844, 822], [626, 870], [844, 870]]],
  ["estruturar", "estruturar-placa", [[45, 377], [880, 389], [45, 571], [880, 580]], { zona: 1, clonar: [[852, 650, 30, 212, 852, 372]] }],
  ["acaraje", "acaraje-placa", [[60, 433], [840, 452], [60, 641], [840, 648]], { zona: 1, clonar: [[778, 700, 64, 72, 778, 420]] }],
  ["acaraje", "acaraje-adesivo", [[146, 881], [545, 883], [146, 1121], [545, 1117]]],
  ["acaraje", "acaraje-faixa", [[590, 883], [758, 883], [590, 914], [758, 914]]],
  ["oral", "oral-placa", [[80, 238], [958, 240], [80, 524], [958, 526]], { zona: 1, apagar: [[81, 438, 112, 86]],
    limpar: [[38, 2, 356, 208]], logo: { arq: "oral", caixa: [29, -7, 367, 228], chave: "0x1B408E" } }],
  ["oral", "oral-logo-vidro", [[316, 596], [518, 596], [316, 724], [518, 724]]],
  ["levalava", "levalava-placa", [[45, 433], [845, 445], [45, 644], [845, 655]], { zona: 1, apagar: [[600, 428, 186, 40]], clonar: [[45, 680, 58, 250, 45, 405]],
    pintar: [[331, 0, 168, 201, "0xEDF0F0"]], logo: { arq: "levalava", caixa: [340, 20, 150, 164], clarear: .96 } }],
  ["levalava", "levalava-faixa", [[570, 810], [748, 810], [570, 840], [748, 840]]],
  ["pastelao", "pastelao-placa", [[30, 381], [808, 381], [30, 591], [808, 591]], { zona: 1, apagar: [[736, 368, 50, 32]] }],
  ["pastelao", "pastelao-porta", [[606, 849], [768, 849], [606, 884], [768, 884]]],
  ["salao", "salao-placa", [[65, 421], [855, 421], [65, 625], [855, 625]], { zona: 1, apagar: [[606, 404, 112, 44]], clonar: [[65, 660, 42, 225, 65, 405]] }],
  ["salao", "salao-porta", [[586, 646], [750, 650], [589, 1088], [752, 1088]]],
  ["nutri", "nutri-placa", [[95, 404], [845, 437], [95, 640], [845, 668]], { zona: 1, clonar: [[95, 690, 22, 250, 95, 395]] }],
  ["nutri", "nutri-adesivo", [[171, 884], [573, 872], [168, 1188], [573, 1186]]],
  ["sabor", "sabor-placa", [[20, 344], [905, 378], [20, 569], [905, 576]], { zona: 1 }],
  ["sabor", "sabor-adesivo", [[111, 601], [557, 603], [111, 1128], [557, 1124]]],
  ["sabor", "sabor-faixa", [[601, 851], [812, 851], [601, 885], [812, 885]]],
  ["taverna", "taverna-placa", [[150, 398], [800, 460], [150, 626], [800, 641]], { zona: 1, clonar: [[774, 680, 28, 190, 774, 455]] }],
  ["caldos", "caldos-placa", [[75, 398], [905, 398], [75, 604], [905, 604]], { zona: 1 }],
  ["caldos", "caldos-fotos", [[148, 676], [575, 676], [148, 761], [575, 761]]],
  ["caldos", "caldos-tilapia", [[145, 762], [236, 762], [145, 848], [236, 848]]],
  ["caldos", "caldos-pedido", [[500, 764], [562, 764], [500, 802], [562, 802]]],
  ["peixaria", "peixaria-placa", [[160, 404], [812, 402], [160, 584], [812, 582]], { zona: 1 }],
  ["peixaria", "peixaria-adesivo", [[231, 632], [554, 632], [231, 1058], [554, 1058]], { limpar: [[80, 28, 202, 154]], logo: { arq: "peixaria", caixa: [86, 30, 190, 150], clarear: .94 } }],
  ["peixaria", "peixaria-faixa", [[592, 839], [774, 839], [592, 880], [774, 880]]],
  ["croc", "croc-placa", [[0, 326], [915, 326], [0, 568], [915, 568]], { zona: 1 }],
  ["lampiao", "lampiao-placa", [[100, 422], [860, 432], [100, 626], [860, 636]], { zona: 1 }],
  ["lampiao", "lampiao-vidro", [[161, 648], [549, 651], [161, 994], [549, 994]]],
  ["lampiao", "lampiao-porta", [[586, 653], [789, 656], [586, 1018], [789, 1018]]],
  ["sander", "sander-placa", [[70, 366], [875, 380], [70, 576], [875, 582]], { zona: 1, clonar: [[70, 660, 56, 215, 70, 366]],
    limpar: [[204, 48, 152, 120]], logo: { arq: "sander", caixa: [212, 50, 136, 116], clarear: [.93, .85, .76] } }],
  ["sander", "sander-cardapio-a", [[161, 623], [236, 623], [161, 944], [236, 944]]],
  ["sander", "sander-cardapio-b", [[236, 623], [311, 623], [236, 721], [311, 721]]],
  ["sander", "sander-cardapio-c", [[425, 628], [491, 628], [425, 722], [491, 722]]],
  ["sander", "sander-cardapio-d", [[491, 628], [560, 628], [491, 944], [560, 944]]],
  ["utililar", "utililar-placa", [[70, 401], [905, 406], [70, 613], [905, 619]], { zona: 1, clonar: [[68, 720, 76, 218, 68, 401]] }],
  ["klar", "klar-placa", [[50, 366], [860, 395], [50, 576], [860, 592]], { zona: 1, clonar: [[50, 660, 60, 228, 50, 366], [842, 640, 18, 200, 842, 395]] }],
  ["armazem", "armazem-placa", [[75, 383], [840, 386], [75, 581], [840, 586]], { zona: 1, clonar: [[776, 660, 64, 205, 776, 383]] }],
  ["armazem", "armazem-faixa", [[571, 855], [760, 855], [571, 887], [760, 887]]],
  ["ancorp", "ancorp-placa", [[40, 341], [885, 344], [40, 562], [885, 566]], { zona: 1 }],
];

const med = (a, b) => (a + b) / 2;
const relatorio = [];
for (const [loja, nome, q, op = {}] of R) {
  if (SO && !nome.startsWith(SO)) continue;
  const o = F[loja];
  const [TL, TR, BL, BR] = q;
  const wpx = med(TR[0] - TL[0], BR[0] - BL[0]), hpx = med(BL[1] - TL[1], BR[1] - TR[1]);
  const wcm = wpx * o.sh, hcm = hpx * o.sv;
  // posição em cm (x a partir do meio do módulo; y a partir do chão)
  const x0 = (med(TL[0], BL[0]) - o.cx) * o.sh, x1 = (med(TR[0], BR[0]) - o.cx) * o.sh;
  const yTop = (o.chao - med(TL[1], TR[1])) * o.sv, yBase = (o.chao - med(BL[1], BR[1])) * o.sv;
  const pxcm = op.zona ? 1.75 : 1.9;
  const W = Math.round(Math.min(wcm * pxcm, wpx * 1.6) / 2) * 2, H = Math.round(W * hcm / wcm / 2) * 2;
  const vf = [];
  (op.apagar || []).forEach(([x, y, w, h]) => vf.push(`delogo=x=${x}:y=${y}:w=${w}:h=${h}`));
  vf.push(`perspective=x0=${TL[0]}:y0=${TL[1]}:x1=${TR[0]}:y1=${TR[1]}:x2=${BL[0]}:y2=${BL[1]}:x3=${BR[0]}:y3=${BR[1]}:interpolation=cubic`);
  vf.push(`scale=${W}:${H}:flags=lanczos`, "eq=contrast=1.05:saturation=1.08", "unsharp=5:5:0.45");
  (op.limpar || []).forEach(([x, y, w, h]) => vf.push(`delogo=x=${x}:y=${y}:w=${w}:h=${h}`));
  (op.pintar || []).forEach(([x, y, w, h, c]) => vf.push(`drawbox=x=${x}:y=${y}:w=${w}:h=${h}:color=${c}@1:t=fill`));
  const out = join(SAIDA, nome + ".webp");
  const parts = []; let cur = "[0:v]";
  (op.clonar || []).forEach(([sx, sy, w, h, dx, dy], i) => { parts.push(`${cur}split=2[a${i}][b${i}]`, `[b${i}]crop=${w}:${h}:${sx}:${sy}[c${i}]`, `[a${i}][c${i}]overlay=${dx}:${dy}[o${i}]`); cur = `[o${i}]`; });
  const ent = ["-i", join(FOTOS, o.f + ".jpg")];
  if (op.logo && op.logo.chave) {
    // logo oficial sobre fundo de cor: a cor do fundo do arquivo vira transparente e o logo entra por cima da placa limpa
    const { arq, caixa: [cx, cy, cw, ch], chave } = op.logo;
    ent.push("-i", join(LOGOS, arq + ".webp"));
    parts.push(`${cur}${vf.join(",")}[bg]`);
    parts.push(`[1:v]scale=${cw}:${ch}:flags=lanczos,format=rgba,colorkey=${chave}:0.2:0.12[lg]`);
    parts.push(`[bg][lg]overlay=${cx}:${cy},format=yuv420p[out]`);
  } else if (op.logo) {
    const { arq, caixa: [cx, cy, cw, ch], clarear } = op.logo, [cr, cg, cb] = Array.isArray(clarear) ? clarear : [clarear, clarear, clarear];
    ent.push("-i", join(LOGOS, arq + ".webp"));
    parts.push(`${cur}${vf.join(",")},format=gbrp[bg]`);
    // o fundo claro do logo vira branco puro e o logo é multiplicado sobre a placa (o branco some, a tinta fica)
    parts.push(`[1:v]scale=${cw}:${ch}:force_original_aspect_ratio=decrease:flags=lanczos,colorlevels=rimax=${cr}:gimax=${cg}:bimax=${cb},format=rgb24,pad=${W}:${H}:${cx}+(${cw}-iw)/2:${cy}+(${ch}-ih)/2:color=white,format=gbrp[lg]`);
    parts.push(`[bg][lg]blend=all_mode=multiply,format=yuv420p[out]`);
  } else parts.push(`${cur}${vf.join(",")}[out]`);
  execFileSync("ffmpeg", ["-v", "error", "-y", ...ent, "-filter_complex", parts.join(";"), "-map", "[out]", "-c:v", "libwebp", "-quality", "80", "-compression_level", "6", out]);
  const kb = (statSync(out).size / 1024).toFixed(1);
  relatorio.push({ nome, W, H, kb, x0: Math.round(x0), x1: Math.round(x1), yBase: Math.round(yBase), yTop: Math.round(yTop), wcm: Math.round(wcm), hcm: Math.round(hcm) });
}
console.table(relatorio);
if (!SO) writeFileSync(new URL("./recortes-medidas.json", import.meta.url), JSON.stringify(relatorio, null, 1));
