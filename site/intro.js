/* Abertura do Shopping Guaratiba.
   O sol nasce na tela enquanto, por trás, o navegador já baixa e monta a varanda.
   A cortina só abre quando o essencial chegou (com um tempo mínimo para a animação
   e um teto para nunca prender ninguém num sinal fraco). */
(function () {
  "use strict";
  // aparelho ou conexão fraca (economia de dados, 2G ou menos de 2 GB de memória): fica sem o mascote 3D
  window.__mascoteOk = function () {
    var c = navigator.connection || {}, m = navigator.deviceMemory;
    return !(c.saveData || /2g/.test(c.effectiveType || "") || (m && m < 2));
  };
  var visto = false;
  try { visto = sessionStorage.getItem("gsIntro") === "1"; } catch (e) {}
  // a classe "intro-visto" é posta por um script curto no <head>, antes da primeira pintura

  var t0 = Date.now();
  var MIN = visto ? 500 : 2500;   // a animação completa leva ~2,5 s
  var MAX = visto ? 4000 : 7000;  // nunca segura mais que isso

  var ESSENCIAL = [
    "assets/marca/sol.webp", "assets/marca/palavra-creme.webp", 
    "assets/tex/telha.webp", "assets/tex/madeira.webp", "assets/tex/madeira-v.webp",
    "assets/tex/madeira-hd.webp", "assets/tex/madeira-hd-v.webp", "assets/tex/piso-cimento.webp",
    "assets/tex/reboco.webp", "assets/tex/reboco-verde.webp",
    "assets/coqueiro-copa-p.webp",   // as copas da frente têm mais de um tamanho: o "load" da página já espera por elas
    "assets/logos/sorriso.webp", "assets/logos/oral.webp", "assets/logos/grupo.webp", "assets/logos/wahid.webp",
    "assets/logos/estruturar.webp", "assets/logos/acaraje.webp", "assets/logos/salao-letreiro.webp", "assets/logos/levalava.webp"
  ];
  var total = ESSENCIAL.length + 2, feitos = 0, mostrado = 0, alvo = 0, fim = false;

  function conta() { feitos++; alvo = Math.min(1, feitos / total); }
  function img(src) {
    return new Promise(function (ok) {
      var i = new Image(); i.decoding = "async";
      i.onload = i.onerror = function () { conta(); ok(); };
      i.src = src;
    });
  }

  function inicia() {
    var intro = document.getElementById("intro");
    if (!intro) return;
    var barra = document.getElementById("introCarga"), pct = document.getElementById("introPct"), txt = document.getElementById("introTxt");

    var tarefas = ESSENCIAL.map(img);
    tarefas.push((document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(conta, conta));
    tarefas.push(new Promise(function (ok) {
      if (document.readyState === "complete") { conta(); ok(); }
      else addEventListener("load", function () { conta(); ok(); }, { once: true });
    }));
    var pronto = Promise.all(tarefas);

    // número que sobe suave, sem pular
    (function pinta() {
      if (fim) return;
      mostrado += (alvo - mostrado) * 0.12;
      if (alvo - mostrado < 0.004) mostrado = alvo;
      // enquanto espera o tempo mínimo, o número não chega a 100 antes da hora
      var tempo = Math.min(1, (Date.now() - t0) / MIN);
      var v = Math.min(mostrado, 0.15 + tempo * 0.85);
      barra.style.setProperty("--p", v.toFixed(3));
      pct.textContent = Math.round(v * 100) + "%";
      requestAnimationFrame(pinta);
    })();

    var espera = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
    Promise.race([
      Promise.all([pronto, espera(MIN)]),
      espera(MAX)
    ]).then(function () {
      alvo = 1; mostrado = 1;
      barra.style.setProperty("--p", "1"); pct.textContent = "100%";
      txt.textContent = "Bem-vindo";
      setTimeout(function () {
        fim = true;
        intro.classList.add("sai");
        try { sessionStorage.setItem("gsIntro", "1"); } catch (e) {}
        window.__introFim = true;
        dispatchEvent(new Event("intro:fim"));
        setTimeout(function () { intro.remove(); }, 1100);
      }, visto ? 120 : 300);
    });

    // o mascote 3D é o arquivo mais pesado: já começa a baixar enquanto o sol nasce
    pronto.then(function () {
      // o preguica.js usa este mesmo download (window.__glb), então o modelo não é baixado duas vezes
      if (!window.fetch || !window.__mascoteOk() || window.__glb) return;
      var puro = function () { return fetch("guaratibinha.glb?v=8").then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); }); };
      // o CDN não comprime .glb: o .bin é o mesmo modelo em gzip (gerado pelo build, ~25% menor), aberto aqui no navegador
      var p = !window.DecompressionStream ? puro() : fetch("guaratibinha.bin?v=8").then(function (r) {
        if (!r.ok) throw r.status;
        return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      }).catch(puro);
      p.catch(function () {});
      window.__glb = p;
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inicia, { once: true });
  else inicia();
})();
