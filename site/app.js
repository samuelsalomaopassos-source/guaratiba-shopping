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
  tony:"#F5EFDD", wahid:"#000000", oral:"#1C3FA8", salao:"#0E0E0E", utililar:"#B07A45", playkids:"#3C9BE0", rui:"#F4F1EA", ancorp:"#FFFFFF", raizes:"#F6EFDF" };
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
/* interior do Sorriso Baiano Café & Bistrô, desenhado a partir das fotos da casa:
   forro de lona listrada amarela e creme, pendentes de vidro, varal de lâmpadas, jardim vertical com flores,
   balcão de madeira com máquina de espresso, prateleiras de café e garrafas, mesas altas de madeira e deck */
function csCena() {
  const listras = Array.from({ length: 14 }, (_, k) => `<path d="M${k * 30 - 10} 0 L${k * 30 + 5} 0 L${200 + (k * 30 - 200) * 1.25 + 8} 92 L${200 + (k * 30 - 200) * 1.25 - 10} 92Z" fill="#f2c230"/>`).join("");
  const pendente = (x, h) => `<g transform="translate(${x} 0)"><line x1="0" y1="0" x2="0" y2="${h}" stroke="#2a1c12" stroke-width=".8"/>
      <path d="M-11 ${h + 9} Q-11 ${h} 0 ${h} Q11 ${h} 11 ${h + 9}Z" fill="#fff6e4" opacity=".92"/><ellipse cx="0" cy="${h + 9}" rx="11" ry="2" fill="#ffe6b0"/>
      <ellipse class="cs-brilho" cx="0" cy="${h + 12}" rx="26" ry="16" fill="url(#csLuz)"/></g>`;
  const jardim = (x) => { let g = ""; const r = rnd(x); for (let k = 0; k < 38; k++) { const y = 96 + r() * 120, dx = (r() - .5) * 22, verde = r() < .72;
      g += `<circle cx="${(x + dx).toFixed(1)}" cy="${y.toFixed(1)}" r="${(verde ? 4 + r() * 3 : 2.4 + r() * 1.6).toFixed(1)}" fill="${verde ? ["#2f5a2a", "#3f6b35", "#4f7f3f", "#24481f"][k % 4] : ["#c8283c", "#e0485a", "#f06aa6"][k % 3]}"/>`; }
    return `<g><rect x="${x - 2}" y="92" width="4" height="128" fill="#5a3a22"/>${g}</g>`; };
  const garrafas = (x, y) => Array.from({ length: 6 }, (_, k) => `<g transform="translate(${x + k * 9} ${y})"><rect x="-2.5" y="-14" width="5" height="14" rx="1.5" fill="${["#3d6b3a", "#7a2e1f", "#c77a2a", "#2b4d6b", "#8a5a2a", "#5a2a4a"][k]}"/><rect x="-1" y="-19" width="2" height="5" fill="#2a1c12"/></g>`).join("");
  const potes = (x, y) => Array.from({ length: 5 }, (_, k) => `<g transform="translate(${x + k * 11} ${y})"><rect x="-4" y="-12" width="8" height="12" rx="1.5" fill="#e9dcc2" opacity=".85"/><rect x="-4" y="-7" width="8" height="7" fill="${["#3b2416", "#5a3820", "#3b2416", "#7a4b2a", "#3b2416"][k]}"/><rect x="-4.5" y="-14" width="9" height="2.6" rx="1" fill="#8a5a35"/></g>`).join("");
  return `<svg class="cs-cena" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <radialGradient id="csLuz"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
      <linearGradient id="csParede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a20"/><stop offset="1" stop-color="#5a4030"/></linearGradient>
      <linearGradient id="csPiso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5232"/><stop offset="1" stop-color="#4e321c"/></linearGradient>
      <linearGradient id="csBalcao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a40"/><stop offset=".12" stop-color="#6f4729"/><stop offset="1" stop-color="#4a2f1b"/></linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#csParede)"/>
    <g opacity=".22">${Array.from({ length: 20 }, (_, k) => `<rect x="${k * 20}" y="92" width="1.2" height="140" fill="#000"/>`).join("")}</g>
    <path d="M0 0 H400 V92 H0Z" fill="#fbf3dc"/><g clip-path="inset(0)">${listras}</g>
    <path d="M0 88 H400 V96 H0Z" fill="#5a3a22"/><path d="M0 96 H400 V99 H0Z" fill="#2e1c10" opacity=".6"/>
    <g fill="#ffe7a6">${Array.from({ length: 12 }, (_, k) => `<circle class="cs-lamp" cx="${18 + k * 33}" cy="${66 + Math.sin(k * 1.3) * 6}" r="2.4"/>`).join("")}</g>
    <path d="M0 64 Q66 76 133 66 T266 66 T400 64" fill="none" stroke="#2a1c12" stroke-width=".7"/>
    <g><rect x="150" y="112" width="100" height="62" rx="3" fill="#1e221d" stroke="#7a5232" stroke-width="4"/>
      <text x="200" y="134" text-anchor="middle" fill="#f4ead2" font-size="13" font-family="Georgia,serif" font-style="italic">Café &amp; Bistrô</text>
      <text x="200" y="149" text-anchor="middle" fill="#f2c230" font-size="7" letter-spacing="1.5">ESPRESSO · BRUNCH · SUSHI</text>
      <text x="200" y="163" text-anchor="middle" fill="#d9cdb4" font-size="6.5" font-style="italic">café, afeto &amp; Bahia</text></g>
    <g><rect x="22" y="124" width="104" height="4" fill="#8a5a35"/><rect x="22" y="152" width="104" height="4" fill="#8a5a35"/>${potes(34, 124)}${garrafas(30, 152)}
      <rect x="274" y="124" width="104" height="4" fill="#8a5a35"/><rect x="274" y="152" width="104" height="4" fill="#8a5a35"/>${garrafas(286, 124)}${potes(290, 152)}</g>
    ${jardim(8)}${jardim(392)}
    ${pendente(92, 98)}${pendente(200, 92)}${pendente(308, 98)}
    <path d="M0 232 H400 V300 H0Z" fill="url(#csPiso)"/>
    <g opacity=".35">${Array.from({ length: 14 }, (_, k) => `<line x1="${200 + (k - 7) * 18}" y1="232" x2="${200 + (k - 7) * 60}" y2="300" stroke="#2a180c" stroke-width="1"/>`).join("")}</g>
  </svg>`;
}
function csFrente() {
  const mesaAlta = x => `<g transform="translate(${x} 0)">
      <rect x="-30" y="58" width="60" height="5" rx="1.5" fill="#8a5a35"/><rect x="-28" y="63" width="56" height="2" fill="#4a2d19"/>
      <rect x="-2" y="65" width="4" height="35" fill="#3b2416"/><rect x="-12" y="98" width="24" height="2" fill="#3b2416"/>
      <circle cx="-14" cy="54" r="3.2" fill="#f4f1ea"/><rect x="-16.5" y="51" width="5" height="3" fill="#6b3a1e"/><path d="M10 58 v-7 q3 -2 6 0 v7" fill="#c8e0ea" opacity=".7"/><circle cx="13" cy="49" r="2.4" fill="#e0485a"/>
      ${[-22, 22].map(dx => `<g transform="translate(${dx} 0)"><rect x="-7" y="70" width="14" height="3" rx="1" fill="#6f4729"/><rect x="-6" y="73" width="1.6" height="27" fill="#2a1a10"/><rect x="4.4" y="73" width="1.6" height="27" fill="#2a1a10"/><rect x="-6" y="88" width="12" height="1.2" fill="#2a1a10"/></g>`).join("")}</g>`;
  return `<div class="pl-frente cs-frente">
    <svg class="cs-balcaosvg" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="csB2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a87448"/><stop offset=".1" stop-color="#7a4f2c"/><stop offset="1" stop-color="#4a2f1b"/></linearGradient></defs>
      <g transform="translate(200 0)"><rect x="-72" y="42" width="144" height="58" fill="url(#csB2)"/>${Array.from({ length: 9 }, (_, k) => `<rect x="${-72 + k * 18}" y="48" width="1.2" height="52" fill="#2e1c10" opacity=".5"/>`).join("")}
        <rect x="-76" y="38" width="152" height="6" rx="1.5" fill="#c9a072"/>
        <g transform="translate(34 0)"><rect x="-16" y="12" width="32" height="26" rx="3" fill="#c9cfd2"/><rect x="-16" y="12" width="32" height="5" rx="2" fill="#e8ecee"/><rect x="-10" y="22" width="4" height="8" fill="#3a3a3a"/><rect x="6" y="22" width="4" height="8" fill="#3a3a3a"/><circle cx="0" cy="26" r="2" fill="#f2c230"/></g>
        <g transform="translate(-34 0)"><rect x="-12" y="22" width="24" height="16" rx="2" fill="#f4ead2" opacity=".85"/><circle cx="-5" cy="30" r="4" fill="#d9a05a"/><circle cx="5" cy="30" r="4" fill="#c46a3a"/></g>
        <text x="0" y="74" text-anchor="middle" fill="#f2c230" font-size="8" font-family="Georgia,serif" font-style="italic" opacity=".9">Sorriso Baiano</text></g>
      ${mesaAlta(48)}${mesaAlta(352)}
    </svg></div>`;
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
      <div class="vitrine"><div class="interior">
        ${csCena()}
        <div class="pl-gente">
          <span class="pessoa atend" style="left:43%">${GENTE.balcao("rgba(30,18,10,.72)")}</span>
          <span class="pessoa cliente anda" style="left:14%;--dur:18s;--atraso:-5s">${GENTE.em_pe("rgba(24,14,8,.78)")}</span>
          <span class="pessoa cliente" style="left:80%">${GENTE.em_pe("rgba(24,14,8,.7)")}</span>
        </div>
        ${csFrente()}
      </div><span class="vidro"></span><span class="enrolar"></span></div>
      ${varal}
      <span class="cs-viga"></span><span class="cs-tora e"></span><span class="cs-tora d"></span><span class="cs-deck"></span>
      ${flor}
      <span class="aviso">Aberto</span>
      <span class="derrame"></span>
      <span class="legenda"><strong>${l.nome}${l.site ? ` <em class="selo-site">✦ site exclusivo</em>` : ""}</strong><span class="st">…</span></span>
    </a>`;
}
NA_ORDEM.forEach((l, i) => {
  if (l.slug === "sorriso-baiano") { html += casaSorriso(l); return; }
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
/* lua em SVG (nítida em qualquer tela): crescente com terminador suave, mares, crateras suaves,
   textura de regolito e a luz cinzenta da Terra no lado escuro */
$("#lua").innerHTML = `<svg viewBox="-60 -60 120 120" class="lua-svg">
  <defs>
    <radialGradient id="luaBase" cx="-.28" cy=".22" r=".95" fx="-.4" fy=".3"><stop offset="0" stop-color="#FFFDF4"/><stop offset=".55" stop-color="#EEEBDD"/><stop offset="1" stop-color="#C9C6BA"/></radialGradient>
    <radialGradient id="luaBorda" r=".5" cx=".5" cy=".5"><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3A3F52" stop-opacity=".35"/></radialGradient>
    <radialGradient id="luaCinza" cx=".55" cy=".4" r=".7"><stop offset="0" stop-color="#1F2843"/><stop offset="1" stop-color="#121931"/></radialGradient>
    <filter id="luaDesfoca" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="luaMar" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>
    <filter id="luaBrilho" filterUnits="userSpaceOnUse" x="-110" y="-110" width="220" height="220"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="luaCrat" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".45"/></filter>
    <filter id="luaGrao"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .34  0 0 0 0 .32  0 0 0 -1.25 .78"/></filter>
    <clipPath id="luaDisco"><circle r="50"/></clipPath>
    <mask id="luaFase" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
      <circle r="50" fill="#fff"/><circle cx="25" cy="-12.5" r="44" fill="#000" filter="url(#luaDesfoca)"/>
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
    document.body.classList.toggle("escuro", n > 0.55);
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
    b.setAttribute("aria-label", `${l.nome}${l.num ? ", loja " + l.num : ""}. ${l.cat}. ${st.txt}. Abrir a loja`);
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
  async function frente(q, legenda) {
    const W = 1800, H = 1200, m = W * .028, base = W * .064, aw = W - 2 * m, ah = H - m - base;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
    papel(ctx, W, H);
    const sol = await dataURL("assets/marca/sol.webp");
    const svg = arte(q).replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${aw}" height="${ah}" `).replaceAll("assets/marca/sol.webp", sol);
    const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try { ctx.drawImage(await carrega(u), m, m, aw, ah); } finally { URL.revokeObjectURL(u); }
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 2;
    ctx.font = `700 ${Math.round(W * .021)}px Jost, sans-serif`; ctx.fillStyle = "#FBF5E8"; ctx.textBaseline = "top";
    letras(ctx, "LEMBRANÇA DO", W / 2, W * .075, W * .021 * .5);
    const nome = await carrega("assets/marca/palavra-creme.webp"), nw = W * .5, nh = nw * nome.naturalHeight / nome.naturalWidth;
    ctx.shadowBlur = W * .009; ctx.shadowOffsetY = W * .0035; ctx.shadowColor = "rgba(0,0,0,.4)";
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
    const W = 1800, H = 1200, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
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
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = 3; ctx.shadowOffsetY = 2;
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
      const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#1E3A2F"); bg.addColorStop(1, "#14291f");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const cartao = (img, cy, ang) => {
        ctx.save(); ctx.translate(W / 2, cy); ctx.rotate(ang * Math.PI / 180);
        ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 22;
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
  const preparaImagem = () => { const f = () => geraImagem().catch(() => {}); ("requestIdleCallback" in window) ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 400); };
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
  walk.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; atualiza(); }); }, { passive: true });
  window.__postalPinta = () => { if (ativo) pinta(); };
  return { atualiza };
})();

/* ---------- loja aberta ---------- */
const lojaEl = $("#loja");
let atual = null, ultimoFoco = null, portaSlug = null;
const idx = slug => LOJAS.findIndex(l => l.slug === slug);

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
/* "Como funciona": valor, tempo, passo a passo e pagamento (campo opcional guia em data.js) */
function guiaLoja(g) {
  return `<section class="loja-guia" aria-label="Como funciona">
      <h3>Como funciona</h3>
      <div class="guia-topo">
        ${g.valor ? `<div class="guia-card"><small>Valor</small><strong>${g.valor}</strong>${g.valorObs ? `<span>${g.valorObs}</span>` : ""}</div>` : ""}
        ${g.tempo ? `<div class="guia-card"><small>Tempo</small><strong>${g.tempo.replace(/^de /, "")}</strong><span>por ciclo</span></div>` : ""}
      </div>
      ${g.passos ? `<ol class="guia-passos">${g.passos.map((p, i) => `<li><span class="guia-n" aria-hidden="true">${i + 1}</span><span>${p}</span></li>`).join("")}</ol>` : ""}
      ${g.pagamento ? `<div class="guia-pag"><small>Formas de pagamento</small><ul>${g.pagamento.map(p => `<li>${p}</li>`).join("")}</ul>${g.pagamentoObs ? `<p>${g.pagamentoObs}</p>` : ""}</div>` : ""}
    </section>`;
}
/* destaque no topo da loja (campo opcional alerta em data.js), ex.: emergências do Instituto Oral+ */
function alertaLoja(a) {
  return `<div class="loja-alerta" role="note">
      <p class="alerta-kicker"><span class="alerta-pulso" aria-hidden="true"></span>${a.kicker}</p>
      <p class="alerta-txt">${a.texto}</p>
      <div class="alerta-acoes">
        ${a.tel ? `<a href="tel:+${a.tel}">Ligar ${a.telTexto}</a>` : ""}
        ${a.wa ? `<a href="https://wa.me/${a.wa}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ""}
      </div>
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
  const i = idx(l.slug), ant = LOJAS[(i - 1 + LOJAS.length) % LOJAS.length], prox = LOJAS[(i + 1) % LOJAS.length];
  return `
    <div class="loja-placa ${REDONDA.has(l.logo) ? "redonda" : ""}" style="--placa:${PLACA[l.logo]}"><img src="assets/logos/${l.logo}.webp" alt="Logo ${l.nome}"></div>
    <div class="loja-info">
      <h2 id="lojaNome">${l.nome}</h2>
      <p class="loja-meta">${l.num ? `Loja ${l.num} · ` : ""}${l.cat}</p>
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
$("#lojaAnt").addEventListener("click", () => abrirLoja(LOJAS[(idx(atual.slug) - 1 + LOJAS.length) % LOJAS.length].slug));
$("#lojaProx").addEventListener("click", () => abrirLoja(LOJAS[(idx(atual.slug) + 1) % LOJAS.length].slug));
lojaEl.addEventListener("click", async e => {
  const ir = e.target.closest("[data-ir]"); if (ir) { abrirLoja(ir.dataset.ir); return; }
  if (e.target.closest("[data-share]")) {
    const url = `${location.origin}${location.pathname}#/${atual.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: `${atual.nome} · Guaratiba Shopping`, url });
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
    return { l, v: v * (l._st.on ? 1.3 : 1) + (l._st.on ? .3 : 0), m: porque.get(slug) || l.tem.find(t => ts.some(x => norm(t).includes(x))) || l.cat };
  }).sort((a, b) => b.v - a.v).reduce((r, x, i, todos) => {
    // quem precisa agora quer loja aberta: uma aberta quase tão boa passa a frente da fechada
    if (i === 0 && !x.l._st.on) { const ab = todos.find(y => y.l._st.on && y.v >= x.v * .6); if (ab) return [ab, x, ...todos.filter(y => y !== ab && y !== x)]; }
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
      const aberta = !l._st.on && r.slice(1).find(x => x.l._st.on && x.v >= top.v * .45);
      out += `<p class="dir-rot">Pra “${esc(q.trim())}”, a melhor opção é</p>
      <button class="dir-top" type="button" data-slug="${l.slug}" style="--cor:${l.cor};--placa:${PLACA[l.logo]}">
        <img src="assets/logos/${l.logo}.webp" alt="">
        <span class="dt-txt"><strong>${l.nome}</strong><span class="dt-porque">${esc(top.m)}</span>
        <small class="${l._st.on ? "" : "f"}">${l._st.txt}${l.num ? " · loja " + l.num : ""}</small></span>
        <span class="dt-ir">Ir até lá <span aria-hidden="true">→</span></span></button>`;
      if (aberta) out += `<p class="dir-rot">Aberta agora</p>` + itemDir(aberta.l, esc(aberta.m) + " · " + aberta.l._st.txt.replace("Aberta · ", ""));
      const outras = r.slice(1).filter(x => x !== aberta && x.v >= top.v * .42).slice(0, 4);
      if (outras.length) out += `<p class="dir-rot">Também resolve</p>` + outras.map(x => itemDir(x.l, esc(x.m))).join("");
    }
    if (!r.length) out = `<p class="dir-vazio">Ainda não achei uma loja pra “${esc(q)}”. Tente dizer do que precisa, como “protetor solar”, “presente” ou “jantar”.</p>`;
    $("#diretorio-lista").innerHTML = out; return;
  }
  GRUPOS.forEach(g => {
    const ls = LOJAS.filter(l => l.grupo === g.id);
    out += `<h3>${g.titulo}</h3>` + ls.map(l => itemDir(l, (l.num ? "Loja " + l.num + " · " : "") + l.cat)).join("");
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
$("#btnLojas").addEventListener("click", abrirDir);
$("#dirFechar").addEventListener("click", fecharDir);
dirEl.addEventListener("click", e => {
  if (e.target === dirEl) return fecharDir();
  const chip = e.target.closest(".chip");
  if (chip) { const b = $("#busca"); b.value = chip.dataset.q; listarDiretorio(b.value); b.focus(); return; }
  const it = e.target.closest(".dir-item,.dir-top"); if (!it) return;
  dirAberto = false; dirEl.classList.remove("on"); dirEl.hidden = true;
  abrirLoja(it.dataset.slug);
});
dirEl.addEventListener("keydown", e => { if (e.key === "Escape") fecharDir(); if (e.key === "Tab") prender(e, dirEl); });
$("#busca").addEventListener("input", e => listarDiretorio(e.target.value));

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
  const vits = [...document.querySelectorAll(".loja-baia")].map(b => ({ b, v: b.querySelector(".vitrine"), l: 0, w: 0, ultimo: 9 }));
  const medeV = () => vits.forEach(o => { const r = o.b.getBoundingClientRect(); o.l = r.left + walk.scrollLeft; o.w = r.width; });
  function profundidade(x) {
    const W = innerWidth;
    for (const o of vits) {
      const c = o.l + o.w / 2 - x - W / 2;
      if (Math.abs(c) > W * .5 + o.w) continue;
      const d = Math.max(-1.2, Math.min(1.2, c / W));
      if (Math.abs(d - o.ultimo) < .002) continue;
      o.ultimo = d; o.v.style.setProperty("--px", d.toFixed(3));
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
    profundidade(x);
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
    setTimeout(() => { const s = document.createElement("script"); s.type = "module"; s.src = "preguica.js?v=93"; document.body.appendChild(s); }, 500);
  };
  addEventListener("load", () => { carregou = true; entra(); });
  addEventListener("intro:fim", () => { abriu = true; entra(); });
  entra();
}
