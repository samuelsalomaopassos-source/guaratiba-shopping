/* La Taverna · site vivo
   - a luz da casa segue o relógio da Bahia (quinta a sábado, 19h às 23h): aberta, a parede acende; fechada, fica na penumbra;
     na virada das 23h o emblema pisca e a parede escurece devagar ("a última porta da varanda a apagar a luz")
   - a taça da noite: gira em perspectiva, o líquido balança com física, um jorro serve o drink e ela enche sozinha ao aparecer
   - o brinde escolhido vira um card de story para o cliente postar marcando a casa
   - a carta completa, com preços, filtrável por base (as mesmas estrelas da carta impressa)
   Para apresentar fora do horário: ?hora=22:58&dia=6 simula o relógio (0 = domingo, 6 = sábado). */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- horário (America/Bahia, UTC-3 sem horário de verão) ---------- */
  const ABRE = 19, FECHA = 23, DIAS_ABERTOS = [4, 5, 6];
  const NOMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  let desvio = 0; // relógio simulado (?hora=), anda junto com o real
  (() => {
    const q = new URLSearchParams(location.search), m = /^(\d{1,2}):?(\d{2})?$/.exec(q.get("hora") || "");
    if (!m) return;
    const real = new Date(Date.now() - 3 * 3600e3), dia = q.has("dia") ? limita(+q.get("dia") || 0, 0, 6) : real.getUTCDay();
    const alvo = ((dia - real.getUTCDay() + 7) % 7) * 1440 + (+m[1]) * 60 + (+(m[2] || 0));
    desvio = (alvo - (real.getUTCHours() * 60 + real.getUTCMinutes() + real.getUTCSeconds() / 60)) * 60e3;
  })();
  function agoraBahia() {
    const d = new Date(Date.now() + desvio - 3 * 3600e3);
    return { dia: d.getUTCDay(), h: d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600 };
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
  const corpo = document.body;
  let estavaAberto = null;
  function status() {
    const t = agoraBahia(), el = $("#status"), txt = $("#statusTxt"), ab = aberto(t);
    const fechando = ab && FECHA - t.h <= 1 / 3; // últimos 20 minutos: a luz baixa um pouco
    if (ab) {
      const falta = FECHA - t.h;
      txt.textContent = falta < 1 ? `Aberto · últimos ${Math.max(1, Math.round(falta * 60))} min de brinde` : `Aberto agora · até as 23h`;
    } else {
      const p = proximaAbertura(t);
      txt.textContent = p.k === 0 ? `Abre hoje às 19h · faltam ${fmtFalta(p.faltaH)}` : p.k === 1 ? `Abre amanhã, ${NOMES[p.d]}, às 19h` : `Abre ${NOMES[p.d]} às 19h · faltam ${fmtFalta(p.faltaH)}`;
    }
    el.classList.toggle("aberto", ab && !fechando); el.classList.toggle("fechando", fechando);
    corpo.classList.toggle("fechado", !ab); corpo.classList.toggle("fechando", fechando);
    // a virada com a página aberta: às 23h o emblema pisca e apaga; às 19h acende de novo
    if (estavaAberto === true && !ab) { corpo.classList.remove("acendendo"); corpo.classList.add("apagando"); }
    if (estavaAberto === false && ab) { corpo.classList.remove("apagando"); corpo.classList.add("acendendo"); }
    estavaAberto = ab;
    semana(t);
  }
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
  const svgT = $(".taca-svg"), visual = $(".taca-visual");
  const liq = $("#liquido"), sup = ["#supE", "#supLuz", "#supClip"].map(s => $(s));
  const jorro = $("#jorro"), brilhos = $("#brilhos"), mesa = $("#mesa"), supLuz = $("#supLuz"), liqLado = $("#liqLado");

  /* física: o vidro gira em torno do pé (tilt, -1 a 1) e o líquido é um pêndulo amortecido (a, em graus)
     que sente a aceleração do vidro. Só roda enquanto a taça está na tela. */
  const T = { tilt: 0, v: 0, alvo: 0, a: 0, av: 0, vis: false, raf: 0, last: 0, drag: false, mouse: false, giro: false };
  let yAtual = 470;
  function posLiquido() { liq.setAttribute("transform", `translate(0 ${yAtual.toFixed(1)}) rotate(${T.a.toFixed(2)} 300 0)`); }
  function desenha(y) {
    const w = Math.max(0, meiaLargura(y) - 3), ry = 32 * w / 175;
    posLiquido();
    sup.forEach(e => { e.setAttribute("rx", w.toFixed(1)); e.setAttribute("ry", ry.toFixed(1)); });
  }
  function aplicaGiro() {
    const g = T.tilt;
    svgT.style.transform = `perspective(1400px) rotateY(${(g * 20).toFixed(2)}deg) rotateZ(${limita(-T.v * .7, -5, 5).toFixed(2)}deg)`;
    brilhos.setAttribute("transform", `translate(${(-g * 38).toFixed(1)} 0)`);     // a luz da casa fica parada, o vidro gira
    supLuz.setAttribute("cx", (300 - g * 46).toFixed(1));
    liqLado.setAttribute("gradientTransform", `translate(${(-g * .14).toFixed(3)} 0)`);
    mesa.setAttribute("cx", (300 + g * 46).toFixed(1));
    posLiquido();
  }
  function fisica(now) {
    T.raf = 0;
    if (!T.vis) return;
    const dt = Math.min(.05, (now - T.last) / 1000 || .016); T.last = now;
    // sem ninguém mexendo, a taça "respira": gira devagar de um lado para o outro e mostra que é de vidro
    const respira = T.drag || T.mouse || T.giro ? 0 : Math.sin(now / 2400) * .18;
    const acc = 70 * (T.alvo + respira - T.tilt) - 11 * T.v;
    T.v += acc * dt; T.tilt = limita(T.tilt + T.v * dt, -1.3, 1.3);
    let accA = -110 * T.a - 3.4 * T.av - acc * 9;
    if (jorroAtivo) accA += (Math.random() - .5) * 2600; // o jorro mexe a superfície
    T.av += accA * dt; T.a = limita(T.a + T.av * dt, -16, 16);
    aplicaGiro();
    T.raf = requestAnimationFrame(fisica);
  }
  function acorda() { if (!T.raf && T.vis && !reduz) { T.last = performance.now(); T.raf = requestAnimationFrame(fisica); } }
  function impulso(dGiro, dLiq) { T.v += dGiro; T.av += dLiq; acorda(); }

  /* encher com jorro: a cabeça do jorro cai, o nível sobe, a cauda cai e uma faixa de luz passa no vidro */
  let anim = 0, encherId = 0, jorroAtivo = false, jTopo = -30, jFundo = -30;
  function desenhaJorro() {
    if (!jorroAtivo || jFundo <= jTopo) { jorro.setAttribute("d", ""); return; }
    const ondula = Math.sin(performance.now() / 70) * 1.2;
    jorro.setAttribute("d", `M${(293 + ondula).toFixed(1)} ${jTopo.toFixed(1)} L${(307 + ondula).toFixed(1)} ${jTopo.toFixed(1)} L304.5 ${jFundo.toFixed(1)} L295.5 ${jFundo.toFixed(1)}Z`);
  }
  function fimJorro() { jorroAtivo = false; desenhaJorro(); svgT.classList.remove("servindo"); }
  function encher(n, servir = false) {
    const id = ++encherId, alvo = n <= 0 ? 470 : 450 - limita(n, 0, 1) * (450 - 178), de = yAtual;
    const comJorro = servir && !reduz && alvo < de - 2;
    const ATRASO = comJorro ? 280 : 0, D = reduz ? 1 : comJorro ? 1700 : 650, t0 = performance.now();
    cancelAnimationFrame(anim);
    if (comJorro) { jorroAtivo = true; jTopo = -30; jFundo = -30; svgT.classList.add("servindo"); svgT.classList.remove("brilha"); }
    else if (jorroAtivo) fimJorro();
    const passo = now => {
      const tt = now - t0, k = limita((tt - ATRASO) / D, 0, 1), e = 1 - Math.pow(1 - k, 3);
      yAtual = de + (alvo - de) * e; desenha(yAtual);
      if (comJorro) {
        const kc = limita(tt / ATRASO, 0, 1);
        jFundo = tt < ATRASO ? -30 + (yAtual + 30) * kc * kc : yAtual;   // cai com gravidade até a superfície
        jTopo = k < .8 ? -30 : -30 + (yAtual + 30) * Math.pow((k - .8) / .2, 2);
        desenhaJorro();
      }
      if (k < 1) anim = requestAnimationFrame(passo);
      else if (comJorro) { fimJorro(); void svgT.getBoundingClientRect(); svgT.classList.add("brilha"); impulso(0, 18); }
    };
    anim = requestAnimationFrame(passo);
    // se a aba ficar em segundo plano no meio, termina no lugar certo
    setTimeout(() => { if (id === encherId && Math.abs(yAtual - alvo) > .5) { yAtual = alvo; desenha(alvo); if (comJorro) fimJorro(); } }, ATRASO + D + 200);
  }
  function corLiquido(a, b) {
    const s = document.querySelectorAll("#liq stop");
    s[0].style.stopColor = a; s[1].style.stopColor = b;
    document.querySelectorAll("#jorroG stop").forEach(x => { x.style.stopColor = a; });
    document.querySelectorAll("#reflexoMesa stop").forEach(x => { x.style.stopColor = a; });
  }
  desenha(yAtual);
  // bolhas: sobem só dentro do líquido e somem na superfície
  (() => {
    if (reduz) return;
    const g = $("#bolhas"); let h = "";
    for (let i = 0; i < 16; i++) {
      const cy = 30 + Math.random() * 240;
      h += `<circle cx="${(210 + Math.random() * 180).toFixed(0)}" cy="${cy.toFixed(0)}" r="${(1.6 + Math.random() * 3).toFixed(1)}" style="--sobe:${(-cy + 6).toFixed(0)}px;--d:${(2.5 + Math.random() * 3).toFixed(1)}s;--a:${(-Math.random() * 5).toFixed(1)}s"/>`;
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
  let humorAtual = null, iHumor = -1;
  const celular = () => matchMedia("(max-width: 700px)").matches;
  $("#humores").innerHTML = HUMORES.map((h, i) => `<button class="humor" role="radio" aria-checked="false" data-i="${i}" style="--c:${h.cor[0]}"><i aria-hidden="true"></i>${h.nome}</button>`).join("");
  $("#tacaPontos").innerHTML = HUMORES.map((h, i) => `<button class="ponto-h" role="tab" aria-selected="false" aria-label="${h.nome}" data-i="${i}" style="--c:${h.cor[0]}"></button>`).join("");
  let trocaT = 0;
  function escolher(i, { rolar = false, auto = false } = {}) {
    i = (i + HUMORES.length) % HUMORES.length;
    const h = HUMORES[i], antes = iHumor;
    humorAtual = h; iHumor = i;
    if (!auto) { $("#tacaDica").classList.add("some"); $("#humores").classList.remove("convida"); $("#humoresTit").textContent = "Troque o clima quando quiser"; }
    else $("#humoresTit").textContent = "Toque em outro clima para trocar o brinde";
    document.querySelectorAll(".humor").forEach((x, k) => x.setAttribute("aria-checked", k === i));
    document.querySelectorAll(".ponto-h").forEach((x, k) => x.setAttribute("aria-selected", k === i));
    // a taça esvazia um pouco e o jorro serve o drink novo; o vidro gira para o lado da troca e o líquido balança
    clearTimeout(trocaT);
    const servir = () => { corLiquido(h.cor[0], h.cor[1]); encher(.78, true); };
    if (antes >= 0 && !reduz) {
      const dir = i > antes || (antes === HUMORES.length - 1 && i === 0) ? -1 : 1;
      impulso(dir * 2.2, dir * 55);
      encher(.24); trocaT = setTimeout(servir, 380);
    } else { trocaT = setTimeout(servir, 60); }
    $("#sugestoes").innerHTML = h.itens.map(acha).filter(Boolean).map(x => `<li><strong>${x.n}</strong><span>${x.d || ""}</span><b>R$ ${x.p}</b></li>`).join("");
    $("#storyChamada").hidden = false;
    legenda(auto ? `${h.nome}: o brinde da casa está servido.` : celular() ? `${h.nome} · ${i + 1} de ${HUMORES.length}` : `${h.nome}: a taça está servida.`);
    if (rolar) { const r = svgT.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) svgT.scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "center" }); }
  }
  $("#humores").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) escolher(+b.dataset.i, { rolar: true }); });
  $("#tacaPontos").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) escolher(+b.dataset.i); });
  $("#tacaAnt").addEventListener("click", () => escolher(iHumor - 1));
  $("#tacaProx").addEventListener("click", () => escolher(iHumor + 1));
  // a taça na mão: o mouse gira o vidro; arrastar com o dedo gira e, se passar do ponto, troca o drink
  // (rolar a página para cima e para baixo continua livre)
  (() => {
    let x0 = null, y0 = 0;
    visual.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; x0 = e.clientX; y0 = e.clientY; }, { passive: true });
    visual.addEventListener("pointermove", e => {
      if (x0 !== null) {
        const dx = e.clientX - x0;
        if (Math.abs(dx) > 6) { T.drag = true; visual.classList.add("pegando"); T.alvo = limita(dx / 150, -1.2, 1.2); acorda(); }
      } else if (e.pointerType === "mouse") {
        const r = svgT.getBoundingClientRect();
        T.mouse = true; T.alvo = limita((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * .85; acorda();
      }
    }, { passive: true });
    const solta = e => {
      if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      T.drag = false; visual.classList.remove("pegando"); if (!T.mouse) T.alvo = 0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) escolher(iHumor + (dx < 0 ? 1 : -1));
    };
    visual.addEventListener("pointerup", solta);
    visual.addEventListener("pointercancel", () => { x0 = null; T.drag = false; visual.classList.remove("pegando"); T.alvo = 0; });
    visual.addEventListener("pointerleave", e => {
      if (e.pointerType !== "mouse") return;
      x0 = null; T.mouse = false; T.drag = false; visual.classList.remove("pegando"); T.alvo = 0;
    });
    // no Android, inclinar o celular gira a taça (no iPhone isso pediria permissão, então fica de fora)
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== "function" && matchMedia("(pointer: coarse)").matches) {
      addEventListener("deviceorientation", e => {
        if (e.gamma == null || !T.vis || T.drag) return;
        T.giro = true; T.alvo = limita(e.gamma / 30, -1, 1) * .9;
      }, { passive: true });
    }
  })();
  // a taça só se serve quando aparece na tela: o drink da casa, para ninguém encontrar o copo vazio
  if ("IntersectionObserver" in window) new IntersectionObserver(es => {
    const e = es[0]; T.vis = e.isIntersecting;
    if (T.vis) acorda();
    if (e.intersectionRatio >= .45 && iHumor < 0) escolher(0, { auto: true });
  }, { threshold: [0, .45] }).observe(visual);
  else escolher(0, { auto: true });

  /* ---------- o brinde vira story (1080 × 1920) ---------- */
  const carrega = src => new Promise((ok, erro) => { const im = new Image(); im.decoding = "async"; im.onload = () => ok(im); im.onerror = erro; im.src = src; });
  function svgTaca() {
    const c = svgT.cloneNode(true);
    c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.setAttribute("width", "600"); c.setAttribute("height", "640");
    c.removeAttribute("style"); c.removeAttribute("class");
    c.querySelector("#jorro").remove(); c.querySelector(".respingo").remove(); c.querySelector(".varre").parentNode.remove();
    c.querySelectorAll(".bolhas circle").forEach(b => { b.removeAttribute("style"); b.setAttribute("fill", "rgba(255,240,210,.5)"); });
    c.querySelector("#liquido").setAttribute("transform", `translate(0 ${yAtual.toFixed(1)})`);
    c.querySelector("#brilhos").removeAttribute("transform");
    c.querySelector("#supLuz").setAttribute("cx", "300"); c.querySelector("#mesa").setAttribute("cx", "300");
    c.querySelector("#liqLado").removeAttribute("gradientTransform");
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c));
  }
  async function desenhaStory(h, comTaca) {
    const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d"), espaco = px => { if ("letterSpacing" in g) g.letterSpacing = px; };
    await Promise.all(["600 90px Cormorant", "italic 500 90px Cormorant", "500 40px Cormorant", "90px Allura"].map(f => document.fonts.load(f))).catch(() => {});
    // fundo: a parede de pedra na penumbra, a luz âmbar do emblema e a madeira escura embaixo
    g.fillStyle = "#140A05"; g.fillRect(0, 0, W, H);
    const pedra = await carrega("img/pedra-escura-m.webp").catch(() => null);
    if (pedra) { const s = Math.max(W / pedra.width, H / pedra.height); g.globalAlpha = .95; g.drawImage(pedra, (W - pedra.width * s) / 2, (H - pedra.height * s) / 2, pedra.width * s, pedra.height * s); g.globalAlpha = 1; }
    let rg = g.createRadialGradient(540, 820, 40, 540, 820, 760);
    rg.addColorStop(0, "rgba(255,190,100,.42)"); rg.addColorStop(.45, "rgba(233,150,60,.14)"); rg.addColorStop(1, "rgba(233,150,60,0)");
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    let lg = g.createLinearGradient(0, 1080, 0, H); lg.addColorStop(0, "rgba(20,10,5,0)"); lg.addColorStop(.35, "rgba(20,10,5,.92)"); lg.addColorStop(1, "#140A05");
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    lg = g.createLinearGradient(0, 0, 0, 420); lg.addColorStop(0, "rgba(20,10,5,.85)"); lg.addColorStop(1, "rgba(20,10,5,0)");
    g.fillStyle = lg; g.fillRect(0, 0, W, 420);
    // a marca, como no letreiro da fachada
    g.save(); g.translate(540 - 537 * .2 / 2, 236); g.scale(.2, .2); g.fillStyle = "#C0612F";
    document.querySelectorAll("#emb path").forEach(p => g.fill(new Path2D(p.getAttribute("d")))); g.restore();
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillStyle = "#F6C77B"; g.font = "86px Allura"; espaco("0px"); g.fillText("La", 540, 432);
    g.fillStyle = "#F7EBD6"; g.font = "600 92px Cormorant"; espaco("14px"); g.fillText("TAVERNA", 547, 508);
    // a taça servida, do jeito que está na tela
    if (comTaca) { const im = await carrega(svgTaca()).catch(() => null); if (im) g.drawImage(im, 540 - 300, 560, 600, 640); }
    // o brinde
    g.fillStyle = "#E9A64A"; g.font = "92px Allura"; espaco("0px"); g.fillText("minha noite é", 540, 1296);
    g.fillStyle = "#F1E5D1"; g.font = "italic 500 112px Cormorant"; g.fillText(h.nome, 540, 1398);
    g.fillStyle = "#E9A64A"; g.font = "600 28px Cormorant"; espaco("8px"); g.fillText("NA CARTA PRA ESSA NOITE", 544, 1478);
    g.fillStyle = "#E6D6BE"; g.font = "500 44px Cormorant"; espaco("0px"); g.fillText(h.itens.slice(0, 3).join("  ·  "), 540, 1540);
    g.fillStyle = "#CDB99B"; g.font = "500 34px Cormorant"; g.fillText("Loja 13 · Shopping Guaratiba · Prado-BA", 540, 1628);
    g.fillStyle = "#E9A64A"; g.font = "600 46px Cormorant"; g.fillText("@lataverna._", 540, 1690);
    return cv;
  }
  let storyBlob = null, storyUrl = "";
  async function abreStory() {
    const h = humorAtual; if (!h) return;
    const btn = $("#storyBtn"), rotulo = btn.lastChild, texto = rotulo.textContent;
    btn.disabled = true; rotulo.textContent = "Preparando o seu card...";
    let cv = await desenhaStory(h, true), dados;
    try { dados = cv.toDataURL("image/jpeg", .9); }
    catch (e) { cv = await desenhaStory(h, false); dados = cv.toDataURL("image/jpeg", .9); } // navegador que não deixa usar o SVG
    storyBlob = await new Promise(ok => cv.toBlob(ok, "image/jpeg", .9));
    if (storyUrl) URL.revokeObjectURL(storyUrl);
    storyUrl = URL.createObjectURL(storyBlob);
    $("#storyImg").src = dados; $("#storyBaixa").href = storyUrl;
    const arquivo = new File([storyBlob], "meu-brinde-la-taverna.jpg", { type: "image/jpeg" });
    $("#storyPartilha").hidden = !(navigator.canShare && navigator.canShare({ files: [arquivo] }));
    btn.disabled = false; rotulo.textContent = texto;
    $("#storyDlg").showModal();
  }
  $("#storyBtn").addEventListener("click", abreStory);
  $("#storyFecha").addEventListener("click", () => $("#storyDlg").close());
  $("#storyDlg").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  $("#storyPartilha").addEventListener("click", async () => {
    if (!storyBlob) return;
    const arquivo = new File([storyBlob], "meu-brinde-la-taverna.jpg", { type: "image/jpeg" });
    try { await navigator.share({ files: [arquivo], title: "Minha noite na La Taverna" }); } catch (e) { /* o cliente desistiu */ }
  });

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

  /* ---------- rolagem: topo, comanda, paralaxe leve, revelar ---------- */
  const topo = $("#topo"), comanda = $("#comanda"), noites = $(".noites");
  let raf = 0, yAntes = scrollY;
  function rolou() {
    raf = 0;
    const y = scrollY, H = innerHeight, dy = y - yAntes; yAntes = y;
    topo.classList.toggle("solido", y > H * .6);
    comanda.classList.toggle("mostra", y > H * .6);
    if (reduz) return;
    if (T.vis) T.av += limita(dy * .35, -40, 40); // rolar a página balança o drink
    const r = noites.getBoundingClientRect();
    if (r.top < H && r.bottom > 0) noites.style.setProperty("--p", ((r.top + r.height / 2 - H / 2) / H).toFixed(3));
  }
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(rolou); }, { passive: true });

  // o menu de cima e a comanda marcam a seção em que a pessoa está
  (() => {
    if (!("IntersectionObserver" in window)) return;
    const links = [...document.querySelectorAll(".menu a, .comanda a")];
    const marca = id => links.forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + id));
    const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) marca(e.target.id); }), { rootMargin: "-45% 0px -50% 0px" });
    ["inicio", "taca", "casa", "carta", "adega", "visite"].forEach(id => { const s = document.getElementById(id); if (s) io2.observe(s); });
  })();

  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -12% 0px" }) : null;
  document.querySelectorAll(".taca-visual,.taca-texto,.carta-papel,.adega-cab,.adega-palco,.adega-fotos,.noites-cit,.visite-texto,.volta-grande").forEach(el => {
    if (!io || reduz) return; el.classList.add("rv"); io.observe(el);
  });

  abas();
  status(); encher(0);
  setInterval(status, 15e3);
  requestAnimationFrame(() => { corpo.classList.remove("carregando"); corpo.classList.add("pronto"); rolou(); });
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("../sw.js").catch(() => {}));
})();
