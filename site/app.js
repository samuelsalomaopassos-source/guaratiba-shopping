(() => {
"use strict";
const S = window.SHOPPING, LOJAS = window.LOJAS, GRUPOS = window.GRUPOS;
const $ = (s, el = document) => el.querySelector(s);
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* cor do fundo de cada logo (amostrada das placas originais) */
const PLACA = { acaraje:"#9B0004", armazem:"#FFD703", beachpet:"#E9C99F", caldos:"#F3E7D3", crocanteiros:"#F2E4CB",
  divergente:"#FFFFFF", estruturar:"#FFFFFF", farmacia:"#FFFFFF", gbeach:"#FFFFFF", grupo:"#225A99", ipmoda:"#FEFEFE", ipmodam:"#FFFFFF", ipmodaf:"#FFFFFF",
  klar:"#07259B", lampiao:"#000000", levalava:"#FFFFFF", lilu:"#FFFFFF", nutri:"#024600", pane:"#E00224",
  pastelao:"#000000", peixaria:"#FFFFFF", saborgelado:"#EEF0F4", sander:"#F7DFC5", sorriso:"#FFFFFF", taverna:"#361400",
  "tony-logo":"#FFFFFF", wahid:"#000000", oral:"#1A4091", "salao-letreiro":"#0E0E0E", utililar:"#B07A45", playkids:"#3C9BE0", rui:"#F4F1EA", ancorp:"#FFFFFF", raizes:"#F6EFDF" };
const REDONDA = new Set(["caldos"]);

/* altura do telhado: medida aqui, antes de a varanda ser montada (a página ainda é pequena); medir depois obrigava o
   navegador a montar milhares de elementos no meio do script (~150 ms no celular) */
let roofTopCache = 0;
const roofTop = () => roofTopCache || (roofTopCache = parseFloat(getComputedStyle($(".roof")).top));
roofTop();
const TELA = { W: innerWidth, H: innerHeight };   // ler innerWidth no meio da montagem também força o layout
addEventListener("resize", () => { roofTopCache = 0; TELA.W = innerWidth; TELA.H = innerHeight; });

/* ---------- desenhos ---------- */
/* o sol oficial do Shopping Guaratiba (arquivo da marca) */
function sol() { return `<img class="marca-sol" src="assets/marca/sol.webp" width="410" height="410" alt="" decoding="async" draggable="false">`; }
function rnd(seed) { let x = seed * 9301 + 49297; return () => (x = (x * 9301 + 49297) % 233280) / 233280; }
/* coqueiro: copa fotográfica real (Cocos nucifera, recortada do céu) sobre tronco desenhado com anéis.
   A copa gira em torno do ponto onde as folhas nascem; cada coqueiro varia inclinação, tamanho, espelho e tom. */
const COPA_SIZES = "(max-width:699px) 36vw, 380px";   // largura da copa na tela (o navegador escolhe o arquivo por ela)
function coqueiro(o = {}) {
  const r = rnd(o.seed || 1), longe = !o.anima && !o.cheio;
  const lean = (r() - .5) * 40, cx = 100 + lean, cy = 88;
  // tronco: base larga, curva suave, cinza-acastanhado como coqueiro de praia
  const bx = 100, topW = 3.6, baseW = 7.2, id = "t" + Math.round(r() * 1e6);
  const corT = longe ? (o.cor || "#2a2f2a") : `url(#${id})`;
  let tr = `<path d="M${bx - baseW} 300 C ${bx - baseW + 2} 258, ${bx + lean * .3 - 5} 190, ${cx - topW} ${cy + 6} L ${cx + topW} ${cy + 6} C ${bx + lean * .3 + 5} 190, ${bx + baseW - 2} 258, ${bx + baseW} 300 Z" fill="${corT}"/>`;
  let defs = "";
  if (!longe) {
    defs = `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#a99d8a"/><stop offset=".35" stop-color="#8a7e6b"/><stop offset=".75" stop-color="#5b5143"/><stop offset="1" stop-color="#332c23"/></linearGradient></defs>`;
    let an = "";
    for (let y = 296; y > cy + 12; y -= 3.6 + r() * 1.4) {
      const t = (300 - y) / (300 - cy), x = bx + (cx - bx) * Math.pow(t, 1.6), w = baseW + (topW - baseW) * t;
      an += `M${(x - w).toFixed(1)} ${y.toFixed(1)} q${w.toFixed(1)} ${(1.2 + t * 1.4).toFixed(1)} ${(2 * w).toFixed(1)} 0 `;
    }
    tr += `<path d="${an}" stroke="rgba(40,30,20,.45)" stroke-width=".8" fill="none"/>`;
    // fibras escuras logo abaixo da copa
    tr += `<path d="M${cx - topW - 1} ${cy + 8} q${topW + 1} 6 ${2 * topW + 2} 0 l-1 8 q-${topW} 4 -${2 * topW} 0z" fill="rgba(45,34,20,.55)"/>`;
  }
  const svg = c => `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${defs}${c}</svg>`;
  // copa: 190 de largura no viewBox (escala ±12%), pivô da foto em 53% × 54.7%
  const k = .88 + r() * .24, W = 190 * k, H = W * .798;
  const left = (cx - W * .53) / 2, top = (cy - H * .547) / 3;
  const rot = (lean / 20) * 6 + (r() - .5) * 8, tom = (.9 + r() * .2).toFixed(2), hue = ((r() - .5) * 14).toFixed(0);
  const estilo = `left:${left.toFixed(2)}%;top:${top.toFixed(2)}%;width:${(W / 2).toFixed(2)}%;transform:rotate(${rot.toFixed(1)}deg)${r() > .5 ? " scaleX(-1)" : ""};--tom:${tom};--hue:${hue}deg`;
  const flip = o.inv ? "transform:scaleX(-1);" : "";
  const ox = (cx / 2).toFixed(1) + "%", oy = (cy / 3).toFixed(1) + "%";
  if (!o.anima) return `<div class="pl" style="${flip}">${svg(tr)}<div class="pl-l"><img class="copa-img longe" src="assets/coqueiro-copa-p.webp" width="260" height="207" alt="" decoding="async" draggable="false" style="${estilo}"></div></div>`;
  // perto: o tronco verga a partir da base, a copa recebe as rajadas e cada lado das folhas tremula no seu ritmo
  const f = (n, d) => `<img class="copa-img fr fr-${n}" src="assets/copa-${n}.webp" srcset="assets/copa-${n}-300.webp 300w, assets/copa-${n}-480.webp 480w, assets/copa-${n}.webp 640w" sizes="${COPA_SIZES}" width="640" height="511" alt="" decoding="async" draggable="false" style="--fd:${d.toFixed(2)}s;--fo:${(-r() * 3).toFixed(2)}s">`;
  const dd = (-(o.seed || 1) % 6 * .45).toFixed(2) + "s";
  return `<div class="pl${o.inv ? " inv" : ""}" style="${flip}"><div class="pl-l pl-corpo" style="--dd:${dd}">${svg(tr)}
    <div class="pl-l pl-copa" style="transform-origin:${ox} ${oy};--dd:${dd}">
      <div class="copa" style="${estilo}">${f("c", 3.2 + r())}${f("e", 1.9 + r() * .7)}${f("d", 2.2 + r() * .7)}</div></div></div></div>`;
}

/* grama: touceiras de capim ornamental (como o do canteiro do shopping), com lâminas curvas em degradê,
   do verde escuro da base ao verde claro da ponta, e capim baixo preenchendo entre elas. Três camadas que balançam com defasagem. */
function grama(o = {}) {
  const r = rnd(o.seed || 3), W = o.w || 600, H = o.h || 80;
  const defs = `<defs>
    <linearGradient id="gA" gradientUnits="userSpaceOnUse" x1="0" y1="${H}" x2="0" y2="0"><stop offset="0" stop-color="#1c3514"/><stop offset=".45" stop-color="#3f7329"/><stop offset="1" stop-color="#9cc45f"/></linearGradient>
    <linearGradient id="gB" gradientUnits="userSpaceOnUse" x1="0" y1="${H}" x2="0" y2="0"><stop offset="0" stop-color="#16300f"/><stop offset=".5" stop-color="#2f5e21"/><stop offset="1" stop-color="#6fa043"/></linearGradient>
    <linearGradient id="gC" gradientUnits="userSpaceOnUse" x1="0" y1="${H}" x2="0" y2="0"><stop offset="0" stop-color="#22401a"/><stop offset=".55" stop-color="#56913a"/><stop offset="1" stop-color="#c3d985"/></linearGradient>
  </defs>`;
  const grupos = ["", "", ""];
  const lamina = (x, ang, len, w, tom, grupo) => {
    // lâmina afinando até a ponta, curvando para fora
    const dx = Math.sin(ang) * len, dy = Math.cos(ang) * len, curva = Math.sin(ang) * len * .35;
    const tx = x + dx + curva, ty = H - dy * (.85 + r() * .15);
    const mx = x + dx * .45, my = H - dy * .62;
    grupos[grupo] += `<path d="M${(x - w).toFixed(1)} ${H} Q${(mx - w * .5).toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q${(mx + w * .6).toFixed(1)} ${(my + 2).toFixed(1)} ${(x + w).toFixed(1)} ${H}Z" fill="url(#${tom})"/>`;
  };
  // capim baixo contínuo
  const nBaixo = Math.round((o.n || 260) * .7);
  for (let i = 0; i < nBaixo; i++) lamina(r() * W, (r() - .5) * .9, H * (.22 + r() * .3), 1.1 + r() * 1.6, ["gB", "gA"][i % 2], i % 3);
  // touceiras de capim
  const nT = Math.max(3, Math.round(W / 46));
  for (let t = 0; t < nT; t++) {
    const cx = (t + r()) * W / nT, alt = H * (.62 + r() * .38), n = 9 + Math.floor(r() * 9);
    for (let k = 0; k < n; k++) {
      const ang = (k / (n - 1) - .5) * 1.5 + (r() - .5) * .25;
      lamina(cx + (r() - .5) * 6, ang, alt * (1 - Math.abs(ang) * .32) * (.75 + r() * .3), 1.6 + r() * 1.8, ["gA", "gC", "gB"][k % 3], k % 3);
    }
  }
  let arbustos = "";
  const folhaTons = ["#1f3d18", "#28501e", "#326226", "#3e7430", "#4c843a", "#5a9244"];
  for (let i = 0; i < (o.arbustos || 0); i++) {
    const x = (i + .5) * W / o.arbustos + (r() - .5) * 60, rr = H * (.5 + r() * .22);
    let f = "";
    for (let k = 0; k < 200; k++) {
      const a = Math.PI + r() * Math.PI, d = rr * Math.sqrt(r());
      const lx = x + Math.cos(a) * d * 1.35, ly = H + Math.sin(a) * d;
      const alt2 = (H - ly) / rr;
      const tom = folhaTons[Math.min(5, Math.floor(alt2 * 4 + r() * 2))];
      f += `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="${(3.5 + r() * 4.5).toFixed(1)}" ry="${(2 + r() * 2.2).toFixed(1)}" transform="rotate(${(r() * 180).toFixed(0)} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="${tom}"/>`;
    }
    arbustos += `<g>${f}</g>`;
  }
  const base = `<rect x="0" y="${(H - 3).toFixed(1)}" width="${W}" height="3" fill="#1a3012"/>`;
  const svg = c => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${defs}${c}</svg>`;
  if (o.fundo) {
    const url = c => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${defs}${c}</svg>`)}")`;
    return [arbustos + grupos[0] + base, grupos[1], grupos[2]].map((c, i) => `<div class="gl gl${i} gl-fundo" style="background-image:${url(c).replace(/"/g, "&quot;")}"></div>`).join("");
  }
  return `<div class="gl gl0">${svg(arbustos + grupos[0] + base)}</div><div class="gl gl1">${svg(grupos[1])}</div><div class="gl gl2">${svg(grupos[2])}</div>`;
}

/* ---------- horários ---------- */
function regras(l) {
  return l.h.map(r => {
    const [d, t] = r.split(" ");
    const dias = new Set();
    d.split(",").forEach(p => { const [a, b] = p.split("-").map(Number); for (let i = a; i <= (b ?? a); i++) dias.add(i); });
    const [ab, fe] = t.split("-").map(Number);
    return { dias, ab, fe };
  });
}
LOJAS.forEach(l => l._r = regras(l));
const aberta = (l, dia, h) => l._r.some(r => r.dias.has(dia) && h >= r.ab && h < r.fe);
const fmtH = h => { const H = Math.floor(h) % 24, M = Math.round((h % 1) * 60); return M ? `${H}h${String(M).padStart(2, "0")}` : `${H}h`; };
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
/* número da loja como aparece nas páginas: "Loja 29", ou "Lojas 29 e 30" para quem ocupa duas salas (campo salas) */
const rotuloLoja = l => l.salas ? `Lojas ${l.salas}` : `Loja ${l.num}`;
/* loja com autoatendimento 24h (campo aut): mesmo fechada, atende pela máquina */
const atende = l => l._st.on || !!l.aut;
function status(l, dia, h) {
  if (aberta(l, dia, h)) {
    const r = l._r.find(r => r.dias.has(dia) && h >= r.ab && h < r.fe);
    return { on: true, txt: r.fe >= 24 ? "Aberta · até meia-noite" : `Aberta · fecha às ${fmtH(r.fe)}` };
  }
  for (let k = 0; k < 8; k++) {
    const d = (dia + k) % 7;
    const hoje = l._r.filter(r => r.dias.has(d) && (k > 0 || r.ab > h)).sort((a, b) => a.ab - b.ab)[0];
    if (hoje) {
      const quando = k === 0 ? `abre às ${fmtH(hoje.ab)}` : k === 1 ? `abre amanhã às ${fmtH(hoje.ab)}` : `abre ${DIAS[d]} às ${fmtH(hoje.ab)}`;
      return { on: false, txt: `Fechada · ${quando}` };
    }
  }
  return { on: false, txt: "Fechada" };
}
function tabelaHorario(l, dia) {
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  return ordem.map(d => {
    const rs = l._r.filter(r => r.dias.has(d));
    const t = rs.length ? rs.map(r => `${fmtH(r.ab)} – ${r.fe >= 24 ? "0h" : fmtH(r.fe)}`).join(", ") : "Fechada";
    return `<div class="${d === dia ? "hoje" : ""}"><span>${DIAS[d][0].toUpperCase() + DIAS[d].slice(1)}</span><span>${t}</span></div>`;
  }).join("");
}

/* ---------- interior vivo das lojas ----------
   Cada vitrine é uma sala em três planos: parede do fundo (prateleiras, luminárias e o logo da loja num quadro),
   gente (quem atende e quem compra) e o balcão na frente. Ao passar pela varanda, os planos deslizam em velocidades
   diferentes e a loja ganha profundidade. Só transform, só nas vitrines visíveis. */
const GENTE = {
  em_pe: (c) => `<svg viewBox="0 0 40 100" aria-hidden="true"><g fill="${c}"><circle cx="20" cy="11" r="8"/><path d="M8 26c0-5 5-8 12-8s12 3 12 8l3 34c0 3-2 5-5 5h-2l-1 33h-6l-1-28h-1l-1 28h-6l-1-33H10c-3 0-5-2-5-5z"/></g></svg>`,
  balcao: (c) => `<svg viewBox="0 0 50 60" aria-hidden="true"><g fill="${c}"><circle cx="25" cy="13" r="9"/><path d="M6 60c0-22 6-34 19-34s19 12 19 34z"/></g></svg>`,
};
function sala(l) {
  const r = rnd(l.slug.length * 7 + l.nome.charCodeAt(0)), esq = r() > .5;
  const cxCliente = esq ? 14 + r() * 14 : 58 + r() * 14, cxAtend = esq ? 56 + r() * 16 : 22 + r() * 16;
  return `<div class="pl-fundo"><span class="prateleiras"></span><span class="lumi l1"></span><span class="lumi l2"></span>
      <span class="quadro"><img src="assets/logos/${l.logo}.webp" width="300" height="300" alt="" loading="lazy" decoding="async"></span></div>
    <div class="pl-gente">
      <span class="pessoa atend" style="left:${cxAtend.toFixed(0)}%">${GENTE.balcao("rgba(18,12,9,.62)")}</span>
      <span class="pessoa cliente${r() > .5 ? " anda" : ""}" style="left:${cxCliente.toFixed(0)}%;--dur:${(11 + r() * 8).toFixed(1)}s;--atraso:${(-r() * 10).toFixed(1)}s">${GENTE.em_pe("rgba(14,10,8,.7)")}</span>
    </div>
    <div class="pl-frente"><span class="balcao"></span><span class="nome-vitrine">${l.cat}</span></div>`;
}

/* ---------- monta a varanda ---------- */
const baysEl = $("#bays");
let html = "";
/* as lojas aparecem na mesma ordem da varanda de verdade */
const ORDEM = window.ORDEM_VARANDA || [];
const NA_ORDEM = [...ORDEM.map(s => LOJAS.find(l => l.slug === s)).filter(Boolean), ...LOJAS.filter(l => !ORDEM.includes(l.slug))];
html += `<section class="bay bay-grupo" id="g-inicio" aria-labelledby="h-inicio">
    <div class="pilar"><span class="mao e"></span><span class="mao d"></span><i></i></div>
    <div class="grupo-tabua"><h2 id="h-inicio">A varanda</h2><p>Loja por loja, na mesma ordem de quem passeia pelo shopping.</p></div>
    <div class="vaso"><div class="palm">${coqueiro({ anima: true, cor: "#2f5a35", cor2: "#3d6e3f", tronco: "#6b5640", coco: "#5a6b2e", seed: 9 })}</div></div>
    <p class="grupo-chao">${LOJAS.length} lojas</p>
  </section>`;
/* ---------- Sorriso Baiano por dentro (refeito em 5/dez com o vídeo e as fotos da casa) ----------
   É a vista de quem para na calçada e olha para dentro: a varanda coberta de lona listrada amarela e branca, com o
   varal de lâmpadas, os pendentes de louça azul e branca, os globos de vidro e as flores penduradas; o balcão comprido
   de madeira com os vasinhos vermelhos de rosas e os banquinhos de corda trançada, com a poltrona listrada de azul na
   frente; e, ao fundo, o café aberto: a estante de ferro cheia de taças, a baiana no balcão com as capivarinhas e a
   plaquinha "Guaratibe-se", as duas vitrines refrigeradas acesas, a adega, a parede de pedra e as luminárias de palha.
   A cena tem uma perspectiva só (olho a 1,5 m do chão) e cinco planos. Cada plano é um SVG na mesma escala
   (1000 = altura da vitrine) e mais largo que qualquer tela: em qualquer proporção o desenho mantém o tamanho e só
   corta as sobras dos lados. Na caminhada, o fundo escorrega mais que a frente, como numa janela de verdade. */
const CSP = { f: 1239, hz: 537 };
const csY = (h, z) => CSP.hz - CSP.f * (h - 150) / z;      // altura (cm) a uma distância z (cm) → y na vitrine (0 a 1000)
const csX = (x, z) => CSP.f * x / z;                       // deslocamento lateral (cm) → x a partir do centro
const csK = z => CSP.f / z;                                // centímetros → unidades, naquela distância
const r1 = v => Math.round(v * 10) / 10;
const csSvg = (corpo, defs = "") => `<svg viewBox="-1000 0 2000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs ? `<defs>${defs}</defs>` : ""}${corpo}</svg>`;
const csHalo = (id, cor, a) => `<radialGradient id="${id}"><stop offset="0" stop-color="${cor}" stop-opacity="${a}"/><stop offset=".38" stop-color="${cor}" stop-opacity="${(a * .32).toFixed(2)}"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient>`;
const csLin = (id, paradas, vertical = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${paradas.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`;

/* objetos pequenos (x, y da base na tela e k = unidades por cm naquela distância) */
const csTaca = (x, yb, k, tipo) => {
  if (tipo === 0) { const a = 20 * k, w = 4.2 * k, t = yb - a; return `M${r1(x - w)} ${r1(t)}Q${r1(x - w)} ${r1(t + .55 * a)} ${r1(x)} ${r1(t + .5 * a)}Q${r1(x + w)} ${r1(t + .55 * a)} ${r1(x + w)} ${r1(t)}M${r1(x)} ${r1(t + .5 * a)}V${r1(yb)}M${r1(x - 3.2 * k)} ${r1(yb)}H${r1(x + 3.2 * k)}`; }
  if (tipo === 1) { const a = 16 * k, w = 6 * k, t = yb - a; return `M${r1(x - w)} ${r1(t)}L${r1(x)} ${r1(t + .45 * a)}L${r1(x + w)} ${r1(t)}M${r1(x)} ${r1(t + .45 * a)}V${r1(yb)}M${r1(x - 3.2 * k)} ${r1(yb)}H${r1(x + 3.2 * k)}`; }
  const a = 13 * k, w = 6 * k, t = yb - a; return `M${r1(x - w)} ${r1(t)}Q${r1(x)} ${r1(t + .42 * a)} ${r1(x + w)} ${r1(t)}M${r1(x)} ${r1(t + .2 * a)}V${r1(yb)}M${r1(x - 3 * k)} ${r1(yb)}H${r1(x + 3 * k)}`;
};
const csGarrafa = (x, yb, k, a, cor, rot) => {
  const h = a * k, w = a * .14 * k, cb = yb - h * .6, gw = w * .36;
  return `<path d="M${r1(x - w)} ${r1(yb)}V${r1(cb + w * .6)}Q${r1(x - w)} ${r1(cb)} ${r1(x - gw)} ${r1(cb - w * .5)}V${r1(yb - h)}H${r1(x + gw)}V${r1(cb - w * .5)}Q${r1(x + w)} ${r1(cb)} ${r1(x + w)} ${r1(cb + w * .6)}V${r1(yb)}Z" fill="${cor}"/>` +
    (rot ? `<rect x="${r1(x - w)}" y="${r1(yb - h * .4)}" width="${r1(w * 2)}" height="${r1(h * .2)}" fill="${rot}"/>` : "") +
    `<rect x="${r1(x - w * .62)}" y="${r1(cb + w * .5)}" width="${r1(Math.max(.8, w * .28))}" height="${r1(h * .42)}" fill="#fff" opacity=".2"/>`;
};
const csXicara = (x, yb, k, cor) => { const w = 7.5 * k, h = 6.5 * k;
  return `<rect x="${r1(x - w / 2)}" y="${r1(yb - h)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(2 * k)}" fill="${cor}"/><path d="M${r1(x + w / 2)} ${r1(yb - h * .8)}q${r1(2.6 * k)} ${r1(.3 * k)} 0 ${r1(3.6 * k)}" fill="none" stroke="${cor}" stroke-width="${r1(1.2 * k)}"/>`; };
const csFlores = (R, cx, cy, raio, n, cores, folhas = .3) => {
  let g = "";
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * raio, verde = R() < folhas;
    const cor = verde ? ["#2f5a26", "#3f6f31", "#4e8139"][i % 3] : cores[Math.floor(R() * cores.length)];
    g += `<circle cx="${r1(cx + Math.cos(a) * d)}" cy="${r1(cy + Math.sin(a) * d * .9)}" r="${r1(raio * (verde ? .2 : .14 + R() * .1))}" fill="${cor}"/>`;
  }
  return g;
};

/* ---------- plano do fundo: o café ---------- */
function csCafe() {
  const R = rnd(31);
  // profundidades (cm): boca do café, parede do fundo, estante, balcão, baiana, barista, vitrines, adega, luminárias
  const Z = { boca: 560, parede: 760, estante: 752, balcao: 728, baiana: 732, barista: 745, vitr: 662, adega: 700, balde: 650, palha: 690 };
  const zF = Z.parede, kF = csK(zF), yT = csY(290, zF), yC = csY(0, zF);   // parede do fundo: do forro (309) ao chão (782)
  let s = "";
  // forro de ripas do café, visto de baixo (aparece entre a persiana e a parede), com o trilho de spots
  const yBoca = csY(272, Z.boca);
  s += `<rect x="-1000" y="230" width="2000" height="${r1(yT - 228)}" fill="url(#csForro)"/>`;
  let rip = "";
  for (let x = -640; x <= 640; x += 9) rip += `M${r1(csX(x, 640))} ${r1(csY(290, 640))}L${r1(csX(x, zF))} ${r1(yT)}`;
  s += `<path d="${rip}" stroke="#5a3417" stroke-width="1.1" opacity=".55"/>`;
  [668, 712].forEach(z => s += `<rect x="-1000" y="${r1(csY(290, z) - 3)}" width="2000" height="6" fill="#4a2c13"/><rect x="-1000" y="${r1(csY(290, z) + 3)}" width="2000" height="2" fill="#2a170a" opacity=".6"/>`);
  [-300, -110, 80, 270].forEach(x => { const X = csX(x, 700), y = csY(290, 700); s += `<rect x="${r1(X - 4)}" y="${r1(y - 1)}" width="8" height="13" rx="2.4" fill="#111"/><circle class="cs-bulbo" cx="${r1(X)}" cy="${r1(y + 12)}" r="2.3"/>`; });
  // persiana de bambu enrolada na boca do café
  s += `<rect x="-1000" y="236" width="2000" height="${r1(yBoca - 236)}" fill="#9a6a37"/>`;
  let pr = ""; for (let y = 238; y < yBoca - 1; y += 3) pr += `M-1000 ${r1(y)}H1000`;
  for (let x = -960; x <= 960; x += 150) pr += `M${x} 236V${r1(yBoca)}`;
  s += `<path d="${pr}" stroke="#6a4220" stroke-width=".9" opacity=".65"/><rect x="-1000" y="${r1(yBoca - 3)}" width="2000" height="4" fill="#24150a" opacity=".55"/>`;
  // parede grafite e chão de porcelanato
  s += `<rect x="-1000" y="${r1(yT)}" width="2000" height="${r1(yC - yT)}" fill="url(#csParede)"/>`;
  s += `<rect x="-1000" y="${r1(yC)}" width="2000" height="${r1(csY(0, Z.boca) - yC + 2)}" fill="url(#csPiso)"/>`;
  let jt = "";
  [730, 690, 650, 610].forEach(z => jt += `M-1000 ${r1(csY(0, z))}H1000`);
  for (let x = -600; x <= 600; x += 60) jt += `M${r1(csX(x, zF))} ${r1(yC)}L${r1(csX(x, Z.boca))} ${r1(csY(0, Z.boca))}`;
  s += `<path d="${jt}" stroke="#5f5953" stroke-width="1" opacity=".5"/><rect x="-1000" y="${r1(csY(0, Z.boca) - 2)}" width="2000" height="4" fill="#1c1c1c"/>`;
  // lado esquerdo: a vidraça do café para a rua, escura, e a parede de pedra atrás do caixa
  const p0 = csX(-335, zF), p1 = csX(-190, zF);
  s += `<rect x="-1000" y="${r1(yT)}" width="${r1(p0 + 1000)}" height="${r1(yC - yT)}" fill="url(#csVidroRua)"/>`;
  for (let i = 0; i < 9; i++) s += `<circle class="cs-luz" cx="${r1(-990 + R() * (p0 + 960))}" cy="${r1(yT + 70 + R() * 220)}" r="${r1(1.6 + R() * 2.2)}" fill="#ffd58a"/>`;
  s += `<rect x="${r1(p0 - 4)}" y="${r1(yT)}" width="8" height="${r1(yC - yT)}" fill="#141414"/>`;
  s += `<rect x="${r1(p0)}" y="${r1(yT)}" width="${r1(p1 - p0)}" height="${r1(yC - yT)}" fill="url(#csPedra)"/><rect x="${r1(p0)}" y="${r1(yT)}" width="${r1(p1 - p0)}" height="${r1(yC - yT)}" fill="url(#csPedraLuz)"/>`;
  // quadros, cardápios e fotos de pão na parede, entre a estante e a geladeira
  const q = (x, h, w, a, cor) => `<rect x="${r1(csX(x, zF))}" y="${r1(csY(h, zF))}" width="${r1(w * kF)}" height="${r1(a * kF)}" fill="#161616"/><rect x="${r1(csX(x, zF) + 1.6)}" y="${r1(csY(h, zF) + 1.6)}" width="${r1(w * kF - 3.2)}" height="${r1(a * kF - 3.2)}" fill="${cor}"/>`;
  s += q(130, 214, 14, 10, "#dccca3") + q(146, 216, 10, 10, "#2f4f7a") + q(131, 196, 12, 9, "#e5d9be") + q(146, 196, 11, 9, "#cdb88f");
  s += q(129, 174, 8, 12, "#f2eee5") + q(139, 174, 8, 12, "#f2eee5") + q(149, 174, 8, 12, "#f2eee5");
  [[158, 205, "#d08a4c"], [163, 190, "#b8743a"], [158, 176, "#e0a868"]].forEach(([x, h, c]) => s += `<rect x="${r1(csX(x, zF))}" y="${r1(csY(h, zF))}" width="${r1(8 * kF)}" height="${r1(10 * kF)}" fill="${c}"/><ellipse cx="${r1(csX(x + 4, zF))}" cy="${r1(csY(h - 5.5, zF))}" rx="${r1(2.6 * kF)}" ry="${r1(2 * kF)}" fill="#f3d39a" opacity=".85"/>`);
  // luz quente das luminárias de palha na parede
  const palhas = [[-262, 202], [-205, 212], [-72, 206], [38, 214], [130, 208], [205, 213]];
  let poca = "";
  palhas.forEach(([x, h]) => poca += `<ellipse cx="${r1(csX(x, zF))}" cy="${r1(csY(h - 45, zF))}" rx="${r1(75 * kF)}" ry="${r1(70 * kF)}"/>`);
  s += `<g class="cs-luz" fill="url(#csPoca)">${poca}</g>`;
  // estante de ferro com prateleiras de madeira: taças, garrafas, xícaras e pratos (como na foto da casa)
  const zS = Z.estante, kS = csK(zS), xs = [-95, -22, 52, 125].map(x => csX(x, zS));
  const tb = [252, 220, 188, 156, 124].map(h => csY(h, zS));
  let taca = "", vidro = "", it = "";
  // fileira de cima: martinis e coupes, a caixinha de xícaras coloridas, a chaleira verde-água, taças de vinho
  for (let i = 0; i < 4; i++) taca += csTaca(csX(-88 + i * 8.5, zS), tb[1], kS, i % 2 ? 2 : 1);
  it += `<rect x="${r1(csX(-56, zS))}" y="${r1(tb[1] - 14 * kS)}" width="${r1(11 * kS)}" height="${r1(14 * kS)}" fill="#2a2016"/>` + ["#d6583e", "#e3b440", "#5aa36a", "#4a78c2"].map((c, i) => `<circle cx="${r1(csX(-53.4 + i * 2.6, zS))}" cy="${r1(tb[1] - 8.5 * kS)}" r="${r1(1.5 * kS)}" fill="${c}"/>`).join("");
  for (let i = 0; i < 5; i++) taca += csTaca(csX(-36 + i * 9, zS), tb[1], kS, 1);
  for (let i = 0; i < 2; i++) taca += csTaca(csX(13 + i * 9, zS), tb[1], kS, 2);
  it += `<path d="M${r1(csX(58, zS))} ${r1(tb[1])}v${r1(-14 * kS)}q${r1(6.5 * kS)} ${r1(-6 * kS)} ${r1(13 * kS)} 0v${r1(14 * kS)}z" fill="#bfdcc6"/><path d="M${r1(csX(71, zS))} ${r1(tb[1] - 11 * kS)}l${r1(4 * kS)} ${r1(-4 * kS)}" stroke="#bfdcc6" stroke-width="${r1(1.6 * kS)}"/><rect x="${r1(csX(61, zS))}" y="${r1(tb[1] - 19 * kS)}" width="${r1(7 * kS)}" height="${r1(3.4 * kS)}" rx="1" fill="#9fbfa8"/>`;
  for (let i = 0; i < 5; i++) taca += csTaca(csX(82 + i * 9, zS), tb[1], kS, 0);
  // segunda: caixa azul, jarra de inox, o pacote de café preto, taças e algumas garrafas
  it += `<rect x="${r1(csX(-92, zS))}" y="${r1(tb[2] - 21 * kS)}" width="${r1(8 * kS)}" height="${r1(21 * kS)}" fill="#22345e"/><rect x="${r1(csX(-91, zS))}" y="${r1(tb[2] - 15 * kS)}" width="${r1(6 * kS)}" height="${r1(4 * kS)}" fill="#c9b47a"/>`;
  it += `<path d="M${r1(csX(-81, zS))} ${r1(tb[2])}v${r1(-14 * kS)}h${r1(9 * kS)}v${r1(14 * kS)}z" fill="#9aa3a8"/>`;
  it += `<path d="M${r1(csX(-67, zS))} ${r1(tb[2])}v${r1(-24 * kS)}l${r1(2 * kS)} ${r1(-2.5 * kS)}h${r1(9 * kS)}l${r1(2 * kS)} ${r1(2.5 * kS)}v${r1(24 * kS)}z" fill="#141210"/><rect x="${r1(csX(-65, zS))}" y="${r1(tb[2] - 15 * kS)}" width="${r1(9 * kS)}" height="${r1(5 * kS)}" fill="#c98b3a"/>`;
  for (let i = 0; i < 3; i++) taca += csTaca(csX(-46 + i * 8, zS), tb[2], kS, 0);
  for (let i = 0; i < 4; i++) taca += csTaca(csX(-15 + i * 8.5, zS), tb[2], kS, 1);
  it += csGarrafa(csX(20, zS), tb[2], kS, 27, "#3b2a1e") + csGarrafa(csX(30, zS), tb[2], kS, 24, "#c9c2b0", "#7a2b2b") + csGarrafa(csX(40, zS), tb[2], kS, 26, "#4a3a1a");
  for (let i = 0; i < 8; i++) taca += csTaca(csX(57 + i * 8.6, zS), tb[2], kS, 0);
  // terceira: licores e xaropes coloridos, as taças douradas, chás e canecas de vidro
  ["#e7e2d4", "#b8281e", "#d8a23a", "#f0e9da", "#2e5c3a", "#b8281e", "#e8d6a8", "#6b2a1a", "#c43a2a", "#d6c48e"].forEach((c, i) => it += csGarrafa(csX(-91 + i * 7, zS), tb[3], kS, 25 + (i % 3) * 3, c, i % 2 ? "#f2ead8" : "#2a2a2a"));
  ["#e0a12a", "#f0b63a", "#d89428"].forEach((c, i) => it += `<path d="M${r1(csX(-12 + i * 10, zS) - 4.5 * kS)} ${r1(tb[3] - 17 * kS)}q${r1(4.5 * kS)} ${r1(10 * kS)} ${r1(9 * kS)} 0z" fill="${c}"/><path d="M${r1(csX(-12 + i * 10, zS))} ${r1(tb[3] - 11 * kS)}V${r1(tb[3])}" stroke="${c}" stroke-width="1.4"/>`);
  for (let i = 0; i < 2; i++) taca += csTaca(csX(20 + i * 9, zS), tb[3], kS, 0);
  ["#5b3d7a", "#e6dcc6", "#c26b3a"].forEach((c, i) => it += `<rect x="${r1(csX(54 + i * 10, zS))}" y="${r1(tb[3] - 12 * kS)}" width="${r1(8 * kS)}" height="${r1(12 * kS)}" fill="${c}"/>`);
  for (let i = 0; i < 4; i++) vidro += `<rect x="${r1(csX(87 + i * 9, zS))}" y="${r1(tb[3] - 10 * kS)}" width="${r1(7 * kS)}" height="${r1(10 * kS)}"/>`;
  // de baixo: copos, pratos e as xícaras em tons pastel
  for (let i = 0; i < 8; i++) vidro += `<rect x="${r1(csX(-92 + i * 8.6, zS))}" y="${r1(tb[4] - 11 * kS)}" width="${r1(6 * kS)}" height="${r1(11 * kS)}"/>`;
  for (let i = 0; i < 2; i++) it += `<rect x="${r1(csX(-12 + i * 20, zS))}" y="${r1(tb[4] - 6 * kS)}" width="${r1(17 * kS)}" height="${r1(6 * kS)}" rx="1.5" fill="#e9e4da"/><path d="M${r1(csX(-12 + i * 20, zS))} ${r1(tb[4] - 3 * kS)}h${r1(17 * kS)}" stroke="#bcb5a8" stroke-width="1"/>`;
  ["#bfe0c8", "#f2c9cf", "#f4f1ea", "#bfe0c8", "#d9cce8", "#f2c9cf", "#f4f1ea", "#bfe0c8"].forEach((c, i) => it += csXicara(csX(58 + i * 8.4, zS), tb[4], kS, c));
  // em cima da estante: o espumante e a garrafona cheia de rolhas
  it += csGarrafa(csX(14, zS), tb[0], kS, 34, "#16201a", "#e8e0c8");
  it += `<path d="M${r1(csX(24, zS))} ${r1(tb[0])}v${r1(-26 * kS)}q0 ${r1(-6 * kS)} ${r1(5 * kS)} ${r1(-8 * kS)}v${r1(-6 * kS)}h${r1(6 * kS)}v${r1(6 * kS)}q${r1(5 * kS)} ${r1(2 * kS)} ${r1(5 * kS)} ${r1(8 * kS)}v${r1(26 * kS)}z" fill="#c8a06a" opacity=".9"/>`;
  for (let i = 0; i < 16; i++) it += `<circle cx="${r1(csX(25.5 + R() * 13, zS))}" cy="${r1(tb[0] - (2 + R() * 22) * kS)}" r="${r1(1.4 * kS)}" fill="${R() < .5 ? "#8a5a2e" : "#a8743e"}"/>`;
  let est = "";
  tb.forEach(y => est += `<rect x="${r1(xs[0] - 3)}" y="${r1(y)}" width="${r1(xs[3] - xs[0] + 6)}" height="3.8" fill="#dcb36a"/><rect x="${r1(xs[0] - 3)}" y="${r1(y + 3.8)}" width="${r1(xs[3] - xs[0] + 6)}" height="1.6" fill="#5e4220"/>`);
  xs.forEach(x => est += `<rect x="${r1(x - 1.9)}" y="${r1(csY(260, zS))}" width="3.8" height="${r1(csY(110, zS) - csY(260, zS))}" fill="#0f0f0f"/>`);
  s += `<rect x="${r1(xs[0])}" y="${r1(tb[0])}" width="${r1(xs[3] - xs[0])}" height="${r1(csY(110, zS) - tb[0])}" fill="#1d1c18" opacity=".45"/>`;
  s += `<g fill="#e8eef0" opacity=".12">${vidro}</g><g fill="none" stroke="#e8eef0" stroke-width="1" opacity=".5">${vidro}</g>`;
  s += est + it + `<g fill="none" stroke="#f1ebdd" stroke-width="1.2" stroke-linecap="round" opacity=".88"><path d="${taca}"/></g>`;
  // geladeira de bebidas (porta de vidro acesa, latas vermelhas e azuis), porta da cozinha e a porta de vidro para o corredor
  const g0 = csX(170, zF), g1 = csX(226, zF), gt = csY(195, zF);
  s += `<rect x="${r1(g0)}" y="${r1(gt)}" width="${r1(g1 - g0)}" height="${r1(yC - gt)}" rx="2" fill="#101112"/><rect x="${r1(g0 + 5)}" y="${r1(gt + 16)}" width="${r1(g1 - g0 - 10)}" height="${r1(yC - gt - 48)}" fill="url(#csGela)"/>`;
  let latas = "";
  const gw = g1 - g0 - 18;
  for (let f = 0; f < 5; f++) { const y = gt + 24 + f * (yC - gt - 60) / 5; latas += `<rect x="${r1(g0 + 6)}" y="${r1(y + 19)}" width="${r1(g1 - g0 - 12)}" height="1.8" fill="#8fa3ad"/>`;
    for (let i = 0; i < 6; i++) latas += `<rect x="${r1(g0 + 9 + i * gw / 6)}" y="${r1(y + 4)}" width="${r1(gw / 6 - 2.4)}" height="15" rx="1.4" fill="${f < 2 ? (i % 3 ? "#d6eaf4" : "#9cc8de") : f < 4 ? (i < 3 ? "#d4372c" : "#2d5fc0") : "#c7cdd2"}"/>`; }
  s += latas + `<rect class="cs-luz" x="${r1(g0 + 5)}" y="${r1(gt + 16)}" width="3" height="${r1(yC - gt - 48)}" fill="#eaf7ff"/>`;
  const c0 = csX(236, zF), c1 = csX(320, zF), ct = csY(210, zF);
  s += `<rect x="${r1(c0)}" y="${r1(ct)}" width="${r1(c1 - c0)}" height="${r1(yC - ct)}" fill="#b9d4e7"/><rect x="${r1(c0)}" y="${r1(ct)}" width="${r1(c1 - c0)}" height="${r1(yC - ct)}" fill="url(#csCozinha)"/>`;
  s += `<rect x="${r1(c0 + 26)}" y="${r1(ct + 70)}" width="44" height="58" fill="#f3f6f8"/><rect x="${r1(c0 + 8)}" y="${r1(ct + 160)}" width="${r1(c1 - c0 - 16)}" height="8" fill="#8b979e"/><rect x="${r1(c0 + 8)}" y="${r1(ct + 168)}" width="${r1(c1 - c0 - 16)}" height="${r1(yC - ct - 168)}" fill="#6d5a48"/><rect x="${r1(c0 - 4)}" y="${r1(ct)}" width="8" height="${r1(yC - ct)}" fill="#5b4632"/>`;
  const v0 = csX(330, zF), v1 = csX(440, zF);
  s += `<rect x="${r1(v0)}" y="${r1(yT)}" width="${r1(v1 - v0)}" height="${r1(yC - yT)}" fill="url(#csVidroAzul)"/><path d="M${r1(v0)} ${r1(yT)}V${r1(yC)}M${r1(v1)} ${r1(yT)}V${r1(yC)}M${r1((v0 + v1) / 2)} ${r1(yT)}V${r1(yC)}" stroke="#0c0c0c" stroke-width="6"/><path d="M${r1(v0 + 12)} ${r1(yC - 40)}L${r1(v0 + 60)} ${r1(yT + 30)}" stroke="#fff" stroke-width="7" opacity=".08"/>`;
  // a barista no caixa, de óculos e coque, em frente à parede de pedra
  { const kb = csK(Z.barista), xb = csX(-238, Z.barista), yb = csY(110, Z.barista), u = v => r1(v * kb);
    s += `<g class="cs-barista"><path d="M${r1(xb - 19 * kb)} ${r1(yb + 8)}L${r1(xb - 18 * kb)} ${r1(yb - 24 * kb)}Q${r1(xb - 17 * kb)} ${r1(yb - 29 * kb)} ${r1(xb - 9 * kb)} ${r1(yb - 30 * kb)}H${r1(xb + 9 * kb)}Q${r1(xb + 17 * kb)} ${r1(yb - 29 * kb)} ${r1(xb + 18 * kb)} ${r1(yb - 24 * kb)}L${r1(xb + 19 * kb)} ${r1(yb + 8)}Z" fill="#171717"/>` +
      `<path d="M${r1(xb + 17.5 * kb)} ${r1(yb - 25 * kb)}q${u(4)} ${u(9)} ${u(-1)} ${u(21)}l${u(-9)} ${u(3)}l${u(3)} ${u(-6)}l${u(4)} ${u(-1)}q${u(2)} ${u(-8)} ${u(-1)} ${u(-15)}z" fill="#8a5a40"/>` +
      `<rect x="${r1(xb - 3.6 * kb)}" y="${r1(yb - 35 * kb)}" width="${u(7.2)}" height="${u(7)}" fill="#7d503a"/>` +
      `<ellipse cx="${r1(xb + 1 * kb)}" cy="${r1(yb - 41.5 * kb)}" rx="${u(7.4)}" ry="${u(9.4)}" fill="#8f5d44"/>` +
      `<path d="M${r1(xb - 7.5 * kb)} ${r1(yb - 38 * kb)}q${u(-1)} ${u(-13)} ${u(8)} ${u(-13.5)}q${u(8)} ${u(.5)} ${u(7.5)} ${u(8)}q${u(-4)} ${u(-2)} ${u(-8)} ${u(-2)}q${u(-5)} ${u(1)} ${u(-6)} ${u(7)}z" fill="#1d1510"/><circle cx="${r1(xb - 5.5 * kb)}" cy="${r1(yb - 51 * kb)}" r="${u(4.4)}" fill="#1d1510"/>` +
      `<path d="M${r1(xb + .5 * kb)} ${r1(yb - 42.5 * kb)}h${u(8)}" stroke="#151515" stroke-width="${u(1)}"/></g>`; }
  // balcão do café: tampo de madeira e frente de madeira de demolição
  const zB = Z.balcao, kB = csK(zB), ybB = csY(110, zB), bx0 = csX(-270, zB), bx1 = csX(166, zB);
  s += `<rect x="${r1(bx0)}" y="${r1(ybB + 5)}" width="${r1(bx1 - bx0)}" height="${r1(csY(0, zB) - ybB - 5)}" fill="url(#csDemolicao)"/><rect x="${r1(bx0)}" y="${r1(ybB + 5)}" width="${r1(bx1 - bx0)}" height="${r1(csY(0, zB) - ybB - 5)}" fill="url(#csDemolicaoSombra)"/>`;
  s += `<rect x="${r1(bx0 - 2)}" y="${r1(ybB - 1)}" width="${r1(bx1 - bx0 + 4)}" height="6.4" rx="1" fill="#c48c50"/><rect x="${r1(bx0 - 2)}" y="${r1(ybB - 1)}" width="${r1(bx1 - bx0 + 4)}" height="1.8" fill="#ecbd7e" opacity=".85"/>`;
  // em cima do balcão: o caixa, a estante de livros em zigue-zague, potes de rolha, a escultura de madeira, o novelo, o vaso azul e o escorredor
  const oB = (x, h = 110) => [csX(x, zB), csY(h, zB)];
  let bal = "";
  { const [x, y] = oB(-212); bal += `<path d="M${r1(x - 8)} ${r1(y)}l3 -11h13l3 11z" fill="#222"/><rect x="${r1(x - 9)}" y="${r1(y - 28)}" width="19" height="16" rx="2" fill="#1c1c1c"/><rect class="cs-luz" x="${r1(x - 7)}" y="${r1(y - 26)}" width="15" height="12" fill="#cfe8d6"/>`; }
  { const [x, y] = oB(-186); for (let i = 0; i < 4; i++) bal += `<path d="M${r1(x - 22 + i * 11)} ${r1(y - i * 11)}l17 -15l4 3.6l-17 15z" fill="#efe6d6"/><path d="M${r1(x - 19.5 + i * 11)} ${r1(y - 2.5 - i * 11)}l13.5 -12" stroke="${["#a33a32", "#c8a76a", "#7a2a2a", "#e0d2b0"][i]}" stroke-width="5"/>`;
    bal += `<path d="M${r1(x - 25)} ${r1(y)}h38v-5h-38z" fill="#3a2a1c"/>`; }
  { const [x, y] = oB(-160); bal += `<path d="M${r1(x - 6)} ${r1(y)}q-2.5 -12 2.5 -16h7q5 4 2.5 16z" fill="#d9cbb0"/>` + csFlores(rnd(8), x, y - 25, 14, 26, ["#e2559b", "#f07db4", "#c93c84"]); }
  [[50, 25], [63, 22]].forEach(([xc, a]) => { const [x, y] = oB(xc); bal += `<rect x="${r1(x - 6.5 * kB)}" y="${r1(y - a * kB)}" width="${r1(13 * kB)}" height="${r1(a * kB)}" rx="2" fill="#e8e2d2" opacity=".35"/>`;
    for (let i = 0; i < 18; i++) bal += `<circle cx="${r1(x + (R() - .5) * 10 * kB)}" cy="${r1(y - (1.5 + R() * (a - 3)) * kB)}" r="${r1(1.5 * kB)}" fill="${R() < .5 ? "#8a5a2e" : "#a8743e"}"/>`; });
  { const [x, y] = oB(77); bal += `<path d="M${r1(x - 9)} ${r1(y)}q1 -10 -1 -15q-1 -11 10 -16q11 5 10 16q-2 5 -1 15z" fill="#d49a5a"/><path d="M${r1(x - 3)} ${r1(y - 34)}q8 -9 14 -2" stroke="#b77a3e" stroke-width="4" fill="none"/>`; }
  { const [x, y] = oB(39); bal += `<path d="M${r1(x - 10)} ${r1(y)}l4 -21h12l4 21z" fill="#f1ebdd"/><path d="M${r1(x - 7.5)} ${r1(y - 5)}h15M${r1(x - 6.5)} ${r1(y - 10)}h13M${r1(x - 5.5)} ${r1(y - 15)}h11" stroke="#d6ccb8" stroke-width="1.2"/>`; }
  { const [x, y] = oB(102); bal += `<path d="M${r1(x - 11)} ${r1(y)}q-6 -17 2.5 -29q-3.5 -7 1 -12h15q4.5 5 1 12q8.5 12 2.5 29z" fill="#1c2550"/><circle cx="${r1(x - 2)}" cy="${r1(y - 19)}" r="3.2" fill="#e8e2d6"/><circle cx="${r1(x + 5)}" cy="${r1(y - 12)}" r="2.4" fill="#c8453a"/><circle cx="${r1(x + 1)}" cy="${r1(y - 27)}" r="2" fill="#e8c860"/>`; }
  { const [x, y] = oB(146); bal += `<path d="M${r1(x - 16)} ${r1(y)}v-36M${r1(x + 30)} ${r1(y)}v-36M${r1(x - 16)} ${r1(y - 36)}h46M${r1(x - 16)} ${r1(y - 17)}h46" stroke="#0e0e0e" stroke-width="2.4"/>`;
    for (let i = 0; i < 6; i++) bal += `<ellipse cx="${r1(x - 9 + i * 7)}" cy="${r1(y - 26)}" rx="2.8" ry="9.5" fill="${i % 2 ? "#3a3a3a" : "#5a5a5a"}"/>`;
    bal += `<rect x="${r1(x + 36)}" y="${r1(y - 19)}" width="11" height="19" rx="2.4" fill="#bcc4c8"/>`; }
  s += bal;
  // a baiana no balcão: busto de vestido dourado, colar com coração e coques com miçangas;
  // na frente, as duas capivarinhas abraçadas com o coração e a plaquinha azul "Guaratibe-se", do Prado
  { const kb2 = csK(Z.baiana), x = csX(14, Z.baiana), y = csY(110, Z.baiana), u = v => r1(v * kb2);
    s += `<g class="cs-baiana">` +
      `<path d="M${r1(x - 20 * kb2)} ${r1(y)}q0 ${u(-16)} ${u(3)} ${u(-20)}q${u(2)} ${u(-4)} ${u(9)} ${u(-5)}h${u(16)}q${u(7)} ${u(1)} ${u(9)} ${u(5)}q${u(3)} ${u(4)} ${u(3)} ${u(20)}z" fill="url(#csOuro)"/>` +
      `<path d="M${r1(x - 17 * kb2)} ${r1(y - 19 * kb2)}q${u(17)} ${u(7)} ${u(34)} 0q${u(-2)} ${u(-6)} ${u(-8)} ${u(-6)}h${u(-18)}q${u(-6)} 0 ${u(-8)} ${u(6)}z" fill="#3a2216"/>` +
      Array.from({ length: 9 }, (_, i) => { const fx = x + (-14 + (i % 5) * 7 + (i > 4 ? 3.5 : 0)) * kb2, fy = y - (i > 4 ? 6 : 12.5) * kb2; return `<ellipse cx="${r1(fx)}" cy="${r1(fy)}" rx="${u(2.1)}" ry="${u(1.1)}" fill="#8a6418" transform="rotate(${i * 37} ${r1(fx)} ${r1(fy)})"/>`; }).join("") +
      `<rect x="${r1(x - 3.6 * kb2)}" y="${r1(y - 31 * kb2)}" width="${u(7.2)}" height="${u(10)}" fill="#3a2216"/>` +
      `<ellipse cx="${r1(x)}" cy="${r1(y - 38 * kb2)}" rx="${u(7)}" ry="${u(8.8)}" fill="#3e2418"/><ellipse cx="${r1(x - 2.2 * kb2)}" cy="${r1(y - 40 * kb2)}" rx="${u(2.4)}" ry="${u(3.6)}" fill="#5e3a27" opacity=".7"/>` +
      `<path d="M${r1(x - 6.8 * kb2)} ${r1(y - 40 * kb2)}q${u(-1)} ${u(-9)} ${u(6.8)} ${u(-9.5)}q${u(7.8)} ${u(.5)} ${u(6.8)} ${u(9.5)}q${u(-6.8)} ${u(-4.5)} ${u(-13.6)} 0z" fill="#1d120b"/>` +
      [[-6, -49.5, 3.4, "#e6c348"], [0, -52.5, 3.8, "#c83a2e"], [6, -49.5, 3.4, "#3d6fc0"]].map(([dx, dy, r, c]) => `<circle cx="${r1(x + dx * kb2)}" cy="${r1(y + dy * kb2)}" r="${u(r)}" fill="#1d120b"/><circle cx="${r1(x + dx * kb2)}" cy="${r1(y + (dy - r * .6) * kb2)}" r="${u(1.3)}" fill="${c}"/>`).join("") +
      `<circle cx="${r1(x - 7.3 * kb2)}" cy="${r1(y - 35 * kb2)}" r="${u(1.5)}" fill="none" stroke="#d9d4c8" stroke-width=".9"/><circle cx="${r1(x + 7.3 * kb2)}" cy="${r1(y - 35 * kb2)}" r="${u(1.5)}" fill="none" stroke="#d9d4c8" stroke-width=".9"/>` +
      `<path d="M${r1(x - 4.5 * kb2)} ${r1(y - 24 * kb2)}q${u(4.5)} ${u(4)} ${u(9)} 0" fill="none" stroke="#e6c35a" stroke-width="1.4"/><path d="M${r1(x)} ${r1(y - 20.4 * kb2)}l${u(-1.6)} ${u(-1.6)}a${u(.9)} ${u(.9)} 0 0 1 ${u(1.6)} ${u(-.9)}a${u(.9)} ${u(.9)} 0 0 1 ${u(1.6)} ${u(.9)}z" fill="#c8202e"/>` +
      `<ellipse cx="${r1(x - 6 * kb2)}" cy="${r1(y - 4 * kb2)}" rx="${u(6)}" ry="${u(5)}" fill="#8b6646"/><ellipse cx="${r1(x + 6 * kb2)}" cy="${r1(y - 4 * kb2)}" rx="${u(6)}" ry="${u(5)}" fill="#7d5a3c"/><ellipse cx="${r1(x - 8.5 * kb2)}" cy="${r1(y - 3 * kb2)}" rx="${u(2.4)}" ry="${u(1.8)}" fill="#a98460"/><ellipse cx="${r1(x + 8.5 * kb2)}" cy="${r1(y - 3 * kb2)}" rx="${u(2.4)}" ry="${u(1.8)}" fill="#a07a56"/>` +
      `<path d="M${r1(x)} ${r1(y - 1.5 * kb2)}l${u(-3.2)} ${u(-3.2)}a${u(1.8)} ${u(1.8)} 0 0 1 ${u(3.2)} ${u(-1.8)}a${u(1.8)} ${u(1.8)} 0 0 1 ${u(3.2)} ${u(1.8)}z" fill="#d3202e"/>` +
      `<rect x="${r1(x + 14 * kb2)}" y="${r1(y - 6.5 * kb2)}" width="${u(22)}" height="${u(6.5)}" rx="${u(.6)}" fill="#2f5ba6"/><text x="${r1(x + 25 * kb2)}" y="${r1(y - 1.8 * kb2)}" font-size="${u(4.2)}" font-style="italic" font-family="Georgia,serif" fill="#fff" text-anchor="middle">Guaratibe-se</text>` +
      `</g>`; }
  // as duas vitrines refrigeradas acesas (luz fria), com doces e salgados nas prateleiras de vidro
  const vitr = (xa, xb2) => { const z = Z.vitr, k = csK(z), a = csX(xa, z), b = csX(xb2, z), t = csY(140, z), g = csY(86, z), c = csY(0, z);
    let v = `<rect x="${r1(a)}" y="${r1(g)}" width="${r1(b - a)}" height="${r1(c - g)}" fill="url(#csBaseVitr)"/><rect x="${r1(a)}" y="${r1(g)}" width="${r1(b - a)}" height="2" fill="#5a5550"/><text x="${r1(a + 5)}" y="${r1(g + 20)}" font-size="15" font-weight="700" font-family="Jost,sans-serif" fill="#d8d8d8" opacity=".8">R</text>`;
    v += `<rect x="${r1(a)}" y="${r1(t)}" width="${r1(b - a)}" height="${r1(g - t)}" fill="url(#csFrio)"/>`;
    [.37, .69].forEach((p, pi) => { const y = t + (g - t) * p; v += `<rect x="${r1(a + 4)}" y="${r1(y)}" width="${r1(b - a - 8)}" height="2" fill="#ffffff" opacity=".75"/>`;
      for (let i = 0; i < 3; i++) { const cx = a + (b - a) * (.2 + i * .3); v += `<ellipse cx="${r1(cx)}" cy="${r1(y - 1.2)}" rx="${r1(6 * k)}" ry="${r1(1.4 * k)}" fill="#fbfbfb"/><ellipse cx="${r1(cx)}" cy="${r1(y - 3.4 * k)}" rx="${r1(4.4 * k)}" ry="${r1(2.8 * k)}" fill="${["#e3c08a", "#c98b52", "#f0d9b0", "#d7a36e", "#e8b4bd", "#c58a4a"][(i + pi * 3) % 6]}"/><rect x="${r1(cx - 2.6 * k)}" y="${r1(y + 2.5)}" width="${r1(5.2 * k)}" height="${r1(2 * k)}" fill="#fff" opacity=".85"/>`; } });
    v += `<rect x="${r1(a)}" y="${r1(t)}" width="${r1(b - a)}" height="${r1(g - t)}" fill="none" stroke="#0d0d0d" stroke-width="3"/><rect x="${r1(a + 2.5)}" y="${r1(t + 2)}" width="${r1(b - a - 5)}" height="3.2" fill="#ffffff"/>`;
    v += `<path d="M${r1(a + 10)} ${r1(g - 5)}L${r1(a + 34)} ${r1(t + 8)}" stroke="#fff" stroke-width="7" opacity=".16"/>`;
    return v; };
  s += `<ellipse class="cs-frio" cx="${r1(csX(-66, Z.vitr))}" cy="${r1(csY(112, Z.vitr))}" rx="190" ry="120" fill="url(#csFrioHalo)"/>`;
  s += vitr(-132, -68) + vitr(-64, 0);
  // balde verde-água com buganvília, na quina da vitrine
  { const z = Z.balde, k = csK(z), x = csX(-140, z), y = csY(58, z);
    s += `<path d="M${r1(x - 9 * k)} ${r1(y - 30 * k)}h${r1(18 * k)}l${r1(-2 * k)} ${r1(30 * k)}h${r1(-14 * k)}z" fill="#a9d6c6"/>` + csFlores(rnd(14), x, y - 42 * k, 16 * k, 52, ["#c8307a", "#e75a9b", "#f08ab8", "#b02068"]); }
  // adega climatizada de inox, o livro de vinhos em cima, e a prateleira branca de garrafas
  { const z = Z.adega, a = csX(28, z), b = csX(74, z), t = csY(88, z), c = csY(0, z);
    s += `<rect x="${r1(a)}" y="${r1(t)}" width="${r1(b - a)}" height="${r1(c - t)}" rx="2" fill="#a7adb1"/><rect x="${r1(a + 5)}" y="${r1(t + 6)}" width="${r1(b - a - 10)}" height="${r1(c - t - 14)}" fill="#171c21"/>`;
    for (let f = 0; f < 4; f++) for (let i = 0; i < 5; i++) s += `<circle cx="${r1(a + 12 + i * (b - a - 24) / 4)}" cy="${r1(t + 17 + f * 17)}" r="3.8" fill="${(i + f) % 3 ? "#3a1a22" : "#283a24"}" stroke="#d8cfc0" stroke-width=".9"/>`;
    s += `<rect x="${r1(a + 8)}" y="${r1(t - 6)}" width="38" height="6" fill="#4a2b52"/>`; }
  { const z = Z.adega, k = csK(z), a = csX(80, z), b = csX(150, z);
    s += `<path d="M${r1(a)} ${r1(csY(0, z))}V${r1(csY(100, z))}M${r1(b)} ${r1(csY(0, z))}V${r1(csY(100, z))}" stroke="#8a5534" stroke-width="3.4"/>`;
    [95, 60, 25].forEach(h => s += `<rect x="${r1(a)}" y="${r1(csY(h, z))}" width="${r1(b - a)}" height="5" fill="#ebe6dc"/>`);
    for (let i = 0; i < 6; i++) s += csGarrafa(a + 10 + i * (b - a - 20) / 5, csY(95, z), k, 31, i % 3 === 2 ? "#1f2a1e" : "#26141a", "#e9e0c8");
    for (let i = 0; i < 6; i++) s += csGarrafa(a + 10 + i * (b - a - 20) / 5, csY(60, z), k, 31, i % 2 ? "#1f2a1e" : "#26141a", "#e9e0c8");
    for (let i = 0; i < 4; i++) s += csGarrafa(csX(22 + i * 8, Z.balcao), csY(110, Z.balcao), csK(Z.balcao), 31, i === 1 ? "#1d2a3e" : "#26141a", "#efe6d0"); }
  // luminárias de palha acesas, penduradas do forro do café
  palhas.forEach(([x, h]) => { const z = Z.palha, k = csK(z), cx = csX(x, z), yb2 = csY(h, z), yt = csY(h + 30, z), wt = 11 * k, wb = 15 * k;
    let l = `<circle class="cs-halo" cx="${r1(cx)}" cy="${r1(yb2 - 10 * k)}" r="${r1(62 * k)}" fill="url(#csHaloP)"/><path d="M${r1(cx)} ${r1(yBoca)}V${r1(yt)}" stroke="#111" stroke-width="1.2"/>`;
    l += `<path d="M${r1(cx - wt)} ${r1(yt)}L${r1(cx - wb)} ${r1(yb2)}H${r1(cx + wb)}L${r1(cx + wt)} ${r1(yt)}Z" fill="url(#csPalha)"/>`;
    let fio = ""; for (let i = 1; i < 9; i++) { const p = i / 9; fio += `M${r1(cx - wt + 2 * wt * p)} ${r1(yt)}L${r1(cx - wb + 2 * wb * p)} ${r1(yb2)}`; }
    l += `<path d="${fio}M${r1(cx - wt)} ${r1(yt + 1.2)}H${r1(cx + wt)}M${r1(cx - wb)} ${r1(yb2 - 1.2)}H${r1(cx + wb)}" stroke="#8a5f2c" stroke-width="1.1" opacity=".75"/>`;
    l += `<ellipse class="cs-bulbo" cx="${r1(cx)}" cy="${r1(yb2 - 9 * k)}" rx="${r1(3.6 * k)}" ry="${r1(5 * k)}"/>`;
    s += l; });
  const defs = csLin("csParede", [[0, "#34332e"], [.55, "#43423b"], [1, "#3a3833"]]) +
    csLin("csForro", [[0, "#6e3f1b"], [1, "#b97a3d"]]) +
    csLin("csPiso", [[0, "#6c6660"], [1, "#857d74"]]) +
    csLin("csBaseVitr", [[0, "#2c2824"], [1, "#181512"]]) +
    csLin("csVidroRua", [[0, "#0d1116"], [1, "#1a222b"]]) +
    csLin("csVidroAzul", [[0, "#0d1a3e"], [.6, "#1f3f9e"], [1, "#12245a"]]) +
    csLin("csCozinha", [[0, "#ffffff", .25], [1, "#7fa6c0", .35]]) +
    csLin("csGela", [[0, "#f2fbff"], [1, "#a9cfe2"]], false) +
    csLin("csFrio", [[0, "#f6fcff"], [.5, "#dbf1ff"], [1, "#a6d3f0"]]) +
    csLin("csOuro", [[0, "#e7bb52"], [1, "#a97a22"]]) +
    csLin("csPalha", [[0, "#f8d996"], [1, "#da9d46"]]) +
    csLin("csDemolicaoSombra", [[0, "#000", .08], [1, "#000", .45]]) +
    csLin("csPedraLuz", [[0, "#000", .3], [.55, "#000", 0], [1, "#000", .22]], false) +
    csHalo("csHaloP", "#ffcf7a", .5) + csHalo("csPoca", "#ffc773", .32) + csHalo("csFrioHalo", "#c9ecff", .5) +
    `<pattern id="csPedra" width="30" height="10" patternUnits="userSpaceOnUse"><rect width="30" height="10" fill="#a89e8a"/><rect x=".6" y=".6" width="13.6" height="4" fill="#d9d1c0"/><rect x="15" y=".6" width="14.4" height="4" fill="#c6bca8"/><rect x="-7" y="5.6" width="13.8" height="4" fill="#cfc6b3"/><rect x="7.6" y="5.6" width="14" height="4" fill="#e2dbcc"/><rect x="22.4" y="5.6" width="14" height="4" fill="#bfb5a0"/></pattern>` +
    `<pattern id="csDemolicao" width="160" height="21" patternUnits="userSpaceOnUse"><rect width="160" height="21" fill="#5d5144"/><rect y="0" width="96" height="10" fill="#76695a"/><rect x="97" y="0" width="63" height="10" fill="#6a5d4e"/><rect x="0" y="11" width="44" height="9.5" fill="#827260"/><rect x="45" y="11" width="115" height="9.5" fill="#665848"/><path d="M4 4h40M60 7h30M110 3h40M8 15h30M70 17h60" stroke="#a89680" stroke-width=".8" opacity=".6"/></pattern>`;
  return csSvg(s, defs);
}

/* ---------- plano da lona: listras, a tora que atravessa, o varal de lâmpadas, os pendentes e as flores ---------- */
function csTeto() {
  const R = rnd(53), H = 280, zA = 300, zB = 560, LIS = 11;
  let s = "";
  // lona: faixas de 15 cm paralelas à fachada, que vão ficando finas no fundo; o tecido ondula de leve
  const bordas = [];
  for (let z = zA, i = 0; z <= zB + .1; z += LIS, i++) {
    const pts = []; for (let x = -1000; x <= 1000; x += 50) pts.push(`${x} ${r1(csY(H, z) + .9 * csK(z) * Math.sin(x / 140 + i * 1.3))}`);
    bordas.push(pts);
  }
  s += `<rect x="-1000" y="0" width="2000" height="${r1(csY(H, zB) + 3)}" fill="#f4ecd8"/>`;
  for (let i = 0; i < bordas.length - 1; i += 2) s += `<path d="M${bordas[i].join("L")}L${bordas[i + 1].slice().reverse().join("L")}Z" fill="#efbd2c"/>`;
  s += `<rect x="-1000" y="0" width="2000" height="${r1(csY(H, zB) + 3)}" fill="url(#csLonaSombra)"/>`;
  s += `<rect class="cs-tinta" x="-1000" y="0" width="2000" height="${r1(csY(H, zB) + 3)}" fill="#ff9d3a"/>`;
  // a tora roliça que atravessa a varanda por baixo da lona
  { const z = 380, a = csY(H - 1, z), b = csY(H - 21, z); let top = "", bot = "";
    for (let x = -1000; x <= 1000; x += 40) { top += `L${x} ${r1(a + (R() - .5) * 3)}`; bot = `L${x} ${r1(b + (R() - .5) * 4)}` + bot; }
    const forma = `M${top.slice(1)}${bot.replace(/^L/, "L")}Z`;
    s += `<path d="${forma}" fill="url(#csMadTex)"/><path d="${forma}" fill="url(#csTora)"/>`;
    for (let i = 0; i < 7; i++) { const x = -900 + i * 300 + R() * 90; s += `<ellipse cx="${r1(x)}" cy="${r1(a + (b - a) * (.35 + R() * .3))}" rx="${r1(6 + R() * 6)}" ry="${r1(3 + R() * 2)}" fill="#1c110a" opacity=".55"/>`; } }
  // varal de lâmpadas: fios que cruzam a lona na diagonal, presos na frente e no fundo
  const fios = [[-175, 75], [-88, 180], [0, 272], [175, -75], [88, -180], [0, -272], [-300, -30]];
  let fio = "", bulbo = "", halo = "", soq = "";
  fios.forEach(([xa, xb]) => {
    const dz = zB - 8 - (zA + 6), dx = xb - xa, L = Math.hypot(dx, dz), n = Math.round(L / 40);
    let d = "";
    for (let i = 0; i <= 40; i++) { const t = i / 40, z = zA + 6 + dz * t, x = xa + dx * t, h = H - 3 - 11 * 4 * t * (1 - t); d += `${i ? "L" : "M"}${r1(csX(x, z))} ${r1(csY(h, z))}`; }
    fio += d;
    for (let i = 1; i < n; i++) { const t = i / n, z = zA + 6 + dz * t, x = xa + dx * t, h = H - 3 - 11 * 4 * t * (1 - t), k = csK(z), X = csX(x, z), Y = csY(h, z);
      soq += `<rect x="${r1(X - 1.3 * k)}" y="${r1(Y - .6 * k)}" width="${r1(2.6 * k)}" height="${r1(3 * k)}" rx="${r1(.6 * k)}"/>`;
      bulbo += `<ellipse cx="${r1(X)}" cy="${r1(Y + 5.6 * k)}" rx="${r1(2.4 * k)}" ry="${r1(3.3 * k)}"/>`;
      halo += `<circle cx="${r1(X)}" cy="${r1(Y + 5.6 * k)}" r="${r1(13 * k)}"/>`; }
  });
  s += `<g class="cs-halo" fill="url(#csHaloL)">${halo}</g><path d="${fio}" fill="none" stroke="#1d140d" stroke-width=".9" opacity=".6"/><g fill="#1a1a1a">${soq}</g><g class="cs-bulbo">${bulbo}</g>`;
  // flores penduradas: buganvília rosa, glicínia branca e folhas
  const flor = (x, z, comp, seed) => { const Rf = rnd(seed), k = csK(z), X = csX(x, z), y0 = csY(H, z); let g = "";
    g += `<path d="M${r1(X)} ${r1(y0)}q${r1(4 * k)} ${r1(comp * .35 * k)} ${r1(-2 * k)} ${r1(comp * .7 * k)}t${r1(3 * k)} ${r1(comp * .3 * k)}" stroke="#4a6a33" stroke-width="${r1(.7 * k)}" fill="none"/>`;
    for (let i = 0; i < 52; i++) { const t = Math.pow(Rf(), .8), yy = y0 + t * comp * k, larg = (1 - t * .65) * 9 * k, xx = X + Math.sin(t * 5 + seed) * 2.5 * k + (Rf() - .5) * larg * 2;
      const tipo = Rf(), cor = tipo < .26 ? ["#2f5a26", "#457a35", "#5d9442"][i % 3] : t > .62 && tipo < .7 ? ["#f4ede2", "#efe2e6", "#fff8ee"][i % 3] : ["#e2559b", "#f07db4", "#c93c84", "#f6a9c9"][i % 4];
      const rr = (tipo < .26 ? 2.1 : 1.5 + Rf() * 1.1) * k * (1 - t * .35);
      g += tipo < .26 ? `<ellipse cx="${r1(xx)}" cy="${r1(yy)}" rx="${r1(rr * .55)}" ry="${r1(rr)}" fill="${cor}" transform="rotate(${Math.round(Rf() * 180)} ${r1(xx)} ${r1(yy)})"/>` : `<circle cx="${r1(xx)}" cy="${r1(yy)}" r="${r1(rr)}" fill="${cor}"/>`; }
    return g; };
  // pendentes: cúpula de louça branca com flores azuis, e globo de vidro com filamento e soquete de cobre
  let nCup = 0;
  const cupula = (x, z, topo) => { const k = csK(z), X = csX(x, z), yc = csY(H, z), yt = csY(topo, z), W = 40 * k, D = 14 * k, yr = yt + D;
    let g = `<circle class="cs-halo" cx="${r1(X)}" cy="${r1(yr + 8 * k)}" r="${r1(48 * k)}" fill="url(#csHaloL)"/><path d="M${r1(X)} ${r1(yc)}V${r1(yt - 2 * k)}" stroke="#141414" stroke-width="${r1(Math.max(1, .35 * k))}"/><rect x="${r1(X - 2 * k)}" y="${r1(yt - 3 * k)}" width="${r1(4 * k)}" height="${r1(3.4 * k)}" fill="#1a1a1a"/>`;
    g += `<path d="M${r1(X - W / 2)} ${r1(yr)}C${r1(X - W / 2)} ${r1(yt + D * .2)} ${r1(X - W * .2)} ${r1(yt)} ${r1(X)} ${r1(yt)}C${r1(X + W * .2)} ${r1(yt)} ${r1(X + W / 2)} ${r1(yt + D * .2)} ${r1(X + W / 2)} ${r1(yr)}Z" fill="url(#csLouca)"/>`;
    // louça pintada à mão: três flores grandes e folhas azuis, recortadas no formato da cúpula, e o filete na borda
    const id = "csCup" + (nCup++), forma = `M${r1(X - W / 2)} ${r1(yr)}C${r1(X - W / 2)} ${r1(yt + D * .2)} ${r1(X - W * .2)} ${r1(yt)} ${r1(X)} ${r1(yt)}C${r1(X + W * .2)} ${r1(yt)} ${r1(X + W / 2)} ${r1(yt + D * .2)} ${r1(X + W / 2)} ${r1(yr)}Z`;
    let pint = "";
    [[-.56, .5, .15], [0, .56, .17], [.56, .5, .15]].forEach(([u, v, t]) => { const fx = X + u * W * .5, fy = yr - D * v, rr = W * t * (1 - Math.abs(u) * .25);
      for (let p = 0; p < 6; p++) { const a = p * Math.PI / 3 + .26, px = fx + Math.cos(a) * rr * .5, py = fy + Math.sin(a) * rr * .3; pint += `<ellipse cx="${r1(px)}" cy="${r1(py)}" rx="${r1(rr * .42)}" ry="${r1(rr * .2)}" transform="rotate(${Math.round(a * 57.3)} ${r1(px)} ${r1(py)})"/>`; }
      pint += `<circle cx="${r1(fx)}" cy="${r1(fy)}" r="${r1(rr * .14)}" fill="#f4f1ea"/>`; });
    [-.29, .29].forEach(u => { const fx = X + u * W * .5, fy = yr - D * .3; pint += `<ellipse cx="${r1(fx - W * .025)}" cy="${r1(fy)}" rx="${r1(W * .05)}" ry="${r1(W * .018)}" transform="rotate(-35 ${r1(fx - W * .025)} ${r1(fy)})"/><ellipse cx="${r1(fx + W * .025)}" cy="${r1(fy - W * .01)}" rx="${r1(W * .05)}" ry="${r1(W * .018)}" transform="rotate(35 ${r1(fx + W * .025)} ${r1(fy - W * .01)})"/>`; });
    g += `<clipPath id="${id}"><path d="${forma}"/></clipPath><g clip-path="url(#${id})" fill="#25356f">${pint}<path d="M${r1(X - W / 2)} ${r1(yr - 1.9 * k)}H${r1(X + W / 2)}" stroke="#25356f" stroke-width="${r1(1.3 * k)}"/><path d="M${r1(X - W / 2)} ${r1(yr - 4.2 * k)}H${r1(X + W / 2)}" stroke="#25356f" stroke-width="${r1(.45 * k)}"/></g>`;
    g += `<circle cx="${r1(X)}" cy="${r1(yt + 1.2 * k)}" r="${r1(2.6 * k)}" fill="#25356f"/>`;
    g += `<ellipse cx="${r1(X)}" cy="${r1(yr)}" rx="${r1(W / 2)}" ry="${r1(W * .1)}" fill="url(#csLoucaDentro)"/>`;
    g += `<ellipse class="cs-bulbo" cx="${r1(X)}" cy="${r1(yr + 4.2 * k)}" rx="${r1(5.2 * k)}" ry="${r1(5.6 * k)}"/><ellipse cx="${r1(X - 1.6 * k)}" cy="${r1(yr + 3 * k)}" rx="${r1(1.4 * k)}" ry="${r1(2 * k)}" fill="#fff" opacity=".6"/>`;
    return g; };
  const globo = (x, z, soq) => { const k = csK(z), X = csX(x, z), yc = csY(H, z), ys = csY(soq, z), rr = 12 * k, cy = ys + 7 * k + rr;
    let g = `<circle class="cs-halo" cx="${r1(X)}" cy="${r1(cy)}" r="${r1(44 * k)}" fill="url(#csHaloL)"/><path d="M${r1(X)} ${r1(yc)}V${r1(ys)}" stroke="#141414" stroke-width="${r1(Math.max(1, .35 * k))}"/>`;
    g += `<circle cx="${r1(X)}" cy="${r1(cy)}" r="${r1(rr)}" fill="url(#csGlobo)"/><circle cx="${r1(X)}" cy="${r1(cy)}" r="${r1(rr)}" fill="none" stroke="#e9d3a0" stroke-width="${r1(.5 * k)}" opacity=".6"/>`;
    g += `<path class="cs-filamento" d="M${r1(X - 2.4 * k)} ${r1(cy - 7 * k)}V${r1(cy + 4 * k)}M${r1(X + 2.4 * k)} ${r1(cy - 7 * k)}V${r1(cy + 4 * k)}M${r1(X)} ${r1(cy - 7 * k)}V${r1(cy + 5 * k)}" stroke-width="${r1(.6 * k)}" fill="none"/>`;
    g += `<rect x="${r1(X - 2.4 * k)}" y="${r1(ys)}" width="${r1(4.8 * k)}" height="${r1(8 * k)}" rx="${r1(1 * k)}" fill="url(#csCobre)"/><path d="M${r1(X - rr * .55)} ${r1(cy - rr * .45)}a${r1(rr * .8)} ${r1(rr * .8)} 0 0 1 ${r1(rr * .5)} ${r1(-rr * .38)}" stroke="#fff" stroke-width="${r1(1.1 * k)}" fill="none" opacity=".55"/>`;
    return g; };
  const vime = (x, z, topo) => { const k = csK(z), X = csX(x, z), yc = csY(H, z), yt = csY(topo, z), w = 16 * k, a = 30 * k;
    let g = `<circle class="cs-halo" cx="${r1(X)}" cy="${r1(yt + a * .6)}" r="${r1(40 * k)}" fill="url(#csHaloL)"/><path d="M${r1(X)} ${r1(yc)}V${r1(yt)}" stroke="#141414" stroke-width="1"/>`;
    g += `<path d="M${r1(X - w * .35)} ${r1(yt)}Q${r1(X - w * 1.1)} ${r1(yt + a * .55)} ${r1(X - w * .55)} ${r1(yt + a)}H${r1(X + w * .55)}Q${r1(X + w * 1.1)} ${r1(yt + a * .55)} ${r1(X + w * .35)} ${r1(yt)}Z" fill="url(#csPalhaV)"/>`;
    let tr = ""; for (let i = 1; i < 7; i++) tr += `M${r1(X - w)} ${r1(yt + a * i / 7)}H${r1(X + w)}`;
    return g + `<path d="${tr}" stroke="#7a5428" stroke-width=".8" opacity=".6" clip-path="none"/>`; };
  // de trás para a frente
  s += vime(300, 548, 238) + cupula(190, 530, 230) + cupula(-235, 545, 231) + cupula(-22, 505, 228);
  s += globo(-205, 392, 238) + globo(235, 405, 236) + globo(16, 428, 231);
  s += flor(-300, 345, 64, 3) + flor(342, 350, 60, 11);
  s += cupula(-90, 356, 233) + cupula(108, 372, 230);
  s += flor(-152, 330, 70, 5) + flor(26, 342, 58, 7) + flor(205, 334, 72, 9);
  const defs = csLin("csLonaSombra", [[0, "#2a1606", .45], [.16, "#2a1606", 0], [.62, "#2a1606", 0], [1, "#2a1606", .28]]) +
    csLin("csTora", [[0, "#ffd9a6", .16], [.3, "#000", 0], [.75, "#000", .45], [1, "#000", .75]]) +
    `<pattern id="csMadTex" width="420" height="140" patternUnits="userSpaceOnUse"><image href="assets/tex/madeira-hd.webp" width="420" height="420" y="-140" preserveAspectRatio="none"/></pattern>` +
    `<radialGradient id="csLouca" cx=".45" cy=".25" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#efebe2"/><stop offset="1" stop-color="#bdb6a8"/></radialGradient>` +
    `<radialGradient id="csLoucaDentro"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#e6c88e"/></radialGradient>` +
    `<radialGradient id="csGlobo" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#fff1c8" stop-opacity=".95"/><stop offset=".45" stop-color="#e2b866" stop-opacity=".55"/><stop offset="1" stop-color="#8c6a3c" stop-opacity=".45"/></radialGradient>` +
    csLin("csCobre", [[0, "#e19a5c"], [.5, "#b86e36"], [1, "#7c4520"]], false) +
    csLin("csPalhaV", [[0, "#f3d395"], [1, "#c99550"]]) +
    csHalo("csHaloL", "#ffcf80", .42);
  return [s, defs];
}

/* ---------- plano do balcão: o deck, o balcão comprido com os vasinhos, os pés de madeira e os jardins verticais ---------- */
function csBalcao() {
  const R = rnd(71);
  let s = "";
  // deck da varanda, tábuas paralelas à fachada
  s += `<rect x="-1000" y="${r1(csY(0, 560))}" width="2000" height="${r1(1000 - csY(0, 560))}" fill="#563a24"/>`;
  let tab = "", tom = "";
  for (let z = 560, i = 0; z > 320; z -= 13, i++) { const y0 = csY(0, z), y1 = csY(0, z - 13);
    if (i % 2) tom += `<rect x="-1000" y="${r1(y0)}" width="2000" height="${r1(y1 - y0)}"/>`; tab += `M-1000 ${r1(y0)}H1000`; }
  s += `<g fill="#62432a">${tom}</g><path d="${tab}" stroke="#24160c" stroke-width="1.2"/>`;
  s += `<rect x="-1000" y="${r1(csY(0, 560))}" width="2000" height="${r1(1000 - csY(0, 560))}" fill="url(#csDeckLuz)"/>`;
  // sombra que o balcão faz no café e no chão
  s += `<rect x="-1000" y="680" width="2000" height="140" fill="url(#csSombraBalcao)"/>`;
  // pés de madeira rústica
  [-250, 62, 372].forEach(x => { const z = 455, k = csK(z), X = csX(x, z), w = 16 * k;
    s += `<rect x="${r1(X - w / 2)}" y="683" width="${r1(w)}" height="${r1(csY(0, z) - 683)}" fill="url(#csMadTexV)"/><rect x="${r1(X - w / 2)}" y="683" width="${r1(w)}" height="${r1(csY(0, z) - 683)}" fill="url(#csPeSombra)"/>`; });
  // balcão: tampo de madeira envernizada (reflete as lâmpadas) e a frente da tábua
  const yt0 = csY(105, 480), yt1 = csY(105, 430), yf = csY(99, 430);
  s += `<rect x="-1000" y="${r1(yt0)}" width="2000" height="${r1(yt1 - yt0)}" fill="url(#csMadTex2)"/><rect x="-1000" y="${r1(yt0)}" width="2000" height="${r1(yt1 - yt0)}" fill="url(#csTampo)"/>`;
  s += `<rect x="-1000" y="${r1(yt1)}" width="2000" height="${r1(yf - yt1)}" fill="url(#csMadTex2)"/><rect x="-1000" y="${r1(yt1)}" width="2000" height="${r1(yf - yt1)}" fill="url(#csFrenteTabua)"/>`;
  s += `<rect x="-1000" y="${r1(yt1 - .6)}" width="2000" height="1.4" fill="#f3c98f" opacity=".55"/>`;
  let refl = "";
  [-90, 108, 16, -205, 235].forEach(x => refl += `<ellipse cx="${r1(csX(x, 455))}" cy="${r1(yt0 + (yt1 - yt0) * .55)}" rx="${r1(36 * csK(455))}" ry="${r1((yt1 - yt0) * .42)}"/>`);
  s += `<g class="cs-luz" fill="url(#csReflexo)">${refl}</g>`;
  // em cima do balcão: os cardápios azuis, garrafinha de água e copo, e os vasinhos vermelhos com rosas
  const zb = 455, kb = csK(zb), yb = csY(105, zb);
  [[-84, 1], [52, 0]].forEach(([x, i]) => { const a = csX(x, 440), b = csX(x + 30, 440), c = csX(x + 2, 465), d = csX(x + 30, 465);
    s += `<path d="M${r1(a)} ${r1(csY(105.4, 440))}L${r1(b)} ${r1(csY(105.4, 440))}L${r1(d)} ${r1(csY(105.4, 465))}L${r1(c)} ${r1(csY(105.4, 465))}Z" fill="#a8d5dd"/><ellipse cx="${r1((a + b) / 2)}" cy="${r1(csY(105.4, 452))}" rx="${r1(5 * kb)}" ry="1.5" fill="#2c4f6b" opacity=".75"/>`; });
  { const x = csX(76, zb); s += `<path d="M${r1(x - 3.2 * kb)} ${r1(yb)}v${r1(-15 * kb)}q0 ${r1(-3 * kb)} ${r1(2 * kb)} ${r1(-4.5 * kb)}v${r1(-3 * kb)}h${r1(2.4 * kb)}v${r1(3 * kb)}q${r1(2 * kb)} ${r1(1.5 * kb)} ${r1(2 * kb)} ${r1(4.5 * kb)}v${r1(15 * kb)}z" fill="#d2e9f2" opacity=".72"/><rect x="${r1(x - 3.2 * kb)}" y="${r1(yb - 11 * kb)}" width="${r1(6.4 * kb)}" height="${r1(4 * kb)}" fill="#f6f8fa"/><rect x="${r1(x - 1.2 * kb)}" y="${r1(yb - 24 * kb)}" width="${r1(2.4 * kb)}" height="${r1(1.6 * kb)}" fill="#2a63b8"/>`;
    const x2 = csX(64, zb); s += `<path d="M${r1(x2 - 3.4 * kb)} ${r1(yb - 9 * kb)}l${r1(.8 * kb)} ${r1(9 * kb)}h${r1(5.2 * kb)}l${r1(.8 * kb)} ${r1(-9 * kb)}z" fill="#e6f1f4" opacity=".35" stroke="#f4f8f8" stroke-width=".8"/>`; }
  const vaso = (x, sem) => { const X = csX(x, zb), w = 13 * kb, h = 12 * kb, Rr = rnd(sem);
    let g = `<ellipse cx="${r1(X)}" cy="${r1(yb + .5)}" rx="${r1(w * .62)}" ry="${r1(1.6 * kb)}" fill="#2a1508" opacity=".35"/>`;
    g += `<path d="M${r1(X)} ${r1(yb)}C${r1(X - .62 * w)} ${r1(yb)} ${r1(X - .64 * w)} ${r1(yb - .78 * h)} ${r1(X - .36 * w)} ${r1(yb - h)}C${r1(X - .18 * w)} ${r1(yb - 1.06 * h)} ${r1(X - .05 * w)} ${r1(yb - .97 * h)} ${r1(X)} ${r1(yb - .9 * h)}C${r1(X + .05 * w)} ${r1(yb - .97 * h)} ${r1(X + .18 * w)} ${r1(yb - 1.06 * h)} ${r1(X + .36 * w)} ${r1(yb - h)}C${r1(X + .64 * w)} ${r1(yb - .78 * h)} ${r1(X + .62 * w)} ${r1(yb)} ${r1(X)} ${r1(yb)}Z" fill="url(#csVermelho)"/>`;
    g += `<ellipse cx="${r1(X - .22 * w)}" cy="${r1(yb - .62 * h)}" rx="${r1(.1 * w)}" ry="${r1(.2 * h)}" fill="#fff" opacity=".45"/>`;
    // rosas vermelhas e brancas com folhas
    const rosas = [[-4, -15, Rr() < .5], [3.5, -17, true], [0, -21, Rr() < .6], [-6.5, -19.5, false], [6, -21.5, Rr() < .4]];
    rosas.forEach(([dx, dy], i) => { if (i > 2 && Rr() < .3) return; g += `<ellipse cx="${r1(X + (dx - 3) * kb)}" cy="${r1(yb + (dy + 3) * kb)}" rx="${r1(2.6 * kb)}" ry="${r1(1.3 * kb)}" fill="#3e6b33" transform="rotate(${Math.round(-40 + Rr() * 80)} ${r1(X + (dx - 3) * kb)} ${r1(yb + (dy + 3) * kb)})"/>`; });
    rosas.forEach(([dx, dy, branca]) => { const cx = X + dx * kb, cy = yb + dy * kb, r = 3.3 * kb;
      g += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${branca ? "#f3ece0" : "#b8172c"}"/><path d="M${r1(cx - r * .55)} ${r1(cy)}a${r1(r * .55)} ${r1(r * .45)} 0 1 1 ${r1(r * .9)} ${r1(r * .15)}M${r1(cx - r * .2)} ${r1(cy - r * .1)}a${r1(r * .25)} ${r1(r * .22)} 0 1 1 ${r1(r * .35)} ${r1(.05 * r)}" fill="none" stroke="${branca ? "#cbbfab" : "#7d0d1c"}" stroke-width="${r1(.45 * kb)}"/>`; });
    return g; };
  s += vaso(-150, 2) + vaso(-18, 4) + vaso(118, 6) + vaso(252, 8) + vaso(-285, 10);
  // jardins verticais: pilar coberto de folhagem e rosas até a altura do balcão, madeira escura embaixo
  const jardim = (x, seed) => { const z = 470, k = csK(z), X = csX(x, z), w = 34 * k, yTop = csY(282, z), yMeio = csY(98, z), yChao = csY(0, z), Rj = rnd(seed);
    let g = `<rect x="${r1(X - w * .32)}" y="${r1(yMeio - 10)}" width="${r1(w * .64)}" height="${r1(yChao - yMeio + 10)}" fill="url(#csMadTexV)"/><rect x="${r1(X - w * .32)}" y="${r1(yMeio - 10)}" width="${r1(w * .64)}" height="${r1(yChao - yMeio + 10)}" fill="url(#csPeSombra)"/>`;
    g += `<rect x="${r1(X - w / 2)}" y="${r1(yTop)}" width="${r1(w)}" height="${r1(yMeio - yTop)}" rx="${r1(w * .3)}" fill="#203a1b"/>`;
    for (let i = 0; i < 165; i++) { const yy = yTop + Rj() * (yMeio - yTop), xx = X + (Rj() - .5) * w * 1.05, flor = Rj() < .2;
      const cor = flor ? ["#e96a9a", "#c92a3a", "#f3eee6", "#f2a7c3", "#d94b7a"][i % 5] : ["#2b5524", "#3a6d2e", "#4c8239", "#5f9a46", "#24461e"][i % 5];
      const rr = (flor ? 3.4 : 3) * k * (.7 + Rj() * .5);
      g += flor ? `<circle cx="${r1(xx)}" cy="${r1(yy)}" r="${r1(rr)}" fill="${cor}"/>` : `<ellipse cx="${r1(xx)}" cy="${r1(yy)}" rx="${r1(rr * .5)}" ry="${r1(rr)}" fill="${cor}" transform="rotate(${Math.round(Rj() * 180)} ${r1(xx)} ${r1(yy)})"/>`; }
    g += `<rect x="${r1(X - w / 2 - 4)}" y="${r1(yTop)}" width="${r1(w + 8)}" height="${r1(yMeio - yTop)}" fill="url(#csPilarSombra)"/>`;
    return g; };
  s += jardim(150, 21) + jardim(-205, 23);
  const defs = `<pattern id="csMadTex2" width="520" height="173" patternUnits="userSpaceOnUse"><image href="assets/tex/madeira-hd.webp" width="520" height="520" y="-120" preserveAspectRatio="none"/></pattern>` +
    `<pattern id="csMadTexV" width="120" height="360" patternUnits="userSpaceOnUse"><image href="assets/tex/madeira-hd-v.webp" width="360" height="360" preserveAspectRatio="none"/></pattern>` +
    csLin("csTampo", [[0, "#6e3a10", .3], [.55, "#d8934c", .22], [1, "#f6c27c", .4]]) +
    `<radialGradient id="csReflexo"><stop offset="0" stop-color="#fff1cf" stop-opacity=".75"/><stop offset="1" stop-color="#ffe0a8" stop-opacity="0"/></radialGradient>` +
    csLin("csFrenteTabua", [[0, "#3a1d08", .25], [1, "#1a0c03", .6]]) +
    csLin("csDeckLuz", [[0, "#000", .45], [.45, "#000", .2], [1, "#000", .05]]) +
    csLin("csSombraBalcao", [[0, "#0d0704", .78], [.6, "#0d0704", .35], [1, "#0d0704", 0]]) +
    csLin("csPeSombra", [[0, "#000", .55], [.35, "#000", .1], [.7, "#000", .25], [1, "#000", .7]], false) +
    csLin("csPilarSombra", [[0, "#000", .5], [.3, "#000", 0], [.7, "#000", .1], [1, "#000", .55]], false) +
    `<radialGradient id="csVermelho" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ff6a55"/><stop offset=".55" stop-color="#d5221c"/><stop offset="1" stop-color="#8c0e0e"/></radialGradient>`;
  return [s, defs];
}

/* ---------- plano das pessoas: quem está sentado no balcão, de costas para a calçada ---------- */
function csGente() {
  // pessoa sentada num banquinho, vista de costas (x em cm, cores da roupa e do cabelo)
  const sentada = (x, roupa, sombraRoupa, cabelo, pele, longo) => { const z = 398, k = csK(z), X = csX(x, z), u = v => r1(v * k), y = csY(0, z);
    const ombro = csY(134, z), cab = csY(150, z), base = csY(80, z);
    let g = `<g>`;
    g += `<path d="M${r1(X - 19 * k)} ${r1(base)}C${r1(X - 21 * k)} ${r1(ombro + 22 * k)} ${r1(X - 24 * k)} ${r1(ombro + 4 * k)} ${r1(X - 17 * k)} ${r1(ombro)}Q${r1(X - 8 * k)} ${r1(ombro - 4 * k)} ${r1(X)} ${r1(ombro - 4 * k)}Q${r1(X + 8 * k)} ${r1(ombro - 4 * k)} ${r1(X + 17 * k)} ${r1(ombro)}C${r1(X + 24 * k)} ${r1(ombro + 4 * k)} ${r1(X + 21 * k)} ${r1(ombro + 22 * k)} ${r1(X + 19 * k)} ${r1(base)}Z" fill="${roupa}"/>`;
    g += `<path d="M${r1(X - 19 * k)} ${r1(base)}C${r1(X - 21 * k)} ${r1(ombro + 22 * k)} ${r1(X - 24 * k)} ${r1(ombro + 4 * k)} ${r1(X - 17 * k)} ${r1(ombro)}L${r1(X - 13 * k)} ${r1(ombro + 6 * k)}Q${r1(X - 15 * k)} ${r1(ombro + 30 * k)} ${r1(X - 12 * k)} ${r1(base)}Z" fill="${sombraRoupa}" opacity=".7"/>`;
    g += `<path d="M${r1(X - 15 * k)} ${r1(ombro + 1 * k)}Q${r1(X)} ${r1(ombro - 5.5 * k)} ${r1(X + 15 * k)} ${r1(ombro + 1 * k)}" class="cs-luz" stroke="#ffc985" stroke-width="${u(1.2)}" fill="none" opacity=".7"/>`;
    g += `<rect x="${r1(X - 4 * k)}" y="${r1(cab + 4 * k)}" width="${u(8)}" height="${u(8)}" fill="${pele}"/>`;
    if (longo) g += `<path d="M${r1(X - 9 * k)} ${r1(cab - 4 * k)}Q${r1(X - 12 * k)} ${r1(ombro + 14 * k)} ${r1(X - 7 * k)} ${r1(ombro + 22 * k)}Q${r1(X)} ${r1(ombro + 25 * k)} ${r1(X + 7 * k)} ${r1(ombro + 22 * k)}Q${r1(X + 12 * k)} ${r1(ombro + 14 * k)} ${r1(X + 9 * k)} ${r1(cab - 4 * k)}Z" fill="${cabelo}"/>`;
    g += `<ellipse cx="${r1(X)}" cy="${r1(cab - 1 * k)}" rx="${u(8.6)}" ry="${u(10.6)}" fill="${cabelo}"/><path d="M${r1(X - 5 * k)} ${r1(cab - 9 * k)}q${u(5)} ${u(-3)} ${u(9)} ${u(1)}" class="cs-luz" stroke="#ffcf96" stroke-width="${u(1)}" fill="none" opacity=".5"/>`;
    if (!longo) g += `<ellipse cx="${r1(X - 8.4 * k)}" cy="${r1(cab + 1 * k)}" rx="${u(1.6)}" ry="${u(2.6)}" fill="${pele}"/><ellipse cx="${r1(X + 8.4 * k)}" cy="${r1(cab + 1 * k)}" rx="${u(1.6)}" ry="${u(2.6)}" fill="${pele}"/>`;
    return g + `</g>`; };
  return `<g class="cs-pessoas">${sentada(98, "#b85a28", "#6e2f10", "#17110d", "#6b4331", false) + sentada(-196, "#ddd6ca", "#8c8478", "#21170f", "#a87a5c", true)}</g>`;
}

/* ---------- plano da frente: banquinhos de corda trançada e a poltrona listrada de azul ---------- */
function csFrente() {
  const banco = (x, cor) => { const z = 380, k = csK(z), X = csX(x, z), ytop = csY(104, z), ybot = csY(77, z), yc = csY(0, z), zf = 420, kf = csK(zf);
    const [base, corda, escuro, perna, pernaLuz] = cor === "preto" ? ["#1b1a18", "#3d3a35", "#0d0d0c", "#141414", "#3a3a3a"] : cor === "creme" ? ["#b39f78", "#e6d6b3", "#7f6d4e", "#a48346", "#dcbc7c"] : ["#9a4522", "#d0703f", "#5f2510", "#a48346", "#dcbc7c"];
    let g = "";
    // pernas de trás (mais longe) e apoio de pés
    [-17, 17].forEach(dx => g += `<path d="M${r1(csX(x + dx, zf))} ${r1(csY(76, zf))}L${r1(csX(x + dx * 1.05, zf))} ${r1(csY(0, zf))}" stroke="${perna}" stroke-width="${r1(1.6 * kf)}"/>`);
    g += `<path d="M${r1(csX(x - 17.5, zf))} ${r1(csY(30, zf))}H${r1(csX(x + 17.5, zf))}" stroke="${perna}" stroke-width="${r1(1.4 * kf)}"/>`;
    // assento (a borda que aparece debaixo do encosto)
    g += `<path d="M${r1(X - 21 * k)} ${r1(ybot)}h${r1(42 * k)}l${r1(-2 * k)} ${r1(4 * k)}h${r1(-38 * k)}z" fill="${escuro}"/>`;
    // pernas da frente
    [-1, 1].forEach(s2 => g += `<path d="M${r1(X + s2 * 19 * k)} ${r1(ybot + 2 * k)}L${r1(X + s2 * 22 * k)} ${r1(yc)}" stroke="${perna}" stroke-width="${r1(1.9 * k)}"/><path d="M${r1(X + s2 * 19 * k - s2 * .5 * k)} ${r1(ybot + 3 * k)}L${r1(X + s2 * 21.4 * k)} ${r1(yc)}" stroke="${pernaLuz}" stroke-width="${r1(.5 * k)}" opacity=".6"/>`);
    g += `<path d="M${r1(X - 21 * k)} ${r1(csY(30, z))}H${r1(X + 21 * k)}" stroke="${perna}" stroke-width="${r1(1.6 * k)}"/>`;
    g += `<path d="M${r1(X - 20.5 * k)} ${r1(csY(30, z))}L${r1(csX(x - 17.5, zf))} ${r1(csY(30, zf))}M${r1(X + 20.5 * k)} ${r1(csY(30, z))}L${r1(csX(x + 17.5, zf))} ${r1(csY(30, zf))}" stroke="${perna}" stroke-width="${r1(1.2 * k)}"/>`;
    // encosto: moldura larga em cima, trançado em leque (como os banquinhos da casa)
    const borda = `M${r1(X - 24 * k)} ${r1(ytop + 2 * k)}Q${r1(X)} ${r1(ytop - 3 * k)} ${r1(X + 24 * k)} ${r1(ytop + 2 * k)}L${r1(X + 19 * k)} ${r1(ybot)}H${r1(X - 19 * k)}Z`;
    g += `<path d="${borda}" fill="${base}"/>`;
    let tr = ""; const cx = X, cy = ybot + 6 * k;
    for (let i = 0; i <= 12; i++) { const p = i / 12, tx = X - 23 * k + 46 * k * p, ty = ytop + 2 * k - Math.sin(p * Math.PI) * 2.6 * k; tr += `M${r1(cx)} ${r1(cy)}L${r1(tx)} ${r1(ty)}`; }
    for (let j = 1; j <= 3; j++) { const f = j / 4; tr += `M${r1(X - (19 + 5 * f) * k)} ${r1(ybot - (ybot - ytop) * f)}Q${r1(X)} ${r1(ybot - (ybot - ytop) * f - (j * 1.6) * k)} ${r1(X + (19 + 5 * f) * k)} ${r1(ybot - (ybot - ytop) * f)}`; }
    g += `<g clip-path="none"><path d="${tr}" stroke="${corda}" stroke-width="${r1(1.25 * k)}" fill="none" stroke-linecap="round"/></g>`;
    g += `<path d="${borda}" fill="none" stroke="${corda}" stroke-width="${r1(2.2 * k)}" stroke-linejoin="round"/><path d="M${r1(X - 22 * k)} ${r1(ytop + 1.2 * k)}Q${r1(X)} ${r1(ytop - 3.8 * k)} ${r1(X + 22 * k)} ${r1(ytop + 1.2 * k)}" stroke="#fff" stroke-width="${r1(.6 * k)}" fill="none" opacity=".18"/>`;
    return g; };
  const poltrona = (x) => { const z = 330, k = csK(z), X = csX(x, z), w = 56 * k, yTopo = csY(96, z), yCapa = csY(64, z), yAss = csY(44, z);
    const p3 = (dx, dz, h) => `${r1(csX(x + dx, z + dz))} ${r1(csY(h, z + dz))}`;
    let g = "";
    // pernas de trás, abertas, e a travessa do assento
    [-1, 1].forEach(s2 => g += `<path d="M${r1(X + s2 * w * .44)} ${r1(yAss)}L${r1(X + s2 * w * .56)} 1060" stroke="#7b4f2c" stroke-width="${r1(4.4 * k)}" stroke-linecap="round"/><path d="M${r1(X + s2 * w * .44 - s2 * 1.2 * k)} ${r1(yAss + 4 * k)}L${r1(X + s2 * w * .54 - s2 * 1.2 * k)} 1060" stroke="#b88452" stroke-width="${r1(1 * k)}" opacity=".5"/>`);
    g += `<rect x="${r1(X - w * .47)}" y="${r1(yAss - 3 * k)}" width="${r1(w * .94)}" height="${r1(5 * k)}" rx="${r1(1.5 * k)}" fill="#6f4627"/>`;
    // braços curvos: saem do encosto, abrem para o lado e seguem para a frente da mesa
    [-1, 1].forEach(s2 => { const d = `M${p3(s2 * 25, 0, 69)}C${p3(s2 * 32, 2, 69)} ${p3(s2 * 33, 14, 67.5)} ${p3(s2 * 31, 30, 66)}S${p3(s2 * 28, 50, 62)} ${p3(s2 * 28, 60, 58)}`;
      g += `<path d="${d}" stroke="#875631" stroke-width="${r1(3.4 * k)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#c99560" stroke-width="${r1(1 * k)}" fill="none" stroke-linecap="round" opacity=".5" transform="translate(0 ${r1(-1 * k)})"/>`; });
    // montantes do encosto, entre a capa e o assento, e a almofada listrada
    [-1, 1].forEach(s2 => g += `<rect x="${r1(X + s2 * w * .44 - 2.2 * k)}" y="${r1(yCapa - 2 * k)}" width="${r1(4.4 * k)}" height="${r1(yAss - yCapa + 2 * k)}" fill="#8a5a33"/>`);
    g += `<rect x="${r1(X - w * .42)}" y="${r1(yAss - 7 * k)}" width="${r1(w * .84)}" height="${r1(4 * k)}" fill="#f0ede5"/><g fill="#1f2a4c">${Array.from({ length: 6 }, (_, i) => `<rect x="${r1(X - w * .42 + (i * 2 + 1) * w * .84 / 12)}" y="${r1(yAss - 7 * k)}" width="${r1(w * .84 / 12)}" height="${r1(4 * k)}"/>`).join("")}</g>`;
    // capa listrada de azul-marinho e branco vestindo o encosto
    const forma = `M${r1(X - w * .5)} ${r1(yCapa)}V${r1(yTopo + 7 * k)}Q${r1(X - w * .5)} ${r1(yTopo - .5 * k)} ${r1(X - w * .5 + 8 * k)} ${r1(yTopo - .5 * k)}Q${r1(X)} ${r1(yTopo - 2.2 * k)} ${r1(X + w * .5 - 8 * k)} ${r1(yTopo - .5 * k)}Q${r1(X + w * .5)} ${r1(yTopo - .5 * k)} ${r1(X + w * .5)} ${r1(yTopo + 7 * k)}V${r1(yCapa)}Q${r1(X + w * .25)} ${r1(yCapa + 1.6 * k)} ${r1(X)} ${r1(yCapa + .6 * k)}T${r1(X - w * .5)} ${r1(yCapa)}Z`;
    g += `<path d="${forma}" fill="#efece4"/>`;
    let lis = ""; for (let i = 0; i < 4; i++) lis += `<rect x="${r1(X - w / 2 + (i * 2 + 1) * w / 8)}" y="${r1(yTopo - 3 * k)}" width="${r1(w / 8)}" height="${r1(yCapa - yTopo + 6 * k)}"/>`;
    const idc = "csCapa" + Math.abs(x);
    g += `<clipPath id="${idc}"><path d="${forma}"/></clipPath><g clip-path="url(#${idc})"><g fill="#1f2a4c">${lis}</g><rect x="${r1(X - w / 2)}" y="${r1(yTopo - 3 * k)}" width="${r1(w)}" height="${r1(yCapa - yTopo + 6 * k)}" fill="url(#csCapaSombra)"/><rect x="${r1(X - w / 2)}" y="${r1(yTopo - 3 * k)}" width="${r1(w)}" height="${r1(yCapa - yTopo + 6 * k)}" fill="url(#csCapaLado)"/></g>`;
    g += `<path d="M${r1(X - w * .5 + 3 * k)} ${r1(yTopo + 9 * k)}q${r1(w * .3)} ${r1(3 * k)} ${r1(w * .5)} ${r1(1 * k)}" stroke="#000" stroke-width="${r1(.5 * k)}" fill="none" opacity=".12"/>`;
    return g; };
  let s = "";
  [[-294, "terra"], [-196, "preto"], [0, "creme"], [98, "preto"], [196, "terra"], [294, "creme"]].forEach(([x, c]) => s += banco(x, c));
  s += poltrona(-104);
  const defs = csLin("csCapaSombra", [[0, "#fff", .16], [.18, "#000", 0], [1, "#000", .4]]) + csLin("csCapaLado", [[0, "#000", .12], [.4, "#000", 0], [1, "#000", .3]], false);
  return csSvg(s, defs);
}

/* o interior inteiro em três planos: o café ao fundo; a varanda (lona, pendentes, balcão e quem está sentado);
   e a frente (banquinhos e poltrona). As classes pl-* deixam a câmera da entrada atravessar a cena. */
function csInterior() {
  const [teto, dTeto] = csTeto(), [bar, dBar] = csBalcao();
  return `<div class="pl-fundo cs-fundo">${csCafe()}</div><div class="cs-varanda">${csSvg(teto + bar + csGente(), dTeto + dBar)}</div><div class="pl-frente cs-frente">${csFrente()}</div>`;
}
/* Sorriso Baiano Café & Bistrô: casa separada e maior, com empena de madeira, placa redonda com a baiana,
   varal de luzes, buganvília, balcão de café e mesas na varanda aberta (como no Instagram deles) */
/* interior das lojas detalhadas (Sorriso, farmácia, IP, Play Kids, Grupo Guaratiba): só é montado quando a loja chega a uma tela
   de distância (frMonta). salas: um desenho por vitrine; fora: enfeites da fachada, no lugar do <i class="vaga">. */
const INTERIOR = {};
function casaSorriso(l) {
  const varal = (() => {
    let d = "", bulbs = "";
    for (let k = 0; k < 5; k++) {
      const x0 = k * 20, x1 = x0 + 20, sag = 5;
      d += `M${x0} 1 Q${x0 + 10} ${1 + sag * 2} ${x1} 1 `;
      for (let j = 1; j < 4; j++) { const t = j / 4, x = x0 + 20 * t, y = 1 + 2 * sag * 2 * t * (1 - t); bulbs += `<circle cx="${x.toFixed(1)}" cy="${(y + 1.4).toFixed(1)}" r="1"/>`; }
    }
    return `<svg class="cs-varal" viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#24170f" stroke-width=".4"/><g class="cs-bulbos">${bulbs}</g></svg>`;
  })();
  // buganvília: cachos rosa com folhas, caindo da viga pelo pilar
  const flor = (() => {
    const r = rnd(42); let g = "";
    for (let k = 0; k < 70; k++) {
      const t = r(), x = 4 + r() * (t < .5 ? 90 : 40) , y = t < .5 ? r() * 26 : 20 + r() * 150 * (1 - x / 100);
      const verde = r() < .3, cor = verde ? ["#3f6b35", "#4f7f3f", "#2f5a2a"][k % 3] : ["#e8478f", "#f06aa6", "#d93a80", "#f58bbb"][k % 4];
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(verde ? 3.4 : 2.6 + r() * 2).toFixed(1)}" fill="${cor}"/>`;
    }
    return `<svg class="cs-flor" viewBox="0 0 100 180" aria-hidden="true">${g}</svg>`;
  })();
  const mesa = x => `<g transform="translate(${x} 0)">
      <path d="M-17 100 v-17 q0 -6 -6 -8 M-17 92 h-7 v8" fill="none" stroke="#f4f1ea" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M17 100 v-17 q0 -6 6 -8 M17 92 h7 v8" fill="none" stroke="#f4f1ea" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="-12" y="80" width="24" height="2.4" rx="1" fill="#7a4b2a"/><rect x="-1" y="82" width="2" height="17" fill="#4a2d19"/><rect x="-6" y="98.6" width="12" height="1.4" fill="#4a2d19"/>
      <path d="M-4 80 v-3 h3 v3" fill="#f4f1ea"/><circle cx="5" cy="78.4" r="1.6" fill="#e8478f"/></g>`;
  return `<a class="bay loja-baia casa-sorriso" id="b-${l.slug}" href="#/${l.slug}" data-slug="${l.slug}"
      style="--placa:${PLACA[l.logo]};--interior:${l.cor};--tinta-loja:${l.tinta}">
      <div class="parede"></div><div class="rodape"></div><div class="cs-telha" aria-hidden="true"></div><div class="cs-face" aria-hidden="true"></div>
      <svg class="cs-empena" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="csTelha" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b5542e"/><stop offset=".6" stop-color="#9a4424"/><stop offset="1" stop-color="#6e2c14"/></linearGradient>
        <linearGradient id="csMad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f3320"/><stop offset=".25" stop-color="#6a4528"/><stop offset="1" stop-color="#73502f"/></linearGradient>
        <clipPath id="csTri"><polygon points="50,11 92,74 8,74"/></clipPath></defs>
        
        
        
        
        
      </svg>
      <div class="cs-placa placa"><div class="placa-in"><img src="assets/logos/${l.logo}.webp" alt="" loading="lazy" decoding="async"></div></div>
      <div class="vitrine"><div class="interior">${csInterior()}</div><span class="vidro"></span><span class="enrolar"></span></div>
      ${varal}
      <span class="cs-viga"></span><span class="cs-tora e"></span><span class="cs-tora d"></span><span class="cs-deck"></span>
      ${flor}
      <span class="aviso">Aberto</span>
      <span class="derrame"></span>
      <span class="legenda"><strong>${l.nome}${l.site ? ` <em class="selo-site">✦ site exclusivo</em>` : ""}</strong><span class="st">…</span></span>
    </a>`;
}
/* ---------- Sorriso Baiano: fachada de pergolado (6/dez), como a casa é vista da calçada do shopping ----------
   Calha de alumínio no alto, o toldo preto enrolado na frente da viga, pilares de madeira rústica (o da esquerda
   tomado de folhagem com flores), a placa redonda luminosa no canto (com as cores oficiais do Café & Bistrô:
   turbante vinho e faixa dourada, a paleta do manual que mais bate com a placa de verdade), varal de lâmpadas,
   cascata de luzinhas e o meio-fio branco do deck. O telhado de telha do shopping continua por cima, como na foto da frente.
   Para voltar à casa de empena (versão até a v=111), basta trocar FACHADA_SORRISO para "empena". */
const FACHADA_SORRISO = "pergolado";
function casaSorrisoPergolado(l) {
  const f = n => n.toFixed(1);
  INTERIOR[l.slug] = { salas: () => [csInterior()], fora: () => trepadeira() + penca() + cascata() };
  // varal de lâmpadas logo abaixo do toldo, de pilar a pilar
  const varal = (() => {
    let d = "", bulbs = "";
    for (let k = 0; k < 5; k++) {
      const x0 = k * 20, x1 = x0 + 20, sag = 4.2;
      d += `M${x0} 1 Q${x0 + 10} ${1 + sag * 2} ${x1} 1 `;
      for (let j = 1; j < 4; j++) { const t = j / 4, x = x0 + 20 * t, y = 1 + 2 * sag * 2 * t * (1 - t); bulbs += `<circle cx="${f(x)}" cy="${f(y + 1.4)}" r="1"/>`; }
    }
    return `<svg class="cs-varal" viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#1d140d" stroke-width=".4"/><g class="cs-bulbos">${bulbs}</g></svg>`;
  })();
  // pilar da esquerda tomado de folhagem com flores vermelhas e rosa (como na foto da frente)
  const trepadeira = () => {
    const r = rnd(58), verdes = ["#24452a", "#2f5a2a", "#3f6b35", "#4f7f3f", "#5d8a45"], flores = ["#c8243a", "#e0364a", "#ef5d9a", "#f27fb0", "#d93a80"];
    const meia = y => (17 + 4 * Math.sin(y / 23) + 2.5 * Math.sin(y / 9 + 1)) * (y > 170 ? Math.max(.25, 1 - (y - 170) / 70) : 1);
    let fundo = "", folhas = "", fl = "";
    for (let k = 0; k < 110; k++) { const y = r() * 232, w = meia(y), x = 40 + (r() * 2 - 1) * w;
      fundo += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(5 + r() * 3)}" ry="${f(3 + r() * 2)}" transform="rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})"/>`; }
    for (let k = 0; k < 190; k++) { const y = r() * 236, w = meia(y) + 2, x = 40 + (r() * 2 - 1) * w;
      folhas += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(3.8 + r() * 2.6)}" ry="${f(1.9 + r() * 1.3)}" fill="${verdes[1 + Math.floor(r() * 4)]}" transform="rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})"/>`; }
    for (let k = 0; k < 44; k++) { const y = 4 + r() * 200, w = meia(y), x = 40 + (r() * 2 - 1) * w * .9, c = flores[Math.floor(r() * 5)];
      fl += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.3 + r() * 1.5)}" fill="${c}"/><circle cx="${f(x - .6)}" cy="${f(y - .7)}" r="${f(.9)}" fill="#ffd2dc" opacity=".55"/>`; }
    // ramos soltos que escapam da coluna
    let ramos = "";
    for (let k = 0; k < 4; k++) { const x0 = 40 + (k % 2 ? 14 : -14), y0 = 40 + k * 38, x1 = x0 + (k % 2 ? 9 : -9);
      ramos += `<path d="M${x0} ${y0}q${(x1 - x0) / 2} 8 ${x1 - x0} 22" fill="none" stroke="#2f5a2a" stroke-width="1.3"/><circle cx="${x1}" cy="${y0 + 22}" r="2.4" fill="${flores[k + 1]}"/>`; }
    return `<svg class="cs-trepadeira" viewBox="0 0 80 240" aria-hidden="true"><g fill="#1b3320" opacity=".9">${fundo}</g>${ramos}${folhas}${fl}</svg>`;
  };
  // flores rosa penduradas no alto do pilar da direita
  const penca = () => {
    const r = rnd(23), cores = ["#e8478f", "#f06aa6", "#d93a80", "#f58bbb"];
    let g = "";
    for (let k = 0; k < 46; k++) { const t = r(), y = t * 80, x = 25 + (r() * 2 - 1) * (11 - t * 6), verde = r() < .32;
      g += verde ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.2" ry="1.6" fill="${["#2f5a2a", "#3f6b35", "#4f7f3f"][k % 3]}" transform="rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})"/>`
        : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + r() * 1.6)}" fill="${cores[k % 4]}"/>`; }
    return `<svg class="cs-penca" viewBox="0 0 50 90" aria-hidden="true">${g}</svg>`;
  };
  // cascata de luzinhas na quina da direita (fios de alturas diferentes, lâmpadas miúdas)
  const cascata = () => {
    const r = rnd(31);
    let fios = "", gotas = "";
    for (let i = 0; i < 12; i++) { const x = 3 + i * 6.4 + (r() - .5) * 1.4, L = 24 + r() * 40;
      fios += `M${f(x)} 0V${f(L)}`;
      for (let y = 4 + r() * 3; y < L; y += 5.2 + r() * 1.6) gotas += `<circle cx="${f(x)}" cy="${f(y)}" r=".95"/>`; }
    return `<svg class="cs-cascata" viewBox="0 0 80 70" aria-hidden="true"><path d="${fios}" fill="none" stroke="#2a221b" stroke-width=".35" opacity=".8"/><g class="cs-gotas">${gotas}</g></svg>`;
  };
  return `<a class="bay loja-baia casa-sorriso pergolado" id="b-${l.slug}" href="#/${l.slug}" data-slug="${l.slug}"
      style="--placa:${PLACA[l.logo]};--interior:${l.cor};--tinta-loja:${l.tinta}">
      <div class="parede"></div><div class="rodape"></div>
      <div class="vitrine"><div class="interior"></div><span class="vidro"></span><span class="enrolar"></span></div>
      ${varal}
      <span class="cs-pilar e" aria-hidden="true"></span><span class="cs-pilar d" aria-hidden="true"></span>
      <i class="vaga" hidden></i>
      <span class="cs-toldo" aria-hidden="true"><i></i></span><span class="cs-calha" aria-hidden="true"></span>
      <span class="cs-luminoso" aria-hidden="true"><span class="cs-disco"><img src="assets/logos/${l.logo}.webp" alt="" loading="lazy" decoding="async"></span></span>
      <span class="cs-meiofio" aria-hidden="true"></span>
      <span class="aviso">Aberto</span>
      <span class="derrame"></span>
      <span class="legenda"><strong>${l.nome}${l.site ? ` <em class="selo-site">✦ site exclusivo</em>` : ""}</strong><span class="st">…</span></span>
    </a>`;
}
/* ---------- Farmácia Harmonize por fora e por dentro (8/dez, a partir das fotos e do vídeo da fachada) ----------
   Por fora: o letreiro branco de verdade, com o símbolo (as folhas, as mãos cinza e a cruz azul) vetorizado da própria
   placa e FARMÁCIA / HARMONIZE nas letras grossas da fachada, e o beiral com spots (a grade de triângulos do
   ar-condicionado e a boia de peixe saíram a pedido do Samuel em 8/dez). Embaixo, a viga e os postes de madeira rústica, a porta de moldura de madeira (fecha quando a
   farmácia fecha), a vitrine de praia (macarrões, prancha rosa e cadeira listrada), a cadeira
   azul-petróleo, a máquina de autoatendimento (continua acesa com a farmácia fechada) e a placa
   "Farmácia autoatendimento aqui". No pilar, a placa redonda da cruz verde, de bandeira: gira conforme você caminha.
   Por dentro: piso branco, forro de ripas claras com trilhos de spots, prateleiras brancas com as faixas verde-água
   (Infantil, Fraldas, Medicamentos), as gôndolas, o balcão com a atendente ao fundo, o freezer de picolé, as
   cestinhas rosa, a torre de papel higiênico e uma turista de chapéu de palha escolhendo o protetor.
   Tudo em centímetros reais: a fachada é o plano z = 0, o olho fica a 1,5 m do chão e 4,8 m antes do vidro.
   A fachada (z = 0) é fixa; o interior são três planos que deslizam com a caminhada (o fundo corre mais). */
const FH_LOGO = {
  W: 1329, simb: 319, eixo: 160,
  fe: "M13 54C12 55 12 54 11 56C10 59 9 62 7 67C6 72 3 81 2 87C1 94 0 98 0 105C0 111 0 120 0 126C1 131 1 132 2 137C3 142 5 150 8 156C10 161 12 166 15 171C18 175 21 179 24 184C28 188 33 193 36 196C39 198 38 197 40 200C43 202 49 206 51 208C54 209 52 207 52 208C53 208 53 209 55 210C56 211 60 213 64 215C68 217 72 218 77 221C83 223 93 226 99 228C105 230 110 230 113 230C116 231 119 231 120 231C121 230 120 230 120 230C120 229 121 230 120 229C118 228 114 226 110 223C107 221 102 218 99 215C96 212 93 209 91 206C88 203 86 201 84 198C82 194 79 190 77 187C76 185 76 183 75 182C75 181 75 183 74 181C73 179 71 173 70 170C69 168 69 166 69 165C69 164 70 163 70 163C71 163 71 162 72 163C73 164 74 165 76 167C77 169 78 172 80 174C81 177 82 178 84 180C87 184 93 190 95 192C98 195 97 194 100 196C102 198 106 201 110 204C115 207 124 212 128 214C132 216 128 214 131 215C133 216 141 221 144 222C147 223 149 224 150 224C152 224 151 224 151 222C151 219 152 214 151 207C150 200 148 186 146 179C145 172 144 169 142 166C141 162 140 160 138 157C136 154 134 150 131 146C128 142 124 138 120 135C117 132 114 130 109 126C104 123 98 120 92 116C86 113 78 110 72 106C66 103 58 98 54 96C50 94 51 94 49 92C47 91 44 88 41 86C38 83 36 81 32 77C28 72 20 63 17 59C14 55 16 56 15 55C15 54 15 54 14 54C14 54 13 54 13 54Z",
  fd: "M306 54C306 54 306 54 305 54C305 54 305 54 304 55C304 56 305 55 302 59C300 63 291 72 287 77C283 81 281 83 278 86C275 88 272 91 270 92C268 94 269 94 265 96C261 98 253 103 247 106C241 110 234 113 228 116C221 120 215 123 210 126C205 130 202 132 199 135C195 138 191 142 188 146C185 150 183 154 181 157C179 160 178 162 177 166C175 169 174 172 173 176C172 181 171 189 170 194C169 200 168 202 168 207C168 211 168 219 168 222C168 224 168 224 169 224C170 224 172 223 175 222C178 221 186 216 188 215C191 214 188 216 191 214C195 212 204 207 209 204C214 201 217 198 219 196C222 194 222 195 224 192C227 190 233 184 235 180C238 178 238 177 239 174C241 172 242 169 243 167C245 165 246 164 247 163C248 162 249 163 249 163C250 163 250 164 250 165C250 166 250 168 249 170C248 173 246 179 245 181C244 183 244 181 244 182C244 183 243 185 242 187C240 190 237 194 235 198C233 201 231 203 228 206C226 209 223 212 220 215C217 218 212 221 209 223C205 226 201 228 200 229C198 230 199 229 199 230C199 230 198 230 199 231C200 231 203 231 206 230C210 230 214 230 221 228C227 226 236 223 242 221C248 218 252 217 255 215C259 213 261 212 264 210C268 208 271 205 274 203C277 201 280 199 283 196C287 192 291 188 295 184C298 179 301 175 304 171C307 166 309 161 312 156C314 150 316 142 317 137C318 132 318 131 319 126C319 120 319 111 319 105C319 98 318 94 317 87C316 81 313 72 312 67C310 62 309 59 308 56C307 54 307 55 306 54Z",
  cinza: "M160 95C138 89 60 50 52 49C56 116 139 109 159 167C180 109 263 116 267 49C259 50 182 89 160 95Z",
  azul: "M156-12C154-12 154-11 153-10C152-10 151-10 150-10C149-9 147-7 146-6C145-5 144-4 143-2C143-1 142 1 141 2C141 4 141 5 140 6C140 7 141 10 140 11C140 12 141 13 139 14C137 14 132 14 130 14C127 14 126 15 124 15C123 16 123 15 122 16C120 16 117 19 116 21C114 23 113 25 112 27C111 29 111 32 110 34C110 36 110 36 110 38C111 39 111 42 112 43C112 45 113 46 114 47C115 49 117 50 118 51C120 53 121 53 122 54C124 54 125 55 128 55C130 56 135 56 137 56C139 56 138 55 138 58C139 60 138 67 139 70C139 73 140 73 141 74C142 76 143 77 144 78C145 80 146 81 147 82C149 82 151 83 152 84C154 84 155 84 157 84C158 85 161 85 162 84C164 84 165 84 167 84C168 83 170 82 172 82C173 81 175 79 176 78C177 76 178 76 178 74C179 73 180 72 181 69C181 66 180 60 181 58C181 56 180 56 182 56C184 56 189 56 191 55C194 55 195 54 197 54C199 53 200 53 201 51C202 50 204 49 205 47C206 45 208 42 208 40C209 38 209 37 209 34C208 32 208 28 207 26C206 24 206 24 205 22C203 20 201 17 198 16C196 14 192 14 189 14C186 14 182 14 180 14C179 14 180 13 179 13C179 12 179 12 179 11C179 10 179 8 179 6C178 4 178 3 178 2C177 0 177-1 176-2C175-4 174-5 173-6C172-8 170-9 169-10C168-10 167-10 166-10C165-11 166-12 164-12C162-12 157-12 156-12Z",
  F: "M409 130V30H488V52H438V130ZM436 96V74H482V96ZM504 130 548 30H576L620 130H591L556 44H567L533 130ZM528 110 535 90H584L592 110ZM643 130V30H688Q710 30 722 40Q733 50 733 67Q733 78 728 86Q722 95 712 99Q703 103 689 103H659L672 92V130ZM705 130 680 94H710L735 130ZM672 95 659 82H687Q696 82 700 78Q705 74 705 67Q705 60 700 56Q696 52 687 52H659L672 39ZM764 130V30H787L828 98H816L857 30H880L880 130H854L854 70H858L828 120H816L784 70H790V130ZM903 130 947 30H975L1019 130H990L955 44H966L932 130ZM927 110 934 90H983L991 110ZM947 22 966 0H994L966 22ZM1092 132Q1080 132 1070 128Q1060 124 1053 117Q1045 110 1041 101Q1037 91 1037 80Q1037 69 1041 59Q1045 50 1053 43Q1060 36 1070 32Q1080 28 1092 28Q1106 28 1117 33Q1128 38 1135 47L1117 63Q1112 57 1106 54Q1101 51 1094 51Q1087 51 1082 53Q1077 55 1074 59Q1070 63 1068 68Q1066 74 1066 80Q1066 86 1068 92Q1070 97 1074 101Q1077 105 1082 107Q1087 109 1094 109Q1101 109 1106 106Q1112 103 1117 97L1135 113Q1128 122 1117 127Q1106 132 1092 132ZM1162 130V30H1190V130ZM1213 130 1257 30H1285L1329 130H1300L1265 44H1276L1242 130ZM1237 110 1244 90H1293L1300 110Z",
  H: "M476 245V145H504V245ZM409 245V145H438V245ZM436 206V182H478V206ZM511 245 555 145H583L627 245H598L563 159H574L540 245ZM535 226 542 205H591L599 226ZM634 245V145H679Q700 145 712 155Q724 165 724 182Q724 193 719 202Q713 210 703 214Q693 218 680 218H650L662 206V245ZM696 245 671 209H701L726 245ZM662 210 650 197H678Q687 197 691 193Q696 189 696 182Q696 175 691 171Q687 167 678 167H650L662 154ZM738 245V145H762L803 213H791L831 145H854L854 245H828L828 185H833L802 235H790L759 185H764V245ZM924 247Q912 247 901 243Q891 239 884 232Q876 225 872 216Q868 206 868 195Q868 184 872 174Q876 165 884 158Q891 151 901 147Q912 143 924 143Q936 143 946 147Q956 151 963 158Q971 165 975 174Q979 184 979 195Q979 206 975 216Q971 225 963 232Q956 239 946 243Q936 247 924 247ZM924 224Q929 224 934 222Q939 220 943 216Q946 212 948 207Q950 202 950 195Q950 188 948 183Q946 178 943 174Q939 170 934 168Q929 166 924 166Q918 166 913 168Q908 170 904 174Q901 178 898 183Q896 188 896 195Q896 202 898 207Q901 212 904 216Q908 220 913 222Q918 224 924 224ZM992 245V145H1016L1071 212H1060V145H1088V245H1064L1009 178H1020V245ZM1106 245V145H1134V245ZM1148 245V227L1207 157L1210 167H1150V145H1236V163L1177 233L1173 223H1238V245ZM1249 245V145H1327V167H1277V223H1329V245ZM1275 205V184H1321V205Z",
};
/* ex = onde fica o olho (x, em cm); 0 em todas as lojas. O prédio do Grupo Guaratiba desenha a mesma sala vista de dois
   vãos, com o olho na frente de cada um (ggVista). */
const FH = { D: 480, olho: 150, teto: 300, fundo: 900, esq: -470, dir: 470, ex: 0 };
const fhK = z => FH.D / (FH.D + z);
const fhPt = (x, y, z) => { const k = fhK(z); return [(x - FH.ex) * k, -(FH.olho + (y - FH.olho) * k)]; };
const fhXY = (x, y, z) => { const [a, b] = fhPt(x, y, z); return `${r1(a)} ${r1(b)}`; };
const fhQ = pts => "M" + pts.map(p => fhXY(...p)).join("L") + "Z";
const fhSvg = (corpo, defs = "") => `<svg viewBox="-480 -268 960 268" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs ? `<defs>${defs}</defs>` : ""}${corpo}</svg>`;
const FH_VERDE = "#4db39b";      // faixa verde-água das prateleiras (amostrada do vídeo)

/* o logo da fachada: símbolo com borda branca de acrílico, letras com espessura e sombra dos spots */
function fhLogo() {
  const L = FH_LOGO, e = L.eixo;
  const grad = (id, x1) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="20" x2="${e}" y2="231"><stop offset="0" stop-color="#9cc93f"/><stop offset=".5" stop-color="#43a03c"/><stop offset="1" stop-color="#0c6a3a"/></linearGradient>`;
  const tudo = `<path d="${L.fe}"/><path d="${L.fd}"/><path d="${L.cinza}"/><path d="${L.azul}"/><path d="${L.F}"/><path d="${L.H}"/>`;
  return `<svg class="fh-logo" viewBox="-10 -22 ${L.W + 20} 284" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <defs>${grad("fhFE", 0)}${grad("fhFD", 2 * e)}<filter id="fhSombra" x="-4%" y="-12%" width="108%" height="150%"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <g filter="url(#fhSombra)" opacity=".3" transform="translate(4 13)" fill="#5a4632">${tudo}</g>
    <g transform="translate(0 4)"><path d="${L.F}" fill="#7a1017"/><path d="${L.H}" fill="#3b7a8c"/><path d="${L.fe}" fill="#e6e6e2"/><path d="${L.fd}" fill="#e6e6e2"/></g>
    <g stroke="#fff" stroke-width="2.8" stroke-linejoin="round"><path d="${L.fe}" fill="url(#fhFE)"/><path d="${L.fd}" fill="url(#fhFD)"/><path d="${L.cinza}" fill="#4a4a4c"/><path d="${L.azul}" fill="#6ca9cb"/></g>
    <path d="${L.F}" fill="#c1232b"/><path d="${L.H}" fill="#62abc0"/></svg>`;
}

/* prateleira de frente (sem perspectiva): ladrilho de produtos em centímetros, repetido por um pattern */
function fhLadrilho(id, R, tipo) {
  const W = 120, H = 36;
  let g = `<rect x="0" y="${H - 3}" width="${W}" height="3" fill="#f6f7f6"/><rect x="0" y="${H - 1.4}" width="${W}" height="1.4" fill="#cfd5d4"/>`;
  const cores = tipo === "remedio" ? ["#e94b3c", "#2f6db5", "#f2a531", "#3aa55d", "#8e4bb0", "#1d9fb6", "#d6336c", "#7a8a99"]
    : tipo === "bebe" ? ["#7ec6e8", "#f4a3c0", "#fbd65e", "#9ad58a", "#ffffff", "#b5a3e6", "#f28b52"]
    : ["#e7b7c9", "#c9a06b", "#7c3f8c", "#f0e6d8", "#d24b6a", "#2f2f35", "#e8c45a"];
  for (let x = 1; x < W - 4;) {
    const w = tipo === "remedio" ? 6 + R() * 8 : 5 + R() * 9, h = tipo === "remedio" ? 9 + R() * 13 : 12 + R() * 18;
    const c = cores[Math.floor(R() * cores.length)], y = H - 3 - h;
    if (tipo === "remedio") g += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="#fbfbfa"/><rect x="${r1(x)}" y="${r1(y + h * (.15 + R() * .3))}" width="${r1(w)}" height="${r1(h * .28)}" fill="${c}"/>`;
    else if (tipo === "bebe") g += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(w * .2)}" fill="${c}"/><rect x="${r1(x + w * .2)}" y="${r1(y + h * .3)}" width="${r1(w * .6)}" height="${r1(h * .25)}" fill="#fff" opacity=".55"/>`;
    else g += `<rect x="${r1(x + w * .15)}" y="${r1(y)}" width="${r1(w * .7)}" height="${r1(h)}" rx="${r1(w * .3)}" fill="${c}"/><rect x="${r1(x + w * .35)}" y="${r1(y - 3)}" width="${r1(w * .3)}" height="3.4" fill="#222" opacity=".7"/>`;
    x += w + .6 + R() * 1.2;
  }
  return { def: `<pattern id="${id}" width="${W}" height="${H}" patternUnits="userSpaceOnUse">${g}</pattern>`, W, H };
}
/* um pedaço de parede de prateleiras de frente, a uma profundidade z: ladrilho na escala daquela distância */
function fhEstante(id, base, x0, x1, y0, y1, z) {
  const k = fhK(z), [a, b] = fhPt(x0, y1, z), [c, d] = fhPt(x1, y0, z);
  return { def: `<pattern id="${id}" href="#${base}" patternTransform="translate(${r1(a)} ${r1(b)}) scale(${(k).toFixed(4)})"/>`,
    svg: `<rect x="${r1(a)}" y="${r1(b)}" width="${r1(c - a)}" height="${r1(d - b)}" fill="#e1e5e4"/><rect x="${r1(a)}" y="${r1(b)}" width="${r1(c - a)}" height="${r1(d - b)}" fill="url(#${id})"/>` };
}
/* faixa verde-água com o nome da seção, de frente */
function fhFaixa(x0, x1, y0, y1, z, txt) {
  const [a, b] = fhPt(x0, y1, z), [c, d] = fhPt(x1, y0, z), h = d - b;
  return `<rect x="${r1(a)}" y="${r1(b)}" width="${r1(c - a)}" height="${r1(h)}" fill="${FH_VERDE}"/>` +
    (txt ? `<text x="${r1((a + c) / 2)}" y="${r1(b + h * .74)}" font-family="Jost,sans-serif" font-weight="600" font-size="${r1(h * .7)}" fill="#fff" text-anchor="middle">${txt}</text>` : "");
}
/* prateleiras de uma parede lateral, em perspectiva (x fixo), com produtos em blocos de cores */
function fhLateral(R, x, z0, z1, cores, faixas) {
  let s = `<path fill="#e4e8e7" d="${fhQ([[x, 0, z0], [x, 228, z0], [x, 228, z1], [x, 0, z1]])}"/>`;
  const prat = [8, 46, 84, 122, 160, 196];
  let div = "";
  prat.forEach((y, i) => {
    if (i < prat.length - 1) {
      for (let z = z0 + 4; z < z1 - 10;) {
        const L = 22 + R() * 46, h = (prat[i + 1] - y) * (.55 + R() * .35), c = cores[Math.floor(R() * cores.length)];
        const ze = Math.min(z + L, z1 - 4), passo = 6 + R() * 7;
        s += `<path fill="${c}" d="${fhQ([[x, y + 2, z], [x, y + 2 + h, z], [x, y + 2 + h, ze], [x, y + 2, ze]])}"/>`;
        for (let zz = z + passo; zz < ze - 2; zz += passo) div += `M${fhXY(x, y + 2, zz)}L${fhXY(x, y + 2 + h, zz)}`;
        z = ze + 2 + R() * 6;
      }
    }
    s += `<path fill="none" stroke="#fbfcfb" stroke-width="1.4" d="M${fhXY(x, y, z0)}L${fhXY(x, y, z1)}"/>`;
  });
  s += `<path fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".7" d="${div}"/>`;
  faixas.forEach(([za, zb]) => s += `<path fill="${FH_VERDE}" d="${fhQ([[x, 198, za], [x, 222, za], [x, 222, zb], [x, 198, zb]])}"/>`);
  return s;
}

/* plano do fundo: teto, paredes, piso, prateleiras das paredes, balcão e a atendente */
function fhSala() {
  const R = rnd(207), { teto: T, fundo: ZF, esq: XL, dir: XR } = FH;
  const rem = fhLadrilho("fhRem", rnd(11), "remedio"), bebe = fhLadrilho("fhBebe", rnd(12), "bebe"), bel = fhLadrilho("fhBel", rnd(13), "beleza");
  let defs = rem.def + bebe.def + bel.def +
    csLin("fhForro", [[0, "#b98b57"], [1, "#e3c393"]]) + csLin("fhPiso", [[0, "#f5f6f4"], [.55, "#e9edec"], [1, "#d9dfdf"]]) +
    csLin("fhParE", [[0, "#dfe3e2"], [1, "#eef0ef"]], false) + csLin("fhParD", [[0, "#f1f2f1"], [1, "#dfe3e2"]], false) +
    csHalo("fhHalo", "#ffffff", .9) + csHalo("fhPoca", "#ffffff", .75);
  let s = "";
  // teto: forro de ripas claras correndo para o fundo
  s += `<path fill="url(#fhForro)" d="${fhQ([[XL, T, 0], [XR, T, 0], [XR, T, ZF], [XL, T, ZF]])}"/>`;
  let rip = ""; for (let x = XL; x <= XR; x += 12) rip += `M${fhXY(x, T, 60)}L${fhXY(x, T, ZF)}`;
  s += `<path d="${rip}" stroke="#a0773f" stroke-width=".8" opacity=".45"/>`;
  // paredes laterais e do fundo, brancas
  s += `<path fill="url(#fhParE)" d="${fhQ([[XL, 0, 0], [XL, T, 0], [XL, T, ZF], [XL, 0, ZF]])}"/>`;
  s += `<path fill="url(#fhParD)" d="${fhQ([[XR, 0, 0], [XR, T, 0], [XR, T, ZF], [XR, 0, ZF]])}"/>`;
  s += `<path fill="#f2f3f1" d="${fhQ([[XL, 0, ZF], [XL, T, ZF], [XR, T, ZF], [XR, 0, ZF]])}"/>`;
  // piso de porcelanato branco com as juntas
  s += `<path fill="url(#fhPiso)" d="${fhQ([[XL, 0, 0], [XR, 0, 0], [XR, 0, ZF], [XL, 0, ZF]])}"/>`;
  let jun = ""; for (let x = -480; x <= 480; x += 80) jun += `M${fhXY(x, 0, 0)}L${fhXY(x, 0, ZF)}`;
  for (let z = 80; z < ZF; z += 80) jun += `M${fhXY(XL, 0, z)}L${fhXY(XR, 0, z)}`;
  s += `<path d="${jun}" stroke="#c9d0d0" stroke-width=".7" opacity=".8"/>`;
  // parede do fundo: medicamentos atrás do balcão, com a faixa verde-água e o ar-condicionado
  const zB = ZF - 3;
  const e1 = fhEstante("fhRemF", "fhRem", -450, -110, 30, 190, zB); defs += e1.def; s += e1.svg;
  s += fhFaixa(-450, -110, 192, 216, zB, "Medicamentos");
  const e2 = fhEstante("fhBelF", "fhBel", -50, 170, 30, 168, zB); defs += e2.def;
  s += `<path fill="#a87a4c" d="${fhQ([[-60, 0, zB], [-60, 180, zB], [180, 180, zB], [180, 0, zB]])}"/>` + e2.svg;
  const e3 = fhEstante("fhBebeF", "fhBebe", 200, 450, 30, 190, zB); defs += e3.def; s += e3.svg + fhFaixa(200, 450, 192, 216, zB, "");
  s += `<path fill="#f7f8f7" d="${fhQ([[-340, 236, zB], [-340, 262, zB], [-240, 262, zB], [-240, 236, zB]])}"/><path fill="none" stroke="#c6cccc" stroke-width=".8" d="M${fhXY(-335, 241, zB)}L${fhXY(-245, 241, zB)}"/>`;
  // paredes laterais com prateleiras: Infantil e Fraldas à esquerda; beleza e higiene à direita
  s += fhLateral(R, XL + 4, 120, ZF - 6, ["#7ec6e8", "#f4a3c0", "#fbd65e", "#9ad58a", "#ffffff", "#7b4fb3", "#2fa36b", "#29b3c4"], [[140, 480], [500, 880]]);
  s += fhLateral(R, XR - 4, 200, ZF - 6, ["#e7b7c9", "#d24b6a", "#7c3f8c", "#f0e6d8", "#e8c45a", "#ffffff", "#2f6db5"], [[220, 880]]);
  // trilhos de spots no forro (acendem mais à noite) e as poças de luz no piso
  let tri = "", spot = "", halo = "", poca = "";
  [150, 330, 510, 690, 860].forEach(z => {
    const k = fhK(z);
    tri += `M${fhXY(-420, T - 1, z)}L${fhXY(420, T - 1, z)}`;
    for (let x = -360; x <= 360; x += 90) {
      const [a, b] = fhPt(x, T - 2, z), w = 7 * k, h = 13 * k;
      spot += `<rect x="${r1(a - w / 2)}" y="${r1(b)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(w * .2)}" fill="#f4f4f2"/><rect x="${r1(a - w / 2)}" y="${r1(b + h - 1.6 * k)}" width="${r1(w)}" height="${r1(1.8 * k)}" fill="#3a3a3a"/>`;
      halo += `<circle cx="${r1(a)}" cy="${r1(b + h + 2 * k)}" r="${r1(16 * k)}" fill="url(#fhHalo)"/>`;
      const [c, d] = fhPt(x, 0, z + 30);
      if (z > 200) poca += `<ellipse cx="${r1(c)}" cy="${r1(d)}" rx="${r1(30 * k)}" ry="${r1(7 * k)}" fill="url(#fhPoca)"/>`;
    }
  });
  s += `<g class="fh-luz">${poca}</g><path d="${tri}" stroke="#1b1b1b" stroke-width="2.2"/>${spot}<g class="fh-luz">${halo}</g>`;
  // balcão branco com o computador e a atendente
  const zc = 760, zp = 805, C0 = -430, C1 = -170;
  const [ax, ay] = fhPt(-285, 0, zp), kp = fhK(zp);
  s += `<g class="fh-gente">` +
    `<path fill="#2f3a46" d="M${r1(ax - 20 * kp)} ${r1(fhPt(0, 100, zp)[1])}L${r1(ax - 21 * kp)} ${r1(fhPt(0, 134, zp)[1])}Q${r1(ax)} ${r1(fhPt(0, 144, zp)[1])} ${r1(ax + 21 * kp)} ${r1(fhPt(0, 134, zp)[1])}L${r1(ax + 20 * kp)} ${r1(fhPt(0, 100, zp)[1])}Z"/>` +
    `<rect x="${r1(ax - 4 * kp)}" y="${r1(fhPt(0, 148, zp)[1])}" width="${r1(8 * kp)}" height="${r1(8 * kp)}" fill="#b97d57"/>` +
    `<ellipse cx="${r1(ax)}" cy="${r1(fhPt(0, 158, zp)[1])}" rx="${r1(9 * kp)}" ry="${r1(11 * kp)}" fill="#c48760"/>` +
    `<path fill="#241a16" d="M${r1(ax - 10 * kp)} ${r1(fhPt(0, 160, zp)[1])}Q${r1(ax - 11 * kp)} ${r1(fhPt(0, 172, zp)[1])} ${r1(ax)} ${r1(fhPt(0, 171, zp)[1])}Q${r1(ax + 11 * kp)} ${r1(fhPt(0, 172, zp)[1])} ${r1(ax + 10 * kp)} ${r1(fhPt(0, 158, zp)[1])}L${r1(ax + 12 * kp)} ${r1(fhPt(0, 128, zp)[1])}L${r1(ax + 6 * kp)} ${r1(fhPt(0, 140, zp)[1])}L${r1(ax + 8 * kp)} ${r1(fhPt(0, 156, zp)[1])}Q${r1(ax)} ${r1(fhPt(0, 164, zp)[1])} ${r1(ax - 8 * kp)} ${r1(fhPt(0, 156, zp)[1])}L${r1(ax - 6 * kp)} ${r1(fhPt(0, 138, zp)[1])}L${r1(ax - 12 * kp)} ${r1(fhPt(0, 130, zp)[1])}Z"/></g>`;
  s += `<path fill="#e9ecea" d="${fhQ([[C0, 100, zc], [C1, 100, zc], [C1, 100, zc + 50], [C0, 100, zc + 50]])}"/>`;
  s += `<path fill="#fafbfa" d="${fhQ([[C0, 0, zc], [C0, 100, zc], [C1, 100, zc], [C1, 0, zc]])}"/>`;
  s += `<path fill="#eef1f0" d="${fhQ([[C1, 0, zc], [C1, 100, zc], [C1, 100, zc + 50], [C1, 0, zc + 50]])}"/>`;
  s += `<path fill="none" stroke="#cdd3d2" stroke-width=".8" d="M${fhXY(C0, 14, zc)}L${fhXY(C1, 14, zc)}"/>`;
  s += `<path fill="#151719" d="${fhQ([[-400, 104, zc + 30], [-400, 140, zc + 30], [-350, 140, zc + 30], [-350, 104, zc + 30]])}"/><path fill="#8fb7d6" d="${fhQ([[-396, 108, zc + 29], [-396, 136, zc + 29], [-354, 136, zc + 29], [-354, 108, zc + 29]])}" class="fh-luz"/>`;
  s += `<path fill="${FH_VERDE}" d="${fhQ([[C0, 86, zc - 1], [C0, 100, zc - 1], [C1, 100, zc - 1], [C1, 86, zc - 1]])}"/>`;
  return fhSvg(s, defs);
}

/* gôndola branca no meio da loja: a ponta de frente para a vitrine e a lateral que se vê do corredor */
function fhGondola(R, x0, x1, z0, z1, base) {
  const H = 140, prat = [10, 42, 74, 106, 138];
  let s = "", defs = "";
  const lado = x1 < 0 ? x1 : x0 > 0 ? x0 : null;
  if (lado !== null) {
    s += `<path fill="#eceff0" d="${fhQ([[lado, 0, z0], [lado, H, z0], [lado, H, z1], [lado, 0, z1]])}"/>`;
    const cores = ["#e7b7c9", "#d24b6a", "#7c3f8c", "#f6e8c9", "#e8c45a", "#ffffff", "#2f6db5", "#3aa55d", "#f28b52"];
    let div = "";
    prat.forEach((y, i) => {
      if (i < prat.length - 1) for (let z = z0 + 3; z < z1 - 8;) {
        const L = 14 + R() * 30, h = (prat[i + 1] - y) * (.55 + R() * .38), ze = Math.min(z + L, z1 - 3), passo = 5 + R() * 6;
        s += `<path fill="${cores[Math.floor(R() * cores.length)]}" d="${fhQ([[lado, y + 2, z], [lado, y + 2 + h, z], [lado, y + 2 + h, ze], [lado, y + 2, ze]])}"/>`;
        for (let zz = z + passo; zz < ze - 2; zz += passo) div += `M${fhXY(lado, y + 2, zz)}L${fhXY(lado, y + 2 + h, zz)}`;
        z = ze + 1.5 + R() * 4;
      }
      s += `<path fill="none" stroke="#fdfdfd" stroke-width="1.6" d="M${fhXY(lado, y, z0)}L${fhXY(lado, y, z1)}"/>`;
    });
    s += `<path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".6" d="${div}"/>`;
  }
  // tampo e ponta (de frente)
  s += `<path fill="#f7f8f8" d="${fhQ([[x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1]])}"/>`;
  const e = fhEstante("fhG" + Math.round(x0 + 600) + "_" + z0, base, x0, x1, 4, H, z0); defs += e.def;
  s += `<path fill="#f3f5f5" d="${fhQ([[x0 - 2, 0, z0], [x0 - 2, H + 2, z0], [x1 + 2, H + 2, z0], [x1 + 2, 0, z0]])}"/>` + e.svg;
  return [s, defs];
}
/* plano do meio: gôndolas, a torre de papel higiênico, o freezer de picolé, as cestinhas e a turista */
function fhMeio() {
  const R = rnd(331);
  let s = "", defs = "";
  const add = ([a, b]) => { s += a; defs += b; };
  add(fhGondola(R, 160, 220, 230, 560, "fhBel"));
  add(fhGondola(R, -60, 0, 240, 560, "fhBebe"));
  add(fhGondola(R, -350, -290, 230, 560, "fhRem"));
  // torre de papel higiênico atrás da vitrine da loja 28: fardos brancos com faixa escura
  const tp = (x0, x1, z, y0, y1) => {
    let g = `<path fill="#e3e6e6" d="${fhQ([[x1, y0, z], [x1, y1, z], [x1, y1, z + 50], [x1, y0, z + 50]])}"/>`;
    for (let y = y0; y < y1 - 1; y += 36) for (let x = x0; x < x1 - 1; x += 38) {
      g += `<path fill="#fbfbfb" d="${fhQ([[x + 1, y + 1, z], [x + 1, y + 35, z], [x + 37, y + 35, z], [x + 37, y + 1, z]])}"/>`;
      g += `<path fill="#26282b" d="${fhQ([[x + 1, y + 14, z], [x + 1, y + 25, z], [x + 37, y + 25, z], [x + 37, y + 14, z]])}"/>`;
      g += `<path fill="#f2c94c" d="${fhQ([[x + 27, y + 25, z], [x + 27, y + 32, z], [x + 36, y + 32, z], [x + 36, y + 25, z]])}"/>`;
    }
    return g;
  };
  s += tp(-300, -224, 60, 0, 144);
  // cestinhas rosa empilhadas e o freezer horizontal de picolé logo depois da porta
  const zf = 80, kf = fhK(zf);
  s += `<path fill="#d8dfe2" d="${fhQ([[-150, 86, zf], [-82, 86, zf], [-82, 86, zf + 62], [-150, 86, zf + 62]])}"/>`;
  s += `<path fill="#eef1f2" d="${fhQ([[-82, 0, zf], [-82, 86, zf], [-82, 86, zf + 62], [-82, 0, zf + 62]])}"/>`;
  s += `<path fill="#f7f8f8" d="${fhQ([[-150, 0, zf], [-150, 86, zf], [-82, 86, zf], [-82, 0, zf]])}"/>`;
  s += `<path fill="#1f5fae" d="${fhQ([[-147, 10, zf - .5], [-147, 76, zf - .5], [-85, 76, zf - .5], [-85, 10, zf - .5]])}"/>`;
  s += `<path fill="#e23b2e" d="${fhQ([[-140, 58, zf - 1], [-140, 70, zf - 1], [-104, 70, zf - 1], [-104, 58, zf - 1]])}"/>`;
  const [px, py] = fhPt(-106, 22, zf - 1);
  s += `<rect x="${r1(px - 1.2 * kf)}" y="${r1(py)}" width="${r1(2.4 * kf)}" height="${r1(8 * kf)}" fill="#e9d2a4"/><rect x="${r1(px - 6 * kf)}" y="${r1(py - 24 * kf)}" width="${r1(12 * kf)}" height="${r1(26 * kf)}" rx="${r1(5 * kf)}" fill="#5a2f1c"/><rect x="${r1(px - 6 * kf)}" y="${r1(py - 24 * kf)}" width="${r1(12 * kf)}" height="${r1(8 * kf)}" rx="${r1(5 * kf)}" fill="#3e1f12"/>`;
  const cesta = (x, z, y) => `<path fill="#e8457e" d="${fhQ([[x, y, z], [x, y + 22, z], [x + 36, y + 22, z], [x + 36, y, z]])}"/><path fill="none" stroke="#c42f66" stroke-width="1" d="M${fhXY(x + 4, y + 22, z)}Q${fhXY(x + 18, y + 34, z)} ${fhXY(x + 32, y + 22, z)}"/>`;
  s += cesta(-184, 96, 0) + cesta(-184, 96, 20);
  // a turista de chapéu de palha e saída de praia, escolhendo o protetor
  const zt = 340, kt = fhK(zt), [tx, tyc] = fhPt(-112, 0, zt), Y = y => r1(fhPt(0, y, zt)[1]), X = d => r1(tx + d * kt);
  s += `<g class="fh-gente">` +
    `<path fill="#c08058" d="M${X(-9)} ${Y(4)}L${X(-6)} ${Y(62)}L${X(-1)} ${Y(62)}L${X(-3)} ${Y(4)}ZM${X(2)} ${Y(4)}L${X(1)} ${Y(62)}L${X(6)} ${Y(62)}L${X(8)} ${Y(4)}Z"/>` +
    `<path fill="#7a4a2c" d="M${X(-11)} ${Y(0)}h${r1(9 * kt)}v${r1(3 * kt)}h${r1(-9 * kt)}ZM${X(1)} ${Y(0)}h${r1(9 * kt)}v${r1(3 * kt)}h${r1(-9 * kt)}Z"/>` +
    `<path fill="#ef7d5b" d="M${X(-12)} ${Y(132)}Q${X(-17)} ${Y(100)} ${X(-21)} ${Y(56)}Q${X(0)} ${Y(50)} ${X(21)} ${Y(56)}Q${X(17)} ${Y(100)} ${X(12)} ${Y(132)}Z"/>` +
    `<path fill="none" stroke="#fde3c8" stroke-width="${r1(1.6 * kt)}" stroke-dasharray="${r1(3 * kt)} ${r1(4 * kt)}" d="M${X(-18)} ${Y(70)}Q${X(0)} ${Y(66)} ${X(18)} ${Y(70)}M${X(-15)} ${Y(96)}Q${X(0)} ${Y(92)} ${X(15)} ${Y(96)}"/>` +
    `<path fill="none" stroke="#c08058" stroke-width="${r1(5 * kt)}" stroke-linecap="round" d="M${X(-13)} ${Y(128)}Q${X(-20)} ${Y(106)} ${X(-15)} ${Y(86)}M${X(13)} ${Y(128)}Q${X(22)} ${Y(110)} ${X(26)} ${Y(96)}"/>` +
    `<path fill="#e8457e" d="M${X(18)} ${Y(96)}h${r1(22 * kt)}v${r1(-16 * kt)}h${r1(-22 * kt)}Z"/>` +
    `<rect x="${X(-4)}" y="${Y(140)}" width="${r1(8 * kt)}" height="${r1(8 * kt)}" fill="#b97752"/>` +
    `<ellipse cx="${X(0)}" cy="${Y(150)}" rx="${r1(9 * kt)}" ry="${r1(11 * kt)}" fill="#3b2418"/>` +
    `<path fill="#3b2418" d="M${X(-9)} ${Y(150)}Q${X(-11)} ${Y(126)} ${X(-4)} ${Y(122)}L${X(5)} ${Y(122)}Q${X(11)} ${Y(128)} ${X(9)} ${Y(150)}Z"/>` +
    `<ellipse cx="${X(0)}" cy="${Y(158)}" rx="${r1(24 * kt)}" ry="${r1(6 * kt)}" fill="#e3c27a"/><path fill="#d8b366" d="M${X(-10)} ${Y(158)}Q${X(-10)} ${Y(172)} ${X(0)} ${Y(172)}Q${X(10)} ${Y(172)} ${X(10)} ${Y(158)}Z"/>` +
    `<path fill="#3a5f8a" d="M${X(-10)} ${Y(160)}H${X(10)}V${Y(163)}H${X(-10)}Z"/></g>`;
  return fhSvg(s, defs);
}
/* plano da frente: o que está logo atrás do vidro (vitrine de praia e as fraldas da loja 28) */
function fhVitrine() {
  const z = 26, k = fhK(z), P = (x, y) => fhXY(x, y, z), X = x => r1(fhPt(x, 0, z)[0]), Y = y => r1(fhPt(0, y, z)[1]);
  const defs = csLin("fhPrancha", [[0, "#ff8db4"], [.5, "#f2558c"], [1, "#d93a72"]], false);
  let s = "";
  // macarrões de piscina encostados (amarelo, rosa, azul, laranja e verde)
  [["#f6d23a", -30, -6], ["#f26aa2", -24, 2], ["#3a8fe0", -18, 10], ["#f08a3a", -12, 18], ["#4cc06b", -6, 26]].forEach(([c, xb, xt], i) => {
    const w = 7 * k;
    s += `<path d="M${P(xb, 9)}L${P(xt, 196 - i * 6)}" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round"/><path d="M${P(xb - 1.6, 9)}L${P(xt - 1.6, 196 - i * 6)}" stroke="#fff" stroke-opacity=".35" stroke-width="${r1(w * .25)}" stroke-linecap="round"/>`;
  });
  // cadeira de praia dobrada com a lona listrada
  let lista = ""; ["#e8457e", "#f28b52", "#8e4bb0", "#e23b2e", "#f5b2c8", "#6a3fa0"].forEach((c, i) => lista += `<path fill="${c}" d="M${P(36 + i * 5, 16)}L${P(36 + i * 5, 86)}L${P(41 + i * 5, 86)}L${P(41 + i * 5, 16)}Z"/>`);
  s += lista + `<path fill="none" stroke="#c7ccd0" stroke-width="${r1(1.8 * k)}" d="M${P(35, 8)}L${P(35, 90)}L${P(67, 90)}L${P(67, 8)}M${P(35, 50)}L${P(67, 50)}"/>`;
  // prancha rosa com a etiqueta de papelão e o pino da cordinha
  s += `<path fill="url(#fhPrancha)" d="M${P(-12, 18)}Q${P(-14, 106)} ${P(10, 114)}Q${P(34, 106)} ${P(32, 18)}Q${P(31, 9)} ${P(10, 9)}Q${P(-11, 9)} ${P(-12, 18)}Z"/>`;
  s += `<path fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width="${r1(1.4 * k)}" d="M${P(-4, 30)}Q${P(-5, 92)} ${P(10, 100)}M${P(24, 30)}Q${P(25, 92)} ${P(10, 100)}"/>`;
  s += `<circle cx="${X(10)}" cy="${Y(100)}" r="${r1(2.4 * k)}" fill="#3a2a30"/><path fill="#1e1e1e" d="M${P(1, 14)}L${P(1, 38)}L${P(19, 38)}L${P(19, 14)}Z"/><path fill="#f2f2f2" d="M${P(3, 20)}L${P(3, 34)}L${P(17, 34)}L${P(17, 20)}Z"/>`;
  // fraldas empilhadas na frente da vitrine da loja 28 (aparecem nas telas largas)
  let fr = "";
  [[-332, "#2fa36b"], [-300, "#29b3c4"], [-268, "#e9f2fb"], [-236, "#7b4fb3"], [-204, "#2fa36b"]].forEach(([x, c], i) => {
    fr += `<path fill="${c}" d="M${P(x, 9)}L${P(x, 44 + (i % 2) * 6)}L${P(x + 30, 44 + (i % 2) * 6)}L${P(x + 30, 9)}Z"/><path fill="#fff" opacity=".6" d="M${P(x + 6, 20)}L${P(x + 6, 32)}L${P(x + 24, 32)}L${P(x + 24, 20)}Z"/>`;
  });
  s += fr;
  return fhSvg(s, defs);
}

/* a fachada (z = 0): reflexos dos vidros, caixilhos, a moldura da porta, a soleira de granito, a placa do
   autoatendimento colada no vidro e a câmera de segurança. Os postes e a viga são de madeira (CSS). */
const FH_VAOS = [[-420, -172], [-28, 172], [194, 420]];
function fhFachada() {
  const Y = y => -y;
  let s = "", ref = "", ceu = "";
  FH_VAOS.forEach(([a, b]) => {
    ceu += `<rect x="${a}" y="${Y(268)}" width="${b - a}" height="110" fill="url(#fhCeu)"/>`;
    const w = b - a;
    ref += `<path d="M${a + w * .08} ${Y(8)}L${a + w * .3} ${Y(8)}L${a + w * .52} ${Y(268)}L${a + w * .3} ${Y(268)}Z"/><path d="M${a + w * .62} ${Y(8)}L${a + w * .68} ${Y(8)}L${a + w * .9} ${Y(268)}L${a + w * .84} ${Y(268)}Z"/>`;
    s += `<rect x="${a + 1}" y="${Y(267)}" width="${w - 2}" height="259" fill="none" stroke="#2a2c2e" stroke-width="3"/>`;
  });
  // moldura de madeira da porta
  s += `<path fill="url(#fhMoldura)" d="M-150 ${Y(0)}V${Y(268)}H-50V${Y(0)}H-56V${Y(262)}H-144V${Y(0)}Z"/>`;
  s += `<path fill="none" stroke="#3b1d10" stroke-width="1" opacity=".5" d="M-144 ${Y(0)}V${Y(262)}H-56V${Y(0)}"/>`;
  // soleira de granito preto
  s += `<rect x="-420" y="${Y(8)}" width="840" height="8" fill="#141516"/><rect x="-420" y="${Y(8)}" width="840" height="1.2" fill="#4a4d50"/>`;
  // placa do autoatendimento colada no vidro, apontando para a máquina
  const pa = 126, pl = 50, pt = 172, ph = 108, cx = pa + pl / 2, AZ = "#2b7fd4";
  s += `<g class="fh-cartaz"><rect x="${pa}" y="${Y(pt)}" width="${pl}" height="${ph}" fill="#fbfbfa"/>` +
    `<circle cx="${cx}" cy="${Y(pt - 14)}" r="9" fill="none" stroke="${AZ}" stroke-width="1.8"/><path fill="${AZ}" d="M${cx - 2} ${Y(pt - 14) - 6}h4v4h4v4h-4v4h-4v-4h-4v-4h4Z"/>` +
    `<text x="${cx}" y="${Y(pt - 40)}" font-family="Jost,sans-serif" font-weight="800" font-size="10.5" fill="${AZ}" text-anchor="middle" textLength="${pl - 8}" lengthAdjust="spacingAndGlyphs">FARMÁCIA</text>` +
    `<rect x="${pa + 3}" y="${Y(pt - 46)}" width="${pl - 6}" height="11" rx="5.5" fill="${AZ}"/>` +
    `<text x="${cx}" y="${Y(pt - 54)}" font-family="Jost,sans-serif" font-weight="700" font-size="6" fill="#fff" text-anchor="middle" textLength="${pl - 12}" lengthAdjust="spacingAndGlyphs">AUTOATENDIMENTO</text>` +
    `<text x="${cx}" y="${Y(pt - 71)}" font-family="Jost,sans-serif" font-weight="800" font-size="9" fill="${AZ}" text-anchor="middle">AQUI</text>` +
    `<path fill="${AZ}" d="M${pa + 8} ${Y(pt - 86)}l9 -6v4h22v4h-22v4Z"/></g>`;
  // câmera de segurança presa embaixo da viga
  s += `<rect x="92" y="${Y(268)}" width="10" height="3" fill="#e9e9e6"/><path fill="#f4f4f1" d="M89 ${Y(265)}a8 8 0 0 0 16 0Z"/><circle cx="97" cy="${Y(259)}" r="2.6" fill="#1b1b1d"/>`;
  const defs = `<defs><linearGradient id="fhCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="fh-ceu-a"/><stop offset="1" class="fh-ceu-b"/></linearGradient>
    <linearGradient id="fhMoldura" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b341b"/><stop offset=".5" stop-color="#8a4a2a"/><stop offset="1" stop-color="#5c2c16"/></linearGradient></defs>`;
  return `<svg class="fh-fachada" viewBox="-420 -292 840 306" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs}<g class="fh-ceu">${ceu}</g><g class="fh-reflexo" fill="#fff">${ref}</g>${s}</svg>`;
}
/* o que fica na calçada, na frente da fachada: o banco de madeira e a cadeira azul-petróleo */
function fhCalcada() {
  const Y = y => -y;
  let s = "";
  // cadeira de plástico azul-petróleo (encosto com três vazados em gota, como a da porta)
  const C = "#2f6c72", E = "#24575c";
  s += `<path fill="none" stroke="${E}" stroke-width="2.4" stroke-linecap="round" d="M-15 ${Y(44)}L-18 ${Y(2)}M9 ${Y(44)}L12 ${Y(2)}"/>`;
  s += `<path fill="none" stroke="${C}" stroke-width="3" stroke-linecap="round" d="M-22 ${Y(44)}L-27 ${Y(0)}M16 ${Y(44)}L21 ${Y(0)}"/>`;
  s += `<path fill="${C}" fill-rule="evenodd" d="M-23 ${Y(47)}C-26 ${Y(70)} -22 ${Y(88)} -3 ${Y(90)}C16 ${Y(88)} 20 ${Y(70)} 17 ${Y(47)}Z` +
    `M-17 ${Y(52)}C-19 ${Y(66)} -18 ${Y(78)} -12 ${Y(82)}C-9 ${Y(76)} -9 ${Y(62)} -11 ${Y(52)}Z` +
    `M-6 ${Y(52)}C-8 ${Y(68)} -7 ${Y(80)} -3 ${Y(85)}C1 ${Y(80)} 2 ${Y(68)} 0 ${Y(52)}Z` +
    `M5 ${Y(52)}C3 ${Y(62)} 3 ${Y(76)} 6 ${Y(82)}C12 ${Y(78)} 13 ${Y(66)} 11 ${Y(52)}Z"/>`;
  s += `<path fill="${E}" d="M-27 ${Y(49)}Q-3 ${Y(53)} 21 ${Y(49)}L20 ${Y(43)}Q-3 ${Y(46)} -26 ${Y(43)}Z"/>`;
  return `<svg class="fh-calcada" viewBox="-420 -292 840 306" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${s}</svg>`;
}
/* a máquina de autoatendimento: corpo preto, porta de vidro com moldura clara, seis prateleiras de espiral,
   painel com o adesivo "digite os dois dígitos", a tela azul, o teclado, a maquininha de cartão, as moedas e a gaveta PUSH */
function fhMaquina() {
  const R = rnd(77);
  const cores = ["#f6d23a", "#ffffff", "#e23b2e", "#c93d8f", "#2f6db5", "#e94b3c", "#f4f4f4", "#1f5fae", "#1b1b1b", "#ef4b4b", "#3aa55d", "#7ec6e8", "#f28b52"];
  let s = `<rect x="0" y="0" width="74" height="187" rx="2" fill="url(#fhMaqCorpo)"/>`;
  s += `<rect x="3" y="7" width="49" height="143" rx="1.2" fill="#ecebe6"/><rect x="6.5" y="10.5" width="42" height="136" fill="#2b2f33"/>`;
  s += `<rect x="6.5" y="10.5" width="42" height="136" fill="url(#fhMaqLuz)" class="fh-maq-luz"/>`;
  for (let i = 0; i < 6; i++) {
    const yb = 31 + i * 21.5;
    let x = 8.5;
    for (let j = 0; j < 6; j++) {
      const w = 4.5 + R() * 1.6, h = (i === 5 ? 12 : 7) + R() * 6, c = cores[Math.floor(R() * cores.length)];
      s += `<rect x="${r1(x)}" y="${r1(yb - h)}" width="${r1(w)}" height="${r1(h)}" rx=".5" fill="${c}"/>`;
      if (c === "#ffffff" || c === "#f4f4f4") s += `<rect x="${r1(x)}" y="${r1(yb - h * .6)}" width="${r1(w)}" height="${r1(h * .22)}" fill="${cores[2 + Math.floor(R() * 4)]}"/>`;
      x += w + 1.6;
    }
    s += `<rect x="7" y="${r1(yb)}" width="41" height="2.6" fill="#f2f2f0"/><path d="M9 ${r1(yb + 1.3)}h3M17 ${r1(yb + 1.3)}h3M24 ${r1(yb + 1.3)}h3M31 ${r1(yb + 1.3)}h3M38 ${r1(yb + 1.3)}h3" stroke="#c22" stroke-width=".7"/>`;
  }
  s += `<rect x="6.5" y="10.5" width="42" height="136" fill="url(#fhMaqVidro)"/>`;
  // painel de comando
  s += `<rect x="54" y="9" width="17" height="132" rx="1.5" fill="#202326"/>`;
  s += `<rect x="56" y="13" width="13" height="7" fill="#f1efe9"/><path d="M57.5 15.5h10M57.5 17.6h8" stroke="#555" stroke-width=".7"/>`;
  s += `<rect x="56" y="23" width="13" height="8" rx=".6" fill="#2a6ad1" class="fh-tela"/><rect x="58" y="27" width="9" height="1.6" fill="#cfe0ff" opacity=".8"/>`;
  s += `<rect x="56.5" y="34" width="12" height="14" rx=".6" fill="#b9bcbf"/>`;
  let tec = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) tec += `<rect x="${57.6 + c * 2.6}" y="${35.2 + r * 3.1}" width="2" height="2.2" rx=".3" fill="#eceeef"/>`;
  s += tec + `<rect x="65.6" y="35.2" width="2.4" height="11.6" rx=".3" fill="#e4e6e7"/>`;
  s += `<rect x="55" y="51" width="15" height="21" rx="1.6" fill="#7ac143"/><rect x="56" y="52" width="13" height="19" rx="1.2" fill="#1b1d1f"/><rect x="57.2" y="55" width="10.6" height="14" rx=".6" fill="#dfe8f7" class="fh-tela"/><circle cx="62.5" cy="62" r="2.8" fill="none" stroke="#3b7dd8" stroke-width=".5"/>`;
  s += `<rect x="56" y="75" width="13" height="11" fill="#fafafa"/><path d="M57.5 77h3v3h-3ZM64.5 77h3v3h-3ZM57.5 82h3v3h-3Z" fill="#222"/><path d="M61.5 78h2v2h-2ZM62 82h4v1h-4ZM65 83.5h2v1.5h-2Z" fill="#444"/>`;
  s += `<rect x="57" y="93" width="11" height="4" rx=".6" fill="#c9ccce"/><circle cx="62.5" cy="106" r="3.4" fill="#2c2f31" stroke="#8c9194" stroke-width=".7"/><circle cx="62.5" cy="118" r="3.4" fill="#2c2f31" stroke="#8c9194" stroke-width=".7"/>`;
  // gaveta PUSH com as duas setas amarelas
  s += `<rect x="6" y="153" width="44" height="26" rx="1" fill="#0d0e0f"/><text x="28" y="160" font-family="Georgia,serif" font-weight="700" font-size="4.6" fill="#f2f2f2" text-anchor="middle" letter-spacing=".5">PUSH</text>`;
  s += `<rect x="10" y="163" width="36" height="12" rx=".8" fill="#1b1c1e" stroke="#2f3133" stroke-width=".6"/><path fill="#f5c400" d="M17 165.6h5v3h2.6l-5 4.4-5-4.4h2.4ZM34 165.6h5v3h2.6l-5 4.4-5-4.4h2.4Z"/>`;
  s += `<rect x="1.5" y="183" width="71" height="4" fill="#0b0b0b"/>`;
  const defs = `<defs><linearGradient id="fhMaqCorpo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2d30"/><stop offset=".08" stop-color="#121314"/><stop offset=".9" stop-color="#161718"/><stop offset="1" stop-color="#2c2f32"/></linearGradient>
    <linearGradient id="fhMaqLuz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".22" stop-color="#e8f1ff" stop-opacity=".22"/><stop offset="1" stop-color="#e8f1ff" stop-opacity=".1"/></linearGradient>
    <linearGradient id="fhMaqVidro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".1"/><stop offset=".78" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  return `<span class="fh-maquina" aria-hidden="true"><svg viewBox="0 0 74 187" preserveAspectRatio="none" focusable="false">${defs}${s}</svg></span>`;
}
/* a placa redonda da cruz verde, de bandeira, presa no pilar (gira conforme a caminhada; ver profundidade()) */
function fhBandeira() {
  return `<span class="fh-bandeira" aria-hidden="true"><i class="fh-braco"></i><span class="fh-disco"><svg viewBox="-50 -50 100 100" focusable="false">
    <circle r="49" fill="#efece2"/><circle r="45.5" fill="#fbfbf8" class="fh-disco-face"/>
    <path fill="#4fc08d" d="M-13 -40h26v27h27v26h-27v27h-26v-27h-27v-26h27Z"/>
    <text y="5.6" font-family="Jost,sans-serif" font-weight="700" font-size="15.5" fill="#fff" text-anchor="middle" textLength="70" lengthAdjust="spacingAndGlyphs">FARMÁCIA</text></svg></span></span>`;
}
/* o letreiro: a grade de triângulos do ar-condicionado e a placa branca com beiral de spots, presa por duas hastes */
function fhLetreiro() {
  return `<div class="fh-letreiro" aria-hidden="true"><span class="fh-haste e"></span><span class="fh-haste d"></span>
      <span class="fh-placa"><span class="fh-beiral"></span>${fhLogo()}</span></div>
    <span class="fh-luz-placa" aria-hidden="true"></span>`;
}
function lojaFarmacia(l) {
  INTERIOR[l.slug] = { salas: () => [`<div class="pl-fundo fh-sala">${fhSala()}</div><div class="pl-gente fh-meio">${fhMeio()}</div><div class="pl-frente fh-vit">${fhVitrine()}</div>`] };
  return `<a class="bay loja-baia fh" id="b-${l.slug}" href="#/${l.slug}" data-slug="${l.slug}"
    style="--placa:${PLACA[l.logo]};--interior:${l.cor};--tinta-loja:${l.tinta}">
    <div class="parede"></div><div class="rodape"></div>
    <div class="pilar"><span class="mao e"></span><span class="mao d"></span><i></i></div>
    <span class="luminaria"></span><span class="cone"></span>
    ${fhLetreiro()}
    <div class="vitrine"><div class="interior"></div><span class="vidro"></span><span class="enrolar"></span></div>
    ${fhFachada()}
    <span class="fh-viga" aria-hidden="true"></span><span class="fh-poste" style="--x:-172" aria-hidden="true"></span><span class="fh-poste" style="--x:-50" aria-hidden="true"></span><span class="fh-poste" style="--x:172" aria-hidden="true"></span>
    <span class="fh-porta" aria-hidden="true"><i></i></span>
    ${fhCalcada()}${fhMaquina()}${fhBandeira()}
    <span class="aviso">Aberto</span>
    ${l.num ? `<span class="numero" aria-hidden="true">${l.num}</span>` : ""}
    <span class="derrame"></span>
    <span class="reflexo"></span><span class="reflexo-pilar"></span>
    <span class="legenda"><strong>${l.nome}${l.site ? ` <em class="selo-site">✦ site exclusivo</em>` : ""}</strong><span class="st">…</span>${l.aut ? `<span class="leg-aut">${l.aut}</span>` : ""}</span>
  </a>`;
}
/* >>> lojas desenhadas pelas fotos: IP Moda masculina, Espaço Play Kids e IP Moda feminina */
/* contornos dos letreiros: Cinzel (letras da IP Moda) e Baloo 2 (Play Kids), fontes livres (OFL), em 100 unidades por eme,
   e a palmeira do logo da IP Moda (vetorizada do logo da loja, anel com raio ~93). Gerados uma vez; não editar à mão. */
const LR_G = {"ip":{"w":101.3,"d":"M26.9 -70V0H11.9V-70ZM12.2 -7.3V0H4.2V-1Q4.2 -1 4.8 -1Q5.5 -1 5.5 -1Q8.1 -1 9.9 -2.9Q11.8 -4.7 11.9 -7.3ZM12.2 -62.7H11.9Q11.8 -65.3 9.9 -67.2Q8.1 -69 5.5 -69Q5.5 -69 4.8 -69Q4.2 -69 4.2 -69V-70H12.2ZM26.6 -7.3H26.9Q27 -4.7 28.9 -2.9Q30.7 -1 33.3 -1Q33.3 -1 33.9 -1Q34.5 -1 34.6 -1V0H26.6ZM26.6 -62.7V-70H34.6V-69Q34.5 -69 33.9 -69Q33.3 -69 33.3 -69Q30.7 -69 28.9 -67.2Q27 -65.3 26.9 -62.7ZM61.6 -70H73.6Q82.2 -70 87.6 -67.5Q92.9 -65 95.6 -60.7Q98.2 -56.3 98.4 -50.8Q98.6 -45.7 96.7 -41.5Q94.8 -37.3 91.5 -34.5Q88.2 -31.7 84 -30.5Q79.7 -29.2 75.2 -29.9Q70.6 -30.5 66.3 -33.3V-34.3Q66.3 -34.3 67.6 -34.3Q68.8 -34.3 70.8 -34.7Q72.7 -35.1 74.8 -36.2Q77 -37.3 78.9 -39.6Q80.8 -41.9 81.8 -45.7Q82.2 -47 82.3 -48.7Q82.5 -50.3 82.4 -51.7Q82.3 -58.1 79 -62Q75.6 -65.8 69.5 -65.8H62.6Q62.6 -65.8 62.4 -66.8Q62.1 -67.9 61.9 -69Q61.6 -70 61.6 -70ZM62.9 -70V0H47.9V-70ZM48.2 -7.3V0H40.2V-1Q40.3 -1 40.9 -1Q41.4 -1 41.5 -1Q44.1 -1 46 -2.9Q47.8 -4.7 47.9 -7.3ZM48.2 -62.7H47.9Q47.9 -65.3 46 -67.2Q44.1 -69 41.5 -69Q41.4 -69 40.9 -69Q40.4 -69 40.3 -69L40.2 -70H48.2ZM62.6 -7.3H62.9Q63 -4.7 64.8 -2.9Q66.7 -1 69.3 -1Q69.4 -1 70 -1Q70.5 -1 70.6 -1V0H62.6Z"},"moda":{"w":364.7,"d":"M78 -71 79 -60 49 -9Q49 -9 48 -7Q47 -6 46 -3Q45 0 45 2H44L40 -7ZM10 -7V0H-1V-1Q-1 -1 -0 -1Q1 -1 1 -1Q3 -1 6 -3Q8 -4 8 -7ZM15 -6Q15 -6 15 -6Q15 -5 15 -5Q15 -4 16 -2Q17 -1 18 -1H20V0H14V-6ZM16 -71H17L21 -61L14 0H7ZM17 -71 50 -18 44 2 15 -48ZM79 -71 88 0H72L67 -46L78 -71ZM85 -7H87Q88 -4 90 -3Q92 -1 95 -1Q95 -1 96 -1Q96 -1 96 -1V0H85ZM72 -6H72V0H66V-1H68Q70 -1 71 -2Q72 -4 72 -5Q72 -5 72 -6Q72 -6 72 -6ZM148 -71Q160 -71 169 -67Q178 -62 183 -54Q188 -46 188 -35Q188 -24 183 -16Q178 -8 169 -3Q160 1 148 1Q136 1 128 -3Q119 -8 114 -16Q109 -24 109 -35Q109 -46 114 -54Q119 -62 128 -67Q136 -71 148 -71ZM148 -3Q156 -3 161 -7Q166 -11 169 -18Q171 -25 171 -35Q171 -45 169 -52Q166 -59 161 -63Q156 -67 148 -67Q142 -67 136 -63Q131 -59 128 -52Q126 -45 126 -35Q126 -25 128 -18Q131 -11 136 -7Q142 -3 148 -3ZM242 -70Q254 -70 262 -66Q271 -62 275 -54Q280 -46 280 -35Q280 -24 275 -16Q271 -8 262 -4Q254 0 242 0H218L218 -4Q221 -4 224 -4Q227 -4 230 -4Q233 -4 235 -4Q238 -4 239 -4Q240 -4 240 -4Q248 -4 253 -8Q258 -12 261 -19Q264 -26 264 -35Q264 -44 261 -51Q258 -58 253 -62Q248 -66 240 -66Q240 -66 239 -66Q238 -66 235 -66Q233 -66 230 -66Q226 -66 223 -66Q220 -66 217 -66V-70ZM228 -70V0H213V-70ZM213 -7V0H205V-1Q205 -1 206 -1Q207 -1 207 -1Q209 -1 211 -3Q213 -5 213 -7ZM213 -63H213Q213 -65 211 -67Q209 -69 207 -69Q207 -69 206 -69Q206 -69 206 -69L205 -70H213ZM328 -72 361 -1H343L322 -53ZM307 -7Q306 -5 307 -4Q307 -2 308 -2Q310 -1 311 -1H312V0H290V-1Q290 -1 291 -1Q291 -1 291 -1Q293 -1 296 -2Q298 -4 300 -7ZM328 -72 329 -60 304 0H297L323 -59Q323 -60 324 -61Q324 -63 325 -65Q326 -67 327 -69Q328 -71 328 -72ZM339 -24V-20H310V-24ZM340 -7H358Q360 -4 362 -2Q364 -1 367 -1Q367 -1 367 -1Q368 -1 368 -1V0H336V-1H337Q339 -1 340 -3Q342 -4 340 -7Z"},"modaF":{"w":319.7,"d":"M78 -71 79 -60 49 -9Q49 -9 48 -7Q47 -6 46 -3Q45 0 45 2H44L40 -7ZM10 -7V0H-1V-1Q-1 -1 -0 -1Q1 -1 1 -1Q3 -1 6 -3Q8 -4 8 -7ZM15 -6Q15 -6 15 -6Q15 -5 15 -5Q15 -4 16 -2Q17 -1 18 -1H20V0H14V-6ZM16 -71H17L21 -61L14 0H7ZM17 -71 50 -18 44 2 15 -48ZM79 -71 88 0H72L67 -46L78 -71ZM85 -7H87Q88 -4 90 -3Q92 -1 95 -1Q95 -1 96 -1Q96 -1 96 -1V0H85ZM72 -6H72V0H66V-1H68Q70 -1 71 -2Q72 -4 72 -5Q72 -5 72 -6Q72 -6 72 -6ZM134 -71Q146 -71 154 -67Q163 -62 168 -54Q173 -46 173 -35Q173 -24 168 -16Q163 -8 154 -3Q146 1 134 1Q122 1 113 -3Q104 -8 99 -16Q94 -24 94 -35Q94 -46 99 -54Q104 -62 113 -67Q122 -71 134 -71ZM134 -3Q141 -3 146 -7Q151 -11 154 -18Q156 -25 156 -35Q156 -45 154 -52Q151 -59 146 -63Q141 -67 134 -67Q126 -67 121 -63Q116 -59 113 -52Q111 -45 111 -35Q111 -25 113 -18Q116 -11 121 -7Q126 -3 134 -3ZM212 -70Q224 -70 232 -66Q241 -62 245 -54Q250 -46 250 -35Q250 -24 245 -16Q241 -8 232 -4Q224 0 212 0H188L188 -4Q191 -4 194 -4Q197 -4 200 -4Q203 -4 205 -4Q208 -4 209 -4Q210 -4 210 -4Q218 -4 223 -8Q228 -12 231 -19Q234 -26 234 -35Q234 -44 231 -51Q228 -58 223 -62Q218 -66 210 -66Q210 -66 209 -66Q208 -66 205 -66Q203 -66 200 -66Q196 -66 193 -66Q190 -66 187 -66V-70ZM198 -70V0H183V-70ZM183 -7V0H175V-1Q175 -1 176 -1Q177 -1 177 -1Q179 -1 181 -3Q183 -5 183 -7ZM183 -63H183Q183 -65 181 -67Q179 -69 177 -69Q177 -69 176 -69Q176 -69 176 -69L175 -70H183ZM283 -72 316 -1H298L277 -53ZM262 -7Q261 -5 262 -4Q262 -2 263 -2Q264 -1 266 -1H267V0H245V-1Q245 -1 246 -1Q246 -1 246 -1Q248 -1 251 -2Q253 -4 255 -7ZM283 -72 284 -60 259 0H252L278 -59Q278 -60 279 -61Q279 -63 280 -65Q281 -67 282 -69Q282 -71 282 -72ZM294 -24V-20H264V-24ZM295 -7H313Q315 -4 317 -2Q319 -1 322 -1Q322 -1 322 -1Q322 -1 322 -1V0H291V-1H292Q294 -1 295 -3Q297 -4 295 -7Z"},"aces":{"w":1031.0,"d":"M35 -71Q39 -71 43 -71Q46 -70 49 -68Q52 -67 54 -64L51 -51H50Q50 -56 49 -59Q47 -63 44 -65Q42 -68 37 -68Q32 -68 28 -64Q25 -60 25 -55Q25 -49 29 -44Q34 -38 42 -31Q44 -30 46 -27Q49 -25 52 -22Q55 -20 58 -18Q62 -14 66 -10Q70 -7 74 -4Q78 -2 81 -1L81 0Q78 0 73 0Q69 0 64 -1Q59 -2 54 -6Q51 -8 48 -10Q45 -13 42 -15Q39 -18 37 -20Q34 -22 32 -23Q27 -28 22 -33Q18 -38 15 -43Q12 -48 12 -54Q12 -58 14 -61Q16 -65 19 -67Q22 -69 26 -70Q31 -71 35 -71ZM67 -34Q67 -29 67 -24Q66 -18 64 -14Q62 -10 58 -6Q54 -3 49 -1Q43 1 36 1Q31 1 26 0Q22 -1 17 -2Q13 -4 10 -7Q6 -9 5 -13Q3 -17 3 -22Q3 -26 4 -28Q5 -31 7 -34Q9 -36 11 -37Q14 -39 16 -40Q19 -41 21 -41L22 -39Q21 -38 20 -36Q19 -35 18 -33Q17 -31 16 -29Q16 -26 16 -23Q16 -18 18 -14Q20 -11 23 -8Q26 -6 30 -4Q34 -3 39 -3Q44 -3 48 -5Q52 -7 54 -11Q57 -14 58 -18Q60 -23 59 -27Q59 -31 58 -34Q56 -37 55 -38Q53 -39 51 -39H50V-40H72V-39H70Q68 -39 68 -38Q67 -36 67 -34ZM186 -72 218 -1H203L181 -56ZM164 -7Q164 -5 164 -4Q165 -2 166 -2Q167 -1 168 -1H169V0H148V-1Q148 -1 149 -1Q149 -1 149 -1Q151 -1 154 -2Q156 -4 158 -7ZM186 -72 186 -61 162 0H155L180 -60Q181 -60 181 -62Q182 -63 183 -65Q184 -67 184 -69Q185 -71 185 -72ZM198 -25V-21H168V-25ZM200 -7H214Q216 -4 219 -2Q221 -1 223 -1Q223 -1 224 -1Q224 -1 224 -1V0H195V-1H196Q198 -1 200 -3Q201 -4 200 -7ZM319 -29 319 -12Q316 -9 313 -6Q309 -2 304 0Q298 1 291 1Q279 1 270 -3Q262 -8 257 -16Q252 -24 252 -35Q252 -46 257 -54Q261 -62 270 -67Q279 -71 291 -71Q299 -71 305 -70Q311 -68 316 -66L316 -49H316Q313 -59 307 -63Q300 -68 292 -68Q284 -68 278 -64Q272 -60 268 -52Q265 -45 265 -35Q265 -25 268 -18Q272 -11 277 -7Q283 -3 291 -2Q298 -2 304 -5Q309 -8 313 -13Q316 -19 318 -29ZM374 -70V0H362V-70ZM400 -4 402 0H374V-4ZM396 -36V-33H374V-36ZM401 -70V-66H374V-70ZM407 -19 402 0H384L387 -4Q392 -4 396 -6Q400 -8 402 -11Q405 -14 406 -19ZM396 -33V-24H396V-25Q396 -28 393 -30Q391 -33 388 -33V-33ZM396 -45V-36H388V-36Q391 -36 393 -39Q396 -41 396 -44V-45ZM401 -66V-56H400V-57Q400 -61 398 -64Q395 -66 391 -66V-66ZM401 -72V-69L389 -70Q391 -70 394 -70Q396 -71 398 -71Q400 -71 401 -72ZM362 -7V0H354V-1Q354 -1 355 -1Q355 -1 355 -1Q358 -1 360 -3Q362 -5 362 -7ZM362 -63H362Q362 -65 360 -67Q358 -69 355 -69Q355 -69 355 -69Q354 -69 354 -69V-70H362ZM462 -71Q464 -71 467 -71Q469 -71 472 -71Q475 -70 477 -70Q479 -70 480 -69L479 -56H478Q478 -62 474 -65Q470 -68 465 -68Q459 -68 456 -65Q452 -62 452 -57Q452 -55 453 -52Q455 -50 458 -48L477 -34Q481 -31 483 -27Q485 -23 485 -19Q484 -9 478 -4Q472 1 461 1Q457 1 453 1Q450 0 446 -1Q443 -3 441 -4Q441 -6 441 -9Q441 -12 442 -15Q442 -18 443 -20H444Q444 -15 446 -11Q448 -7 452 -5Q456 -2 462 -2Q468 -3 472 -6Q475 -9 475 -14Q475 -17 474 -20Q472 -22 469 -24L450 -38Q446 -41 444 -45Q442 -50 442 -54Q443 -59 445 -63Q447 -67 452 -69Q456 -71 462 -71ZM480 -70 480 -68H469V-70ZM542 -71Q544 -71 546 -71Q549 -71 551 -71Q554 -70 556 -70Q558 -70 559 -69L558 -56H557Q557 -62 554 -65Q550 -68 544 -68Q538 -68 535 -65Q531 -62 531 -57Q531 -55 533 -52Q534 -50 537 -48L556 -34Q561 -31 562 -27Q564 -23 564 -19Q564 -9 558 -4Q551 1 540 1Q537 1 533 1Q529 0 526 -1Q522 -3 521 -4Q520 -6 520 -9Q520 -12 521 -15Q522 -18 523 -20H524Q523 -15 525 -11Q527 -7 531 -5Q535 -2 541 -2Q547 -3 551 -6Q555 -9 555 -14Q555 -17 553 -20Q551 -22 548 -24L530 -38Q525 -41 523 -45Q521 -50 522 -54Q522 -59 524 -63Q527 -67 531 -69Q536 -71 542 -71ZM559 -70 559 -68H549V-70ZM638 -71Q650 -71 658 -67Q667 -62 672 -54Q676 -46 676 -35Q676 -24 672 -16Q667 -8 658 -3Q650 1 638 1Q626 1 618 -3Q609 -8 604 -16Q600 -24 600 -35Q600 -46 604 -54Q609 -62 618 -67Q626 -71 638 -71ZM638 -2Q646 -2 651 -6Q657 -10 660 -18Q663 -25 663 -35Q663 -45 660 -52Q657 -60 651 -64Q646 -68 638 -68Q630 -68 625 -64Q619 -60 616 -52Q613 -45 613 -35Q613 -25 616 -18Q619 -10 625 -6Q630 -2 638 -2ZM637 -78Q638 -80 641 -83Q643 -86 646 -88Q648 -91 650 -93Q653 -92 654 -90Q656 -88 656 -86Q653 -84 650 -82Q647 -81 644 -79Q640 -78 637 -77ZM729 -70H743Q747 -70 751 -69Q755 -68 758 -66Q761 -63 763 -60Q765 -56 765 -51Q765 -47 763 -42Q761 -38 757 -35Q754 -32 748 -32Q751 -31 754 -29Q756 -26 758 -24Q758 -24 759 -22Q760 -20 762 -18Q763 -15 765 -13Q767 -10 768 -9Q771 -6 772 -4Q774 -3 776 -2Q778 -1 781 -1V0H773Q768 0 764 -1Q760 -2 757 -4Q754 -7 751 -10Q751 -11 750 -13Q749 -14 747 -17Q746 -19 745 -21Q744 -23 743 -25Q742 -27 742 -28Q740 -30 738 -32Q736 -34 734 -34V-35Q734 -35 735 -35Q736 -35 738 -35Q740 -35 743 -36Q746 -37 748 -40Q750 -42 751 -46Q752 -47 752 -49Q752 -50 752 -52Q752 -59 748 -62Q745 -66 740 -66Q738 -66 736 -66Q734 -66 732 -66Q731 -66 730 -66Q730 -66 730 -67Q730 -68 730 -69Q729 -70 729 -70ZM731 -70V0H718V-70ZM719 -7V0H711V-1Q711 -1 711 -1Q712 -1 712 -1Q715 -1 716 -3Q718 -5 718 -7ZM719 -63H718Q718 -65 716 -67Q715 -69 712 -69Q712 -69 711 -69Q711 -69 711 -69V-70H719ZM730 -7H731Q731 -5 732 -3Q734 -1 737 -1Q737 -1 738 -1Q738 -1 738 -1V0H730ZM828 -70V0H816V-70ZM816 -7V0H808V-1Q808 -1 808 -1Q809 -1 809 -1Q812 -1 814 -3Q816 -5 816 -7ZM816 -63H816Q816 -65 814 -67Q812 -69 809 -69Q809 -69 808 -69Q808 -69 808 -69V-70H816ZM828 -7H828Q828 -5 830 -3Q832 -1 834 -1Q834 -1 835 -1Q835 -1 836 -1V0H828ZM828 -63V-70H836V-69Q835 -69 835 -69Q834 -69 834 -69Q832 -69 830 -67Q828 -65 828 -63ZM909 -71Q920 -71 929 -67Q938 -62 942 -54Q947 -46 947 -35Q947 -24 942 -16Q938 -8 929 -3Q920 1 909 1Q897 1 889 -3Q880 -8 875 -16Q871 -24 871 -35Q871 -46 875 -54Q880 -62 889 -67Q897 -71 909 -71ZM909 -2Q916 -2 922 -6Q928 -10 930 -18Q934 -25 934 -35Q934 -45 930 -52Q928 -60 922 -64Q916 -68 909 -68Q901 -68 896 -64Q890 -60 887 -52Q884 -45 884 -35Q884 -25 887 -18Q890 -10 896 -6Q901 -2 909 -2ZM1003 -71Q1005 -71 1008 -71Q1010 -71 1013 -71Q1016 -70 1018 -70Q1020 -70 1021 -69L1020 -56H1019Q1019 -62 1015 -65Q1012 -68 1006 -68Q1000 -68 997 -65Q993 -62 993 -57Q993 -55 994 -52Q996 -50 999 -48L1018 -34Q1022 -31 1024 -27Q1026 -23 1026 -19Q1026 -9 1019 -4Q1013 1 1002 1Q998 1 994 1Q991 0 988 -1Q984 -3 982 -4Q982 -6 982 -9Q982 -12 983 -15Q983 -18 984 -20H985Q985 -15 987 -11Q989 -7 993 -5Q997 -2 1003 -2Q1009 -3 1013 -6Q1016 -9 1016 -14Q1016 -17 1015 -20Q1013 -22 1010 -24L992 -38Q987 -41 985 -45Q983 -50 984 -54Q984 -59 986 -63Q989 -67 993 -69Q997 -71 1003 -71ZM1021 -70 1021 -68H1010V-70Z"},"acesvar":{"w":1601.8,"d":"M36 -72 67 -1H52L31 -56ZM14 -7Q13 -5 14 -4Q14 -2 16 -2Q17 -1 18 -1H19V0H-2V-1Q-2 -1 -2 -1Q-1 -1 -1 -1Q1 -1 4 -2Q6 -4 8 -7ZM36 -72 36 -61 11 0H4L30 -60Q30 -60 31 -62Q32 -63 32 -65Q33 -67 34 -69Q35 -71 35 -72ZM47 -25V-21H17V-25ZM50 -7H64Q66 -4 68 -2Q71 -1 73 -1Q73 -1 73 -1Q74 -1 74 -1V0H45V-1H46Q48 -1 49 -3Q51 -4 50 -7ZM150 -29 150 -12Q148 -9 144 -6Q141 -2 135 0Q130 1 122 1Q111 1 102 -3Q93 -8 88 -16Q84 -24 84 -35Q84 -46 88 -54Q93 -62 102 -67Q111 -71 123 -71Q131 -71 137 -70Q143 -68 147 -66L148 -49H147Q145 -59 138 -63Q132 -68 124 -68Q115 -68 109 -64Q103 -60 100 -52Q97 -45 97 -35Q97 -25 100 -18Q103 -11 109 -7Q115 -3 122 -2Q130 -2 135 -5Q141 -8 145 -13Q148 -19 150 -29ZM188 -70V0H175V-70ZM214 -4 216 0H187V-4ZM210 -36V-33H187V-36ZM215 -70V-66H187V-70ZM221 -19 216 0H197L201 -4Q206 -4 210 -6Q213 -8 216 -11Q218 -14 220 -19ZM210 -33V-24H209V-25Q209 -28 207 -30Q205 -33 202 -33V-33ZM210 -45V-36H202V-36Q205 -36 207 -39Q209 -41 209 -44V-45ZM215 -66V-56H214V-57Q214 -61 212 -64Q209 -66 205 -66V-66ZM215 -72V-69L203 -70Q205 -70 207 -70Q210 -71 212 -71Q214 -71 215 -72ZM176 -7V0H168V-1Q168 -1 168 -1Q169 -1 169 -1Q172 -1 173 -3Q175 -5 175 -7ZM176 -63H175Q175 -65 173 -67Q172 -69 169 -69Q169 -69 168 -69Q168 -69 168 -69V-70H176ZM258 -71Q260 -71 262 -71Q265 -71 268 -71Q270 -70 272 -70Q274 -70 275 -69L274 -56H274Q274 -62 270 -65Q266 -68 260 -68Q255 -68 251 -65Q248 -62 248 -57Q247 -55 249 -52Q251 -50 254 -48L273 -34Q277 -31 279 -27Q281 -23 280 -19Q280 -9 274 -4Q268 1 257 1Q253 1 249 1Q245 0 242 -1Q239 -3 237 -4Q236 -6 236 -9Q236 -12 237 -15Q238 -18 239 -20H240Q239 -15 242 -11Q244 -7 248 -5Q252 -2 257 -2Q263 -3 267 -6Q271 -9 271 -14Q271 -17 269 -20Q268 -22 264 -24L246 -38Q242 -41 240 -45Q238 -50 238 -54Q238 -59 241 -63Q243 -67 248 -69Q252 -71 258 -71ZM275 -70 275 -68H265V-70ZM319 -71Q321 -71 324 -71Q326 -71 329 -71Q332 -70 334 -70Q336 -70 337 -69L336 -56H335Q335 -62 331 -65Q328 -68 322 -68Q316 -68 313 -65Q309 -62 309 -57Q309 -55 310 -52Q312 -50 315 -48L334 -34Q338 -31 340 -27Q342 -23 342 -19Q342 -9 335 -4Q329 1 318 1Q314 1 310 1Q307 0 303 -1Q300 -3 298 -4Q298 -6 298 -9Q298 -12 299 -15Q299 -18 300 -20H301Q301 -15 303 -11Q305 -7 309 -5Q313 -2 319 -2Q325 -3 329 -6Q332 -9 332 -14Q332 -17 331 -20Q329 -22 326 -24L308 -38Q303 -41 301 -45Q299 -50 299 -54Q300 -59 302 -63Q304 -67 309 -69Q313 -71 319 -71ZM337 -70 337 -68H326V-70ZM398 -71Q409 -71 418 -67Q426 -62 431 -54Q436 -46 436 -35Q436 -24 431 -16Q426 -8 418 -3Q409 1 398 1Q386 1 378 -3Q369 -8 364 -16Q360 -24 360 -35Q360 -46 364 -54Q369 -62 378 -67Q386 -71 398 -71ZM398 -2Q405 -2 411 -6Q416 -10 419 -18Q422 -25 422 -35Q422 -45 419 -52Q416 -60 411 -64Q405 -68 398 -68Q390 -68 385 -64Q379 -60 376 -52Q373 -45 373 -35Q373 -25 376 -18Q379 -10 385 -6Q390 -2 398 -2ZM396 -78Q398 -80 400 -83Q403 -86 405 -88Q408 -91 410 -93Q412 -92 414 -90Q415 -88 416 -86Q413 -84 410 -82Q407 -81 403 -79Q400 -78 397 -77ZM471 -70H484Q489 -70 493 -69Q497 -68 500 -66Q503 -63 505 -60Q507 -56 507 -51Q507 -47 505 -42Q503 -38 499 -35Q495 -32 490 -32Q493 -31 495 -29Q498 -26 499 -24Q499 -24 500 -22Q502 -20 503 -18Q505 -15 507 -13Q509 -10 510 -9Q512 -6 514 -4Q516 -3 518 -2Q520 -1 523 -1V0H515Q509 0 505 -1Q501 -2 498 -4Q495 -7 493 -10Q492 -11 491 -13Q490 -14 489 -17Q488 -19 486 -21Q485 -23 484 -25Q484 -27 483 -28Q482 -30 480 -32Q478 -34 476 -34V-35Q476 -35 477 -35Q478 -35 479 -35Q482 -35 485 -36Q488 -37 490 -40Q492 -42 493 -46Q493 -47 493 -49Q494 -50 494 -52Q493 -59 490 -62Q487 -66 482 -66Q480 -66 478 -66Q475 -66 474 -66Q472 -66 472 -66Q472 -66 472 -67Q472 -68 471 -69Q471 -70 471 -70ZM472 -70V0H460V-70ZM460 -7V0H452V-1Q452 -1 453 -1Q454 -1 454 -1Q456 -1 458 -3Q460 -5 460 -7ZM460 -63H460Q460 -65 458 -67Q456 -69 454 -69Q454 -69 453 -69Q452 -69 452 -69V-70H460ZM472 -7H472Q472 -5 474 -3Q476 -1 479 -1Q479 -1 479 -1Q480 -1 480 -1V0H472ZM552 -70V0H539V-70ZM540 -7V0H532V-1Q532 -1 532 -1Q533 -1 533 -1Q536 -1 537 -3Q539 -5 539 -7ZM540 -63H539Q539 -65 537 -67Q536 -69 533 -69Q533 -69 532 -69Q532 -69 532 -69V-70H540ZM551 -7H552Q552 -5 553 -3Q555 -1 558 -1Q558 -1 558 -1Q559 -1 559 -1V0H551ZM551 -63V-70H559V-69Q559 -69 558 -69Q558 -69 558 -69Q555 -69 553 -67Q552 -65 552 -63ZM615 -71Q626 -71 635 -67Q643 -62 648 -54Q653 -46 653 -35Q653 -24 648 -16Q643 -8 635 -3Q626 1 615 1Q603 1 594 -3Q586 -8 581 -16Q576 -24 576 -35Q576 -46 581 -54Q586 -62 594 -67Q603 -71 615 -71ZM615 -2Q622 -2 628 -6Q633 -10 636 -18Q639 -25 639 -35Q639 -45 636 -52Q633 -60 628 -64Q622 -68 615 -68Q607 -68 602 -64Q596 -60 593 -52Q590 -45 590 -35Q590 -25 593 -18Q596 -10 602 -6Q607 -2 615 -2ZM691 -71Q693 -71 696 -71Q698 -71 701 -71Q704 -70 706 -70Q708 -70 708 -69L708 -56H707Q707 -62 703 -65Q699 -68 694 -68Q688 -68 684 -65Q681 -62 681 -57Q681 -55 682 -52Q684 -50 687 -48L706 -34Q710 -31 712 -27Q714 -23 714 -19Q713 -9 707 -4Q701 1 690 1Q686 1 682 1Q678 0 675 -1Q672 -3 670 -4Q670 -6 670 -9Q670 -12 670 -15Q671 -18 672 -20H673Q673 -15 675 -11Q677 -7 681 -5Q685 -2 690 -2Q697 -3 700 -6Q704 -9 704 -14Q704 -17 702 -20Q701 -22 698 -24L679 -38Q675 -41 673 -45Q671 -50 671 -54Q672 -59 674 -63Q676 -67 681 -69Q685 -71 691 -71ZM709 -70 708 -68H698V-70ZM793 -71Q797 -71 800 -71Q804 -70 807 -68Q810 -67 812 -64L809 -51H808Q808 -56 806 -59Q805 -63 802 -65Q799 -68 795 -68Q790 -68 786 -64Q783 -60 783 -55Q783 -49 787 -44Q791 -38 799 -31Q802 -30 804 -27Q807 -25 810 -22Q813 -20 815 -18Q820 -14 824 -10Q828 -7 832 -4Q835 -2 839 -1L839 0Q836 0 831 0Q826 0 821 -1Q816 -2 812 -6Q808 -8 805 -10Q802 -13 800 -15Q797 -18 794 -20Q792 -22 790 -23Q784 -28 780 -33Q775 -38 773 -43Q770 -48 770 -54Q770 -58 772 -61Q774 -65 777 -67Q780 -69 784 -70Q788 -71 793 -71ZM825 -34Q825 -29 824 -24Q824 -18 821 -14Q819 -10 816 -6Q812 -3 806 -1Q801 1 794 1Q789 1 784 0Q779 -1 775 -2Q771 -4 767 -7Q764 -9 762 -13Q760 -17 760 -22Q760 -26 762 -28Q763 -31 765 -34Q767 -36 769 -37Q771 -39 774 -40Q776 -41 778 -41L780 -39Q779 -38 778 -36Q776 -35 776 -33Q774 -31 774 -29Q773 -26 774 -23Q774 -18 775 -14Q777 -11 780 -8Q784 -6 788 -4Q792 -3 796 -3Q802 -3 806 -5Q810 -7 812 -11Q815 -14 816 -18Q817 -23 817 -27Q817 -31 815 -34Q814 -37 812 -38Q811 -39 809 -39H807V-40H830V-39H828Q826 -39 825 -38Q824 -36 825 -34ZM909 2 876 -69H891L914 -14ZM909 2 908 -9 934 -70H941L914 -10Q914 -10 913 -8Q913 -7 912 -5Q911 -3 910 -1Q910 1 910 2ZM931 -63Q932 -66 931 -67Q929 -69 927 -69H926V-70H947V-69Q947 -69 947 -69Q946 -69 946 -69Q944 -69 942 -68Q939 -66 938 -63ZM894 -63 879 -63Q878 -66 875 -68Q873 -69 871 -69Q871 -69 870 -69Q870 -69 870 -69V-70H898V-69H898Q896 -69 894 -67Q893 -66 894 -63ZM988 -72 1019 -1H1005L983 -56ZM966 -7Q966 -5 966 -4Q966 -2 968 -2Q969 -1 970 -1H971V0H950V-1Q950 -1 950 -1Q951 -1 951 -1Q953 -1 956 -2Q958 -4 960 -7ZM988 -72 988 -61 963 0H957L982 -60Q983 -60 983 -62Q984 -63 985 -65Q986 -67 986 -69Q987 -71 987 -72ZM1000 -25V-21H969V-25ZM1002 -7H1016Q1018 -4 1020 -2Q1023 -1 1025 -1Q1025 -1 1026 -1Q1026 -1 1026 -1V0H997V-1H998Q1000 -1 1002 -3Q1003 -4 1002 -7ZM1054 -70H1068Q1072 -70 1076 -69Q1080 -68 1083 -66Q1086 -63 1088 -60Q1090 -56 1090 -51Q1090 -47 1088 -42Q1086 -38 1082 -35Q1079 -32 1073 -32Q1076 -31 1078 -29Q1081 -26 1082 -24Q1083 -24 1084 -22Q1085 -20 1087 -18Q1088 -15 1090 -13Q1092 -10 1093 -9Q1096 -6 1097 -4Q1099 -3 1101 -2Q1104 -1 1106 -1V0H1098Q1093 0 1089 -1Q1085 -2 1082 -4Q1079 -7 1076 -10Q1076 -11 1075 -13Q1074 -14 1072 -17Q1071 -19 1070 -21Q1068 -23 1068 -25Q1067 -27 1066 -28Q1065 -30 1063 -32Q1061 -34 1059 -34V-35Q1059 -35 1060 -35Q1061 -35 1063 -35Q1065 -35 1068 -36Q1071 -37 1073 -40Q1075 -42 1076 -46Q1076 -47 1077 -49Q1077 -50 1077 -52Q1076 -59 1073 -62Q1070 -66 1065 -66Q1063 -66 1061 -66Q1059 -66 1057 -66Q1056 -66 1055 -66Q1055 -66 1055 -67Q1055 -68 1054 -69Q1054 -70 1054 -70ZM1056 -70V0H1043V-70ZM1044 -7V0H1036V-1Q1036 -1 1036 -1Q1037 -1 1037 -1Q1040 -1 1041 -3Q1043 -5 1043 -7ZM1044 -63H1043Q1043 -65 1041 -67Q1040 -69 1037 -69Q1037 -69 1036 -69Q1036 -69 1036 -69V-70H1044ZM1055 -7H1056Q1056 -5 1058 -3Q1059 -1 1062 -1Q1062 -1 1063 -1Q1063 -1 1063 -1V0H1055ZM1135 -70V0H1123V-70ZM1123 -7V0H1115V-1Q1115 -1 1116 -1Q1116 -1 1116 -1Q1119 -1 1121 -3Q1122 -5 1123 -7ZM1123 -63H1123Q1122 -65 1121 -67Q1119 -69 1116 -69Q1116 -69 1116 -69Q1115 -69 1115 -69V-70H1123ZM1134 -7H1135Q1135 -5 1137 -3Q1139 -1 1141 -1Q1141 -1 1142 -1Q1142 -1 1142 -1V0H1134ZM1134 -63V-70H1142V-69Q1142 -69 1142 -69Q1141 -69 1141 -69Q1139 -69 1137 -67Q1135 -65 1135 -63ZM1179 -70V0H1167V-70ZM1205 -4 1207 0H1178V-4ZM1202 -36V-33H1178V-36ZM1206 -70V-66H1178V-70ZM1212 -19 1207 0H1189L1192 -4Q1197 -4 1201 -6Q1205 -8 1207 -11Q1210 -14 1211 -19ZM1202 -33V-24H1200V-25Q1200 -28 1198 -30Q1196 -33 1193 -33V-33ZM1202 -45V-36H1193V-36Q1196 -36 1198 -39Q1200 -41 1200 -44V-45ZM1206 -66V-56H1205V-57Q1205 -61 1203 -64Q1200 -66 1196 -66V-66ZM1206 -72V-69L1194 -70Q1196 -70 1199 -70Q1201 -71 1203 -71Q1205 -71 1206 -72ZM1167 -7V0H1159V-1Q1159 -1 1160 -1Q1160 -1 1160 -1Q1163 -1 1165 -3Q1166 -5 1167 -7ZM1167 -63H1167Q1166 -65 1165 -67Q1163 -69 1160 -69Q1160 -69 1160 -69Q1159 -69 1159 -69V-70H1167ZM1263 -70Q1274 -70 1282 -66Q1291 -62 1296 -54Q1300 -46 1300 -35Q1300 -24 1296 -16Q1291 -9 1282 -4Q1274 0 1263 0H1240L1240 -4Q1242 -4 1244 -4Q1247 -4 1250 -4Q1253 -4 1256 -4Q1259 -4 1260 -4Q1262 -4 1262 -4Q1270 -4 1275 -8Q1281 -12 1284 -18Q1287 -26 1287 -35Q1287 -44 1284 -52Q1281 -58 1275 -62Q1270 -66 1262 -66Q1262 -66 1260 -66Q1258 -66 1256 -66Q1253 -66 1250 -66Q1246 -66 1244 -66Q1241 -66 1239 -66V-70ZM1247 -70V0H1235V-70ZM1235 -7V0H1227V-1Q1227 -1 1228 -1Q1228 -1 1228 -1Q1231 -1 1233 -3Q1235 -5 1235 -7ZM1235 -63H1235Q1235 -65 1233 -67Q1231 -69 1228 -69Q1228 -69 1228 -69Q1227 -69 1227 -69L1227 -70H1235ZM1347 -72 1379 -1H1364L1342 -56ZM1326 -7Q1325 -5 1325 -4Q1326 -2 1327 -2Q1328 -1 1329 -1H1330V0H1309V-1Q1309 -1 1310 -1Q1310 -1 1310 -1Q1312 -1 1315 -2Q1317 -4 1319 -7ZM1347 -72 1348 -61 1323 0H1316L1342 -60Q1342 -60 1342 -62Q1343 -63 1344 -65Q1345 -67 1346 -69Q1346 -71 1346 -72ZM1359 -25V-21H1329V-25ZM1361 -7H1376Q1377 -4 1380 -2Q1382 -1 1384 -1Q1384 -1 1385 -1Q1385 -1 1385 -1V0H1357V-1H1358Q1359 -1 1361 -3Q1362 -4 1361 -7ZM1430 -70Q1442 -70 1450 -66Q1459 -62 1463 -54Q1468 -46 1468 -35Q1468 -24 1463 -16Q1459 -9 1450 -4Q1442 0 1430 0H1407L1407 -4Q1409 -4 1412 -4Q1415 -4 1418 -4Q1421 -4 1424 -4Q1426 -4 1428 -4Q1430 -4 1430 -4Q1437 -4 1443 -8Q1448 -12 1451 -18Q1454 -26 1454 -35Q1454 -44 1451 -52Q1448 -58 1443 -62Q1437 -66 1430 -66Q1430 -66 1428 -66Q1426 -66 1423 -66Q1420 -66 1417 -66Q1414 -66 1411 -66Q1408 -66 1406 -66V-70ZM1415 -70V0H1402V-70ZM1403 -7V0H1395V-1Q1395 -1 1395 -1Q1396 -1 1396 -1Q1399 -1 1400 -3Q1402 -5 1402 -7ZM1403 -63H1402Q1402 -65 1401 -67Q1399 -69 1396 -69Q1396 -69 1396 -69Q1395 -69 1395 -69L1395 -70H1403ZM1504 -70V0H1492V-70ZM1530 -4 1532 0H1504V-4ZM1526 -36V-33H1504V-36ZM1531 -70V-66H1504V-70ZM1537 -19 1532 0H1514L1517 -4Q1522 -4 1526 -6Q1530 -8 1532 -11Q1535 -14 1536 -19ZM1526 -33V-24H1526V-25Q1526 -28 1523 -30Q1521 -33 1518 -33V-33ZM1526 -45V-36H1518V-36Q1521 -36 1523 -39Q1526 -41 1526 -44V-45ZM1531 -66V-56H1530V-57Q1530 -61 1528 -64Q1525 -66 1521 -66V-66ZM1531 -72V-69L1519 -70Q1521 -70 1524 -70Q1526 -71 1528 -71Q1530 -71 1531 -72ZM1492 -7V0H1484V-1Q1484 -1 1484 -1Q1485 -1 1485 -1Q1488 -1 1490 -3Q1492 -5 1492 -7ZM1492 -63H1492Q1492 -65 1490 -67Q1488 -69 1485 -69Q1485 -69 1484 -69Q1484 -69 1484 -69V-70H1492ZM1574 -71Q1576 -71 1579 -71Q1581 -71 1584 -71Q1587 -70 1589 -70Q1591 -70 1592 -69L1591 -56H1590Q1590 -62 1586 -65Q1582 -68 1577 -68Q1571 -68 1567 -65Q1564 -62 1564 -57Q1564 -55 1565 -52Q1567 -50 1570 -48L1589 -34Q1593 -31 1595 -27Q1597 -23 1597 -19Q1596 -9 1590 -4Q1584 1 1573 1Q1569 1 1565 1Q1562 0 1558 -1Q1555 -3 1553 -4Q1553 -6 1553 -9Q1553 -12 1554 -15Q1554 -18 1555 -20H1556Q1556 -15 1558 -11Q1560 -7 1564 -5Q1568 -2 1574 -2Q1580 -3 1583 -6Q1587 -9 1587 -14Q1587 -17 1586 -20Q1584 -22 1581 -24L1562 -38Q1558 -41 1556 -45Q1554 -50 1554 -54Q1555 -59 1557 -63Q1559 -67 1564 -69Q1568 -71 1574 -71ZM1592 -70 1592 -68H1581V-70Z"},"bem":{"w":686.9,"d":"M16 -70H31Q38 -70 43 -68Q49 -66 52 -62Q55 -59 55 -53Q55 -49 53 -45Q51 -42 49 -40Q46 -39 43 -38Q48 -38 52 -35Q56 -32 58 -28Q61 -24 61 -19Q61 -13 57 -9Q54 -4 48 -2Q42 0 34 0H24Q24 0 24 -1Q24 -2 24 -3Q24 -4 24 -4H31Q36 -4 39 -6Q43 -8 45 -11Q47 -15 47 -20Q47 -25 45 -28Q43 -32 41 -34Q38 -35 35 -36Q32 -37 28 -37V-38Q30 -38 33 -38Q35 -39 37 -41Q39 -42 40 -45Q42 -48 42 -52Q42 -57 40 -60Q38 -63 36 -65Q32 -66 28 -66H17Q17 -66 16 -67Q16 -68 16 -69Q16 -70 16 -70ZM25 -70V0H12V-70ZM13 -7V0H5V-1Q5 -1 6 -1Q6 -1 6 -1Q9 -1 11 -3Q12 -5 12 -7ZM13 -63H12Q12 -65 11 -67Q9 -69 6 -69Q6 -69 6 -69Q5 -69 5 -69V-70H13ZM97 -70V0H85V-70ZM124 -4 125 0H97V-4ZM120 -36V-33H97V-36ZM125 -70V-66H97V-70ZM131 -19 126 0H107L111 -4Q116 -4 119 -6Q123 -8 126 -11Q128 -14 130 -19ZM120 -33V-24H119V-25Q119 -28 117 -30Q115 -33 112 -33V-33ZM120 -45V-36H112V-36Q115 -36 117 -39Q119 -41 119 -44V-45ZM125 -66V-56H124V-57Q124 -61 121 -64Q119 -66 115 -66V-66ZM125 -72V-69L112 -70Q115 -70 117 -70Q120 -71 122 -71Q124 -71 125 -72ZM85 -7V0H77V-1Q77 -1 78 -1Q79 -1 79 -1Q81 -1 83 -3Q85 -5 85 -7ZM85 -63H85Q85 -65 83 -67Q81 -69 79 -69Q79 -69 78 -69Q77 -69 77 -69V-70H85ZM218 -71 219 -62 191 -9Q191 -9 190 -7Q189 -6 188 -3Q188 0 187 2H186L183 -6ZM153 -7V0H142V-1Q142 -1 143 -1Q143 -1 143 -1Q146 -1 148 -3Q150 -4 151 -7ZM157 -6Q157 -6 157 -6Q157 -5 157 -5Q157 -4 158 -2Q159 -1 161 -1H162V0H156V-6ZM159 -71H160L163 -63L156 0H150ZM160 -71 191 -15 186 2 157 -52ZM219 -71 229 0H215L210 -51L218 -71ZM226 -7H228Q228 -4 230 -3Q232 -1 235 -1Q235 -1 236 -1Q236 -1 237 -1V0H226ZM215 -6H215V0H209V-1H211Q212 -1 214 -2Q215 -4 215 -5Q215 -5 215 -6Q215 -6 215 -6ZM248 -32H278L279 -29L278 -26H248L248 -29ZM327 2 295 -69H310L332 -14ZM327 2 327 -9 352 -70H359L333 -10Q332 -10 332 -8Q331 -7 330 -5Q329 -3 329 -1Q328 1 328 2ZM350 -63Q351 -66 349 -67Q348 -69 346 -69H345V-70H366V-69Q366 -69 365 -69Q365 -69 365 -69Q363 -69 360 -68Q358 -66 356 -63ZM312 -63 298 -63Q296 -66 294 -68Q291 -69 289 -69Q289 -69 289 -69Q288 -69 288 -69V-70H317V-69H316Q314 -69 313 -67Q311 -66 312 -63ZM396 -70V0H384V-70ZM384 -7V0H376V-1Q376 -1 377 -1Q378 -1 378 -1Q380 -1 382 -3Q384 -5 384 -7ZM384 -63H384Q384 -65 382 -67Q380 -69 378 -69Q378 -69 377 -69Q376 -69 376 -69V-70H384ZM396 -7H396Q396 -5 398 -3Q400 -1 403 -1Q403 -1 403 -1Q404 -1 404 -1V0H396ZM396 -63V-70H404V-69Q404 -69 403 -69Q403 -69 403 -69Q400 -69 398 -67Q396 -65 396 -63ZM428 -72 490 -10 491 1 429 -60ZM428 -7V0H420V-1Q420 -1 421 -1Q422 -1 422 -1Q424 -1 426 -3Q428 -5 428 -7ZM439 -7Q439 -5 441 -3Q443 -1 445 -1Q445 -1 446 -1Q447 -1 447 -1V0H439V-7ZM428 -72 439 -59 439 0H428V-59Q428 -64 428 -68Q427 -72 427 -72ZM491 -70V-11Q491 -8 491 -5Q491 -2 492 0Q492 1 492 1H491L480 -11V-70ZM499 -70V-69Q499 -69 498 -69Q497 -69 497 -69Q494 -69 493 -67Q491 -66 491 -63H490V-70ZM472 -70H480V-63H480Q480 -66 478 -67Q476 -69 474 -69Q474 -69 473 -69Q472 -69 472 -69ZM551 -70Q562 -70 570 -66Q579 -62 584 -54Q588 -46 588 -35Q588 -24 584 -16Q579 -9 570 -4Q562 0 551 0H528L528 -4Q529 -4 532 -4Q535 -4 538 -4Q541 -4 544 -4Q546 -4 548 -4Q550 -4 550 -4Q558 -4 563 -8Q569 -12 572 -18Q575 -26 575 -35Q575 -44 572 -52Q569 -58 563 -62Q557 -66 550 -66Q550 -66 548 -66Q546 -66 544 -66Q541 -66 538 -66Q534 -66 532 -66Q528 -66 526 -66V-70ZM535 -70V0H523V-70ZM523 -7V0H515V-1Q515 -1 516 -1Q516 -1 516 -1Q519 -1 521 -3Q523 -5 523 -7ZM523 -63H523Q523 -65 521 -67Q519 -69 516 -69Q516 -69 516 -69Q515 -69 515 -69L515 -70H523ZM644 -71Q656 -71 664 -67Q673 -62 678 -54Q682 -46 682 -35Q682 -24 678 -16Q673 -8 664 -3Q656 1 644 1Q633 1 624 -3Q615 -8 611 -16Q606 -24 606 -35Q606 -46 611 -54Q615 -62 624 -67Q633 -71 644 -71ZM644 -2Q652 -2 657 -6Q663 -10 666 -18Q669 -25 669 -35Q669 -45 666 -52Q663 -60 657 -64Q652 -68 644 -68Q637 -68 631 -64Q626 -60 622 -52Q620 -45 620 -35Q620 -25 622 -18Q626 -10 631 -6Q637 -2 644 -2Z"},"espaco":{"w":313.1,"g":[[0.0,"M6 -44H24V-1Q22 0 20 0Q18 0 16 0Q12 0 9 -2Q6 -5 6 -9ZM24 -16H6V-51Q6 -56 9 -58Q12 -61 16 -61Q18 -61 20 -60Q22 -60 24 -60ZM16 -24V-38H46Q47 -36 47 -35Q48 -33 48 -31Q48 -27 46 -26Q45 -24 42 -24ZM16 0V-14H49Q50 -12 50 -11Q51 -9 51 -7Q51 -3 49 -1Q48 0 45 0ZM16 -47V-61H49Q50 -60 50 -58Q51 -56 51 -54Q51 -50 49 -49Q47 -47 45 -47Z"],[45.8,"M71 -12Q76 -12 78 -14Q80 -16 80 -18Q80 -20 78 -21Q77 -22 74 -23L70 -24Q64 -26 59 -29Q55 -31 52 -34Q50 -38 50 -44Q50 -52 56 -57Q63 -62 75 -62Q80 -62 85 -61Q90 -60 92 -58Q95 -56 95 -52Q95 -50 94 -48Q92 -46 91 -45Q88 -46 85 -47Q81 -48 77 -48Q72 -48 70 -47Q68 -46 68 -44Q68 -42 69 -41Q71 -40 73 -40L78 -38Q88 -35 93 -30Q98 -25 98 -17Q98 -9 91 -4Q84 2 72 2Q65 2 60 0Q56 -1 53 -3Q50 -6 50 -10Q50 -13 52 -15Q53 -17 55 -18Q58 -16 62 -14Q66 -12 71 -12Z"],[91.9,"M116 -32H121Q125 -32 127 -34Q130 -37 130 -40Q130 -44 128 -46Q125 -48 121 -48Q119 -48 118 -48Q117 -48 116 -48ZM122 -19H98V-55Q98 -57 100 -58Q101 -59 103 -60Q106 -61 111 -62Q116 -62 119 -62Q133 -62 140 -56Q148 -50 148 -40Q148 -34 144 -29Q141 -24 135 -22Q130 -19 122 -19ZM98 -26H116V0Q115 0 112 0Q110 1 108 1Q103 1 100 -1Q98 -3 98 -8Z"],[141.0,"M173 -46H172Q172 -43 170 -40Q169 -36 168 -33Q167 -29 166 -25L164 -14Q163 -12 163 -10Q162 -8 162 -6Q161 -5 161 -3Q160 -2 160 0Q159 0 157 1Q156 1 153 1Q148 1 146 -1Q143 -2 143 -6Q143 -7 144 -8Q144 -10 145 -12Q145 -15 147 -20Q149 -25 151 -31Q152 -37 154 -42Q156 -48 158 -52Q160 -57 160 -59Q162 -60 166 -61Q169 -62 172 -62Q178 -62 181 -60Q185 -59 186 -56Q188 -50 190 -44Q192 -37 194 -29Q196 -22 198 -15Q200 -8 202 -2Q201 -1 198 0Q196 1 193 1Q188 1 186 -1Q184 -2 183 -6L181 -15L179 -26Q178 -30 177 -33Q176 -37 175 -40Q174 -43 173 -46ZM156 -13 163 -26H185L187 -13Z"],[194.7,"M249 -52Q249 -49 248 -47Q246 -45 244 -44Q242 -46 239 -47Q236 -48 232 -48Q227 -48 223 -46Q220 -44 218 -40Q216 -36 216 -30Q216 -22 221 -17Q225 -12 233 -12Q237 -12 240 -13Q243 -14 245 -16Q247 -15 248 -13Q249 -11 249 -8Q249 -6 248 -4Q247 -2 244 -1Q242 0 239 1Q235 2 231 2Q222 2 214 -2Q207 -5 202 -12Q198 -19 198 -30Q198 -41 202 -48Q207 -55 214 -59Q221 -62 230 -62Q236 -62 240 -61Q244 -60 246 -57Q249 -55 249 -52ZM223 0 232 -4Q236 -2 237 2Q239 5 239 8Q239 14 236 17Q232 20 227 20Q223 20 220 18Q218 16 218 12Q218 11 218 9H219Q222 9 223 8Q225 6 225 4Q225 3 224 2Q224 0 223 0Z"],[242.8,"M310 -30Q310 -20 305 -13Q301 -6 294 -2Q287 2 278 2Q269 2 262 -2Q254 -6 250 -13Q246 -20 246 -30Q246 -41 250 -48Q255 -55 262 -59Q269 -62 278 -62Q287 -62 294 -59Q301 -55 305 -48Q310 -41 310 -30ZM292 -30Q292 -39 288 -44Q284 -48 278 -48Q272 -48 268 -44Q264 -39 264 -30Q264 -21 268 -17Q272 -12 278 -12Q284 -12 288 -17Q292 -21 292 -30Z"]]},"playkids":{"w":366.2,"g":[[0.0,"M24 -32H29Q33 -32 35 -34Q38 -37 38 -40Q38 -44 36 -46Q33 -48 29 -48Q27 -48 26 -48Q25 -48 24 -48ZM30 -19H6V-55Q6 -57 8 -58Q9 -59 11 -60Q14 -61 19 -62Q24 -62 27 -62Q41 -62 48 -56Q56 -50 56 -40Q56 -34 52 -29Q49 -24 44 -22Q38 -19 30 -19ZM6 -26H24V0Q23 0 21 0Q18 1 16 1Q11 1 9 -1Q6 -3 6 -8Z"],[47.1,"M54 -44H71V-1L63 0Q59 0 56 -2Q54 -5 54 -9ZM63 0V-14H94Q95 -13 95 -11Q96 -9 96 -7Q96 -3 94 -2Q93 0 90 0ZM71 -21H54V-61Q55 -61 57 -61Q60 -62 62 -62Q67 -62 69 -60Q71 -58 71 -53Z"],[87.4,"M119 -46H119Q118 -43 117 -40Q116 -36 114 -33Q113 -29 112 -25L110 -14Q109 -12 109 -10Q108 -8 108 -6Q108 -5 107 -3Q107 -2 106 0Q105 0 104 1Q102 1 100 1Q95 1 92 -1Q90 -2 90 -6Q90 -7 90 -8Q90 -10 91 -12Q92 -15 93 -20Q95 -25 97 -31Q99 -37 101 -42Q103 -48 104 -52Q106 -57 107 -59Q108 -60 112 -61Q116 -62 119 -62Q124 -62 128 -60Q132 -59 133 -56Q134 -50 137 -44Q139 -37 141 -29Q143 -22 145 -15Q147 -8 148 -2Q147 -1 145 0Q142 1 139 1Q134 1 132 -1Q130 -2 130 -6L127 -15L125 -26Q124 -30 123 -33Q122 -37 121 -40Q120 -43 119 -46ZM102 -13 109 -26H131L134 -13Z"],[139.1,"M177 -19H161Q159 -22 156 -27Q152 -32 149 -37Q146 -43 144 -48Q141 -52 140 -56Q141 -58 143 -59Q145 -61 149 -61Q153 -61 155 -59Q158 -58 160 -53Q161 -51 162 -49Q163 -47 164 -44Q165 -42 166 -40Q167 -38 168 -36H169Q171 -40 172 -43Q174 -47 175 -51Q177 -54 179 -59Q180 -60 183 -60Q185 -61 187 -61Q190 -61 193 -59Q195 -57 195 -54Q195 -52 195 -50Q194 -48 192 -44Q190 -41 186 -34Q183 -28 177 -19ZM160 -25H177V0Q176 0 174 0Q172 1 170 1Q164 1 162 -1Q160 -3 160 -7Z"],[185.5,"M201 -33 221 -34Q229 -26 235 -19Q242 -12 245 -8Q245 -4 242 -1Q240 1 236 1Q232 1 229 -1Q226 -3 224 -6ZM222 -26 199 -25 230 -61Q237 -61 240 -59Q243 -56 243 -53Q243 -50 242 -48Q240 -45 238 -42ZM192 -44H210V0Q208 0 206 0Q204 1 201 1Q196 1 194 -1Q192 -3 192 -8ZM210 -21H192V-61Q193 -61 196 -61Q198 -62 200 -62Q205 -62 207 -60Q210 -58 210 -53Z"],[236.0,"M242 -44H260V0Q259 0 257 0Q254 1 252 1Q247 1 245 -1Q242 -3 242 -8ZM260 -21H242V-61Q244 -61 246 -61Q248 -62 251 -62Q256 -62 258 -60Q260 -58 260 -53Z"],[255.5,"M301 -30Q301 -21 296 -17Q292 -12 285 -12Q284 -12 282 -13Q280 -13 279 -13V-48Q281 -48 282 -48Q284 -48 285 -48Q290 -48 293 -46Q297 -44 299 -40Q301 -36 301 -30ZM319 -30Q319 -41 314 -48Q310 -55 302 -59Q294 -62 284 -62Q280 -62 275 -62Q271 -61 266 -60Q264 -59 263 -58Q262 -57 262 -55V-8Q262 -3 268 -1Q272 1 277 1Q282 2 285 2Q295 2 303 -2Q310 -6 314 -13Q319 -20 319 -30Z"],[311.1,"M336 -12Q341 -12 343 -14Q345 -16 345 -18Q345 -20 344 -21Q342 -22 339 -23L335 -24Q329 -26 325 -29Q320 -31 318 -34Q315 -38 315 -44Q315 -52 322 -57Q328 -62 340 -62Q346 -62 350 -61Q355 -60 357 -58Q360 -56 360 -52Q360 -50 359 -48Q358 -46 356 -45Q354 -46 350 -47Q346 -48 342 -48Q337 -48 335 -47Q333 -46 333 -44Q333 -42 335 -41Q336 -40 338 -40L344 -38Q353 -35 358 -30Q363 -25 363 -17Q363 -9 356 -4Q350 2 337 2Q331 2 326 0Q321 -1 318 -3Q315 -6 315 -10Q315 -13 317 -15Q318 -17 320 -18Q323 -16 327 -14Q331 -12 336 -12Z"]]},"palma":"M-27 -59C-27 -58 -28 -58 -29 -58C-31 -58 -31 -56 -28 -56C-28 -56 -27 -55 -27 -55C-26 -55 -25 -55 -24 -54C-24 -54 -23 -54 -22 -54C-22 -53 -22 -53 -21 -53C-21 -53 -20 -52 -20 -52C-19 -52 -19 -52 -18 -51C-18 -51 -18 -51 -18 -51C-17 -50 -17 -50 -16 -50C-16 -50 -15 -50 -15 -49C-14 -48 -13 -47 -12 -46C-12 -46 -11 -45 -10 -44C-10 -43 -9 -42 -8 -41C-7 -40 -6 -39 -6 -38C-6 -38 -5 -37 -5 -37C-5 -37 -5 -36 -5 -36C-5 -36 -5 -36 -6 -36C-6 -37 -7 -37 -9 -38C-16 -41 -25 -42 -30 -40C-34 -38 -35 -37 -34 -36C-34 -36 -33 -36 -33 -35C-34 -35 -33 -34 -33 -34C-33 -34 -30 -34 -29 -34C-28 -34 -24 -34 -22 -34C-21 -33 -20 -33 -18 -33C-16 -33 -16 -33 -15 -32C-15 -32 -15 -32 -14 -32C-13 -31 -12 -31 -12 -31C-12 -31 -11 -31 -11 -30C-10 -30 -8 -29 -8 -29C-8 -28 -10 -28 -11 -29C-11 -29 -12 -29 -14 -29C-19 -30 -24 -28 -28 -26C-28 -26 -29 -26 -30 -25C-31 -25 -34 -22 -36 -20C-36 -19 -37 -18 -37 -18C-37 -18 -38 -17 -38 -17C-38 -16 -38 -16 -39 -15C-39 -15 -39 -14 -39 -12C-38 -11 -37 -10 -36 -11C-36 -12 -36 -12 -35 -12C-35 -12 -34 -13 -33 -14C-32 -14 -31 -15 -31 -15C-29 -16 -27 -18 -27 -18C-27 -18 -26 -18 -26 -18C-26 -18 -25 -19 -25 -19C-24 -19 -24 -19 -23 -19C-22 -19 -21 -19 -20 -20C-19 -20 -18 -21 -17 -21C-17 -21 -16 -21 -15 -21C-14 -22 -12 -22 -11 -22C-11 -22 -11 -21 -11 -21C-12 -21 -16 -17 -16 -17C-16 -17 -16 -16 -16 -16C-17 -15 -18 -12 -19 -10C-19 -10 -19 -9 -19 -8C-19 -8 -20 -7 -20 -4C-20 0 -19 2 -18 4C-16 8 -16 8 -15 8C-14 7 -14 7 -14 4C-14 1 -14 0 -13 -2C-13 -2 -12 -3 -12 -4C-12 -5 -12 -6 -12 -6C-11 -7 -10 -8 -10 -10C-9 -11 -9 -12 -8 -12C-7 -12 -7 -12 -6 -14C-6 -14 -6 -15 -6 -16C-5 -17 -3 -18 -2 -18C-2 -18 -2 -15 -2 -7C-2 -4 -2 4 -2 10C-2 16 -2 21 -2 21C-2 21 -3 24 -3 27C-3 34 -3 35 -4 41C-4 42 -4 44 -4 45C-5 47 -5 47 -6 48C-6 50 -6 50 -9 50C-12 50 -18 50 -19 51C-21 51 -23 52 -25 52C-26 52 -26 52 -26 52C-27 52 -28 53 -29 53C-31 53 -32 54 -34 54C-34 54 -36 54 -36 54C-36 54 -37 55 -38 55C-39 56 -42 57 -42 57C-43 57 -43 58 -43 58C-43 59 -43 59 -41 59C-35 58 -34 58 -33 58C-32 58 -29 58 -27 57C-21 57 -18 57 -16 56C-15 56 -11 56 -7 56C-2 56 3 56 6 56C9 56 11 56 13 56C15 56 18 56 19 56C20 56 22 57 23 57C23 57 26 57 29 57C32 58 36 58 37 58C38 58 40 59 40 59C40 59 42 57 42 57C42 56 40 55 39 55C39 55 37 54 36 54C35 54 33 53 32 53C31 53 30 53 29 52C27 52 15 51 14 52C14 52 15 53 19 53C21 53 21 54 19 54C12 54 10 54 9 54C8 54 6 54 5 53C2 53 3 52 7 52C9 52 9 51 8 50C8 50 7 49 7 47C7 46 6 44 6 44C6 43 6 41 6 39C6 38 5 36 5 36C5 35 5 34 4 31C4 28 4 27 4 26C4 25 4 25 4 25C4 24 4 21 4 19C3 18 3 15 3 11C3 7 3 4 3 3C3 2 3 1 3 1C3 1 3 0 3 -2C3 -12 3 -18 3 -18C3 -18 4 -17 4 -17C4 -17 5 -15 6 -14C7 -13 8 -11 8 -10C9 -10 9 -8 10 -8C10 -7 11 -6 11 -6C11 -5 12 -4 12 -4C12 -4 12 -3 12 -3C12 -2 13 -1 13 -1C13 0 14 1 14 3C14 6 14 7 16 7L17 7 17 5C17 4 17 3 17 2C18 0 18 -5 18 -7C17 -8 17 -10 18 -8C18 -8 20 -7 20 -7C21 -7 20 -9 19 -10C19 -11 18 -12 18 -13C17 -14 16 -17 14 -18C13 -19 13 -20 15 -19C19 -19 20 -19 20 -20C20 -21 20 -21 22 -22C24 -22 24 -22 27 -21C28 -20 28 -20 28 -20C29 -20 29 -20 30 -19C30 -18 31 -18 31 -18C32 -17 32 -17 32 -17C32 -16 32 -16 33 -16C33 -16 34 -15 34 -15C35 -14 36 -14 36 -14C36 -13 36 -13 36 -13C35 -13 35 -13 34 -14C34 -14 34 -14 32 -14C31 -14 31 -14 31 -14C31 -13 31 -13 32 -12C33 -12 34 -12 34 -11C35 -10 36 -10 37 -10C37 -9 37 -9 37 -9C37 -9 41 -6 41 -6C41 -6 42 -6 42 -7C42 -7 42 -8 42 -8C41 -9 41 -10 40 -11C40 -11 40 -12 40 -12C40 -12 39 -13 39 -14C38 -15 33 -20 32 -21C31 -21 30 -22 30 -22C29 -23 28 -24 28 -24C28 -24 27 -24 26 -24C25 -25 20 -26 18 -27C18 -27 16 -27 14 -27C11 -27 10 -27 12 -28C13 -28 14 -28 15 -28C18 -29 26 -30 31 -29C34 -29 35 -29 36 -28C38 -27 39 -28 38 -29C38 -29 37 -29 37 -30C37 -30 37 -31 34 -33C33 -33 32 -34 32 -34C32 -35 30 -36 28 -36C28 -37 26 -37 26 -37C24 -38 23 -38 19 -37C17 -36 15 -36 14 -36C14 -36 13 -36 12 -36C11 -35 9 -35 9 -35C9 -36 10 -37 10 -38C11 -38 11 -38 12 -39C12 -40 12 -40 13 -41C14 -42 16 -43 16 -43C16 -43 17 -44 17 -44C18 -45 19 -46 19 -46C20 -46 21 -46 21 -46C21 -47 22 -47 24 -47C26 -48 27 -48 26 -49C26 -49 25 -50 24 -50C22 -50 16 -50 15 -50C15 -49 15 -49 14 -49C13 -49 10 -48 10 -47C9 -47 9 -46 8 -46C7 -45 5 -44 4 -42C4 -41 3 -41 3 -41C3 -41 3 -40 2 -40C2 -39 1 -38 1 -38C1 -38 0 -39 0 -39C0 -40 0 -40 0 -40C-1 -41 -2 -42 -2 -43C-3 -46 -5 -47 -5 -47C-6 -48 -8 -50 -8 -51C-8 -51 -11 -54 -13 -55C-14 -56 -15 -56 -15 -57C-15 -57 -16 -57 -17 -58C-17 -58 -18 -58 -19 -58C-20 -59 -26 -59 -27 -59M11 -45C11 -45 10 -44 10 -44C10 -44 9 -44 9 -44C9 -44 9 -43 8 -43C8 -42 8 -42 9 -43C9 -43 10 -43 10 -43C11 -42 11 -42 12 -43C12 -43 13 -43 13 -44C14 -44 14 -45 13 -45C12 -46 12 -46 11 -45"};
/* ---------- IP Moda masculina (19), Espaço Play Kids (21) e IP Moda feminina (24) por fora e por dentro ----------
   Desenhadas em 8/dez a partir das 14 fotos que o Samuel tirou à noite (20h50), no mesmo sistema da farmácia:
   centímetros reais, a fachada no plano z = 0, o olho a 1,5 m do chão e 4,8 m antes do vidro. As três salas têm o
   mesmo desenho de fachada: postes e viga de madeira rústica, o vidro da vitrine à esquerda, o poste do meio e a porta
   à direita, com a plaquinha do número no poste da direita. As medidas vêm das fotos de frente.
   Cada objeto que fica de frente (manequim, estante, cadeira) é desenhado em cm, com a origem no chão e y negativo
   para cima, e posto na profundidade z por lrG(), que aplica a escala da perspectiva. Pisos, paredes e tetos usam
   fhPt/fhQ. A fachada é fixa; o interior são três planos que deslizam com a caminhada (o fundo corre mais). */
const lrG = (x0, z, corpo, cls = "") => { const k = fhK(z); return `<g${cls ? ` class="${cls}"` : ""} transform="translate(${r1((x0 - FH.ex) * k)} ${r1(-150 * (1 - k))}) scale(${k.toFixed(4)})">${corpo}</g>`; };
const lrP = (x, y) => `${r1(x)} ${r1(y)}`;
/* curva suave por Catmull-Rom; ponto com 3º valor 1 é quina */
function lrCR(p, fechado) {
  const n = p.length, P = i => fechado ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let s = "";
  for (let i = 0; i < (fechado ? n : n - 1); i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    const c1 = b[2] ? b : [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = c[2] ? c : [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6];
    s += `C${lrP(c1[0], c1[1])} ${lrP(c2[0], c2[1])} ${lrP(c[0], c[1])}`;
  }
  return s;
}
const lrLaco = p => `M${lrP(p[0][0], p[0][1])}${lrCR(p, true)}Z`;
/* contorno simétrico: metade esquerda (do eixo, de cima, descendo pela esquerda até o eixo embaixo) */
const lrSim = esq => lrLaco([...esq, ...esq.slice().reverse().filter(q => Math.abs(q[0]) > .01).map(([x, y, k]) => [-x, y, k])]);
/* membro que afina: lista [x, y, largura], com pontas redondas */
function lrTubo(pts) {
  const E = [], D = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    const h = p[2] / 2; E.push([p[0] - dy * h, p[1] + dx * h]); D.push([p[0] + dy * h, p[1] - dx * h]);
  });
  const n = pts.length - 1, ha = r1(pts[n][2] / 2), h0 = r1(pts[0][2] / 2), Dr = D.slice().reverse();
  return `M${lrP(...E[0])}${lrCR(E)}A${ha} ${ha} 0 0 0 ${lrP(...D[n])}${lrCR(Dr)}A${h0} ${h0} 0 0 0 ${lrP(...E[0])}Z`;
}
/* gradientes de pele de manequim: branco brilhante e bronze (o brilho fica no meio de cada parte, como plástico laqueado) */
const lrPele = id => csLin(id + "b", [[0, "#a9a8a3"], [.26, "#e1e0db"], [.5, "#fbfbf9"], [.72, "#dedcd7"], [1, "#a6a5a0"]], false) +
  csLin(id + "z", [[0, "#552810"], [.28, "#94501f"], [.48, "#dc9558"], [.66, "#a65d29"], [1, "#4f250e"]], false);

/* medidas do corpo dos manequins (cm): masculino 1,86 m, feminino 1,78 m */
function lrCorpo(f) {
  return f
    ? { f: 1, cy: -166, rx: 8.2, ry: 11.2, pesc: [-156, -145, 7.4], oY: -143, o: 18, bY: -128, b: 16, cY: -106, c: 12.5, qY: -90, q: 18, gan: -79,
        braco: [[16.4, -139, 7.6], [20.2, -114, 5.8], [21.8, -91, 4.6]], mao: [21.4, -85, 3.1, 6.2],
        cint: [[16.4, -139, 7.6], [30, -117, 5.8], [18.6, -101, 4.6]], maoC: [17, -99, 3.4, 4.6],
        perna: s => [[s * 8.4, -86, 14.6], [s * 6.4, -47, 9.6], [s * 4.8, -11, 6.2], [s * 4.6, -6, 5.6]], pe: s => [s * 5, -3, 4.4, 2.6] }
    : { f: 0, cy: -173.5, rx: 9, ry: 12, pesc: [-163, -150, 9], oY: -149, o: 21.5, bY: -134, b: 18.5, cY: -108, c: 15, qY: -93, q: 17, gan: -84,
        braco: [[19.6, -145, 9], [23.6, -117, 7], [25, -92, 5.4]], mao: [24.6, -85, 3.6, 7],
        cint: [[19.6, -145, 9], [35, -120, 7], [22, -104, 5.4]], maoC: [19.6, -102, 4, 5],
        perna: s => [[s * 8.8, -90, 16], [s * 7.6, -50, 11.5], [s * 7, -12, 7.6], [s * 7, -6, 7]], pe: s => [s * 7.4, -3, 6.4, 3.2] };
}
/* manequim de vitrine, de frente. o = { f: feminino, c: criança (escala 0,6 e cabeça maior), pele "b" | "z",
   pose "" | "e" | "d" (mão na cintura do lado esquerdo ou direito de quem olha), roupa(B) e sobre(B) → svg, base: pedestal } */
function lrManequim(id, o) {
  const B = lrCorpo(o.f), P = `url(#${id}${o.pele || "b"})`;
  const braco = s => o.pose === (s < 0 ? "e" : "d") ? B.cint : B.braco;
  const mx = (pts, s) => pts.map(([x, y, w]) => [x * s, y, w]);
  let s = "";
  if (o.base) s += `<path fill="#8d8f91" d="M-21 0L21 0L17 -2.6L-17 -2.6Z"/><path fill="#5d6063" d="M-21 0L21 0L21 1.2L-21 1.2Z"/><path fill="#9a9c9e" d="M-.7 -2.6h1.4v-26h-1.4Z"/>`;
  // pernas e pés
  [-1, 1].forEach(l => { s += `<path fill="${P}" d="${lrTubo(B.perna(l))}"/>`; const [x, y, rx, ry] = B.pe(l); s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${P}"/>`; });
  // braços (por baixo das mangas) e tronco
  [-1, 1].forEach(l => s += `<path fill="${P}" d="${lrTubo(mx(braco(l), l))}"/>`);
  s += `<path fill="${P}" d="${lrSim([[0, B.oY - 2.6], [-B.pesc[2] / 2 - 1.4, B.oY - 2.4], [-B.o + 1, B.oY + .6], [-B.b + .4, B.bY], [-B.c, B.cY], [-B.q, B.qY], [-B.q + 2.5, B.gan + 4], [0, B.gan + 2]])}"/>`;
  s += `<path fill="${P}" d="${lrTubo([[0, B.pesc[0], B.pesc[2]], [0, B.pesc[1], B.pesc[2] + 1.2]])}"/>`;
  if (o.roupa) s += o.roupa(B);
  // antebraço e mão na cintura passam por cima da roupa; as mãos soltas ficam ao lado do corpo
  [-1, 1].forEach(l => {
    const naCintura = o.pose === (l < 0 ? "e" : "d");
    if (naCintura) s += `<path fill="${P}" d="${lrTubo(mx(B.cint.slice(1), l))}"/>`;
    const [x, y, rx, ry] = naCintura ? B.maoC : B.mao;
    s += `<ellipse cx="${r1(x * l)}" cy="${y}" rx="${rx}" ry="${ry}" fill="${P}"/>`;
  });
  const { cy, rx, ry } = B;
  s += `<path fill="${P}" d="M0 ${r1(cy - ry)}C${r1(rx * 1.12)} ${r1(cy - ry)} ${r1(rx * 1.08)} ${r1(cy + ry * .28)} ${r1(rx * .56)} ${r1(cy + ry * .84)}C${r1(rx * .3)} ${r1(cy + ry * 1.04)} ${r1(-rx * .3)} ${r1(cy + ry * 1.04)} ${r1(-rx * .56)} ${r1(cy + ry * .84)}C${r1(-rx * 1.08)} ${r1(cy + ry * .28)} ${r1(-rx * 1.12)} ${r1(cy - ry)} 0 ${r1(cy - ry)}Z"/><ellipse cx="-2.6" cy="${r1(cy - 4.6)}" rx="${r1(rx * .3)}" ry="${r1(ry * .38)}" fill="#fff" opacity="${o.pele === "z" ? .26 : .5}"/>`;
  if (o.sobre) s += o.sobre(B);
  return o.c ? `<g transform="scale(.6)">${s}</g>` : s;
}
/* peças de roupa (no corpo B). blusa: gola "o" | "polo" | "v" | "reta" (tomara que caia) | "quadrada"; manga 0 ou 1 (curta); fim = barra */
function lrBlusa(B, cor, o = {}) {
  const g = o.folga || 0, oY = B.oY, f = o.fim ?? (B.qY + 3);
  const gola = o.gola || "o", sem = !o.manga;
  let esq;
  if (gola === "reta") esq = [[0, B.bY - 7, 1], [-B.b + .2, B.bY - 8.4, 1], [-B.b - .6 - g, B.bY - 2], [-B.c - .6 - g, B.cY], [-B.q - 1.2 - g, f, 1], [0, f + .6]];
  else {
    const fundo = gola === "v" ? B.bY + (o.vFundo || 2) : gola === "quadrada" ? B.bY - 5 : oY + 4.5;
    const lg = gola === "quadrada" ? 7 : B.f ? 5.4 : 6.6;
    const gl = gola === "quadrada" ? [[0, fundo, 1], [-lg, fundo, 1], [-lg - .4, oY - .6, 1]] : gola === "v" ? [[0, fundo, 1], [-lg, oY - 1.8, 1]] : [[0, fundo], [-lg + 1.6, oY + 1.6], [-lg, oY - 2, 1]];
    const ombro = sem ? [[-(B.f ? 10.8 : 12.5), oY - .6, 1], [-B.b - .8 - g, B.bY + 1]]
      : [[-B.o - .6 - g, oY + 1.2], [-B.o - 5.6 - g, oY + 17, 1], [-B.o + 1.4 - g, oY + 19.6, 1], [-B.b - .4 - g, B.bY + 3]];
    esq = [...gl, ...ombro, [-B.c - 1.8 - g, B.cY], [-B.q - 1.2 - g, f, 1], [0, f + .7]];
  }
  let s = `<path fill="${cor}" d="${lrSim(esq)}"/>`;
  if (o.textura) s += `<path fill="${o.textura}" d="${lrSim(esq)}"/>`;
  // sombra de dobra do tecido de um lado e luz do outro
  s += `<path fill="#000" opacity=".12" d="M${-B.c - 1.6 - g} ${B.cY - 8}Q${-B.c + 3} ${B.cY + 2} ${-B.q + 1} ${f - .6}L${-B.q - 1 - g} ${f}Z"/>`;
  if (gola === "polo") s += `<path fill="${o.gola2 || cor}" stroke="#000" stroke-opacity=".25" stroke-width=".4" d="M-6.6 ${oY - 2.2}L-1.2 ${oY + 6.2}L-.2 ${oY + 2.4}ZM6.6 ${oY - 2.2}L1.2 ${oY + 6.2}L.2 ${oY + 2.4}Z"/><path stroke="#000" stroke-opacity=".3" stroke-width=".5" d="M0 ${oY + 3}V${oY + 15}"/><circle cy="${oY + 8}" r=".7" fill="#ddd"/><circle cy="${oY + 12.5}" r=".7" fill="#ddd"/>`;
  if (gola === "o") s += `<path fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".9" d="M${-(B.f ? 5.4 : 6.6)} ${oY - 1.8}Q0 ${oY + 6.4} ${B.f ? 5.4 : 6.6} ${oY - 1.8}"/>`;
  return s;
}
/* calça, bermuda e short (fim = altura da barra), com cós e passadores */
function lrCalca(B, cor, o = {}) {
  const fim = o.fim ?? -4, g = o.folga || 0, cos = B.cY + (o.cos || 2), larga = fim > -30;
  const esq = [[0, cos, 1], [-B.c - 1.4 - g, cos, 1], [-B.q - 1 - g, B.qY + 1], [larga ? -B.q - g : -B.q + 1.4 - g, larga ? fim : -55], ...(larga ? [] : [[-(B.f ? 7.8 : 10.8) - g, fim + 2]]),
    [-(larga ? B.q - 1 : B.f ? 8 : 11) - g, fim, 1], [-(larga ? 2.2 : 3.2), fim, 1], [-(larga ? 1.6 : 2.6), Math.max(fim, -60)], [0, B.gan + 1, 1]];
  let s = `<path fill="${cor}" d="${lrSim(esq)}"/>`;
  s += `<path fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".6" d="M0 ${cos + 1}V${B.gan + 6}M${-B.c + 1} ${cos + 2}q2 7 6 8M${B.c - 1} ${cos + 2}q-2 7 -6 8"/>`;
  s += `<path fill="#000" opacity=".1" d="M${-B.q + 2} ${B.qY + 4}Q${-B.q + 6} ${(B.qY + fim) / 2} ${-(larga ? 4 : 5)} ${fim}L${-(larga ? 2.2 : 3.2)} ${fim}L-1.6 ${B.gan + 4}Z"/>`;
  if (o.cinto) s += `<rect x="${-B.c - 1.6}" y="${cos}" width="${2 * B.c + 3.2}" height="3.4" fill="${o.cinto}"/><rect x="-2.6" y="${cos - .3}" width="5.2" height="4" rx=".6" fill="none" stroke="#c9a24a" stroke-width="1"/>`;
  return s;
}
/* saia ou vestido do quadril para baixo: fim = barra; roda = quanto abre */
function lrSaia(B, cor, o = {}) {
  const fim = o.fim ?? -6, r = o.roda ?? 8, top = o.top ?? B.cY;
  const esq = [[0, top, 1], [-B.c - .8, top, 1], [-B.q - 1.6, B.qY + 3], [-B.q - r * .6, (B.qY + fim) / 2], [-B.q - r, fim, 1], [0, fim + 1.2]];
  let s = `<path fill="${cor}" d="${lrSim(esq)}"/>`;
  if (o.textura) s += `<path fill="${o.textura}" d="${lrSim(esq)}"/>`;
  s += `<path fill="none" stroke="#000" stroke-opacity=".14" stroke-width="1.4" d="M-6 ${B.qY + 6}Q-9 ${(B.qY + fim) / 2} ${-r - 4} ${fim}M5 ${B.qY + 8}Q7 ${(B.qY + fim) / 2} ${r} ${fim}M-1 ${B.qY + 10}L-1.6 ${fim}"/>`;
  (o.babados || []).forEach(y => { const t = (B.qY - y) / (B.qY - fim), w = B.q + 1.6 + (r - 1.6) * t; s += `<path fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".7" d="M${r1(-w)} ${y}Q0 ${y + 2.4} ${r1(w)} ${y}"/>`; });
  return s;
}
const lrCorrente = (B, cruz, cor = "#d8ad3f") => `<path fill="none" stroke="${cor}" stroke-width=".55" d="M${-(B.f ? 4.4 : 5.4)} ${B.oY - 2.6}Q0 ${B.bY + (cruz ? 8 : 4)} ${B.f ? 4.4 : 5.4} ${B.oY - 2.6}"/>` +
  (cruz ? `<path fill="${cor}" d="M-.45 ${B.bY + 6.6}h.9v4.4h-.9ZM-1.5 ${B.bY + 7.7}h3v.8h-3Z"/>` : "");
const lrPerolas = B => `<path fill="none" stroke="#f3eee2" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="0 1.35" d="M-5 ${B.oY - 2.2}Q0 ${B.bY - 1} 5 ${B.oY - 2.2}"/>`;
const lrPulseira = (B, l, pose) => { const [x, y] = pose ? [B.cint[2][0] * l, B.cint[2][1]] : [B.braco[2][0] * l, B.braco[2][1] + 1]; return `<ellipse cx="${r1(x)}" cy="${y}" rx="${pose ? 1.6 : 2.8}" ry="${pose ? 2.6 : .9}" fill="none" stroke="#e2bd5c" stroke-width=".7"/>`; };

/* ---------- o letreiro da IP Moda: placa branca com moldura de latão, o logo da palmeira e as letras douradas em relevo ----------
   Medidas e posições tiradas das fotos de frente, em pixels da foto dentro da placa branca. */
function lrIPLogo(fem, id) {
  const G = LR_G;
  const L = fem ? { vb: [30, 30, 1086, 254], cx: 158, cy: 156, r: 118, ip: [298, 231, 2.04], moda: [616, 168, 1.2, G.modaF], linha: [468, 232, .4, G.acesvar] }
    : { vb: [72, 26, 948, 240], cx: 192, cy: 145, r: 112, ip: [350, 235, 1.943], moda: [626, 155, .914, G.moda], linha: [536, 239, .457, G.aces] };
  const t = ([x, y, k]) => `translate(${x} ${y}) scale(${k})`, kp = (L.r - 3.5) / 93;
  const letras = `<path transform="${t(L.ip)}" d="${G.ip.d}"/><path transform="${t(L.moda)}" d="${L.moda[3].d}"/><path transform="${t(L.linha)}" d="${L.linha[3].d}"/>`;
  const marca = `<circle cx="${L.cx}" cy="${L.cy}" r="${L.r - 3.5}" fill="none" stroke-width="7"/><path transform="translate(${L.cx} ${L.cy}) scale(${kp.toFixed(3)})" d="${G.palma}"/>`;
  return `<svg class="ip-logo" viewBox="${L.vb.join(" ")}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <defs>${csLin(id + "Au", [[0, "#6f5322"], [.42, "#3f2c0f"], [.58, "#523c17"], [1, "#8c6b2e"]])}<filter id="${id}Sb" x="-5%" y="-10%" width="110%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <g filter="url(#${id}Sb)" opacity=".28" transform="translate(5 10)" fill="#4b3a26" stroke="#4b3a26">${marca}${letras}</g>
    <g transform="translate(1.6 3)" fill="#2f2310" stroke="#2f2310">${marca}${letras}</g>
    <g fill="url(#${id}Au)" stroke="url(#${id}Au)">${marca}${letras}</g>
    <g fill="none" stroke="#e3c46f" stroke-opacity=".42" stroke-width=".9">${marca.replace('stroke-width="7"', 'stroke-width="1"')}${letras}</g></svg>`;
}
/* a placa redonda luminosa de bandeira (palmeira, IP MODA e a linha de baixo), dos dois lados */
function lrIPDisco(fem) {
  const G = LR_G, linha = fem ? `<path transform="translate(4 7.6) scale(.0215)" d="${G.acesvar.d}"/>` : `<path transform="translate(4.4 7.8) scale(.034)" d="${G.aces.d}"/>`;
  return `<svg viewBox="-50 -50 100 100" focusable="false"><circle r="49" fill="#b8923f"/><circle r="46.4" fill="#e8d08a"/><circle r="45" fill="#fdfcf8" class="lr-disco-face"/>
    <g fill="#5e461b"><circle cx="-28.5" cy="0" r="10.4" fill="none" stroke="#5e461b" stroke-width="1"/><path transform="translate(-28.5 0) scale(.105)" d="${G.palma}"/>
    <path transform="translate(-16 7) scale(.19)" d="${G.ip.d}"/><path transform="translate(4 0) scale(.093)" d="${G.moda.d}"/>${linha}</g></svg>`;
}
function lrIPLetreiro(fem, id) {
  return `<div class="lr-letreiro ip-letreiro" aria-hidden="true"><span class="lr-haste e"></span><span class="lr-haste d"></span>
      <span class="ip-placa">${lrIPLogo(fem, id)}</span></div>
    <span class="lr-luz-placa" aria-hidden="true"></span>`;
}
/* tapete BEM-VINDO na frente da porta (no chão, em perspectiva), com a grega dourada */
function lrTapete(x0, x1) {
  const z0 = -14, z1 = -62, p = (x, z) => fhXY(x, 0, z), m = (a, t) => a + (x1 - x0) * t;
  let s = `<path fill="#2b2a27" d="M${p(x0, z0)}L${p(x1, z0)}L${p(x1, z1)}L${p(x0, z1)}Z"/>`;
  s += `<path fill="none" stroke="#a88a4a" stroke-width="1.1" stroke-dasharray="2.4 1.2" d="M${p(m(x0, .04), z0 - 3)}L${p(m(x0, .96), z0 - 3)}L${p(m(x0, .96), z1 + 3)}L${p(m(x0, .04), z1 + 3)}Z"/>`;
  const [cx, cy] = fhPt((x0 + x1) / 2, 0, (z0 + z1) / 2), k = fhK((z0 + z1) / 2), w = (x1 - x0) * .5 * k;
  s += `<path fill="#c7a55c" transform="translate(${r1(cx - w / 2)} ${r1(cy + 3)}) scale(${(w / LR_G.bem.w).toFixed(4)} ${(w / LR_G.bem.w * .55).toFixed(4)})" d="${LR_G.bem.d}"/>`;
  return s;
}

/* ---------- peças comuns dos interiores ---------- */
/* sala em perspectiva: teto, paredes, piso com juntas (cores por parâmetro) */
function lrSala(R, o) {
  const { XL, XR, T, ZF } = o;
  let s = `<path fill="${o.teto}" d="${fhQ([[XL, T, 0], [XR, T, 0], [XR, T, ZF], [XL, T, ZF]])}"/>`;
  s += `<path fill="${o.parE}" d="${fhQ([[XL, 0, 0], [XL, T, 0], [XL, T, ZF], [XL, 0, ZF]])}"/>`;
  s += `<path fill="${o.parD}" d="${fhQ([[XR, 0, 0], [XR, T, 0], [XR, T, ZF], [XR, 0, ZF]])}"/>`;
  s += `<path fill="${o.fundo}" d="${fhQ([[XL, 0, ZF], [XL, T, ZF], [XR, T, ZF], [XR, 0, ZF]])}"/>`;
  s += `<path fill="${o.piso}" d="${fhQ([[XL, 0, 0], [XR, 0, 0], [XR, 0, ZF], [XL, 0, ZF]])}"/>`;
  if (o.junta) {
    let j = ""; for (let x = Math.ceil(XL / o.junta) * o.junta; x <= XR; x += o.junta) j += `M${fhXY(x, 0, 0)}L${fhXY(x, 0, ZF)}`;
    for (let z = o.junta; z < ZF; z += o.junta) j += `M${fhXY(XL, 0, z)}L${fhXY(XR, 0, z)}`;
    s += `<path d="${j}" stroke="${o.cJunta}" stroke-width=".7" fill="none"/>`;
  }
  // sombra suave nos cantos do fundo (dá volume à sala)
  s += `<path fill="#000" opacity=".08" d="${fhQ([[XL, 0, 0], [XL, T, 0], [XL, T, ZF], [XL, 0, ZF]])}"/>`;
  return s;
}
/* varal de luzinhas (pisca-pisca) numa linha da sala: um path pontilhado só, e o brilho à noite por baixo */
function lrPisca(pts, cor = "#ffe2a0") {
  const d = "M" + pts.map(p => fhXY(...p)).join("L");
  return `<path d="${d}" fill="none" stroke="#5c5a50" stroke-width=".35" opacity=".7"/><path class="lr-luz" d="${d}" fill="none" stroke="${cor}" stroke-opacity=".35" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0 6.5"/><path d="${d}" fill="none" stroke="#fff6d6" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="0 6.5"/>`;
}
/* cortina de luzinhas (cascatas curtas, como as do Play Kids e da IP) numa parede: x fixo (lateral) ou z fixo (fundo) */
function lrCascata(R, a, b, y, lado) {
  let fios = "";
  for (let t = 0; t <= 1.0001; t += 1 / Math.max(4, Math.round(Math.abs(b - a) / 13))) {
    const v = a + (b - a) * t, L = [10, 22, 16, 30][Math.floor(R() * 4)];
    const p1 = lado.x !== undefined ? [lado.x, y, v] : [v, y, lado.z], p2 = lado.x !== undefined ? [lado.x, y - L, v] : [v, y - L, lado.z];
    fios += `M${fhXY(...p1)}L${fhXY(...p2)}`;
  }
  const lin = lado.x !== undefined ? `M${fhXY(lado.x, y, a)}L${fhXY(lado.x, y, b)}` : `M${fhXY(a, y, lado.z)}L${fhXY(b, y, lado.z)}`;
  return `<path d="${lin}${fios}" fill="none" stroke="#6b6a62" stroke-width=".3" opacity=".6"/><path class="lr-luz" d="${fios}" fill="none" stroke="#ffe3a6" stroke-opacity=".3" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0 4"/><path d="${fios}" fill="none" stroke="#fff4d2" stroke-width="1" stroke-linecap="round" stroke-dasharray="0 4"/>`;
}
/* ar-condicionado split de frente */
const lrAr = (w = 80) => `<rect x="${-w / 2}" y="-28" width="${w}" height="28" rx="3" fill="#f4f4f1"/><rect x="${-w / 2}" y="-6" width="${w}" height="6" rx="2" fill="#dedfdb"/><path d="M${-w / 2 + 4} -3H${w / 2 - 4}" stroke="#b9bab5" stroke-width=".8"/><circle cx="${w / 2 - 8}" cy="-20" r="1" fill="#7bd0ff" class="lr-luz"/>`;
/* câmera de segurança pequena (domo branco) */
const lrDomo = () => `<rect x="-5" y="-14" width="10" height="3" fill="#ececea"/><path fill="#f6f6f3" d="M-7 -11a7 7 0 0 0 14 0Z"/><circle cy="-6.5" r="2.4" fill="#1d1e20"/>`;
/* logo redondo luminoso da IP na parede do fundo (mesmo desenho da placa de bandeira) */
const lrIPRedondo = (r, fem) => `<circle r="${r + 4}" fill="#fff3d6" opacity=".35" class="lr-luz"/><circle r="${r}" fill="#262321"/><g transform="scale(${(r * .94 / 50).toFixed(3)})">${lrIPDisco(fem).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>`;
/* pilha de roupa dobrada, de frente (x0 = esquerda, y = base) */
function lrPilha(R, x0, y, w, n, cores) {
  let s = "";
  for (let i = 0; i < n; i++) { const h = 3.2 + R() * 1.4, c = cores[Math.floor(R() * cores.length)], d = (R() - .5) * 1.6;
    s += `<rect x="${r1(x0 + d)}" y="${r1(y - h)}" width="${w}" height="${r1(h)}" rx="1" fill="${c}"/><path d="M${r1(x0 + d + 1)} ${r1(y - h * .45)}h${w - 2}" stroke="#000" stroke-opacity=".18" stroke-width=".5"/>`; y -= h; }
  return s;
}
/* camisa pendurada no cabide, de frente (largura w, comprimento h), opcional xadrez */
function lrCabide(x, y, w, h, cor, xadrez) {
  let s = `<path fill="none" stroke="#8a8478" stroke-width=".7" d="M${x} ${y - 4}q0 -3 2 -3M${x - w * .42} ${y + 2}L${x} ${y - 2}L${x + w * .42} ${y + 2}"/>`;
  s += `<path fill="${cor}" d="M${x - w * .45} ${y + 1}L${x - w * .62} ${y + 16}L${x - w * .5} ${y + 18}L${x - w * .5} ${y + h}L${x + w * .5} ${y + h}L${x + w * .5} ${y + 18}L${x + w * .62} ${y + 16}L${x + w * .45} ${y + 1}Q${x} ${y + 5} ${x - w * .45} ${y + 1}Z"/>`;
  if (xadrez) s += `<path fill="none" stroke="${xadrez}" stroke-width="1.1" opacity=".55" d="${[.25, .5, .75].map(t => `M${r1(x - w * .5 + w * t)} ${y + 3}V${y + h}`).join("")}${[.3, .55, .8].map(t => `M${x - w * .5} ${r1(y + h * t)}H${x + w * .5}`).join("")}"/>`;
  return s + `<path d="M${x} ${y + 3}V${y + h}" stroke="#000" stroke-opacity=".15" stroke-width=".6"/>`;
}

/* ===================== IP Moda masculina (loja 19) =====================
   Fachada (foto de frente): poste esquerdo de -219 a -178 cm, vidro da vitrine de -178 a 49, poste do meio de 49 a 72,
   porta de 72 a 184, poste direito de 184 a 219. A vitrine tem o tablado de madeira clara com três manequins (polo
   preta, polo de tricô branca com calça cáqui e cinto, camiseta azul-marinho) e o manequim infantil de chapéu,
   regata azul e bermuda estampada; na frente do tablado, óculos de sol, perfumes, relógios e copos térmicos.
   Pela porta: o expositor de chinelos com rodinhas, a arara de cano de cobre com as calças cinza, a vitrine de vidro
   das correntes com os bonés em cima, o balcão e o logo redondo aceso na parede. */
const IPM = { XL: -205, XR: 205, T: 282, ZF: 330 };
function ipmSala() {
  const R = rnd(1919), { XL, XR, T, ZF } = IPM;
  let defs = csLin("ipmOak", [[0, "#c4955c"], [1, "#d9b07a"]], false) + csLin("ipmTeto", [[0, "#e9e5dd"], [1, "#f7f5f0"]]) + csHalo("ipmHalo", "#fff3d8", .85) + lrPele("ipmS");
  let s = lrSala(R, { XL, XR, T, ZF, teto: "url(#ipmTeto)", parE: "url(#ipmOak)", parD: "#e9e0cc", fundo: "#ede4d1", piso: "#cfd0cb", junta: 60, cJunta: "#b9bab4" });
  // fundo: lado esquerdo todo em painel de madeira clara com prateleiras de roupa dobrada e a arara de camisas
  s += `<path fill="#cf9f66" d="${fhQ([[XL, 0, ZF - 1], [XL, T, ZF - 1], [40, T, ZF - 1], [40, 0, ZF - 1]])}"/>`;
  const kf = fhK(ZF - 2), cores = ["#26324f", "#f1efe8", "#8c1f2a", "#3d6b45", "#9aa0a6", "#d9c7a3", "#1f1f22", "#4e7fb5", "#c9b38a"];
  let pr = "";
  [[30, 70], [70, 110]].forEach(([y0, y1]) => { // prateleiras baixas com pilhas
    pr += `<path fill="#b78550" d="${fhQ([[XL + 4, y0 - 3, ZF - 2], [XL + 4, y0, ZF - 2], [38, y0, ZF - 2], [38, y0 - 3, ZF - 2]])}"/>`;
    let g = ""; for (let x = XL + 10; x < 30; x += 30) g += lrPilha(R, x, 0, 24, 5 + Math.floor(R() * 3), cores);
    pr += lrG(0, ZF - 6, `<g transform="translate(0 ${-y0})">${g}</g>`);
  });
  let cam = ""; [["#7f8fa3", "#c0392b"], ["#e8e4da"], ["#2f4f7f", "#d9d2c0"], ["#9b2433"], ["#a7adb3"], ["#36513b", "#c8b26e"], ["#f2f0ea"], ["#58667a"]].forEach(([c, x], i) => cam += lrCabide(XL + 30 + i * 21, -232, 26, 68, c, x));
  pr += lrG(0, ZF - 20, `<path d="M${XL + 18} -236H${XL + 210}" stroke="#7a6a52" stroke-width="1.6"/>${cam}`);
  s += pr;
  // fundo, lado direito: creme, com o ar-condicionado, a câmera, o logo redondo aceso e o pisca-pisca
  s += lrG(96, ZF - 1, `<g transform="translate(0 -232)">${lrAr(78)}</g><g transform="translate(58 -222)">${lrDomo()}</g><g transform="translate(160 -168)">${lrIPRedondo(22, 0)}</g>`);
  s += lrPisca([[XL, 214, 40], [XL, 210, ZF], [-60, 212, ZF], [40, 214, ZF], [XR, 210, ZF], [XR, 214, 40]]);
  // vitrine de vidro das correntes, com bustos pretos, e os bonés em cima
  const vit = (() => {
    let g = `<rect x="-30" y="-182" width="60" height="182" fill="#20272c" opacity=".9"/><rect x="-28" y="-180" width="56" height="178" fill="#9fb4bf" opacity=".35"/>`;
    [-150, -112, -74, -36].forEach((y, i) => { g += `<rect x="-28" y="${y}" width="56" height="1.6" fill="#e9eef0" opacity=".8"/>`;
      for (let j = 0; j < 3; j++) { const x = -20 + j * 20; g += `<path fill="#141414" d="M${x - 5} ${y}L${x - 4} ${y - 14}Q${x} ${y - 19} ${x + 4} ${y - 14}L${x + 5} ${y}Z"/><path fill="none" stroke="#e2b74e" stroke-width=".7" d="M${x - 3} ${y - 15}Q${x} ${y - 5 - (i % 2) * 3} ${x + 3} ${y - 15}"/>`; } });
    [["#1c1c1c", -18], ["#7a1d27", 0], ["#e9e6df", 18]].forEach(([c, x]) => g += `<path fill="${c}" d="M${x - 9} -182Q${x - 9} -196 ${x} -196Q${x + 9} -196 ${x + 9} -182Z"/><path fill="${c}" opacity=".85" d="M${x - 9} -182h22v2.4h-22Z"/>`);
    return g + `<rect x="-30" y="-182" width="60" height="182" fill="none" stroke="#c9cdcf" stroke-width="1.2"/>`;
  })();
  s += lrG(70, ZF - 40, vit);
  // balcão de madeira clara e a maquininha de cartão
  s += `<path fill="#d6ab72" d="${fhQ([[112, 98, 255], [200, 98, 255], [200, 98, 300], [112, 98, 300]])}"/>`;
  s += `<path fill="url(#ipmOak)" d="${fhQ([[112, 0, 255], [112, 96, 255], [200, 96, 255], [200, 0, 255]])}"/><path fill="none" stroke="#a5743f" stroke-width=".8" d="M${fhXY(112, 50, 255)}L${fhXY(200, 50, 255)}"/>`;
  s += lrG(150, 262, `<rect x="-5" y="-110" width="10" height="13" rx="1.5" fill="#26292c"/><rect x="-3.6" y="-108" width="7.2" height="5" fill="#9fc1e8" class="lr-luz"/>`);
  // painel de LED no teto e spots
  let luz = "";
  [[-60, 140], [90, 150], [-60, 260], [90, 260]].forEach(([x, z]) => { luz += `<path fill="#fbfbf8" d="${fhQ([[x - 25, T - .5, z - 25], [x + 25, T - .5, z - 25], [x + 25, T - .5, z + 25], [x - 25, T - .5, z + 25]])}"/>`;
    const [a, b] = fhPt(x, T - 2, z), k = fhK(z); luz += `<ellipse class="lr-luz" cx="${r1(a)}" cy="${r1(b + 6 * k)}" rx="${r1(46 * k)}" ry="${r1(18 * k)}" fill="url(#ipmHalo)"/>`; });
  s += luz;
  // parede lateral direita: pisca-pisca e reflexo de luz no piso
  s += `<path class="lr-luz" fill="#fff5dc" opacity=".25" d="${fhQ([[-120, 0, 120], [180, 0, 120], [180, 0, 300], [-120, 0, 300]])}"/>`;
  return fhSvg(s, defs);
}
function ipmMeio() {
  const R = rnd(1920);
  let defs = csLin("ipmOak2", [[0, "#d7ac74"], [1, "#b98a52"]]) + `<pattern id="ipmArame" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4M0 0V4" stroke="#c9ccce" stroke-width=".5"/></pattern>`;
  let s = "";
  // móvel de madeira atrás dos manequins, com pilhas de camisetas e a mochila vermelha
  const cores = ["#1f2b48", "#f1efe8", "#a5263a", "#2f6b4a", "#9aa0a6", "#232326", "#4e7fb5", "#e3d3b0"];
  let m = `<rect x="-75" y="-88" width="150" height="88" fill="url(#ipmOak2)"/><rect x="-77" y="-91" width="154" height="4" fill="#e2bd88"/><path d="M-73 -44H73M-25 -86V0M25 -86V0" stroke="#9b6c3a" stroke-width=".7" fill="none"/>`;
  for (let x = -70; x < 40; x += 26) m += lrPilha(R, x, -91, 22, 4 + Math.floor(R() * 3), cores);
  m += `<path fill="#c22f3c" d="M44 -91V-118Q44 -128 56 -128Q68 -128 68 -118V-91Z"/><path fill="#a1222f" d="M47 -91V-106Q56 -110 65 -106V-91Z"/><path fill="none" stroke="#7e1a24" stroke-width="1.4" d="M50 -126Q56 -136 62 -126"/>`;
  s += lrG(-58, 165, m);
  // cesto aramado com roupa dobrada
  let c = `<rect x="-24" y="-52" width="48" height="52" fill="url(#ipmArame)"/><rect x="-24" y="-52" width="48" height="52" fill="none" stroke="#b9bcbe" stroke-width="1"/>`;
  c += lrPilha(R, -20, -20, 18, 6, ["#c53b4b", "#ff8c3a", "#e7e1d3", "#3f73b3", "#6a7d4e"]) + lrPilha(R, 2, -20, 18, 6, ["#f0eee8", "#8aa6c8", "#e0a94a", "#222"]);
  s += lrG(-150, 118, c);
  // mesinha com camisetas verdes dobradas (atrás do poste do meio)
  let t = `<rect x="-28" y="-76" width="56" height="76" fill="url(#ipmOak2)"/><rect x="-30" y="-79" width="60" height="4" fill="#e2bd88"/>`;
  t += lrPilha(R, -26, -79, 24, 5, ["#2f5a3a", "#3a6a45", "#294f33"]) + lrPilha(R, 2, -79, 24, 4, ["#2f5a3a", "#3a6a45", "#294f33"]);
  s += lrG(88, 170, t);
  return fhSvg(s, defs);
}
function ipmFrente() {
  const R = rnd(1921), id = "ipmV";
  let defs = lrPele(id) + csLin("ipmTab", [[0, "#d9b27c"], [1, "#b88a54"]]) +
    `<pattern id="ipmTrico" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 0L2.5 3L5 0M0 6L2.5 3L5 6" fill="none" stroke="#c9c4b8" stroke-width=".55"/></pattern>` +
    `<pattern id="ipmEst" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#2f78c4"/><circle cx="2" cy="2" r="1.2" fill="#f6d34a"/><circle cx="6" cy="6" r="1.1" fill="#ff8a5c"/><path d="M5 1.5l1.5 1" stroke="#1d3f7a" stroke-width=".6"/></pattern>`;
  let s = "";
  // tablado de madeira clara (tampo e frente)
  const H = 46, zf = 10, zt = 88, X0 = -178, X1 = 49;
  s += `<path fill="#e4c08a" d="${fhQ([[X0, H, zf], [X1, H, zf], [X1, H, zt], [X0, H, zt]])}"/>`;
  s += `<path fill="url(#ipmTab)" d="${fhQ([[X0, 0, zf], [X0, H, zf], [X1, H, zf], [X1, 0, zf]])}"/><path fill="none" stroke="#f0d3a6" stroke-width="1" d="M${fhXY(X0, H, zf)}L${fhXY(X1, H, zf)}"/>`;
  // manequins em pé no tablado
  const noTablado = (x, z, corpo) => lrG(x, z, `<g transform="translate(0 ${-H})">${corpo}</g>`);
  s += noTablado(-128, 50, lrManequim(id, { roupa: B => lrCalca(B, "#1e1e21") + lrBlusa(B, "#19191b", { gola: "polo", manga: 1, gola2: "#232325" }), sobre: B => lrCorrente(B, 0) }));
  s += noTablado(-72, 56, lrManequim(id, { roupa: B => lrCalca(B, "#c9b38c", { cinto: "#5a3a22" }) + lrBlusa(B, "#ecebe5", { gola: "polo", manga: 1, fim: B.cY + 2, textura: "url(#ipmTrico)" }), sobre: B => lrCorrente(B, 1) }));
  s += noTablado(-17, 50, lrManequim(id, { roupa: B => lrCalca(B, "#c6b089") + lrBlusa(B, "#1d2a4a", { gola: "o", manga: 1, folga: 1.5 }), sobre: B => lrCorrente(B, 1) + lrPulseira(B, -1) }));
  s += noTablado(26, 40, lrManequim(id, { c: 1, roupa: B => lrCalca(B, "url(#ipmEst)", { fim: -56, folga: 1.6 }) + lrBlusa(B, "#2350a8", { gola: "o", manga: 0, folga: 1 }) +
      `<g fill="#f6d34a"><rect x="-8" y="-128" width="16" height="2.4"/><rect x="-6" y="-123" width="5" height="5" fill="#e9eef8"/><rect x="1" y="-123" width="6" height="5" fill="#ff8a5c"/></g>`,
    sobre: B => `<path fill="#8a8858" d="M-13 -180Q-12 -196 0 -196Q12 -196 13 -180Z"/><path fill="#75734a" d="M-19 -179Q0 -184 19 -179L17 -175Q0 -179 -17 -175Z"/>` }));
  // na frente do tablado: óculos de sol, perfumes, relógios e copos térmicos
  let a = "";
  [-160, -140, -96, -78, -46, -28].forEach((x, i) => a += `<g transform="translate(${x} ${-H})"><path fill="#121314" d="M-7 -3.6h5.6v3.2q-2.8 2.4 -5.6 0ZM1.4 -3.6h5.6v3.2q-2.8 2.4 -5.6 0Z"/><path d="M-1.4 -3h2.8" stroke="#121314" stroke-width=".8"/>${i % 2 ? `<path d="M-6 -3.2h3" stroke="#c9a24a" stroke-width=".4"/>` : ""}</g>`);
  [[-118, "#151515", "#c9a24a"], [-58, "#24252a", "#d6c08a"], [-4, "#efe9dd", "#b8913f"]].forEach(([x, c, d]) => a += `<g transform="translate(${x} ${-H})"><rect x="-6" y="-15" width="12" height="15" fill="${c}"/><rect x="-6" y="-15" width="12" height="2" fill="${d}"/><rect x="-2.5" y="-10" width="5" height="5" fill="${d}" opacity=".7"/></g>`);
  [[10, "#f4f1ea"], [17, "#f4f1ea"]].forEach(([x, c]) => a += `<g transform="translate(${x} ${-H})"><rect x="-3.4" y="-7" width="6.8" height="7" fill="${c}"/><circle cy="-3.8" r="2" fill="none" stroke="#c9a24a" stroke-width=".8"/></g>`);
  [[34, -H], [42, -H]].forEach(([x, y]) => a += `<g transform="translate(${x} ${y})"><path fill="#1b1c1e" d="M-3.6 0L-4.2 -15H4.2L3.6 0Z"/><rect x="-4.4" y="-16.4" width="8.8" height="1.6" fill="#3a3b3e"/><path d="M-2 -10h4" stroke="#c9a24a" stroke-width=".5"/></g>`);
  s += lrG(0, 18, a);
  // expositor de chinelos com rodinhas (logo atrás da porta) e a arara de cobre com calças cinza
  let e = `<rect x="-29" y="-136" width="58" height="122" fill="#f1f1ee"/><path d="M-29 -136h58" stroke="#d6d6d2" stroke-width="2"/>`;
  for (let y = -128; y < -16; y += 6) e += `<path d="M-27 ${y}H27" stroke="#dcdcd8" stroke-width=".6"/>`;
  e += `<rect x="-31" y="-16" width="62" height="5" fill="#d9dad6"/><circle cx="-24" cy="-6" r="4.6" fill="#2a2a2c"/><circle cx="24" cy="-6" r="4.6" fill="#2a2a2c"/>`;
  const par = (x, y, sola, tira) => `<g transform="translate(${x} ${y})"><path fill="${sola}" d="M-8 0Q-9.4 -14 -5.4 -26Q-2 -29 -.6 -25Q.4 -12 -1 0Z"/><path fill="${sola}" d="M8 0Q9.4 -14 5.4 -26Q2 -29 .6 -25Q-.4 -12 1 0Z" opacity=".92"/><path fill="none" stroke="${tira}" stroke-width="1.6" d="M-8.4 -14Q-5 -24 -2 -14M8.4 -14Q5 -24 2 -14"/></g>`;
  [[-18, -98, "#1f5a3a", "#f2f2f2"], [0, -98, "#f3f1ea", "#cfcac0"], [18, -98, "#26211d", "#e2b74e"], [-18, -66, "#a9b6d8", "#f2a3c4"], [0, -66, "#f7c9d8", "#e9e5ef"], [18, -66, "#f2d14b", "#1f1f1f"], [-18, -34, "#f07a2c", "#d38a3a"], [0, -34, "#8aa9d6", "#ffffff"], [18, -34, "#efe7d6", "#2b2b2b"]]
    .forEach(([x, y, a1, b1]) => e += par(x, y, a1, b1));
  e += `<rect x="-26" y="-132" width="13" height="18" fill="#2a2d33"/><rect x="-24" y="-128" width="9" height="8" fill="#e0b7a0"/><rect x="-10" y="-131" width="12" height="16" fill="#e8ecf2"/><circle cx="14" cy="-124" r="6" fill="#1d1d1f"/><circle cx="14" cy="-124" r="3.2" fill="#d9d9d9"/>`;
  s += lrG(150, 62, e);
  let cal = `<path d="M-30 -238H30" stroke="#b5703a" stroke-width="2.6"/><circle cx="30" cy="-238" r="3" fill="#9a5c2c"/><path d="M-30 -238V-226" stroke="#b5703a" stroke-width="2.2"/>`;
  [-20, -8, 4, 16].forEach((x, i) => { const c = ["#a7a9a5", "#b4b6b2", "#989a97", "#aeb0ac"][i];
    cal += `<path fill="none" stroke="#5d5d5d" stroke-width=".6" d="M${x} -238V-233"/><path fill="${c}" d="M${x - 12} -232H${x + 12}L${x + 10} -140H${x + 1.2}L${x} -196L${x - 1.2} -140H${x - 10}Z"/><path d="M${x} -229V-200" stroke="#000" stroke-opacity=".15" stroke-width=".5"/><rect x="${x + 5}" y="-222" width="3.4" height="6" fill="#f4efe2"/>`; });
  s += lrG(158, 92, cal);
  return fhSvg(s, defs);
}
/* fachada fixa: perfis do vidro, reflexos e soleira de granito da porta */
function lrFachada(o) {
  const Y = y => -y;
  let ref = "", s = "";
  o.vidros.forEach(([a, b, semPerfil]) => {
    const w = b - a;
    ref += `<path d="M${a + w * .06} ${Y(6)}L${a + w * .24} ${Y(6)}L${a + w * .42} ${Y(268)}L${a + w * .24} ${Y(268)}Z"/><path d="M${a + w * .6} ${Y(6)}L${a + w * .65} ${Y(6)}L${a + w * .83} ${Y(268)}L${a + w * .78} ${Y(268)}Z"/>`;
    if (!semPerfil) s += `<rect x="${a}" y="${Y(5)}" width="${w}" height="5" fill="#141516"/><rect x="${a}" y="${Y(268)}" width="${w}" height="3.4" fill="#141516"/>`;
  });
  o.portas.forEach(([a, b]) => s += `<rect x="${a}" y="${Y(3)}" width="${b - a}" height="3" fill="#1a1b1c"/><rect x="${a}" y="${Y(3)}" width="${b - a}" height=".8" fill="#55585b"/>`);
  if (o.extra) s += o.extra;
  return `<svg class="lr-fachada" viewBox="-420 -292 840 306" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><g class="lr-ceu">${o.vidros.map(([a, b]) => `<rect x="${a}" y="-268" width="${b - a}" height="110" fill="url(#${o.id}Ceu)"/>`).join("")}</g><defs><linearGradient id="${o.id}Ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="lr-ceu-a"/><stop offset="1" class="lr-ceu-b"/></linearGradient></defs><g class="lr-reflexo" fill="#fff">${ref}</g>${s}</svg>`;
}
const lrCalcadaSvg = corpo => `<svg class="lr-calcada" viewBox="-420 -292 840 324" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${corpo}</svg>`;
/* banco branco de ferro fundido com o encosto de corações, na frente da vitrine */
function ipmBanco() {
  let s = `<g fill="none" stroke="#f4f2ee" stroke-linecap="round">`;
  s += `<path stroke-width="3.6" d="M-58 -46Q-62 -70 -52 -84M58 -46Q62 -70 52 -84M-52 -84Q0 -96 52 -84"/>`;
  let cor = ""; for (let x = -46; x <= 46; x += 11.5) cor += `M${x} -50Q${x - 5} -58 ${x - 3} -66Q${x} -71 ${x} -64Q${x} -71 ${x + 3} -66Q${x + 5} -58 ${x} -50Z`;
  s += `<path stroke-width="1.8" d="${cor}"/><path stroke-width="1.6" d="${[-40, -17, 6, 29].map(x => `M${x} -68q5 -14 12 0`).join("")}"/>`;
  s += `<path stroke-width="4" d="M-64 -44H64M-60 -38.6H60"/><path stroke-width="1.8" d="${Array.from({ length: 12 }, (_, i) => `M${-58 + i * 10.5} -43l5 3l5 -3`).join("")}"/>`;
  s += `<path stroke-width="3.6" d="M-55 -38Q-60 -18 -66 0M55 -38Q60 -18 66 0M-44 -38Q-46 -16 -42 -4M44 -38Q46 -16 42 -4"/><path stroke-width="2.6" d="M-66 -46Q-74 -46 -72 -56M66 -46Q74 -46 72 -56"/></g>`;
  return s + `<ellipse cx="0" cy="1" rx="70" ry="4" fill="#000" opacity=".18"/>`;
}

/* ===================== Espaço Play Kids (loja 21) =====================
   Fachada (foto de frente): vidro de -171 a 24 cm, poste do meio de 24 a 46, porta de vidro de 46 a 165 (fechada, com o
   puxador duplo de inox), poste direito de 165 a 212 com a plaquinha 21. Por dentro (fotos pela vitrine e pela porta):
   paredes azul-lavanda, telha vã com caibros de madeira, cortinas de luzinhas, o globo de luz colorida perto da porta,
   tapete de EVA colorido, a piscina de bolinhas com toldo listrado e escorregador amarelo, a cama elástica com rede
   preta ao fundo, o cercadinho com a porta de ursinho, os cavalinhos de pular, a poltrona vermelha, a coluna de bolas
   na rede e a estante com baldinhos, caixas de brinquedo e bonés. Na calçada, os três jipinhos elétricos. */
const PK = { XL: -200, XR: 200, T: 300, ZF: 520 };
function pkSala() {
  const R = rnd(2121), { XL, XR, T, ZF } = PK;
  let defs = csLin("pkPar", [[0, "#a6b6e6"], [1, "#b9c6ee"]], false) + csLin("pkParD", [[0, "#b7c4ec"], [1, "#a3b3e3"]], false) + csLin("pkFundo", [[0, "#aebde9"], [.7, "#a1b2e2"], [1, "#8d9fd3"]]) + csHalo("pkHalo", "#fff2d4", .8);
  let s = lrSala(R, { XL, XR, T, ZF, teto: "#6b4a35", parE: "url(#pkPar)", parD: "url(#pkParD)", fundo: "url(#pkFundo)", piso: "#7da6d6" });
  // telha vã: telhas e caibros de madeira correndo para o fundo, ripas atravessadas
  let cai = "", rip = "";
  for (let x = XL + 20; x < XR; x += 55) cai += `<path fill="#3f2a1e" d="${fhQ([[x - 4, T - 1, 30], [x + 4, T - 1, 30], [x + 4, T - 1, ZF], [x - 4, T - 1, ZF]])}"/>`;
  for (let z = 40; z < ZF; z += 26) rip += `M${fhXY(XL, T - .5, z)}L${fhXY(XR, T - .5, z)}`;
  s += `<path d="${rip}" stroke="#9a6a44" stroke-width="1.1" opacity=".8"/>${cai}`;
  // tapete de EVA: quadrados de 50 cm em cores alternadas
  const EVA = ["#4f8fd8", "#5fb85a", "#f2c94c", "#e2574c", "#8b96a3", "#8fd0f0", "#f1ede2", "#3d6fb8", "#9fd36a"];
  let eva = "";
  for (let z = 0; z < ZF; z += 50) for (let x = XL; x < XR; x += 50) eva += `<path fill="${EVA[Math.floor(R() * EVA.length)]}" d="${fhQ([[x, 0, z], [x + 50, 0, z], [x + 50, 0, z + 50], [x, 0, z + 50]])}"/>`;
  s += eva + `<path fill="#000" opacity=".1" d="${fhQ([[XL, 0, 0], [XR, 0, 0], [XR, 0, ZF], [XL, 0, ZF]])}"/>`;
  // porta de madeira e ar-condicionado no fundo
  s += lrG(-60, ZF - 1, `<rect x="-38" y="-210" width="76" height="210" fill="#5a3b26"/><rect x="-34" y="-206" width="68" height="206" fill="#6e4a30"/><circle cx="26" cy="-104" r="2.4" fill="#c9b58a"/>`);
  s += lrG(40, ZF - 1, `<g transform="translate(0 -236)">${lrAr(86)}</g>`);
  // cortinas de luzinhas nas três paredes e o pendente de palha com os spots
  s += lrCascata(R, 20, ZF, 250, { x: XL }) + lrCascata(R, XL, XR, 252, { z: ZF }) + lrCascata(R, ZF, 20, 250, { x: XR });
  const [px, py] = fhPt(-10, T, 220), kp = fhK(220);
  s += `<path d="M${r1(px)} ${r1(py)}V${r1(py + 24 * kp)}" stroke="#3a2c22" stroke-width="${r1(.8 * kp)}"/><ellipse class="lr-luz" cx="${r1(px)}" cy="${r1(py + 40 * kp)}" rx="${r1(70 * kp)}" ry="${r1(34 * kp)}" fill="url(#pkHalo)"/><path fill="#d79a4a" d="M${r1(px - 18 * kp)} ${r1(py + 34 * kp)}Q${r1(px)} ${r1(py + 14 * kp)} ${r1(px + 18 * kp)} ${r1(py + 34 * kp)}Z"/><path fill="none" stroke="#9c6526" stroke-width="${r1(.6 * kp)}" d="M${r1(px - 12 * kp)} ${r1(py + 31 * kp)}L${r1(px - 4 * kp)} ${r1(py + 22 * kp)}M${r1(px + 12 * kp)} ${r1(py + 31 * kp)}L${r1(px + 4 * kp)} ${r1(py + 22 * kp)}"/>`;
  [[-110, 140], [100, 160], [-90, 380], [110, 360]].forEach(([x, z]) => { const [a, b] = fhPt(x, T - 1, z), k = fhK(z); s += `<ellipse cx="${r1(a)}" cy="${r1(b)}" rx="${r1(6 * k)}" ry="${r1(2.4 * k)}" fill="#fffbe9"/>`; });
  // as bolinhas de luz do globo colorido espalhadas pelas paredes (aparecem mais à noite)
  let pt = ""; const CL = ["#ff5a7a", "#59d1ff", "#7cff8a", "#ffd65a", "#c779ff"];
  for (let i = 0; i < 46; i++) { const lado = R(), y = 60 + R() * 170, c = CL[i % 5];
    const p = lado < .35 ? fhPt(XL, y, 40 + R() * 420) : lado < .7 ? fhPt(XR, y, 40 + R() * 420) : fhPt(XL + R() * (XR - XL), y, ZF);
    pt += `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(1.1 + R() * 1.3)}" fill="${c}"/>`; }
  s += `<g class="lr-luz pk-pontos">${pt}</g>`;
  // cama elástica no fundo: rede preta, postes coloridos com espuma, o aro e a escadinha
  let cama = `<rect x="-76" y="-232" width="152" height="156" fill="url(#pkRede)"/><path fill="#1c1c1f" opacity=".55" d="M-76 -232Q0 -244 76 -232V-226Q0 -238 -76 -226Z"/>`;
  [[-74, "#e2453b"], [-26, "#2f6fd0"], [26, "#f2c230"], [74, "#e2453b"]].forEach(([x, c]) => cama += `<rect x="${x - 2.6}" y="-238" width="5.2" height="166" rx="2.6" fill="${c}"/>`);
  cama += `<path d="M-74 -236Q-50 -262 -26 -236M26 -236Q50 -262 74 -236" fill="none" stroke="#2f6fd0" stroke-width="3"/>`;
  cama += `<rect x="-80" y="-78" width="160" height="9" rx="4.5" fill="#2f6fd0"/><rect x="-80" y="-78" width="160" height="3.4" rx="1.7" fill="#f2c230"/><path d="M-70 -69L-62 0M-30 -69L-38 0M30 -69L38 0M70 -69L62 0" stroke="#40444a" stroke-width="2.6"/>`;
  cama += `<g stroke="#e9ebee" stroke-width="2"><path d="M-40 0L-37 -70M-24 0L-21 -70"/><path d="M-39 -16h17M-38.5 -32h17M-38 -48h17M-37.5 -62h17"/></g>`;
  defs += `<pattern id="pkRede" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M5 0L0 5" stroke="#15151a" stroke-width=".55" opacity=".85"/></pattern>`;
  s += lrG(88, 430, cama);
  return fhSvg(s, defs);
}
function pkMeio() {
  const R = rnd(2122);
  let defs = `<pattern id="pkBolas" width="9" height="7" patternUnits="userSpaceOnUse"><rect width="9" height="7" fill="#e64b3c"/><circle cx="2.2" cy="2" r="2.2" fill="#f6c431"/><circle cx="6.6" cy="2.6" r="2.2" fill="#3b82d6"/><circle cx="4.4" cy="5.4" r="2.2" fill="#4cb653"/><circle cx="8.6" cy="6.2" r="2" fill="#ef7fb0"/><circle cx=".4" cy="6" r="2" fill="#f28a2e"/></pattern>` +
    `<pattern id="pkMalha" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0L6 6M6 0L0 6" stroke="#f3c62e" stroke-width=".8"/></pattern>` +
    csLin("pkVeludo", [[0, "#d0323f"], [.6, "#a91e2d"], [1, "#7a1220"]]) + csLin("pkEsc", [[0, "#ffd84a"], [1, "#f0b51f"]], false);
  let s = "";
  // piscina de bolinhas com toldo listrado, rede amarela e postes coloridos
  let p = `<rect x="-78" y="-46" width="156" height="46" rx="4" fill="#d9392f"/><rect x="-78" y="-46" width="156" height="12" rx="4" fill="#f28a2e"/>`;
  p += `<rect x="-74" y="-60" width="148" height="16" fill="url(#pkBolas)"/><rect x="-74" y="-150" width="148" height="104" fill="url(#pkMalha)"/><rect x="-74" y="-150" width="148" height="104" fill="#f6d65a" opacity=".1"/>`;
  [[-76, "#e2453b"], [-26, "#2f6fd0"], [24, "#f2c230"], [74, "#3aa856"]].forEach(([x, c]) => p += `<rect x="${x - 3}" y="-156" width="6" height="112" rx="2" fill="${c}"/>`);
  const tol = ["#2f6fd0", "#f6c431", "#3aa856", "#e2483d"];
  for (let i = 0; i < 8; i++) { const x = -80 + i * 20; p += `<path fill="${tol[i % 4]}" d="M${x} -158L${x + 20} -158L${x + 20} -148Q${x + 15} -142 ${x + 10} -148Q${x + 5} -142 ${x} -148Z"/>`; }
  p += `<path fill="#f6c431" d="M-82 -158L0 -196L82 -158Z"/><path fill="#2f6fd0" d="M-82 -158L-41 -177L-20 -158Z"/><path fill="#3aa856" d="M0 -196L-20 -158L20 -158Z"/><path fill="#e2483d" d="M41 -177L82 -158L20 -158Z"/>`;
  s += lrG(-76, 238, p);
  // escorregador amarelo saindo da piscina para a frente
  s += `<path fill="url(#pkEsc)" d="${fhQ([[-18, 92, 214], [6, 92, 214], [-46, 6, 128], [-72, 6, 128]])}"/><path fill="none" stroke="#e39b14" stroke-width="2.2" d="M${fhXY(-18, 96, 214)}L${fhXY(-72, 10, 128)}M${fhXY(6, 96, 214)}L${fhXY(-46, 10, 128)}"/>`;
  // cavalinhos de pular e a girafa de balanço
  const cav = (x, c, c2) => `<g transform="translate(${x} 0)"><ellipse cx="0" cy="-22" rx="17" ry="13" fill="${c}"/><ellipse cx="13" cy="-40" rx="7" ry="9" fill="${c}"/><path fill="${c2}" d="M9 -50l3 -8l3 8Z"/><circle cx="16" cy="-42" r="1.4" fill="#222"/><path d="M5 -44h-7M9 -46h-5" stroke="#333" stroke-width="1.4"/><ellipse cx="-9" cy="-9" rx="4" ry="9" fill="${c}"/><ellipse cx="9" cy="-9" rx="4" ry="9" fill="${c}"/><ellipse cx="-4" cy="-28" rx="5" ry="3" fill="#fff" opacity=".35"/></g>`;
  s += lrG(96, 214, cav(-30, "#f2c230", "#c98d12") + cav(4, "#4bbf7a", "#2f8a56") + cav(36, "#e8559a", "#b8306f") + cav(64, "#8a5bd6", "#5e38a8"));
  // cercadinho com a porta de ursinho
  let cer = "";
  for (let i = 0; i < 6; i++) { const x = -105 + i * 36, c = ["#f4c533", "#eceeef", "#c9ced3", "#f4c533", "#eceeef", "#c9ced3"][i];
    if (i === 3) { cer += `<rect x="${x}" y="-64" width="35" height="64" rx="4" fill="#f4c533"/><rect x="${x + 3}" y="-56" width="29" height="44" rx="6" fill="#f7f6f2"/><circle cx="${x + 7}" cy="-54" r="5" fill="#f7f6f2"/><circle cx="${x + 28}" cy="-54" r="5" fill="#f7f6f2"/><circle cx="${x + 12}" cy="-38" r="1.6" fill="#c7c7c2"/><circle cx="${x + 23}" cy="-38" r="1.6" fill="#c7c7c2"/><ellipse cx="${x + 17.5}" cy="-28" rx="5" ry="3.6" fill="#e3e2dc"/>`; continue; }
    cer += `<rect x="${x}" y="-62" width="35" height="62" rx="3" fill="${c}"/>`;
    for (let k = 0; k < 4; k++) cer += `<rect x="${x + 5 + k * 7}" y="-52" width="3.6" height="40" rx="1.8" fill="#000" opacity=".1"/>`; }
  s += lrG(0, 150, cer);
  // poltrona capitonê vermelha com pés de madeira
  let pol = `<path fill="url(#pkVeludo)" d="M-30 -44Q-32 -92 0 -94Q32 -92 30 -44Z"/><path fill="none" stroke="#7a1220" stroke-width=".8" opacity=".7" d="M-22 -80L-10 -68L2 -80L14 -68L24 -80M-24 -62L-12 -50L0 -62L12 -50L24 -62M-16 -86L-4 -74L8 -86L20 -74"/>`;
  pol += `<rect x="-36" y="-50" width="12" height="28" rx="6" fill="#b62533"/><rect x="24" y="-50" width="12" height="28" rx="6" fill="#b62533"/><rect x="-26" y="-40" width="52" height="16" rx="5" fill="#c42a38"/><rect x="-34" y="-26" width="68" height="8" rx="3" fill="#9d1b29"/>`;
  pol += `<path d="M-28 -18L-32 0M28 -18L32 0M-14 -18L-15 -3M14 -18L15 -3" stroke="#8a5a32" stroke-width="2.6" stroke-linecap="round"/>`;
  s += lrG(142, 106, pol);
  return fhSvg(s, defs);
}
function pkFrente() {
  const R = rnd(2123);
  let s = "", defs = "";
  // coluna de bolas na rede, pendurada
  const bolas = ["#e8692a", "#2f6fd0", "#f1f1ef", "#f3c623", "#e05a2a", "#3fae49", "#e8692a"];
  let c = `<path d="M0 -234V-226" stroke="#ddd" stroke-width="1"/>`;
  bolas.forEach((cor, i) => { const y = -84 - i * 21.4;
    c += `<circle cy="${r1(y)}" r="10.6" fill="${cor}"/><path fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".7" d="M-4 ${r1(y - 3)}l4 -3l4 3l-1.5 5h-5ZM-4 ${r1(y - 3)}L-9 ${r1(y - 5)}M4 ${r1(y - 3)}L9 ${r1(y - 5)}M-2.5 ${r1(y + 2)}L-5 ${r1(y + 8)}M2.5 ${r1(y + 2)}L5 ${r1(y + 8)}"/><ellipse cx="-3.6" cy="${r1(y - 4.6)}" rx="3.4" ry="2.2" fill="#fff" opacity=".35"/>`; });
  c += `<rect x="-11" y="-226" width="22" height="152" fill="url(#pkRedeB)"/>`;
  defs += `<pattern id="pkRedeB" width="4" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L2 2.5L4 0M0 5L2 2.5L4 5" fill="none" stroke="#f4f4f4" stroke-width=".45" opacity=".8"/></pattern>`;
  s += lrG(-156, 14, c);
  // caixa de som preta atrás da estante
  s += lrG(-138, 60, `<rect x="-14" y="-122" width="28" height="64" rx="2" fill="#1c1d20"/><circle cx="0" cy="-100" r="9" fill="#2c2e32" stroke="#3a3c40"/><circle cx="0" cy="-74" r="5" fill="#2c2e32"/>`);
  // estante de cubos com brinquedos, baldinhos e bonés
  let e = `<rect x="-42" y="-92" width="84" height="92" fill="#b78a5c"/>`;
  const caixas = ["#2f8fd8", "#f2c94c", "#e2574c", "#7ec6e8", "#f4a3c0", "#5fb85a", "#9a6ad6", "#f28b52"];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { const x = -39 + k * 40.5, y = -89 + r * 29.5;
    e += `<rect x="${x}" y="${y}" width="37.5" height="26.5" fill="#5e4130"/>`;
    const w = 12 + R() * 12, h = 12 + R() * 10; e += `<rect x="${r1(x + 3)}" y="${r1(y + 26.5 - h)}" width="${r1(w)}" height="${r1(h)}" fill="${caixas[Math.floor(R() * 8)]}"/><rect x="${r1(x + 5 + w)}" y="${r1(y + 26.5 - h * .8)}" width="${r1(30 - w)}" height="${r1(h * .8)}" fill="${caixas[Math.floor(R() * 8)]}"/>`; }
  e += `<path fill="#f05a9a" d="M-38 -92L-36 -112H-16L-18 -92Z"/><path fill="#ff7db4" d="M-37 -112H-15V-109H-37Z"/><path fill="#3aa0d8" d="M-31 -104q4 -4 8 0q-4 4 -8 0Z"/><path fill="#5fb85a" d="M-30 -112l2 -9l3 9Z"/>`;
  e += `<path fill="#f05a9a" d="M-14 -92L-12 -110H6L4 -92Z"/><path fill="#ff7db4" d="M-13 -110H7V-107H-13Z"/><rect x="-6" y="-118" width="8" height="8" fill="#2f8fd8"/>`;
  e += `<rect x="8" y="-108" width="16" height="16" fill="#7ec6e8"/><rect x="8" y="-108" width="16" height="4" fill="#2f6fd0"/>`;
  e += `<path fill="#f4f4f1" d="M26 -92Q26 -104 34 -104Q42 -104 42 -92Z"/><path fill="#5fb85a" d="M30 -99q4 -3 8 0" stroke="#3a8a3a" stroke-width="1"/><path fill="#f7f6f2" d="M10 -112Q10 -122 17 -122Q24 -122 24 -112Z" opacity=".9"/>`;
  s += lrG(-92, 30, e);
  return fhSvg(s, defs);
}
/* jipinho elétrico de frente (vermelho ou rosa), na calçada */
function pkJipe(cor, cor2) {
  let s = `<ellipse cx="0" cy="1" rx="46" ry="4.4" fill="#000" opacity=".3"/>`;
  s += `<rect x="-44" y="-34" width="13" height="34" rx="5" fill="#1a1a1b"/><rect x="31" y="-34" width="13" height="34" rx="5" fill="#1a1a1b"/>`;
  s += `<path d="M-42 -28h9M-42 -20h9M-42 -12h9M33 -28h9M33 -20h9M33 -12h9" stroke="#333" stroke-width="1.2"/>`;
  s += `<rect x="-24" y="-80" width="18" height="18" rx="5" fill="#2a2b2e"/><rect x="6" y="-80" width="18" height="18" rx="5" fill="#2a2b2e"/><path fill="#3a3b3f" d="M-22 -78h14v4h-14ZM8 -78h14v4h-14Z"/>`;
  s += `<path fill="none" stroke="#1a1a1c" stroke-width="2.2" stroke-linejoin="round" d="M-31 -62V-88Q-31 -91 -28 -91H28Q31 -91 31 -88V-62"/>`;
  s += `<path fill="${cor}" d="M-38 -26L-36 -58Q-36 -64 -28 -64H28Q36 -64 36 -58L38 -26Z"/>`;
  s += `<path fill="${cor2}" d="M-44 -30Q-46 -44 -36 -46H-28V-26H-44ZM44 -30Q46 -44 36 -46H28V-26H44Z"/>`;
  s += `<rect x="-20" y="-56" width="40" height="22" rx="2" fill="#151517"/>`;
  for (let i = 0; i < 7; i++) s += `<rect x="${-17 + i * 5}" y="-54" width="3" height="18" rx="1.4" fill="${cor}"/>`;
  s += `<circle cx="-28" cy="-46" r="6" fill="#151517"/><circle cx="-28" cy="-46" r="3.6" fill="#e9eef2"/><circle cx="28" cy="-46" r="6" fill="#151517"/><circle cx="28" cy="-46" r="3.6" fill="#e9eef2"/>`;
  s += `<rect x="-40" y="-26" width="80" height="9" rx="2" fill="#18181a"/><rect x="-7" y="-24" width="14" height="5" fill="#e9e9e6"/><rect x="-36" y="-24" width="6" height="3" fill="#f2a72a"/><rect x="30" y="-24" width="6" height="3" fill="#f2a72a"/>`;
  s += `<path fill="#fff" opacity=".18" d="M-30 -62H26L22 -58H-28Z"/><text x="-34" y="-60" font-family="Jost,sans-serif" font-weight="700" font-size="4.4" fill="#fff" opacity=".85">4x4</text>`;
  return s;
}
/* letreiro do Play Kids: placa impressa, redesenhada em vetor (raios azuis, a piscina de bolinhas, os balões, o título
   de letras gordas coloridas, a faixa vermelha, o ingresso individual e os três selos) */
function pkPlaca() {
  const W = 1190, H = 410, cx = 590, cy = 170;
  let raios = "";
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, b = a + Math.PI / 28; raios += `M${cx} ${cy}L${r1(cx + Math.cos(a) * 900)} ${r1(cy + Math.sin(a) * 900)}L${r1(cx + Math.cos(b) * 900)} ${r1(cy + Math.sin(b) * 900)}Z`; }
  let tituloDefs = "";
  let s = `<rect width="${W}" height="${H}" fill="url(#pkCeu)"/><path d="${raios}" fill="#fff" opacity=".13"/>`;
  s += `<path fill="#f6d02c" d="M0 300Q120 280 250 330Q290 360 300 410H0Z"/><path fill="#f6d02c" d="M840 410Q880 300 1190 250V410Z"/>`;
  s += `<path fill="#1f3f9e" d="M255 410Q300 350 420 348L900 342Q990 350 1010 410Z"/>`;
  s += `<text x="620" y="392" font-family="Jost,sans-serif" font-weight="600" font-size="35" fill="#fff" text-anchor="middle">Aqui a diversão é garantida!</text><path fill="#f6d02c" d="M372 362l10 9l-12 2ZM384 384l14 -1l-9 9ZM862 360l-8 11l12 -1ZM852 384l-14 -1l9 9Z"/>`;
  // a piscina de bolinhas ilustrada
  let p = `<rect x="48" y="335" width="290" height="62" rx="8" fill="#e8462f"/><path fill="#3b82d6" d="M48 350h70v47h-62q-8 0 -8 -8ZM190 350h80v47h-80Z"/><path fill="#f6c431" d="M118 350h72v47h-72Z"/><path fill="#4cb653" d="M270 350h60q8 0 8 8v39h-68Z"/>`;
  p += `<rect x="62" y="240" width="250" height="100" fill="url(#pkPlacaRede)"/><rect x="58" y="312" width="258" height="28" fill="url(#pkPlacaBolas)"/>`;
  [[60, "#e2453b"], [140, "#f6c431"], [228, "#3b82d6"], [310, "#4cb653"]].forEach(([x, c]) => p += `<rect x="${x - 5}" y="226" width="10" height="114" fill="${c}"/>`);
  p += `<path fill="#e2453b" d="M52 232L190 172L330 232Z"/><path fill="#f6c431" d="M52 232L120 202L150 232Z"/><path fill="#3b82d6" d="M190 172L150 232H230Z"/><path fill="#4cb653" d="M260 202L330 232H230Z"/>`;
  for (let i = 0; i < 9; i++) p += `<path fill="${["#2f6fd0", "#f6c431", "#4cb653", "#e2483d"][i % 4]}" d="M${52 + i * 31} 232h31v10q-8 9 -15.5 0q-7.5 9 -15.5 0Z"/>`;
  p += `<path fill="#f4a531" d="M300 300Q350 300 368 380L342 386Q330 330 296 326Z"/><path fill="#3b82d6" d="M296 330h10v60h-10Z"/>`;
  s += p;
  // balões
  const balao = (x, y, r, c) => `<path d="M${x} ${y + r}Q${x - 6} ${y + r + 30} ${x + 4} ${y + r + 60}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/><ellipse cx="${x}" cy="${y}" rx="${r * .86}" ry="${r}" fill="${c}"/><ellipse cx="${x - r * .3}" cy="${y - r * .38}" rx="${r * .18}" ry="${r * .3}" fill="#fff" opacity=".45"/><path fill="${c}" d="M${x - 5} ${y + r + 6}L${x} ${y + r - 2}L${x + 5} ${y + r + 6}Z"/>`;
  s += balao(92, 168, 40, "#f6cf2e") + balao(180, 140, 46, "#e8302f") + balao(950, 86, 44, "#69c94a") + balao(1036, 82, 46, "#7d48c9");
  // título: contorno azul-escuro, contorno branco e as letras coloridas com brilho
  const tit = (g, x0, base, sx, sy, cores) => g.g.map(([, d], i) => ({ d, t: `translate(${x0} ${base}) scale(${sx} ${sy})`, c: cores[i] }));
  // PLAYKIDS por baixo: a cedilha do Ç passa por cima, como na placa
  const letras = [...tit(LR_G.playkids, 346, 272, 1.25, 1.48, ["#2f7fd8", "#3b8ee3", "#2a6fd0", "#e8402e", "#e0354a", "#f6c42d", "#47b04b", "#7b3fb0"]),
    ...tit(LR_G.espaco, 386, 186, 1.27, 1.42, ["#e8472c", "#f5a623", "#5bb846", "#2f7fd8", "#8e44ad", "#f08a24"])];
  s += `<g fill="#1d3b8c" stroke="#1d3b8c" stroke-width="13" stroke-linejoin="round">${letras.map(l => `<path transform="${l.t}" d="${l.d}"/>`).join("")}</g>`;
  s += `<g fill="#fff" stroke="#fff" stroke-width="7.5" stroke-linejoin="round">${letras.map(l => `<path transform="${l.t}" d="${l.d}"/>`).join("")}</g>`;
  const tons = [...new Set(letras.map(l => l.c))];
  s += letras.map(l => `<path transform="${l.t}" d="${l.d}" fill="url(#pkT${tons.indexOf(l.c)})"/>`).join("");
  const mix = (h, k, alvo) => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + alvo * k).toString(16).padStart(2, "0")).join("");
  tituloDefs = tons.map((c, i) => `<linearGradient id="pkT${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c, .38, 255)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, .28, 0)}"/></linearGradient>`).join("");
  s += `<path fill="#f6c42d" d="M796 150l6 12l13 2l-9 9l2 13l-12 -6l-12 6l2 -13l-9 -9l13 -2Z"/>`;
  [["#3b8ee3", 352, 140, -30], ["#8e44ad", 340, 178, -12], ["#f6c42d", 360, 104, -48], ["#e8402e", 812, 110, 40], ["#5bb846", 828, 250, 20], ["#f6c42d", 830, 276, 0], ["#e8402e", 354, 236, -20]]
    .forEach(([c, x, y, a]) => s += `<path fill="${c}" transform="translate(${x} ${y}) rotate(${a})" d="M-14 0Q0 -9 16 0Q0 9 -14 0Z"/>`);
  // faixa vermelha
  s += `<path fill="#e23a4a" d="M352 296Q352 280 368 280H786Q802 280 802 296V312Q802 328 786 328H368Q352 328 352 312Z"/><path fill="#c22436" d="M352 312Q352 328 368 328H786Q802 328 802 312V318Q802 334 786 334H368Q352 334 352 318Z"/>`;
  s += `<text x="577" y="314" font-family="Jost,sans-serif" font-weight="700" font-size="27" fill="#fff" text-anchor="middle" textLength="400" lengthAdjust="spacingAndGlyphs">DIVERSÃO QUE NÃO TEM IDADE!</text>`;
  // ingresso individual e os três selos
  s += `<rect x="822" y="138" width="300" height="54" rx="27" fill="#1f3f9e" stroke="#fff" stroke-width="4"/><text x="972" y="175" font-family="Jost,sans-serif" font-weight="700" font-size="26" fill="#fff" text-anchor="middle" textLength="250" lengthAdjust="spacingAndGlyphs">INGRESSO INDIVIDUAL</text>`;
  s += `<rect x="846" y="190" width="252" height="42" rx="21" fill="#f6d02c" stroke="#fff" stroke-width="3"/><text x="972" y="219" font-family="Jost,sans-serif" font-weight="700" font-size="22" fill="#1f3f9e" text-anchor="middle" textLength="200" lengthAdjust="spacingAndGlyphs">ESPAÇO PLAY KIDS</text>`;
  [[812, "#e0458f", "PISCINA", "DE BOLINHA"], [912, "#4cae4f", "TOBOGÃ", ""], [1012, "#2f6fd0", "BRINQUEDOS", "E MUITO MAIS!"]].forEach(([x, c, t1, t2], i) => {
    s += `<rect x="${x}" y="246" width="92" height="92" rx="12" fill="${c}" stroke="#fff" stroke-width="3"/>`;
    const ic = i === 0 ? `<ellipse cx="${x + 46}" cy="278" rx="24" ry="9" fill="none" stroke="#fff" stroke-width="3"/><path d="M${x + 22} 278v10q24 12 48 0v-10" fill="none" stroke="#fff" stroke-width="3"/><circle cx="${x + 38}" cy="275" r="3" fill="#fff"/><circle cx="${x + 48}" cy="273" r="3" fill="#fff"/><circle cx="${x + 57}" cy="276" r="3" fill="#fff"/>`
      : i === 1 ? `<path d="M${x + 26} 296V268h8v6h8v-10h8v10h8v-6h8v28Z" fill="none" stroke="#fff" stroke-width="3"/><path d="M${x + 42} 296v-10h8v10" fill="none" stroke="#fff" stroke-width="3"/>`
      : `<path d="M${x + 24} 294q22 8 44 0M${x + 32} 290l4 -14h18l6 -6l5 4l-3 6l-4 10" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`;
    s += ic + `<text x="${x + 46}" y="${t2 ? 316 : 324}" font-family="Jost,sans-serif" font-weight="700" font-size="13" fill="#fff" text-anchor="middle">${t1}</text>` + (t2 ? `<text x="${x + 46}" y="330" font-family="Jost,sans-serif" font-weight="700" font-size="12" fill="#fff" text-anchor="middle">${t2}</text>` : "");
  });
  const defs = `<defs>${tituloDefs}<radialGradient id="pkCeu" cx="${cx / W}" cy="${cy / H}" r=".8"><stop offset="0" stop-color="#bfe8fb"/><stop offset=".45" stop-color="#5fb7ef"/><stop offset="1" stop-color="#2a7fd6"/></radialGradient>
    <pattern id="pkPlacaRede" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0H10M0 0V10" stroke="#3a3f55" stroke-width="1.4" opacity=".7"/></pattern>
    <pattern id="pkPlacaBolas" width="18" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="4" fill="#e2453b"/><circle cx="13" cy="5" r="4" fill="#3b82d6"/><circle cx="8" cy="11" r="4" fill="#f6c431"/><circle cx="17" cy="12" r="3.6" fill="#4cb653"/><circle cx="0" cy="11" r="3.6" fill="#ef7fb0"/></pattern></defs>`;
  return `<svg class="pk-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs}${s}</svg>`;
}

/* ===================== IP Moda feminina (loja 24) =====================
   Fachada (foto de frente): vidro de -172 a 51 cm, poste do meio de 51 a 75, porta de 75 a 181, poste direito de 181 a
   215 com a plaquinha 24. Na vitrine (luz quente): os três pendentes de lâmpada de filamento em corda de sisal com nó,
   o manequim bronze de vestido longo vinho tomara que caia, atrás dele o branco de vestido midi vinho com cinto, no
   centro o branco de colete e short verde-oliva, atrás o de short branco e, à direita, o bronze de conjunto vinho
   (colete e calça) com colar de pérolas; a palmeira no canto, as bolsas nas prateleiras brancas e os biquínis.
   Pela porta: a parede de folhagem com florzinhas amarelas, os manequins de camisola vermelha de renda, de vestido
   longo florido e de conjunto verde-oliva, as duas crianças de regata vermelha e short xadrez, as araras douradas em
   arco, a mesinha de pés dourados com as bolsas e, no fundo, o balcão com a vendedora e o logo redondo aceso. */
const IPF = { XL: -205, XR: 205, T: 285, ZF: 640 };
function ipfSala() {
  const R = rnd(2424), { XL, XR, T, ZF } = IPF;
  let defs = csLin("ipfOuro", [[0, "#d9c08a"], [.5, "#c8a96a"], [1, "#b8965a"]]) + csLin("ipfPar", [[0, "#efe1c2"], [1, "#f6ead0"]], false) + csLin("ipfParD", [[0, "#f4e7cb"], [1, "#e8d7b2"]], false) +
    csHalo("ipfHalo", "#ffe6b0", .9) + csHalo("ipfLamp", "#ffd28a", .95) + lrPele("ipfS");
  let s = lrSala(R, { XL, XR, T, ZF, teto: "#f6f2ea", parE: "url(#ipfPar)", parD: "url(#ipfParD)", fundo: "url(#ipfOuro)", piso: "#ece7de", junta: 60, cJunta: "#d6d0c4" });
  // reflexo quente das luzes no porcelanato
  s += `<path class="lr-luz" fill="#fff1d2" opacity=".35" d="${fhQ([[-140, 0, 60], [140, 0, 60], [100, 0, ZF], [-100, 0, ZF]])}"/>`;
  // spots embutidos e painéis quadrados de LED no teto
  let tt = "";
  for (let z = 70; z < ZF; z += 95) [-120, 0, 120].forEach(x => { const [a, b] = fhPt(x, T - .5, z), k = fhK(z); tt += x === 0 && z % 2 ? `<path fill="#fffdf6" d="${fhQ([[x - 18, T - .5, z - 18], [x + 18, T - .5, z - 18], [x + 18, T - .5, z + 18], [x - 18, T - .5, z + 18]])}"/>` : `<ellipse cx="${r1(a)}" cy="${r1(b)}" rx="${r1(5 * k)}" ry="${r1(2 * k)}" fill="#fff9ea"/>`; });
  s += tt;
  // fundo: ar-condicionado, logo redondo aceso, pisca-pisca e a porta branca do estoque
  s += lrG(0, ZF - 1, `<g transform="translate(-30 -236)">${lrAr(84)}</g><g transform="translate(60 -186)">${lrIPRedondo(22, 1)}</g><g transform="translate(-112 -226)">${lrDomo()}</g><rect x="112" y="-212" width="66" height="212" fill="#f4f1ea"/><rect x="116" y="-208" width="58" height="208" fill="#e3ddd0"/><circle cx="167" cy="-104" r="2" fill="#b9a77a"/>`);
  s += lrPisca([[XL, 222, 30], [XL, 218, ZF], [XR, 218, ZF], [XR, 222, 30]]);
  // balcão branco do fundo com prateleiras de roupa dobrada e a vendedora
  const cores = ["#f2d4d9", "#ffffff", "#c9a6d6", "#9ec7e8", "#f6c48e", "#d84a5a", "#e9dfc9"];
  let bal = `<g class="lr-gente"><ellipse cx="18" cy="-122" rx="9.5" ry="12" fill="#c58b67"/><path fill="#1c1513" d="M8 -126Q6 -142 18 -144Q31 -142 28 -124L30 -96H6Z"/><path fill="#2a2a30" d="M2 -98Q18 -106 34 -98V-88H2Z"/></g>`;
  bal += `<rect x="-52" y="-98" width="116" height="98" fill="#fbfaf7"/><rect x="-54" y="-102" width="120" height="5" fill="#ffffff"/><path d="M-50 -66H62M-50 -34H62" stroke="#e2ddd2" stroke-width="1.2"/>`;
  for (let x = -48; x < 56; x += 21) { bal += lrPilha(R, x, -67, 18, 5, cores) + lrPilha(R, x, -35, 18, 5, cores); }
  s += lrG(-10, ZF - 70, bal);
  // pendentes de cobre em cone (fundo à direita)
  let pen = "";
  [[56, 560], [84, 560], [112, 560]].forEach(([x, z]) => { const [a, b] = fhPt(x, T, z), k = fhK(z), y2 = fhPt(x, 214, z)[1];
    pen += `<path d="M${r1(a)} ${r1(b)}V${r1(y2)}" stroke="#2b2522" stroke-width="${r1(.6 * k)}"/><path fill="#b8714a" d="M${r1(a - 9 * k)} ${r1(y2 + 14 * k)}L${r1(a - 3 * k)} ${r1(y2)}H${r1(a + 3 * k)}L${r1(a + 9 * k)} ${r1(y2 + 14 * k)}Z"/><ellipse class="lr-luz" cx="${r1(a)}" cy="${r1(y2 + 18 * k)}" rx="${r1(20 * k)}" ry="${r1(14 * k)}" fill="url(#ipfLamp)"/>`; });
  s += pen;
  // parede da esquerda: prateleiras brancas com bolsas e a mochilinha rosa
  const bolsa = (x, c, t) => t === "m" ? `<path fill="${c}" d="M${x - 9} 0V-20Q${x - 9} -26 ${x} -26Q${x + 9} -26 ${x + 9} -20V0Z"/><path fill="#fff" opacity=".5" d="M${x - 4} -18h8v6h-8Z"/>`
    : `<path fill="none" stroke="${c}" stroke-width="1.2" d="M${x - 7} -14Q${x} -30 ${x + 7} -14"/><path fill="${c}" d="M${x - 11} 0L${x - 9} -15H${x + 9}L${x + 11} 0Z"/>${t === "s" ? `<path d="M${x - 8} -8h16" stroke="#e6c878" stroke-width="1" stroke-dasharray=".8 1.6"/>` : ""}`;
  let pe = `<rect x="-36" y="-158" width="74" height="3" fill="#fdfdfb"/><rect x="-36" y="-200" width="74" height="3" fill="#fdfdfb"/>`;
  pe += `<g transform="translate(0 -158)">${bolsa(-24, "#b07a45", "s")}${bolsa(-2, "#efe9de", "")}${bolsa(20, "#1f1c1b", "")}</g><g transform="translate(0 -200)">${bolsa(-20, "#f2a6c6", "m")}${bolsa(4, "#f7f4ee", "m")}${bolsa(24, "#e48ab4", "")}</g>`;
  s += lrG(-166, 120, pe);
  // os biquínis nos bustos
  let bk = "";
  [[-18, "#8fc8e8"], [4, "#f06ea5"], [26, "#e84a8a"]].forEach(([x, c]) => bk += `<path fill="#f1ede6" d="M${x - 9} -112Q${x - 10} -142 ${x} -144Q${x + 10} -142 ${x + 9} -112Q${x} -106 ${x - 9} -112Z"/><path fill="${c}" d="M${x - 8} -134q4 -5 7 0q-3 4 -7 0ZM${x + 1} -134q4 -5 7 0q-3 4 -7 0ZM${x - 7} -114q7 4 14 0v-4q-7 3 -14 0Z"/>`);
  s += lrG(-120, 200, bk);
  // arara de roupas coloridas atrás dos manequins
  let ar = `<path d="M-70 -168H70" stroke="#c9a24a" stroke-width="1.6"/>`;
  const cr = ["#e84a6a", "#f4a6b8", "#1f2b48", "#f2e9d8", "#3f8f6a", "#f6c44a", "#8a3fa0", "#e46f3a", "#ffffff", "#6ab0de", "#c4243a", "#2f2f35"];
  for (let x = -66; x < 66; x += 5.2) { const h = 50 + R() * 40; ar += `<path fill="${cr[Math.floor(R() * cr.length)]}" d="M${r1(x)} -166h5.6l1 ${r1(h)}h-7.6Z"/>`; }
  s += lrG(-100, 240, ar);
  // parede da direita: a parede de folhagem com florzinhas amarelas e a prateleira alta de blusas
  s += `<path fill="#3c6b2e" d="${fhQ([[XR - 1, 30, 70], [XR - 1, 232, 70], [XR - 1, 232, 240], [XR - 1, 30, 240]])}"/>`;
  let fol = "";
  for (let i = 0; i < 90; i++) { const z = 74 + R() * 162, y = 36 + R() * 192, [a, b] = fhPt(XR - 2, y, z), k = fhK(z), c = ["#4f8a38", "#5f9c42", "#2f5a24", "#76ad4f"][i % 4];
    fol += `<ellipse cx="${r1(a)}" cy="${r1(b)}" rx="${r1(3 * k)}" ry="${r1(4.6 * k)}" fill="${c}"/>`; if (i % 7 === 0) fol += `<circle cx="${r1(a)}" cy="${r1(b)}" r="${r1(1.6 * k)}" fill="#f3d23c"/>`; }
  s += fol;
  return fhSvg(s, defs);
}
function ipfMeio() {
  const R = rnd(2425), id = "ipfM";
  let defs = lrPele(id) + csLin("ipfDour", [[0, "#f1d68c"], [.5, "#c9a24a"], [1, "#9a7a33"]], false) +
    `<pattern id="ipfFlor" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f6efe6"/><circle cx="3" cy="3" r="2.4" fill="#9b1d2e"/><circle cx="9" cy="9" r="2.2" fill="#b8283c"/><path d="M6 2q2 1 1 3M1 9q2 -1 3 1" stroke="#4f6b3a" stroke-width=".8" fill="none"/></pattern>` +
    `<pattern id="ipfXad" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#a8202c"/><path d="M0 1.5H5M1.5 0V5" stroke="#2a1416" stroke-width=".8"/></pattern>`;
  let s = "";
  // araras douradas em arco com roupas floridas e lisas
  const arco = (x, cores) => { let g = `<path fill="none" stroke="url(#ipfDour)" stroke-width="2.2" d="M-26 0V-128Q-26 -158 0 -158Q26 -158 26 -128V0"/><path d="M-26 -124H26" stroke="#c9a24a" stroke-width="1.6"/>`;
    cores.forEach((c, i) => g += `<path fill="${c}" d="M${-23 + i * 9.6} -122h9l1.4 ${54 + (i % 2) * 18}h-11.8Z"/>`); return lrG(x, 300, `<g>${g}</g>`); };
  s += arco(-46, ["url(#ipfFlor)", "#f4b6c6", "url(#ipfFlor)", "#f7e7da", "#e2577a"]) + arco(14, ["#f2e9d8", "url(#ipfFlor)", "#8fb7d9", "#f7c4d2", "url(#ipfFlor)"]);
  // mesinhas brancas de pés dourados com bolsas
  s += lrG(30, 196, `<rect x="-30" y="-72" width="60" height="5" fill="#fbfaf6"/><path d="M-27 -67V0M27 -67V0" stroke="url(#ipfDour)" stroke-width="2"/><rect x="2" y="-56" width="44" height="4" fill="#fbfaf6"/><path d="M5 -52V0M43 -52V0" stroke="url(#ipfDour)" stroke-width="2"/><path fill="#d6c3a5" d="M-22 -72L-20 -88H-2L0 -72Z"/><path fill="none" stroke="#bfa985" stroke-width="1.2" d="M-17 -88Q-11 -98 -5 -88"/><path fill="#e8e4dc" d="M14 -56L15 -64H32L33 -56Z"/><path fill="#f6f2ea" d="M15 -64h17" stroke="#c9ccd0" stroke-dasharray="1 1"/>`);
  // manequins da porta: camisola vermelha de renda, vestido longo florido, conjunto verde-oliva e as crianças
  s += lrG(92, 130, lrManequim(id, { f: 1, base: 1, roupa: B => lrSaia(B, "#b3202f", { fim: -64, roda: 5, top: B.bY - 2 }) + lrBlusa(B, "#b3202f", { gola: "v", vFundo: 4, fim: B.cY, folga: -.4 }) + `<path fill="none" stroke="#f4c9cf" stroke-width="1" stroke-dasharray="1.2 .8" d="M-14 ${B.bY - 1}L0 ${B.bY + 6}L14 ${B.bY - 1}M-20 -64H20"/>` }));
  s += lrG(110, 112, lrManequim(id, { f: 1, base: 1, roupa: B => lrSaia(B, "#f6efe6", { fim: -4, roda: 10, top: B.bY - 6, textura: "url(#ipfFlor)" }) + lrBlusa(B, "#f6efe6", { gola: "v", fim: B.cY + 4, textura: "url(#ipfFlor)" }) }));
  s += lrG(132, 88, lrManequim(id, { f: 1, base: 1, pose: "d", roupa: B => lrSaia(B, "#7c7e44", { fim: -38, roda: 7 }) + lrBlusa(B, "#7c7e44", { gola: "reta", fim: B.cY - 6 }) + `<path d="M-6 ${B.bY - 8}V${B.oY - 1}M6 ${B.bY - 8}V${B.oY - 1}" stroke="#7c7e44" stroke-width="1.4"/>` }));
  const kid = x => lrG(x, 58, lrManequim(id, { c: 1, base: 1, roupa: B => lrCalca(B, "url(#ipfXad)", { fim: -58, folga: 1.2 }) + lrBlusa(B, "#c4202e", { gola: "o", folga: .8 }) }));
  s += kid(152) + kid(171);
  return fhSvg(s, defs);
}
function ipfFrente() {
  const R = rnd(2426), id = "ipfV";
  let defs = lrPele(id) + csHalo("ipfBulbo", "#ffcf7a", .95);
  let s = "";
  // palmeira de enfeite (areca) no canto: folhas em arco com os folíolos caindo dos dois lados
  let pal = `<path fill="#e9e3d6" d="M-11 0L-9 -26H9L11 0Z"/><path fill="#d8d0c0" d="M-11 -26h22v3h-22Z"/>`, fo = "", fo2 = "";
  for (let i = 0; i < 9; i++) { const a = (-160 + i * 17.5) * Math.PI / 180, L = 78 + R() * 26, tx = Math.cos(a) * L, ty = -40 + Math.sin(a) * L * .95, mx = tx * .35, my = ty - 26 - R() * 12;
    pal += `<path fill="none" stroke="#557a2f" stroke-width="1.3" d="M0 -26Q${r1(mx)} ${r1(my)} ${r1(tx)} ${r1(ty)}"/>`;
    for (let t = .22; t < .98; t += .085) { const u = 1 - t, x = 2 * u * t * mx + t * t * tx, y = u * u * -26 + 2 * u * t * my + t * t * ty, l = 17 * (1 - t * .5);
      const f1 = `M${r1(x)} ${r1(y)}q${r1(-l * .3)} ${r1(l * .2)} ${r1(-l * .4)} ${r1(l * .92)}M${r1(x)} ${r1(y)}q${r1(l * .3)} ${r1(l * .2)} ${r1(l * .4)} ${r1(l * .92)}`; if (i % 2) fo += f1; else fo2 += f1; } }
  pal += `<path fill="none" stroke="#4d8a37" stroke-width="1.8" stroke-linecap="round" d="${fo}"/><path fill="none" stroke="#3b7430" stroke-width="1.8" stroke-linecap="round" d="${fo2}"/>`;
  s += lrG(-168, 46, pal);
  // os cinco manequins da vitrine, sobre bases quadradas de metal
  s += lrG(-12, 150, lrManequim(id, { f: 1, base: 1, roupa: B => lrCalca(B, "#f4f1ea", { fim: -66 }) + lrBlusa(B, "#8c2433", { gola: "v", fim: B.cY + 4 }) }));
  s += lrG(-86, 126, lrManequim(id, { f: 1, base: 1, roupa: B => lrSaia(B, "#7a1c2b", { fim: -44, roda: 5 }) + lrBlusa(B, "#7a1c2b", { gola: "quadrada", fim: B.cY + 2 }) + `<rect x="-14" y="${B.cY - 1}" width="28" height="4" fill="#5e1421"/><rect x="-3" y="${B.cY - 1.6}" width="6" height="5.2" fill="none" stroke="#d6b35a" stroke-width="1"/>` }));
  s += lrG(-126, 58, lrManequim(id, { f: 1, pele: "z", base: 1, pose: "e", roupa: B => lrSaia(B, "#6c1424", { fim: -4, roda: 11, top: B.cY, babados: [-62, -32] }) + lrBlusa(B, "#6c1424", { gola: "reta", fim: B.cY + 2 }) +
      `<path fill="none" stroke="#4e0d19" stroke-width=".6" opacity=".7" d="${Array.from({ length: 8 }, (_, i) => `M-15 ${B.bY - 6 + i * 3}H15`).join("")}"/>`, sobre: B => lrPulseira(B, -1, 1) }));
  s += lrG(-46, 40, lrManequim(id, { f: 1, base: 1, pose: "d", roupa: B => lrCalca(B, "#56612f", { fim: -60, cos: 1 }) + lrBlusa(B, "#64713d", { gola: "v", vFundo: 1, fim: B.cY + 6 }) + `<path fill="none" stroke="#3c4520" stroke-width="1.1" d="M${-B.q - 1.2} ${B.cY + 6}Q0 ${B.cY + 9} ${B.q + 1.2} ${B.cY + 6}"/>` +
      [B.bY + 5, B.bY + 11, B.bY + 17, B.bY + 23].map(y => `<circle cx="0" cy="${y}" r=".9" fill="#d9b85e"/>`).join(""), sobre: B => lrCorrente(B, 0, "#e2c06a") + lrPulseira(B, -1) }));
  s += lrG(22, 62, lrManequim(id, { f: 1, pele: "z", base: 1, pose: "d", roupa: B => lrCalca(B, "#5b1a2c", { fim: -6 }) + lrBlusa(B, "#5b1a2c", { gola: "quadrada", fim: B.cY + 7 }) +
      [B.bY + 2, B.bY + 8, B.bY + 14, B.bY + 20].map(y => `<circle cx="0" cy="${y}" r=".9" fill="#d9b85e"/>`).join(""), sobre: B => lrPerolas(B) + lrPulseira(B, 1, 1) }));
  // pendentes de lâmpada de filamento em corda de sisal com nó
  [[-118, 231], [-63, 209], [-8, 231]].forEach(([x, y]) => {
    const z = 36, k = fhK(z), [a, b] = fhPt(x, 268, z), [, yb] = fhPt(x, y, z);
    s += `<path d="M${r1(a)} ${r1(b - 20)}V${r1(yb - 7 * k)}" stroke="#b89a6a" stroke-width="${r1(2.2 * k)}"/><path d="M${r1(a)} ${r1(b - 20)}V${r1(yb - 7 * k)}" stroke="#8a6f45" stroke-width="${r1(.6 * k)}" stroke-dasharray="1.4 1.4"/><ellipse cx="${r1(a)}" cy="${r1((b + yb) / 2 - 4)}" rx="${r1(2.6 * k)}" ry="${r1(3 * k)}" fill="#a88a5a"/>`;
    s += `<ellipse class="lr-luz" cx="${r1(a)}" cy="${r1(yb + 2)}" rx="${r1(26 * k)}" ry="${r1(26 * k)}" fill="url(#ipfBulbo)"/><rect x="${r1(a - 2.2 * k)}" y="${r1(yb - 7 * k)}" width="${r1(4.4 * k)}" height="${r1(4 * k)}" fill="#3a3a38"/><circle cx="${r1(a)}" cy="${r1(yb + 2.2 * k)}" r="${r1(5.2 * k)}" fill="#ffe2a6" opacity=".9"/><path d="M${r1(a - 2 * k)} ${r1(yb + 4 * k)}q${r1(2 * k)} ${r1(-5 * k)} ${r1(4 * k)} 0" fill="none" stroke="#ff9a2e" stroke-width="${r1(.7 * k)}"/>`;
  });
  return fhSvg(s, defs);
}

/* placa redonda luminosa da IP, de bandeira, presa no poste da direita (gira conforme a caminhada; ver profundidade()) */
const lrBandeira = fem => `<span class="lr-bandeira" data-r="29" aria-hidden="true"><i class="lr-braco"></i><span class="lr-disco">${lrIPDisco(fem)}</span></span>`;
/* a baia de uma loja desenhada pelas fotos: letreiro próprio, o interior em três planos, a fachada fixa por cima */
/* ---------- Grupo Guaratiba (loja 3): o prédio do grupo, por fora e por dentro (fotos e vídeos de 11/dez) ----------
   O prédio fica na entrada, antes do Sorriso Baiano, e é o único de dois andares: vidro com moldura grafite (o de cima,
   espelhado) e telhado de telha. Entram os dois vãos da frente, cada um com 4,1 m entre os pilares, na escala das outras
   lojas (--rs): o da esquerda, todo de vidro, e o da placa, com a porta. x = 0 é o pilar do meio; o vão de vidro vai de -394
   a -15 e o da placa de 15 a 394. (O terceiro vão, o do café, é a casa do Sorriso Baiano, que vem logo depois.)
   Térreo: mais alto que o das lojas da varanda, como no prédio. A bandeira de quatro vidros tem 87 cm, as três basculantes
   abrem para fora (fecham com a loja fechada) e a porta é de perfil preto. A faixa grafite (306 a 340 cm) separa os andares,
   e a placa azul, na proporção real (4,4 x 1), fica na base do andar de cima. O andar de cima sobe até o beiral, logo acima
   do telhado da varanda (--ggE no CSS): é o prédio mais alto do shopping, como nas fotos.
   Por dentro, a mesma sala vista de cada vão, com o olho na frente dele (ggVista): pelo vão de vidro, a escada flutuante que
   sobe pela parede da esquerda até o vão do forro, os quadros e as arandelas, a figueira, as poltronas brancas e a mesa de
   madeira maciça; pelo vão da porta, o balcão de pedra com o GG aceso, a recepcionista, o mural de folhas amarelas com o GG
   e as letras brancas, os pendentes de palha e o sino de bronze ao lado da porta (ele balança quando o mouse passa).
   O saguão de verdade tem pé-direito duplo; aqui o forro de esteira com os caibros fica a 3,6 m. */
const GG = { XL: -395, XR: 412, T: 360, ZF: 560 };
const GG_PAR = { F: "#5b5c53", E: "#55564e", D: "#5f6057" };
const GG_OLHO = { e: -205, d: 205 };
const ggVista = (v, fn) => { const a = FH.ex; FH.ex = GG_OLHO[v]; try { return fn(); } finally { FH.ex = a; } };
const ggSvg = (corpo, defs = "") => `<svg viewBox="-480 -306 960 306" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs ? `<defs>${defs}</defs>` : ""}${corpo}</svg>`;
/* o símbolo: dois anéis em "G"; o segundo é o primeiro girado 180°, e a diagonal de cada um passa por cima da ponta do outro.
   Unidades do desenho: anéis de raio 40 (no meio do traço), centros em x = -36 e x = 36; o todo mede 171 x 99. */
const GG_G = "M-36 0H-15Q-6 0 -1.4 20A40 40 0 1 1 -5.4 -25.7";
const ggSimbolo = (c1, c2, w = 19) => `<g fill="none" stroke-width="${w}" stroke-linejoin="round"><path d="${GG_G}" stroke="${c1}"/><path d="${GG_G}" transform="rotate(180)" stroke="${c2}"/><path d="M-15 0Q-6 0 -1.4 20" stroke="${c1}"/></g>`;
/* a placa azul da fachada: símbolo, divisória, nome em duas linhas, @ e telefone, nas posições da foto (placa real de 4,4 x 1) */
function ggPlaca() {
  return `<span class="gg-placa" aria-hidden="true"><svg viewBox="0 0 440 100" focusable="false">
    <g transform="translate(141 38) scale(.567)">${ggSimbolo("#e99a35", "#2aa0ba")}</g><path d="M204 21V57" stroke="#e8e5dc" stroke-width="1.4"/>
    <g font-family="Jost,system-ui,sans-serif" font-weight="500" fill="#ece8dd"><text x="214" y="38" font-size="27" textLength="85" lengthAdjust="spacingAndGlyphs">GRUPO</text><text x="214" y="61" font-size="27" textLength="137" lengthAdjust="spacingAndGlyphs">GUARATIBA</text>
    <text x="92" y="88" font-size="12.5" textLength="104" lengthAdjust="spacingAndGlyphs" fill="#dde3f0">@grupoguaratiba</text><text x="277" y="88" font-size="12.5" font-weight="700" textLength="71" lengthAdjust="spacingAndGlyphs" fill="#fff">73 99820-9084</text></g></svg></span>`;
}
/* o andar de cima e o telhado. O vidro de cima é espelhado, como no prédio (fotos de 11/dez): ele mostra o céu atrás de
   quem olha, na cor do céu da cena (--ceu), mais fundo no alto e mais claro perto do horizonte; azul de dia, lilás no fim
   da tarde, azul-escuro à noite. Embaixo aparecem as copas dos coqueiros do outro lado da rua, e o reflexo desliza quando
   você caminha (ggReflexo, com --px, como os planos das vitrines). Por cima, num desenho esticado
   (preserveAspectRatio="none": só retas e degradês), a luz do saguão à noite, a sombra do beiral, o tom de cada vidro, as
   juntas e os pilares grafite. O beiral (viga, forro e testeira) fica em centímetros, e o telhado de quatro águas é a
   mesma telha da varanda. Sem caibros à mostra: desenhados de frente, eles pareciam canos. */
function ggAlto() {
  let luz = "", tom = "", jun = "", mol = "", vid = "";
  const tons = [.05, -.035, .028, -.012, -.028, .042, -.04, .022];
  [[-394, -15], [15, 394]].forEach(([a, b], k) => {
    const w = b - a, r = `x="${a}" width="${w}"`;
    luz += `<rect ${r} height="100"/>`; vid += `<rect ${r} height="100"/>`; mol += `<rect ${r} height="100"/>`;
    for (let i = 0; i < 4; i++) {
      const x0 = r1(a + w * i / 4), t = tons[k * 4 + i];
      if (i) jun += `M${x0} 0V100`;
      tom += `<rect x="${x0}" width="${r1(w / 4)}" height="100" fill="${t > 0 ? "#fff" : "#000"}" fill-opacity="${Math.abs(t)}"/>`;
    }
  });
  const pil = `<rect x="-430" width="36" height="100"/><rect x="-15" width="30" height="100"/><rect x="394" width="36" height="100"/>`;
  const espelho = `<span class="gg-espelho"><i>${ggReflexo()}</i></span>`;
  const vidros = `<svg class="gg-vidros" viewBox="-430 0 860 100" preserveAspectRatio="none" focusable="false"><defs>
      ${csLin("ggNoiteS", [[0, "#ffd699", .95], [.45, "#e3a05a", .55], [1, "#b2702f", .32]])}
      <linearGradient id="ggSombraB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".05" stop-color="#000" stop-opacity=".26"/><stop offset=".2" stop-color="#000" stop-opacity=".08"/><stop offset=".36" stop-color="#000" stop-opacity="0"/></linearGradient>
      <linearGradient id="ggPilarA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>
    <g class="gg-acesa" fill="url(#ggNoiteS)">${luz}</g>${tom}<g fill="url(#ggSombraB)">${vid}</g>
    <path d="${jun}" stroke="#11171b" stroke-width="1.2" vector-effect="non-scaling-stroke"/><g fill="none" stroke="#151617" stroke-width="2" vector-effect="non-scaling-stroke">${mol}</g>
    <g fill="#4a4845">${pil}</g><g fill="url(#ggPilarA)">${pil}</g></svg>`;
  // o beiral: y = 0 é a base da viga (o alto do vidro); para cima, negativo, como nos outros desenhos
  const beiral = `<svg class="gg-beiral" viewBox="-470 -60 940 60" focusable="false">
    <rect x="-470" y="-50" width="940" height="22" fill="#3a2a1b"/><path d="M-470 -44H470M-470 -38H470M-470 -33H470" stroke="#58412a" stroke-width=".7" opacity=".7"/>
    <rect x="-432" y="-30" width="864" height="30" fill="#4a4845"/><rect x="-432" y="-30" width="864" height="1.6" fill="#6c6a65"/><rect x="-432" y="-3" width="864" height="3" fill="#2f2e2c"/>
    <rect x="-470" y="-58" width="940" height="9" fill="#2e2219"/><rect x="-470" y="-58" width="940" height="1.8" fill="#8a5a3a"/></svg>`;
  // as cumeeiras do telhado de quatro águas: as duas espigas e o pedaço da cumeeira do meio (mesmo y do beiral)
  const cumeeira = `<svg class="gg-cumeeira" viewBox="-470 -100 940 42" focusable="false"><path d="M-468 -58.5L-430 -96.5H430L468 -58.5" fill="none" stroke="#6d2a14" stroke-width="5" stroke-linejoin="round"/><path d="M-469 -60.5L-431 -98.3H431L469 -60.5" fill="none" stroke="#c0643f" stroke-width="1.4" stroke-linejoin="round" opacity=".75"/></svg>`;
  return `<div class="gg-alto" aria-hidden="true"><span class="gg-telhado"></span>${cumeeira}${espelho}${vidros}${beiral}</div>`;
}
/* o que o vidro de cima reflete, numa camada 44% mais larga que o vidro e centrada nele, que desliza com a caminhada:
   nuvens claras (mais com o céu nublado), três brilhos largos e inclinados e as copas dos coqueiros do outro lado da rua,
   em silhueta (os mesmos coqueiros do horizonte, pretos e translúcidos). Unidades em cm (--rs): x = 0 no meio do vidro e
   y = 0 na base dele. O coqueiro da direita fica alto, acima da placa azul, que cobre a base do vidro desse vão. */
function ggReflexo() {
  const nuv = [[-470, -88, 140, 17], [-190, -58, 110, 12], [120, -96, 160, 19], [440, -66, 120, 14]]
    .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/><ellipse cx="${x + rx * .3}" cy="${r1(y - ry * .55)}" rx="${r1(rx * .5)}" ry="${r1(ry * .95)}"/>`).join("");
  const brilho = [[-330, 150], [-128, 30], [300, 120]]
    .map(([x, w]) => `<rect x="${x}" y="-1000" width="${w}" height="1200" transform="rotate(22 ${x + w / 2} 0)"/>`).join("");
  const svg = `<svg viewBox="-619 -900 1238 1000" preserveAspectRatio="xMidYMax slice" focusable="false"><defs>
      <radialGradient id="ggNuvem"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".6" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="ggBrilho"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <g class="gg-nuvens" fill="url(#ggNuvem)">${nuv}</g><g class="gg-brilho" fill="url(#ggBrilho)">${brilho}</g></svg>`;
  // [x do meio, largura da copa, altura do meio da copa acima da base do vidro, semente, espelhado, opacidade]
  const coq = [[-322, 112, 46, 4, 0, 1], [-178, 70, 22, 15, 1, .7], [336, 132, 98, 12, 1, 1]].map(([x, cw, ch, seed, inv, op]) => {
    const w = cw / .95, h = w * 1.5, base = ch - h * .707;
    return `<b style="left:calc(50% + ${r1(x - w / 2)} * var(--rs));width:calc(${r1(w)} * var(--rs));height:calc(${r1(h)} * var(--rs));bottom:calc(${r1(base)} * var(--rs));opacity:${op}">${coqueiro({ cor: "#000", seed, inv })}</b>`;
  }).join("");
  return svg + `<span class="gg-coqueiros">${coq}</span>`;
}/* o térreo, fixo: o vão de vidro (quatro vidros inteiros) e o vão da placa (a bandeira de quatro vidros, os vidros fixos
   embaixo das basculantes, os montantes e as travessas grafite). As basculantes (.gg-basc) e a porta (.gg-porta) são
   elementos à parte, para abrir e fechar com transição. */
function ggFachada() {
  const G = "#4a4845", Y = y => -y;
  const vid = [[-394, 4, -15, 300], [15, 213, 394, 300], [15, 4, 203, 110], [300, 4, 394, 110]];
  let ceu = "", ref = "";
  vid.forEach(([a, y0, b, y1]) => {
    const w = b - a;
    ceu += `<rect x="${a}" y="${Y(y1)}" width="${w}" height="${Math.min(110, y1 - y0)}" fill="url(#ggFCeu)"/>`;
    ref += `<path d="M${a + w * .08} ${Y(y0)}L${a + w * .2} ${Y(y0)}L${a + w * .36} ${Y(y1)}L${a + w * .24} ${Y(y1)}Z"/><path d="M${a + w * .62} ${Y(y0)}L${a + w * .66} ${Y(y0)}L${a + w * .82} ${Y(y1)}L${a + w * .78} ${Y(y1)}Z"/>`;
  });
  let jun = ""; for (let i = 1; i < 4; i++) jun += `M${r1(-394 + 379 * i / 4)} -300V-4`;
  // revestimento grafite fora dos vãos, a travessa de cima, a da bandeira, os montantes e as travessas das basculantes
  let f = `<rect x="-460" y="-306" width="66" height="306"/><rect x="394" y="-306" width="66" height="306"/><rect x="-394" y="-306" width="788" height="6"/><rect x="15" y="-213" width="379" height="6"/>`;
  f += `<rect x="108" y="-300" width="4" height="87"/><rect x="108" y="-207" width="4" height="207"/><rect x="203" y="-300" width="4" height="300"/><rect x="298" y="-300" width="4" height="300"/>`;
  f += `<rect x="15" y="-114" width="188" height="4"/><rect x="300" y="-114" width="94" height="4"/>`;
  return `<svg class="lr-fachada" viewBox="-460 -306 920 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><linearGradient id="ggFCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="lr-ceu-a"/><stop offset="1" class="lr-ceu-b"/></linearGradient></defs>
    <g class="lr-ceu">${ceu}</g><g class="lr-reflexo" fill="#fff">${ref}</g><path d="${jun}" stroke="#1b1d1e" stroke-width="1.1"/><rect x="-394" y="-300" width="379" height="296" fill="none" stroke="#151617" stroke-width="1.6"/>
    <g fill="${G}">${f}</g><rect x="-394" y="-4" width="788" height="4" fill="#2a2928"/><rect x="207" y="-1.4" width="91" height="1.4" fill="#77736c"/></svg>`;
}
const ggBasculantes = () => [[61.5, 93], [155.5, 93], [348.5, 91]].map(([x, w]) => `<span class="gg-basc" style="--x:${x};--w:${w}" aria-hidden="true"></span>`).join("");

/* uma folha do mural (traço amarelo sobre a parede): contorno, nervura do meio e nervuras paralelas.
   p(u, v) leva da parede para a tela; o miolo tem a cor da parede, para a folha da frente cobrir a de trás, como no mural */
function ggFolha(p, u, v, L, ang, W, cor) {
  const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const P = (t, o) => { const w = W * Math.sin(Math.PI * Math.pow(Math.min(1, t), .7)) * o + .07 * L * Math.sin(Math.PI * t);
    const [x, y] = p(u + t * L * ca - w * sa, v + t * L * sa + w * ca); return `${r1(x)} ${r1(y)}`; };
  let c = "M" + P(0, 0);
  for (let t = .07; t <= 1.001; t += .07) c += "L" + P(t, 1);
  for (let t = .93; t > 0; t -= .07) c += "L" + P(t, -1);
  let n = "M" + P(0, 0); for (let t = .125; t <= 1.001; t += .125) n += "L" + P(t, 0);
  for (let t = .1; t < .86; t += .068) n += `M${P(t, 0)}L${P(t + .1, .95)}M${P(t, 0)}L${P(t + .1, -.95)}`;
  return `<path d="${c}Z" fill="${cor}" stroke="#d6aa38" stroke-width="1.25" stroke-linejoin="round"/><path d="${n}" fill="none" stroke="#d6aa38" stroke-width=".9"/>`;
}
/* as folhas do mural: no fundo (u = x) e na parede da direita (u = profundidade); [u, altura, comprimento, ângulo, meia largura] */
const GG_MURAL_F = [[-250, 10, 210, 66, 34], [-170, 175, 160, 30, 28], [-100, -15, 220, 90, 36], [-40, 110, 170, 118, 30], [-215, 240, 150, 150, 26], [-120, 270, 150, 14, 26],
  [5, 30, 190, 62, 32], [95, 170, 150, 28, 26], [175, -10, 210, 84, 34], [275, 20, 180, 112, 30], [355, -20, 240, 96, 36], [405, 150, 160, 150, 28], [145, 210, 150, 12, 24],
  [40, 265, 160, 22, 28], [240, 280, 150, 168, 26], [330, 240, 140, 40, 24]];
const GG_MURAL_D = [[40, 10, 220, 68, 36], [150, -20, 250, 58, 40], [250, 40, 210, 82, 36], [330, 130, 180, 48, 32], [420, -10, 240, 76, 38], [470, 160, 170, 112, 30],
  [90, 180, 170, 30, 30], [200, 210, 150, 122, 28], [530, 50, 180, 96, 30], [120, 270, 150, 18, 28], [360, 280, 160, 160, 28], [470, 250, 140, 30, 26]];
/* a sala vista de um vão (v = "e", o de vidro, ou "d", o da porta) */
function ggSala(v) {
  return ggVista(v, () => {
    const R = rnd(v === "e" ? 334 : 330), { XL, XR, T, ZF } = GG, id = "gg" + v, porta = v === "d";
    let defs = csHalo(id + "HaloS", "#ffdca6", .8) + `<clipPath id="${id}ClipF"><path d="${fhQ([[XL, 0, ZF], [XL, T, ZF], [XR, T, ZF], [XR, 0, ZF]])}"/></clipPath>`;
    if (porta) defs += `<clipPath id="${id}ClipD"><path d="${fhQ([[XR, 0, 0], [XR, T, 0], [XR, T, ZF], [XR, 0, ZF]])}"/></clipPath>`;
    let s = lrSala(R, { XL, XR, T, ZF, teto: "#7a5a37", parE: GG_PAR.E, parD: GG_PAR.D, fundo: GG_PAR.F, piso: "#8c8d89", junta: 120, cJunta: "#a1a29e" });
    // teto de esteira: as taliscas finas atravessadas
    let est = ""; for (let z = 4; z < ZF; z += 7) est += `M${fhXY(XL, T - .3, z)}L${fhXY(XR, T - .3, z)}`;
    s += `<path d="${est}" stroke="#4f3921" stroke-width=".55" opacity=".6"/>`;
    // o mural de folhas amarelas: no fundo e na parede da direita (cada parede recortada no próprio plano)
    const pF = (u, h) => fhPt(u, h, ZF - .5), pD = (u, h) => fhPt(XR - .5, h, u);
    s += `<g clip-path="url(#${id}ClipF)">${GG_MURAL_F.map(f => ggFolha(pF, ...f, GG_PAR.F)).join("")}</g>`;
    if (porta) s += `<g clip-path="url(#${id}ClipD)">${GG_MURAL_D.map(f => ggFolha(pD, ...f, GG_PAR.D)).join("")}</g><path fill="#000" opacity=".1" d="${fhQ([[XR, 0, 0], [XR, T, 0], [XR, T, ZF], [XR, 0, ZF]])}"/>`;
    // o GG e as letras brancas em relevo no fundo, sobre o mural
    const nome = (cor, d) => `<g font-family="Jost,system-ui,sans-serif" font-weight="500" fill="${cor}" transform="translate(${d} ${d})"><text x="78" y="-197" font-size="21" textLength="64" lengthAdjust="spacingAndGlyphs">GRUPO</text><text x="78" y="-174" font-size="21" textLength="106" lengthAdjust="spacingAndGlyphs">GUARATIBA</text></g>`;
    s += lrG(189, ZF - 1, `<g transform="translate(31 -195) scale(.36)"><g transform="translate(5 5)" opacity=".45">${ggSimbolo("#22231f", "#22231f")}</g>${ggSimbolo("#dc8a3b", "#2262c6")}</g><path d="M70 -215V-175" stroke="#ecebe5" stroke-width="2.2"/>${nome("#272823", 1.6)}${nome("#f3f2ed", 0)}`);
    if (!porta) {
      // quadros e arandelas na parede da esquerda, acima da escada
      [[150, 214, 214, 272], [300, 362, 272, 330]].forEach(([za, zb, ya, yb]) => {
        s += `<path fill="#7d6436" d="${fhQ([[XL + .5, ya, za], [XL + .5, yb, za], [XL + .5, yb, zb], [XL + .5, ya, zb]])}"/>`;
        s += `<path fill="#22211d" d="${fhQ([[XL + 1, ya + 5, za + 4], [XL + 1, yb - 5, za + 4], [XL + 1, yb - 5, zb - 4], [XL + 1, ya + 5, zb - 4]])}"/>`;
        s += `<path fill="#a07a3a" opacity=".55" d="${fhQ([[XL + 1.2, ya + 14, za + 18], [XL + 1.2, yb - 12, za + 26], [XL + 1.2, yb - 18, zb - 16], [XL + 1.2, ya + 18, zb - 22]])}"/>`;
      });
      [[250, 254], [410, 312]].forEach(([z, y]) => {
        const [a, b] = fhPt(XL + 1, y, z), k = fhK(z);
        s += `<g class="lr-luz"><path fill="url(#${id}HaloS)" d="M${r1(a - 2 * k)} ${r1(b - 3 * k)}L${r1(a + 7 * k)} ${r1(b - 34 * k)}L${r1(a - 9 * k)} ${r1(b - 34 * k)}ZM${r1(a - 2 * k)} ${r1(b + 3 * k)}L${r1(a + 7 * k)} ${r1(b + 34 * k)}L${r1(a - 9 * k)} ${r1(b + 34 * k)}Z"/></g><rect x="${r1(a - 3 * k)}" y="${r1(b - 5 * k)}" width="${r1(5 * k)}" height="${r1(10 * k)}" fill="#141414"/>`;
      });
    }
    // vão da escada no forro (fundo, à esquerda); o alto da escada aparece também pelo vão da porta, no canto
    s += `<path fill="#2b231a" d="${fhQ([[XL, T, 440], [-280, T, 440], [-280, T, ZF], [XL, T, ZF]])}"/><path fill="#ffcf8a" opacity=".12" class="lr-luz" d="${fhQ([[XL, T, 460], [-290, T, 460], [-290, T, ZF], [XL, T, ZF]])}"/>`;
    // caibros roliços e as duas terças (os que passam pelo vão da escada param antes dele)
    let cai = "", bri = "";
    for (let x = XL + 23; x < XR; x += 46) {
      const z1 = x < -270 ? 440 : ZF;
      cai += `M${fhXY(x - 5, T - 1, 0)}L${fhXY(x + 5, T - 1, 0)}L${fhXY(x + 5, T - 1, z1)}L${fhXY(x - 5, T - 1, z1)}Z`;
      bri += `M${fhXY(x - 1.6, T - 1.4, 0)}L${fhXY(x + 1.4, T - 1.4, 0)}L${fhXY(x + 1.4, T - 1.4, z1)}L${fhXY(x - 1.6, T - 1.4, z1)}Z`;
    }
    s += `<path fill="#a47a48" d="${cai}"/><path fill="#d9b67f" opacity=".75" d="${bri}"/>`;
    [[500, -280], [330, XL]].forEach(([z, x0]) => {
      s += `<path fill="#6b4d2d" d="${fhQ([[x0, T - 20, z], [XR, T - 20, z], [XR, T - 20, z + 18], [x0, T - 20, z + 18]])}"/><path fill="#94703f" d="${fhQ([[x0, T - 20, z], [XR, T - 20, z], [XR, T - 1, z], [x0, T - 1, z]])}"/><path stroke="#c9a06a" stroke-width=".9" d="M${fhXY(x0, T - 8, z)}L${fhXY(XR, T - 8, z)}"/>`;
    });
    // a escada flutuante: degraus brancos presos na parede da esquerda, da frente para o fundo; guarda-corpo de vidro com pinças pretas
    const E = { x0: XL, x1: -300, z0: 50, run: 25, rise: 18, e: 5 };
    let pin = "";
    for (let i = 19; i >= 0; i--) {
      const za = E.z0 + E.run * i, zb = za + E.run, yt = E.rise * (i + 1), yb = yt - E.e;
      if (yb > T) continue;
      s += `<path fill="#c6c4bd" d="${fhQ([[E.x1, yb, za], [E.x1, yt, za], [E.x1, yt, zb], [E.x1, yb, zb]])}"/>`;
      s += yt < FH.olho ? `<path fill="#f2f1ec" d="${fhQ([[E.x0, yt, za], [E.x1, yt, za], [E.x1, yt, zb], [E.x0, yt, zb]])}"/>` : `<path fill="#a9a7a0" d="${fhQ([[E.x0, yb, za], [E.x1, yb, za], [E.x1, yb, zb], [E.x0, yb, zb]])}"/>`;
      s += `<path fill="#dcdad3" d="${fhQ([[E.x0, yb, za], [E.x1, yb, za], [E.x1, yt, za], [E.x0, yt, za]])}"/>`;
      if (i % 2 === 0 && yt + 24 < T) pin += `M${fhXY(E.x1 + 1, yt, za + 12)}L${fhXY(E.x1 + 1, yt + 24, za + 12)}`;
    }
    const inc = E.rise / E.run, zT = E.z0 + (T - E.rise) / inc, zC = E.z0 + (T - E.rise - 95) / inc;
    s += `<path fill="#d4e7ee" fill-opacity=".16" stroke="#eef6f8" stroke-opacity=".5" stroke-width=".6" d="${fhQ([[E.x1 + 1, E.rise, E.z0], [E.x1 + 1, T, zT], [E.x1 + 1, T, zC], [E.x1 + 1, E.rise + 95, E.z0]])}"/><path d="${pin}" stroke="#111" stroke-width="1.5"/>`;
    return ggSvg(s, defs);
  });
}
/* pedra rústica do balcão: pedras arredondadas em fiadas desencontradas (o ladrilho de 80 x 54 cm fecha nas bordas),
   com sombra embaixo, brilho em cima e a argamassa escura entre elas */
function ggPedra(id, R) {
  const W = 80, H = 54, C = ["#d6c9b0", "#bfae90", "#e0d5bf", "#ad9c7f", "#cbbd9f", "#b8a888", "#d3c3a2", "#c9c3b6"];
  const bolo = (rx, ry) => { const n = 6, p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + R() * .5, k = .8 + R() * .34; p.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); }
    const m = (a, b) => `${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}`;
    return `M${m(p[n - 1], p[0])}` + p.map((a, i) => `Q${r1(a[0])} ${r1(a[1])} ${m(a, p[(i + 1) % n])}`).join("") + "Z"; };
  let s = `<rect width="${W}" height="${H}" fill="#6b6152"/>`;
  [[0, 18, 2, 0], [18, 36, 3, 13], [36, 54, 2, 27]].forEach(([y0, y1, n, off]) => {
    const w = W / n;
    for (let i = 0; i < n; i++) {
      const cx = off + w * (i + .5), cy = (y0 + y1) / 2 + (R() - .5) * 1.6, d = bolo(w / 2 * 1.02, (y1 - y0) / 2 * .98), cor = C[Math.floor(R() * C.length)];
      [0, -W].forEach(dx => { const x = cx + dx; if (x + w / 2 < 0 || x - w / 2 > W) return;
        s += `<g transform="translate(${r1(x)} ${r1(cy)})"><path d="${d}" fill="#4f473b" transform="translate(1 1.3)"/><path d="${d}" fill="${cor}"/><path d="${d}" fill="#fff" opacity=".14" transform="translate(-1 -1.2) scale(.66)"/></g>`; });
    }
  });
  return `<pattern id="${id}" width="${W}" height="${H}" patternUnits="userSpaceOnUse">${s}</pattern>`;
}
/* móveis do saguão (em cm, de frente): poltrona branca de braços largos com a madeira aparente e a mesa de madeira maciça */
const GG_POLTRONA = `<path fill="#d4d0c8" d="M-34 -86h68v48h-68z"/><path fill="#f1efea" d="M-31 -83h62v42h-62z"/><path fill="#e2dfd8" d="M-34 -44h68v16h-68z"/><path fill="#f5f3ee" d="M-30 -46h60v6h-60z"/>` +
  `<path fill="#eeebe5" d="M-45 -63h12v45h-12zM33 -63h12v45h-12z"/><path fill="#c2935a" d="M-47 -61h3V0h-3zM44 -61h3V0h-3zM-45 -20h90v3h-90z"/><path fill="#000" opacity=".12" d="M-34 -28h68v4h-68z"/>`;
const GG_MESA = `<path fill="#4b3220" d="M-50 -26h18V0h-18zM32 -26h18V0h-18z"/><path fill="#6b482c" d="M-64 -40h128v14h-128z"/><path d="M-62 -35c20 -2 40 2 62 -1s40 1 60 -1M-60 -30c26 1 52 -2 120 0" stroke="#4a311f" stroke-width=".8" fill="none"/>`;
function ggMeio(v) {
  return ggVista(v, () => {
    // a mesma semente nas duas vistas: as pedras do balcão e os fios de palha saem iguais pelos dois vãos
    const R = rnd(331), { T } = GG, id = "gg" + v;
    const defs = csHalo(id + "HaloM", "#ffd59a", .85) + `<pattern id="${id}Trama" width="3.2" height="3.2" patternUnits="userSpaceOnUse"><path d="M0 0L3.2 3.2M3.2 0L0 3.2" stroke="#9c6a35" stroke-width=".55"/></pattern>` +
      ggPedra(id + "Pedra", R) + csLin(id + "SombraB", [[0, "#000", .28], [.25, "#000", 0], [.8, "#000", 0], [1, "#000", .3]]);
    // pendentes: a luminária de bambu trançado (três gomos), com o fio subindo até o teto
    const fio = (x, z, y) => `<path d="M${fhXY(x, T, z)}L${fhXY(x, y, z)}" stroke="#2a241f" stroke-width=".7"/>`;
    const gomos = "M-10 -288Q-19 -287 -19 -279Q-23 -272 -21 -263Q-18 -252 -12 -248H12Q18 -252 21 -263Q23 -272 19 -279Q19 -287 10 -288Z";
    const bambu = (x, z) => fio(x, z, 288) + lrG(x, z, `<g class="lr-luz"><ellipse cx="0" cy="-262" rx="62" ry="50" fill="url(#${id}HaloM)"/></g><path fill="#d6a163" d="${gomos}"/><path fill="url(#${id}Trama)" d="${gomos}"/><path d="M-19 -279H19M-21.6 -264H21.6" stroke="#a87038" stroke-width="1.3"/><ellipse class="lr-luz" cx="0" cy="-249" rx="10" ry="2.4" fill="#fff0cc"/>`);
    // recepcionista e notebook atrás do balcão (somem com a loja fechada)
    let s = lrG(263, 352, `<path fill="#e6e1ec" d="M-18 -98Q-17 -112 0 -113Q17 -112 18 -98V-92H-18Z"/><rect x="-4" y="-123" width="8" height="13" fill="#77492f"/><ellipse cx="0" cy="-132" rx="8.6" ry="10.4" fill="#84533a"/>` +
      `<path fill="#1c1512" d="M-10 -132Q-12 -147 0 -148Q12 -147 10 -132Q9 -140 0 -141Q-9 -140 -10 -132Z"/><circle cx="0" cy="-153" r="9.6" fill="#1c1512"/><circle cx="-7" cy="-157" r="4.6" fill="#241b17"/><circle cx="6" cy="-158" r="5" fill="#241b17"/><circle cx="1" cy="-162" r="4.4" fill="#2a201b"/>`, "lr-gente");
    s += lrG(233, 334, `<path fill="#c8cbd0" d="M-16 -132H16L17 -112H-17Z"/><path fill="#a7abb1" d="M-17 -112H17V-110H-17Z"/><circle cx="0" cy="-122" r="2" fill="#e3e5e8"/>`);
    // balcão: frente de pedra, pilares de madeira de demolição, o GG aceso por trás e o tampo de madeira clara
    s += lrG(241, 300, `<rect x="-112" y="-106" width="224" height="106" fill="url(#${id}Pedra)"/><rect x="-112" y="-106" width="224" height="106" fill="url(#${id}SombraB)"/>` +
      `<g class="lr-luz"><ellipse cx="0" cy="-54" rx="84" ry="46" fill="url(#${id}HaloM)"/></g><g transform="translate(0 -54) scale(.42)"><g transform="translate(4 5)" opacity=".35">${ggSimbolo("#000", "#000")}</g>${ggSimbolo("#dc8a3b", "#2262c6")}</g>` +
      `<path fill="#3a2a20" d="M-128 -108h18V0h-18zM110 -108h18V0h-18z"/><path d="M-124 -100v92M-117 -104v96M114 -100v94M121 -104v98" stroke="#55402f" stroke-width="1.2"/>`);
    s += `<path fill="#b5875a" d="${fhQ([[107, 106, 296], [375, 106, 296], [375, 113, 296], [107, 113, 296]])}"/><path fill="#d2a772" d="${fhQ([[107, 113, 296], [375, 113, 296], [375, 113, 372], [107, 113, 372]])}"/>`;
    // o pendente de palha desfiada sobre o balcão
    let fios = "", fios2 = "";
    for (let x = -22; x <= 22; x += 2.2) { const y1 = -207 + R() * 9; fios += `M${r1(x)} -298L${r1(x * 1.05)} ${r1(y1)}`; if (R() < .45) fios2 += `M${r1(x + 1)} -296L${r1(x * 1.05 + 1)} ${r1(y1 + 3)}`; }
    s += fio(277, 330, 304) + lrG(277, 330, `<g class="lr-luz"><ellipse cx="0" cy="-250" rx="70" ry="64" fill="url(#${id}HaloM)"/></g><path fill="#cfa36a" d="M-22 -276Q-22 -305 0 -305Q22 -305 22 -276L24 -210L-24 -210Z"/><path d="${fios}" stroke="#a87a45" stroke-width=".7"/><path d="${fios2}" stroke="#f0d19e" stroke-width=".6"/>` +
      `<g class="lr-luz" fill="#fff4d6"><circle cx="-8" cy="-232" r="1.6"/><circle cx="7" cy="-246" r="1.4"/><circle cx="-2" cy="-221" r="1.3"/><circle cx="12" cy="-226" r="1.2"/></g>`);
    // os pendentes de bambu (um perto do balcão, outro sobre a sala de estar) e a segunda poltrona, junto do pilar do meio
    s += bambu(135, 270) + bambu(-140, 230) + lrG(-5, 165, GG_POLTRONA);
    // figueira no vaso branco, ao pé da escada (só se vê pelo vão de vidro)
    if (v === "e") {
      let fo = ""; [[-15, -94, -38], [13, -106, 32], [-5, -121, -12], [17, -84, 52], [-21, -72, -62], [4, -134, 6], [-17, -110, -30], [21, -120, 42], [1, -98, 4], [-9, -82, -20]].forEach(([x, y, a], i) =>
        fo += `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="12" transform="rotate(${a} ${x} ${y})" fill="${["#2c4a2a", "#3f6338", "#52763f"][i % 3]}"/>`);
      s += lrG(-275, 150, `<path d="M0 -36V-124M0 -62L-15 -78M0 -82L15 -100M0 -102L-10 -116" stroke="#5a4a2e" stroke-width="1.6" fill="none"/>${fo}<path fill="#ecebe6" d="M-17 -38h34l-3 38h-28z"/><path fill="#d2d0ca" d="M-17 -38h34v4h-34z"/>`);
    }
    return ggSvg(s, defs);
  });
}
/* sino de bronze no quadro de madeira, ao lado da porta (como no saguão); balança quando o mouse passa pela loja */
function ggSino(br) {
  return `<path fill="#9c7246" d="M-28 -188h7V0h-7zM21 -188h7V0h-7z"/><path fill="#83592f" d="M-34 -194h68v10h-68z"/><path fill="#8c6238" d="M-38 -6h24v6h-24zM14 -6h24v6h-24z"/><path d="M-25.5 -182V-6M23.5 -182V-6" stroke="#c99e69" stroke-width="1.2" opacity=".55"/>` +
    `<g class="gg-sino"><path d="M0 -184v9" stroke="#3a2c1e" stroke-width="2.2"/><path fill="url(#${br})" d="M-4 -175h8l1 3c8 1 11 8 11 15 0 8 1 13 6 16v3h-38v-3c5-3 6-8 6-16 0-7 3-14 11-15z"/><ellipse cx="0" cy="-138" rx="19" ry="2.6" fill="#6a4b20"/><path d="M0 -136v30" stroke="#d8cba4" stroke-width="1"/><circle cx="0" cy="-105" r="1.7" fill="#d8cba4"/></g>`;
}
/* na frente, de trás para a frente: o sino ao lado da porta, a mesa de centro (tampo visto de cima) e a poltrona junto do vidro */
function ggFrente(v) {
  return ggVista(v, () => {
    const br = "ggBronze" + v;
    return ggSvg(lrG(157, 150, ggSino(br)) + `<path fill="#87613e" d="${fhQ([[-169, 40, 125], [-41, 40, 125], [-41, 40, 175], [-169, 40, 175]])}"/>` + lrG(-105, 125, GG_MESA) + lrG(-215, 110, GG_POLTRONA),
      csLin(br, [[0, "#6f5020"], [.35, "#d6b26a"], [.6, "#b48b45"], [1, "#6a4a1d"]], false));
  });
}
/* calçada: os dois vasos de barro em ânfora, um com o arbusto cinza-esverdeado e outro com a areca, como na foto da fachada */
function ggVaso(planta) {
  const corpo = "M-15 0C-17 -6 -22 -30 -22 -52C-22 -70 -16 -80 -14 -86L-15 -90Q-16 -93 -12 -93H12Q16 -93 15 -90L14 -86C16 -80 22 -70 22 -52C22 -30 17 -6 15 0Z";
  return `<ellipse cx="4" cy="-1" rx="30" ry="5" fill="#000" opacity=".2"/><path fill="url(#ggBarro)" d="${corpo}"/><path d="M-16 -60c6 2 10 -1 15 1M4 -40c5 1 9 -2 14 0M-12 -22c4 1 8 -1 11 1" stroke="#8a3e20" stroke-width="1.1" opacity=".35" fill="none"/><path fill="#7d3a1e" opacity=".5" d="M-12 -93H12L13 -90H-13Z"/>${planta}`;
}
function ggCalcada() {
  const R = rnd(332);
  // arbusto: bolinhas de folhas em três tons
  const tons = ["", "", ""];
  for (let i = 0; i < 78; i++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()), x = Math.cos(a) * r * 30, y = -121 + Math.sin(a) * r * 23 - (1 - r) * 6, rr = 2.2 + R() * 2;
    tons[i % 3] += `M${r1(x - rr)} ${r1(y)}a${r1(rr)} ${r1(rr)} 0 1 0 ${r1(2 * rr)} 0a${r1(rr)} ${r1(rr)} 0 1 0 ${r1(-2 * rr)} 0`; }
  const arbusto = `<path d="M0 -92V-112M0 -100L-12 -114M2 -104L14 -118" stroke="#5c4b33" stroke-width="1.4" fill="none"/><path fill="#66774f" d="${tons[0]}"/><path fill="#7f9166" d="${tons[1]}"/><path fill="#9aab80" d="${tons[2]}"/>`;
  // areca: folhas arqueadas saindo do vaso, com os folíolos caídos
  let mid = "", fol = "", fol2 = "";
  const B = [0, -96];
  for (let i = 0; i < 10; i++) {
    const a = (-162 + i * 16 + (R() - .5) * 8) * Math.PI / 180, L = 64 + R() * 30;
    const C = [B[0] + Math.cos(a) * L * .55, B[1] + Math.sin(a) * L * .7 - 22], P = [B[0] + Math.cos(a) * L, B[1] + Math.sin(a) * L * .45 + 6];
    mid += `M${B[0]} ${B[1]}Q${r1(C[0])} ${r1(C[1])} ${r1(P[0])} ${r1(P[1])}`;
    for (let t = .14; t < .98; t += .075) {
      const q = [(1 - t) * (1 - t) * B[0] + 2 * (1 - t) * t * C[0] + t * t * P[0], (1 - t) * (1 - t) * B[1] + 2 * (1 - t) * t * C[1] + t * t * P[1]];
      const dx = 2 * (1 - t) * (C[0] - B[0]) + 2 * t * (P[0] - C[0]), dy = 2 * (1 - t) * (C[1] - B[1]) + 2 * t * (P[1] - C[1]), n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, len = 15 * (1 - t * .55);
      [-1, 1].forEach(sd => { const e = [q[0] + (-uy * sd * .85 + ux * .5) * len, q[1] + (ux * sd * .85 + uy * .5) * len + 5];
        const seg = `M${r1(q[0])} ${r1(q[1])}L${r1(e[0])} ${r1(e[1])}`; if (R() < .3) fol2 += seg; else fol += seg; });
    }
  }
  const palmeira = `<path d="${fol}" stroke="#a9b72c" stroke-width="1.6" stroke-linecap="round"/><path d="${fol2}" stroke="#d6dc56" stroke-width="1.5" stroke-linecap="round"/><path d="${mid}" stroke="#8b9526" stroke-width="1.5" fill="none"/>`;
  return `<svg class="lr-calcada" viewBox="-460 -292 920 324" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>${csLin("ggBarro", [[0, "#93462a"], [.38, "#d0794b"], [.62, "#c56c40"], [1, "#8a4124"]], false)}</defs>${lrG(80, -40, ggVaso(arbusto))}${lrG(330, -40, ggVaso(palmeira))}</svg>`;
}

/* uma vitrine com os três planos; o prédio do Grupo Guaratiba tem uma por vão (o.vitrines) */
const lrPlanos = (sala, meio, frente) => `<div class="pl-fundo">${sala}</div><div class="pl-gente">${meio}</div><div class="pl-frente">${frente}</div>`;
const lrVitrine = (planos, cls = "") => `<div class="vitrine${cls ? " " + cls : ""}"><div class="interior">${planos}</div><span class="vidro"></span><span class="enrolar"></span></div>`;
function lojaReal(l, o) {
  if (o.salas) INTERIOR[l.slug] = { salas: o.salas };
  return `<a class="bay loja-baia lr ${o.cls}" id="b-${l.slug}" href="#/${l.slug}" data-slug="${l.slug}"${o.attrs || ""}
    style="--placa:${PLACA[l.logo]};--interior:${l.cor};--tinta-loja:${l.tinta}">
    <div class="parede"></div><div class="rodape"></div>
    <div class="pilar"><span class="mao e"></span><span class="mao d"></span><i></i></div>
    <span class="luminaria"></span><span class="cone"></span>
    ${o.letreiro}
    ${o.salas ? (o.vaos || [""]).map(c => lrVitrine("", c)).join("") : lrVitrine(lrPlanos("", "", ""))}
    ${o.fachada}
    <span class="lr-viga${o.viga ? " " + o.viga : ""}" aria-hidden="true"></span>${o.postes.map(([x, w, c]) => `<span class="lr-poste${c ? " " + c : ""}" style="--x:${x};--w:${w}" aria-hidden="true"></span>`).join("")}
    ${o.porta || ""}${o.calcada}${o.extra || ""}
    <span class="aviso">Aberto</span>
    ${l.num ? `<span class="numero" aria-hidden="true">${l.num}</span>` : ""}
    <span class="derrame"></span>
    <span class="reflexo"></span><span class="reflexo-pilar"></span>
    <span class="legenda"><strong>${l.nome}${l.site ? ` <em class="selo-site">✦ site exclusivo</em>` : ""}</strong><span class="st">…</span></span>
  </a>`;
}
/* ===================== fachadas reais (16/dez, fotos de dia; tudo desenhado desde 16/dez) =====================
   As 19 lojas que tinham a vitrine padrão ganharam a frente de verdade, desenhada pelas fotos de 16/dez (na pasta do cliente,
   em assets/fotos-fachadas): postes, vidros, porta, adesivos, cartazes e calçada. Nada é foto, para não quebrar o desenho da
   varanda nem deixar o reflexo do dia preso no vidro à noite. A placa de cima é a de sempre (madeira, a cor da loja e o logo
   oficial), como pediu o Samuel em 16/dez; os recortes das fotos da v=132 saíram.
   Medidas em cm, como nas outras lojas pelas fotos: módulo de 436 cm entre as bordas de fora dos postes, vidro de 268 cm.
   O interior é um desenho simples por tipo de loja (o detalhado é do Premium) e só é montado quando a loja chega perto da
   tela (frMonta, logo depois de montar a varanda), para a página não pesar. */
const FR_INT = {};
/* a placa de cima, igual à das outras lojas, pendurada na frente da viga (o CSS a estica até a viga) */
const frPlaca = l => `<div class="placa${REDONDA.has(l.logo) ? " redonda" : ""}"><div class="placa-in"><img src="assets/logos/${l.logo}.webp" alt="" loading="lazy" decoding="async"></div></div>`;
/* porta de vidro temperado fechada: as molas do lado da dobradiça e o puxador de barra do lado que abre */
function frPorta(a, b, abre = "e") {
  const xp = abre === "e" ? a + 10 : b - 10, xm = abre === "e" ? b - 7 : a + 2;
  return `<rect x="${a}" y="-266" width="${b - a}" height="263" fill="#d6e6ec" opacity=".07"/><path d="M${a + 1} -266V-3M${b - 1} -266V-3" stroke="#cfd6da" stroke-width="1" opacity=".5"/>` +
    `<rect x="${xm}" y="-264" width="5" height="10" fill="#c9cdd0"/><rect x="${xm}" y="-13" width="5" height="10" fill="#c9cdd0"/>` +
    `<g class="fr-puxador"><path d="M${xp - 3} -88V-160M${xp + 3} -88V-160" stroke="#e2e6e8" stroke-width="2.4" stroke-linecap="round"/><path d="M${xp - 3} -98h6M${xp - 3} -150h6" stroke="#8f979c" stroke-width="2"/></g>`;
}
/* tapete na porta (o BEM-VINDO das outras lojas, com as cores trocadas) ou liso */
const frTapete = (x0, x1, f = "#2b2a27", l = "#c7a55c", liso) => liso ? (() => { const p = (x, z) => fhXY(x, 0, z); return `<path fill="${f}" d="M${p(x0, -14)}L${p(x1, -14)}L${p(x1, -62)}L${p(x0, -62)}Z"/>`; })()
  : lrTapete(x0, x1).replace("#2b2a27", f).replace(/#c7a55c|#a88a4a/g, l);
/* placa redonda de bandeira presa num poste (x do poste, topo e diâmetro em cm); o disco gira com o ângulo de quem passa */
const frBand = (x, topo, d, svg) => `<span class="lr-bandeira fr-band" data-r="${d / 2}" style="--bx:${x};--by:${topo};--bd:${d}" aria-hidden="true"><i class="lr-braco"></i><span class="lr-disco"><svg viewBox="-50 -50 100 100" focusable="false">${svg}</svg></span></span>`;

/* ---------- kit dos interiores e da calçada (cm, origem no chão, y negativo para cima) ---------- */
const FR_GARRAFA = ["#2e7d32", "#c62828", "#f9a825", "#1565c0", "#6d4c41", "#ef6c00", "#eceff1", "#00897b"];
const pick = (R, a) => a[Math.floor(R() * a.length)];
const naParede = (x, y, s, z) => lrG(x, z, `<g transform="translate(0 ${-y})">${s}</g>`);
const kMesa = (t = "#8a5a33", p = "#3e2a1c", w = 72) => `<rect x="${-w / 2}" y="-77" width="${w}" height="5" rx="1" fill="${t}"/><rect x="${-w / 2 + 3}" y="-72" width="${w - 6}" height="2.4" fill="#000" opacity=".18"/><path d="M${-w / 2 + 5} -72V0M${w / 2 - 5} -72V0" stroke="${p}" stroke-width="3.6"/>`;
const kCadeira = (c = "#3a2a1e", s = 1) => `<g transform="scale(${s} 1)"><path fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round" d="M-17 0V-46M17 0V-46"/><rect x="-20" y="-49" width="40" height="5" rx="1.5" fill="${c}"/><rect x="-21" y="-96" width="6" height="50" rx="2" fill="${c}"/></g>`;
const kConj = (t, p, c, w) => `<g transform="translate(-50 0)">${kCadeira(c, 1)}</g><g transform="translate(50 0)">${kCadeira(c, -1)}</g>${kMesa(t, p, w)}`;
const kBalcao = (w, h, f, t, x = "") => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${f}"/><rect x="${-w / 2}" y="${-h + 1}" width="${w}" height="3" fill="#000" opacity=".15"/><rect x="${-w / 2 - 3}" y="${-h - 4}" width="${w + 6}" height="5" rx="1" fill="${t}"/>${x}`;
function kQuadro(R, w, h, fundo, tinta, n = 6) {
  let s = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="2" fill="${fundo}"/>`;
  const lh = (h - 12) / n;
  for (let i = 0; i < n; i++) { const y = -h + 8 + i * lh;
    s += `<rect x="${-w / 2 + 6}" y="${r1(y)}" width="${r1(w * (.32 + R() * .3))}" height="${r1(lh * .36)}" fill="${tinta}" opacity=".85"/><rect x="${w / 2 - 20}" y="${r1(y)}" width="14" height="${r1(lh * .36)}" fill="${tinta}" opacity=".85"/>`; }
  return s;
}
function kGeladeira(R, cor = "#c62828", w = 62, h = 196) {
  let s = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="3" fill="${cor}"/><rect x="${-w / 2 + 5}" y="${-h + 24}" width="${w - 10}" height="${h - 42}" rx="2" fill="#1c262b"/><rect x="${-w / 2 + 5}" y="${-h + 6}" width="${w - 10}" height="13" rx="2" fill="#fff" opacity=".88"/>`;
  for (let y = -h + 24; y < -40; y += 28) { s += `<rect x="${-w / 2 + 6}" y="${y + 26}" width="${w - 12}" height="1.6" fill="#9fb3bd" opacity=".6"/>`;
    for (let x = -w / 2 + 8; x < w / 2 - 11; x += 6.6) { const bh = 12 + R() * 9; s += `<rect x="${r1(x)}" y="${r1(y + 26 - bh)}" width="4.8" height="${r1(bh)}" rx="1.4" fill="${pick(R, FR_GARRAFA)}"/>`; } }
  return s + `<rect class="lr-luz" x="${-w / 2 + 5}" y="${-h + 24}" width="${w - 10}" height="${h - 42}" fill="#e8f6ff" opacity=".2"/><rect x="${w / 2 - 9}" y="${-h + 60}" width="2.4" height="40" rx="1" fill="#e6e6e6"/>`;
}
function kEstante(R, w, h, n, mad, item) {
  let s = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${mad}"/><rect x="${-w / 2 + 3}" y="${-h + 3}" width="${w - 6}" height="${h - 6}" fill="#000" opacity=".22"/>`;
  const p = (h - 6) / n;
  for (let i = 1; i <= n; i++) { const y = -h + 3 + i * p; s += item(R, -w / 2 + 5, y - 2, w - 10, p - 7) + `<rect x="${-w / 2}" y="${r1(y - 2)}" width="${w}" height="3" fill="${mad}"/>`; }
  return s;
}
const itGarrafas = cores => (R, x0, y, w, hl) => { let s = ""; for (let x = x0 + 2; x < x0 + w - 6; x += 6 + R() * 2) { const c = pick(R, cores), h = Math.min(hl, 18 + R() * 8);
  s += `<rect x="${r1(x)}" y="${r1(y - h * .72)}" width="5" height="${r1(h * .72)}" rx="1.5" fill="${c}"/><rect x="${r1(x + 1.6)}" y="${r1(y - h)}" width="1.8" height="${r1(h * .3)}" fill="${c}"/>`; } return s; };
const itCaixas = cores => (R, x0, y, w, hl) => { let s = "", x = x0 + 1; for (;;) { const bw = 6 + R() * 12, bh = Math.min(hl, 7 + R() * 17); if (x + bw > x0 + w) break;
  s += `<rect x="${r1(x)}" y="${r1(y - bh)}" width="${r1(bw)}" height="${r1(bh)}" rx=".8" fill="${pick(R, cores)}"/><rect x="${r1(x + 1)}" y="${r1(y - bh + 2)}" width="${r1(bw - 2)}" height="${r1(bh * .22)}" fill="#fff" opacity=".3"/>`; x += bw + 1 + R() * 3; } return s; };
const itFrutas = cores => (R, x0, y, w) => { let s = ""; for (let x = x0 + 2; x < x0 + w - 20; x += 23) { const c = pick(R, cores);
  for (let j = 0; j < 6; j++) s += `<circle cx="${r1(x + 3 + j * 2.9)}" cy="${r1(y - 11 - (j % 2) * 2.4)}" r="3.1" fill="${c}"/>`;
  s += `<rect x="${r1(x)}" y="${r1(y - 10)}" width="20" height="10" fill="#b98d55"/><path d="M${r1(x)} ${r1(y - 5)}h20" stroke="#8e6a3c" stroke-width=".8"/>`; } return s; };
/* luminárias do teto (em coordenadas da sala): pendente de cúpula ou painel de LED, com o halo que acende à noite */
function kPendente(x, z, y, T, cor, halo) { const [a, b] = fhPt(x, T, z), [c, d] = fhPt(x, y, z), k = fhK(z);
  return `<path d="M${r1(a)} ${r1(b)}V${r1(d)}" stroke="#2a2a2a" stroke-width="${r1(Math.max(.4, .7 * k))}"/><path fill="${cor}" d="M${r1(c - 13 * k)} ${r1(d + 10 * k)}Q${r1(c)} ${r1(d - 7 * k)} ${r1(c + 13 * k)} ${r1(d + 10 * k)}Z"/><ellipse class="lr-luz" cx="${r1(c)}" cy="${r1(d + 15 * k)}" rx="${r1(36 * k)}" ry="${r1(19 * k)}" fill="url(#${halo})"/><circle class="lr-luz" cx="${r1(c)}" cy="${r1(d + 10 * k)}" r="${r1(3.4 * k)}" fill="#fff6d8"/>`; }
function kPainel(x, z, T, halo) { const k = fhK(z), [a, b] = fhPt(x, T - 2, z);
  return `<path fill="#fbfbf8" d="${fhQ([[x - 22, T - .5, z - 22], [x + 22, T - .5, z - 22], [x + 22, T - .5, z + 22], [x - 22, T - .5, z + 22]])}"/><ellipse class="lr-luz" cx="${r1(a)}" cy="${r1(b + 6 * k)}" rx="${r1(44 * k)}" ry="${r1(17 * k)}" fill="url(#${halo})"/>`; }
function kPlanta(R, h = 80, vaso = "#e7e2d8", folha = "#3e7b3a", n = 9) {
  let s = "";
  for (let i = 0; i < n; i++) { const ang = (-75 + i * 150 / (n - 1) + (R() - .5) * 12) * Math.PI / 180, L = h * (.55 + R() * .45), ex = Math.sin(ang) * L * .6, ey = -30 - Math.cos(ang) * L;
    s += `<path fill="${folha}" opacity="${(.78 + R() * .22).toFixed(2)}" d="M0 -30Q${r1(ex * .25 - 7)} ${r1(ey * .62)} ${r1(ex)} ${r1(ey)}Q${r1(ex * .25 + 7)} ${r1(ey * .55)} 0 -30Z"/>`; }
  return s + `<path fill="${vaso}" d="M-13 0L-16 -30H16L13 0Z"/><rect x="-17" y="-33" width="34" height="5" rx="1.5" fill="${vaso}"/><path d="M-13 0L-16 -30H-9L-7 0Z" fill="#000" opacity=".1"/>`;
}
const kPoltrona = (c = "#d8c7a8", s = "#c3b08f") => `<path fill="${c}" d="M-34 -40V-86Q-34 -96 -24 -96H24Q34 -96 34 -86V-40Z"/><rect x="-42" y="-64" width="13" height="42" rx="6" fill="${s}"/><rect x="29" y="-64" width="13" height="42" rx="6" fill="${s}"/><rect x="-31" y="-48" width="62" height="20" rx="5" fill="${s}"/><path d="M-33 -22L-35 0M33 -22L35 0" stroke="#6b5a44" stroke-width="2.4"/>`;
const kMesaEsc = (t = "#b08a5e", w = 120) => `<rect x="${-w / 2}" y="-76" width="${w}" height="4" fill="${t}"/><rect x="${-w / 2 + 6}" y="-72" width="${w - 12}" height="24" fill="${t}" opacity=".6"/><path d="M${-w / 2 + 4} -72V0M${w / 2 - 4} -72V0" stroke="${t}" stroke-width="3.4"/>`;
const kMonitor = () => `<rect x="-20" y="-112" width="40" height="26" rx="1.6" fill="#1b1c1e"/><rect class="lr-luz" x="-18" y="-110" width="36" height="22" fill="#3d5a74"/><rect x="-2" y="-86" width="4" height="9" fill="#2a2a2a"/><rect x="-9" y="-78" width="18" height="2.4" fill="#2a2a2a"/>`;
const kCadEsc = (c = "#1d1e20") => `<rect x="-20" y="-106" width="40" height="48" rx="8" fill="${c}"/><rect x="-22" y="-57" width="44" height="9" rx="4" fill="${c}"/><rect x="-2" y="-48" width="4" height="36" fill="#55585b"/><path d="M-22 -5H22" stroke="#3a3b3d" stroke-width="3" stroke-linecap="round"/>`;
const kLavadora = (h = 88) => `<rect x="-30" y="${-h}" width="60" height="${h}" rx="3" fill="#f3f4f5"/><rect x="-30" y="${-h}" width="60" height="13" rx="3" fill="#dfe3e6"/><rect class="lr-luz" x="10" y="${-h + 4}" width="14" height="5" rx="1" fill="#7fc3e6"/><circle cy="${-h / 2 + 4}" r="21" fill="#c9d0d5"/><circle cy="${-h / 2 + 4}" r="16" fill="#577a8c" opacity=".6"/><path d="M-9 ${-h / 2 - 2}q9 -6 18 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/>`;
/* Salão do Shopping: a cadeira hidráulica vista de costas (virada para o espelho), com o reflexo dela no espelho,
   o espelho de moldura preta com a fita de luz quente e a bancada branca, e a estante dourada dos produtos */
const kCadSalao = () => `<ellipse cy="-4" rx="24" ry="5.5" fill="#26262a"/><ellipse cy="-6" rx="24" ry="5" fill="#3a3a3e"/><ellipse cy="-7" rx="17" ry="3" fill="#c9ced2" opacity=".5"/>` +
  `<rect x="-4" y="-52" width="8" height="46" fill="#b9bfc4"/><rect x="-4" y="-52" width="3" height="46" fill="#fff" opacity=".45"/><rect x="-6" y="-24" width="12" height="5" rx="1.5" fill="#8d9398"/>` +
  `<rect x="-27" y="-60" width="54" height="11" rx="5" fill="#141416"/><rect x="-32" y="-80" width="9" height="24" rx="3.5" fill="#1a1a1d"/><rect x="23" y="-80" width="9" height="24" rx="3.5" fill="#1a1a1d"/><rect x="-33" y="-82" width="11" height="4" rx="2" fill="#c9ced2"/><rect x="22" y="-82" width="11" height="4" rx="2" fill="#c9ced2"/>` +
  `<rect x="-23" y="-120" width="46" height="64" rx="11" fill="#1f1f22"/><path d="M-11 -114V-62M0 -116V-60M11 -114V-62" stroke="#3a3a3f" stroke-width="1.6"/><rect x="-19" y="-117" width="9" height="56" rx="4.5" fill="#fff" opacity=".07"/>` +
  `<rect x="-3" y="-128" width="6" height="10" fill="#9aa0a5"/><rect x="-15" y="-142" width="30" height="15" rx="7" fill="#1f1f22"/><rect x="-11" y="-140" width="10" height="4" rx="2" fill="#fff" opacity=".1"/>`;
const kEspelhoSa = (w, h) => `<rect class="lr-luz" x="${(-w / 2 - 9)}" y="${(-h - 9)}" width="${(w + 18)}" height="${(h + 18)}" rx="6" fill="#ffd9a0" opacity=".28"/>` +
  `<rect x="${(-w / 2 - 5)}" y="${(-h - 5)}" width="${(w + 10)}" height="${(h + 10)}" rx="2" fill="#151517"/>` +
  `<rect x="${(-w / 2)}" y="${(-h)}" width="${w}" height="${h}" fill="url(#frSaEsp)"/>` +
  // no espelho: a vitrine clara lá atrás e a cadeira vista de frente, menor
  `<rect x="${(-w / 2)}" y="${r1(-h * .62)}" width="${w}" height="${r1(h * .3)}" fill="#fff" opacity=".35"/>` +
  `<g transform="translate(0 ${r1(-h * .06)}) scale(.42)" opacity=".75"><rect x="-23" y="-120" width="46" height="64" rx="11" fill="#2a2a2e"/><rect x="-27" y="-60" width="54" height="11" rx="5" fill="#222225"/><rect x="-15" y="-142" width="30" height="15" rx="7" fill="#2a2a2e"/></g>` +
  `<path d="M${(-w / 2 + 6)} ${(-h)}H${(-w / 2 + 22)}L${(-w / 2 + 4)} ${r1(-h * .3)}H${(-w / 2)}V${(-h)}Z" fill="#fff" opacity=".45"/>` +
  `<path d="M${(w / 2 - 14)} ${(-h)}H${(w / 2 - 8)}L${(w / 2 - 20)} ${r1(-h * .55)}H${(w / 2 - 26)}Z" fill="#fff" opacity=".3"/>` +
  `<rect class="lr-luz" x="${(-w / 2 - 5)}" y="${(-h - 5)}" width="${(w + 10)}" height="2" fill="#ffe7bf"/>`;
// bancada branca de parede com o secador, a escova, o borrifador e os frascos pretos e dourados
const kBancadaSa = (R, w) => { let s = `<rect x="${(-w / 2)}" y="-86" width="${w}" height="6" rx="1.5" fill="#fbfbf9"/><rect x="${(-w / 2)}" y="-80" width="${w}" height="3" fill="#000" opacity=".12"/><rect x="${(-w / 2 + 6)}" y="-80" width="${(w - 12)}" height="16" fill="#f1f0ec"/><rect x="${(-w / 2 + 6)}" y="-65" width="${(w - 12)}" height="1.5" fill="#000" opacity=".1"/>`;
  s += `<g transform="translate(${r1(-w / 2 + 14)} -86)"><rect x="-6" y="-7" width="16" height="7" rx="3.5" fill="#1d1d20"/><rect x="-3" y="-14" width="5" height="8" rx="2" fill="#1d1d20"/><circle cx="10" cy="-3.5" r="3.5" fill="#2c2c30"/></g>`;
  s += `<g transform="translate(${r1(w / 2 - 22)} -86)">` + [[0, 13, "#151517"], [6, 16, "#c9a24e"], [12, 11, "#f4f1ea"]].map(([x, h, c]) => `<rect x="${x}" y="${(-h)}" width="5" height="${h}" rx="1.2" fill="${c}"/><rect x="${(x + 1.2)}" y="${(-h - 2.5)}" width="2.6" height="2.6" fill="${(c === "#c9a24e" ? "#151517" : "#c9a24e")}"/>`).join("") + `</g>`;
  s += `<g transform="translate(${r1(-2 + (R() - .5) * 10)} -86)"><rect x="-2" y="-12" width="4" height="12" rx="1" fill="#e9e6df"/><path d="M-2 -12h5v-3h-5z" fill="#1d1d20"/><path d="M8 -1.5h12" stroke="#1d1d20" stroke-width="2.4" stroke-linecap="round"/></g>`;
  return s; };
// estante de parede: três prateleiras de vidro com perfil dourado e os frascos dos tratamentos
const kEstanteSa = R => { let s = ``;
  [0, 1, 2].forEach(i => { const y = -150 - i * 34; s += `<rect x="-34" y="${y}" width="68" height="2.4" fill="#c9a24e"/><rect x="-34" y="${(y + 2.4)}" width="68" height="2" fill="#000" opacity=".1"/>`;
    for (let x = -30; x < 28; x += 7 + R() * 3) { const h = 12 + R() * 10, c = pick(R, ["#151517", "#c9a24e", "#f4f1ea", "#2a2a2e", "#d8b56a"]);
      s += `<rect x="${r1(x)}" y="${r1(y - h)}" width="5.4" height="${r1(h)}" rx="1.4" fill="${c}"/><rect x="${r1(x + 1.4)}" y="${r1(y - h - 2.6)}" width="2.6" height="2.8" fill="${(c === "#151517" || c === "#2a2a2e" ? "#c9a24e" : "#151517")}"/>`; } });
  return s; };
const kFiltro = (c = "#1e63c9") => `<rect x="-10" y="-92" width="20" height="78" rx="4" fill="${c}"/><rect x="-12" y="-99" width="24" height="9" rx="2" fill="#e7ecf1"/><rect x="-6" y="-88" width="3" height="68" fill="#fff" opacity=".28"/><rect x="-11" y="-15" width="22" height="4" fill="#cfd6dc"/>`;
const kFreezer = (w = 110, c = "#f2f3f4") => `<rect x="${-w / 2}" y="-86" width="${w}" height="86" rx="4" fill="${c}"/><rect x="${-w / 2 + 4}" y="-84" width="${w - 8}" height="13" rx="2" fill="#a9c6d6"/><rect class="lr-luz" x="${-w / 2 + 4}" y="-84" width="${w - 8}" height="13" rx="2" fill="#fff" opacity=".35"/><rect x="${-w / 2}" y="-10" width="${w}" height="10" fill="#4a4d50"/>`;
const kTV = (w = 90) => `<rect x="${-w / 2}" y="${r1(-w * .58)}" width="${w}" height="${r1(w * .58)}" rx="2" fill="#141516"/><rect class="lr-luz" x="${-w / 2 + 3}" y="${r1(-w * .58 + 3)}" width="${w - 6}" height="${r1(w * .58 - 6)}" fill="#3b6c8f"/>`;
const kBanqueta = (c = "#2a1d14") => `<ellipse cy="-74" rx="17" ry="4.5" fill="${c}"/><path d="M-12 -72L-15 0M12 -72L15 0M-13 -30H13" stroke="${c}" stroke-width="3"/>`;
const kCadPlastico = () => `<path fill="#f4f4f2" d="M-20 -90Q-20 -100 0 -100Q20 -100 20 -90L18 -50H-18Z"/><rect x="-22" y="-52" width="44" height="7" rx="2" fill="#e9e9e6"/><path d="M-19 -46L-22 0M19 -46L22 0" stroke="#e6e6e3" stroke-width="4"/>`;
function kGarrafeiro(R, w, h, cols, rows) {
  let s = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#9a6538"/>`;
  const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = -w / 2 + c * cw, y = -h + r * rh;
    s += `<rect x="${r1(x + 2.6)}" y="${r1(y + 2.6)}" width="${r1(cw - 5.2)}" height="${r1(rh - 5.2)}" fill="#2a1a10"/>`;
    for (let bx = x + 6; bx < x + cw - 8; bx += 7.6) { const cor = pick(R, ["#1f3b26", "#3a0f18", "#5b1a24", "#203324", "#173022", "#c9b98a"]), bh = rh - 10 - R() * 4, by = y + rh - 2.6;
      s += `<rect x="${r1(bx)}" y="${r1(by - bh * .7)}" width="5.6" height="${r1(bh * .7)}" rx="1.6" fill="${cor}"/><rect x="${r1(bx + 1.9)}" y="${r1(by - bh)}" width="1.8" height="${r1(bh * .32)}" fill="${cor}"/><rect x="${r1(bx + .6)}" y="${r1(by - bh * .46)}" width="4.4" height="${r1(bh * .18)}" fill="#efe6d2" opacity=".85"/>`; } }
  return s + `<rect class="lr-luz" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#ffd9a0" opacity=".12"/>`;
}
function kCubos(R, w, h, cols, rows, cores, mad = "#efe6d6") {
  let s = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${mad}"/>`;
  const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = -w / 2 + c * cw, y = -h + r * rh;
    s += `<rect x="${r1(x + 2.4)}" y="${r1(y + 2.4)}" width="${r1(cw - 4.8)}" height="${r1(rh - 4.8)}" fill="#faf7f1"/>` + itCaixas(cores)(R, x + 4, y + rh - 2.4, cw - 8, rh - 9); }
  return s;
}
/* calçada */
const kLixeira = (c = "#1f1f1f") => `<path fill="${c}" d="M-17 0L-19 -78H19L17 0Z"/><rect x="-21" y="-84" width="42" height="8" rx="2" fill="${c}"/><rect x="-21" y="-84" width="42" height="2" fill="#fff" opacity=".15"/><path d="M-14 -70L-13 -6" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>`;
const kBanco = (w = 120, m = "#8a5a33", encosto) => `${encosto ? `<rect x="${-w / 2}" y="-92" width="${w}" height="9" rx="2" fill="${m}"/><rect x="${-w / 2}" y="-78" width="${w}" height="7" rx="2" fill="${m}"/><path d="M${-w / 2 + 8} -92V-46M${w / 2 - 8} -92V-46" stroke="${m}" stroke-width="4"/>` : ""}<rect x="${-w / 2}" y="-47" width="${w}" height="7" rx="1.5" fill="${m}"/><rect x="${-w / 2 + 4}" y="-40" width="${w - 8}" height="2" fill="#000" opacity=".25"/><path d="M${-w / 2 + 9} -40V0M${w / 2 - 9} -40V0" stroke="${m}" stroke-width="5"/>`;
function kFolhagem(R, cores, n, h, abre = 150) { let s = "";
  for (let i = 0; i < n; i++) { const ang = (-abre / 2 + i * abre / (n - 1) + (R() - .5) * 14) * Math.PI / 180, L = h * (.6 + R() * .4), ex = Math.sin(ang) * L * .6, ey = -Math.cos(ang) * L;
    s += `<path fill="${pick(R, cores)}" d="M0 0Q${r1(ex * .2 - 9)} ${r1(ey * .6)} ${r1(ex)} ${r1(ey)}Q${r1(ex * .2 + 9)} ${r1(ey * .5)} 0 0Z"/>`; }
  return s; }
const kVasoAzul = R => `<g transform="translate(0 -74)">${kFolhagem(R, ["#c9b52a", "#7a9a2a", "#b8442a", "#e0c040", "#55772a", "#d0782a"], 13, 52)}</g><path fill="#1f4fb4" d="M-16 0L-19 -72Q-19 -77 -14 -77H14Q19 -77 19 -72L16 0Z"/><rect x="-11" y="-70" width="3" height="62" fill="#fff" opacity=".22"/>`;
const kVasoBarro = R => `<g transform="translate(0 -40)">${kFolhagem(R, ["#3f6b2a", "#4d7d32", "#2f5622", "#5b8a3a"], 16, 58, 190)}</g><path fill="#a5522c" d="M-22 -42Q-26 -20 -14 0H14Q26 -20 22 -42Z"/><rect x="-24" y="-46" width="48" height="6" rx="2" fill="#b8643a"/>`;
const kCacto = () => `<path fill="#4f7d3a" d="M-6 -40V-104Q-6 -112 0 -112Q6 -112 6 -104V-40Z"/><path fill="#5a8b41" d="M6 -70H12Q16 -70 16 -76V-92Q16 -96 19 -96Q22 -96 22 -92V-72Q22 -62 12 -62H6Z"/><path fill="#4a7536" d="M-6 -60H-11Q-15 -60 -15 -66V-80Q-15 -84 -18 -84Q-21 -84 -21 -80V-62Q-21 -52 -11 -52H-6Z"/><path fill="#8a6a4a" d="M-16 0L-18 -40H18L16 0Z"/><rect x="-19" y="-43" width="38" height="5" rx="1.5" fill="#9a7a58"/>`;
const kFloreira = R => `<g transform="translate(0 -46)">${kFolhagem(R, ["#1f4a22", "#2b5e2c", "#18401c"], 11, 62, 130)}</g><rect x="-30" y="-46" width="60" height="46" fill="#7a5232"/><path d="M-30 -34H30M-30 -22H30M-30 -10H30" stroke="#5e3d24" stroke-width="2"/>`;
const kBarril = () => `<path fill="#c8191e" d="M-26 0Q-30 -45 -26 -90H26Q30 -45 26 0Z"/><path d="M-27 -20H27M-27 -72H27" stroke="#8e1014" stroke-width="2.4"/><rect x="-29" y="-58" width="58" height="24" fill="#121212"/><text x="0" y="-48.5" text-anchor="middle" font-size="7" font-weight="700" fill="#fff" letter-spacing=".4">PASTELÃO</text><text x="0" y="-39.5" text-anchor="middle" font-size="7" font-weight="700" fill="#fff" letter-spacing=".4">PAULISTA</text><rect x="-22" y="-88" width="5" height="84" fill="#fff" opacity=".14"/>`;
const kBandeiraVento = () => `<path d="M0 0V-290" stroke="#6b6f73" stroke-width="2.4"/><path fill="#1d2b63" d="M1 -34V-268Q1 -292 24 -287Q44 -281 46 -248L42 -34Z"/><g fill="#fff" font-weight="700" font-size="14.5" transform="translate(21 -46) rotate(-90)"><text x="0" y="0">EMERGÊNCIAS</text><text x="0" y="16">ODONTOLÓGICA</text></g><rect x="-6" y="-4" width="12" height="4" fill="#3a3d40"/>`;
const kCavalete = () => `<path d="M-30 0L-24 -112H24L30 0" fill="none" stroke="#2b2d30" stroke-width="3"/><rect x="-25" y="-110" width="50" height="104" fill="#f7f8fa"/><rect x="-25" y="-110" width="50" height="16" fill="#16407f"/><circle cy="-102" r="5" fill="#fff"/><path fill="#c9a25a" opacity=".9" d="M-12 -20L-15 -74H15L12 -20Z"/><path fill="#e9d6a6" d="M-15 -74H15L14 -66H-14Z"/><g fill="#16407f" font-weight="800" font-size="6.4" text-anchor="middle"><text y="-86">SUA ÁGUA</text><text y="-9">ESTÁ ASSIM?</text></g>`;

/* interior: a sala em perspectiva com as luminárias, e as funções de cada loja para o fundo, o meio e a frente */
function frInt(o, id) {
  const R = rnd(o.seed), D = { XL: o.XL ?? -205, XR: o.XR ?? 205, T: o.T ?? 280, ZF: o.ZF ?? 330 }, halo = "frH" + id;
  let s = lrSala(R, { ...D, teto: o.teto || "#eceae4", parE: o.parE || o.par || "#e9e5dc", parD: o.parD || o.par || "#e2ddd2", fundo: o.fundo || "#efebe3", piso: o.piso || "#cfcac0", junta: o.junta ?? 60, cJunta: o.cJunta || "#b8b3a8" });
  if (o.sala) s += o.sala(R, D);
  s += o.luz === "pendente" ? [[-95, 150], [45, 150], [-95, 262], [45, 262]].map(([x, z]) => kPendente(x, z, 208, D.T, o.cLuz || "#222", halo)).join("")
    : [[-70, 140], [80, 140], [-70, 260], [80, 260]].map(([x, z]) => kPainel(x, z, D.T, halo)).join("");
  s += `<path class="lr-luz" fill="#fff5dc" opacity=".18" d="${fhQ([[-130, 0, 110], [170, 0, 110], [170, 0, 300], [-130, 0, 300]])}"/>`;
  return [fhSvg(s, csHalo(halo, o.cHalo || "#fff3d8", .85) + (o.defs || "")), fhSvg(o.meio ? o.meio(R, D) : ""), fhSvg(o.frente ? o.frente(R, D) : "")];
}

/* ---------- os vidros desenhados (16/dez): adesivos, cartazes e faixas das portas no traço da varanda ----------
   Substituem os recortes das fotos, que traziam o reflexo do dia preso no vidro. Cada desenho copia o adesivo de verdade (cores,
   textos e composição). Medidas em cm; vP põe a origem no canto de cima, à esquerda, do adesivo (x na fachada e altura do topo
   acima do chão) e o y cresce para baixo, como num cartaz. Os textos usam a Jost da página, comprimidos na largura medida na
   foto (vT); a serifa do sistema só aparece onde o próprio logo é serifado (Salão do Shopping e Oral+). */
const V_SERIF = "Georgia,'Times New Roman',serif";
const vS = v => +v.toFixed(3);
const vP = (x0, yt, s) => `<g transform="translate(${x0} ${-yt})">${s}</g>`;
/* texto: tamanho em cm; o = { p: peso, f: família, i: itálico, ls: espaço entre letras, a: âncora, c: cor, op: opacidade,
   k: [cor, largura] do contorno, w: largura final (so: só espaça as letras, sem esticar) } */
function vT(x, y, fs, t, o = {}) {
  return `<text x="${x}" y="${y}" font-size="${fs}"${o.p ? ` font-weight="${o.p}"` : ""}${o.f ? ` font-family="${o.f}"` : ""}${o.i ? ` font-style="italic"` : ""}` +
    `${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.a ? ` text-anchor="${o.a}"` : ""} fill="${o.c || "#fff"}"${o.op ? ` opacity="${o.op}"` : ""}` +
    `${o.k ? ` stroke="${o.k[0]}" stroke-width="${o.k[1]}" paint-order="stroke" stroke-linejoin="round"` : ""}${o.w ? ` textLength="${o.w}" lengthAdjust="${o.so ? "spacing" : "spacingAndGlyphs"}"` : ""}>${t}</text>`;
}
const vLG = (id, st, h) => `<linearGradient id="${id}"${h ? "" : ` x2="0" y2="1"`}>${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`;
/* contorno suave passando perto dos pontos (0 a 1), dentro da caixa x, y, w, h */
function vContorno(pts, x, y, w, h) {
  const P = pts.map(([a, b]) => [x + a * w, y + b * h]), n = P.length, m = i => { const a = P[i % n], b = P[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  let d = `M${r1(m(0)[0])} ${r1(m(0)[1])}`;
  for (let i = 1; i <= n; i++) { const c = P[i % n], e = m(i); d += `Q${r1(c[0])} ${r1(c[1])} ${r1(e[0])} ${r1(e[1])}`; }
  return d + "Z";
}

/* ---------- peças ---------- */
const vEstrela = (cx, cy, r, c) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; d += (i ? "L" : "M") + r1(cx + Math.cos(a) * q) + " " + r1(cy + Math.sin(a) * q); } return `<path fill="${c}" d="${d}Z"/>`; };
/* ícone do WhatsApp (raio em cm) */
const vZap = (x, y, r, c) => `<g transform="translate(${x} ${y}) scale(${vS(r / 9)})"><path fill="none" stroke="${c}" stroke-width="1.7" d="M-7.6 7.8L-6.5 4.6A8 8 0 1 1 -3.8 7.1Z"/><path fill="${c}" d="M-3.4 -4.6C-4.8 -3.2 -3.6 0 -1.4 2.2S3.2 4.8 4.6 3.4L4.8 2.2 2.6 1 1.6 2C.2 1.4 -1.4 -.2 -2 -1.6L-1 -2.6 -2.2 -4.8Z"/></g>`;
/* morango inteiro (r = meio comprimento) e fatia de morango em coração */
const vMorango = (x, y, r, g = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${g}) scale(${vS(r / 10)})"><path fill="#d61f2c" d="M0 10C-7 6 -10 -2 -8 -6C-6 -9.4 -2 -9 0 -8C2 -9 6 -9.4 8 -6C10 -2 7 6 0 10Z"/><path fill="#ff8a8a" opacity=".4" d="M-5.6 -4.6C-6.6 -1.4 -5.4 2.6 -3 4.6C-4.2 1.4 -4.2 -1.8 -2.4 -5.4Z"/><g fill="#ffe7a0">${[[-4, -3], [0, -4.4], [4, -3], [-5, 1], [-1.6, -.2], [2.6, .4], [5, 1.2], [-2.6, 4], [1.6, 4.4], [0, 7.2]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx=".55" ry=".85"/>`).join("")}</g><path fill="#3c9a2e" d="M0 -7L-7.4 -10L-3 -8L-6 -12.4L-1 -9.2L0 -13.4L1 -9.2L6 -12.4L3 -8L7.4 -10Z"/></g>`;
const vFatia = (x, y, r, g = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${g}) scale(${vS(r / 6)})"><path fill="#e2323c" d="M0 6C-6 2 -6.4 -4 -2.6 -4.2C-1.2 -4.2 -.3 -3.4 0 -2.4C.3 -3.4 1.2 -4.2 2.6 -4.2C6.4 -4 6 2 0 6Z"/><path fill="#ffb4b4" opacity=".8" d="M0 3.4C-3 1 -3.4 -2 -1.6 -2.2C-.8 -2.2 -.2 -1.6 0 -1C.2 -1.6 .8 -2.2 1.6 -2.2C3.4 -2 3 1 0 3.4Z"/></g>`;
/* hambúrguer: centro em x = 0, topo do pão em y = 0, largura w (altura de uns 0,8 w) */
const vHamb = w => `<g transform="scale(${vS(w / 100)})"><path fill="#c27426" d="M-48 64Q-48 78 -38 80H38Q48 78 48 64Z"/>` +
  `<path fill="#4a2616" d="M-50 48Q-52 60 -42 63H42Q52 60 50 48Q48 44 40 44H-40Q-48 44 -50 48Z"/><path d="M-44 55H44" stroke="#2e170c" stroke-width="1.4" opacity=".6"/>` +
  `<path fill="#f6c22c" d="M-50 43L-46 54L-41 46L-31 57L-23 46H23L31 57L38 46L46 54L50 43Q50 39 46 39H-46Q-50 39 -50 43Z"/>` +
  `<path fill="#5fae3a" d="M-54 40Q-48 32 -40 38Q-32 30 -24 37Q-16 30 -8 37Q0 30 8 37Q16 30 24 37Q32 30 40 38Q48 32 54 40Q46 44 40 42Q32 46 24 42Q16 46 8 42Q0 46 -8 42Q-16 46 -24 42Q-32 46 -40 42Q-46 44 -54 40Z"/>` +
  `<path fill="#d98d36" d="M-48 36Q-50 4 0 0Q50 4 48 36Q48 40 44 40H-44Q-48 40 -48 36Z"/><path fill="#f2b45e" opacity=".6" d="M-34 14Q-20 4 6 4Q-14 8 -30 22Z"/>` +
  `<g fill="#fbe9c4">${[[-30, 16], [-18, 9], [-6, 6], [8, 7], [20, 10], [31, 15], [-24, 24], [-10, 17], [4, 16], [17, 19], [28, 25], [-2, 26]].map(([a, b], i) => `<ellipse cx="${a}" cy="${b}" rx="2.2" ry="1.2" transform="rotate(${(i * 37) % 60 - 30} ${a} ${b})"/>`).join("")}</g></g>`;
/* chapéu de couro de cangaceiro, de frente (meia-lua com a aba virada e as estrelas) */
const vChapeu = (w, c = "#6e4322", c2 = "#8d5a2e", ce = "#f1c84b") => `<g transform="scale(${vS(w / 100)})"><path fill="${c}" d="M-50 6C-44 -30 44 -30 50 6C36 -6 -36 -6 -50 6Z"/><path fill="${c2}" d="M-42 0C-34 -22 34 -22 42 0C30 -8 -30 -8 -42 0Z"/><path fill="none" stroke="${ce}" stroke-width="1.6" opacity=".8" d="M-40 -2C-28 -10 28 -10 40 -2"/>${[-26, -13, 0, 13, 26].map((x, i) => vEstrela(x, r1(-13 + Math.abs(x) * .2), i === 2 ? 6.4 : 4.6, ce)).join("")}</g>`;
/* o cacto com cara do Lampião (caixa de 0 a 32 por 3 a 60) */
const vCacto = (c = "#4e9a3a") => `<path fill="${c}" d="M9 60V12C9 3 23 3 23 12V60Z"/><path fill="${c}" d="M9 36H5C1.6 36 0 34 0 30.6V22C0 18 6 18 6 22V30H9Z"/><path fill="${c}" d="M23 28H27V18C27 14 32 14 32 18V27C32 31 30 34 26 34H23Z"/><path fill="#000" opacity=".14" d="M18 6C21 7 23 9 23 12V60H18Z"/>` +
  `<ellipse cx="13.2" cy="17" rx="2.6" ry="3.4" fill="#fff"/><ellipse cx="19" cy="17" rx="2.6" ry="3.4" fill="#fff"/><circle cx="13.8" cy="17.8" r="1.3" fill="#1b1b1b"/><circle cx="18.4" cy="17.8" r="1.3" fill="#1b1b1b"/><path d="M12 24Q16 28.4 20 24Z" fill="#7a1f12" stroke="#1d2a14" stroke-width=".8"/>` +
  `<path stroke="#d8efc0" stroke-width=".5" opacity=".7" d="M10 30h-1.6M10 44h-1.6M22 38h1.6M22 50h1.6M3 25h-1.4M29 22h1.4"/>`;
/* QR code de enfeite (lado s em cm) */
function vQR(R, s) {
  const c = s / 11, q = v => r1(v * c);
  let o = `<rect width="${s}" height="${s}" rx="${q(.8)}" fill="#fff"/><g fill="#141414">`;
  [[1, 1], [7, 1], [1, 7]].forEach(([i, j]) => o += `<path d="M${q(i)} ${q(j)}h${q(3)}v${q(3)}h${q(-3)}Z" fill="none" stroke="#141414" stroke-width="${q(.6)}"/><rect x="${q(i + 1)}" y="${q(j + 1)}" width="${q(1)}" height="${q(1)}"/>`);
  for (let i = 1; i < 10; i++) for (let j = 1; j < 10; j++) if (!((i < 5 && j < 5) || (i > 6 && j < 5) || (i < 5 && j > 6)) && R() < .5) o += `<rect x="${q(i)}" y="${q(j)}" width="${q(1)}" height="${q(1)}"/>`;
  return o + "</g>";
}
/* pimenta, palmeirinha e volutas (enfeites do Acarajé e do Salão) */
const vPimenta = (x, y, L, g) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${vS(L / 16)})"><path fill="#c81e1e" d="M0 -1.8C5 -2.6 10 -1.2 14 2.2C15.8 3.8 15 4.8 13.2 3.8C9.4 1.8 5 1.6 0 1.8Z"/><path fill="#ff6a5a" opacity=".5" d="M1 -1C5 -1.6 9 -.6 12 1.4C8 .2 4 -.2 1 -.2Z"/><path d="M0 0C-1.6 -.4 -2.8 -1.6 -3 -3.2" stroke="#3f7a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`;
const vVoluta = (x, y, w, c, sw = .8) => `<g transform="translate(${x} ${y}) scale(${vS(w / 40)})" fill="none" stroke="${c}" stroke-width="${vS(sw * 40 / w)}" stroke-linecap="round"><path d="M0 10C6 2 14 2 16 8C17 12 12 13 11 10M40 10C34 2 26 2 24 8C23 12 28 13 29 10M16 8C18 14 22 14 24 8M20 12V18M14 18H26"/></g>`;
const vOrnato = (x, y, w, c, baixo) => `<g transform="translate(${x} ${y}) scale(${vS(w / 30)} ${vS(baixo ? -w / 30 : w / 30)})" fill="none" stroke="${c}" stroke-width=".7" stroke-linecap="round"><path d="M-15 1C-11 -3 -6 -3 -4 0C-3 2 -5.4 2.6 -6 1M15 1C11 -3 6 -3 4 0C3 2 5.4 2.6 6 1M-4 0Q0 3 4 0M0 -1.6V-4M-1.6 -3.4L0 -5L1.6 -3.4M-19 1.4H-15.6M15.6 1.4H19"/></g>`;
/* peixe dourado (de 0 a 100 por -6 a 44, virado para a direita) e lagosta (de -26 a 70 por -10 a 34, virada para a esquerda) */
const vDourado = g => `<path fill="#17796a" d="M30 12C45 -2 72 -6 92 6C74 3 50 5 30 12Z"/><path fill="url(#${g})" d="M8 25L-8 8L-2 25L-8 42Z"/>` +
  `<path fill="url(#${g})" d="M6 24C20 13 45 4 72 6C86 7 97 12 98 22C97 30 88 36 72 37C50 39 24 35 6 26Z"/><path fill="#17796a" d="M40 36C50 40 60 40 66 37C56 38 48 38 40 36Z"/><path fill="#cfd63a" d="M70 27L58 37L72 31Z"/>` +
  `<circle cx="89" cy="18" r="2.6" fill="#fff"/><circle cx="89.6" cy="18.2" r="1.4" fill="#111"/><path d="M93 26Q95.6 27.6 98 26" stroke="#2a4a3a" stroke-width=".7" fill="none"/>` +
  `<g fill="#2a6fd0" opacity=".7">${[[30, 20], [42, 15], [54, 12], [48, 22], [62, 17], [36, 27], [58, 26], [70, 14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.2"/>`).join("")}</g>`;
const vLagosta = () => `<g fill="none" stroke="#b83a22" stroke-width=".7" stroke-linecap="round"><path d="M12 13C2 4 -10 -4 -24 -8M12 15C-2 12 -14 13 -26 18"/><path d="M16 22L10 30M20 23L16 32M24 23L22 32M28 23L28 31"/></g>` +
  `<path fill="#d94a28" d="M12 21C6 24 -1 25 -7 24L-10 22L-7 20.6C-2 21.4 4 20 10 18.4Z"/><path fill="#d94a28" d="M12 13C7 10 1 8 -5 8.6L-8 10.6L-5 12C0 11.4 5 12.6 10 15Z"/>` +
  `<path fill="#e2552c" d="M10 17C10 11 16 8 24 8C30 8 34 11 34 16C34 22 29 25 22 25C15 25 10 22 10 17Z"/>` +
  [0, 1, 2, 3, 4].map(i => `<rect x="${r1(33 + i * 5.2)}" y="${r1(10 + i * .8)}" width="6" height="${r1(14 - i * 1.6)}" rx="2.4" fill="${i % 2 ? "#d94a28" : "#e65f30"}"/>`).join("") +
  `<path fill="#d94a28" d="M58 17L70 9L67 17L70 25Z"/><path fill="#ff9a6a" opacity=".5" d="M14 13C18 10 24 9.6 29 11C24 11 19 12 14 13Z"/><circle cx="13.4" cy="14.6" r="1" fill="#1b1b1b"/>`;

/* ---------- loja por loja ---------- */
/* Wahid: o cardápio preto de alto a baixo no vidro e a faixa laranja com o W na porta */
function vdWahid() {
  const L = "#f0702a", t = (x, y, fs, s, w, c) => vT(x, y, fs, s, { p: 700, w, c });
  const ic = (x, y, s) => `<g transform="translate(${x} ${y})" fill="none" stroke="${L}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
  const ln = y => `<path d="M15 ${y}H63" stroke="${L}" stroke-width=".9"/>`;
  let s = `<rect width="68" height="259" fill="url(#vWh1)"/>`;
  s += ic(15, 11, `<path d="M0 13H15"/><path d="M1.6 11.4Q1.6 3.4 7.5 3.4Q13.4 3.4 13.4 11.4Z"/><circle cx="7.5" cy="1.6" r="1.1"/>`);
  s += t(15, 37, 7.6, "FAÇA", 19) + t(15, 44.2, 7.6, "SEU PEDIDO", 40) + t(15, 51.4, 7.6, "NO BALCÃO", 38) + ln(58);
  s += ic(15, 66, `<path d="M0 0H22V4.4Q20 6.4 22 8.4V12.8H0V8.4Q2 6.4 0 4.4Z"/><path d="M7.4 4.8H14.6M7.4 8H14.6"/><path d="M4.6 1.6V11.2" stroke-dasharray="1.4 1.4"/>`);
  s += t(15, 88, 7.2, "SISTEMA", 30) + t(15, 95.2, 7.2, "DE SENHAS", 35) + ln(101.5);
  s += `<circle cx="25" cy="114" r="9.4" fill="none" stroke="${L}" stroke-width="1.3"/>` + vT(25, 118.6, 12.5, "%", { a: "middle", c: L, p: 500 });
  s += t(15, 132, 7, "NÃO", 15) + t(15, 139, 7, "COBRAMOS", 35) + t(15, 148.4, 10.4, "10%", 18) + t(15, 154.4, 4.4, "TAXA DE SERVIÇO", 37) + ln(161);
  s += ic(7, 168, `<path d="M1 9H17Q17 17 9 17Q1 17 1 9Z" fill="${L}"/><path d="M5.6 6.6Q4.4 4.6 5.6 2.6M9 6.6Q7.8 4.2 9 1.6M12.4 6.6Q11.2 4.6 12.4 2.6"/>`);
  s += t(28, 179, 6.8, "MACARRÃO", 34) + t(28, 187, 6.8, "NA CHAPA", 28, L) + ln(195);
  s += ic(6, 203, `<ellipse cx="9" cy="8" rx="8.6" ry="6.4"/><ellipse cx="9" cy="8" rx="5" ry="3.4"/><path d="M6 7h.1M9 6h.1M11.6 8.4h.1M8 9.6h.1" stroke-width="1.8"/>`);
  s += t(27, 207.6, 6.6, "PORÇÕES", 30) + t(27, 213.6, 4.8, "CARNE", 16) + t(27, 220, 4.2, "COM PÃO DE ALHO", 35) + t(27, 226.4, 4.2, "ARTESANAL", 23) + ln(233);
  s += ic(7, 241, `<path d="M1 16Q1 3 16 1Q16 14 1 16Z"/><path d="M1 16L10.6 6.4"/>`);
  s += t(27, 245, 6.6, "SALADAS", 28) + t(27, 251.8, 6.6, "E OPÇÃO", 25) + t(27, 258.4, 6.6, "VEGANA", 25, L);
  const W = `<g transform="translate(55 12.5)" fill="none" stroke="#3b2a20" stroke-linejoin="round"><path stroke-width="2.6" d="M-11 -5.6L-6 6L0 -2.6L6 6L11 -5.6"/><path stroke-width="2" d="M-21 .8H-13M13 -.8H21"/></g>`;
  return `<defs>${vLG("vWh1", [[0, "#2e231e"], [.5, "#1c1613"], [1, "#130f0d"]])}${vLG("vWh2", [[0, "#f6823a"], [1, "#e0621c"]])}</defs>` +
    vP(-176, 265, s) + vP(65, 141, `<rect x="2" width="108" height="25" fill="url(#vWh2)"/><rect x="2" width="108" height="1.2" fill="#fff" opacity=".22"/>${W}`);
}
/* Acarajé Costa Baiana: o prato de acarajé à esquerda e o dourado com o mapa da Bahia; a faixa dourada da porta */
const V_BAHIA = [[0, .3], [.02, .5], [.08, .62], [.2, .64], [.32, .7], [.45, .76], [.55, .86], [.66, .92], [.74, 1], [.8, .96], [.84, .84], [.83, .72], [.86, .6], [.88, .5], [.93, .44], [.98, .36], [.92, .26], [.86, .18], [.8, .08], [.7, .1], [.62, .02], [.52, .06], [.42, .04], [.34, .14], [.24, .16], [.16, .1], [.08, .2]];
function vBolinho(R, x, y, r) {
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="#94541e"/><circle cx="${r1(x - r * .1)}" cy="${r1(y - r * .12)}" r="${r1(r * .84)}" fill="#c4843a"/><circle cx="${r1(x - r * .26)}" cy="${r1(y - r * .3)}" r="${r1(r * .42)}" fill="#e0aa5a" opacity=".7"/>`;
  for (let i = 0; i < 10; i++) { const a = R() * 6.283, d = R() * r * .82; s += `<circle cx="${r1(x + Math.cos(a) * d)}" cy="${r1(y + Math.sin(a) * d)}" r="${r1(.5 + R() * .8)}" fill="${R() < .5 ? "#7a4416" : "#f0c070"}" opacity=".8"/>`; }
  return s;
}
function vdAcaraje(R) {
  let s = `<rect width="223" height="139" fill="url(#vAc1)"/>`;
  s += `<g stroke="#f6d77e" stroke-width=".6" opacity=".7" fill="none"><path d="M188 30V78H223M200 30V64M188 52H223M211 40V78M188 66H223"/></g>`;
  s += vVoluta(119, 4, 26, "#fff4d8") + vVoluta(160, 116, 50, "#fff4d8", 1);
  s += `<path fill="#fffaf0" d="${vContorno(V_BAHIA, 139, 33, 64, 74)}"/>`;
  s += vT(174, 19, 12, "acarajé", { p: 800, c: "#7d3415", w: 34 }) + vT(176, 25.4, 5.6, "Baiana", { p: 700, i: 1, c: "#c0471c", w: 15 });
  s += vT(151, 52, 9, "O Autêntico", { p: 500, i: 1, c: "#6b2a12", w: 45 }) + vT(147, 63, 10, "SABOR DA", { p: 500, c: "#b0402a", w: 56 }) + vT(147, 79, 17.5, "BAHIA", { p: 800, c: "#8a1a12", w: 44 });
  s += vPimenta(127, 36, 13, 80) + vPimenta(206, 92, 12, 72) + vPimenta(110, 126, 12, -28);
  s += `<g stroke="#fff4d8" stroke-width="1" fill="none" stroke-linecap="round"><path d="M126 112Q127 103 125 95"/><path d="M125 95Q120 92 116 95M125 95Q121 89 118 88M125 95Q127 89 131 89M125 95Q130 92 134 95M125 95Q124 90 125 87"/></g>`;
  // o prato, recortado em curva com a borda clara
  let p = `<rect width="110" height="139" fill="url(#vAc2)"/><ellipse cx="44" cy="74" rx="62" ry="64" fill="#4a3a2e"/><ellipse cx="44" cy="74" rx="56" ry="58" fill="#5e4c3e"/>`;
  for (let i = 0; i < 9; i++) p += `<path fill="${R() < .5 ? "#c9542c" : "#b4431f"}" transform="translate(${r1(2 + R() * 20)} ${r1(40 + R() * 38)}) rotate(${Math.round(R() * 360)})" d="M-4 0C-4 -4 3 -5 4 -1C3 -3 -1 -3 -1.6 .4C-1.8 2 -3 2.4 -4 0Z"/>`;
  p += `<path fill="#e9b52e" d="M-2 76C10 70 30 72 44 82C54 92 50 106 40 114C30 124 12 128 -2 126Z"/><path fill="#f6d55e" d="M2 84C14 80 28 82 36 90C26 88 14 88 2 92Z"/><path fill="#cf9a1e" opacity=".5" d="M8 104C18 108 30 106 40 112C30 118 16 118 6 114Z"/>`;
  [[22, 10, 12], [53, 20, 15], [80, 16, 11], [29, 39, 15], [79, 40, 14], [53, 50, 17], [84, 66, 14]].forEach(([x, y, r]) => p += vBolinho(R, x, y, r));
  for (let i = 0; i < 46; i++) { const x = r1(46 + R() * 50), y = r1(86 + R() * 46), w = 2.6 + R() * 3;
    p += `<rect x="${x}" y="${y}" width="${r1(w)}" height="${r1(w * (.7 + R() * .4))}" rx=".6" fill="${pick(R, ["#d8362a", "#e85a40", "#f3efe3", "#eadfc8", "#5a9a3a", "#d8362a"])}" transform="rotate(${Math.round(R() * 90)} ${x} ${y})"/>`; }
  p += `<g fill="#3e7a2a">${[[60, 96], [72, 108], [88, 100], [66, 122], [84, 120]].map(([a, b]) => `<path d="M${a} ${b}l3 -4l1.4 4.6z"/>`).join("")}</g>`;
  s += `<g clip-path="url(#vAcC)">${p}</g><path d="M95 0Q110 70 100 139" fill="none" stroke="#fbeed0" stroke-width="2.2"/>`;
  const f = `<rect width="94" height="19" fill="url(#vAc3)"/><rect width="94" height="1.2" fill="#fff" opacity=".35"/>` + vT(30, 11.4, 11, "Acarajé", { p: 800, c: "#7d3415", w: 32 }) + vT(31.5, 17, 5, "Baiana", { p: 700, i: 1, c: "#8e3a17", w: 14 }) + vVoluta(66, 4, 18, "#fff3cf", .6);
  return `<defs>${vLG("vAc1", [[0, "#eec45a"], [.5, "#e2b03c"], [1, "#d8a232"]])}${vLG("vAc2", [[0, "#3c2819"], [1, "#22160e"]])}${vLG("vAc3", [[0, "#e2c56a"], [.5, "#cfae4e"], [1, "#b8933a"]])}<clipPath id="vAcC"><path d="M0 0H95Q110 70 100 139H0Z"/></clipPath></defs>` +
    vP(-170, 138, s) + vP(78, 138, f);
}
/* Instituto Oral+: o logo dourado na película fosca (entra no vinil, por cima da película) */
const vOral = () => vP(-107, 239, `<defs>${vLG("vOr1", [[0, "#e6c56e"], [.5, "#c39a3c"], [1, "#8f6a22"]])}</defs>` +
  vT(43, 9.6, 8.6, "Instituto", { p: 700, c: "#1e2c66", a: "middle", w: 34 }) + vT(2, 35, 32, "ORAL", { f: V_SERIF, c: "url(#vOr1)", w: 72 }) +
  `<path d="M82 15V33M73 24H91" stroke="#c39a3c" stroke-width="3.4"/>` +
  `<g fill="#1e2c66"><path d="M24 41C34 35 46 35 56 39C62 41 66 41 70 39C64 45 56 45 48 42C40 39 32 39 24 41Z"/><path d="M28 46C37 41 47 41 55 44C60 46 64 46 67 44C62 49 55 49 48 47C41 45 35 45 28 46Z"/><path d="M33 51C40 47 48 47 54 49C58 51 61 51 64 49C60 53 54 54 48 52C43 51 38 50 33 51Z"/>` +
  `<circle cx="70" cy="40" r="1.7"/><path d="M68.2 42.4H71.8L71.4 50H68.6Z"/><circle cx="75.4" cy="40.6" r="1.6"/><path d="M73.8 42.8H77L76.6 50H74.2Z"/><circle cx="72.7" cy="44" r="1.2"/><path d="M71.6 45.6H73.8L73.6 50H71.8Z"/></g>`);
/* Leva & Lava: a faixa verde e azul da porta com o horário */
const vdLevaLava = () => vP(68, 174, `<path d="M0 0H44L54 17H0Z" fill="#b8da96"/><path d="M44 0H97V17H54Z" fill="#78a5e2"/>` +
  `<circle cx="6.6" cy="8.5" r="4.2" fill="none" stroke="#fff" stroke-width="1.1"/><path d="M4 9.4Q6.6 6 9.2 9.4" fill="none" stroke="#fff" stroke-width="1"/>` + vT(12.6, 11.4, 7.4, "leva&amp;lava", { p: 500, w: 27 }) +
  vT(74, 5.6, 2.6, "HORÁRIO DE FUNCIONAMENTO:", { p: 700, a: "middle", w: 34 }) + vT(74, 11.8, 6.8, "06h às 23h", { p: 700, a: "middle", w: 30 }) + vT(74, 15.4, 2, "SEGUNDA A DOMINGO", { p: 600, a: "middle", w: 19, op: .85 }));
/* Pastelão Paulista: a faixa preta com o nome no vidro e a amarela da porta com o pastel */
const vPastel = (x, y, w) => `<g transform="translate(${x} ${y}) scale(${vS(w / 16)})"><path fill="#f2c230" stroke="#3b3b3b" stroke-width=".7" d="M-7 -6Q0 -9 7 -6Q9 0 7 6Q0 9 -7 6Q-9 0 -7 -6Z"/><path d="M-6 -5.4L-5 -7M-3 -6.4L-2.6 -8M0 -6.8V-8.6M3 -6.4L2.6 -8M6 -5.4L5 -7" stroke="#c89a1e" stroke-width=".8"/>` +
  `<circle cx="-2.4" cy="-1.4" r="1.8" fill="#fff" stroke="#3b3b3b" stroke-width=".4"/><circle cx="2.4" cy="-1.4" r="1.8" fill="#fff" stroke="#3b3b3b" stroke-width=".4"/><circle cx="-2" cy="-1.2" r=".8" fill="#111"/><circle cx="2.8" cy="-1.2" r=".8" fill="#111"/><path d="M-3.4 2Q0 5.4 3.4 2Z" fill="#7a1a12"/><path d="M7 1L9.4 -1.6L10.4 -.6L9.6 .2L10.8 .8L9.4 2.4L7.4 2.6Z" fill="#fff" stroke="#3b3b3b" stroke-width=".4"/></g>`;
const vdPastelao = () => `<defs>${vLG("vPa1", [[0, "#f8d84a"], [1, "#e8bd24"]])}</defs>` +
  vP(-178, 187, `<rect width="231" height="57" fill="#232323" opacity=".94"/><rect x="71.5" y="6" width="88" height="1.6" fill="#d3222a"/><rect x="71.5" y="49.4" width="88" height="1.6" fill="#d3222a"/>` + vT(115.5, 41, 33, "PASTELÃO PAULISTA", { p: 500, a: "middle", w: 204 })) +
  vP(88, 145, `<rect width="86" height="20" fill="url(#vPa1)"/>` + vT(4, 10, 8.4, "PASTELÃO PAULISTA", { p: 800, k: ["#3b3b3b", 1.4], w: 58 }) + vT(9, 16.2, 3.9, "Do tamanho da sua fome!", { p: 600, i: 1, c: "#4b4a1e", w: 42 }) + vPastel(73, 10.5, 15));
/* Salão do Shopping: o cartaz preto e dourado da porta com a lista de serviços (a primeira letra de duas linhas fica atrás do puxador, como na foto) */
function vdSalao() {
  const G = "#d6b05a", t = (y, s, w, x = 14.5) => vT(x, y, 5.4, s, { f: V_SERIF, p: 700, c: G, w }), b = y => `<circle cx="11.4" cy="${r1(y - 1.6)}" r=".75" fill="${G}"/>`;
  let s = `<rect width="91" height="254" fill="url(#vSa1)"/><rect x="2.4" y="2.4" width="86.2" height="249.2" fill="none" stroke="${G}" stroke-width=".7"/>`;
  s += [[2.4, 2.4, 1, 1], [88.6, 2.4, -1, 1], [2.4, 251.6, 1, -1], [88.6, 251.6, -1, -1]].map(([x, y, a, c]) => `<path transform="translate(${x} ${y}) scale(${a} ${c})" fill="none" stroke="${G}" stroke-width=".7" d="M2 9V2H9M4 7Q4 4 7 4M6 2.6Q8.4 .8 10 2.6"/>`).join("");
  [["Design de sobrancelha", 25.1, 61], ["Extensão de cílios", 33.2, 51], ["Lash lifting", 41.3, 34], ["Brow lamination", 49.6, 46], ["Manicure", 58, 26], ["Pedicure", 66.2, 25], ["Unhas de Gel", 74.6, 36], ["Buço a linha", 83, 35],
    ["Progressiva", 91.6, 33], ["Selagem", 100.2, 24], ["Botox", 108.6, 16], ["Coloração", 117.2, 28], ["Cortes", 125.8, 19], ["Tratamentos:", 134.6, 36]].forEach(([n, y, w]) => s += b(y) + t(y, n, w));
  s += t(143.2, "Mirra Cosméticos, Wella", 68, 12.6) + t(151.8, "ou L’Oréal Detox;", 49, 12.6) + b(160.4) + t(160.4, "Químicas:", 28) + t(169.2, "Progressiva, Selagem,", 62, 14) + t(178, "Botox", 16, 14) +
    vT(32, 177.6, 3.8, "(orgânicos e com formol)", { f: V_SERIF, p: 700, c: G, w: 45 });
  s += vOrnato(45.5, 189.6, 30, G) + vT(45.5, 210, 18.5, "SALÃO", { f: V_SERIF, c: "url(#vSa2)", a: "middle", w: 64 }) + vT(45.5, 220.6, 7.2, "DO SHOPPING", { f: V_SERIF, c: G, a: "middle", w: 72 }) + vOrnato(45.5, 227.4, 30, G, 1);
  return `<defs>${vLG("vSa1", [[0, "#2f2926"], [1, "#1c1817"]])}${vLG("vSa2", [[0, "#f0d48a"], [.55, "#cfa64e"], [1, "#a57d2c"]])}</defs>` + vP(70, 268, s);
}
/* Nutri Hort: o painel verde de verduras com o oval do morango */
function vdNutri(R) {
  let s = `<rect width="235" height="155" fill="url(#vNu1)"/>`;
  for (let i = 0; i < 30; i++) { const x = R() * 235, y = R() * 155, c = pick(R, ["#0f6a28", "#1d8a36", "#4cc25c", "#0c5a22"]), r = 6 + R() * 9, op = (.3 + R() * .3).toFixed(2);
    if (Math.hypot((x - 127) / 70, (y - 76) / 50) < 1) continue;
    s += `<g fill="${c}" opacity="${op}">${[[0, 0], [.7, -.3], [-.6, -.4], [.1, -.8], [.4, .5]].map(([a, b]) => `<circle cx="${r1(x + a * r)}" cy="${r1(y + b * r)}" r="${r1(r * (.45 + R() * .25))}"/>`).join("")}</g>`; }
  s += `<ellipse cx="127" cy="76" rx="62" ry="44" fill="#f39a2a"/><ellipse cx="127" cy="76" rx="59.6" ry="41.8" fill="#fbfbf6"/>` + vMorango(127, 75, 22);
  s += `<rect x="77" y="70" width="100" height="19" rx="9.5" fill="#2f8f3c" stroke="#fff" stroke-width="1.4"/>` + vT(127, 84.6, 13.4, "NUTRI HORT", { p: 800, a: "middle", w: 84 }) + vT(146, 96.4, 6.4, "Boutique", { p: 500, i: 1, c: "#3d8f3a", a: "middle", w: 23 });
  s += vT(9, 40, 7.8, "Seu Hortifruti", { p: 700, w: 63 }) + vT(9, 49.4, 7.8, "em Guaratiba", { p: 700, w: 56 });
  s += vZap(172, 36, 3.6, "#fff") + vT(177.6, 38.6, 7, "73.99871-6041", { p: 700, w: 50 }) + vT(182, 45.6, 4.8, "Fazemos Delivery", { p: 700, c: "#f4e24a", w: 38 });
  s += `<g fill="none" stroke="#fff" stroke-width=".9"><circle cx="38" cy="110" r="18.4"/><path d="M32 117Q32 105 45 104Q45 116 32 117Z"/><path d="M32 117L40 109M36 113h3M38.4 110.6v-3"/></g>`;
  s += `<path id="vNu2" fill="none" d="M27.4 120.6A15 15 0 1 1 48.6 120.6"/><text font-size="3.6" font-weight="700" fill="#fff" letter-spacing="1"><textPath href="#vNu2">PRODUTOS SELECIONADOS</textPath></text>`;
  return `<defs><radialGradient id="vNu1" cx=".54" cy=".5" r=".72"><stop offset="0" stop-color="#5fd06a"/><stop offset=".45" stop-color="#2ea845"/><stop offset="1" stop-color="#0f6a2a"/></radialGradient><clipPath id="vNuP"><rect width="235" height="155"/></clipPath></defs>` + vP(-175, 158, `<g clip-path="url(#vNuP)">${s}</g>`);
}
/* Sabor Gelado: o cartaz amarelo do AMO AÇAÍ com a tigela de coração e o copo, e a faixa branca da porta */
function vdSabor(R) {
  const roxo = "#682b82", cor = "M0 30C-30 10 -40 -6 -34 -18C-28 -30 -10 -32 0 -18C10 -32 28 -30 34 -18C40 -6 30 10 0 30Z";
  let s = `<rect width="220" height="265" fill="url(#vSg1)"/><ellipse cx="100" cy="100" rx="120" ry="90" fill="#fff8d2" opacity=".42"/><ellipse cx="222" cy="170" rx="44" ry="96" fill="#f2862a" opacity=".38"/>`;
  [[47, 18, 4.6, -12], [42, 37, 4.2, 8], [47, 57, 4, -6], [100, 26, 4.4, 10], [158, 16, 4.6, -8], [174, 34, 4.4, 12], [187, 53, 4.2, -10]].forEach(([x, y, r, g]) => s += vFatia(x, y, r, g));
  s += vT(61, 74, 42, "AMO", { p: 800, c: roxo, w: 97 }) + vT(108, 106, 40, "AÇAÍ", { p: 800, c: roxo, w: 89 });
  // a tigela de coração: açaí, granola, banana, kiwi e morango
  let t = `<path fill="#3a1840" d="M-40 -40H0V40H-40Z"/><path d="M-32 -8q6 -4 12 0t12 0M-30 6q6 -4 12 0t12 0" stroke="#5a2a62" stroke-width="1.6" fill="none"/>`;
  for (let i = 0; i < 40; i++) t += `<rect x="${r1(-4 + R() * 18)}" y="${r1(-26 + R() * 30)}" width="2.4" height="2" rx=".6" fill="${R() < .5 ? "#c8954a" : "#a8742e"}"/>`;
  t += [[6, -22], [15, -16], [3, -12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#e8d070"/><circle cx="${x}" cy="${y}" r="3.8" fill="#f8eab0"/>`).join("");
  t += `<circle cx="24" cy="-6" r="9" fill="#6aa632"/><circle cx="24" cy="-6" r="6" fill="#a8d468"/><circle cx="24" cy="-6" r="2.4" fill="#eaf4c8"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${r1(24 + Math.cos(i * .785) * 4.2)}" cy="${r1(-6 + Math.sin(i * .785) * 4.2)}" r=".6" fill="#1d1d1d"/>`).join("")}`;
  t += vFatia(0, 14, 6, 180) + vFatia(10, 6, 5.4, 160) + vFatia(-8, 6, 5, 200);
  s += `<g transform="translate(68 104) scale(.95)"><path fill="#7a4a2a" d="${cor}"/><path fill="#5a2f1a" transform="scale(.92)" d="${cor}"/><g clip-path="url(#vSgC)">${t}</g></g>`;
  const fr = { p: 800, c: "#5c2a7c", k: ["#fff", 2.4] };
  s += vT(15, 158, 11.6, "Fui atrás de felicidade,", { ...fr, w: 132 }) + vT(40, 172.4, 11.6, "voltei com um", { ...fr, w: 84 }) + vT(55, 186.8, 11.6, "copo de açaí", { ...fr, w: 64 });
  // a mesa de madeira, as bananas, os morangos e o copo
  s += `<path fill="#8c5e3a" d="M0 236L220 230V265H0Z"/><path fill="#a8774a" d="M0 236L220 230V233L0 239Z"/><path stroke="#6a4226" stroke-width=".8" d="M0 248L220 244M0 258L220 255M40 239L36 265M96 237.6L94 265M152 236L154 265M200 234.6L204 265"/>`;
  s += `<g fill="#f3d23c"><path d="M112 222C118 232 132 234 142 228C134 238 116 236 112 222Z"/><path d="M118 214C124 224 138 226 146 220C138 230 122 228 118 214Z"/></g><path d="M112 222l-1.6 -1.4M118 214l-1.6 -1.4" stroke="#5a4a1a" stroke-width="1.4"/>`;
  s += vMorango(12, 244, 11, -20) + vMorango(28, 252, 10, 15) + vMorango(208, 234, 9, 10) + vMorango(200, 247, 8, -15);
  let c = `<path fill="url(#vSg2)" d="M143 172H201L194 253H150Z"/><path fill="#fff" opacity=".12" d="M148 176H155L154 250H151Z"/>`;
  for (let i = 0; i < 16; i++) { const a = R() * Math.PI, d = R(); c += `<path fill="${R() < .7 ? "#d8262e" : "#f04848"}" transform="translate(${r1(172 + Math.cos(a) * 27 * d)} ${r1(172 - Math.sin(a) * 24 * Math.sqrt(d))}) rotate(${Math.round(R() * 90)})" d="M-4 -3H4L3 3H-3Z"/>`; }
  c += `<ellipse cx="172" cy="172.6" rx="29.4" ry="3.2" fill="#4a2550"/>`;
  c += `<g transform="translate(172 196)"><circle cx="-1.6" cy="-6" r="2.8" fill="#fff"/><circle cx="1.6" cy="-6" r="2.8" fill="#fff"/><path d="M-3.6 -4.4H3.6L0 5Z" fill="#fff"/></g>` + vT(172, 210, 4.8, "SABOR GELADO", { p: 700, a: "middle", w: 34 }) + vT(172, 214, 2.4, "Sorvete e Açaí", { i: 1, a: "middle", w: 14, op: .85 });
  for (let i = 0; i < 12; i++) c += `<rect x="${r1(153 + R() * 36)}" y="${r1(236 + R() * 12)}" width="3.6" height="3.6" rx=".6" fill="${R() < .7 ? "#f6c23a" : "#8cc24a"}"/>`;
  s += c;
  const f = `<rect width="102" height="17" fill="#f7f6f2"/><g transform="translate(50 0)"><circle cx="-1.6" cy="3.6" r="2.8" fill="#f4a6c0"/><circle cx="1.8" cy="4" r="2.6" fill="#f7d56a"/><path d="M-3.4 5.6H3.4L0 12.6Z" fill="#e5ad48"/><path d="M-2 7.4L1.4 9.8M2 7.4L-1.4 9.8" stroke="#c48a2e" stroke-width=".5"/></g>` +
    vT(46.4, 12, 4.6, "SABOR", { p: 600, a: "end", c: "#5d4a3c", w: 19 }) + vT(53.6, 12, 4.6, "GELADO", { p: 600, c: "#5d4a3c", w: 23 }) + vT(50, 15.6, 2.4, "Sorvete e Açaí", { i: 1, a: "middle", c: "#8a6a4a", w: 14 }) +
    vZap(79, 10.8, 1.9, "#5d4a3c") + vT(82, 12, 3.6, "73.99842-3223", { p: 600, c: "#5d4a3c", w: 18 }) + `<circle cx="102" cy="2" r="4" fill="#f4a6c0"/><circle cx="100" cy="6" r="3" fill="#f7d56a"/>`;
  return `<defs>${vLG("vSg1", [[0, "#f8e488"], [.4, "#f5cf55"], [.75, "#eda040"], [1, "#d97a2a"]])}${vLG("vSg2", [[0, "#3a1d40"], [1, "#1c0c20"]])}<clipPath id="vSgC"><path transform="scale(.84)" d="${cor}"/></clipPath><clipPath id="vSgP"><rect width="220" height="265"/></clipPath><clipPath id="vSgF"><rect width="102" height="17"/></clipPath></defs>` +
    vP(-173, 267, `<g clip-path="url(#vSgP)">${s}</g>`) + vP(68, 141, `<g clip-path="url(#vSgF)">${f}</g>`);
}
/* Caldos & Cia: as cinco porções no alto do vidro, o filé de tilápia e o aviso do caixa */
const V_CALDOS = [["Batata Frita", "c/ Cheddar e Bacon"], ["Porção de", "Canela Suína"], ["Polpettes de", "Camarão"], ["PORÇÃO DE", "Barriguinha de Porco"], ["Porção de", "Coxinha de frango"]];
const vTabua = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${r1(cy + 1.4)}" rx="${rx}" ry="${ry}" fill="#1a0f08" opacity=".6"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#6e4630"/><ellipse cx="${cx}" cy="${r1(cy - .6)}" rx="${r1(rx * .9)}" ry="${r1(ry * .84)}" fill="#8e6040"/>`;
function vPorcao(R, k, cx, cy) {
  let s = vTabua(cx, cy + 4, 19, 9);
  const at = (n, f) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()); s += f(r1(cx + Math.cos(a) * d * 13), r1(cy + Math.sin(a) * d * 5.4)); } };
  if (k === 0) { at(28, (x, y) => `<rect x="${r1(x - .9)}" y="${r1(y - 5)}" width="1.8" height="${r1(8 + R() * 4)}" rx=".5" fill="${R() < .6 ? "#f4c64c" : "#e6aa32"}" transform="rotate(${Math.round((R() - .5) * 120)} ${x} ${y})"/>`);
    s += `<path fill="none" stroke="#f28a18" stroke-width="1.8" stroke-linecap="round" d="M${cx - 13} ${cy}q3.2 -3 6.4 0t6.4 0t6.4 0t6.4 0"/>`; at(14, (x, y) => `<rect x="${x}" y="${r1(y - 1)}" width="1.6" height="1.6" fill="#8e2a18"/>`); }
  else if (k === 1) [[-9, 1, -20], [2, -2, 15], [10, 2, -8], [-2, 4, 30]].forEach(([dx, dy, g]) => s += `<g transform="translate(${cx + dx} ${cy + dy}) rotate(${g})"><ellipse rx="7" ry="4.6" fill="#7a3e1a"/><ellipse cx="-1.4" cy="-1.2" rx="4.6" ry="2.6" fill="#a8602e"/><circle cx="7" r="1.6" fill="#efe3c6"/></g>`);
  else if (k === 2) at(9, (x, y) => `<circle cx="${x}" cy="${y}" r="3.8" fill="#b8742a"/><circle cx="${r1(x - 1)}" cy="${r1(y - 1.2)}" r="2.2" fill="#e0a852"/>`);
  else if (k === 3) at(11, (x, y) => `<g transform="rotate(${Math.round((R() - .5) * 60)} ${x} ${y})"><rect x="${r1(x - 3)}" y="${r1(y - 2.6)}" width="6" height="5.2" rx="1" fill="#b06a2a"/><rect x="${r1(x - 3)}" y="${r1(y - 2.6)}" width="6" height="1.8" rx=".8" fill="#e8b66a"/></g>`);
  else at(5, (x, y) => `<path transform="translate(${x} ${y}) rotate(${Math.round((R() - .5) * 70)})" fill="#d08a2c" d="M0 -6C2 -3 5 0 5 2.4C5 5 2.6 6 0 6C-2.6 6 -5 5 -5 2.4C-5 0 -2 -3 0 -6Z"/>`);
  return s;
}
function vdCaldos(R) {
  const Y = "#f6c445", k = ["#6a1a0e", .7];
  let f = "";
  V_CALDOS.forEach(([a, b], i) => {
    let p = `<rect width="45" height="43" fill="url(#vCd1)"/><path d="M0 0V43" stroke="#e9d6b0" stroke-width=".5" opacity=".6"/>`;
    p += i === 0 ? vT(22.5, 7.6, 6.2, a, { p: 800, i: 1, a: "middle", c: Y, k, w: 36 }) + `<rect x="7" y="9.4" width="31" height="4" rx="2" fill="#c6281e"/>` + vT(22.5, 12.4, 2.8, b, { p: 700, a: "middle", w: 28 })
      : vT(22.5, 5.4, 3.2, a, { p: 600, i: 1, a: "middle", w: r1(a.length * 1.7) }) + vT(22.5, 11.6, b.length > 12 ? 4.4 : 5.8, b, { p: 800, i: 1, a: "middle", c: Y, k, w: Math.min(r1(b.length * 2.9), 41) });
    f += `<g transform="translate(${i * 45} 0)">${p + vPorcao(R, i, 22.5, 28)}</g>`;
  });
  let t = `<rect width="48" height="44" fill="url(#vCd2)"/>` + vT(9, 8, 5.6, "Filé de Tilápia", { p: 800, i: 1, k: ["#3a120a", .6], w: 36 }) + vT(30, 12.4, 2.8, "em tiras", { p: 600, i: 1, w: 10 }) + vTabua(22, 32, 20, 9.4);
  for (let i = 0; i < 8; i++) { const x = r1(10 + i * 3.4 + R() * 2), y = r1(30 + (R() - .5) * 6); t += `<rect x="${r1(x - 7)}" y="${r1(y - 2)}" width="14" height="4" rx="2" fill="${R() < .5 ? "#d9a04a" : "#c88a36"}" transform="rotate(${Math.round(-30 + R() * 60)} ${x} ${y})"/>`; }
  t += `<circle cx="40" cy="25" r="4" fill="#f4f1e8"/><circle cx="40" cy="25" r="2.8" fill="#9cc25a"/><path d="M36 33A5 5 0 0 1 44 33Z" fill="#e9e15a"/>`;
  const c = "#59606b", pd = `<rect width="33" height="19" rx=".6" fill="#eceef0"/>` + vT(16.5, 6, 4.6, "FAÇA SEU", { p: 800, a: "middle", c, w: 24 }) + vT(16.5, 11.6, 4.6, "PEDIDO NO", { p: 800, a: "middle", c, w: 27 }) + vT(16.5, 17.4, 5.4, "CAIXA", { p: 800, a: "middle", c, w: 18 });
  return `<defs>${vLG("vCd1", [[0, "#3a2619"], [1, "#24160e"]])}${vLG("vCd2", [[0, "#4a2016"], [1, "#2a120c"]])}</defs>` + vP(-180, 252, f) + vP(-181, 208, t) + vP(5, 207, pd);
}
/* Peixaria Pedro do Peixe: o cartaz do mar com os dourados e as lagostas, e a faixa azul da porta (o logo é o oficial da loja) */
const V_PX_LOGO = "assets/logos/peixaria.webp";
function vdPeixaria(R) {
  let s = `<rect width="207" height="263" fill="url(#vPx1)"/><g fill="#fff" opacity=".1">${[[50, 26], [96, 20], [140, 24], [176, 18]].map(([x, w]) => `<path d="M${x} 110L${x - 20} 263H${x - 20 + w}Z"/>`).join("")}</g>`;
  for (let i = 0; i < 80; i++) { const r = .4 + R() * R() * 2.6; s += `<circle cx="${r1(R() * 207)}" cy="${r1(108 + Math.pow(R(), .8) * 150)}" r="${r1(r)}" fill="${r > 1.4 ? "none" : "#fff"}" stroke="#fff" stroke-width=".35" opacity="${(.35 + R() * .5).toFixed(2)}"/>`; }
  s += `<image href="${V_PX_LOGO}" x="57" y="2" width="92" height="79.5"/>`;
  s += vT(103.5, 96, 9.4, "DEUS É FIEL", { p: 600, a: "middle", c: "#263849", ls: .5, w: 66 }) + vT(103.5, 113, 9.2, "PEIXES E MARISCOS", { p: 600, a: "middle", c: "#f3f8fb", k: ["#5f7788", 1.1], w: 108 });
  s += `<g transform="translate(37.6 149) scale(.6)">${vLagosta()}</g><g transform="translate(102.7 133.8) scale(.96)">${vDourado("vPx4")}</g><g transform="translate(49.8 204) scale(.8)">${vLagosta()}</g><g transform="translate(115.8 190.4) scale(.73)">${vDourado("vPx4")}</g>`;
  s += vT(100, 243, 6.8, "DISK ENTREGA", { p: 700, w: 54 }) + vT(100, 259, 13.4, "73 99920-6693", { p: 700, w: 100 });
  const f = `<rect width="117" height="25" fill="url(#vPx2)"/><g fill="none" stroke="#fff" stroke-width=".6" opacity=".35"><path d="M0 22q6 -2 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0"/><path d="M6 3q6 -2 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0"/></g>` +
    `<circle cx="18" cy="12.5" r="10.4" fill="#fff"/><svg x="8" y="2.1" width="20.8" height="20.8" viewBox="96 12 292 292"><image href="${V_PX_LOGO}" width="480" height="415" clip-path="url(#vPx3)"/></svg>` +
    vT(72, 7.4, 5.2, "DISK ENTREGA", { p: 800, a: "middle", c: "#1c2f57", w: 34 }) + vT(72, 19.6, 11.6, "73 99920-6693", { p: 800, a: "middle", c: "#1c2f57", w: 74 });
  return `<defs>${vLG("vPx1", [[0, "#ffffff"], [.3, "#f4fafd"], [.42, "#c9ebf6"], [.55, "#66c4e8"], [.72, "#2393cd"], [1, "#0c4f8c"]])}${vLG("vPx2", [[0, "#a9def2"], [1, "#4aaedc"]])}` +
    `${vLG("vPx4", [[0, "#1c8a8a"], [.45, "#59c24a"], [.8, "#d8d62e"], [1, "#f2e24a"]])}<clipPath id="vPx3"><circle cx="242" cy="158" r="146"/></clipPath></defs>` + vP(-172, 265, s) + vP(59, 137, f);
}
/* Lampião Burger: o cartaz laranja com o hambúrguer de chapéu de couro entre os cactos, e o da porta (sem o reflexo das fotos) */
function vBorrao(R, cx, cy, rx, ry, n) { let d = ""; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, k = .9 + R() * .14 + (R() < .18 ? .12 + R() * .14 : 0); d += (i ? "L" : "M") + r1(cx + Math.cos(a) * rx * k) + " " + r1(cy + Math.sin(a) * ry * k); } return d + "Z"; }
function vPincel(R, x0, y0, x1, y1) { let t = "", b = ""; for (let i = 0; i <= 22; i++) { const x = r1(x0 + (x1 - x0) * i / 22); t += `L${x} ${r1(y0 + (R() - .5) * 6)}`; b = `L${x} ${r1(y1 + (R() - .5) * 6)}` + b; } return `M${x0 - 10} ${r1((y0 + y1) / 2)}${t}L${x1 + 12} ${r1((y0 + y1) / 2 + 4)}${b}Z`; }
function vdLampiao(R) {
  let v = `<rect width="223" height="189" fill="url(#vLp1)"/><path d="M0 0H86L30 189H0Z" fill="#ffd9a8" opacity=".16"/>` + vT(111.5, 27, 8.8, "SABOR ARRETADO DE BOM!", { p: 800, a: "middle", c: "#fde9cf", k: ["#9a3e14", 1], w: 139 });
  v += `<path fill="#2b201b" d="${vBorrao(R, 112, 106, 84, 60, 56)}"/><path fill="#2b201b" d="${vPincel(R, 18, 128, 204, 182)}"/>`;
  v += `<g transform="translate(36 62) scale(1.06)">${vCacto()}</g><g transform="translate(190 60) scale(-1.12 1.12)">${vCacto("#57a442")}</g>`;
  v += `<g transform="translate(111.5 76)">${vHamb(60)}</g><g transform="translate(111.5 76)">${vChapeu(76)}</g>`;
  v += vT(111.5, 151, 27, "LAMPIÃO", { p: 800, a: "middle", c: "#f7f2e8", w: 100 }) + vT(111.5, 176, 26, "BURGER", { p: 800, a: "middle", c: "#f7f2e8", w: 100 });
  v += `<g transform="translate(8 167)">${vQR(R, 20)}</g>`;
  let p = `<rect width="116" height="72" fill="#211813"/><g transform="translate(58 9)">${vHamb(78)}</g><rect y="118" width="116" height="81" fill="#28201b"/>`;
  p += `<g fill="none" stroke="#f3efe6" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 199V142C15 134 29 134 29 142V199"/><path d="M15 172H8C5 172 3.6 170 3.6 167V152C3.6 148 9 148 9 152V166H15"/><path d="M29 162H36V148C36 144 41.4 144 41.4 148V163C41.4 167 39.4 169 36 169H29"/><path d="M19.6 141V199M24.4 141V199" stroke-width=".8"/></g>`;
  p += `<g clip-path="url(#vLpC)"><circle cx="79" cy="186" r="19" fill="#ea782c"/><g transform="translate(79 181)">${vChapeu(30, "#2a1d18", "#3a2a22", "#fff")}</g><path d="M70 186H88M71 190H87" stroke="#2a1d18" stroke-width="1.6" stroke-linecap="round"/></g>`;
  return `<defs>${vLG("vLp1", [[0, "#f39a4c"], [1, "#de6c24"]])}<clipPath id="vLpC"><rect y="118" width="116" height="81"/></clipPath></defs>` + vP(-183, 264, v) + vP(61, 261, p);
}
/* Sander Empórium: os quatro cardápios pretos colados no vidro */
const V_PRATOS = {
  soda: `<path fill="#e8eef2" opacity=".4" d="M-5 -9H5L4 8H-4Z"/><path fill="#2e8ce0" d="M-4.6 -4H4.6L4 8H-4Z"/><path fill="#e2483a" d="M-4.2 2H4.2L4 8H-4Z"/><path d="M1 -12L2.6 -4" stroke="#f2f2f2" stroke-width=".8"/><rect x="-3" y="-3" width="2.4" height="2.4" fill="#fff" opacity=".6"/>`,
  shake: `<path fill="#c98a5a" d="M-5 -6H5L4 8H-4Z"/><path fill="#fff4e4" d="M-6 -6Q-6 -11 -2 -10Q0 -13 2 -10Q6 -11 6 -6Z"/><circle cy="-12" r="1.6" fill="#d61f2c"/><path d="M2 -14L4 -9" stroke="#e8e8e8" stroke-width=".7"/>`,
  drink: `<path fill="#f05a3a" d="M-6 -6H6L0 3Z"/><path d="M0 3V9M-3.6 9H3.6" stroke="#e8eef2" stroke-width=".8"/><circle cx="5" cy="-6" r="2.6" fill="#e8e05a"/><circle cx="5" cy="-6" r="1.6" fill="#f6f0a0"/>`,
  cuzcuz: `<ellipse cy="5" rx="9" ry="2.6" fill="#e9e4da"/><path fill="#f2c03a" d="M-7 4Q-7 -6 0 -6Q7 -6 7 4Z"/><circle cx="-2" cy="-2" r="2" fill="#fff"/><circle cx="-2" cy="-2" r=".9" fill="#f6a91e"/>`,
  batata: `<ellipse cy="5" rx="10" ry="3" fill="#5a4a3a"/><path fill="#b0743a" d="M-9 3Q-9 -6 0 -6Q9 -6 9 3Z"/><path fill="#f4d24a" d="M-7 -2Q0 -9 7 -2Q4 2 2 0Q0 4 -2 0Q-4 2 -7 -2Z"/><path d="M-3 -4l1 1M1 -5l1 1M4 -3l1 1" stroke="#c0392b" stroke-width=".8"/>`,
  paoqueijo: `<ellipse cy="6" rx="10" ry="2.8" fill="#e9e4da"/><path fill="#d9a050" d="M-8 0Q-8 -7 0 -7Q8 -7 8 0Z"/><rect x="-8.4" width="16.8" height="2.4" fill="#8a4a2a"/><rect x="-8.4" y="1.6" width="16.8" height="1.4" fill="#f4d24a"/><path fill="#c98a3c" d="M-8 3H8Q8 6 0 6Q-8 6 -8 3Z"/>`,
  baguete: `<path fill="#d9a050" d="M-11 2Q-12 -3 -6 -4H6Q12 -3 11 2Z"/><path d="M-10 1H10" stroke="#5fae3a" stroke-width="1.4"/><path d="M-9 2.6H9" stroke="#d63a2a" stroke-width="1.2"/><path fill="#c98a3c" d="M-11 3H11Q10 6 0 6Q-10 6 -11 3Z"/>`,
  tapioca: `<path fill="#f4f1e8" d="M-10 4Q-10 -8 0 -8Q10 -8 10 4Z"/><path fill="#e8c94a" opacity=".8" d="M-8 4Q-6 -2 0 -2Q6 -2 8 4Z"/><path d="M-10 4H10" stroke="#d9d2c4" stroke-width=".8"/>`,
  taco: `<path fill="#f0c040" d="M-10 4Q-10 -8 0 -8Q10 -8 10 4Z"/><path fill="#5fae3a" d="M-8 -2Q0 -8 8 -2Q4 -4 0 -4Q-4 -4 -8 -2Z"/><path fill="#a0522d" d="M-7 0Q0 -5 7 0Z"/>`
};
function vMenu(w, secs) {
  let s = `<rect width="${w}" height="${secs.reduce((a, x) => a + x[0], 0)}" fill="#1e1a16"/>`, y = 0;
  secs.forEach(([h, t1, t2, pr], i) => {
    if (i) s += `<rect y="${y}" width="${w}" height=".7" fill="#4a3f33"/>`;
    s += `<rect x="2" y="${y + 2}" width="11" height="4" rx=".6" fill="#ece5d6"/>` + vT(7.5, y + 5.1, 2.4, "SANDER", { p: 800, c: "#2a2420", a: "middle", w: 9 });
    s += vT(w - 2, y + 7, 4.4, t1, { p: 800, a: "end", c: t2 ? "#fff" : "#f5c445", w: Math.min(t1.length * 2.6, w - 16) }) + (t2 ? vT(w - 2, y + 12, 4.4, t2, { p: 800, a: "end", c: "#f5c445", w: Math.min(t2.length * 2.6, w - 6) }) : "");
    s += `<g transform="translate(${r1(w * .27)} ${r1(y + h * .6)})">${V_PRATOS[pr]}</g>`;
    for (let k = 0; k < 4; k++) s += `<rect x="${r1(w * .56)}" y="${r1(y + 16 + k * 4.2)}" width="${r1(w * .38 - (k % 2) * 3)}" height=".8" fill="#d9cfbd" opacity=".55"/>`;
    s += `<rect x="${r1(w * .56)}" y="${r1(y + h - 6)}" width="${r1(w * .38)}" height="2.6" rx=".6" fill="#f5c445" opacity=".9"/>`;
    y += h;
  });
  return s;
}
const vdSander = () => vP(-169, 262, vMenu(41, [[42.5, "SODA", "ITALIANA", "soda"], [42.5, "MILK-SHAKE", "", "shake"], [42.5, "DRINK", "ESPECIAL", "drink"], [42.5, "CUZCUZ", "", "cuzcuz"]])) +
  vP(-128, 262, vMenu(41, [[52, "BATATA", "RECHEADA", "batata"]])) + vP(-26, 260, vMenu(36, [[50, "PÃO DE", "QUEIJO", "paoqueijo"]])) +
  vP(10, 260, vMenu(37, [[42, "PÃO DE", "QUEIJO", "paoqueijo"], [42, "BAGUETE", "ESPECIAL", "baguete"], [42, "TAPIOCA", "RECHEADA", "tapioca"], [42, "TACO", "ARTESANAL", "taco"]]));
/* Armazém do Shopping: a faixa rosa de boas-vindas da porta */
const vdArmazem = () => `<defs>${vLG("vAm1", [[0, "#f2358f"], [1, "#d4146f"]])}</defs>` +
  vP(65, 140, `<rect x="3" width="104" height="17" fill="url(#vAm1)"/><rect x="3" width="104" height="1.4" fill="#fff" opacity=".25"/>` + vT(55, 12.4, 10.4, "Seja Bem Vindo!", { p: 700, i: 1, a: "middle", w: 66 }));
/* por loja (o que não tem desenho aqui continua só com o vinil branco do vidro) */
const FR_VIDRO = { "wahid": vdWahid, "acaraje-costa-baiana": vdAcaraje, "leva-e-lava": vdLevaLava, "pastelao-paulista": vdPastelao, "salao-do-shopping": vdSalao, "nutri-hort": vdNutri,
  "sabor-gelado": vdSabor, "caldos-e-cia": vdCaldos, "peixaria-pedro-do-peixe": vdPeixaria, "lampiao-burger": vdLampiao, "sander-emporium": vdSander, "armazem-do-shopping": vdArmazem };
/* o desenho dos vidros vai numa camada própria, com o enquadramento da fachada e logo atrás dela (o puxador e os perfis
   ficam na frente, como na loja de verdade) */
const frDesenho = s => `<svg class="lr-fachada fr-desenho" viewBox="-420 -292 840 306" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${s}</svg>`;

/* ---------- as 19 lojas ----------
   postes: [centro, largura, classe]; vidro e porta: de onde a onde (cm); vinil: textos brancos e películas dos vidros (os adesivos
   coloridos estão em FR_VIDRO); calcada, band: calçada e placa redonda. */
const FR = {
  "wahid": { id: "wh",
    postes: [[-196, 43], [57, 20], [197, 43]], vidro: [-175, 47], porta: [67, 175],
    // SHAWARMA em letra cursiva branca, 160g em contorno laranja, e o shawarma no cone de papel
    vinil: `<text x="-92" y="-202" font-size="23" font-weight="800" font-style="italic" fill="#fff" transform="rotate(-5 -92 -202)">SHAWARMA</text><text x="-84" y="-172" font-size="27" font-weight="800" fill="none" stroke="#f0702a" stroke-width="1.4">160g</text><text x="-22" y="-167" font-size="8" font-weight="700" fill="#fff" letter-spacing=".6">DE CARNE</text>` +
      `<g transform="translate(-78 -8) rotate(-12)"><path fill="#f1ece4" d="M0 0L-26 -104Q0 -116 26 -104Z"/><path d="M-8 -30L-14 -86M8 -30L14 -86" stroke="#e9a3a3" stroke-width="2.2"/><path fill="#7a3418" d="M-26 -104Q-20 -130 0 -128Q20 -130 26 -104Q0 -114 -26 -104Z"/><path fill="#5fa83a" d="M-28 -106q8 -12 14 -4q6 -12 14 -2q8 -10 14 0q8 -8 12 6Z"/><circle cx="-8" cy="-118" r="4" fill="#d6331f"/><circle cx="9" cy="-121" r="4" fill="#d6331f"/></g>`,
    tapete: [70, 170], calcada: () => lrG(200, -30, kLixeira()),
    int: { seed: 401, par: "#3a3633", parD: "#33302d", fundo: "#2f2b28", piso: "#8d8a85", teto: "#3a3734", cJunta: "#77736d", luz: "pendente", cLuz: "#e8641e", cHalo: "#ffd9b0",
      sala: (R, D) => naParede(-70, 150, kQuadro(R, 120, 58, "#e8641e", "#1d1d1d", 5), D.ZF - 1) + lrG(70, D.ZF - 60, kBalcao(170, 100, "#1f1f1f", "#e8641e")),
      meio: R => lrG(-100, 150, kConj("#7a4e2c", "#2a1d14", "#222")) + lrG(105, 175, kConj("#7a4e2c", "#2a1d14", "#222")) } },
  "imoveis-estruturar": { id: "es",
    postes: [[-197, 42], [57, 22], [197, 42]], vidro: [-176, 46], porta: [68, 176],
    // Compra / Venda / Aluguel / Investimento, os dois telefones e as ondas do logo, em vinil branco
    vinil: `<g fill="#fff" font-weight="500" font-size="8.6"><text x="-158" y="-234">Compra</text><text x="-158" y="-224">Venda</text><text x="-158" y="-214">Aluguel</text><text x="-158" y="-204">Investimento</text></g>` +
      `<g fill="#fff" font-weight="600" font-size="7.6"><text x="-152" y="-104">(73) 99832-3357</text><text x="-152" y="-94">(73) 99914-7925</text></g><g fill="none" stroke="#fff" stroke-width="1.2"><circle cx="-157" cy="-106.6" r="2.6"/><circle cx="-157" cy="-96.6" r="2.6"/></g>` +
      `<g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".95">${[-58, -44, -30].map(y => `<path d="M-172 ${y}q27 -11 54 0t54 0t54 0t54 0"/>`).join("")}</g>`,
    tapete: [76, 168], calcada: () => "",
    int: { seed: 402, par: "#f1efea", fundo: "#f4f2ed", piso: "#d9d5cc",
      sala: (R, D) => naParede(-30, 120, kTV(84), D.ZF - 1) + lrG(150, D.ZF - 30, kPlanta(R, 90)),
      meio: R => lrG(-70, 165, kCadEsc()) + lrG(-70, 140, kMesaEsc("#b58c5c", 130) + `<g transform="translate(-30 0)">${kMonitor()}</g><g transform="translate(40 -76) scale(.45)">${kPlanta(R, 60)}</g>`) + lrG(-110, 100, kCadEsc("#2a2b2e")) + lrG(-30, 100, kCadEsc("#2a2b2e")) } },
  "acaraje-costa-baiana": { id: "ac", viga: "fr-grama",
    postes: [[-193, 50], [64, 28, "fr-grama"], [193, 51]], vidro: [-162, 50], porta: [78, 167],
    tapete: [84, 160], calcada: () => "",
    int: { seed: 403, par: "#f1e6d2", fundo: "#f6ead6", piso: "#cbbfae", teto: "#ece4d6", luz: "pendente", cLuz: "#8b3a1a",
      sala: (R, D) => naParede(-80, 160, kQuadro(R, 110, 56, "#9b0004", "#ffe082", 5), D.ZF - 1) +
        lrG(50, D.ZF - 50, kBalcao(200, 98, "#7b2f19", "#d8d2c8", [-70, -35, 0, 35, 70].map(x => `<rect x="${x - 15}" y="-106" width="30" height="6" rx="1" fill="#c4c9cc"/><rect x="${x - 13}" y="-108" width="26" height="3" fill="${x % 70 ? "#e0a030" : "#c0461e"}"/>`).join(""))),
      meio: R => lrG(-105, 150, kConj("#8a5a33", "#3e2a1c", "#ef7d22")) + lrG(95, 160, kConj("#8a5a33", "#3e2a1c", "#ef7d22")) } },
  "instituto-oral-mais": { id: "or", viga: "fr-azul",
    postes: [[-198, 40, "fr-azul"], [35, 26, "fr-azul"], [198, 40, "fr-azul"]], vidro: [-178, 22], porta: [48, 178], abre: "d",
    // película fosca com o logo (vOral) e a lista de serviços em duas colunas
    vinil: `<rect x="-178" y="-240" width="200" height="146" fill="#f4f7fa" opacity=".5"/><g fill="#7d8a99" opacity=".7">${[0, 1].map(c => [0, 1, 2, 3, 4, 5].map(i => `<rect x="${-160 + c * 92}" y="${-168 + i * 8}" width="${54 + ((i * 7 + c * 5) % 4) * 7}" height="2.6"/>`).join("")).join("")}</g>` +
      `<rect x="56" y="-226" width="114" height="18" fill="#f4f7fa" opacity=".45"/><text x="113" y="-213" text-anchor="middle" font-size="8" font-weight="600" fill="#1d4193">Instituto Oral+</text>` + vOral(),
    tapete: [56, 150, "#1d2b63", "#9fb4dc"], calcada: () => lrG(-200, -40, kBandeiraVento()),
    int: { seed: 404, par: "#f3f5f7", fundo: "#eef1f4", piso: "#dfe3e6", cJunta: "#cdd2d6",
      sala: (R, D) => lrG(70, D.ZF - 60, kBalcao(150, 105, "#f7f7f7", "#c9d3dc", `<rect x="-60" y="-80" width="120" height="6" fill="#1d4193"/>`)) + naParede(-60, 110, `<rect x="-40" y="-60" width="80" height="60" fill="#1d4193"/><rect x="-36" y="-56" width="72" height="52" fill="#2b55b0"/><path d="M-24 -20q12 -10 24 0t24 0" stroke="#fff" stroke-width="2" fill="none"/>`, D.ZF - 1),
      frente: R => lrG(-128, 70, kPoltrona()) + lrG(-48, 70, kPoltrona()) + lrG(-88, 86, `<g transform="scale(.55)">${kPlanta(R, 70, "#efe9df")}</g>`) } },
  "leva-e-lava": { id: "ll",
    postes: [[-192, 52], [57, 22], [188, 60]], vidro: [-166, 46], porta: [68, 158],
    // os adesivos pequenos do vidro (programas de lavagem e as marcas de sabão)
    vinil: `<g>${[[-40, 196, 34, 12, "#1d6fd0"], [-34, 178, 30, 10, "#2a8ad8"], [-46, 156, 24, 9, "#f4f6f8"], [-42, 128, 36, 12, "#cfeaf7"], [-6, 186, 22, 9, "#1d6fd0"]].map(([x, y, w, h, c]) => `<rect x="${x}" y="${-y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`).join("")}<text x="-24" y="-119.5" text-anchor="middle" font-size="6" font-style="italic" font-weight="700" fill="#2a6fb8">Comfort</text></g>`,
    tapete: [74, 154, "#26323a", "#8fb8d8", 1], calcada: R => lrG(-118, -15, kVasoAzul(R)) + lrG(8, -15, kVasoAzul(R)),
    int: { seed: 405, par: "#f4f6f6", fundo: "#eef3f4", piso: "#d5dadb",
      sala: (R, D) => `<path fill="#2a7fd4" d="${fhQ([[D.XL, 150, D.ZF - .5], [D.XR, 150, D.ZF - .5], [D.XR, 162, D.ZF - .5], [D.XL, 162, D.ZF - .5]])}"/>` + [-150, -86, -22, 42].map(x => lrG(x, D.ZF - 36, kLavadora() + `<g transform="translate(0 -90)">${kLavadora(80)}</g>`)).join(""),
      meio: () => lrG(110, 160, kMesa("#f3f3f3", "#bfc5c8", 96) + `<rect x="-30" y="-92" width="36" height="15" rx="2" fill="#7fb6e0"/><rect x="10" y="-88" width="22" height="11" rx="2" fill="#f2c94c"/>`) } },
  "pastelao-paulista": { id: "pa",
    postes: [[-195, 45], [63, 20], [196, 45]], vidro: [-173, 53], porta: [73, 173],
    tapete: [80, 166], calcada: () => lrG(9, -60, kBarril()),
    int: { seed: 406, par: "#efe7d6", fundo: "#f3ead8", piso: "#bfb6a6", luz: "pendente", cLuz: "#1b1b1b",
      sala: (R, D) => naParede(-70, 158, kQuadro(R, 120, 56, "#f2c81e", "#1c1c1c", 5), D.ZF - 1) + lrG(70, D.ZF - 55, kBalcao(180, 100, "#2a2a2a", "#e8c22a")),
      meio: R => lrG(-100, 110, kConj("#8a5a33", "#3e2a1c", "#7a5232")) + lrG(100, 165, kConj("#8a5a33", "#3e2a1c", "#7a5232")) } },
  "salao-do-shopping": { id: "sa",
    postes: [[-192, 52], [60, 25], [192, 52]], vidro: [-166, 47], porta: [72, 166],
    tapete: [78, 160], calcada: () => "",
    // a placa redonda de bandeira do pilar da direita: disco preto com o rosto de perfil em dourado
    band: frBand(192, 266, 40, `<defs><linearGradient id="frSaBd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d88e"/><stop offset=".55" stop-color="#cfa64e"/><stop offset="1" stop-color="#9c7428"/></linearGradient></defs><circle r="49" fill="url(#frSaBd)"/><circle r="45" fill="#121212"/><circle r="40" fill="none" stroke="#cfa64e" stroke-width=".9"/>` +
      `<path fill="url(#frSaBd)" d="M2 -31C14 -31 21 -23 20 -12L24 -3L19.5 -1.5L20.5 3.5L18.5 5L19.5 8C18 9.5 17 10.5 15.5 11C14.5 16 10 18.5 5 17.5L5 26C-4 30 -12 28 -22 33C-29 22 -20 15 -23 3C-27 -14 -14 -31 2 -31Z"/><path d="M9 -29C0 -22 -2 -10 3 0C6 6 5 12 3 18" fill="none" stroke="#121212" stroke-width="1.8"/><path d="M-15 -14C-11 -4 -16 8 -12 20M-7 -22C-3 -10 -8 4 -4 16" fill="none" stroke="#121212" stroke-width="1" opacity=".7"/>`),
    int: { seed: 407, par: "#f7f6f3", fundo: "#f4f3f0", piso: "#e6e4e0", cJunta: "#d2cfc9", junta: 80, cHalo: "#fff1d6",
      defs: `<linearGradient id="frSaEsp" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#e4edf0"/><stop offset=".5" stop-color="#c9d7dc"/><stop offset="1" stop-color="#b3c3c9"/></linearGradient>`,
      sala: (R, D) => [-120, -30, 60].map(x => naParede(x, 92, kEspelhoSa(64, 118), D.ZF - 1) + lrG(x, D.ZF - 1, kBancadaSa(R, 78))).join("") +
        naParede(150, 0, kEstanteSa(R), D.ZF - 1) + lrG(150, D.ZF - 30, kPlanta(R, 70, "#151517", "#3e7b3a", 8)),
      // as três cadeiras de costas para o vidro e, perto da vitrine, o armário branco alto (o da foto)
      meio: () => [-120, -30, 60].map(x => lrG(x, 250, `<g transform="scale(.8)">${kCadSalao()}</g>`)).join("") +
        lrG(-178, 150, `<rect x="-26" y="-226" width="52" height="226" fill="#fafaf8"/><rect x="-26" y="-226" width="7" height="226" fill="#000" opacity=".06"/><path d="M0 -226V0M-26 -112H26" stroke="#dcdbd7" stroke-width="1.2"/><rect x="-6" y="-126" width="2" height="10" fill="#b9bcbf"/><rect x="4" y="-126" width="2" height="10" fill="#b9bcbf"/>`) } },
  "nutri-hort": { id: "nu",
    postes: [[-193, 49], [73, 23], [194, 49]], vidro: [-169, 61], porta: [84, 169],
    tapete: [92, 162], calcada: () => "",
    int: { seed: 408, par: "#f2f4ee", fundo: "#eef2ea", piso: "#cfd3c8",
      sala: (R, D) => [-120, 0].map(x => lrG(x, D.ZF - 30, kEstante(R, 110, 170, 4, "#b98d55", itFrutas(["#d62f2f", "#f2b632", "#7cb342", "#ff8f2a", "#8e3a6e", "#f4e04d"])))).join("") + lrG(130, D.ZF - 40, kGeladeira(R, "#e9ecee")),
      meio: R => lrG(-40, 150, kMesa("#b98d55", "#8e6a3c", 110) + itFrutas(["#d62f2f", "#7cb342", "#ff8f2a", "#f4e04d"])(R, -50, -77, 100)) } },
  "sabor-gelado": { id: "sg",
    postes: [[-196, 44], [58, 20], [192, 52]], vidro: [-174, 48], porta: [68, 166],
    tapete: [74, 160, "#e58fb0", "#fff3f7"], calcada: () => "",
    int: { seed: 409, par: "#fbe9ee", fundo: "#f8e3ea", piso: "#e7d9dd", cJunta: "#d6c3ca",
      sala: (R, D) => naParede(90, 160, kQuadro(R, 130, 60, "#e86a9a", "#fff", 5), D.ZF - 1) + lrG(-60, D.ZF - 40, kGeladeira(R, "#f4f4f4")),
      meio: R => lrG(110, 170, kBalcao(130, 100, "#f7f7f7", "#d9d9d9", [-48, -24, 0, 24, 48].map(x => `<rect x="${x - 10}" y="-112" width="20" height="9" rx="2" fill="${pick(R, ["#f6c7d8", "#7a3b8f", "#fff2c4", "#8b5a3c", "#c9e6b4"])}"/>`).join("") + `<rect x="-62" y="-122" width="124" height="18" fill="#dff1f7" opacity=".45"/>`)) } },
  "la-taverna": { id: "tv",
    postes: [[-191, 53], [73, 19], [194, 49]], vidro: [-165, 63], porta: [82, 169],
    tapete: [88, 162], calcada: () => "",
    int: { seed: 410, par: "#3a281d", parD: "#33231a", fundo: "#2f2018", piso: "#5a4536", teto: "#2a1d15", cJunta: "#4a372b", junta: 40, luz: "pendente", cLuz: "#c9a86a", cHalo: "#ffd8a0",
      sala: (R, D) => lrG(110, D.ZF - 1, `<g transform="translate(0 -110)">${kEstante(R, 150, 90, 2, "#4a2f1e", itGarrafas(["#1f3b26", "#3a0f18", "#c9b98a", "#5b1a24"]))}</g>`) + lrG(110, D.ZF - 60, kBalcao(190, 105, "#4a2f1e", "#9c7a4a", [-50, -30, -10].map(x => `<rect x="${x}" y="-126" width="4" height="20" fill="#c9cdd0"/><circle cx="${x + 2}" cy="-128" r="3" fill="#1d1d1d"/>`).join(""))),
      meio: () => [70, 115, 160].map(x => lrG(x, 200, kBanqueta())).join(""),
      // a estante de vinhos que ocupa o vidro inteiro
      frente: R => lrG(-51, 14, kGarrafeiro(R, 226, 256, 6, 7)) } },
  "caldos-e-cia": { id: "cd",
    postes: [[-195, 45], [56, 21], [199, 39]], vidro: [-173, 45], porta: [66, 179],
    tapete: [74, 170], calcada: () => lrG(-79, -30, kBanco(130, "#8a5a33")),
    int: { seed: 411, par: "#efe2cf", fundo: "#f3e6d1", piso: "#b9a48a", luz: "pendente", cLuz: "#5a3a22",
      sala: (R, D) => naParede(-60, 150, kQuadro(R, 120, 56, "#2a2420", "#f3e6d1", 5), D.ZF - 1),
      meio: R => lrG(60, 210, kBalcao(220, 105, "url(#frAzul)", "#8a5a33")) + lrG(-110, 130, kConj("#8a5a33", "#3e2a1c", "#7a5232")),
      defs: "" } },
  "peixaria-pedro-do-peixe": { id: "px",
    postes: [[-195, 45], [47, 23], [194, 48]], vidro: [-173, 35], porta: [58, 170],
    tapete: [66, 160], calcada: R => lrG(21, -22, kVasoBarro(R)),
    int: { seed: 412, par: "#f4f6f7", fundo: "#eef2f4", piso: "#dfe3e5", cJunta: "#c9ced1",
      sala: (R, D) => lrG(100, D.ZF - 40, kFreezer(150)) + naParede(100, 130, `<rect x="-50" y="-36" width="100" height="36" fill="#1d5fa8"/><path d="M-36 -18q14 -12 28 0t28 0t28 0" stroke="#fff" stroke-width="2" fill="none"/>`, D.ZF - 1),
      meio: () => lrG(120, 120, kCadPlastico()) } },
  "crocanteiros": { id: "cr",
    postes: [[-197, 41], [46, 21], [196, 45]], vidro: [-177, 35], porta: [56, 173],
    tapete: [64, 164], calcada: () => "",
    int: { seed: 413, par: "#efe6d6", fundo: "#e9dfcd", piso: "#b7a993", luz: "pendente", cLuz: "#3a2a1e",
      sala: (R, D) => lrG(-60, D.ZF - 50, kBalcao(200, 92, "#b9bfc3", "#dfe3e6", `<rect x="-80" y="-120" width="60" height="26" rx="3" fill="#c9ced2"/><rect x="-76" y="-116" width="52" height="16" fill="#e0a840"/>`)) + naParede(-60, 190, `<path fill="#c9ced2" d="M-70 0L-50 -40H50L70 0Z"/>`, D.ZF - 2) + lrG(130, D.ZF - 40, kGeladeira(R, "#d32f2f")),
      meio: R => lrG(120, 120, kGeladeira(R, "#e9ecee", 66, 190)),
      // o balcão de atendimento com painel de palha na metade de baixo do vidro
      frente: () => lrG(-71, 10, `<rect x="-106" y="-120" width="212" height="120" fill="#cfae74"/>${Array.from({ length: 53 }, (_, i) => `<path d="M${-104 + i * 4} -118V-2" stroke="${i % 3 ? "#b8925a" : "#a37e48"}" stroke-width="1.4"/>`).join("")}<rect x="-110" y="-126" width="220" height="8" rx="1.5" fill="#6b4529"/>`) } },
  "lampiao-burger": { id: "lp",
    postes: [[-201, 34], [50, 20], [200, 37]], vidro: [-184, 40], porta: [60, 181],
    vinil: `<rect x="-183" y="-76" width="223" height="71" fill="#3a2416"/><rect x="61" y="-63" width="116" height="60" fill="#3a2416"/>`,
    tapete: [70, 170], calcada: () => lrG(-200, -30, kCacto()) + lrG(200, -30, kCacto()) + lrG(11, -40, kLixeira("#2f8f3a")) + lrG(-90, -95, kConj("#1d1d1d", "#1d1d1d", "#1d1d1d", 64)),
    int: { seed: 414, par: "#2b2420", fundo: "#241e1a", piso: "#4a423c", teto: "#2a2420", cJunta: "#3a332e", luz: "pendente", cLuz: "#e8641e", cHalo: "#ffd2a0" } },
  "sander-emporium": { id: "sd",
    postes: [[-192, 51], [58, 22], [195, 46]], vidro: [-167, 47], porta: [69, 172],
    tapete: [76, 164], calcada: R => lrG(-163, -25, kFloreira(R)) + lrG(0, -42, kBanco(140, "#7a5232", 1)),
    int: { seed: 415, par: "#f4e9dc", fundo: "#efe2d2", piso: "#c9b9a3", luz: "pendente", cLuz: "#c9a26a",
      sala: (R, D) => lrG(60, D.ZF - 60, kBalcao(170, 100, "#6b4a33", "#e9dccb", `<rect x="20" y="-134" width="44" height="30" rx="3" fill="#b9bec2"/><rect x="26" y="-128" width="32" height="10" fill="#2a2a2a"/>`)) + naParede(-60, 120, kEstante(R, 120, 60, 2, "#7a5232", itCaixas(["#f3f0ea", "#c9a26a", "#e8dcc8", "#8a5a3a"])), D.ZF - 1),
      meio: () => lrG(-90, 150, kConj("#7a5232", "#3e2a1c", "#3a2a1e")) } },
  "utililar": { id: "ul",
    postes: [[-194, 47], [49, 21], [192, 52]], vidro: [-171, 38], porta: [59, 166],
    tapete: [66, 158], calcada: () => "",
    int: { seed: 416, par: "#f3efe7", fundo: "#efe9de", piso: "#d6cfc2",
      sala: (R, D) => [-120, 0, 120].map(x => lrG(x, D.ZF - 25, kEstante(R, 110, 190, 5, "#d8c7a8", itCaixas(["#e9ecef", "#c0392b", "#2c7be5", "#f2c94c", "#7a7a7a", "#ffffff", "#2e7d32"])))).join(""),
      meio: R => lrG(110, 140, kEstante(R, 90, 150, 4, "#e6dccb", itCaixas(["#f5f5f5", "#e67e22", "#3498db", "#95a5a6", "#c0392b"]))),
      // os nichos de prateleira com os utensílios, na metade de baixo do vidro
      frente: R => lrG(-66, 14, kCubos(R, 204, 150, 5, 4, ["#f4f4f4", "#c0392b", "#2c7be5", "#f2c94c", "#8e8e8e", "#2e7d32", "#e67e22"])) } },
  "klar-tech": { id: "kt",
    postes: [[-189, 57], [68, 21], [191, 54]], vidro: [-161, 57], porta: [78, 164],
    tapete: [84, 158], calcada: () => "",
    band: frBand(68, 296, 50, `<circle r="49" fill="#c9cfd4"/><circle r="46" fill="#1b4fae"/><clipPath id="frKlarC"><circle r="43"/></clipPath><image href="assets/logos/klar.webp" x="-43" y="-48" width="86" height="96" clip-path="url(#frKlarC)" preserveAspectRatio="xMidYMid slice"/>`),
    int: { seed: 417, par: "#f5f6f7", fundo: "#f0f2f4", piso: "#dcdfe2",
      sala: (R, D) => [-120, 0, 120].map(x => lrG(x, D.ZF - 25, kEstante(R, 110, 190, 5, "#f2f2f2", itCaixas(["#1d1d1f", "#f5f5f5", "#2c7be5", "#c0392b", "#7a7a7a"])))).join(""),
      // a estante de madeira dos eletrônicos, o frigobar vermelho e as bolas, junto do vidro
      frente: R => lrG(-52, 16, kEstante(R, 206, 172, 4, "#9a6a3e", itCaixas(["#1d1d1f", "#f5f5f5", "#2c7be5", "#c0392b", "#7a7a7a", "#e67e22"]))) +
        lrG(-132, 8, kGeladeira(R, "#d71920", 46, 84)) + lrG(-40, 6, `<circle cx="-20" cy="-13" r="12" fill="#e8742a"/><path d="M-32 -13H-8M-20 -25V-1" stroke="#7a3a12" stroke-width="1"/><circle cx="8" cy="-12" r="11" fill="#f4f4f4"/><circle cx="8" cy="-12" r="4" fill="#1d1d1f"/>`) } },
  "armazem-do-shopping": { id: "am",
    postes: [[-195, 46], [50, 23], [195, 46]], vidro: [-172, 38], porta: [61, 172],
    // a lista do vidro em letra amarela com contorno azul
    vinil: `<g font-weight="800" font-size="15" fill="#ffd21f" stroke="#1747a6" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round">${["Almoço", "Porções", "Espetinhos", "Caldos", "Bebidas Geladas", "Carvão/Gelo", "Água Galão", "Congelados"].map((t, i) => `<text x="${i < 3 ? -150 : -160}" y="${-236 + i * 20.5}">${t}</text>`).join("")}</g>`,
    tapete: [68, 164], calcada: R => lrG(-101, -45, kBanco(258, "#7a5232")) + lrG(50, -30, kVasoBarro(R)),
    band: frBand(195, 312, 52, `<circle r="49" fill="#b99400"/><circle r="46" fill="#ffd703"/><g text-anchor="middle" font-weight="800" fill="#1d3f8f"><text y="-6" font-size="14">COMIDA</text><text y="9" font-size="14">CASEIRA</text><text y="25" font-size="9.5" fill="#c62828">BEBIDA GELADA</text></g>`),
    int: { seed: 418, par: "#f2efe8", fundo: "#eeeae1", piso: "#cdc6b8",
      sala: (R, D) => [-130, -10].map(x => lrG(x, D.ZF - 25, kEstante(R, 110, 180, 5, "#c9b79a", itCaixas(["#e53935", "#fdd835", "#43a047", "#1e88e5", "#f5f5f5", "#8d6e63"])))).join("") + lrG(110, D.ZF - 60, kFreezer(130)),
      meio: R => lrG(90, 140, kBalcao(120, 100, "#e9e4da", "#8a5a33")) } },
  "ancorp": { id: "an",
    postes: [[-198, 39], [51, 21], [196, 44]], vidro: [-179, 40], porta: [61, 174],
    // o logo (S) e o nome no vidro e na porta, com a lista de serviços
    vinil: `<g fill="none" stroke="#fff" stroke-width="2.2" opacity=".9"><circle cx="16" cy="-201" r="13"/><circle cx="118" cy="-198" r="11"/></g><g fill="#fff"><path d="M10 -205q6 -6 12 0q-4 6 -8 4q-6 4 -2 8q6 2 10 -2" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M113 -202q5 -5 10 0q-3 5 -7 3q-5 3 -2 7q5 2 9 -2" stroke="#fff" stroke-width="2" fill="none"/>` +
      `<text x="118" y="-170" text-anchor="middle" font-size="11" font-weight="800" letter-spacing=".5">ANCORP</text><g font-size="4.6" font-weight="500"><text x="96" y="-128">• Análise de água</text><text x="96" y="-116">• Filtros automáticos</text><text x="96" y="-104">• Produtos e manutenções</text><text x="99" y="-98">de sistemas</text></g></g>`,
    tapete: [68, 164], calcada: R => lrG(-205, -20, kPlanta(R, 120, "#2a2a2a", "#2f6b34", 11)) + lrG(169, -60, kCavalete()),
    band: frBand(196, 315, 61, `<circle r="49" fill="#c9cfd4"/><circle r="46" fill="#fff"/><image href="assets/logos/ancorp.webp" x="-42" y="-14" width="84" height="26" preserveAspectRatio="xMidYMid meet"/>`),
    int: { seed: 419, par: "#f4f6f8", fundo: "#eef2f6", piso: "#dde2e6",
      sala: (R, D) => lrG(-20, D.ZF - 30, kEstante(R, 160, 170, 4, "#e9edf1", itCaixas(["#1e63c9", "#f5f5f5", "#9cc3ea", "#2a2a2a"]))) + lrG(130, D.ZF - 70, kMesaEsc("#e9edf1", 110) + `<g transform="translate(-20 0)">${kMonitor()}</g>`),
      // a instalação de filtros junto do vidro: o tanque alto, os três filtros azuis e os canos de cobre
      frente: () => lrG(-70, 18, `<rect x="-62" y="-150" width="28" height="146" rx="12" fill="#a9c4b4"/><rect x="-58" y="-140" width="6" height="128" fill="#fff" opacity=".25"/><rect x="-48" y="-112" width="18" height="10" fill="#f4f6f8"/>` +
        `<path d="M-34 -110H70M-34 -20H70M-20 -110V-96M10 -110V-96M40 -110V-96" stroke="#c97a3a" stroke-width="3" fill="none"/><rect x="-40" y="-8" width="110" height="8" fill="#9aa3ab"/>` + [-20, 10, 40].map(x => `<g transform="translate(${x} -6)">${kFiltro()}</g>`).join("")) } },
};
FR["caldos-e-cia"].int.defs = `<pattern id="frAzul" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#2f6aa8"/><path d="M0 0H10M0 0V10" stroke="#e8eef5" stroke-width=".8"/><circle cx="5" cy="5" r="2" fill="#9cc3ea" opacity=".7"/></pattern>`;
function frLoja(l, o) {
  FR_INT[l.slug] = () => [...frInt(o.int, o.id), FR_VIDRO[l.slug] ? frDesenho(FR_VIDRO[l.slug](rnd(o.int.seed + 3))) : ""];
  return lojaReal(l, { cls: "fr fr-" + o.id, attrs: ` data-fr="${l.slug}"`,
    letreiro: frPlaca(l),
    fachada: lrFachada({ id: "fr" + o.id, vidros: [o.vidro], portas: [o.porta], extra: frPorta(o.porta[0], o.porta[1], o.abre) + (o.vinil || "") }) + (FR_VIDRO[l.slug] ? `<i class="fr-vaga" hidden></i>` : ""),
    postes: o.postes, viga: o.viga,
    calcada: lrCalcadaSvg((o.tapete ? frTapete(...o.tapete) : "") + o.calcada(rnd(o.int.seed + 7))), extra: o.band || "" });
}
/* <<< fachadas reais */
const LOJAS_REAIS = {
  "ip-moda-masculina": l => lojaReal(l, { cls: "ipm",
    letreiro: lrIPLetreiro(0, "ipmL"), salas: () => [lrPlanos(ipmSala(), ipmMeio(), ipmFrente())],
    fachada: lrFachada({ id: "ipmF", vidros: [[-178, 49]], portas: [[72, 184]] }),
    postes: [[-198, 40], [60, 23], [201, 34]],
    porta: `<span class="lr-porta ipm-porta" aria-hidden="true"><i></i></span>`,
    calcada: lrCalcadaSvg(lrG(-94, -26, `<g transform="scale(.88)">${ipmBanco()}</g>`) + lrTapete(78, 146)), extra: lrBandeira(0) }),
  "espaco-play-kids": l => lojaReal(l, { cls: "pk",
    letreiro: `<div class="lr-letreiro pk-letreiro" aria-hidden="true"><span class="lr-haste e"></span><span class="lr-haste d"></span><span class="pk-placa">${pkPlaca()}</span></div><span class="lr-luz-placa" aria-hidden="true"></span>`,
    salas: () => [lrPlanos(pkSala(), pkMeio(), pkFrente())],
    fachada: lrFachada({ id: "pkF", vidros: [[-171, 24], [48, 163, 1]], portas: [[46, 165]],
      extra: `<rect x="47" y="-262" width="5" height="10" fill="#c9cdd0"/><rect x="47" y="-12" width="5" height="10" fill="#c9cdd0"/><rect x="158" y="-262" width="5" height="10" fill="#c9cdd0"/><rect x="158" y="-12" width="5" height="10" fill="#c9cdd0"/>` +
        `<g class="pk-puxador"><path d="M62 -84V-162M68 -84V-162" stroke="#d9dde0" stroke-width="2.4" stroke-linecap="round"/><path d="M62 -94h6M62 -152h6" stroke="#9aa1a6" stroke-width="2"/><rect x="48" y="-122" width="6" height="12" rx="1" fill="#1d1e20"/></g>` }),
    postes: [[-189, 36], [35, 22], [188, 46]],
    calcada: lrCalcadaSvg(`<g class="pk-jipes">${[[-122, -30, "#cf2422", "#a51a18"], [12, -30, "#e8409c", "#c22a7e"], [-55, -40, "#e8409c", "#c22a7e"]].map(([x, z, c1, c2]) => lrG(x, z, `<g transform="scale(.8)">${pkJipe(c1, c2)}</g>`)).join("")}</g>`) }),
  "ip-moda": l => lojaReal(l, { cls: "ipf",
    letreiro: lrIPLetreiro(1, "ipfL"), salas: () => [lrPlanos(ipfSala(), ipfMeio(), ipfFrente())],
    fachada: lrFachada({ id: "ipfF", vidros: [[-172, 51]], portas: [[75, 181]] }),
    postes: [[-197, 40], [63, 24], [198, 34]],
    porta: `<span class="lr-porta ipf-porta" aria-hidden="true"><i></i></span>`,
    calcada: lrCalcadaSvg(lrTapete(80, 148)), extra: lrBandeira(1) }),
  "grupo-guaratiba": l => lojaReal(l, { cls: "gg", letreiro: ggAlto() + ggPlaca(),
    vaos: ["gg-ve", "gg-vd"], salas: () => ["e", "d"].map(v => lrPlanos(ggSala(v), ggMeio(v), ggFrente(v))),
    fachada: ggFachada(), postes: [[-412, 36], [0, 30], [412, 36]],
    porta: `<span class="lr-porta gg-porta" aria-hidden="true"><i></i></span>`, calcada: ggCalcada(), extra: ggBasculantes() }),
};
for (const s in FR) LOJAS_REAIS[s] = l => frLoja(l, FR[s]);
/* <<< lojas desenhadas pelas fotos */
NA_ORDEM.forEach((l, i) => {
  if (l.slug === "sorriso-baiano") { html += (FACHADA_SORRISO === "empena" ? casaSorriso : casaSorrisoPergolado)(l); return; }
  if (l.slug === "farmacia-harmonize") { html += lojaFarmacia(l); return; }
  if (LOJAS_REAIS[l.slug]) { html += LOJAS_REAIS[l.slug](l); return; }
  html += `<a class="bay loja-baia" id="b-${l.slug}" href="#/${l.slug}" data-slug="${l.slug}"
    style="--placa:${PLACA[l.logo]};--interior:${l.cor};--tinta-loja:${l.tinta}">
    <div class="parede"></div><div class="rodape"></div>
    <div class="pilar"><span class="mao e"></span><span class="mao d"></span><i></i></div>
    <span class="luminaria"></span><span class="cone"></span>
    <div class="placa ${REDONDA.has(l.logo) ? "redonda" : ""}"><div class="placa-in"><img src="assets/logos/${l.logo}.webp" alt="" loading="lazy" decoding="async"></div></div>
    <div class="vitrine"><div class="interior">${sala(l)}</div><span class="vidro"></span><span class="enrolar"></span></div>
    <span class="aviso">Aberto</span>
    ${l.num ? `<span class="numero" aria-hidden="true">${l.num}</span>` : ""}
    <span class="derrame"></span>
    <span class="reflexo"></span><span class="reflexo-pilar"></span>
    <span class="legenda"><strong>${l.nome}${l.site ? ` <em class="selo-site">✦ site exclusivo</em>` : ""}</strong><span class="st">…</span></span>
  </a>`;
});
baysEl.innerHTML = html;
/* fachadas reais: o interior desenhado entra quando a loja chega a uma tela de distância (ou quando se entra nela), e fica */
function frMonta(b) {
  const g = b && INTERIOR[b.dataset.slug];
  if (g) {
    delete INTERIOR[b.dataset.slug];
    const s = g.salas(); b.querySelectorAll(".interior").forEach((el, n) => { el.innerHTML = s[n]; });
    const vaga = b.querySelector(".vaga"); if (vaga) vaga.outerHTML = g.fora();
    return;
  }
  const f = b && FR_INT[b.dataset.slug]; if (!f) return; delete FR_INT[b.dataset.slug];
  b.querySelectorAll("img[loading=lazy]").forEach(i => { i.loading = "eager"; });   // a placa chega junto com o interior, uma tela antes
  const v = f(), i = b.querySelector(".interior"); ["pl-fundo", "pl-gente", "pl-frente"].forEach((c, n) => { i.querySelector("." + c).innerHTML = v[n]; });
  const vg = b.querySelector(".fr-vaga"); if (vg) vg.outerHTML = v[3];   // os adesivos desenhados dos vidros
}
(() => {
  const bs = [...baysEl.querySelectorAll(".loja-baia")].filter(b => FR_INT[b.dataset.slug] || INTERIOR[b.dataset.slug]);
  if (!("IntersectionObserver" in window)) { bs.forEach(frMonta); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); frMonta(e.target); } }), { root: $("#walk"), rootMargin: "0px 100% 0px 100%" });
  bs.forEach(b => io.observe(b));
  // as detalhadas são grandes: no primeiro gesto começam a ser montadas nas folgas do processador, para a caminhada não engasgar
  const gestos = ["pointerdown", "touchstart", "wheel", "keydown"], fila = bs.filter(b => INTERIOR[b.dataset.slug]);
  const proxima = () => { while (fila.length && !INTERIOR[fila[0].dataset.slug]) fila.shift(); const b = fila.shift(); if (!b) return; frMonta(b); io.unobserve(b); espera(); };
  const espera = () => { if (window.requestIdleCallback) requestIdleCallback(proxima, { timeout: 3000 }); else setTimeout(proxima, 300); };
  const comeca = () => { gestos.forEach(g => removeEventListener(g, comeca, true)); espera(); };
  gestos.forEach(g => addEventListener(g, comeca, { capture: true, passive: true }));
})();
$("#totemSun").innerHTML = sol("#F4F1EA");
$("#sun").innerHTML = sol("#FFF4D6", "sol");
/* lua em SVG (nítida em qualquer tela): fase real do dia, com terminador suave, mares, crateras suaves,
   textura de regolito e a luz cinzenta da Terra no lado escuro.
   Fase: idade da lua no mês sinódico (29,53 dias) contada de uma lua nova conhecida (6/jan/2000 18:14 UTC).
   A parte iluminada é meia lua mais (ou menos) uma elipse de largura 50·|cos(2πf)|, virada para o lado do sol:
   crescente aponta para o poente (direita da cena, onde o sol se põe), minguante para o nascente. ?lua=0.25 força a fase. */
function faseLua(d = new Date()) {
  const forca = parseFloat(new URLSearchParams(location.search).get("lua"));
  if (forca >= 0 && forca <= 1) return forca;
  const f = ((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1;
  return f < 0 ? f + 1 : f;
}
const LUA_F = faseLua(), LUA_C = Math.cos(2 * Math.PI * LUA_F);
$("#lua").innerHTML = `<svg viewBox="-60 -60 120 120" class="lua-svg">
  <defs>
    <radialGradient id="luaBase" cx=".44" cy=".4" r=".7" fx=".4" fy=".36"><stop offset="0" stop-color="#FFFDF4"/><stop offset=".55" stop-color="#EEEBDD"/><stop offset="1" stop-color="#C9C6BA"/></radialGradient>
    <radialGradient id="luaBorda" r=".5" cx=".5" cy=".5"><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3A3F52" stop-opacity=".35"/></radialGradient>
    <radialGradient id="luaCinza" cx=".55" cy=".4" r=".7"><stop offset="0" stop-color="#1F2843"/><stop offset="1" stop-color="#121931"/></radialGradient>
    <filter id="luaDesfoca" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="luaMar" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>
    <filter id="luaBrilho" filterUnits="userSpaceOnUse" x="-110" y="-110" width="220" height="220"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="luaCrat" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".45"/></filter>
    <filter id="luaGrao"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .34  0 0 0 0 .32  0 0 0 -1.25 .78"/></filter>
    <clipPath id="luaDisco"><circle r="50"/></clipPath>
    <mask id="luaFase" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
      <g filter="url(#luaDesfoca)" transform="rotate(${LUA_F < .5 ? 35 : 145})">
        <rect x="-60" y="-60" width="120" height="120" fill="#000"/><rect x="0" y="-60" width="60" height="120" fill="#fff"/>
        <ellipse rx="${(50 * Math.abs(LUA_C)).toFixed(2)}" ry="50" fill="${LUA_C > 0 ? "#000" : "#fff"}"/>
      </g>
    </mask>
  </defs>
  <g filter="url(#luaBrilho)" opacity=".85"><circle r="52" fill="#DDE7FF" mask="url(#luaFase)"/></g>
  <g clip-path="url(#luaDisco)">
    <circle r="50" fill="url(#luaCinza)" opacity=".8"/>
    <g mask="url(#luaFase)">
      <circle r="50" fill="url(#luaBase)"/>
      <g fill="#9C9A92" filter="url(#luaMar)" opacity=".55">
        <ellipse cx="-22" cy="-20" rx="15" ry="11" transform="rotate(-20 -22 -20)"/>
        <ellipse cx="-34" cy="2" rx="9" ry="13"/>
        <ellipse cx="-12" cy="6" rx="11" ry="8"/>
        <ellipse cx="-26" cy="24" rx="12" ry="7" transform="rotate(25 -26 24)"/>
        <ellipse cx="6" cy="-24" rx="10" ry="7"/>
        <ellipse cx="-4" cy="26" rx="8" ry="6"/>
        <ellipse cx="33" cy="-16" rx="7" ry="9"/>
        <ellipse cx="26" cy="8" rx="8" ry="11" transform="rotate(-15 26 8)"/>
        <ellipse cx="14" cy="-6" rx="9" ry="7"/>
      </g>
      <rect x="-50" y="-50" width="100" height="100" filter="url(#luaGrao)" opacity=".45"/>
      <g filter="url(#luaCrat)">
        <circle cx="-18" cy="36" r="3.4" fill="#F7F5EC" opacity=".55"/><circle cx="-17.2" cy="36.8" r="2.2" fill="#A9A79E" opacity=".55"/>
        <circle cx="-38" cy="-14" r="3" fill="#A9A69C" opacity=".45"/><circle cx="-38.9" cy="-14.9" r="3" fill="none" stroke="#FFFDF4" stroke-opacity=".35" stroke-width=".8"/>
        <circle cx="-9" cy="-37" r="2.4" fill="#A9A69C" opacity=".4"/>
        <circle cx="-30" cy="13" r="1.8" fill="#A4A198" opacity=".35"/><circle cx="-41" cy="22" r="1.5" fill="#A4A198" opacity=".35"/>
        <circle cx="-21" cy="-5" r="1.4" fill="#A4A198" opacity=".3"/><circle cx="-26" cy="-35" r="1.6" fill="#A4A198" opacity=".35"/>
      </g>
      <circle r="50" fill="url(#luaBorda)"/>
    </g>
  </g>
</svg>`;
document.querySelectorAll(".palm-front").forEach((el, i) => el.innerHTML = `<div class="palm" style="inset:0">${coqueiro({ anima: true, cor: "#2a5232", cor2: "#3b6a3c", tronco: "#7a634a", coco: "#56662b", seed: 7 + i * 5, inv: i === 1 })}</div>`);
$("#frontaoSol").innerHTML = sol();
$("#lnkMaps").href = S.maps;
/* canteiros de grama em primeiro plano (paralaxe mais rápida que a varanda) */
const TILE = 640;
$("#gramaFrente").innerHTML = grama({ w: TILE, h: 120, n: 300, seed: 11, arbustos: 3, fundo: true });
document.querySelectorAll("[data-grama]").forEach((el, i) => el.innerHTML = grama({ w: 400, h: 70, n: 170, seed: 20 + i, arbustos: +el.dataset.grama || 0 }));
$("#lnkWa").href = `https://wa.me/${S.whatsapp}`;
$("#lnkIg").href = `https://instagram.com/${S.instagram}`;

// (o botão do topo agora é a Busca; o total de lojas segue no texto da entrada)


/* coqueiros distantes (silhueta contra o céu) e pássaros */
(() => {
  let p = "";
  for (let i = 0; i < 13; i++) {
    const x = i * 30 + ((i * 37) % 12), h = 70 + ((i * 53) % 30), far = i % 3 === 0;
    p += `<div class="palm balanca" style="--d:${(5 + (i % 4)).toFixed(1)}s;animation-delay:${(-18 + x * .03 + (i % 3) * .25).toFixed(2)}s;left:${x}vw;height:${far ? h * .8 : h}%;width:${(h * .14).toFixed(1)}svh;opacity:${far ? "calc(1 - .22 * (1 - var(--noite,0)))" : 1}">${coqueiro({ cor: far ? "#22312b" : "#121c17", seed: i + 3, inv: i % 2 })}</div>`;
  }
  $("#palms").innerHTML = p;
  let b = "";
  for (let i = 0; i < 5; i++) b += `<i style="top:${10 + i * 7 + (i % 2) * 4}%;--t:${24 + i * 3}s;--a:${-i * 2.6}s;transform:scale(${.7 + (i % 3) * .2})"></i>`;
  $("#passaros").innerHTML = b;
})();

/* ---------- tempo: céu, sol, lojas ---------- */
const CEU = [[0,"#121A30"],[4.5,"#1A2340"],[5.5,"#4A4466"],[6.2,"#E7A07A"],[7.2,"#9ED0E4"],[12,"#7CC3E2"],[16,"#86C5DE"],[17.2,"#EDB56E"],[18.1,"#D2705A"],[18.9,"#5A4A72"],[19.8,"#26294A"],[24,"#121A30"]];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function corCeu(h) {
  for (let i = 0; i < CEU.length - 1; i++) {
    const [a, ca] = CEU[i], [b, cb] = CEU[i + 1];
    if (h >= a && h <= b) { const t = (h - a) / (b - a); const A = hex(ca), B = hex(cb); return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(",")})`; }
  }
  return CEU[0][1];
}
const noite = h => h < 5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h < 17 ? 0 : h < 19.5 ? (h - 17) / 2.5 : 1;

const agora = new Date();
const diaHoje = agora.getDay();
let diaVista = diaHoje;   // o dia que a varanda está mostrando (muda na viagem até sexta)
const horaReal = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
let hora = horaReal(), manual = false;
const hQ = parseFloat(new URLSearchParams(location.search).get("h")); if (hQ >= 6 && hQ <= 24) { hora = hQ; manual = true; }
const input = $("#hora");

function posAstro(h, ini, fim) {
  const t = (h - ini) / (fim - ini);
  const W = TELA.W, roof = roofTop();
  const topo = Math.max(122, roof * 0.42), base = roof - 26;
  return { x: W * (0.08 + 0.84 * t), y: base - Math.sin(Math.PI * t) * (base - topo), vis: t >= 0 && t <= 1 };
}

const GRADE = [[0,[22,26,64,.3]],[5,[22,26,64,.3]],[5.8,[70,58,120,.24]],[6.4,[255,150,110,.14]],[7.4,[255,255,255,0]],[16.2,[255,255,255,0]],[17.2,[255,170,90,.1]],[18,[255,120,60,.16]],[18.7,[110,70,130,.22]],[19.5,[40,40,96,.26]],[20.5,[22,26,64,.28]],[24,[22,26,64,.3]]];
function gradeCor(h) {
  for (let i = 0; i < GRADE.length - 1; i++) { const [a, A] = GRADE[i], [b, B] = GRADE[i + 1];
    if (h >= a && h <= b) { const t = (h - a) / (b - a), m = A.map((v, k) => v + (B[k] - v) * t); return `rgba(${m.slice(0, 3).map(Math.round).join(",")},${m[3].toFixed(3)})`; } }
  return "rgba(0,0,0,0)";
}
function interp(tab, h) {
  for (let i = 0; i < tab.length - 1; i++) { const [a, ca] = tab[i], [b, cb] = tab[i + 1];
    if (h >= a && h <= b) { const t = (h - a) / (b - a), A = hex(ca), B = hex(cb); return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(",")})`; } }
  return tab[0][1];
}
function elevacao(h) {
  if (h >= 6 && h <= 18.5) return Math.sin(Math.PI * (h - 6) / 12.5);
  const gap = h < 6 ? 6 - h : h - 18.5;
  return -Math.min(1, gap / 1.6);
}
/* Horário em duas velocidades: o céu e o sol acompanham o dedo a cada quadro (barato, é GPU);
   a luz da varanda (variáveis que repintam texturas grandes) muda em degraus e no máximo ~8x por segundo
   enquanto se arrasta, e fica exata quando a pessoa solta. Valores repetidos não são reescritos. */
const varCache = {};
function setVar(k, v) { if (varCache[k] !== v) { varCache[k] = v; document.documentElement.style.setProperty(k, v); } }
let arrastandoHora = false, ultimoPesado = 0, pesadoT = 0, horaRaf = 0;
function pedirHoraPesada() { ultimoPesado = 0; pedirHora(); }
function pedirHora() { if (!horaRaf) horaRaf = requestAnimationFrame(() => { horaRaf = 0; aplicarHora({ leve: arrastandoHora }); }); }
// letreiro da entrada: quando escurece, ele liga piscando uma vez (na primeira vez espera a abertura sair da frente)
let letreiroT = 0, letreiroVezes = 0;
function ligaLetreiro() {
  const el = $("#titulo"); if (!el) return;
  clearTimeout(letreiroT);
  letreiroT = setTimeout(() => {
    el.classList.remove("ligando");
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("ligando")));   // recomeça a animação sem forçar o navegador a remontar a página
    letreiroT = setTimeout(() => el.classList.remove("ligando"), 1600);
  }, letreiroVezes++ ? 150 : 1400);
}
function aplicarHora({ leve = false } = {}) {
  const n = noite(hora), dia = 1 - n;
  window.GSestado = { hora, noite: n, dia: diaVista };
  const { W, H } = TELA;
  const s = posAstro(hora, 6, 18.5), sunEl = $("#sun");
  sunEl.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0) translate(-50%,-50%)`;
  sunEl.style.opacity = s.vis ? 1 : 0; sunEl.style.pointerEvents = s.vis ? "auto" : "none";
  const hm = hora < 12 ? hora + 24 : hora;
  const m = posAstro(hm, 18.5, 30);
  const luaEl = $("#lua");
  luaEl.style.transform = `translate3d(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px,0) translate(-50%,-50%)`;
  luaEl.style.setProperty("--lua-vis", m.vis ? n.toFixed(2) : 0);
  const roof = roofTop();
  const ht0 = fmtH(hora === 24 ? 23.99 : hora);
  $("#horaTxt").textContent = hora >= 24 ? "0h" : ht0;
  if (!arrastandoHora) input.value = Math.min(24, Math.max(6, hora));   // não briga com o dedo durante o arraste
  const agora = performance.now();
  // arrastando: a luz da varanda muda em degraus de 5%, no máximo a cada 0,4 s; sombras e cor de fundo só ao soltar
  const fazPesado = !leve || agora - ultimoPesado > 400;
  clearTimeout(pesadoT);
  if (!fazPesado || leve) pesadoT = setTimeout(() => { if (!arrastandoHora) aplicarHora({ leve: false }); else pedirHoraPesada(); }, 420);
  if (fazPesado) {
    ultimoPesado = agora;
    const passo = leve ? 20 : 50;
    const q = v => (Math.round(v * passo) / passo).toFixed(2);
    setVar("--noite", q(n)); setVar("--dia", q(dia)); setVar("--dim", q(1 - n * 0.58));
    setVar("--grade", gradeCor(leve ? Math.round(hora * 4) / 4 : hora));
    if (!leve || !Ceu.ok) setVar("--ceu", corCeu(hora));
    if (!leve) {
      setVar("--sx", (Math.round(Math.max(-1, Math.min(1, (s.x / W - .5) * 2)) * 20) / 20).toFixed(2));
      setVar("--so", q(0.38 * dia * (s.vis ? 1 : 0)));
    }
    const eraEscuro = document.body.classList.contains("escuro");
    document.body.classList.toggle("escuro", n > 0.55);
    if (!eraEscuro && n > 0.55) ligaLetreiro();
  }
  // sol abaixo do horizonte continua "existindo" para o brilho do poente
  const tSol = (hora - 6) / 12.5, solX = W * (0.08 + 0.84 * Math.min(1.08, Math.max(-.08, tSol)));
  Ceu.set({ sun: [solX / W, 1 - (s.vis ? s.y : roof + 30) / H], elev: elevacao(hora), night: n,
    moon: [m.x / W, 1 - m.y / H], moonVis: m.vis ? n : 0, horizon: 1 - roof / H });

  if (!fazPesado) return;
  let abertas = 0;
  LOJAS.forEach(l => {
    const st = status(l, diaVista, hora);
    const antes = l._st; l._st = st; if (st.on) abertas++;
    if (antes && antes.on === st.on && antes.txt === st.txt) return;   // só mexe no DOM da loja que mudou
    const b = document.getElementById("b-" + l.slug);
    b.classList.toggle("fechada", !st.on);
    $(".aviso", b).textContent = st.on ? "Aberto" : "Fechado";
    $(".st", b).textContent = st.txt;
    b.setAttribute("aria-label", `${l.nome}${l.num ? ", " + rotuloLoja(l).toLowerCase() : ""}. ${l.cat}. ${st.txt}${!st.on && l.aut ? `. ${l.aut}` : ""}. Abrir a loja`);
  });
  const ht = ht0;
  $("#horaQuando").textContent = manual ? `de ${DIAS[diaVista]}` : "agora";
  $("#btnAgora").hidden = !manual;
  $("#abertasN").textContent = abertas;
  $("#abertasTxt").textContent = manual ? `de ${LOJAS.length} lojas abertas às ${hora >= 24 ? "0h" : ht}` : `de ${LOJAS.length} lojas abertas agora`;
  input.setAttribute("aria-valuetext", `${hora >= 24 ? "meia-noite" : ht}, ${abertas} lojas abertas`);
  if (somLigado) Som.atualiza();
  if (typeof Tempo !== "undefined") Tempo.atualiza(hora, manual, n);
  if (dirAberto) listarDiretorio($("#busca").value);
}
input.addEventListener("input", () => { hora = parseFloat(input.value); manual = true; arrastandoHora = true; pedirHora(); });
input.addEventListener("change", () => { arrastandoHora = false; aplicarHora(); });
["pointerup", "pointercancel", "keyup", "blur"].forEach(t => input.addEventListener(t, () => { if (arrastandoHora) { arrastandoHora = false; aplicarHora(); } }));
/* no toque, o sol do controle segue o dedo de forma direta: encosta em qualquer ponto da barra e arrasta */
(() => {
  let id = null, r = null;
  const deX = x => {
    const mn = +input.min, mx = +input.max, st = +input.step || 0.25;
    const t = Math.min(1, Math.max(0, (x - r.left - 13) / Math.max(1, r.width - 26)));
    const v = Math.round((mn + t * (mx - mn)) / st) * st;
    if (+input.value !== v || !arrastandoHora) { input.value = v; input.dispatchEvent(new Event("input", { bubbles: true })); }
  };
  input.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse") return;
    e.preventDefault(); id = e.pointerId; r = input.getBoundingClientRect(); try { input.setPointerCapture(id); } catch (_) {}
    deX(e.clientX);
  });
  input.addEventListener("pointermove", e => { if (e.pointerId === id) { e.preventDefault(); deX(e.clientX); } });
  const fim = e => { if (e.pointerId !== id) return; id = null; input.dispatchEvent(new Event("change", { bubbles: true })); };
  input.addEventListener("pointerup", fim); input.addEventListener("pointercancel", fim);
  // o controle nativo do navegador não mexe junto (era ele que fazia o sol pular)
  ["touchstart", "touchmove"].forEach(t => input.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
})();
$("#btnAgora").addEventListener("click", () => { manual = false; diaVista = diaHoje; hora = horaReal(); aplicarHora(); });
setInterval(() => { if (!manual) { hora = horaReal(); aplicarHora(); } }, 60000);

/* arrastar o próprio sol (mouse): o sol fica atrás da varanda, então o toque é detectado pela posição */
(() => {
  const el = $("#sun"), walkEl = $("#walk"); let drag = false;
  const noSol = e => { const r = el.getBoundingClientRect(); return el.style.opacity !== "0" && Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * .55; };
  walkEl.addEventListener("pointermove", e => {
    if (drag) {
      const t = Math.min(1, Math.max(0, (e.clientX / innerWidth - 0.08) / 0.84));
      hora = Math.round((6 + t * 12.5) * 12) / 12; manual = true; arrastandoHora = true; pedirHora(); return;
    }
    if (e.pointerType === "mouse") walkEl.style.cursor = noSol(e) && !e.target.closest("a,button") ? "grab" : "";
  });
  walkEl.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.target.closest("a,button") || !noSol(e)) return;
    drag = true; walkEl.setPointerCapture(e.pointerId); walkEl.style.cursor = "grabbing"; e.preventDefault();
  });
  const fim = () => { if (drag) { arrastandoHora = false; aplicarHora(); } drag = false; walkEl.style.cursor = ""; };
  walkEl.addEventListener("pointerup", fim); walkEl.addEventListener("pointercancel", fim);
})();

/* ---------- caminhar ---------- */
const walk = $("#walk");
/* roda do mouse vira caminhada lateral, com inércia suave */
let alvo = null, rafW = 0;
walk.addEventListener("wheel", e => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) { if (rafW) { cancelAnimationFrame(rafW); rafW = 0; } alvo = null; return; }
  e.preventDefault();
  if (reduz) { walk.scrollLeft += e.deltaY; return; }
  const max = walk.scrollWidth - walk.clientWidth;
  alvo = Math.max(0, Math.min(max, (alvo ?? walk.scrollLeft) + e.deltaY * 1.1));
  if (!rafW) rafW = requestAnimationFrame(function passo() {
    const max2 = walk.scrollWidth - walk.clientWidth;
    alvo = Math.max(0, Math.min(max2, alvo));
    const d = alvo - walk.scrollLeft;
    if (Math.abs(d) < 1) { walk.scrollLeft = alvo; alvo = null; rafW = 0; return; }
    const antes = walk.scrollLeft;
    walk.scrollLeft += d * .14;
    /* no fim (ou no começo) da varanda o navegador pode não deixar chegar ao alvo exato:
       se não andou nada, encerra em vez de ficar brigando com o gesto do usuário */
    if (Math.abs(walk.scrollLeft - antes) < .2) { alvo = null; rafW = 0; return; }
    rafW = requestAnimationFrame(passo);
  });
}, { passive: false });
/* no toque, passar o dedo na vertical também caminha (como rolar uma página): para cima anda pra frente.
   O gesto lateral continua nativo; o vertical é nosso, com inércia ao soltar. */
(() => {
  let x0 = 0, y0 = 0, s0 = 0, eixo = "", amostras = [], rafI = 0;
  const parar = () => { if (rafI) cancelAnimationFrame(rafI); rafI = 0; walk.classList.remove("rolando-v"); };
  walk.addEventListener("touchstart", e => {
    if (e.touches.length !== 1) { eixo = "x"; return; }
    parar(); alvo = null;
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; s0 = walk.scrollLeft; eixo = ""; amostras = [];
  }, { passive: true });
  walk.addEventListener("touchmove", e => {
    if (eixo === "x" || e.touches.length !== 1) return;
    const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (!eixo) {
      if (Math.hypot(dx, dy) < 9) return;
      eixo = Math.abs(dy) > Math.abs(dx) * 1.1 ? "y" : "x";
      if (eixo === "x") return;
      walk.classList.add("rolando-v");
    }
    if (e.cancelable) e.preventDefault();
    walk.scrollLeft = s0 - dy * 1.25;
    const agora = performance.now(); amostras.push([agora, t.clientY]);
    while (amostras.length > 2 && agora - amostras[0][0] > 90) amostras.shift();
  }, { passive: false });
  const solta = () => {
    if (eixo !== "y") return; eixo = "";
    const a = amostras[0], b = amostras[amostras.length - 1];
    let v = a && b && b[0] > a[0] ? -(b[1] - a[1]) / (b[0] - a[0]) * 1.25 : 0;   // px por ms, na direção da caminhada
    if (reduz || Math.abs(v) < .12) { walk.classList.remove("rolando-v"); return; }
    v = Math.max(-4.5, Math.min(4.5, v));
    let t0 = performance.now();
    rafI = requestAnimationFrame(function passo(t) {
      const dt = Math.min(40, t - t0); t0 = t;
      const antes = walk.scrollLeft; walk.scrollLeft += v * dt; v *= Math.pow(.94, dt / 16.7);
      if (Math.abs(v) < .05 || walk.scrollLeft === antes) { parar(); return; }
      rafI = requestAnimationFrame(passo);
    });
  };
  walk.addEventListener("touchend", solta, { passive: true });
  walk.addEventListener("touchcancel", solta, { passive: true });
})();
/* Fim do prédio com volume: quando a ponta da varanda passa do meio da tela, aparece a lateral
   em perspectiva (ponto de fuga na linha do chão, a 3/4 da tela). Oitão do telhado
   com a capa de telhas, testeira de madeira e a parede de reboco na sombra. */
const fimPredio = (() => {
  const box = $("#fimPredio"), praca = $("#praca"); if (!box) return () => {};
  const q = c => [...box.querySelectorAll(c)];
  const muro = q(".fp-muro"), rodape = q(".fp-rodape"), agua = q(".fp-agua"), capa = q(".fp-capa"),
    fio = q(".fp-fio"), test = q(".fp-test"), testLuz = q(".fp-test-luz"), tudo = q(".fp-tudo");
  const pTelha = $("#fpTelha"), pTelhaImg = pTelha.querySelector("image");
  let M = null, ult = "";
  const medir = () => {
    const r = $(".roof"), f = $(".fascia"), cs = getComputedStyle(r);
    M = { rt: parseFloat(cs.top), rh: parseFloat(cs.height), fh: parseFloat(getComputedStyle(f).height), ft: parseFloat(getComputedStyle($(".chao")).top) };
  };
  addEventListener("resize", () => { M = null; ult = ""; });
  const pts = a => a.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1)).join(" ");
  const set = (els, a, attr = "points") => els.forEach(el => el.setAttribute(attr, typeof a === "string" ? a : pts(a)));
  return function (x) {
    const W = innerWidth, e = praca.offsetLeft - x;
    if (e > W + 40 || e < -W * .6) return;
    if (!M) medir();
    const { rt, rh, fh, ft } = M, cx = W * .75, vy = ft, ee = Math.min(e, cx);   // ponto de fuga um pouco à direita: a lateral aparece antes do postal
    const sr = .9, sb = .8;                                   // fundo do oitão (cumeeira) e da parede de trás
    const P = (y, sc) => [cx + (ee - cx) * sc - e, vy + (y - vy) * sc];
    const yE = rt + rh, Yr = vy + (rt - vy) / sr;             // beiral na frente e a cumeeira (3D)
    const t = fh * 1.35, cap = rh * .13;                      // testeira e capa de telhas
    const chave = `${Math.round(ee)}|${W}|${rt}`; if (chave === ult) return; ult = chave;
    const FE = P(yE, 1), R = P(Yr, sr), BE = P(yE, sb), BB = P(ft, sb), FB = [0, ft];
    const d = (p, dy, sc) => [p[0], p[1] + dy * sc];
    const RR = [R[0], rt];
    // parede da lateral (debaixo da testeira até o chão)
    set(muro, [FB, d(FE, t, 1), d(RR, t, sr), d(BE, t, sb), BB]);
    set(rodape, [[0, ft - ft * .026], d(BB, -ft * .026, sb), BB, FB]);
    // água da frente do telhado que passa da ponta (triângulo) e a capa de telhas do oitão
    set(agua, [[0, rt], RR, FE]);
    set(capa, [d(FE, -cap, 1), d(RR, -cap * .6, sr), d(BE, -cap, sb), BE, RR, FE]);
    set(fio, [FE, RR, BE]);
    // testeira de madeira acompanhando o caimento
    set(test, [FE, RR, BE, d(BE, t, sb), d(RR, t, sr), d(FE, t, 1)]);
    set(testLuz, [FE, RR, BE]);
    set(tudo, [FB, FE, d(FE, -cap, 1), d(RR, -cap * .6, sr), d(BE, -cap, sb), BB]);
    // telha com o mesmo tamanho e alinhamento da textura do telhado
    const tile = rh * 3.3; pTelha.setAttribute("width", tile); pTelha.setAttribute("height", tile);
    pTelhaImg.setAttribute("width", tile); pTelhaImg.setAttribute("height", tile);
    pTelha.setAttribute("x", (-(praca.offsetLeft % tile)).toFixed(1)); pTelha.setAttribute("y", rt.toFixed(1));
  };
})();
/* coqueiros do fundo: depois que o prédio acaba não há telhado para escondê-los e eles ficariam
   "flutuando" no céu; os que passam da ponta do prédio somem devagar e fica só o céu */
const palmasFim = (() => {
  const praca = $("#praca"), ps = [...document.querySelectorAll("#palms .palm")];
  let pos = null; addEventListener("resize", () => { pos = null; });
  return x => {
    if (!pos) pos = ps.map(el => el.offsetLeft + el.offsetWidth / 2);
    const W = innerWidth, e = praca.offsetLeft - x, desl = reduz ? 0 : x * .22;
    const lim = e + Math.max(0, (W * .75 - Math.min(e, W * .75)) * .2) - 6;   // até a parede do fundo da lateral
    ps.forEach((el, i) => el.classList.toggle("fora", pos[i] - desl > lim));
  };
})();
let rafP = 0;
const plano = $(".chao-plano");
function aoRolar() {
  rafP = 0;
  const x = walk.scrollLeft;
  fimPredio(x); palmasFim(x);
  plano.style.transform = `rotateX(-52deg) translate3d(${(-(x % 520)).toFixed(1)}px,0,0)`;
  if (!reduz) {
    $("#palms").style.transform = `translate3d(${(-x * 0.22).toFixed(1)}px,0,0)`;
  }
  Ceu.set({ scroll: x });
}
walk.addEventListener("scroll", () => { if (!rafP) rafP = requestAnimationFrame(aoRolar); }, { passive: true });
const passo = () => Math.min(innerWidth * 0.8, 680);
$("#arrNext").addEventListener("click", () => walk.scrollBy({ left: passo(), behavior: reduz ? "auto" : "smooth" }));
$("#arrPrev").addEventListener("click", () => walk.scrollBy({ left: -passo(), behavior: reduz ? "auto" : "smooth" }));
$("#btnCaminhar").addEventListener("click", () => irPara($("#g-inicio")));
$("#btnVoltarInicio").addEventListener("click", () => irPara($("#inicio")));
document.addEventListener("keydown", e => {
  if (!$("#loja").hidden || dirAberto) return;
  if (e.target.matches("input")) return;
  if (e.key === "ArrowRight") { walk.scrollBy({ left: passo(), behavior: "smooth" }); e.preventDefault(); }
  if (e.key === "ArrowLeft") { walk.scrollBy({ left: -passo(), behavior: "smooth" }); e.preventDefault(); }
});
function irPara(el, suave = !reduz) {
  const left = el.offsetLeft + el.offsetWidth / 2 - innerWidth / 2;
  walk.scrollTo({ left: Math.max(0, left), behavior: suave ? "smooth" : "auto" });
}

/* dica de deslizar no celular: entra com calma depois da abertura e some no primeiro passo */
{
  const dd = $("#dicaDeslize");
  if (dd && matchMedia("(pointer:coarse)").matches) {
    const mostra = () => setTimeout(() => { if (walk.scrollLeft < 30) dd.classList.add("on"); }, 1600);
    if (window.__introFim || !document.getElementById("intro")) mostra(); else addEventListener("intro:fim", mostra, { once: true });
    const some = () => { if (walk.scrollLeft > 30) { dd.classList.remove("on"); dd.classList.add("foi"); walk.removeEventListener("scroll", some); } };
    walk.addEventListener("scroll", some, { passive: true });
  }
}

/* ---------- Fim da varanda: a cena vira um cartão-postal ----------
   Depois da última loja, a varanda se recolhe e no lugar dela chega um postal do shopping.
   A frente é uma foto de verdade da fachada no fim da tarde. Rolando mais, o postal vira: no verso ficam os avisos do dia,
   o carimbo com a data e a hora da visita, como chegar e os contatos. Dá pra mandar o postal. */
const Postal = (() => {
  const zona = $("#praca"), box = $("#postal"), carta = $("#pcCarta"), palcoEl = $("#palco");
  const M = S.musica || { dia: 5, inicio: 20, fim: 24 };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const cl = v => Math.max(0, Math.min(1, v));
  /* a frente: foto da fachada no fim da tarde, de frente para o frontão, do outro lado da faixa (pedido do Samuel em 18/dez).
     Até a v=134 era um desenho em SVG com o céu da hora (está no histórico do git, função arte()).
     Recorte deitado (1125×685, a proporção da arte no postal deitado e na imagem de mandar) e em pé (1000×1472, celular em pé). */
  const FOTO = "assets/fotos/postal.webp", FOTO_EM_PE = "assets/fotos/postal-em-pe.webp";

  /* o carimbo do correio com a data e a hora da visita */
  const MES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  function carimbo(d) {
    const hm = `${d.getHours()}h${String(d.getMinutes()).padStart(2, "0")}`;
    return `<svg viewBox="0 0 200 110"><g fill="none" stroke="currentColor" stroke-width="2.4">
      ${[34, 46, 58, 70].map(y => `<path d="M0 ${y} q12 -7 24 0 t24 0 t24 0 t24 0"/>`).join("")}
      <circle cx="146" cy="55" r="46"/><circle cx="146" cy="55" r="33" stroke-width="1.4"/></g>
      <defs><path id="pcArco" d="M106 55 a40 40 0 0 1 80 0"/><path id="pcArco2" d="M104 55 a42 42 0 0 0 84 0"/></defs>
      <text font-size="10.5" font-weight="700" letter-spacing="2.2" fill="currentColor"><textPath href="#pcArco" startOffset="50%" text-anchor="middle">GUARATIBA</textPath></text>
      <text font-size="10.5" font-weight="700" letter-spacing="2.2" fill="currentColor"><textPath href="#pcArco2" startOffset="50%" text-anchor="middle" dominant-baseline="hanging">PRADO · BA</textPath></text>
      <text x="146" y="52" font-size="14" font-weight="700" text-anchor="middle" fill="currentColor">${String(d.getDate()).padStart(2, "0")} ${MES[d.getMonth()]}</text>
      <text x="146" y="68" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">${d.getFullYear()} · ${hm}</text></svg>`;
  }

  /* os avisos: lojas abertas agora, música de sexta, a agenda e o estacionamento */
  function avisos() {
    const d = new Date(), dow = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
    const abertas = LOJAS.filter(l => aberta(l, dow, h)).length;
    const li = [];
    if (abertas) li.push(`<strong>Aberto agora:</strong> ${abertas} de ${LOJAS.length} lojas funcionando`);
    else {
      let k = 0.25; for (; k < 72; k += .25) { const H = h + k, D = (dow + Math.floor(H / 24)) % 7; if (LOJAS.some(l => aberta(l, D, H % 24))) break; }
      const H = h + k, D = (dow + Math.floor(H / 24)) % 7, quando = Math.floor(H / 24) === 0 ? "hoje" : Math.floor(H / 24) === 1 ? "amanhã" : DIAS[D];
      li.push(`<strong>Fechado agora:</strong> as primeiras lojas abrem ${quando} às ${fmtH(Math.ceil((H % 24) * 4) / 4)}`);
    }
    let dias = (M.dia - dow + 7) % 7; if (dias === 0 && h >= M.fim) dias = 7;
    const agoraShow = dias === 0 && h >= M.inicio && h < M.fim;
    const q = agoraShow ? "está rolando agora" : dias === 0 ? `é hoje, a partir das ${fmtH(M.inicio)}` : dias === 1 ? `é amanhã, a partir das ${fmtH(M.inicio)}` : `toda ${DIAS[M.dia]}, a partir das ${fmtH(M.inicio)}`;
    li.push(`<strong>Música ao vivo:</strong> ${q}`);
    (window.AGENDA || []).filter(a => !/sexta/i.test(a.quando)).forEach(a => li.push(`<strong>${a.quando}:</strong> ${a.oque}${a.obs ? `, ${a.obs}` : ""}`));
    li.push(`<strong>De carro?</strong> Estacionamento em frente à varanda`);
    return li.map(t => `<li>${t}</li>`).join("");
  }

  let ativo = false, fotoPosta = false, zSpan = [0, 1], virado = false;
  window.GSViagem = { p: 0 };
  // a foto entra uma vez só, num momento livre ou quando o postal aparece (não pesa na abertura do site)
  function pinta() {
    if (fotoPosta) return;
    fotoPosta = true;
    $("#pcArte").innerHTML = `<picture><source media="(max-aspect-ratio:4/5)" srcset="${FOTO_EM_PE}" width="1000" height="1472"><img src="${FOTO}" width="1125" height="685" alt="Fachada do Shopping Guaratiba no fim da tarde, vista da faixa de pedestres em frente à entrada" decoding="async"></picture>`;
  }
  function entra() {
    const d = new Date();
    $("#pcAvisos").innerHTML = avisos();
    $("#pcCarimbo").innerHTML = carimbo(d);
    $("#pcLegenda").textContent = `Praia de Guaratiba · Prado, Bahia · ${DIAS[d.getDay()]}, ${fmtH(d.getHours() + d.getMinutes() / 60)}`;
    pinta();
    preparaImagem();
  }
  function atualiza() {
    const x = walk.scrollLeft;
    const z0 = zona.offsetLeft - innerWidth * .45, z1 = zona.offsetLeft + zona.offsetWidth - innerWidth;
    zSpan = [z0, z1];
    const p = cl((x - z0) / Math.max(1, z1 - z0));
    window.GSViagem.p = p;
    if (p <= 0) {
      if (ativo) { ativo = false; box.classList.remove("on", "pronto", "verso"); palcoEl.style.opacity = ""; walk.classList.remove("sem-clique"); }
      return;
    }
    if (!ativo) { ativo = true; entra(); box.classList.add("on"); }
    const f = cl(p / .16), e = ease(cl((p - .03) / .3)), v = ease(cl((p - .5) / .26));
    palcoEl.style.opacity = (1 - f * .82).toFixed(3);
    walk.classList.toggle("sem-clique", p > .1);
    box.style.setProperty("--f", f.toFixed(3));
    box.style.setProperty("--e", e.toFixed(3));
    box.style.setProperty("--v", v.toFixed(3));
    box.style.setProperty("--s", (1 + Math.sin(v * Math.PI) * .05).toFixed(3));
    box.classList.toggle("pronto", e > .92);
    virado = v > .5;
    box.classList.toggle("verso", virado);
    $("#pcVirar").textContent = virado ? "ver a frente" : "virar o postal";
  }
  // virar = levar a rolagem até o lado certo do postal
  function vira() {
    const [z0, z1] = zSpan, alvo = virado ? .38 : 1;
    walk.scrollTo({ left: z0 + alvo * (z1 - z0), behavior: reduz ? "auto" : "smooth" });
  }
  $("#pcVirar").addEventListener("click", vira);
  /* Imagem do postal para mandar: frente (a foto da fachada) e verso (avisos, selo, carimbo com data e hora,
     destinatário, link e QR do site) numa imagem só, como dois cartões sobre a mesa. JPG 1800×2480.
     Fica pronta assim que o postal aparece, porque o celular só deixa compartilhar logo depois do toque. */
  const SITE = "https://shoppingguaratiba.com/";
  const carrega = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  const paraDataURL = async src => { const b = await (await fetch(src)).blob(); return new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); };
  const cacheURL = {}; const dataURL = src => cacheURL[src] || (cacheURL[src] = paraDataURL(src));
  let imgPronta = null, imgChave = "", imgFazendo = null;
  function letras(ctx, txt, x, y, esp, alinha = "center") {     // texto com espaçamento entre letras (funciona em qualquer navegador)
    const ls = [...txt], ws = ls.map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + esp * (ls.length - 1);
    let cx = alinha === "center" ? x - tot / 2 : x; ctx.textAlign = "left";
    ls.forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + esp; });
    return tot;
  }
  function papel(ctx, W, H, linhas) {
    ctx.fillStyle = "#fbf6ea"; ctx.fillRect(0, 0, W, H);
    if (linhas) { ctx.fillStyle = "rgba(120,100,70,.035)"; for (let y = 0; y < H; y += 7) ctx.fillRect(0, y, W, 3); }
    const pg = ctx.createLinearGradient(0, 0, W, H); pg.addColorStop(0, "rgba(255,255,255,.5)"); pg.addColorStop(1, "rgba(0,0,0,.03)");
    ctx.fillStyle = pg; ctx.fillRect(0, 0, W, H);
  }
  // a imagem do postal sai em 70%: metade do trabalho de pintura e ainda nítida no WhatsApp (as sombras do canvas não seguem a escala, por isso entram multiplicadas)
  const ESC_POSTAL = .7;
  async function frente(legenda) {
    const W = 1800, H = 1200, m = W * .028, base = W * .064, aw = W - 2 * m, ah = H - m - base;
    const cv = document.createElement("canvas"); cv.width = Math.round(W * ESC_POSTAL); cv.height = Math.round(H * ESC_POSTAL); const ctx = cv.getContext("2d"); ctx.scale(ESC_POSTAL, ESC_POSTAL);
    papel(ctx, W, H);
    // a foto deitada cobrindo a área da arte (mesma proporção; o recorte centralizado só entra se a proporção mudar)
    const foto = await carrega(FOTO), fe = Math.max(aw / foto.naturalWidth, ah / foto.naturalHeight), fw = foto.naturalWidth * fe, fh = foto.naturalHeight * fe;
    ctx.save(); ctx.beginPath(); ctx.rect(m, m, aw, ah); ctx.clip();
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(foto, m + (aw - fw) / 2, m + (ah - fh) / 2, fw, fh);
    ctx.restore();
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 12 * ESC_POSTAL; ctx.shadowOffsetY = 2 * ESC_POSTAL;
    ctx.font = `700 ${Math.round(W * .021)}px Jost, sans-serif`; ctx.fillStyle = "#FBF5E8"; ctx.textBaseline = "top";
    letras(ctx, "LEMBRANÇA DO", W / 2, W * .075, W * .021 * .5);
    const nome = await carrega("assets/marca/palavra-creme.webp"), nw = W * .5, nh = nw * nome.naturalHeight / nome.naturalWidth;
    ctx.shadowBlur = W * .009 * ESC_POSTAL; ctx.shadowOffsetY = W * .0035 * ESC_POSTAL; ctx.shadowColor = "rgba(0,0,0,.4)";
    ctx.drawImage(nome, (W - nw) / 2, W * .075 + W * .021 * 1.25 + W * .012, nw, nh);
    ctx.restore();
    ctx.font = `400 ${Math.round(W * .017)}px Jost, sans-serif`; ctx.fillStyle = "#7a6650"; ctx.textBaseline = "middle";
    letras(ctx, legenda, W / 2, H - base / 2, W * .017 * .1);
    return cv;
  }
  // quebra de linha com trechos em negrito (rótulo verde + texto)
  function paragrafo(ctx, partes, x, y, maxW, lh, tam) {
    const pal = []; partes.forEach(([t, neg]) => t.split(/(\s+)/).filter(Boolean).forEach(w => pal.push([w, neg])));
    let cx = x, cy = y;
    pal.forEach(([w, neg]) => {
      ctx.font = `${neg ? 700 : 400} ${tam}px Jost, sans-serif`; const ww = ctx.measureText(w).width;
      if (/^\s+$/.test(w)) { if (cx > x) cx += ww; return; }
      if (cx + ww > x + maxW && cx > x) { cx = x; cy += lh; }
      ctx.fillStyle = neg ? "#12603F" : "#2b2a24"; ctx.fillText(w, cx, cy); cx += ww;
    });
    return cy + lh;
  }
  function paragrafoCor(ctx, txt, x, y, maxW, lh, cor, fonte) {
    ctx.font = fonte; ctx.fillStyle = cor; let linha = "";
    txt.split(" ").forEach(w => { const t = linha ? linha + " " + w : w; if (ctx.measureText(t).width > maxW && linha) { ctx.fillText(linha, x, y); y += lh; linha = w; } else linha = t; });
    if (linha) ctx.fillText(linha, x, y);
  }
  async function verso(d) {
    const W = 1800, H = 1200, cv = document.createElement("canvas"); cv.width = Math.round(W * ESC_POSTAL); cv.height = Math.round(H * ESC_POSTAL); const ctx = cv.getContext("2d"); ctx.scale(ESC_POSTAL, ESC_POSTAL);
    papel(ctx, W, H, true);
    const top = 79, lado = 83, fundo = H - 72, colE = 856, div = lado + colE + 32, xD = div + 34, fimD = W - lado;
    // crédito de gráfica correndo pela linha do meio, de baixo para cima, como nos postais impressos em offset
    {
      const tam = 21, partes = [["by ", 400, .16, "#ab9a7d"], ["OFFSET", 700, .3, "#8f7d60"], [" studio", 400, .16, "#ab9a7d"], ["   ·   offsetstudio.com.br", 400, .08, "#ab9a7d"]];
      const mede = ([t, p, e]) => { ctx.font = `${p} ${tam}px Jost, sans-serif`; return [...t].reduce((a, c) => a + ctx.measureText(c).width, 0) + tam * e * (t.length - 1); };
      const reg = 22, gapR = 14, larg = partes.reduce((a, pt, i) => a + mede(pt) + (i ? tam * pt[2] : 0), 0) + reg + gapR;
      const cy = (top + fundo) / 2, vao = larg / 2 + 18;   // a linha do meio se abre para o crédito
      ctx.fillStyle = "#d8c8aa"; ctx.fillRect(div - 2, top, 4, cy - vao - top); ctx.fillRect(div - 2, cy + vao, 4, fundo - cy - vao);
      ctx.save(); ctx.translate(div, cy); ctx.rotate(-Math.PI / 2);
      let x = -larg / 2;
      ctx.strokeStyle = "#ab9a7d"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x + reg / 2, 0, reg * .3, 0, 7); ctx.moveTo(x + reg / 2, -reg / 2); ctx.lineTo(x + reg / 2, reg / 2); ctx.moveTo(x, 0); ctx.lineTo(x + reg, 0); ctx.stroke();
      x += reg + gapR; ctx.textBaseline = "middle";
      partes.forEach((pt, i) => { const [t, p, e, c] = pt; if (i) x += tam * e; ctx.font = `${p} ${tam}px Jost, sans-serif`; ctx.fillStyle = c; x += letras(ctx, t, x, 1, tam * e, "left"); });
      ctx.restore();
    }
    ctx.textBaseline = "alphabetic";
    // AVISOS
    ctx.font = "700 27px Jost, sans-serif"; ctx.fillStyle = "#c8502a";
    letras(ctx, "AVISOS", lado, top + 26, 27 * .16, "left");
    ["#EAC955", "#E8913C", "#8ACADA", "#57A9BB"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(lado + i * 22, top + 42, 22, 6); });
    let y = top + 120;
    const cores = ["#EAC955", "#E8913C", "#57A9BB", "#8ACADA"];
    [...document.querySelectorAll("#pcAvisos li")].forEach((li, i) => {
      const st = li.querySelector("strong"), rot = st ? st.textContent : "", resto = li.textContent.slice(rot.length);
      ctx.fillStyle = cores[i % 4]; ctx.beginPath(); ctx.arc(lado + 10, y - 11, 9.5, 0, 7); ctx.fill();
      y = paragrafo(ctx, [[rot, true], [resto, false]], lado + 42, y, colE - 70, 46, 35) + 22;
    });
    // passeio: link escrito e QR do site (só quando o postal saiu do endereço oficial)
    const temQR = location.href.startsWith(SITE) || window.__qrTeste === true;
    const qy = fundo - 214;
    // a mensagem, escrita no cartão como num postal de verdade (assim ela vai junto com a imagem)
    if (qy - y > 150) {
      ctx.font = "italic 500 38px Jost, sans-serif"; ctx.fillStyle = "#2b4a8a";
      const my = y + Math.max(20, (qy - y - 150) / 2);
      paragrafoCor(ctx, "Te mandei um postal da Praia de Guaratiba. Vem dar uma passeada pela varanda!", lado, my + 30, colE - 60, 52, "#2b4a8a", "italic 500 38px Jost, sans-serif");
    }
    if (temQR) {
      const qr = await carrega("assets/marca/qr-site.png");
      ctx.fillStyle = "#fffdf7"; ctx.fillRect(lado - 8, qy - 8, 230, 230); ctx.drawImage(qr, lado, qy, 214, 214);
    }
    const tx = temQR ? lado + 250 : lado;
    ctx.font = "700 34px Jost, sans-serif"; ctx.fillStyle = "#12603F"; ctx.fillText("Passeie pela varanda", tx, qy + 52);
    ctx.font = "400 26px Jost, sans-serif"; ctx.fillStyle = "#7a6650";
    ctx.fillText(temQR ? "aponte a câmera ou abra o link:" : "abra o link:", tx, qy + 96);
    const link = (temQR ? SITE : location.origin + location.pathname).replace(/^https?:\/\//, "").replace(/\/$/, "");
    ctx.font = "600 25px Jost, sans-serif"; ctx.fillStyle = "#2b2a24";
    const corte = link.indexOf("/");
    if (corte > 0) { ctx.fillText(link.slice(0, corte), tx, qy + 146); ctx.fillText(link.slice(corte), tx, qy + 182); } else ctx.fillText(link, tx, qy + 146);
    // selo picotado com o sol da marca
    const sw = 234, sh = 292, sx = fimD - sw, sy = top;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = 3 * ESC_POSTAL; ctx.shadowOffsetY = 2 * ESC_POSTAL;
    ctx.fillStyle = "#fffdf7"; ctx.fillRect(sx, sy, sw, sh); ctx.restore();
    ctx.fillStyle = "#fbf6ea"; const rb = 9.5, passo = 28.5;
    for (let xx = sx + passo / 2; xx < sx + sw; xx += passo) { ctx.beginPath(); ctx.arc(xx, sy, rb, 0, 7); ctx.arc(xx, sy + sh, rb, 0, 7); ctx.fill(); }
    for (let yy = sy + passo / 2; yy < sy + sh; yy += passo) { ctx.beginPath(); ctx.arc(sx, yy, rb, 0, 7); ctx.arc(sx + sw, yy, rb, 0, 7); ctx.fill(); }
    const sg = ctx.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, "#8ACADA"); sg.addColorStop(1, "#57A9BB");
    ctx.fillStyle = sg; ctx.fillRect(sx + 29, sy + 29, sw - 58, sh - 58);
    const sol = await carrega("assets/marca/sol.webp"); const so = (sw - 58) * .72;
    ctx.drawImage(sol, sx + (sw - so) / 2, sy + 52, so, so);
    ctx.font = "700 21px Jost, sans-serif"; ctx.fillStyle = "#FBF5E8"; letras(ctx, "GUARATIBA", sx + sw / 2, sy + sh - 52, 21 * .2);
    // carimbo dos correios com a data e a hora (o mesmo do site), com a fonte embutida
    const fonte = await dataURL("assets/fonts/jost-latin.woff2");
    const cw = W * .23, ch = cw * 110 / 200;
    const cs = carimbo(d).replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" style="color:rgba(36,66,118,.72)" font-family="Jost" `)
      .replace("<g ", `<style>@font-face{font-family:Jost;src:url(${fonte}) format("woff2");font-weight:300 800}</style><g `);
    const cu = URL.createObjectURL(new Blob([cs], { type: "image/svg+xml" }));
    try {
      const ci = await carrega(cu);
      ctx.save(); ctx.translate(fimD - W * .105 - cw / 2, top + W * .08 + ch / 2); ctx.rotate(-11 * Math.PI / 180);
      ctx.drawImage(ci, -cw / 2, -ch / 2, cw, ch); ctx.restore();
    } catch (e) {} finally { URL.revokeObjectURL(cu); }
    // destinatário
    const linhas = [["Para", "você, que passou por aqui"], [null, "Av. Itália, Praia de Guaratiba"], [null, "Prado · Bahia"]];
    let ly = fundo - linhas.length * 78;
    linhas.forEach(([rot, txt]) => {
      let lx = xD;
      if (rot) { ctx.font = "700 26px Jost, sans-serif"; ctx.fillStyle = "#c8502a"; lx += letras(ctx, rot.toUpperCase(), xD, ly + 54, 26 * .14, "left") + 14; }
      ctx.font = "400 34px Jost, sans-serif"; ctx.fillStyle = "#2b2a24"; ctx.fillText(txt, lx, ly + 54);
      ctx.fillStyle = "#cdbd9f"; ctx.fillRect(xD, ly + 72, fimD - xD, 3);
      ly += 78;
    });
    return cv;
  }
  async function geraImagem() {
    const legenda = $("#pcLegenda").textContent, chave = legenda + "|" + $("#pcAvisos").textContent;
    if (imgPronta && imgChave === chave) return imgPronta;
    if (imgFazendo && imgFazendo.chave === chave) return imgFazendo.p;
    const p = (async () => {
      await document.fonts.load("700 30px Jost").catch(() => {}); await document.fonts.load("400 30px Jost").catch(() => {});
      const [f, v] = await Promise.all([frente(legenda), verso(new Date())]);
      const W = 1800, cw = 1640, chh = cw / 1.5, gap = 120, mt = 100, H = Math.round(mt * 2 + chh * 2 + gap);
      const cv = document.createElement("canvas"); cv.width = Math.round(W * ESC_POSTAL); cv.height = Math.round(H * ESC_POSTAL); const ctx = cv.getContext("2d"); ctx.scale(ESC_POSTAL, ESC_POSTAL);
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#1E3A2F"); bg.addColorStop(1, "#14291f");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const cartao = (img, cy, ang) => {
        ctx.save(); ctx.translate(W / 2, cy); ctx.rotate(ang * Math.PI / 180);
        ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 50 * ESC_POSTAL; ctx.shadowOffsetY = 22 * ESC_POSTAL;
        ctx.fillStyle = "#fbf6ea"; ctx.fillRect(-cw / 2, -chh / 2, cw, chh);
        ctx.shadowColor = "transparent"; ctx.drawImage(img, -cw / 2, -chh / 2, cw, chh); ctx.restore();
      };
      cartao(f, mt + chh / 2, -1.2);
      cartao(v, mt + chh + gap + chh / 2, .9);
      const blob = await new Promise(ok => cv.toBlob(ok, "image/jpeg", .9));
      return { arq: new File([blob], "postal-shopping-guaratiba.jpg", { type: "image/jpeg" }), cv };
    })();
    imgFazendo = { chave, p };
    try { imgPronta = await p; imgChave = chave; return imgPronta; } finally { if (imgFazendo && imgFazendo.p === p) imgFazendo = null; }
  }
  // a imagem é pesada (canvas grande com sombra): só monta com a rolagem parada há 800 ms e num momento livre do navegador, senão travava o fim da varanda
  let esperaImagem = 0;
  const preparaImagem = () => { clearTimeout(esperaImagem); esperaImagem = setTimeout(() => { esperaImagem = 0; const f = () => geraImagem().catch(() => {}); ("requestIdleCallback" in window) ? requestIdleCallback(f, { timeout: 4000 }) : f(); }, 800); };
  window.__postalImagem = () => geraImagem().then(r => r.arq);   // usado nos testes
  const ehIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const toque = matchMedia("(pointer:coarse)").matches;
  $("#pcMandar").addEventListener("click", async () => {
    const url = location.origin + location.pathname;
    const texto = `Te mandei um postal do Shopping Guaratiba, na Praia de Guaratiba (Prado, BA). Dá uma passeada pela varanda: ${url}`;
    let r = null;
    try { r = await geraImagem(); } catch (e) {}
    // celular: a imagem (frente e verso) numa mensagem só. No Android o texto com o link vai na legenda;
    // no iPhone o WhatsApp separa imagem e texto em duas mensagens, então vai só a imagem (o link e o QR estão no verso).
    if (r && toque && navigator.canShare && navigator.canShare({ files: [r.arq] })) {
      const dados = ehIOS ? { files: [r.arq] } : { files: [r.arq], text: texto };
      try { await navigator.share(dados); return; }
      catch (e) { if (e && e.name === "AbortError") return; if (e && e.name === "NotAllowedError") { toast("O postal está pronto. Toque de novo para mandar."); return; } }
    }
    // computador: copia a imagem e abre o WhatsApp com a mensagem; é só colar na conversa
    if (r) {
      let copiou = false;
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": new Promise(ok => r.cv.toBlob(ok, "image/png")) })]);
          copiou = true;
        }
      } catch (e) {}
      if (!copiou) { const a = document.createElement("a"), u = URL.createObjectURL(r.arq); a.href = u; a.download = r.arq.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
      toast(copiou ? "Postal copiado. No WhatsApp, cole a imagem (Ctrl+V) na conversa: a mensagem vai junto, na legenda." : "Imagem do postal baixada. No WhatsApp, anexe a imagem e mande com a mensagem na legenda.", 6000);
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  });
  let raf = 0;
  walk.addEventListener("scroll", () => { if (esperaImagem) preparaImagem(); if (!raf) raf = requestAnimationFrame(() => { raf = 0; atualiza(); }); }, { passive: true });
  // a foto do cartão começa a baixar num momento livre, para não pesar na chegada ao fim da varanda
  walk.addEventListener("scroll", () => { if ("requestIdleCallback" in window) requestIdleCallback(pinta, { timeout: 4000 }); else setTimeout(pinta, 1500); }, { once: true, passive: true });
  return { atualiza };
})();

/* ---------- loja aberta ---------- */
const lojaEl = $("#loja");
let atual = null, ultimoFoco = null, portaSlug = null;
const idx = slug => LOJAS.findIndex(l => l.slug === slug);
// porta ao lado de verdade: segue a ordem da varanda (a mesma do minimapa), não a ordem da lista em data.js
const vizinha = (slug, d) => { const n = NA_ORDEM.length, i = NA_ORDEM.findIndex(l => l.slug === slug); return NA_ORDEM[((i < 0 ? 0 : i) + d + n) % n]; };

/* "você está aqui": quem chega pelo QR da porta vê as vizinhas de verdade (ordem da varanda) e a quantos passos estão */
const PASSOS_POR_LOJA = 6;
function vocAqui(l) {
  const bays = [...document.querySelectorAll(".loja-baia")], i = bays.findIndex(b => b.dataset.slug === l.slug);
  const passos = j => Math.max(PASSOS_POR_LOJA, Math.round(Math.abs(j - i) * PASSOS_POR_LOJA / 2) * 2);
  const loja = j => LOJAS[idx(bays[j].dataset.slug)];
  const vz = [];
  if (i > 0) vz.push(`<button type="button" data-ir="${bays[i - 1].dataset.slug}"><span>← ${passos(i - 1)} passos</span><strong>${loja(i - 1).nome}</strong></button>`);
  if (i < bays.length - 1) vz.push(`<button type="button" data-ir="${bays[i + 1].dataset.slug}"><span>${passos(i + 1)} passos →</span><strong>${loja(i + 1).nome}</strong></button>`);
  // uma sugestão de outro tipo de loja, a mais perto daqui
  const quer = l.grupo === "noite" ? ["manha", "moda"] : ["noite"];
  let melhor = -1;
  for (const soAbertas of [true, false]) {
    bays.forEach((b, j) => { const o = LOJAS[idx(b.dataset.slug)]; if (Math.abs(j - i) > 1 && quer.includes(o.grupo) && (!soAbertas || o._st.on) && (melhor < 0 || Math.abs(j - i) < Math.abs(melhor - i))) melhor = j; });
    if (melhor >= 0) break;
  }
  const sug = melhor >= 0 ? `<p class="aqui-sug">A ${passos(melhor)} passos daqui: <button type="button" data-ir="${bays[melhor].dataset.slug}">${loja(melhor).nome}</button> · ${loja(melhor).cat.toLowerCase()}</p>` : "";
  return `<div class="aqui-box"><p class="aqui-tit"><span class="aqui-pin" aria-hidden="true"></span>Você está na porta desta loja</p><div class="aqui-viz">${vz.join("")}</div>${sug}</div>`;
}
/* minimapa: a fileira de portas da varanda, da entrada até o fim, com esta loja marcada (e "você", se veio pelo QR de outra porta).
   É um esquema da varanda, não um mapa do balneário. */
function mapaLoja(l) {
  const bays = [...document.querySelectorAll(".loja-baia")], n = bays.length, i = bays.findIndex(b => b.dataset.slug === l.slug);
  if (i < 0) return "";
  const eu = portaSlug && portaSlug !== l.slug ? bays.findIndex(b => b.dataset.slug === portaSlug) : -1;
  const portas = bays.map((b, j) => {
    const o = LOJAS[idx(b.dataset.slug)];
    return `<i class="mp-porta${j === i ? " esta" : ""}${j === eu ? " eu" : ""}" style="--c:${o.cor}"></i>`;
  }).join("");
  // posição da etiqueta; perto das pontas ela se apoia para dentro e não sai da faixa
  const pos = j => `${((j + .5) / n * 100).toFixed(2)}%;transform:translateX(${j < 3 ? -15 : j > n - 4 ? -85 : -50}%)`;
  const ord = i + 1, passosEntrada = (i + 1) * PASSOS_POR_LOJA;
  const daqui = eu >= 0 ? ` Você está a uns ${Math.max(PASSOS_POR_LOJA, Math.abs(i - eu) * PASSOS_POR_LOJA)} passos, ${i > eu ? "seguindo em frente" : "voltando"} pela varanda.` : "";
  return `<section class="loja-mapa" aria-label="Onde fica na varanda">
      <h3>Onde fica na varanda</h3>
      <div class="mp-faixa" aria-hidden="true">
        <span class="mp-entrada"><img src="assets/marca/sol.webp" alt=""></span>
        <div class="mp-portas" style="--n:${n}">${portas}
          <span class="mp-pin" style="left:${pos(i)};--c:${l.cor}"><b>${l.num ? rotuloLoja(l) : l.nome.split(" ")[0]}</b></span>
          ${eu >= 0 ? `<span class="mp-voce" style="left:${pos(eu)}"><b>Você</b></span>` : ""}
        </div>
        <span class="mp-fim"></span>
      </div>
      <p class="mp-txt">${ord}ª porta a partir da entrada do shopping, uns ${passosEntrada} passos.${daqui}</p>
    </section>`;
}
/* "Como funciona": valor, tempo, passo a passo e pagamento (campo opcional guia em data.js) */
function guiaLoja(g) {
  return `<section class="loja-guia" aria-label="${g.titulo || "Como funciona"}">
      <h3>${g.titulo || "Como funciona"}</h3>
      ${g.valor || g.tempo ? `<div class="guia-topo">
        ${g.valor ? `<div class="guia-card"><small>Valor</small><strong>${g.valor}</strong>${g.valorObs ? `<span>${g.valorObs}</span>` : ""}</div>` : ""}
        ${g.tempo ? `<div class="guia-card"><small>Tempo</small><strong>${g.tempo.replace(/^de /, "")}</strong><span>por ciclo</span></div>` : ""}
      </div>` : ""}
      ${g.passos ? `<ol class="guia-passos">${g.passos.map((p, i) => `<li><span class="guia-n" aria-hidden="true">${i + 1}</span><span>${p}</span></li>`).join("")}</ol>` : ""}
      ${g.pagamento ? `<div class="guia-pag"><small>Formas de pagamento</small><ul>${g.pagamento.map(p => `<li>${p}</li>`).join("")}</ul>${g.pagamentoObs ? `<p>${g.pagamentoObs}</p>` : ""}</div>` : ""}
    </section>`;
}
/* destaque no topo da loja (campo opcional alerta em data.js), ex.: emergências do Instituto Oral+ */
function alertaLoja(a) {
  return `<div class="loja-alerta${a.ok ? " ok" : ""}" role="note">
      <p class="alerta-kicker"><span class="alerta-pulso" aria-hidden="true"></span>${a.kicker}</p>
      <p class="alerta-txt">${a.texto}</p>
      ${a.tel || a.wa ? `<div class="alerta-acoes">
        ${a.tel ? `<a href="tel:+${a.tel}">Ligar ${a.telTexto}</a>` : ""}
        ${a.wa ? `<a href="https://wa.me/${a.wa}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ""}
      </div>` : ""}
    </div>`;
}
/* "Atendimento": avisos da loja (emergência, agendamento) e nota legal (campo opcional atend em data.js) */
function atendLoja(a) {
  return `<section class="loja-guia loja-atend" aria-label="Atendimento">
      <h3>${a.titulo || "Atendimento"}</h3>
      <div class="atend-itens">${a.itens.map(it => `<div class="atend-item${it.destaque ? " destaque" : ""}"><small>${it.rotulo}</small><p>${it.texto}</p></div>`).join("")}</div>
      ${a.nota ? `<p class="atend-nota">${a.nota}</p>` : ""}
    </section>`;
}
function corpoLoja(l) {
  const st = status(l, diaHoje, hora);
  const acoes = [];
  if (l.wa) acoes.push(`<a class="acao-1" href="https://wa.me/${l.wa}" target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>`);
  else if (l.walink) acoes.push(`<a class="acao-1" href="${l.walink}" target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>`);
  else if (l.tel) acoes.push(`<a class="acao-1" href="tel:+${l.tel}">Ligar ${l.telTexto}</a>`);
  else if (l.link) acoes.push(`<a class="acao-1" href="${l.link}" target="_blank" rel="noopener noreferrer">${l.linkRotulo || "Contato"}</a>`);
  if (l.extra) acoes.push(`<a class="${acoes.length ? "acao-2" : "acao-1"}" href="${l.extra.url}" target="_blank" rel="noopener noreferrer">${l.extra.rotulo}</a>`);
  if (l.ig) acoes.push(`<a class="${acoes.length ? "acao-2" : "acao-1"}" href="https://instagram.com/${l.ig}" target="_blank" rel="noopener noreferrer">Instagram @${l.ig}</a>`);
  if (l.tel && (l.wa || l.walink)) acoes.push(`<a class="acao-2" href="tel:+${l.tel}">Ligar</a>`);
  if (l.link && (l.wa || l.walink || l.tel)) acoes.push(`<a class="acao-2" href="${l.link}" target="_blank" rel="noopener noreferrer">Links da loja</a>`);
  acoes.push(`<button class="acao-2" type="button" data-share>Compartilhar</button>`);
  const ant = vizinha(l.slug, -1), prox = vizinha(l.slug, 1);
  return `
    <div class="loja-placa ${REDONDA.has(l.logo) ? "redonda" : ""}" style="--placa:${PLACA[l.logo]}"><img src="assets/logos/${l.logo}.webp" alt="Logo ${l.nome}"></div>
    <div class="loja-info">
      <h2 id="lojaNome">${l.nome}</h2>
      <p class="loja-meta">${l.num ? `${rotuloLoja(l)} · ` : ""}${l.cat}</p>
      <p class="loja-status ${st.on ? "" : "fechada"}">${st.txt}${manual ? ` <small>(às ${fmtH(Math.min(hora, 23.99))})</small>` : ""}</p>
      ${l.alerta ? alertaLoja(l.alerta) : ""}
      ${l.slug === portaSlug ? vocAqui(l) : ""}
      ${l.site ? `<a class="site-exclusivo" href="${l.site}" data-site><span class="se-foto" aria-hidden="true"${l.slug !== "la-taverna" ? ` style="background:url(assets/logos/${l.logo}.webp) 50% 50%/80% no-repeat,${l.cor}"` : ""}></span><span class="se-txt"><small>Site exclusivo da loja</small><strong>Entrar no site ${l.nome}</strong><span>${l.siteTexto || "Carta completa com preços, adega e a noite ao vivo"}</span></span><span class="se-seta" aria-hidden="true">→</span></a>` : ""}
      <blockquote class="loja-frase">“${l.frase}”</blockquote>
      <p class="loja-texto">${l.texto}</p>
      <div class="loja-acoes">${acoes.join("")}</div>
    </div>
    ${l.guia ? guiaLoja(l.guia) : ""}
    ${l.atend ? atendLoja(l.atend) : ""}
    <div class="loja-cols">
      <div><h3>O que você encontra</h3><ul>${l.tem.map(t => `<li>${t}</li>`).join("")}</ul></div>
      <div><h3>Horário</h3><div class="horario">${tabelaHorario(l, diaHoje)}</div></div>
    </div>
    ${mapaLoja(l)}
    <div class="loja-vizinhas">
      <button type="button" data-ir="${ant.slug}"><span aria-hidden="true">←</span> Porta ao lado<strong>${ant.nome}</strong></button>
      <button type="button" class="prox" data-ir="${prox.slug}">Próxima porta <span aria-hidden="true">→</span><strong>${prox.nome}</strong></button>
    </div>`;
}

function recorteDaVitrine(slug) {
  // o prédio do Grupo Guaratiba tem uma vitrine por vão: a câmera mira o conjunto
  const rs = [...document.querySelectorAll(`#b-${slug} .vitrine`)].map(v => v.getBoundingClientRect()); if (!rs.length) return null;
  const W = innerWidth, H = innerHeight, l = Math.min(...rs.map(q => q.left)), t = Math.min(...rs.map(q => q.top));
  const r = { left: l, top: t, right: Math.max(...rs.map(q => q.right)), bottom: Math.max(...rs.map(q => q.bottom)) };
  r.width = r.right - l; r.height = r.bottom - t;
  if (r.right < 0 || r.left > W || r.width < 4) return null;
  return { w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
}
/* câmera: um único movimento contínuo. A varanda inteira (walk) avança até a vitrine encher a tela,
   e a página da loja nasce do tamanho da vitrine e cresce junto, como se fosse o interior dela.
   Só transform e opacity (compositor), via Web Animations; setTimeout garante o fim mesmo com a aba oculta. */
const CAM = { dur: 1250, ease: "cubic-bezier(.65,0,.22,1)" };
/* tablet (tela grande de toque): a câmera aproxima menos. Ampliar a varanda inteira é o momento mais pesado do site:
   o Safari do iPad redesenha a cena toda na escala da câmera, e na tela grande do tablet entrar e sair das lojas
   chegava a estourar a memória (a página travava e recarregava com aviso de erro). */
const telaTablet = () => matchMedia("(pointer:coarse)").matches && Math.min(innerWidth, innerHeight) >= 600;
let camAnims = [];
/* o primeiro quadro em que a câmera anda de fato: com o aparelho ocupado, ele chega bem depois de a câmera ser criada */
const inicioDaCamera = lista => (lista[0] && lista[0].ready ? lista[0].ready.catch(() => {}) : Promise.resolve());
function camera(c, entrando, slug) {
  camAnims.forEach(a => a.cancel()); camAnims = [];
  const W = innerWidth, H = innerHeight, sky = $("#sky");
  /* zoom limitado: aproximar 6–8x obrigava o navegador a redesenhar a varanda inteira em altíssima resolução
     (era isso que engasgava em placa de vídeo integrada). A câmera chega até ZMAX e o painel da loja,
     que cresce a partir da vitrine, completa o "entrar". */
  const ZMAX = telaTablet() ? 1.6 : document.documentElement.classList.contains("leve") ? 1.9 : 2.6;
  const Zreal = Math.max(W / c.w, H / c.h) * 1.12;
  const Z = Math.min(Zreal, ZMAX);
  const tx = W / 2 - Z * c.cx, ty = H / 2 - Z * c.cy;      // leva o centro da vitrine ao centro da tela
  const camFim = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${Z.toFixed(3)})`;
  const lojaIni = `translate3d(${(c.cx - W / 2 / Zreal).toFixed(1)}px,${(c.cy - H / 2 / Zreal).toFixed(1)}px,0) scale(${(1 / Zreal).toFixed(4)})`;
  const ceuFim = `translate3d(${((W / 2 - c.cx) * .12).toFixed(1)}px,${((H / 2 - c.cy) * .12).toFixed(1)}px,0) scale(1.16)`;
  const id = "translate3d(0,0,0) scale(1)";
  const o = { duration: CAM.dur, easing: CAM.ease, fill: "forwards" };
  palco.style.transformOrigin = sky.style.transformOrigin = lojaEl.style.transformOrigin = "0 0";
  const ida = (a, b) => entrando ? [a, b] : [b, a];
  document.body.classList.add("camera-ativa");
  camAnims.push(palco.animate(ida({ transform: id }, { transform: camFim }), o));
  camAnims.push(sky.animate(ida({ transform: id }, { transform: ceuFim }), o));
  const op = entrando
    ? [{ opacity: .003, offset: 0 }, { opacity: .003, offset: .22 }, { opacity: 1, offset: .72 }, { opacity: 1, offset: 1 }]
    : [{ opacity: 1, offset: 0 }, { opacity: 1, offset: .28 }, { opacity: 0, offset: .78 }, { opacity: 0, offset: 1 }];
  camAnims.push(lojaEl.animate(ida({ transform: lojaIni }, { transform: id }), o));
  camAnims.push(lojaEl.animate(op, { duration: CAM.dur, easing: "linear", fill: "forwards" }));
  // dentro da vitrine, os planos passam pela câmera: o balcão e as pessoas crescem e somem antes da parede do fundo
  const pl = (v, sel, escala, some, apaga = true) => {
    const el = v.querySelector(sel); if (!el) return;
    el.style.transformOrigin = "50% 62%";
    const k = [{ scale: "1", opacity: 1, offset: 0 }, { scale: String(1 + (escala - 1) * .55), opacity: 1, offset: some * .55 },
      { scale: String(escala), opacity: apaga ? 0 : 1, offset: some }, { scale: String(escala), opacity: apaga ? 0 : 1, offset: 1 }];
    camAnims.push(el.animate(k, { duration: CAM.dur, easing: CAM.ease, fill: "forwards", direction: entrando ? "normal" : "reverse" }));
  };
  if (slug) document.querySelectorAll(`#b-${slug} .vitrine`).forEach(v => { pl(v, ".pl-frente", 2.6, .5); pl(v, ".pl-gente", 1.7, .66); pl(v, ".pl-fundo", 1.18, 1, false); });
}
/* ---------- mecanismo de transição das lojas ----------
   Estados: varanda → entrando → loja → saindo → varanda. Cada troca passa por aqui, e toda volta à
   varanda termina em cenaLimpa(), que zera câmera, estilos e camadas: o shopping volta sempre íntegro,
   não importa em que ponto a pessoa tocou, voltou pelo navegador ou trocou de loja. */
const palco = $("#palco");
let reavivar = () => {};
const TITULO_VARANDA = "Shopping Guaratiba · Tudo em apenas um lugar · Praia de Guaratiba, Prado-BA";
const Cena = { estado: "varanda", fila: null, desde: 0,
  muda(e) { this.estado = e; this.desde = performance.now(); document.documentElement.dataset.cena = e; } };
/* endereço: a loja aberta ganha uma entrada no histórico (#/loja). Ao sair pelo botão, o site volta essa entrada em vez
   de empilhar outra; assim o "voltar" do navegador (e o gesto de deslizar da borda, no iPad) nunca reabre lojas antigas. */
function enderecoVaranda() {
  if (history.state && history.state.loja) history.back();
  else if (location.hash) history.replaceState({}, "", location.pathname + location.search);
}
/* guarda: a cada segundo confere se a tela bate com o estado; se algo ficou no meio do caminho, conserta sozinho.
   Entrando ou saindo há mais de 4 s: se a câmera ainda está andando (tablet ocupado), espera até 8 s; parada ou sem câmera,
   conserta já. Ao abrir a loja à força, solta o preparo: uma câmera atrasada não pode mais começar depois (ela vinha voando
   por cima da loja já aberta, e o toque no "← Varanda" caía na varanda). */
const cameraAndando = () => camAnims.some(a => a.playState === "running");
setInterval(() => {
  const t = performance.now() - Cena.desde, aberta = !lojaEl.hidden, demorou = t > 4000 && (t > 8000 || !cameraAndando());
  if (Cena.estado === "varanda" && aberta) cenaLimpa();
  else if (Cena.estado === "loja" && !lojaEl.classList.contains("cheia")) lojaEl.classList.add("cheia");
  else if (Cena.estado === "entrando" && demorou) { Cena.preparo = null; soltaCamera(); lojaEl.classList.add("cheia"); lojaEl.classList.remove("sem-toque"); Cena.muda("loja"); }
  else if (Cena.estado === "saindo" && demorou) cenaLimpa();
  else if (Cena.estado === "varanda" && (palco.style.transform || document.body.classList.contains("camera-ativa"))) soltaCamera();
}, 1000);
function soltaCamera() {
  camAnims.forEach(a => a.cancel()); camAnims = [];
  for (const el of [palco, $("#sky"), lojaEl]) { el.style.transform = ""; el.style.transformOrigin = ""; }
  document.querySelectorAll(".vitrine [style*='transform-origin']").forEach(el => el.style.transformOrigin = "");
  document.body.classList.remove("camera-ativa");
}
function cenaLimpa() {
  Cena.preparo = null;
  soltaCamera();
  document.body.classList.remove("entrando");
  lojaEl.hidden = true; lojaEl.classList.remove("saindo", "trocando", "camera", "cheia", "modo-portal", "sem-toque");
  document.querySelectorAll(".loja-baia.acesa").forEach(b => b.classList.remove("acesa"));
  document.title = TITULO_VARANDA;
  Ceu.pausa && Ceu.pausa(false);
  // pede ao navegador um quadro novo da varanda (descarta qualquer camada que tenha ficado velha)
  requestAnimationFrame(() => { aoRolar && aoRolar(); reavivar(); });
  Cena.muda("varanda");
  if (Cena.fila) { const s = Cena.fila; Cena.fila = null; requestAnimationFrame(() => abrirLoja(s)); }
}
/* lojas com site exclusivo: a câmera mergulha na vitrine e a pessoa cai direto no site da loja */
function entrarNoSite(l) {
  const slug = l.slug;
  if (!lojaEl.hidden) { lojaEl.hidden = true; lojaEl.classList.remove("saindo", "trocando", "camera", "cheia"); soltaCamera(); }
  // veio de dentro de outra loja (porta ao lado): o endereço volta a ser o da varanda, para o "voltar" do site da loja cair nela
  if (history.state && history.state.loja) history.replaceState({}, "", location.pathname + location.search);
  document.title = TITULO_VARANDA;
  Cena.preparo = null; Cena.muda("portal");          // estado próprio: a guarda não desfaz a câmera no meio do caminho
  atual = l; Som.clima(null);
  lojaEl.style.setProperty("--cor", l.cor); lojaEl.style.setProperty("--tinta-loja", l.tinta);
  $("#lojaCorpo").innerHTML = `<div class="portal-loja"><img src="assets/logos/${l.logo}.webp" alt=""><span>Entrando no ${l.slug === "la-taverna" ? "site da La Taverna" : "Universo " + l.nome}…</span></div>`;
  lojaEl.classList.add("modo-portal");
  irPara(document.getElementById("b-" + slug), false);
  const c = reduz ? null : recorteDaVitrine(slug);
  document.querySelectorAll(".loja-baia.acesa").forEach(b => b.classList.remove("acesa"));
  document.getElementById("b-" + slug)?.classList.add("acesa");
  lojaEl.hidden = false; void lojaEl.offsetWidth;
  if (c) { lojaEl.classList.add("camera", "cheia"); camera(c, true, slug); } else lojaEl.classList.add("cheia");
  document.body.classList.add("entrando"); Som.porta(); Ceu.pausa && Ceu.pausa(true);
  setTimeout(() => { if (Cena.estado === "portal") location.href = l.site; }, reduz ? 150 : CAM.dur + 60);
  // se a navegação não acontecer (sem internet, bloqueio), volta para a varanda em vez de ficar preso
  setTimeout(() => { if (Cena.estado === "portal" && document.visibilityState === "visible") cenaLimpa(); }, CAM.dur + 6000);
}
function voltouDoSite() {
  cenaLimpa();
  document.querySelectorAll(".loja-baia.acesa").forEach(b => b.classList.remove("acesa"));
}
function abrirLoja(slug, { empurrar = true } = {}) {
  const l = LOJAS[idx(slug)]; if (!l) return;
  if (Cena.estado === "saindo") { Cena.fila = slug; return; }          // espera a câmera voltar e então entra
  if (Cena.estado === "entrando" || Cena.estado === "portal") return;   // um toque por vez
  Medir.visita(`/loja/${l.slug}`, l.nome);
  if (l.site) return entrarNoSite(l);
  lojaEl.classList.remove("modo-portal");
  const trocando = !lojaEl.hidden && !lojaEl.classList.contains("saindo");
  atual = l; Som.clima(l);
  if (!trocando) ultimoFoco = document.activeElement;
  lojaEl.style.setProperty("--cor", l.cor);
  lojaEl.style.setProperty("--tinta-loja", l.tinta);
  $("#lojaCorpo").innerHTML = corpoLoja(l);
  $("#lojaScroll").scrollTop = 0;
  document.title = `${l.nome} · Shopping Guaratiba`;
  if (empurrar) {
    // trocar de loja lá dentro (porta ao lado) substitui a entrada: o "voltar" leva sempre de volta à varanda
    const nossa = history.state && history.state.loja;
    if (trocando) history.replaceState(nossa ? { loja: slug } : {}, "", `#/${slug}`);
    else history.pushState({ loja: slug }, "", `#/${slug}`);
  }
  if (!trocando) soltaCamera();
  frMonta(document.getElementById("b-" + slug));   // a câmera entra numa vitrine já montada
  irPara(document.getElementById("b-" + slug), false);
  lojaEl.classList.remove("saindo");
  lojaEl.classList.toggle("trocando", trocando);
  if (trocando) { camAnims.forEach(a => a.finish && a.finish()); }
  if (!trocando) {
    const c = reduz ? null : recorteDaVitrine(slug);
    lojaEl.classList.remove("cheia", "camera");
    document.querySelectorAll(".loja-baia.acesa").forEach(b => b.classList.remove("acesa"));
    document.getElementById("b-" + slug)?.classList.add("acesa");
    // 1) prepara: a loja já existe invisível, o navegador monta e pinta o painel antes de qualquer movimento
    Cena.muda("entrando");
    if (c) lojaEl.classList.add("camera");
    lojaEl.classList.add("sem-toque");   // a página da loja já está na tela, invisível: um 2º toque na vitrine não pode cair nela
    lojaEl.hidden = false;
    const preparo = Cena.preparo = {};
    // 2) anima: dois quadros depois, com o trabalho pesado já feito, a câmera começa sem tranco
    const imgs = [...lojaEl.querySelectorAll("img")].slice(0, 8).map(im => (im.decode ? im.decode().catch(() => {}) : null));
    const espera = Promise.race([Promise.all(imgs), new Promise(r => setTimeout(r, 350))]);
    espera.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (Cena.preparo !== preparo) return;
      lojaEl.classList.add("cheia");
      if (c) { try { camera(c, true, slug); } catch (_) { soltaCamera(); } }   // se a câmera falhar, a loja abre direto
      const minhas = camAnims.slice();
      const pronto = () => { if (Cena.preparo === preparo && Cena.estado === "entrando") Cena.muda("loja"); };
      const toques = () => { if (Cena.preparo === preparo) lojaEl.classList.remove("sem-toque"); };
      if (minhas.length) {
        Promise.all(minhas.map(a => a.finished.catch(() => {}))).then(pronto);
        // os prazos contam do primeiro quadro da câmera, não de quando ela foi criada: num tablet ocupado ela começa
        // atrasada, e contar antes dava a loja por aberta com a página ainda a meio caminho
        inicioDaCamera(minhas).then(() => {
          setTimeout(toques, CAM.dur * .55);   // com a câmera no meio do caminho a página já aparece: os toques voltam
          setTimeout(pronto, CAM.dur + 600);   // garantia, caso alguma animação não avise
        });
      } else { toques(); setTimeout(pronto, 500); }
    })));
    document.body.classList.add("entrando");
    Som.porta(); Ceu.pausa && Ceu.pausa(true);
  }
  setTimeout(() => $("#lojaScroll").focus({ preventScroll: true }), trocando ? 0 : 800);
}
function fecharLoja({ voltar = true } = {}) {
  if (lojaEl.hidden) return;
  if (Cena.estado === "saindo" || lojaEl.classList.contains("saindo")) return;   // já está saindo: um segundo toque não reinicia a câmera
  if (Cena.estado === "entrando" && !camAnims.length) { Cena.preparo = null; Som.clima(null); cenaLimpa();
    if (voltar) enderecoVaranda(); return; }
  Cena.fila = null; Cena.preparo = null; Cena.muda("saindo");
  const slug = atual?.slug;
  // se a câmera ainda está entrando, ela volta do ponto em que está (sem saltar para dentro da loja e piscar)
  const meioCaminho = camAnims.length && camAnims.some(a => a.playState === "running");
  let c = null;
  if (!reduz && slug && !meioCaminho) {
    camAnims.forEach(a => a.cancel()); camAnims = [];
    c = recorteDaVitrine(slug);   // mede a vitrine sem a câmera aplicada
  }
  Som.clima(null);
  lojaEl.classList.add("saindo"); lojaEl.classList.remove("trocando");
  document.body.classList.remove("entrando");
  try {
    if (meioCaminho) camAnims.forEach(a => a.reverse());
    else if (c) camera(c, false, slug); else lojaEl.classList.remove("cheia");
  } catch (_) { soltaCamera(); lojaEl.classList.remove("cheia"); }   // se a câmera falhar, a loja some e a varanda volta inteira
  setTimeout(() => document.querySelectorAll(".loja-baia.acesa").forEach(b => b.classList.remove("acesa")), 700);
  Ceu.pausa && Ceu.pausa(false);
  // esconde a loja só quando a câmera terminou de verdade (o relógio pode atrasar no celular)
  const minhas = camAnims.slice();
  const acabar = () => {
    if (Cena.estado !== "saindo" || camAnims.some(a => !minhas.includes(a))) return;
    cenaLimpa();
  };
  if (reduz || !minhas.length) setTimeout(acabar, reduz ? 0 : 480);
  else Promise.all(minhas.map(a => a.finished.catch(() => {}))).then(() => requestAnimationFrame(acabar));
  inicioDaCamera(minhas).then(() => setTimeout(acabar, CAM.dur + 900));   // garantia, contada do primeiro quadro da câmera
  document.title = TITULO_VARANDA;
  if (voltar) enderecoVaranda();
  const b = slug && document.getElementById("b-" + slug);
  (b || ultimoFoco)?.focus({ preventScroll: true });
}
baysEl.addEventListener("click", e => {
  const a = e.target.closest(".loja-baia"); if (!a) return;
  e.preventDefault(); abrirLoja(a.dataset.slug);
});
$("#lojaFechar").addEventListener("click", () => fecharLoja());
$("#lojaAnt").addEventListener("click", () => abrirLoja(vizinha(atual.slug, -1).slug));
$("#lojaProx").addEventListener("click", () => abrirLoja(vizinha(atual.slug, 1).slug));
lojaEl.addEventListener("click", async e => {
  const ir = e.target.closest("[data-ir]"); if (ir) { abrirLoja(ir.dataset.ir); return; }
  if (e.target.closest("[data-share]")) {
    const url = `${location.origin}${location.pathname}#/${atual.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: `${atual.nome} · Shopping Guaratiba`, text: `${atual.nome}, no Shopping Guaratiba (Praia de Guaratiba, Prado-BA)`, url });
      else { await navigator.clipboard.writeText(url); toast("Link da loja copiado"); }
    } catch (_) {}
  }
});
lojaEl.addEventListener("keydown", e => {
  if (e.key === "Escape") fecharLoja();
  if (e.key === "Tab") prender(e, lojaEl);
});
function prender(e, cont) {
  const f = [...cont.querySelectorAll("a[href],button:not([hidden]),input")].filter(x => x.offsetParent !== null);
  if (!f.length) return;
  const p = f[0], u = f[f.length - 1];
  if (e.shiftKey && document.activeElement === p) { u.focus(); e.preventDefault(); }
  else if (!e.shiftKey && document.activeElement === u) { p.focus(); e.preventDefault(); }
}
addEventListener("popstate", () => {
  const m = location.hash.match(/^#\/(.+)$/);
  if (m && idx(m[1]) >= 0 && !LOJAS[idx(m[1])].site) abrirLoja(m[1], { empurrar: false }); else fecharLoja({ voltar: false });
});

/* ---------- diretório ---------- */
const dirEl = $("#diretorio"); let dirAberto = false;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/* busca por necessidade: entende o que a pessoa precisa e indica a loja que mais faz sentido */
const PARADAS = new Set("de da do das dos pra para um uma uns umas quero queria preciso precisando comprar compra onde tem o a os as e com meu minha meus minhas que algum alguma alguem pro na no nas nos em me vender vende achar acho bom boa".split(" "));
const tokens = t => norm(t).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 1 && !PARADAS.has(w));
const raiz = w => w.length > 4 ? w.replace(/(oes|aes|ns|es|s)$/, "") : w;
const NEC = (window.NECESSIDADES || []).map(n => ({ ...n, kt: n.k.map(k => tokens(k).map(raiz)).filter(k => k.length) }));
const textoLoja = new Map(LOJAS.map(l => [l.slug, new Set(tokens([l.nome, l.cat, l.frase, l.texto, ...l.tem].join(" ")).map(raiz))]));
function sugerir(q) {
  const ts = tokens(q).map(raiz); if (!ts.length) return [];
  const casa = (a, b) => a === b || (a.length >= 4 && b.startsWith(a)) || (b.length >= 4 && b.length >= a.length - 2 && a.startsWith(b));
  const pts = new Map(), porque = new Map();
  const soma = (slug, v, m) => { pts.set(slug, (pts.get(slug) || 0) + v); if (m && !porque.has(slug)) porque.set(slug, m); };
  const achados = [];
  NEC.forEach(n => {
    let melhor = 0;
    n.kt.forEach(kw => {
      const achou = kw.filter(p => ts.some(t => casa(t, p))).length;
      if (achou === kw.length) melhor = Math.max(melhor, 2 + kw.length);       // expressão inteira
      else if (achou && kw.length > 1) melhor = Math.max(melhor, achou * .8);  // parte dela
    });
    if (melhor) achados.push([n, melhor]);
  });
  // a expressão mais específica manda; as genéricas que também casaram contam pela metade
  const topo = Math.max(0, ...achados.map(a => a[1]));
  achados.sort((a, b) => b[1] - a[1]).forEach(([n, melhor]) => n.s.forEach(([slug, m], k) => soma(slug, (melhor < topo ? melhor / 2 : melhor) * (1 - k * .22), m)));
  LOJAS.forEach(l => {
    const tx = textoLoja.get(l.slug); let v = 0;
    ts.forEach(t => { for (const w of tx) if (casa(t, w)) { v += 1; break; } });
    if (norm(l.nome).includes(norm(q.trim()))) v += 4;
    if (v) soma(l.slug, v, null);
  });
  return [...pts].map(([slug, v]) => {
    const l = LOJAS[idx(slug)];
    return { l, v: v * (atende(l) ? 1.3 : 1) + (atende(l) ? .3 : 0), m: porque.get(slug) || l.tem.find(t => ts.some(x => norm(t).includes(x))) || l.cat };
  }).sort((a, b) => b.v - a.v).reduce((r, x, i, todos) => {
    // quem precisa agora quer loja aberta: uma aberta quase tão boa passa a frente da fechada
    if (i === 0 && !atende(x.l)) { const ab = todos.find(y => atende(y.l) && y.v >= x.v * .6); if (ab) return [ab, x, ...todos.filter(y => y !== ab && y !== x)]; }
    return i === 0 ? todos : r;
  }, []);
}
const itemDir = (l, sub) => `<button class="dir-item" type="button" data-slug="${l.slug}">
      <img src="assets/logos/${l.logo}.webp" alt="" style="--placa:${PLACA[l.logo]}">
      <span><strong>${l.nome}</strong><small>${sub}</small></span>
      <span class="st ${l._st.on ? "" : "f"}">${l._st.on ? "Aberta" : "Fechada"}</span></button>`;
function listarDiretorio(q = "") {
  const n = norm(q.trim());
  let out = "";
  if (!n) {
    out += `<div class="dir-chips" role="list">${(window.SUGESTOES_BUSCA || []).map(c => `<button type="button" class="chip" role="listitem" data-q="${esc(c)}">${esc(c)}</button>`).join("")}</div>`;
  } else {
    const r = sugerir(q);
    if (r.length) {
      const top = r[0], l = top.l;
      // se a melhor está fechada, mostra também a melhor alternativa aberta agora
      const aberta = !atende(l) && r.slice(1).find(x => x.l._st.on && x.v >= top.v * .45);
      out += `<p class="dir-rot">Pra “${esc(q.trim())}”, a melhor opção é</p>
      <button class="dir-top" type="button" data-slug="${l.slug}" style="--cor:${l.cor};--placa:${PLACA[l.logo]}">
        <img src="assets/logos/${l.logo}.webp" alt="">
        <span class="dt-txt"><strong>${l.nome}</strong><span class="dt-porque">${esc(top.m)}</span>
        <small class="${l._st.on ? "" : "f"}">${l._st.txt}${!l._st.on && l.aut ? ` · <span class="dt-aut">${l.aut.toLowerCase()}</span>` : ""}${l.num ? " · " + rotuloLoja(l).toLowerCase() : ""}</small></span>
        <span class="dt-ir">Ir até lá <span aria-hidden="true">→</span></span></button>`;
      // o mascote leva até a porta, caminhando junto pela varanda (só quando ele está no site)
      if (document.querySelector(".preguica")) out += `<button class="dir-guia" type="button" data-guia="${l.slug}"><span class="dg-ico" aria-hidden="true">→</span>
        <span>O Guaratibinha te leva até a porta<small>Caminhando pela varanda, devagarinho</small></span></button>`;
      if (aberta) out += `<p class="dir-rot">Aberta agora</p>` + itemDir(aberta.l, esc(aberta.m) + " · " + aberta.l._st.txt.replace("Aberta · ", ""));
      const outras = r.slice(1).filter(x => x !== aberta && x.v >= top.v * .42).slice(0, 4);
      if (outras.length) out += `<p class="dir-rot">Também resolve</p>` + outras.map(x => itemDir(x.l, esc(x.m))).join("");
    }
    if (!r.length) out = `<p class="dir-vazio">Ainda não achei uma loja pra “${esc(q)}”. Tente dizer do que precisa, como “protetor solar”, “presente” ou “jantar”.</p>`;
    $("#diretorio-lista").innerHTML = out; return;
  }
  GRUPOS.forEach(g => {
    const ls = LOJAS.filter(l => l.grupo === g.id);
    out += `<h3>${g.titulo}</h3>` + ls.map(l => itemDir(l, (l.num ? rotuloLoja(l) + " · " : "") + l.cat)).join("");
  });
  $("#diretorio-lista").innerHTML = out;
}
function abrirDir() {
  dirAberto = true; listarDiretorio($("#busca").value); dirEl.hidden = false;
  setTimeout(() => dirEl.classList.add("on"), 20);
  setTimeout(() => $("#busca").focus(), 200);
}
function fecharDir() {
  dirAberto = false; dirEl.classList.remove("on");
  setTimeout(() => dirEl.hidden = true, reduz ? 0 : 450); $("#btnLojas").focus();
}
/* Guaratibinha guia: a varanda caminha até a loja com ele andando junto; na porta ele para, acena e apresenta a loja.
   O mascote escuta o evento "guaratibinha:guiar" (ferramentas/preguica/preguica.src.js). Sem ele, só caminha e acende a vitrine. */
function guiarAte(slug) {
  const b = document.getElementById("b-" + slug), l = LOJAS.find(x => x.slug === slug);
  if (!b || !l) return abrirLoja(slug);
  const avisa = d => dispatchEvent(new CustomEvent("guaratibinha:guiar", { detail: d }));
  avisa({ fase: "ida", frase: `Bora! Eu te levo até a ${l.nome}. Devagarinho, né?` });
  irPara(b);
  let ant = -1, parado = 0, t0 = performance.now();
  (function espera() {
    const x = walk.scrollLeft;
    parado = Math.abs(x - ant) < 1 ? parado + 1 : 0; ant = x;
    if (parado < 3 && performance.now() - t0 < 9000) return setTimeout(espera, 90);
    const r = b.getBoundingClientRect(), tr = $("#track").getBoundingClientRect();
    const st = l._st || {};
    avisa({ fase: "chegou", x: r.left - tr.left + Math.max(r.width * .3, 150),
      frase: `Chegamos! Essa é a ${l.nome}. ${st.on ? "Tá aberta agora." : (st.txt || "").replace(/^Fechada · /, "Agora tá fechada, ") + "."} Toca na vitrine pra entrar.` });
    b.classList.add("acesa"); setTimeout(() => b.classList.remove("acesa"), 2600);
    b.focus({ preventScroll: true });
  })();
}
$("#btnLojas").addEventListener("click", abrirDir);
$("#dirFechar").addEventListener("click", fecharDir);
dirEl.addEventListener("click", e => {
  if (e.target === dirEl) return fecharDir();
  const chip = e.target.closest(".chip");
  if (chip) { const b = $("#busca"); b.value = chip.dataset.q; listarDiretorio(b.value); b.focus(); return; }
  const g = e.target.closest("[data-guia]");
  if (g) { dirAberto = false; dirEl.classList.remove("on"); dirEl.hidden = true; guiarAte(g.dataset.guia); return; }
  const it = e.target.closest(".dir-item,.dir-top"); if (!it) return;
  dirAberto = false; dirEl.classList.remove("on"); dirEl.hidden = true;
  abrirLoja(it.dataset.slug);
});
dirEl.addEventListener("keydown", e => { if (e.key === "Escape") fecharDir(); if (e.key === "Tab") prender(e, dirEl); });
$("#busca").addEventListener("input", e => listarDiretorio(e.target.value));

/* ---------- serviços na fachada da entrada (data.js > SERVICOS) ----------
   Cada plaquinha é um serviço do shopping; tocar nela faz o Guaratibinha levar a pessoa até a porta da loja. */
const ICO_SERV = {
  farmacia:   '<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>',
  lavanderia: '<rect x="4.5" y="3" width="15" height="18" rx="2.2"/><circle cx="12" cy="13.2" r="4.4"/><path d="M7.5 6.3h2.5M15.5 6.3h1"/><path d="M8.6 13.6c1.1-.9 2.3-.9 3.4 0s2.3.9 3.4 0"/>',
  mercado:    '<path d="M3 4.5h2.2l2.1 10a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.1"/><circle cx="9.6" cy="19.6" r="1.4"/><circle cx="17" cy="19.6" r="1.4"/>',
  dente:      '<path d="M12 6c-1.6-1.6-4.3-2-5.8-.8C4.4 6.6 4.6 9.4 5.4 11.7c.7 2 .9 4.1 1.2 6.1.3 1.9 1 2.9 1.8 2.9.9 0 1.2-1 1.5-2.6.3-1.6.8-3 2.1-3s1.8 1.4 2.1 3c.3 1.6.6 2.6 1.5 2.6.8 0 1.5-1 1.8-2.9.3-2 .5-4.1 1.2-6.1.8-2.3 1-5.1-.8-6.5C16.3 4 13.6 4.4 12 6z"/>',
  tesoura:    '<circle cx="6.2" cy="6.4" r="2.7"/><circle cx="6.2" cy="17.6" r="2.7"/><path d="M8.5 7.9 20 17.5M8.5 16.1 20 6.5"/>',
  kids:       '<path d="M12 3.2a5 5 0 0 1 5 5c0 3.6-2.9 6.6-5 6.6s-5-3-5-6.6a5 5 0 0 1 5-5z"/><path d="m11 16.3 1-1.5 1 1.5z"/><path d="M12 16.3c.2 1.7-1.6 2.4-.6 4.5"/>',
  casa:       '<path d="M3.5 11.2 12 4.3l8.5 6.9"/><path d="M6 9.6V20h12V9.6"/><path d="M10.2 20v-5.2h3.6V20"/>',
  tomada:     '<path d="M9 3.5v4.8M15 3.5v4.8"/><path d="M6.3 8.3h11.4v3.2a5.7 5.7 0 0 1-11.4 0z"/><path d="M12 17.2v3.6"/>',
  cabide:     '<path d="M9.9 6.6a2.1 2.1 0 1 1 3.2 1.8c-.7.4-1.1 1-1.1 1.8v.6"/><path d="M12 10.8 3.6 16.6c-.8.6-.4 1.9.6 1.9h15.6c1 0 1.4-1.3.6-1.9z"/>',
};
(function servicosFachada() {
  const ul = $("#servicos"); if (!ul || !window.SERVICOS) return;
  ul.innerHTML = SERVICOS.filter(s => document.getElementById("b-" + s.loja)).map((s, i) => {
    const miolo = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO_SERV[s.ico] || ""}</svg><span>${esc(s.nome)}</span>`;
    const l = LOJAS.find(x => x.slug === s.loja);
    return `<li style="--i:${i}"><button type="button" class="serv" data-serv="${s.loja}" aria-label="${esc(s.nome)}: ${esc(l ? l.nome : "")}">${miolo}</button></li>`;
  }).join("");
  ul.addEventListener("click", e => {
    const b = e.target.closest("[data-serv]"); if (!b) return;
    Medir.evento(`servico/${b.dataset.serv}`, `Serviço da fachada · ${b.textContent.trim()}`);
    guiarAte(b.dataset.serv);
  });
})();

/* ---------- medição sem cookies (GoatCounter), para o relatório mensal ao dono ----------
   Só contagens agregadas: visitas, cada loja aberta, QR de cada porta, aberturas pelo ícone da tela de início e cliques em
   WhatsApp, Instagram, telefone, site da loja, "Como chegar" e compartilhar. Sem cookies e sem script de terceiros:
   cada contagem é uma imagem de 1 pixel enviada ao GoatCounter. Desligada até preencher GC_CODIGO (a conta é criada pelo
   Samuel em goatcounter.com). Não conta fora de HTTPS (localhost, testes) nem com "não rastrear" ligado no navegador. */
const Medir = (() => {
  const GC_CODIGO = "";   // [A CONFIRMAR] código da conta no GoatCounter, por exemplo "guaratibashopping"
  const liga = !!GC_CODIGO && location.protocol === "https:" && navigator.doNotTrack !== "1";
  const ultimo = new Map();
  function envia(p, t, evento) {
    if (!liga) return;
    const agora = Date.now(); if (ultimo.get(p) > agora - 30000) return; ultimo.set(p, agora);   // toque repetido não infla a conta
    const q = new URLSearchParams({ p, t: t || p, s: `${screen.width},${screen.height},${devicePixelRatio || 1}`, rnd: Math.random().toString(36).slice(2, 9) });
    if (evento) q.set("e", "true"); else if (document.referrer && !document.referrer.startsWith(location.origin)) q.set("r", document.referrer);
    new Image().src = `https://${GC_CODIGO}.goatcounter.com/count?${q}`;
  }
  // cliques que interessam ao lojista, contados num lugar só
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href],[data-share]"); if (!a) return;
    const onde = !lojaEl.hidden && atual ? atual.slug : "shopping", h = a.getAttribute("href") || "";
    const tipo = a.hasAttribute("data-share") ? "compartilhar" : a.hasAttribute("data-site") ? "site" : /wa\.me|whatsapp/i.test(h) ? "whatsapp"
      : /instagram\.com/i.test(h) ? "instagram" : /^tel:/i.test(h) ? "telefone" : /google\.[^/]+\/maps|maps\.app|goo\.gl\/maps/i.test(h) ? "como-chegar" : "";
    if (tipo) envia(`clique/${tipo}/${onde}`, `${tipo} · ${onde}`, true);
  }, true);
  return { visita: (p, t) => envia(p, t, false), evento: (p, t) => envia(p, t, true) };
})();

/* ---------- toast ---------- */
let tt;
function toast(msg, ms = 3200) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), ms); }

/* ---------- som ambiente (gerado no navegador) ---------- */
let somLigado = false;
const Som = (() => {
  let ctx, mar, marGain, master, passaroT;
  function iniciar() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    mar = ctx.createBufferSource(); mar.buffer = buf; mar.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
    marGain = ctx.createGain(); marGain.gain.value = 0.5;
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.11; lfoG.gain.value = 0.2;
    lfo.connect(lfoG); lfoG.connect(marGain.gain); lfo.start();
    mar.connect(lp); lp.connect(marGain); marGain.connect(master); mar.start();
  }
  /* trilha praiana gerada ao vivo: violão de nylon em levada de ijexá/reggae, baixo redondo,
     ganzá, conga e uma melodia de steel drum. Tudo sintetizado (WebAudio), sem arquivos de áudio. */
  const BPM = 92, PASSO = 60 / BPM / 4;                     // semicolcheia
  const nota = m => 440 * Math.pow(2, (m - 69) / 12);
  // D7M – Bm7 – Em7 – A7 (cada um 1 compasso)
  const HARM = [{ b: 38, a: [62, 66, 69, 73] }, { b: 35, a: [59, 62, 66, 69] }, { b: 40, a: [59, 62, 67, 71] }, { b: 33, a: [61, 64, 67, 69] }];
  const MEL = [ // 8 compassos × 16 passos; null = pausa (pentatônica de Ré)
    [78,null,null,76,null,null,74,null,71,null,null,null,74,null,76,null],[78,null,81,null,null,78,null,null,76,null,null,null,null,null,null,null],
    [74,null,null,76,null,null,78,null,76,null,74,null,71,null,null,null],[69,null,null,null,71,null,74,null,null,null,null,null,null,null,null,null],
    [81,null,null,78,null,null,76,null,78,null,null,76,74,null,null,null],[76,null,78,null,81,null,null,null,83,null,81,null,78,null,null,null],
    [76,null,null,74,null,71,null,null,74,null,null,null,76,null,null,null],[74,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]];
  const cacheKS = {};
  function ks(freq, dur) {
    const k = freq.toFixed(1) + dur; if (cacheKS[k]) return cacheKS[k];
    const sr = ctx.sampleRate, N = Math.round(sr / freq), len = Math.round(sr * dur), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    for (let i = 0; i < N; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / N * .5);
    for (let i = N; i < len; i++) d[i] = (d[i - N] + d[i - N + 1]) * 0.4985;
    return cacheKS[k] = buf;
  }
  function corda(freq, t, vol, dur = 1.6, abafa = 0) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = ks(freq, dur); f.type = "lowpass"; f.frequency.value = 2600;
    g.gain.setValueAtTime(vol, t); if (abafa) g.gain.setTargetAtTime(0, t + abafa, .04);
    s.connect(f); f.connect(g); g.connect(bus.violao); s.start(t); s.stop(t + dur);
  }
  function baixo(m, t, d) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = nota(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .015); g.gain.setTargetAtTime(.0001, t + d * .6, d * .25);
    o.connect(g); g.connect(bus.baixo); o.start(t); o.stop(t + d + .4);
  }
  let ruido;
  function ganza(t, v) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = "highpass"; f.frequency.value = 6500;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + .07);
    s.connect(f); f.connect(g); g.connect(bus.perc); s.start(t, Math.random() * 2); s.stop(t + .09);
  }
  function conga(t, f0, v) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine";
    o.frequency.setValueAtTime(f0 * 1.5, t); o.frequency.exponentialRampToValueAtTime(f0, t + .04);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .28);
    o.connect(g); g.connect(bus.perc); o.start(t); o.stop(t + .3);
  }
  function steel(m, t, v = .07) { // steel drum: parciais 1, 2 e 3 com decaimentos diferentes
    const f = nota(m);
    [[1, 1, .9], [2, .55, .5], [3, .22, .3], [4.2, .08, .15]].forEach(([p, a, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * p;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(bus.steel); o.start(t); o.stop(t + d + .05);
    });
  }
  let musica, eco, passoN = 0, proxT = 0, agendaT, bus = {}, mixAtual = null, melodiaSempre = false;
  /* cada loja muda a mixagem: café puxa o violão, moda puxa o steel drum, comida e bar puxam a percussão e o baixo */
  const MIX = {
    rua: { violao: 1, baixo: 1, perc: 1, steel: 1 },
    manha: { violao: 1.35, baixo: .8, perc: .5, steel: .6 },
    moda: { violao: .85, baixo: .9, perc: .8, steel: 1.45 },
    servicos: { violao: 1.05, baixo: .9, perc: .7, steel: .9 },
    noite: { violao: .85, baixo: 1.3, perc: 1.45, steel: .85 },
    acaraje: { violao: .7, baixo: 1.25, perc: 1.9, steel: .6 },
  };
  function aplicaMix(nome) {
    mixAtual = nome; if (!musica) return;
    const m = MIX[nome] || MIX.rua, t = ctx.currentTime;
    for (const k in bus) bus[k].gain.setTargetAtTime(m[k], t, .5);
    // dentro da loja o mar fica mais distante
    marGain.gain.setTargetAtTime(nome === "rua" ? .34 - noite(hora) * .1 : .12, t, .6);
    melodiaSempre = nome === "moda";
  }
  function montaMusica() {
    musica = ctx.createGain(); musica.gain.value = .5; musica.connect(master);
    ["violao", "baixo", "perc", "steel"].forEach(k => { bus[k] = ctx.createGain(); bus[k].connect(musica); });
    const len = ctx.sampleRate * 3; ruido = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // eco suave só para a melodia
    eco = ctx.createGain(); eco.gain.value = .5;
    const dl = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    dl.delayTime.value = PASSO * 3; fb.gain.value = .32; lp.type = "lowpass"; lp.frequency.value = 2200;
    eco.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(musica);
    bus.steel.connect(eco);
    aplicaMix(mixAtual || "rua");
  }
  function tocaPasso(i, t) {
    const comp = Math.floor(i / 16), p = i % 16, h = HARM[comp % 4], sw = (p % 2) ? PASSO * .12 : 0; t += sw; // leve suingue
    // ganzá: todas as semicolcheias, acento no contratempo
    ganza(t, p % 4 === 2 ? .05 : p % 2 ? .022 : .032);
    // conga do ijexá
    if (p === 3) conga(t, 220, .16); if (p === 6) conga(t, 165, .2); if (p === 11) conga(t, 220, .13); if (p === 14) conga(t, 165, .18);
    // baixo
    if (p === 0) baixo(h.b, t, PASSO * 5); if (p === 6) baixo(h.b + 7, t, PASSO * 2); if (p === 8) baixo(h.b + 12, t, PASSO * 3);
    if (p === 12) baixo(h.b + 7, t, PASSO * 2); if (p === 14) baixo(HARM[(comp + 1) % 4].b + 1, t, PASSO * 1.5);
    // violão: dedilhado no tempo, batida abafada no contratempo
    if (p === 0) h.a.forEach((m, k) => corda(nota(m - 12), t + k * .018, .14, 1.8));
    if (p === 4 || p === 12) h.a.slice(1).forEach((m, k) => corda(nota(m - 12), t + k * .012, .09, .5, .1));
    if (p === 7 || p === 10) corda(nota(h.a[3] - 12), t, .1, 1.2);
    if (p === 14) h.a.slice(1).forEach((m, k) => corda(nota(m - 12), t + k * .012, .08, .5, .08));
    // melodia de steel drum a partir do 3º ciclo, em ciclos alternados (respira)
    const ciclo = Math.floor(comp / 8);
    if (ciclo >= 1 && (ciclo % 2 === 1 || melodiaSempre)) { const m = MEL[comp % 8][p]; if (m) steel(m, t, noite(hora) > .5 ? .055 : .07); }
  }
  function agenda() {
    if (!ctx) return;
    while (proxT < ctx.currentTime + .35) { tocaPasso(passoN++, proxT); proxT += PASSO; }
  }
  function passaro() {
    if (!somLigado || noite(hora) > 0.3) return;
    const t = ctx.currentTime + 0.02;
    for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + k * 0.13, f = 2600 + Math.random() * 1400;
      o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * 1.4, t0 + 0.08);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.025, t0 + 0.02); g.gain.linearRampToValueAtTime(0, t0 + 0.1);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.12);
    }
  }
  return {
    liga() {
      if (!ctx) iniciar(); ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2);
      clearInterval(passaroT);
      if (!musica) montaMusica();
      musica.gain.cancelScheduledValues(ctx.currentTime); musica.gain.setValueAtTime(0, ctx.currentTime); musica.gain.linearRampToValueAtTime(.5, ctx.currentTime + 2.5);
      proxT = ctx.currentTime + .15; passoN = 0;
      clearInterval(agendaT); agendaT = setInterval(agenda, 90);
      passaroT = setInterval(passaro, 4200);
      this.atualiza();
    },
    desliga() { if (!ctx) return; master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6); clearInterval(agendaT); clearInterval(passaroT); },
    atualiza() { if (ctx && (mixAtual || "rua") === "rua") marGain.gain.value = 0.34 - noite(hora) * 0.1; },
    clima(l) { const nome = !l ? "rua" : l.slug.startsWith("acaraje") ? "acaraje" : l.grupo; if (nome !== mixAtual) aplicaMix(nome); },
    coco() { // baque surdo do coco na calçada
      if (!somLigado || !ctx) return;
      const t = ctx.currentTime + .02, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(55, t + .12);
      g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .25);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + .3);
      [.32, .5].forEach((d, k) => { const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.frequency.setValueAtTime(120, t + d); o2.frequency.exponentialRampToValueAtTime(60, t + d + .08);
        g2.gain.setValueAtTime(.18 / (k + 1), t + d); g2.gain.exponentialRampToValueAtTime(.001, t + d + .15); o2.connect(g2); g2.connect(master); o2.start(t + d); o2.stop(t + d + .2); });
    },
    porta() {
      if (!somLigado || !ctx) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(1320, t); o.frequency.setValueAtTime(1760, t + 0.12);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.65);
    }
  };
})();
$("#btnSom").addEventListener("click", e => {
  somLigado = !somLigado;
  e.currentTarget.setAttribute("aria-pressed", somLigado);
  e.currentTarget.setAttribute("aria-label", somLigado ? "Desligar o som ambiente" : "Ligar o som ambiente");
  $("#somIco").setAttribute("d", somLigado ? "M4 9h4l5-4v14l-5-4H4z M16.5 8.5a5 5 0 0 1 0 7 M19 6a8.5 8.5 0 0 1 0 12" : "M4 9h4l5-4v14l-5-4H4z M16 9l5 6 M21 9l-5 6");
  somLigado ? Som.liga() : Som.desliga();
  toast(somLigado ? (noite(hora) > 0.5 ? "Som da varanda: mar e ijexá ao luar" : "Som da varanda: mar, passarinhos e ijexá") : "Som desligado", 2200);
});

/* coco: tocar na copa de um coqueiro da varanda balança a copa e derruba um coco verde que quica e rola.
*/
(() => {
  const track = $("#track");
  const piso = () => { const v = getComputedStyle(document.documentElement).getPropertyValue("--floorTop").trim(); return parseFloat(v) / 100 * innerHeight; };
  document.querySelectorAll(".palm-front .pl, .vaso .pl").forEach(pl => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "coco-alvo"; b.tabIndex = -1; b.setAttribute("aria-hidden", "true");
    pl.appendChild(b);
    let ocupado = false;
    b.addEventListener("click", e => {
      e.stopPropagation(); if (ocupado) return; ocupado = true; setTimeout(() => ocupado = false, 900);
      const copa = pl.querySelector(".copa");
      copa && copa.animate([{ rotate: "0deg" }, { rotate: "5deg" }, { rotate: "-3.5deg" }, { rotate: "1.8deg" }, { rotate: "-.6deg" }, { rotate: "0deg" }], { duration: 1100, easing: "ease-out" });
      const r = b.getBoundingClientRect(), tr = track.getBoundingClientRect();
      const x0 = r.left + r.width * (.4 + Math.random() * .2) - tr.left, y0 = r.top + r.height * .7;
      const chao = piso() + innerHeight * (.02 + Math.random() * .025), dy = chao - y0;
      const dir = Math.random() < .5 ? -1 : 1, rola = dir * (70 + Math.random() * 110), tam = Math.max(16, innerHeight * .026);
      const c = document.createElement("div"); c.className = "coco"; c.style.cssText = `left:${x0.toFixed(0)}px;top:${y0.toFixed(0)}px;width:${tam.toFixed(0)}px;height:${tam.toFixed(0)}px`;
      c.innerHTML = "<i></i>"; track.appendChild(c);
      if (reduz) { c.style.transform = `translate(0,${dy}px)`; setTimeout(() => c.remove(), 2500); return; }
      const T = 1700;
      c.animate([
        { transform: "translate(0,0)", offset: 0, easing: "cubic-bezier(.5,0,1,1)" },
        { transform: `translate(${(rola * .05).toFixed(0)}px,${dy}px)`, offset: .3, easing: "cubic-bezier(0,0,.5,1)" },
        { transform: `translate(${(rola * .22).toFixed(0)}px,${dy - tam * 1.6}px)`, offset: .44, easing: "cubic-bezier(.5,0,1,1)" },
        { transform: `translate(${(rola * .4).toFixed(0)}px,${dy}px)`, offset: .58, easing: "cubic-bezier(0,0,.5,1)" },
        { transform: `translate(${(rola * .5).toFixed(0)}px,${dy - tam * .45}px)`, offset: .65, easing: "cubic-bezier(.5,0,1,1)" },
        { transform: `translate(${(rola * .6).toFixed(0)}px,${dy}px)`, offset: .72, easing: "cubic-bezier(.2,.6,.3,1)" },
        { transform: `translate(${rola.toFixed(0)}px,${dy}px)`, offset: 1 }
      ], { duration: T, fill: "forwards" });
      c.firstChild.animate([{ rotate: "0deg" }, { rotate: `${(rola / (tam * .5) * 57.3 + dir * 120).toFixed(0)}deg` }], { duration: T, easing: "cubic-bezier(.3,.2,.3,1)", fill: "forwards" });
      setTimeout(() => Som.coco(), T * .3);
      setTimeout(() => {
        c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 2200, fill: "forwards" }).onfinish = () => c.remove();
        setTimeout(() => c.remove(), 3400);
      }, T);
    });
  });
})();

/* site exclusivo: a tela escurece na cor da loja e a página da loja abre por cima */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-site]"); if (!a || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  const v = document.createElement("div"); v.className = "portal"; v.style.background = atual?.cor || "#1A0D07";
  document.body.appendChild(v); Som.clima(null);
  requestAnimationFrame(() => v.classList.add("on")); setTimeout(() => v.classList.add("on"), 30);
  setTimeout(() => { location.href = a.href; }, reduz ? 0 : 520);
});
addEventListener("pageshow", e => { if (e.persisted) { document.querySelectorAll(".portal").forEach(p => p.remove()); if (lojaEl.classList.contains("modo-portal")) voltouDoSite(); } });

/* física da caminhada: as placas penduradas balançam com a velocidade (inércia + mola amortecida)
   e o capim da frente verga para trás quando você anda. Só transform/rotate, só nas placas visíveis. */
(() => {
  if (reduz) return;
  const grama = $("#gramaFrente"); grama.style.transformOrigin = "50% 100%";
  // vitrines: posição de cada uma na varanda, para a paralaxe dos planos
  // vs: as vitrines da baia (o prédio do Grupo Guaratiba tem duas, e o reflexo do vidro de cima), com o centro de cada uma dentro da baia (c)
  const vits = [...document.querySelectorAll(".loja-baia")].map(b => ({ b, vs: [...b.querySelectorAll(".vitrine,.gg-espelho")].map(el => ({ el, c: 0 })), f: b.querySelector(".fh-bandeira,.lr-bandeira"), l: 0, w: 0, ultimo: 9 }));
  const medeV = () => vits.forEach(o => { const r = o.b.getBoundingClientRect(); o.l = r.left + walk.scrollLeft; o.w = r.width;
    o.vs.forEach(v => { const q = v.el.getBoundingClientRect(); v.c = q.width ? q.left + q.width / 2 - r.left : o.w / 2; });
    if (o.f) { o.cm = o.b.querySelector(".fh-fachada,.lr-fachada").getBoundingClientRect().height / 306; o.fd = o.f.querySelector(".fh-disco,.lr-disco"); o.pr = o.f.offsetLeft; o.raio = +o.f.dataset.r || 31; } });
  /* placas redondas de bandeira (a da farmácia e as da IP Moda), perpendiculares à fachada e presas no poste: de frente
     quase somem; quanto mais de lado você está, mais se vê o disco. Largura aparente = |dx| / distância; o disco fica do
     lado do centro. o.pr = onde o poste está dentro da baia; o.raio = metade do disco (cm). */
  const bandeira = (o, c) => {
    const dx = c - o.w / 2 + o.pr, dz = 360 * o.cm, f = Math.max(.08, Math.abs(dx) / Math.hypot(dx, dz)), dir = dx < 0 ? 1 : -1;
    o.f.style.transform = `scaleX(${dir})`;
    o.fd.style.transform = `translateX(${(-(1 - f) * o.raio * o.cm).toFixed(1)}px) scaleX(${(f * dir).toFixed(3)})`;
  };
  function profundidade(x) {
    const W = innerWidth;
    for (const o of vits) {
      const c = o.l + o.w / 2 - x - W / 2;
      if (Math.abs(c) > W * .5 + o.w) continue;
      const d = Math.max(-1.2, Math.min(1.2, c / W));
      if (Math.abs(d - o.ultimo) < .002) continue;
      o.ultimo = d;
      for (const v of o.vs) v.el.style.setProperty("--px", Math.max(-1.2, Math.min(1.2, (c + v.c - o.w / 2) / W)).toFixed(3));
      if (o.f) bandeira(o, c);
    }
  }
  // mede depois da primeira pintura: medir aqui obrigava o navegador a montar a página inteira dentro do script (~175 ms no celular)
  const depoisDaPintura = fn => requestAnimationFrame(() => setTimeout(fn, 0));
  depoisDaPintura(() => { medeV(); profundidade(walk.scrollLeft); });
  addEventListener("resize", () => { medeV(); profundidade(walk.scrollLeft); });
  // só as lojas perto da tela ficam "vivas" (gente andando, camadas prontas para a paralaxe)
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { if (Cena.estado !== "varanda") return; es.forEach(e => e.target.classList.toggle("viva", e.isIntersecting)); }, { root: walk, rootMargin: "0px 30% 0px 30%" });
    vits.forEach(o => io.observe(o.b));
    reavivar = () => { const W = innerWidth; vits.forEach(o => { const r = o.b.getBoundingClientRect(); o.b.classList.toggle("viva", r.right > -W * .3 && r.left < W * 1.3); }); };
  }
  const itens = [...document.querySelectorAll(".aviso,.grupo-tabua")].map(el => ({ el, bay: el.closest(".loja-baia,.bay-grupo"), p: el.classList.contains("grupo-tabua") ? .005 : .008, g: el.classList.contains("grupo-tabua") ? .028 : .045, k: .85 + Math.random() * .3, a: 0, v: 0, l: 0, w: 0 }));
  const mede = () => itens.forEach(b => { const r = b.bay.getBoundingClientRect(); b.l = r.left + walk.scrollLeft; b.w = r.width; });
  depoisDaPintura(mede); addEventListener("resize", mede);
  /* camadas no estilo Apple: na entrada, o texto e o totem adiantam e o texto some quando você começa a andar.
     (As folhas de coqueiro desfocadas na frente saíram em 8/dez: o Samuel achou sem sentido.) */
  let entFim = false;
  const entTxt = $(".entrada-texto"), entTotem = [$(".totem"), $(".canteiro-totem")];
  function camadas(x) {
    const W = innerWidth;
    const t = Math.min(1, Math.max(0, x / (W * .9)));
    if (t < 1 || !entFim) {
      entFim = t >= 1;
      entTxt.style.transform = t ? `translate3d(${(-x * .16).toFixed(1)}px,0,0)` : "";
      entTxt.style.opacity = t ? (1 - t).toFixed(3) : "";
      entTotem.forEach(el => el && (el.style.transform = t ? `translate3d(${(-x * .1).toFixed(1)}px,0,0)` : ""));
    }
  }
  let ultX = 0, raf = 0, gv = 0, vSuave = 0, tAnt = performance.now();
  function passoFis() {
    const agora = performance.now(), passos = Math.max(1, Math.min(4, Math.round((agora - tAnt) / 16.7))); tAnt = agora;
    const x = walk.scrollLeft, dx = Math.max(-60, Math.min(60, x - ultX)) / passos; ultX = x;
    const W = innerWidth; let ativo = Math.abs(dx) > .05;
    for (let s = 0; s < passos; s++) {
      // pêndulo de verdade: reage à aceleração da caminhada (arrancar e frear), não à velocidade constante
      const vs = vSuave + (dx - vSuave) * .08, acel = vs - vSuave; vSuave = vs;
      if (Math.abs(vs) > .05) ativo = true;
      for (const b of itens) {
        if (b.l - x > W + 40 || b.l + b.w - x < -40) { if (b.a) { b.a = b.v = 0; b.el.style.rotate = ""; } continue; }
        b.v += -acel * b.g * b.k - b.a * b.p; b.v *= .955; b.a += b.v;
        if (Math.abs(b.a) > 4.5) { b.a = Math.sign(b.a) * 4.5; b.v *= -.3; }
      }
    }
    for (const b of itens) {
      if (!b.a && !b.v) continue;
      if (Math.abs(b.a) > .03 || Math.abs(b.v) > .01) { ativo = true; b.el.style.rotate = b.a.toFixed(2) + "deg"; }
      else { b.a = b.v = 0; b.el.style.rotate = ""; }
    }
    profundidade(x); camadas(x);
    gv += (dx - gv) * .12; if (Math.abs(gv) > .02) ativo = true; else gv = 0;
    grama.style.transform = `translate3d(${(-((x * 1.35) % TILE)).toFixed(1)}px,0,0) skewX(${Math.max(-12, Math.min(12, -gv * .45)).toFixed(2)}deg)`;
    raf = ativo ? requestAnimationFrame(passoFis) : 0;
  }
  depoisDaPintura(() => { ultX = walk.scrollLeft; camadas(ultX); });
  walk.addEventListener("scroll", () => { if (!raf) { tAnt = performance.now() - 16.7; raf = requestAnimationFrame(passoFis); } }, { passive: true });
})();

/* placas balançam quando entram na tela */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vista"); io.unobserve(e.target); } }), { root: walk, threshold: 0.35 });
  document.querySelectorAll(".loja-baia,.bay-grupo,.bay-praca").forEach(b => io.observe(b));
} else document.querySelectorAll(".loja-baia").forEach(b => b.classList.add("vista"));

/* qualidade adaptativa: mede os quadros enquanto a pessoa caminha, arrasta o horário ou entra numa loja.
   Se o computador não segura a fluidez (muitos quadros lentos), alivia vento, céu e efeitos e segue fluido.
   ?leve=1 na URL liga o modo leve direto; ?leve=0 impede. */
const Qualidade = (() => {
  const prm = new URLSearchParams(location.search).get("leve");
  const liga = motivo => {
    if (document.documentElement.classList.contains("leve") || prm === "0") return;
    document.documentElement.classList.add("leve"); Ceu.leve && Ceu.leve();
    console.info("[guaratiba] modo leve ligado:", motivo);
  };
  if (prm === "1") liga("pedido na URL");
  if (navigator.deviceMemory <= 2) liga("pouca memória: " + navigator.deviceMemory + " GB");   // celular de entrada: começa leve
  // placa de vídeo integrada (Intel, e afins) em tela grande: começa leve, sem esperar engasgar
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
    const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
    const integrada = /Intel|UHD|Iris|Mali|Adreno [1-5]|PowerVR|SwiftShader|llvmpipe|Basic Render/i.test(gpu);
    if (integrada && !matchMedia("(pointer:coarse)").matches) liga("placa integrada: " + gpu.slice(0, 60));
    gl && gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch (_) {}
  let ativoAte = 0, ult = 0, lentos = 0, total = 0;
  const marca = () => { ativoAte = performance.now() + 350; };
  walk.addEventListener("scroll", marca, { passive: true });
  ["input", "pointermove"].forEach(t => $("#hora").addEventListener(t, marca, { passive: true }));
  function quadro(t) {
    if (ult && t < ativoAte && !document.hidden) {
      const d = t - ult; total++; if (d > 26) lentos++;
      if (total >= 90) { if (lentos / total > .3) liga(`${lentos}/${total} quadros lentos`); total = lentos = 0; }
    }
    ult = t;
    if (!document.documentElement.classList.contains("leve")) requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  return { marca, liga };
})();

/* ---------- previsão do tempo (Open-Meteo, sem chave) ---------- */
const Tempo = (() => {
  const LAT = -17.41, LON = -39.23;
  const IC = {
    sol: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6" fill="#F2C230"/><g stroke="#E8862A" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/></g></svg>`,
    lua: `<svg viewBox="0 0 24 24"><path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z" fill="#8C93AE"/></svg>`,
    parcial: `<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="4" fill="#F2C230"/><path d="M7 19h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.6A3.3 3.3 0 0 0 7 19z" fill="#EEF1F4"/></svg>`,
    nuvem: `<svg viewBox="0 0 24 24"><path d="M6.5 19h11a4.3 4.3 0 0 0 .4-8.6 6 6 0 0 0-11.6 1.8A3.5 3.5 0 0 0 6.5 19z" fill="#D5DBE1"/></svg>`,
    chuva: `<svg viewBox="0 0 24 24"><path d="M6.5 15h11a4.3 4.3 0 0 0 .4-8.6 6 6 0 0 0-11.6 1.8A3.5 3.5 0 0 0 6.5 15z" fill="#C3CBD3"/><g stroke="#3FA7FF" stroke-width="1.8" stroke-linecap="round"><path d="M8 17.5l-1 3M12 17.5l-1 3M16 17.5l-1 3"/></g></svg>`,
    trovoada: `<svg viewBox="0 0 24 24"><path d="M6.5 14h11a4.3 4.3 0 0 0 .4-8.6 6 6 0 0 0-11.6 1.8A3.5 3.5 0 0 0 6.5 14z" fill="#9AA5B1"/><path d="M12.5 14l-3 5h3l-1.5 4 4.5-6h-3l1.5-3z" fill="#F2C230"/></svg>`,
    nevoa: `<svg viewBox="0 0 24 24"><g stroke="#D5DBE1" stroke-width="2" stroke-linecap="round"><path d="M4 9h16M6 13h12M4 17h16"/></g></svg>`,
  };
  function desc(code, dia = true) {
    if (code === 0) return { t: dia ? "Céu limpo" : "Noite limpa", i: dia ? "sol" : "lua", cover: .05, rain: 0 };
    if (code <= 2) return { t: dia ? "Sol entre nuvens" : "Noite com poucas nuvens", i: dia ? "parcial" : "lua", cover: .35, rain: 0 };
    if (code === 3) return { t: "Nublado", i: "nuvem", cover: .85, rain: 0 };
    if (code <= 48) return { t: "Névoa", i: "nevoa", cover: .7, rain: 0 };
    if (code <= 57) return { t: "Garoa", i: "chuva", cover: .85, rain: .35 };
    if (code <= 67 || (code >= 80 && code <= 82)) return { t: code >= 80 ? "Pancadas de chuva" : "Chuva", i: "chuva", cover: .95, rain: .75 };
    if (code >= 95) return { t: "Trovoadas", i: "trovoada", cover: 1, rain: 1 };
    return { t: "Nublado", i: "nuvem", cover: .8, rain: 0 };
  }
  let dados = null;
  const DIAS_C = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  /* guarda a última previsão no aparelho: se a internet do lugar falhar, o tempo continua aparecendo */
  const guardado = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && Date.now() - v.t < 3 * 3600e3 ? v.d : null; } catch (_) { return null; } };
  const guardar = (k, d) => { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch (_) {} };
  async function carregar() {
    if (!dados && (dados = guardado("gs-tempo"))) { $("#btnTempo").hidden = false; aplicarHora(); }
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,weather_code,precipitation_probability,cloud_cover&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=America%2FBahia&forecast_days=5`;
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw 0;
      dados = await r.json(); guardar("gs-tempo", dados);
      $("#btnTempo").hidden = false;
      carregarMare();
      aplicarHora();
    } catch (_) { /* sem previsão: tenta de novo algumas vezes; se não der, o site segue normal */
      if ((carregar.n = (carregar.n || 0) + 1) < 4) setTimeout(carregar, 3000 * carregar.n);
    }
  }
  /* maré (nível do mar com a maré astronômica) e ondas, pela API marinha do Open-Meteo, em frente à praia */
  let mare = null;
  async function carregarMare() {
    try {
      const g = guardado("gs-mare-bruto"); if (g && !mare) mareDe(g);
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${LAT}&longitude=-39.15&hourly=sea_level_height_msl,wave_height&timezone=America%2FBahia&forecast_days=2`, { signal: ctl.signal });
      if (!r.ok) throw 0;
      const j = await r.json(); guardar("gs-mare-bruto", j); mareDe(j);
    } catch (_) { /* sem maré: o painel mostra só o pôr do sol */ }
  }
  function mareDe(j) {
    {
      const t = j.hourly.time, z = j.hourly.sea_level_height_msl;
      const ext = [];
      for (let i = 1; i < z.length - 1; i++) {
        const a = z[i - 1], b = z[i], c = z[i + 1];
        if ((b >= a && b > c) || (b <= a && b < c)) { // pico ou vale: refina o horário com uma parábola
          const den = a - 2 * b + c, off = den ? .5 * (a - c) / den : 0;
          const ms = new Date(t[i] + ":00-03:00").getTime() + off * 3600e3;
          ext.push({ alta: b > a, ms, nivel: b - .25 * (a - c) * off });
        }
      }
      mare = { ext, ondas: j.hourly.wave_height, tempos: t };
      if (!$("#tempo").hidden) painel();
    }
  }
  const hm = ms => { const d = new Date(ms); return `${d.getHours()}h${String(d.getMinutes()).padStart(2, "0")}`; };
  function praia() {
    const agora = Date.now(), pd = dados.daily.sunset[0], ns = dados.daily.sunrise[1] || dados.daily.sunrise[0];
    const porMs = new Date(pd + ":00-03:00").getTime(), nascMs = new Date(ns + ":00-03:00").getTime();
    const linhas = [];
    if (porMs > agora) linhas.push(`<div><span>Pôr do sol</span><strong>${hm(porMs)}</strong></div>`);
    else linhas.push(`<div><span>Nascer do sol</span><strong>${hm(nascMs)}</strong></div>`);
    let dicaP = "";
    if (mare) {
      const prox = mare.ext.filter(e => e.ms > agora).slice(0, 2);
      prox.forEach(e => linhas.push(`<div><span>Maré ${e.alta ? "cheia" : "seca"}</span><strong>${hm(e.ms)}</strong></div>`));
      const iA = mare.tempos.findIndex(t => new Date(t + ":00-03:00").getTime() > agora) - 1, ond = mare.ondas[Math.max(0, iA)];
      if (ond != null) linhas.push(`<div><span>Ondas</span><strong>${ond.toFixed(1).replace(".", ",")} m</strong></div>`);
      const seca = prox.find(e => !e.alta);
      if (seca && seca.ms - agora < 10 * 3600e3 && new Date(seca.ms).getHours() >= 6 && new Date(seca.ms).getHours() <= 17)
        dicaP = `Maré seca às ${hm(seca.ms)}: bom pra caminhar na areia e ver as piscinas naturais.`;
    }
    if (!dicaP && porMs > agora && porMs - agora < 4 * 3600e3) dicaP = `O sol se põe às ${hm(porMs)}. Pegue um açaí e chegue na areia uns 20 minutos antes.`;
    if (!dicaP && porMs <= agora) dicaP = `O sol já se pôs: é a hora mais animada da varanda.`;
    return `<h3>Na praia</h3><div class="tempo-praia">${linhas.join("")}</div>${dicaP ? `<p class="tempo-praia-dica">${dicaP}</p>` : ""}`;
  }
  function naHora(h) {
    if (!dados) return null;
    const hoje = dados.hourly.time.findIndex(t => t.endsWith("T00:00") && t.startsWith(dados.current.time.slice(0, 10)));
    const i = Math.max(0, hoje) + Math.min(23, Math.floor(h));
    return { temp: dados.hourly.temperature_2m[i], code: dados.hourly.weather_code[i], chuva: dados.hourly.precipitation_probability[i], cloud: dados.hourly.cloud_cover[i] / 100, i };
  }
  function atualiza(h, manual, noiteF) {
    if (!dados) return;
    const c = dados.current, x = manual ? naHora(h) : { temp: c.temperature_2m, code: c.weather_code, cloud: null };
    const d = desc(x.code, noiteF < .5);
    $("#tempoIco").innerHTML = IC[d.i];
    $("#tempoTemp").textContent = Math.round(x.temp) + "°";
    $("#tempoSr").textContent = `${d.t}, ${Math.round(x.temp)} graus${manual ? " às " + fmtH(h) : " agora"}. Abrir a previsão do tempo`;
    const cover = x.cloud != null ? Math.max(d.cover * .6, x.cloud) : d.cover;
    Ceu.set({ cover: Math.min(1, cover), rain: d.rain });
    setVar("--lua-nuvem", Math.min(1, cover).toFixed(2));   // céu fechado apaga a lua
    if (!$("#tempo").hidden) painel();
  }
  function dica(code, temp, noiteF) {
    const d = desc(code), btn = (slug, txt) => `<button type="button" data-ir="${slug}">${txt}</button>`;
    if (d.rain) return `<p><strong>Vai chover?</strong> A varanda é coberta: dá pra passear sem se molhar.</p><div>${btn("caldos-e-cia", "Um caldo no Caldos & Cia")}${btn("sander-emporium", "Um café no Sander Empórium")}</div>`;
    if (noiteF > .5) return `<p><strong>Noite fresca na varanda.</strong> As luzes estão acesas e tem mesa esperando.</p><div>${btn("la-taverna", "Um brinde na La Taverna")}${btn("lampiao-burger", "Hambúrguer no Lampião")}</div>`;
    if (temp >= 29) return `<p><strong>Calorão de praia.</strong> Hora de refrescar.</p><div>${btn("sabor-gelado", "Açaí na Sabor Gelado")}${btn("armazem-do-shopping", "Água gelada no Armazém")}</div>`;
    return `<p><strong>Tempo bom pra praia.</strong> Passe aqui antes de descer pra areia.</p><div>${btn("farmacia-harmonize", "Protetor na Farmácia Harmonize")}${btn("ip-moda", "Biquíni na IP Moda")}</div>`;
  }
  function painel() {
    const c = dados.current, d = desc(c.weather_code, c.is_day === 1);
    $("#tempoAgora").innerHTML = `<div class="ta-ico">${IC[d.i]}</div><div><p class="ta-temp">${Math.round(c.temperature_2m)}°</p><p class="ta-desc">${d.t}</p>
      <p class="ta-mais">Sensação de ${Math.round(c.apparent_temperature)}° · vento ${Math.round(c.wind_speed_10m)} km/h</p></div>`;
    $("#tempoDica").innerHTML = dica(c.weather_code, c.temperature_2m, c.is_day ? 0 : 1);
    $("#tempoPraia").innerHTML = praia();
    const agoraI = naHora(new Date().getHours()).i;
    let hs = "";
    for (let k = 1; k <= 8; k++) {
      const i = agoraI + k * 2; if (i >= dados.hourly.time.length) break;
      const hh = +dados.hourly.time[i].slice(11, 13), dd = desc(dados.hourly.weather_code[i], hh >= 6 && hh < 18);
      hs += `<div><span>${hh}h</span>${IC[dd.i]}<strong>${Math.round(dados.hourly.temperature_2m[i])}°</strong><small>${dados.hourly.precipitation_probability[i]}%</small></div>`;
    }
    $("#tempoHoras").innerHTML = hs;
    $("#tempoDias").innerHTML = dados.daily.time.map((t, i) => {
      const dd = desc(dados.daily.weather_code[i]), dt = new Date(t + "T12:00");
      return `<div><span>${i === 0 ? "Hoje" : DIAS_C[dt.getDay()]}</span>${IC[dd.i]}<em>${dd.t}</em><small>${dados.daily.precipitation_probability_max[i]}%</small><strong>${Math.round(dados.daily.temperature_2m_min[i])}° / ${Math.round(dados.daily.temperature_2m_max[i])}°</strong></div>`;
    }).join("");
  }
  function abrir() { if (!dados) return; painel(); const t = $("#tempo"); t.hidden = false; setTimeout(() => t.classList.add("on"), 20); $("#btnTempo").setAttribute("aria-expanded", "true"); $("#tempoFechar").focus(); }
  function fechar() { const t = $("#tempo"); t.classList.remove("on"); $("#btnTempo").setAttribute("aria-expanded", "false"); setTimeout(() => t.hidden = true, 250); }
  $("#btnTempo").addEventListener("click", () => $("#tempo").hidden ? abrir() : fechar());
  $("#tempoFechar").addEventListener("click", () => { fechar(); $("#btnTempo").focus(); });
  $("#tempo").addEventListener("keydown", e => { if (e.key === "Escape") { fechar(); $("#btnTempo").focus(); } });
  $("#tempo").addEventListener("click", e => { const b = e.target.closest("[data-ir]"); if (b) { fechar(); abrirLoja(b.dataset.ir); } });
  return { carregar, atualiza };
})();

/* ---------- início ---------- */
aplicarHora();
addEventListener("resize", aplicarHora);
Tempo.carregar();
const params = new URLSearchParams(location.search);
const porta = params.get("porta");
Medir.visita("/", "Varanda");
if (porta) Medir.evento(`qr/${porta}`, `QR da porta · ${porta}`);
if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) Medir.evento("app/aberto", "Aberto pelo ícone da tela de início");
const m = location.hash.match(/^#\/(.+)$/);
if (porta && idx(porta) >= 0) {
  portaSlug = porta;
  const b = document.getElementById("b-" + porta);
  b.insertAdjacentHTML("beforeend", `<span class="voce-aqui">Você está aqui</span>`);
  history.replaceState({}, "", location.pathname + location.search);
  abrirLoja(porta);
  toast(`Bem-vindo à porta da ${LOJAS[idx(porta)].nome}`);
} else if (m && idx(m[1]) >= 0 && LOJAS[idx(m[1])].site) {
  history.replaceState({}, "", location.pathname + location.search);
  irPara(document.getElementById("b-" + m[1]), false);
} else if (m && idx(m[1]) >= 0) {
  abrirLoja(m[1], { empurrar: false });
} else if (params.get("em")) {
  const b = document.getElementById(params.get("em")) || document.getElementById("b-" + params.get("em"));
  if (b) irPara(b, false);
} else if (porta === "entrada") {
  toast("Bem-vindo ao Shopping Guaratiba");
}
/* WebMCP: ferramentas para agentes de IA que rodam no navegador (navigator.modelContext). Só leem os dados da varanda
   ou abrem a página de uma loja; nada é enviado para fora. Sem o recurso no navegador, não faz nada. */
if (navigator.modelContext && typeof navigator.modelContext.registerTool === "function") {
  const agoraSt = l => { const d = new Date(); return status(l, d.getDay(), d.getHours() + d.getMinutes() / 60); };
  const ficha = l => {
    const st = agoraSt(l);
    return { slug: l.slug, nome: l.nome, categoria: l.cat, loja: l.num ? rotuloLoja(l) : null, aberta_agora: st.on, situacao: st.txt,
      horario_estimado: !!l.est, whatsapp: l.wa ? "+" + l.wa : null, telefone: l.tel ? "+" + l.tel : null,
      instagram: l.ig ? "@" + l.ig : null, pagina: l.site === "la-taverna/" ? location.origin + "/la-taverna/" : `${location.origin}/#/${l.slug}` };
  };
  const resp = o => ({ content: [{ type: "text", text: JSON.stringify(o) }] });
  const ferramentas = [
    { name: "buscar_lojas", description: "Busca lojas e serviços do Shopping Guaratiba (Praia de Guaratiba, Prado-BA) pelo que a pessoa precisa ou pelo nome da loja, ex.: 'protetor solar', 'jantar', 'farmácia'. Devolve as melhores opções com horário de agora e contato.",
      inputSchema: { type: "object", properties: { consulta: { type: "string", description: "O que a pessoa procura, em português" } }, required: ["consulta"] },
      annotations: { readOnlyHint: true },
      execute: async ({ consulta } = {}) => resp(sugerir(String(consulta || "")).slice(0, 5).map(x => ({ ...ficha(x.l), motivo: x.m }))) },
    { name: "lojas_abertas_agora", description: "Lista as lojas do Shopping Guaratiba que estão abertas neste momento (horário do aparelho).",
      inputSchema: { type: "object", properties: {} }, annotations: { readOnlyHint: true },
      execute: async () => resp(LOJAS.filter(l => agoraSt(l).on).map(ficha)) },
    { name: "abrir_loja", description: "Abre na tela a página de uma loja do Shopping Guaratiba (com horário, contato e como chegar). Use o slug devolvido por buscar_lojas.",
      inputSchema: { type: "object", properties: { slug: { type: "string", enum: LOJAS.map(l => l.slug) } }, required: ["slug"] },
      execute: async ({ slug } = {}) => { if (idx(slug) < 0) return resp({ erro: "loja não encontrada" }); abrirLoja(slug); return resp({ aberta: ficha(LOJAS[idx(slug)]) }); } },
  ];
  for (const t of ferramentas) try { navigator.modelContext.registerTool(t); } catch (e) {}
}
/* depois da primeira visita, o site abre na hora e aguenta sinal fraco */
if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();

// a preguiça da varanda (personagem 3D) chega depois que o site já abriu, para não pesar no carregamento
// (o arquivo dele já vem sendo baixado durante a abertura; ele entra logo depois que a cortina abre)
{
  let carregou = document.readyState === "complete", abriu = !!window.__introFim || !document.getElementById("intro"), foi = false;
  const entra = () => {
    if (foi || !carregou || !abriu) return; foi = true;
    if (window.__mascoteOk && !window.__mascoteOk()) return;   // economia de dados, 2G ou pouca memória: fica sem o mascote
    // montar o 3D custa quase 1 s de processador no celular: espera o primeiro gesto da pessoa
    // (tocar, rolar, mover o mouse, teclar) ou 8 s parada; o arquivo do modelo já veio na abertura
    let posto = false;
    const poe = () => {
      if (posto) return; posto = true;
      GESTOS.forEach(g => removeEventListener(g, gesto, true)); clearTimeout(tm);
      const s = document.createElement("script"); s.type = "module"; s.src = "preguica.js?v=98"; document.body.appendChild(s);
    };
    const gesto = () => setTimeout(poe, 0);
    const GESTOS = ["pointerdown", "touchstart", "wheel", "keydown", "scroll", "pointermove"];
    GESTOS.forEach(g => addEventListener(g, gesto, { capture: true, passive: true }));
    const tm = setTimeout(() => ("requestIdleCallback" in window) ? requestIdleCallback(poe, { timeout: 2500 }) : poe(), 8000);
  };
  addEventListener("load", () => { carregou = true; entra(); });
  addEventListener("intro:fim", () => { abriu = true; entra(); });
  entra();
}
