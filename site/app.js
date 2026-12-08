(() => {
"use strict";
const S = window.SHOPPING, LOJAS = window.LOJAS, GRUPOS = window.GRUPOS;
const $ = (s, el = document) => el.querySelector(s);
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* cor do fundo de cada logo (amostrada das placas originais) */
const PLACA = { acaraje:"#9B0004", armazem:"#FFD703", beachpet:"#E9C99F", caldos:"#F3E7D3", crocanteiros:"#F2E4CB",
  divergente:"#FFFFFF", estruturar:"#FFFFFF", farmacia:"#FFFFFF", gbeach:"#FFFFFF", grupo:"#225A99", ipmoda:"#FEFEFE",
  klar:"#07259B", lampiao:"#000000", levalava:"#FFFFFF", lilu:"#FFFFFF", nutri:"#024600", pane:"#E00224",
  pastelao:"#000000", peixaria:"#FFFFFF", saborgelado:"#EEF0F4", sander:"#F7DFC5", sorriso:"#FFFFFF", taverna:"#361400",
  tony:"#F5EFDD", wahid:"#000000", oral:"#1A4091", salao:"#0E0E0E", utililar:"#B07A45", playkids:"#3C9BE0", rui:"#F4F1EA", ancorp:"#FFFFFF", raizes:"#F6EFDF" };
const REDONDA = new Set(["caldos"]);

/* ---------- desenhos ---------- */
/* o sol oficial do Guaratiba Shopping (arquivo da marca) */
function sol() { return `<img class="marca-sol" src="assets/marca/sol.webp" alt="" decoding="async" draggable="false">`; }
function rnd(seed) { let x = seed * 9301 + 49297; return () => (x = (x * 9301 + 49297) % 233280) / 233280; }
/* coqueiro: copa fotográfica real (Cocos nucifera, recortada do céu) sobre tronco desenhado com anéis.
   A copa gira em torno do ponto onde as folhas nascem; cada coqueiro varia inclinação, tamanho, espelho e tom. */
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
  if (!o.anima) return `<div class="pl" style="${flip}">${svg(tr)}<div class="pl-l"><img class="copa-img longe" src="assets/coqueiro-copa-p.webp" alt="" decoding="async" draggable="false" style="${estilo}"></div></div>`;
  // perto: o tronco verga a partir da base, a copa recebe as rajadas e cada lado das folhas tremula no seu ritmo
  const f = (n, d) => `<img class="copa-img fr fr-${n}" src="assets/copa-${n}.webp" alt="" decoding="async" draggable="false" style="--fd:${d.toFixed(2)}s;--fo:${(-r() * 3).toFixed(2)}s">`;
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
      <span class="quadro"><img src="assets/logos/${l.logo}.webp" alt="" loading="lazy" decoding="async"></span></div>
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
  const trepadeira = (() => {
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
  })();
  // flores rosa penduradas no alto do pilar da direita
  const penca = (() => {
    const r = rnd(23), cores = ["#e8478f", "#f06aa6", "#d93a80", "#f58bbb"];
    let g = "";
    for (let k = 0; k < 46; k++) { const t = r(), y = t * 80, x = 25 + (r() * 2 - 1) * (11 - t * 6), verde = r() < .32;
      g += verde ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.2" ry="1.6" fill="${["#2f5a2a", "#3f6b35", "#4f7f3f"][k % 3]}" transform="rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})"/>`
        : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + r() * 1.6)}" fill="${cores[k % 4]}"/>`; }
    return `<svg class="cs-penca" viewBox="0 0 50 90" aria-hidden="true">${g}</svg>`;
  })();
  // cascata de luzinhas na quina da direita (fios de alturas diferentes, lâmpadas miúdas)
  const cascata = (() => {
    const r = rnd(31);
    let fios = "", gotas = "";
    for (let i = 0; i < 12; i++) { const x = 3 + i * 6.4 + (r() - .5) * 1.4, L = 24 + r() * 40;
      fios += `M${f(x)} 0V${f(L)}`;
      for (let y = 4 + r() * 3; y < L; y += 5.2 + r() * 1.6) gotas += `<circle cx="${f(x)}" cy="${f(y)}" r=".95"/>`; }
    return `<svg class="cs-cascata" viewBox="0 0 80 70" aria-hidden="true"><path d="${fios}" fill="none" stroke="#2a221b" stroke-width=".35" opacity=".8"/><g class="cs-gotas">${gotas}</g></svg>`;
  })();
  return `<a class="bay loja-baia casa-sorriso pergolado" id="b-${l.slug}" href="#/${l.slug}" data-slug="${l.slug}"
      style="--placa:${PLACA[l.logo]};--interior:${l.cor};--tinta-loja:${l.tinta}">
      <div class="parede"></div><div class="rodape"></div>
      <div class="vitrine"><div class="interior">${csInterior()}</div><span class="vidro"></span><span class="enrolar"></span></div>
      ${varal}
      <span class="cs-pilar e" aria-hidden="true"></span><span class="cs-pilar d" aria-hidden="true"></span>
      ${trepadeira}${penca}${cascata}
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
   placa e FARMÁCIA / HARMONIZE nas letras grossas da fachada, a grade de triângulos do ar-condicionado na ponta e o
   beiral com spots. Embaixo, a viga e os postes de madeira rústica, a porta de moldura de madeira (fecha quando a
   farmácia fecha), a vitrine de praia (boia de peixe, macarrões, prancha rosa e cadeira listrada), a cadeira
   azul-petróleo, o banco de madeira, a máquina de autoatendimento (continua acesa com a farmácia fechada) e a placa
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
const FH = { D: 480, olho: 150, teto: 300, fundo: 900, esq: -470, dir: 470 };
const fhK = z => FH.D / (FH.D + z);
const fhPt = (x, y, z) => { const k = fhK(z); return [x * k, -(FH.olho + (y - FH.olho) * k)]; };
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
  const defs = csLin("fhPrancha", [[0, "#ff8db4"], [.5, "#f2558c"], [1, "#d93a72"]], false) + csLin("fhBoia", [[0, "#5aa8f0"], [1, "#1f63c4"]]);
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
  // boia de peixe azul pendurada, de olhos grandes
  const bx = X(-8), by = Y(224);
  s += `<path fill="none" stroke="#2b2b2b" stroke-width=".8" d="M${bx} ${Y(268)}V${r1(by - 16 * k)}"/>`;
  s += `<ellipse cx="${bx}" cy="${by}" rx="${r1(30 * k)}" ry="${r1(19 * k)}" fill="url(#fhBoia)"/><ellipse cx="${bx}" cy="${r1(by + 2 * k)}" rx="${r1(13 * k)}" ry="${r1(7 * k)}" fill="#e7eef0"/>`;
  s += `<path fill="#2a6fd0" d="M${r1(bx + 26 * k)} ${r1(by)}l${r1(14 * k)} ${r1(-10 * k)}l${r1(-3 * k)} ${r1(10 * k)}l${r1(3 * k)} ${r1(10 * k)}Z"/>`;
  [-11, 9].forEach(d => s += `<circle cx="${r1(bx + d * k)}" cy="${r1(by - 15 * k)}" r="${r1(8 * k)}" fill="#fff"/><circle cx="${r1(bx + d * k + 2 * k)}" cy="${r1(by - 14 * k)}" r="${r1(3.6 * k)}" fill="#141414"/>`);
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
      <span class="fh-grade"></span><span class="fh-placa"><span class="fh-beiral"></span>${fhLogo()}</span></div>
    <span class="fh-luz-placa" aria-hidden="true"></span>`;
}
function lojaFarmacia(l) {
  return `<a class="bay loja-baia fh" id="b-${l.slug}" href="#/${l.slug}" data-slug="${l.slug}"
    style="--placa:${PLACA[l.logo]};--interior:${l.cor};--tinta-loja:${l.tinta}">
    <div class="parede"></div><div class="rodape"></div>
    <div class="pilar"><span class="mao e"></span><span class="mao d"></span><i></i></div>
    <span class="luminaria"></span><span class="cone"></span>
    ${fhLetreiro()}
    <div class="vitrine"><div class="interior"><div class="pl-fundo fh-sala">${fhSala()}</div><div class="pl-gente fh-meio">${fhMeio()}</div><div class="pl-frente fh-vit">${fhVitrine()}</div></div><span class="vidro"></span><span class="enrolar"></span></div>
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
NA_ORDEM.forEach((l, i) => {
  if (l.slug === "sorriso-baiano") { html += (FACHADA_SORRISO === "empena" ? casaSorriso : casaSorrisoPergolado)(l); return; }
  if (l.slug === "farmacia-harmonize") { html += lojaFarmacia(l); return; }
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
  const W = innerWidth, roof = parseFloat(getComputedStyle($(".roof")).top);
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
let roofTopCache = 0;
const roofTop = () => roofTopCache || (roofTopCache = parseFloat(getComputedStyle($(".roof")).top));
addEventListener("resize", () => { roofTopCache = 0; });
let arrastandoHora = false, ultimoPesado = 0, pesadoT = 0, horaRaf = 0;
function pedirHoraPesada() { ultimoPesado = 0; pedirHora(); }
function pedirHora() { if (!horaRaf) horaRaf = requestAnimationFrame(() => { horaRaf = 0; aplicarHora({ leve: arrastandoHora }); }); }
// letreiro da entrada: quando escurece, ele liga piscando uma vez (na primeira vez espera a abertura sair da frente)
let letreiroT = 0, letreiroVezes = 0;
function ligaLetreiro() {
  const el = $("#titulo"); if (!el) return;
  clearTimeout(letreiroT);
  letreiroT = setTimeout(() => {
    el.classList.remove("ligando"); void el.offsetWidth; el.classList.add("ligando");
    letreiroT = setTimeout(() => el.classList.remove("ligando"), 1600);
  }, letreiroVezes++ ? 150 : 1400);
}
function aplicarHora({ leve = false } = {}) {
  const n = noite(hora), dia = 1 - n;
  window.GSestado = { hora, noite: n, dia: diaVista };
  if (window.__postalPinta) window.__postalPinta();
  const W = innerWidth, H = innerHeight;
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
   A frente é o Guaratiba Shopping desenhado com o céu da hora em que a pessoa está olhando
   (manhã, pôr do sol ou noite). Rolando mais, o postal vira: no verso ficam os avisos do dia,
   o carimbo com a data e a hora da visita, como chegar e os contatos. Dá pra mandar o postal. */
const Postal = (() => {
  const zona = $("#praca"), box = $("#postal"), carta = $("#pcCarta"), palcoEl = $("#palco");
  const M = S.musica || { dia: 5, inicio: 20, fim: 24 };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const cl = v => Math.max(0, Math.min(1, v));
  const TOPO = [[0,"#0b1a36"],[5,"#0b1a36"],[6.2,"#4b5f93"],[7.6,"#57A9BB"],[16,"#57A9BB"],[17.6,"#4f7fae"],[18.6,"#3a4f86"],[19.6,"#14264a"],[24,"#0b1a36"]];
  const BASE = [[0,"#233a66"],[5,"#233a66"],[6.2,"#f0a372"],[7.6,"#cde9ef"],[16,"#d6eef2"],[17.4,"#f6c77a"],[18.3,"#E8913C"],[19.3,"#6a4c7a"],[20.2,"#2a4370"],[24,"#233a66"]];
  const PAREDE = [[0,"#6f6c7c"],[5.5,"#7a7486"],[6.6,"#d9b79a"],[8,"#efe9dc"],[16.5,"#efe9dc"],[18.2,"#e7b88c"],[19.4,"#8c7f8e"],[24,"#6f6c7c"]];
  const TELHA = [[0,"#5a2c22"],[5.5,"#5f2e24"],[7,"#b5542e"],[16.5,"#b5542e"],[18.2,"#c45a2a"],[19.4,"#6a3226"],[24,"#5a2c22"]];
  const VERDE = [[0,"#16301f"],[6,"#22442b"],[8,"#3b6a3c"],[16.5,"#3b6a3c"],[18.5,"#3d5a30"],[19.5,"#1b3422"],[24,"#16301f"]];
  /* coqueiro desenhado (silhueta): tronco curvo e folhas que caem em arco; x,y é a base, a a altura */
  function palma(x, y, a, cor, seed) {
    const r = rnd(seed), lean = (r() - .5) * a * .35, tx = x + lean, ty = y - a, wb = Math.max(2.5, a * .045);
    let g = `<path d="M${x - wb} ${y} Q${x + lean * .2} ${y - a * .55} ${tx} ${ty} Q${x + lean * .2 + wb * .6} ${y - a * .55} ${x + wb} ${y}Z" fill="${cor}"/>`;
    for (let i = 0; i < 13; i++) {
      const ang = -Math.PI * 1.08 + (i / 12) * Math.PI * 1.16 + (r() - .5) * .3, L = a * (.42 + r() * .16);
      const ex = tx + Math.cos(ang) * L, ey = ty + Math.sin(ang) * L * .5 + L * .42;
      const mx = tx + Math.cos(ang) * L * .5, my = ty + Math.sin(ang) * L * .55 - L * .06;
      g += `<path d="M${tx.toFixed(1)} ${ty.toFixed(1)} Q${mx.toFixed(1)} ${(my - a * .05).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q${(mx + 2).toFixed(1)} ${(my + a * .03).toFixed(1)} ${tx.toFixed(1)} ${(ty + 2).toFixed(1)}Z" fill="${cor}"/>`;
    }
    return g;
  }

  /* a frente: o shopping com a luz da hora (600×400; no celular o postal fica em pé e mostra o miolo) */
  function arte(h) {
    const n = noite(h), r = rnd(5);
    const brilho = 1 - n * .15;
    let s = `<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="pcCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${interp(TOPO, h)}"/><stop offset="1" stop-color="${interp(BASE, h)}"/></linearGradient>
      <linearGradient id="pcVid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n > .5 ? "#ffe2a0" : "#3a5a74"}"/><stop offset="1" stop-color="${n > .5 ? "#f0a64a" : "#1d3347"}"/></linearGradient>
      <pattern id="pcTelha" width="14" height="9" patternUnits="userSpaceOnUse"><rect width="14" height="9" fill="${interp(TELHA, h)}"/><path d="M0 9 Q3.5 3 7 9 Q10.5 3 14 9" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/></pattern>
      <radialGradient id="pcLuz"><stop offset="0" stop-color="#ffd27a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    </defs><rect width="600" height="400" fill="url(#pcCeu)"/>`;
    // estrelas e astro
    if (n > .3) for (let i = 0; i < 46; i++) s += `<circle cx="${(r() * 600).toFixed(0)}" cy="${(r() * 190).toFixed(0)}" r="${(.5 + r() * 1.1).toFixed(1)}" fill="#fff" opacity="${(n * (.35 + r() * .6)).toFixed(2)}"/>`;
    const dia = h >= 6 && h <= 18.6;
    const t = dia ? (h - 6) / 12.6 : ((h < 12 ? h + 24 : h) - 18.6) / 11.4;
    const ax = 70 + 460 * t, ay = 212 - Math.sin(Math.PI * t) * 34;
    if (dia) s += `<circle cx="${ax}" cy="${ay}" r="70" fill="#fff6d6" opacity=".35"/><image href="assets/marca/sol.webp" x="${ax - 42}" y="${ay - 42}" width="84" height="84"/>`;
    else s += `<circle cx="${ax}" cy="${ay}" r="40" fill="#f4ecd8" opacity=".12"/><circle cx="${ax}" cy="${ay}" r="19" fill="#f4ecd8"/><circle cx="${ax + 8}" cy="${ay - 5}" r="17" fill="${interp(TOPO, h)}" opacity=".9"/>`;
    // coqueiros ao longe, atrás do telhado
    const corLonge = n > .5 ? "#0f1d2a" : "#2e4a3c";
    [[70, 232, 92, 3], [150, 232, 70, 8], [452, 232, 88, 13], [540, 232, 74, 21]].forEach(([x, y, a, sd]) => s += palma(x, y, a, corLonge, sd));
    // o shopping: telhado de telha, a parede creme, colunas de madeira e as vitrines
    const parede = interp(PAREDE, h);
    s += `<rect x="-10" y="228" width="620" height="36" fill="url(#pcTelha)"/><rect x="-10" y="228" width="620" height="3" fill="rgba(0,0,0,.2)"/>`;
    s += `<rect x="-10" y="264" width="620" height="7" fill="#5b3a22"/><rect x="-10" y="271" width="620" height="61" fill="${parede}"/>`;
    for (let x = 8; x < 600; x += 62) {
      s += `<rect x="${x + 9}" y="279" width="44" height="46" rx="1.5" fill="url(#pcVid)"/>`;
      if (n > .4) s += `<circle cx="${x + 31}" cy="300" r="34" fill="url(#pcLuz)" opacity="${n.toFixed(2)}"/>`;
      else s += `<path d="M${x + 13} 281 l10 0 -8 40 -10 0z" fill="#fff" opacity=".12"/>`;
      s += `<rect x="${x}" y="271" width="6" height="61" fill="#6a4528"/>`;
    }
    // o frontão do meio, com o sol da marca (como na fachada de verdade)
    s += `<path d="M232 264 L300 196 L368 264 Z" fill="#6a4528"/><path d="M240 262 L300 204 L360 262 Z" fill="#7d5532"/>`;
    for (let x = 248; x < 356; x += 10) s += `<line x1="${x}" y1="${262 - Math.max(0, 58 - Math.abs(x - 300) * 1.03)}" x2="${x}" y2="262" stroke="rgba(0,0,0,.2)" stroke-width="1"/>`;
    s += `<circle cx="300" cy="240" r="16" fill="#fbf6ea"/><image href="assets/marca/sol.webp" x="287" y="227" width="26" height="26"/>`;
    // varal de luz à noite
    if (n > .2) { let d = ""; for (let x = 0; x <= 600; x += 12) d += `<circle cx="${x}" cy="${273 + Math.sin(x / 31) * 2}" r="1.6"/>`; s += `<g fill="#ffe3a0" opacity="${n.toFixed(2)}">${d}</g>`; }
    // chão: calçada, estacionamento e grama
    s += `<rect x="-10" y="332" width="620" height="10" fill="${n > .5 ? "#5d5a60" : "#c9c1b2"}"/><rect x="-10" y="342" width="620" height="34" fill="${n > .5 ? "#2c2d33" : "#6d6f70"}"/>`;
    for (let x = -20; x < 620; x += 46) s += `<path d="M${x} 374 l14 -30" stroke="#f2efe6" stroke-width="2" opacity="${(.75 * brilho).toFixed(2)}"/>`;
    s += `<rect x="-10" y="374" width="620" height="30" fill="${interp(VERDE, h)}"/>`;
    for (let i = 0; i < 90; i++) { const x = r() * 600; s += `<path d="M${x.toFixed(0)} 400 q${(r() * 6 - 3).toFixed(1)} -9 ${(r() * 8 - 4).toFixed(1)} -${(10 + r() * 14).toFixed(0)}" stroke="${interp(VERDE, h)}" stroke-width="2" fill="none"/>`; }
    // coqueiros da frente, nas pontas
    const corPerto = n > .5 ? "#0c1812" : "#24452c";
    s += palma(18, 400, 150, corPerto, 7) + palma(584, 400, 160, corPerto, 12);
    if (n > .1) s += `<rect width="600" height="400" fill="#1a2350" opacity="${(n * .22).toFixed(2)}"/>`;
    return s + "</svg>";
  }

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

  let ativo = false, ultimaArte = -1, zSpan = [0, 1], virado = false;
  window.GSViagem = { p: 0 };
  function pinta() {
    const q = Math.round(hora * 4) / 4;
    if (q !== ultimaArte) { ultimaArte = q; $("#pcArte").innerHTML = arte(q); if (ativo) preparaImagem(); }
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
  /* Imagem do postal para mandar: frente (o shopping no céu da hora) e verso (avisos, selo, carimbo com data e hora,
     destinatário, link e QR do site) numa imagem só, como dois cartões sobre a mesa. JPG 1800×2480.
     Fica pronta assim que o postal aparece, porque o celular só deixa compartilhar logo depois do toque. */
  const SITE = "https://samuelsalomaopassos-source.github.io/guaratiba-shopping/";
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
  async function frente(q, legenda) {
    const W = 1800, H = 1200, m = W * .028, base = W * .064, aw = W - 2 * m, ah = H - m - base;
    const cv = document.createElement("canvas"); cv.width = Math.round(W * ESC_POSTAL); cv.height = Math.round(H * ESC_POSTAL); const ctx = cv.getContext("2d"); ctx.scale(ESC_POSTAL, ESC_POSTAL);
    papel(ctx, W, H);
    const sol = await dataURL("assets/marca/sol.webp");
    const svg = arte(q).replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${aw}" height="${ah}" `).replaceAll("assets/marca/sol.webp", sol);
    const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try { ctx.drawImage(await carrega(u), m, m, aw, ah); } finally { URL.revokeObjectURL(u); }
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
    const q = Math.round(hora * 4) / 4, legenda = $("#pcLegenda").textContent, chave = q + "|" + legenda + "|" + $("#pcAvisos").textContent;
    if (imgPronta && imgChave === chave) return imgPronta;
    if (imgFazendo && imgFazendo.chave === chave) return imgFazendo.p;
    const p = (async () => {
      await document.fonts.load("700 30px Jost").catch(() => {}); await document.fonts.load("400 30px Jost").catch(() => {});
      const [f, v] = await Promise.all([frente(q, legenda), verso(new Date())]);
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
      return { arq: new File([blob], "postal-guaratiba-shopping.jpg", { type: "image/jpeg" }), cv };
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
    const texto = `Te mandei um postal do Guaratiba Shopping, na Praia de Guaratiba (Prado, BA). Dá uma passeada pela varanda: ${url}`;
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
  window.__postalPinta = () => { if (ativo) pinta(); };
  // a arte do cartão fica pronta num momento livre, para não pesar na chegada ao fim da varanda
  if ("requestIdleCallback" in window) requestIdleCallback(() => { if (!ativo) pinta(); }, { timeout: 9000 });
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
  const v = document.querySelector(`#b-${slug} .vitrine`); if (!v) return null;
  const r = v.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  if (r.right < 0 || r.left > W || r.width < 4) return null;
  return { w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
}
/* câmera: um único movimento contínuo. A varanda inteira (walk) avança até a vitrine encher a tela,
   e a página da loja nasce do tamanho da vitrine e cresce junto, como se fosse o interior dela.
   Só transform e opacity (compositor), via Web Animations; setTimeout garante o fim mesmo com a aba oculta. */
const CAM = { dur: 1250, ease: "cubic-bezier(.65,0,.22,1)" };
let camAnims = [];
function camera(c, entrando, slug) {
  camAnims.forEach(a => a.cancel()); camAnims = [];
  const W = innerWidth, H = innerHeight, sky = $("#sky");
  /* zoom limitado: aproximar 6–8x obrigava o navegador a redesenhar a varanda inteira em altíssima resolução
     (era isso que engasgava em placa de vídeo integrada). A câmera chega até ZMAX e o painel da loja,
     que cresce a partir da vitrine, completa o "entrar". */
  const ZMAX = document.documentElement.classList.contains("leve") ? 1.9 : 2.6;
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
  const v = slug && document.querySelector(`#b-${slug} .vitrine`);
  if (v) {
    const pl = (sel, escala, some, apaga = true) => {
      const el = v.querySelector(sel); if (!el) return;
      el.style.transformOrigin = "50% 62%";
      const k = [{ scale: "1", opacity: 1, offset: 0 }, { scale: String(1 + (escala - 1) * .55), opacity: 1, offset: some * .55 },
        { scale: String(escala), opacity: apaga ? 0 : 1, offset: some }, { scale: String(escala), opacity: apaga ? 0 : 1, offset: 1 }];
      camAnims.push(el.animate(k, { duration: CAM.dur, easing: CAM.ease, fill: "forwards", direction: entrando ? "normal" : "reverse" }));
    };
    pl(".pl-frente", 2.6, .5); pl(".pl-gente", 1.7, .66); pl(".pl-fundo", 1.18, 1, false);
  }
}
/* ---------- mecanismo de transição das lojas ----------
   Estados: varanda → entrando → loja → saindo → varanda. Cada troca passa por aqui, e toda volta à
   varanda termina em cenaLimpa(), que zera câmera, estilos e camadas: o shopping volta sempre íntegro,
   não importa em que ponto a pessoa tocou, voltou pelo navegador ou trocou de loja. */
const palco = $("#palco");
let reavivar = () => {};
const Cena = { estado: "varanda", fila: null, desde: 0,
  muda(e) { this.estado = e; this.desde = performance.now(); document.documentElement.dataset.cena = e; } };
/* guarda: a cada segundo confere se a tela bate com o estado; se algo ficou no meio do caminho, conserta sozinho */
setInterval(() => {
  const t = performance.now() - Cena.desde, aberta = !lojaEl.hidden;
  if (Cena.estado === "varanda" && aberta) cenaLimpa();
  else if (Cena.estado === "loja" && !lojaEl.classList.contains("cheia")) lojaEl.classList.add("cheia");
  else if (Cena.estado === "entrando" && t > 4000) { soltaCamera(); lojaEl.classList.add("cheia"); Cena.muda("loja"); }
  else if (Cena.estado === "saindo" && t > 4000) cenaLimpa();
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
  lojaEl.hidden = true; lojaEl.classList.remove("saindo", "trocando", "camera", "cheia", "modo-portal");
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
  document.title = `${l.nome} · Guaratiba Shopping`;
  if (empurrar) history.pushState({ loja: slug }, "", `#/${slug}`);
  if (!trocando) soltaCamera();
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
    lojaEl.hidden = false;
    const preparo = Cena.preparo = {};
    // 2) anima: dois quadros depois, com o trabalho pesado já feito, a câmera começa sem tranco
    const imgs = [...lojaEl.querySelectorAll("img")].slice(0, 8).map(im => (im.decode ? im.decode().catch(() => {}) : null));
    const espera = Promise.race([Promise.all(imgs), new Promise(r => setTimeout(r, 350))]);
    espera.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (Cena.preparo !== preparo) return;
      if (c) { lojaEl.classList.add("cheia"); camera(c, true, slug); }
      else lojaEl.classList.add("cheia");
      const minhas = camAnims.slice();
      const pronto = () => { if (Cena.preparo === preparo && Cena.estado === "entrando") Cena.muda("loja"); };
      if (minhas.length) Promise.all(minhas.map(a => a.finished.catch(() => {}))).then(pronto); else setTimeout(pronto, 500);
      setTimeout(pronto, CAM.dur + 600);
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
    if (voltar) history.pushState({}, "", location.pathname + location.search); return; }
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
  if (meioCaminho) camAnims.forEach(a => a.reverse());
  else if (c) camera(c, false, slug); else lojaEl.classList.remove("cheia");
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
  setTimeout(acabar, CAM.dur + 900);                                // garantia, caso alguma animação não avise
  document.title = "Guaratiba Shopping · Tudo em apenas um lugar · Praia de Guaratiba, Prado-BA";
  if (voltar) history.pushState({}, "", location.pathname + location.search);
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
      if (navigator.share) await navigator.share({ title: `${atual.nome} · Guaratiba Shopping`, text: `${atual.nome}, no Guaratiba Shopping (Praia de Guaratiba, Prado-BA)`, url });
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
  const vits = [...document.querySelectorAll(".loja-baia")].map(b => ({ b, v: b.querySelector(".vitrine"), f: b.querySelector(".fh-bandeira"), l: 0, w: 0, ultimo: 9 }));
  const medeV = () => vits.forEach(o => { const r = o.b.getBoundingClientRect(); o.l = r.left + walk.scrollLeft; o.w = r.width;
    if (o.f) { o.cm = o.b.querySelector(".fh-fachada").getBoundingClientRect().height / 306; o.fd = o.f.querySelector(".fh-disco"); } });
  /* placa redonda da farmácia, de bandeira (perpendicular à fachada, presa no pilar): de frente ela quase some;
     quanto mais de lado você está, mais se vê a cruz. Largura aparente = |dx| / distância; o disco fica do lado do centro. */
  const bandeira = (o, c) => {
    const dx = c - o.w / 2, dz = 360 * o.cm, f = Math.max(.08, Math.abs(dx) / Math.hypot(dx, dz)), dir = dx < 0 ? 1 : -1;
    o.f.style.transform = `scaleX(${dir})`;
    o.fd.style.transform = `translateX(${(-(1 - f) * 31 * o.cm).toFixed(1)}px) scaleX(${(f * dir).toFixed(3)})`;
  };
  function profundidade(x) {
    const W = innerWidth;
    for (const o of vits) {
      const c = o.l + o.w / 2 - x - W / 2;
      if (Math.abs(c) > W * .5 + o.w) continue;
      const d = Math.max(-1.2, Math.min(1.2, c / W));
      if (Math.abs(d - o.ultimo) < .002) continue;
      o.ultimo = d; o.v.style.setProperty("--px", d.toFixed(3));
      if (o.f) bandeira(o, c);
    }
  }
  medeV(); addEventListener("resize", () => { medeV(); profundidade(walk.scrollLeft); }); profundidade(walk.scrollLeft);
  // só as lojas perto da tela ficam "vivas" (gente andando, camadas prontas para a paralaxe)
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { if (Cena.estado !== "varanda") return; es.forEach(e => e.target.classList.toggle("viva", e.isIntersecting)); }, { root: walk, rootMargin: "0px 30% 0px 30%" });
    vits.forEach(o => io.observe(o.b));
    reavivar = () => { const W = innerWidth; vits.forEach(o => { const r = o.b.getBoundingClientRect(); o.b.classList.toggle("viva", r.right > -W * .3 && r.left < W * 1.3); }); };
  }
  const itens = [...document.querySelectorAll(".aviso,.grupo-tabua")].map(el => ({ el, bay: el.closest(".loja-baia,.bay-grupo"), p: el.classList.contains("grupo-tabua") ? .005 : .008, g: el.classList.contains("grupo-tabua") ? .028 : .045, k: .85 + Math.random() * .3, a: 0, v: 0, l: 0, w: 0 }));
  const mede = () => itens.forEach(b => { const r = b.bay.getBoundingClientRect(); b.l = r.left + walk.scrollLeft; b.w = r.width; });
  mede(); addEventListener("resize", mede);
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
  camadas(walk.scrollLeft);
  let ultX = walk.scrollLeft, raf = 0, gv = 0, vSuave = 0, tAnt = performance.now();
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
    return `<p><strong>Tempo bom pra praia.</strong> Passe aqui antes de descer pra areia.</p><div>${btn("farmacia-harmonize", "Protetor na Farmácia Harmonize")}${btn("divergente", "Biquíni na Divergente")}</div>`;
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
  toast("Bem-vindo ao Guaratiba Shopping");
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
    setTimeout(() => {
      const poe = () => { const s = document.createElement("script"); s.type = "module"; s.src = "preguica.js?v=96"; document.body.appendChild(s); };
      ("requestIdleCallback" in window) ? requestIdleCallback(poe, { timeout: 2500 }) : poe();
    }, 500);
  };
  addEventListener("load", () => { carregou = true; entra(); });
  addEventListener("intro:fim", () => { abriu = true; entra(); });
  entra();
}
