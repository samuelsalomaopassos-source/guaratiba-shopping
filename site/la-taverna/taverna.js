/* La Taverna · site vivo
   - o status da porta segue o relógio da Bahia (quinta a sábado, 19h às 23h)
   - a taça da noite enche conforme a noite anda, e muda de cor com o brinde escolhido
   - a carta completa, com preços, filtrável por base (as mesmas estrelas da carta impressa) */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- horário (America/Bahia, UTC-3 sem horário de verão) ---------- */
  const ABRE = 19, FECHA = 23, DIAS_ABERTOS = [4, 5, 6];
  const NOMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function agoraBahia() {
    const d = new Date(Date.now() - 3 * 3600e3);
    return { dia: d.getUTCDay(), h: d.getUTCHours() + d.getUTCMinutes() / 60 };
  }
  const aberto = ({ dia, h }) => DIAS_ABERTOS.includes(dia) && h >= ABRE && h < FECHA;
  function proximaAbertura({ dia, h }) {
    for (let k = 0; k < 8; k++) {
      const d = (dia + k) % 7;
      if (DIAS_ABERTOS.includes(d) && (k > 0 || h < ABRE)) return { k, d, faltaH: k * 24 + ABRE - h };
    }
  }
  function fmtFalta(hrs) {
    if (hrs < 1) return `${Math.max(1, Math.round(hrs * 60))} min`;
    if (hrs < 24) { const H = Math.floor(hrs), M = Math.round((hrs - H) * 60); return M ? `${H}h${String(M).padStart(2, "0")}` : `${H}h`; }
    const D = Math.floor(hrs / 24), H = Math.round(hrs - D * 24); return `${D} dia${D > 1 ? "s" : ""}${H ? ` e ${H}h` : ""}`;
  }
  function status() {
    const t = agoraBahia(), el = $("#status"), txt = $("#statusTxt");
    let nivel; // 0 = vazia, 1 = cheia
    if (aberto(t)) {
      const falta = FECHA - t.h;
      txt.textContent = falta < 1 ? `Aberto · últimos ${Math.round(falta * 60)} min de brinde` : `Aberto agora · até as 23h`;
      el.classList.add("aberto"); document.body.classList.remove("fechado");
      nivel = .35 + .6 * (t.h - ABRE) / (FECHA - ABRE);
    } else {
      const p = proximaAbertura(t);
      el.classList.remove("aberto"); document.body.classList.add("fechado");
      txt.textContent = p.k === 0 ? `Abre hoje às 19h · faltam ${fmtFalta(p.faltaH)}` : p.k === 1 ? `Abre amanhã, ${NOMES[p.d]}, às 19h` : `Abre ${NOMES[p.d]} às 19h · faltam ${fmtFalta(p.faltaH)}`;
      nivel = .18;
    }
    nivelBase = nivel;
    semana(t);
  }
  let nivelBase = .3;
  const legenda = s => { $("#tacaLegenda").textContent = s; };
  function semana(t) {
    const ab = ["D", "S", "T", "Q", "Q", "S", "S"];
    $("#semana").innerHTML = ab.map((l, i) => `<span class="${DIAS_ABERTOS.includes(i) ? "abre" : ""} ${i === t.dia ? "hoje" : ""}" title="${NOMES[i]}${DIAS_ABERTOS.includes(i) ? ", aberto das 19h às 23h" : ", fechado"}">${l}</span>`).join("");
  }

  /* ---------- a taça ----------
     O bojo é a curva do emblema: M125 150 C125 330 205 455 300 455. Para cada altura do líquido,
     a superfície (uma elipse, vista de cima) tem a largura exata do vidro naquela altura. */
  const P = [[125, 150], [125, 330], [205, 455], [300, 455]];
  const bez = (t, i) => { const u = 1 - t; return u*u*u*P[0][i] + 3*u*u*t*P[1][i] + 3*u*t*t*P[2][i] + t*t*t*P[3][i]; };
  const AMOSTRA = Array.from({ length: 61 }, (_, k) => { const t = k / 60; return [bez(t, 1), 300 - bez(t, 0)]; }); // [y, meia largura]
  function meiaLargura(y) {
    if (y <= 150) return 175;
    for (let k = 1; k < AMOSTRA.length; k++) if (AMOSTRA[k][0] >= y) {
      const [y0, w0] = AMOSTRA[k - 1], [y1, w1] = AMOSTRA[k]; return w0 + (w1 - w0) * (y - y0) / ((y1 - y0) || 1);
    }
    return 0;
  }
  const liq = $("#liquido"), sup = ["#supE", "#supLuz", "#supClip"].map(s => $(s));
  let yAtual = 470, anim = 0;
  function desenha(y) {
    const w = Math.max(0, meiaLargura(y) - 3), ry = 32 * w / 175;
    liq.setAttribute("transform", `translate(0 ${y.toFixed(1)})`);
    sup.forEach(e => { e.setAttribute("rx", w.toFixed(1)); e.setAttribute("ry", ry.toFixed(1)); });
  }
  function encher(n) {
    const alvo = n <= 0 ? 470 : 450 - Math.max(0, Math.min(1, n)) * (450 - 178), de = yAtual, t0 = performance.now(), D = reduz ? 1 : 1500;
    cancelAnimationFrame(anim);
    const passo = now => {
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      yAtual = de + (alvo - de) * e; desenha(yAtual);
      if (k < 1) anim = requestAnimationFrame(passo);
    };
    anim = requestAnimationFrame(passo);
    setTimeout(() => { if (Math.abs(yAtual - alvo) > .5) { yAtual = alvo; desenha(alvo); } }, D + 120);
  }
  function corLiquido(a, b) {
    const s = document.querySelectorAll("#liq stop");
    s[0].setAttribute("stop-color", a); s[1].setAttribute("stop-color", b);
    document.querySelectorAll("#reflexoMesa stop").forEach(x => x.setAttribute("stop-color", a));
  }
  desenha(yAtual);
  // bolhas: sobem só dentro do líquido e somem na superfície
  (() => {
    if (reduz) return;
    const g = $("#bolhas"); let h = "";
    for (let i = 0; i < 14; i++) {
      const cy = 30 + Math.random() * 240;
      h += `<circle cx="${(220 + Math.random() * 160).toFixed(0)}" cy="${cy.toFixed(0)}" r="${(1.6 + Math.random() * 3).toFixed(1)}" style="--sobe:${(-cy + 6).toFixed(0)}px;--d:${(2.5 + Math.random() * 3).toFixed(1)}s;--a:${(-Math.random() * 5).toFixed(1)}s"/>`;
    }
    g.innerHTML = h;
  })();

  /* ---------- carta (da carta impressa da casa) ---------- */
  const BASES = {
    gin: ["Gin", "#4E8F5A"], whiskey: ["Whiskey", "#C9782E"], cachaca: ["Cachaça", "#A3B23C"], vodka: ["Vodka", "#3E73B8"],
    rum: ["Rum", "#8E5530"], tequila: ["Tequila", "#E0892B"], espumante: ["Espumante", "#D9789A"], licor: ["Licores", "#8A5BB0"],
  };
  const D = (n, p, d, b = []) => ({ n, p, d, b });
  const CARTA = {
    "Clássicos": [
      D("Negroni", 38, "Gin, Campari e vermute rosso, finalizado com twist de laranja", ["gin", "licor"]),
      D("Aperol Spritz", 35, "Aperol, espumante e água com gás", ["espumante", "licor"]),
      D("Gin Tonic", 35, "Gin, água tônica e limão", ["gin"]),
      D("Gin Tonic Premium", 40, "Gin Tanqueray, água tônica e limão", ["gin"]),
      D("Caipirinha", 23, "Cachaça, limão e açúcar", ["cachaca"]),
      D("Caipirinha Premium", 28, "Cachaça Matriarca, limão e açúcar", ["cachaca"]),
      D("Caipiroska", 30, "Vodka, fruta e açúcar", ["vodka"]),
      D("Caipiroska Premium", 35, "Vodka Absolut, fruta e açúcar", ["vodka"]),
      D("Boulevardier", 38, "Jack Daniel's, Campari e vermute rosso", ["whiskey", "licor"]),
      D("Cozumel", 25, "Cerveja Corona, limão e sal", []),
      D("Mojito", 30, "Rum, água com gás, hortelã e açúcar", ["rum"]),
      D("Cuba Libre", 30, "Rum e Coca-Cola", ["rum"]),
      D("Piña Colada", 38, "Rum, abacaxi, leite de coco e leite condensado", ["rum"]),
      D("Sex on the Beach", 38, "Vodka Absolut, suco de pêssego, suco de laranja e cranberry", ["vodka"]),
      D("Margarita", 38, "Tequila, Cointreau e limão", ["tequila", "licor"]),
    ],
    "Especiais": [
      D("La Taverna", 30, "Espumante e sorvete de limão", ["espumante"]),
      D("Cosmopolitan", 35, "Vodka Absolut, triple sec, limão e cranberry", ["vodka", "licor"]),
      D("Aurora", 40, "Gin Beefeater, geleia de morango e Schweppes Citrus", ["gin"]),
      D("Sorbetto", 30, "Vodka Absolut e sorvete de limão", ["vodka"]),
      D("Engenho", 25, "Cachaça Matriarca, limão e rapadura", ["cachaca"]),
      D("Blue Brazil", 25, "Cachaça, Blue Curaçao, limão e açúcar", ["cachaca", "licor"]),
      D("Jack & Coke", 38, "Jack Daniel's e Coca-Cola", ["whiskey"]),
      D("Passion Jack", 38, "Jack Daniel's, maracujá e açúcar", ["whiskey"]),
      D("Tangerine Aperol", 38, "Aperol, Absolut e tangerina", ["vodka", "licor"]),
      D("43 Sour", 30, "Licor 43, limão e açúcar", ["licor"]),
      D("Spicy Mango", 35, "Tequila, manga, pimenta dedo-de-moça e açúcar", ["tequila"]),
      D("Espresso Martini", 39, "Vodka Absolut, café espresso, licor de café e açúcar", ["vodka", "licor"]),
      D("Holy Margarita", 38, "Tequila, rum, gin, vodka, triple sec, Blue Curaçao, limão e açúcar", ["tequila", "rum", "gin", "vodka", "licor"]),
      D("Dry Martini", 35, "Gin e vermute bianco", ["gin"]),
      D("Long Island", 38, "Vodka, tequila, rum, triple sec, gin e Coca-Cola", ["vodka", "tequila", "rum", "gin", "licor"]),
    ],
    "Shots": [
      D("Trio de Shots", 35, "Três shots aleatórios da casa", []),
      D("Virgulino Ferreira", 15, "Licor de menta e cachaça", ["cachaca", "licor"]),
      D("Fuoco", 15, "Vodka Absolut, Curaçao Blue e limão", ["vodka", "licor"]),
      D("Jack Cream", 20, "Jack Daniel's e Amarula", ["whiskey", "licor"]),
      D("Blueguito", 15, "Vodka, Blue Curaçao, leite de coco e leite condensado", ["vodka", "licor"]),
      D("Sunrise", 15, "Tequila, suco de laranja e sal", ["tequila"]),
    ],
    "Cervejas e chope": [
      D("Chopp Heineken", 20, "500 ml", []), D("Chopp Amstel", 18, "500 ml", []),
      D("Baden Baden", 22, "600 ml", []), D("Lagunitas IPA", 15, "Long neck", []), D("Blue Moon", 14, "Long neck", []),
      D("Corona", 15, "Long neck", []), D("Stella Pure Gold", 15, "Long neck", []), D("Stella Artois", 12, "Long neck", []),
      D("Heineken", 12, "Long neck", []), D("Heineken 0%", 12, "Long neck sem álcool", []),
    ],
    "Doses": [
      D("Jack Daniel's", 35, "", ["whiskey"]), D("Old Parr", 35, "", ["whiskey"]), D("Black Label", 35, "", ["whiskey"]),
      D("Buchanan's", 35, "", ["whiskey"]), D("Wild Turkey", 30, "", ["whiskey"]), D("Red Label", 25, "", ["whiskey"]),
      D("Ballantine's", 25, "", ["whiskey"]), D("Jameson", 25, "", ["whiskey"]), D("Tanqueray", 30, "", ["gin"]),
      D("Beefeater", 28, "", ["gin"]), D("Absolut", 25, "", ["vodka"]), D("Smirnoff", 15, "", ["vodka"]),
      D("Tequila José Cuervo", 25, "", ["tequila"]), D("Licor 43", 35, "", ["licor"]), D("Campari", 20, "", ["licor"]),
    ],
    "Sem álcool": [
      D("Água sem gás", 5, "", []), D("Água com gás", 7, "", []), D("Água tônica", 7, "", []),
      D("Refrigerante", 8, "", []), D("Red Bull", 15, "", []), D("Monster", 15, "", []),
    ],
  };
  const TODOS = Object.values(CARTA).flat();
  const acha = n => TODOS.find(x => x.n === n);
  let aba = "Especiais", filtro = null;

  function estrelas(b) { return b.map(k => `<span style="color:${BASES[k][1]}" title="${BASES[k][0]}">✦</span>`).join(""); }
  function lista() {
    const itens = CARTA[aba].filter(x => !filtro || x.b.includes(filtro));
    $("#lista").innerHTML = itens.length ? itens.map(x =>
      `<article class="item"><h3>${x.n}${x.b.length ? `<span class="st" aria-hidden="true">${estrelas(x.b)}</span>` : ""}</h3>${x.d ? `<p>${x.d}</p>` : ""}<b>R$ ${x.p}</b></article>`).join("")
      : `<p class="lista-vazia">Nada com ${BASES[filtro][0].toLowerCase()} nesta parte da carta. Tente outra aba.</p>`;
  }
  function abas() {
    $("#abas").innerHTML = Object.keys(CARTA).map(k => `<button class="aba" role="tab" aria-selected="${k === aba}" data-aba="${k}">${k}</button>`).join("");
    $("#bases").innerHTML = Object.entries(BASES).map(([k, [n, c]]) => `<button class="base" style="--c:${c}" aria-pressed="${filtro === k}" data-base="${k}">${n}</button>`).join("");
    $("#bases").classList.toggle("filtrando", !!filtro);
    lista();
  }
  $("#abas").addEventListener("click", e => { const b = e.target.closest("[data-aba]"); if (!b) return; aba = b.dataset.aba; abas(); });
  $("#bases").addEventListener("click", e => {
    const b = e.target.closest("[data-base]"); if (!b) return;
    filtro = filtro === b.dataset.base ? null : b.dataset.base;
    // se a aba atual não tem nada com essa base, vai para a que tem mais
    if (filtro && !CARTA[aba].some(x => x.b.includes(filtro))) aba = Object.keys(CARTA).sort((a, c) => CARTA[c].filter(x => x.b.includes(filtro)).length - CARTA[a].filter(x => x.b.includes(filtro)).length)[0];
    abas();
  });

  /* ---------- qual é a sua noite? ---------- */
  const HUMORES = [
    { id: "citrica", nome: "Leve e cítrica", cor: ["#F4D27A", "#E79A2E"], itens: ["La Taverna", "Sorbetto", "Aperol Spritz", "Gin Tonic"] },
    { id: "frutada", nome: "Doce e frutada", cor: ["#F07A8A", "#B42644"], itens: ["Aurora", "Passion Jack", "Piña Colada", "Sex on the Beach"] },
    { id: "classica", nome: "Clássica e forte", cor: ["#D0452A", "#6E1510"], itens: ["Negroni", "Boulevardier", "Dry Martini", "Long Island"] },
    { id: "brasileira", nome: "Bem brasileira", cor: ["#DCE38A", "#8E9C2A"], itens: ["Engenho", "Caipirinha Premium", "Blue Brazil", "Virgulino Ferreira"] },
    { id: "acesa", nome: "Pra acordar a noite", cor: ["#B9784A", "#3A1A0C"], itens: ["Espresso Martini", "Spicy Mango", "Holy Margarita", "Trio de Shots"] },
    { id: "chope", nome: "Um chope gelado", cor: ["#F6D46A", "#D99A1E"], itens: ["Chopp Heineken", "Chopp Amstel", "Lagunitas IPA", "Baden Baden"] },
  ];
  let humorAtual = null, iHumor = -1, tocou = false;
  const celular = () => matchMedia("(max-width: 700px)").matches;
  $("#humores").innerHTML = HUMORES.map((h, i) => `<button class="humor" role="radio" aria-checked="false" data-i="${i}" style="--c:${h.cor[0]}"><i aria-hidden="true"></i>${h.nome}</button>`).join("");
  $("#tacaPontos").innerHTML = HUMORES.map((h, i) => `<button class="ponto-h" role="tab" aria-selected="false" aria-label="${h.nome}" data-i="${i}" style="--c:${h.cor[0]}"></button>`).join("");
  let trocaT = 0;
  function escolher(i, { rolar = false, auto = false } = {}) {
    i = (i + HUMORES.length) % HUMORES.length;
    const h = HUMORES[i], antes = iHumor;
    humorAtual = h; iHumor = i;
    if (!auto) { tocou = true; $("#tacaDica").classList.add("some"); $("#humores").classList.remove("convida"); $("#humoresTit").textContent = "Troque o clima quando quiser"; }
    document.querySelectorAll(".humor").forEach((x, k) => x.setAttribute("aria-checked", k === i));
    document.querySelectorAll(".ponto-h").forEach((x, k) => x.setAttribute("aria-selected", k === i));
    // a taça esvazia um pouco e enche de novo com o drink novo
    clearTimeout(trocaT);
    const servir = () => { corLiquido(h.cor[0], h.cor[1]); encher(.78); };
    if (antes >= 0 && !reduz) { encher(.22); trocaT = setTimeout(servir, 420); } else { corLiquido(h.cor[0], h.cor[1]); trocaT = setTimeout(() => encher(.78), 60); }
    const svg = $(".taca-svg");
    if (antes >= 0 && !reduz) { svg.classList.remove("ginga-e", "ginga-d"); void svg.getBoundingClientRect(); svg.classList.add(i > antes || (antes === HUMORES.length - 1 && i === 0) ? "ginga-e" : "ginga-d"); }
    $("#sugestoes").innerHTML = h.itens.map(acha).filter(Boolean).map(x => `<li><strong>${x.n}</strong><span>${x.d || ""}</span><b>R$ ${x.p}</b></li>`).join("");
    legenda(celular() ? `${h.nome} · ${i + 1} de ${HUMORES.length}` : `${h.nome}: a taça está servida.`);
    if (rolar) { const r = taca.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) taca.scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "center" }); }
  }
  $("#humores").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) escolher(+b.dataset.i, { rolar: true }); });
  $("#tacaPontos").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) escolher(+b.dataset.i); });
  $("#tacaAnt").addEventListener("click", () => escolher(iHumor - 1));
  $("#tacaProx").addEventListener("click", () => escolher(iHumor + 1));
  // arrastar a taça para o lado troca o drink (o rolar da página para cima e para baixo continua livre)
  (() => {
    const area = $(".taca-visual"); let x0 = null, y0 = 0;
    area.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; x0 = e.clientX; y0 = e.clientY; }, { passive: true });
    area.addEventListener("pointerup", e => {
      if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) escolher(iHumor + (dx < 0 ? 1 : -1));
    });
    area.addEventListener("pointercancel", () => { x0 = null; });
  })();

  /* ---------- vineria: escolher o estilo troca a foto da casa ---------- */
  (() => {
    const legendas = { tinto: "Na casa: Malbec, Syrah e Cabernet", branco: "A adega climatizada, à vista", espumante: "Espumante servido sobre sorvete de limão: o drink La Taverna" };
    const est = $("#estilos"), fotos = [...document.querySelectorAll("#adegaQuadro img")], leg = $("#adegaLegenda");
    est.addEventListener("click", e => {
      const b = e.target.closest("[data-v]"); if (!b || b.getAttribute("aria-selected") === "true") return;
      const v = b.dataset.v;
      est.querySelectorAll(".estilo").forEach(x => x.setAttribute("aria-selected", x === b));
      fotos.forEach(f => { if (f.dataset.v === v) f.loading = "eager"; f.classList.toggle("ativa", f.dataset.v === v); });
      leg.style.opacity = 0; setTimeout(() => { leg.textContent = legendas[v]; leg.style.opacity = 1; }, 300);
    });
  })();

  /* ---------- a parede: poeira na luz e a lanterna que segue o dedo ---------- */
  (() => {
    if (reduz) return;
    const p = $("#poeira"); let h = "";
    for (let i = 0, n = innerWidth < 700 ? 12 : 26; i < n; i++) h += `<i style="left:${(30 + Math.random() * 40).toFixed(1)}%;top:${(25 + Math.random() * 55).toFixed(1)}%;--d:${(9 + Math.random() * 10).toFixed(1)}s;--a:${(-Math.random() * 18).toFixed(1)}s;--x:${(Math.random() * 80 - 40).toFixed(0)}px;transform:scale(${(.5 + Math.random()).toFixed(2)})"></i>`;
    p.innerHTML = h;
    const hero = $(".hero"), lan = $("#lanterna"); let rq = 0, mx = 0, my = 0;
    hero.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY; hero.classList.add("mexendo");
      if (!rq) rq = requestAnimationFrame(() => { rq = 0; lan.style.setProperty("--lx", mx + "px"); lan.style.setProperty("--ly", my + "px"); });
    }, { passive: true });
    hero.addEventListener("pointerleave", () => hero.classList.remove("mexendo"));
  })();

  /* ---------- a casa: as fotos passam sozinhas (como stories) enquanto a seção está na tela ---------- */
  const slides = [...document.querySelectorAll(".slide")], barras = [...document.querySelectorAll("#casaBarras i")];
  const TEMPO = 3800;
  let slideAtual = 0, slideT = 0, rodando = false;
  function mostra(i) {
    i = (i + slides.length) % slides.length;
    slides[slideAtual].classList.remove("ativa"); slides[slideAtual].classList.add("passou");
    slides.forEach((s, k) => { if (k !== slideAtual) s.classList.remove("passou"); });
    slides[i].classList.add("ativa"); slideAtual = i;
    $("#casaNum").textContent = String(i + 1).padStart(2, "0");
    barras.forEach((b, k) => { b.classList.toggle("cheia", k < i); b.classList.remove("corre"); });
    void barras[i].offsetWidth; if (rodando) barras[i].classList.add("corre");
    const prox = slides[(i + 1) % slides.length].querySelector("img"); if (prox) prox.loading = "eager";
    clearTimeout(slideT); if (rodando) slideT = setTimeout(() => mostra(slideAtual + 1), TEMPO);
  }
  // passar à mão: deslizar, setas, tocar nos lados da foto (como stories) ou nas barrinhas
  const fotos = $("#casaFotos");
  $("#fotoAnt").addEventListener("click", e => { e.stopPropagation(); mostra(slideAtual - 1); });
  $("#fotoProx").addEventListener("click", e => { e.stopPropagation(); mostra(slideAtual + 1); });
  (() => {
    let x0 = null, y0 = 0, arrastou = false;
    fotos.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; x0 = e.clientX; y0 = e.clientY; arrastou = false; }, { passive: true });
    fotos.addEventListener("pointerup", e => {
      if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) { arrastou = true; mostra(slideAtual + (dx < 0 ? 1 : -1)); }
    });
    fotos.addEventListener("pointercancel", () => { x0 = null; });
    fotos.addEventListener("click", e => {
      if (arrastou || e.target.closest("button")) return;
      const r = fotos.getBoundingClientRect(); mostra(slideAtual + (e.clientX < r.left + r.width / 3 ? -1 : 1));
    });
  })();
  fotos.addEventListener("keydown", e => { if (e.key === "ArrowRight") mostra(slideAtual + 1); if (e.key === "ArrowLeft") mostra(slideAtual - 1); });
  barras.forEach((b, k) => { b.style.cursor = "pointer"; b.addEventListener("click", () => mostra(k)); });
  if ("IntersectionObserver" in window) new IntersectionObserver(es => {
    const v = es[0].isIntersecting;
    if (v && !rodando) { rodando = !reduz; mostra(slideAtual); }
    else if (!v && rodando) { rodando = false; clearTimeout(slideT); barras.forEach(b => b.classList.remove("corre")); }
  }, { threshold: .45 }).observe($("#casaFotos"));

  /* ---------- rolagem: topo, paralaxe leve, revelar ---------- */
  const topo = $("#topo"), letreiro = $(".letreiro"), noites = $(".noites");
  let raf = 0;
  function rolou() {
    raf = 0;
    const y = scrollY, H = innerHeight;
    topo.classList.toggle("solido", y > H * .6);
    if (reduz) return;
    const r = noites.getBoundingClientRect();
    if (r.top < H && r.bottom > 0) noites.style.setProperty("--p", ((r.top + r.height / 2 - H / 2) / H).toFixed(3));
  }
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(rolou); }, { passive: true });

  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -12% 0px" }) : null;
  document.querySelectorAll(".taca-visual,.taca-texto,.carta-papel,.adega-cab,.adega-palco,.adega-fotos,.noites-cit,.visite-texto,.volta-grande").forEach(el => {
    if (!io || reduz) return; el.classList.add("rv"); io.observe(el);
  });
  // a taça só começa a encher quando aparece
  const taca = $(".taca-svg");


  abas();
  status(); encher(0);
  setInterval(status, 60e3);
  requestAnimationFrame(() => { document.body.classList.remove("carregando"); document.body.classList.add("pronto"); rolou(); });
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("../sw.js").catch(() => {}));
})();
