// Guaratibinha, o mascote do shopping: uma preguiça em 3D que caminha devagar pela varanda,
// acena e conversa quando alguém toca nela, dança na praça dos eventos e cochila quando o shopping fecha.
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, SphereGeometry, PlaneGeometry, CanvasTexture,
  MeshBasicMaterial, MeshStandardMaterial, HemisphereLight, DirectionalLight, Color, Vector3, Box3, Quaternion,
  SRGBColorSpace, ACESFilmicToneMapping, PMREMGenerator, AnimationMixer, AnimationClip, LoopOnce, LoopRepeat, Raycaster
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const walk = document.getElementById("walk");
const track = document.getElementById("track");
const horaInput = document.getElementById("hora");
if (walk && track && horaInput) iniciar();

function iniciar() {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const leve = () => document.documentElement.classList.contains("leve");

  // ---------- elementos na varanda ----------
  const caixa = document.createElement("div");
  caixa.className = "preguica";
  caixa.setAttribute("role", "button");
  caixa.setAttribute("tabindex", "0");
  caixa.setAttribute("aria-label", "Guaratibinha, a preguiça mascote do shopping. Toque para ele falar com você.");
  const canvas = document.createElement("canvas");
  const balao = document.createElement("p");
  balao.className = "preguica-balao";
  balao.setAttribute("aria-live", "polite");
  const zzz = document.createElement("span");
  zzz.className = "preguica-zzz"; zzz.setAttribute("aria-hidden", "true"); zzz.textContent = "z z z";
  caixa.append(canvas, balao, zzz);
  track.appendChild(caixa);

  // ---------- cena 3D ----------
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: false });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new PerspectiveCamera(26, 1, 0.1, 20);
  cam.position.set(0, 1.0, 4.6); cam.lookAt(0, 0.8, 0);
  const ceu = new HemisphereLight(0xfff1dc, 0x6b5440, 1);
  const sol = new DirectionalLight(0xfff0d8, 2); sol.position.set(2.2, 3.2, 3.4);
  const contraluz = new DirectionalLight(0xbfe3ff, 1.5); contraluz.position.set(-3, 2, -2.5);
  scene.add(ceu, sol, contraluz);

  const raiz = new Group(); scene.add(raiz);

  // sombra macia no chão
  const cs = document.createElement("canvas"); cs.width = cs.height = 128;
  const cg = cs.getContext("2d"), rg = cg.createRadialGradient(64, 64, 4, 64, 64, 64);
  rg.addColorStop(0, "rgba(0,0,0,.45)"); rg.addColorStop(1, "rgba(0,0,0,0)"); cg.fillStyle = rg; cg.fillRect(0, 0, 128, 128);
  const sombra = new Mesh(new PlaneGeometry(1.1, 1.1), new MeshBasicMaterial({ map: new CanvasTexture(cs), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.scale.set(1, 0.6, 1); sombra.position.y = 0.004; raiz.add(sombra);

  // ---------- modelo e animações (esqueleto e movimentos do Mixamo) ----------
  const ALTURA = 1.45;
  let mixer = null, atual = null, material = null, pronto = false, fimDeAcao = false;
  const clipes = {}, palpebras = [];
  let braco = null, antebraco = null, mao = null, ladoBraco = -1, acenoIni = 0;
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  // usa o download que o intro.js já começou (window.__glb); se não houver ou falhar, baixa aqui mesmo
  const abre = (url, ok) => {
    const pre = window.__glb; window.__glb = pre || 1;
    if (pre && pre.then) pre.then(buf => loader.parse(buf, "", ok, () => loader.load(url, ok)), () => loader.load(url, ok));
    else loader.load(url, ok);
  };
  abre("guaratibinha.glb?v=7", g => {
    const boneco = g.scene;
    boneco.traverse(o => {
      if (!o.isMesh) return;
      const map = o.material.map; if (map) map.colorSpace = SRGBColorSpace;
      material = o.material = new MeshStandardMaterial({ map, roughness: 0.88, metalness: 0, envMapIntensity: 0.35 });
      o.frustumCulled = false;
    });
    // pés no chão, centralizado e com a mesma altura do personagem antigo
    boneco.updateMatrixWorld(true);
    const b3 = new Box3().setFromObject(boneco), tam = b3.getSize(new Vector3()), centro = b3.getCenter(new Vector3());
    const esc = ALTURA / tam.y;
    boneco.scale.multiplyScalar(esc);
    boneco.position.set(-centro.x * esc, -b3.min.y * esc, -centro.z * esc);
    raiz.add(boneco); boneco.updateMatrixWorld(true);

    // pálpebras presas ao osso da cabeça, para piscar e dormir de olhos fechados
    let malha = null, cabeca = null;
    boneco.traverse(o => {
      if (o.isSkinnedMesh) malha = o; if (/Head$/.test(o.name)) cabeca = o;
      if (/RightArm$/.test(o.name)) braco = o; if (/RightForeArm$/.test(o.name)) antebraco = o; if (/RightHand$/.test(o.name)) mao = o;
    });
    if (braco) { const p = braco.getWorldPosition(new Vector3()); ladoBraco = Math.sign(p.x) || -1; }
    if (malha && cabeca) {
      const ray = new Raycaster(), cor = new MeshStandardMaterial({ color: new Color("#3b2a1f"), roughness: 0.9 });
      for (const sx of [1, -1]) {
        const ex = 0.08 * sx * ALTURA, ey = 0.82 * ALTURA;
        ray.set(new Vector3(ex, ey, 2), new Vector3(0, 0, -1));
        const hit = ray.intersectObject(malha, false)[0];
        const pl = new Mesh(new SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), cor);
        pl.rotation.x = Math.PI / 2; pl.position.set(ex, ey, (hit ? hit.point.z : 0.36) - 0.004);
        pl.scale.set(0.05 * ALTURA, 0.013 * ALTURA, 0.042 * ALTURA); pl.visible = false;
        raiz.add(pl); cabeca.attach(pl); pl.userData.sy = pl.scale.y; palpebras.push(pl);
      }
    }

    mixer = new AnimationMixer(boneco);
    for (let c of g.animations) {
      // do "Start Walking" usamos só o trecho em que ele já está andando, repetido sem emenda
      if (c.name === "andar") c = cicloSemEmenda(c, 44, 85);
      // o quadril sobe e desce, mas não sai do lugar: quem anda pela varanda é o código
      for (const t of c.tracks) if (/Hips\.position$/.test(t.name)) {
        const v = t.values; for (let i = 3; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; }
      }
      clipes[c.name] = mixer.clipAction(c);
    }
    mixer.addEventListener("finished", () => { fimDeAcao = true; });
    tocar("andar", 0, false, ANDAR_TS);
    pronto = true;
  });


  // recorta o ciclo de passos (quadros a..b) com amostragem fixa e funde os últimos quadros no primeiro:
  // assim a volta do loop não dá o "tranco"
  function cicloSemEmenda(clip, a, b, fps = 30, funde = 8) {
    const n = b - a, tracks = [];
    for (const t of clip.tracks) {
      const tam = t.getValueSize(), it = t.createInterpolant(), tempos = new Float32Array(n + 1), vals = new Float32Array((n + 1) * tam);
      for (let i = 0; i <= n; i++) { tempos[i] = i / fps; vals.set(it.evaluate((a + i) / fps), i * tam); }
      for (let i = n - funde; i <= n; i++) {
        const w = (i - (n - funde)) / funde, k = w * w * (3 - 2 * w);
        let d = 0; if (tam === 4) for (let j = 0; j < 4; j++) d += vals[i * 4 + j] * vals[j];
        const sinal = tam === 4 && d < 0 ? -1 : 1;
        for (let j = 0; j < tam; j++) vals[i * tam + j] += (vals[j] * sinal - vals[i * tam + j]) * k;
        if (tam === 4) { let m = 0; for (let j = 0; j < 4; j++) m += vals[i * 4 + j] ** 2; m = Math.sqrt(m); for (let j = 0; j < 4; j++) vals[i * 4 + j] /= m; }
      }
      tracks.push(new t.constructor(t.name, tempos, vals));
    }
    return new AnimationClip(clip.name, n / fps, tracks);
  }

  // aceno feito em cima da pose parada: o braço sobe, a mão balança de um lado para o outro e desce
  const vA = new Vector3(), vB = new Vector3(), qA = new Quaternion(), qP = new Quaternion(), qR = new Quaternion(), ID = new Quaternion();
  function mirar(osso, filho, alvo, w) {
    osso.getWorldPosition(vA); filho.getWorldPosition(vB); vB.sub(vA).normalize();
    qR.setFromUnitVectors(vB, alvo); qA.slerpQuaternions(ID, qR, w);
    osso.getWorldQuaternion(qP); qA.multiply(qP);
    osso.parent.getWorldQuaternion(qR); osso.quaternion.copy(qR.invert().multiply(qA));
    osso.updateMatrixWorld(true);
  }
  const suaveP = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const DUR_ACENO = 3.3;
  let TORCAO = 1.57;
  function aceno(agora) {
    if (modo !== "acenar" || !braco || !antebraco || !mao) return;
    const t = (agora - acenoIni) / 1000;
    const w = suaveP(t / 0.7) * (1 - suaveP((t - (DUR_ACENO - 0.75)) / 0.75));
    if (w <= 0) return;
    raiz.updateMatrixWorld(true);
    const giro = raiz.quaternion, s = ladoBraco;
    vA.set(s * 0.55, 0.8, 0.28).normalize().applyQuaternion(giro);
    mirar(braco, antebraco, vA.clone(), w);
    const balanco = Math.sin(Math.max(0, t - 0.45) * Math.PI * 2 * 1.3) * 0.45 * suaveP((t - 0.35) / 0.4);
    vA.set(s * (0.1 + balanco), 1, 0.3).normalize().applyQuaternion(giro);
    mirar(antebraco, mao, vA.clone(), w);
    // gira o antebraço no próprio eixo para a palma da mão ficar virada para a frente
    antebraco.getWorldPosition(vA); mao.getWorldPosition(vB); vB.sub(vA).normalize();
    qR.setFromAxisAngle(vB, TORCAO * s * w); antebraco.getWorldQuaternion(qP); qA.copy(qR).multiply(qP);
    antebraco.parent.getWorldQuaternion(qR); antebraco.quaternion.copy(qR.invert().multiply(qA)); antebraco.updateMatrixWorld(true);
  }

  function tocar(nome, fade = 0.45, umaVez = false, vel = 1) {
    const a = clipes[nome]; if (!a) return 0;
    if (atual === a && !umaVez) { a.timeScale = vel; return a.getClip().duration / vel; }
    a.reset(); a.setLoop(umaVez ? LoopOnce : LoopRepeat, Infinity); a.clampWhenFinished = umaVez; a.timeScale = vel;
    a.play(); if (atual && atual !== a) atual.crossFadeTo(a, fade, false); else a.fadeIn(fade);
    atual = a; fimDeAcao = false;
    return a.getClip().duration / vel;
  }

  // ---------- estado ----------
  const FRASES = [
    "Oi! Eu sou o Guaratibinha, a preguiça da varanda. Aqui ninguém tem pressa.",
    "Devagar e sempre: uma loja de cada vez.",
    "Gostou dos óculos? Comprei na Guaratiba Beach.",
    "Se eu chegar no açaí até amanhã, tá ótimo.",
    "Sexta tem música ao vivo na praça. Eu vou dançar, viu?",
    "Arrasta o sol lá em cima: eu sei a hora certa de cochilar.",
  ];
  const VOLTA = ["Obrigado pela visita! Volte sempre, viu?", "E aí, gostou da loja? Tem mais logo ali.", "Achou o que procurava? Eu ainda tô chegando na próxima."];
  let toques = [], proximaPose = performance.now() + 50000;
  let voltaI = 0, cenaAntes = "varanda";
  const GESTOS = ["gesto1", "gesto2", "gesto3", "gesto4", "gesto6"];
  const DANCAS = ["danca1", "danca2", "danca3"];
  const ANDAR_TS = 0.8;              // caminhada em câmera lenta: é uma preguiça
  const VEL_PASSO = 0.52;             // quanto o pé de apoio recua por segundo (unidades da cena) na velocidade normal
  let fraseI = 0, balaoT = 0, gestoI = 0, dancaI = 0;
  let x = 0, dir = 1, posPronta = false, jaVista = false;
  let modo = "andar", modoAte = 0, dancouAqui = false, proximaOlhada = performance.now() + 30000, comentouPorDoSol = false;
  let difRot = 0, velRot = 0, ultimoGiro = performance.now();
  let ultimo = performance.now(), ultimoDesenho = 0, piscaEm = 2.5, olhaEm = 5, olhando = 0;

  const hora = () => parseFloat(horaInput.value) || 12;
  const dormindo = () => { const h = hora(); return h < 7 || h >= 23; };

  function falar() {
    if (dormindo()) {
      mostrarBalao("Aaah... Zzz... o Guaratibinha volta quando o shopping abrir.");
      if (pronto && modo === "dormir") { modo = "bocejoDormindo"; modoAte = performance.now() + Math.min(tocar("bocejo", 0.6, true, 0.9), 6) * 1000; }
      return;
    }
    const t = performance.now(); toques = toques.filter(x => t - x < 4000); toques.push(t);
    if (pronto && toques.length >= 3 && modo !== "dancar") {
      toques = []; mostrarBalao("Calma, calma! Eu sou uma preguiça, não dá pra correr tanto.");
      modo = "reagir"; difRot = 9; tocar("reagir", 0.35, true, 0.9); modoAte = t + 4200; return;
    }
    mostrarBalao(FRASES[fraseI++ % FRASES.length]);
    if (!pronto || modo === "dancar" || modo === "reagir" || modo === "pose") return;     // dançando, só fala
    if (modo === "acenar" || modo === "virando") return;
    // primeiro para e se vira para quem tocou; o aceno vem quando ele já estiver de frente
    modo = "virando"; tocar("parado", 0.35); modoAte = performance.now() + 1100; difRot = 9;
  }
  function mostrarBalao(t) {
    balao.textContent = t; caixa.classList.add("falando");
    clearTimeout(balaoT); balaoT = setTimeout(() => caixa.classList.remove("falando"), 3800);
  }
  caixa.addEventListener("click", e => { e.stopPropagation(); falar(); });
  caixa.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); falar(); } });

  // guia: a busca pede "me leva até lá" (app.js > guiarAte). Na ida ele anda junto com a câmera, um pouco à frente;
  // na chegada para ao lado da porta, vira, acena e apresenta a loja.
  let guiando = false;
  addEventListener("guaratibinha:guiar", e => {
    const d = e.detail || {};
    if (dormindo()) { if (d.fase === "chegou") mostrarBalao("Zzz... essa loja é logo ali. Amanhã cedo eu te levo."); return; }
    jaVista = true; proximaOlhada = proximaPose = performance.now() + 30000;
    if (d.fase === "ida") {
      guiando = true; dir = 1;
      if (pronto && modo !== "dancar") { modo = "andar"; tocar("andar", 0.3, false, ANDAR_TS * 2.2); }
      mostrarBalao(d.frase || "Bora! Me segue.");
      return;
    }
    guiando = false;
    if (typeof d.x === "number") x = d.x;
    if (pronto) { modo = "virando"; tocar("parado", 0.35); modoAte = performance.now() + 1100; difRot = 9; }
    mostrarBalao(d.frase || "Chegamos!");
  });

  function medir() {
    const tam = caixa.offsetWidth;
    const dpr = Math.min(devicePixelRatio || 1, leve() ? 1.5 : 2);
    renderer.setPixelRatio(dpr); renderer.setSize(tam, tam, false);
    if (!posPronta) {
      const ent = document.getElementById("inicio");
      x = ent ? ent.offsetLeft + ent.offsetWidth + Math.min(innerWidth, 520) * 0.42 : innerWidth * 1.4;
      posPronta = true;
    }
  }
  addEventListener("resize", medir); medir();

  // a luz acompanha o sol do site: clara de dia, dourada no fim da tarde, quente e baixa à noite
  const cDia = new Color(0xfff4e6), cTarde = new Color(0xffc68a), cNoite = new Color(0xffb36b), tmp = new Color();
  function luzDoDia() {
    const h = hora();
    const dia = Math.max(0, Math.min(1, Math.min((h - 5.5) / 2, (19 - h) / 2)));
    const tarde = Math.max(0, 1 - Math.abs(h - 17.5) / 1.6);
    tmp.copy(cNoite).lerp(cDia, dia).lerp(cTarde, tarde * 0.7);
    sol.color.copy(tmp); ceu.color.copy(tmp);
    ceu.groundColor.set(dia > 0.3 ? 0x6b5440 : 0x3a2a22);
    sol.intensity = 0.7 + dia * 1.7; ceu.intensity = 0.45 + dia * 0.75;
    contraluz.color.set(dia > 0.3 ? 0xbfe3ff : 0xffcf8a); contraluz.intensity = 1.1 + (1 - dia) * 0.9;
    sol.position.set(dia > 0.3 ? 2.2 : 1.2, dia > 0.3 ? 3.2 : 1.6, 3.4);
    renderer.toneMappingExposure = 0.8 + dia * 0.25;
    if (material) material.envMapIntensity = 0.2 + dia * 0.2;
  }

  // o palco da sexta: em cima do tablado ele sobe um degrau e, no meio, dança
  const tablado = document.getElementById("psTablado");
  let tabL = 0, tabR = 0, tabH = 0, tabT = 0, subida = 0;
  const mede = () => {
    if (!tablado) return;
    const r = tablado.getBoundingClientRect(), t = track.getBoundingClientRect();
    tabL = r.left - t.left; tabR = r.right - t.left; tabH = r.height * 0.82;
  };
  const sobreTablado = () => tablado && x > tabL + 10 && x < tabR - 10;
  // perto do poste de placas, no fim da varanda, ele dança
  const praca = document.getElementById("praca");
  const naPraca = () => tablado ? (x > tabL + (tabR - tabL) * 0.3 && x < tabR - (tabR - tabL) * 0.3)
    : !!praca && x > praca.offsetLeft + 30 && x < praca.offsetLeft + praca.offsetWidth - 30;

  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora;
    if (!pronto) return;
    const cena = document.documentElement.dataset.cena || "varanda", naVaranda = cena === "varanda";
    // voltou de uma loja: ele aparece por perto e agradece com uma reverência
    if (naVaranda && (cenaAntes === "saindo" || cenaAntes === "loja") && !dormindo() && !reduz) {
      x = walk.scrollLeft + Math.min(innerWidth, 900) * 0.72; jaVista = true;
      modo = "reverencia"; modoAte = agora + Math.min(tocar("reverencia", 0.4, true, 0.85), 4) * 1000;
      mostrarBalao(VOLTA[voltaI++ % VOLTA.length]);
    }
    cenaAntes = cena;
    const dorme = dormindo();

    // decide o que o Guaratibinha está fazendo
    if (dorme && modo !== "dormir" && modo !== "bocejoDormindo") { modo = "dormir"; tocar("deitar", 0.9, true, 0.8); }
    else if (!dorme && (modo === "dormir" || modo === "bocejoDormindo")) {
      // o shopping abriu: acorda bocejando e se espreguiçando
      modo = "bocejo"; modoAte = agora + Math.min(tocar("bocejo", 0.8, true, 0.9), 7) * 1000;
    }
    if (modo === "bocejoDormindo" && (fimDeAcao || agora > modoAte)) { modo = "dormir"; tocar("deitar", 0.9, true, 0.8); }
    if ((modo === "bocejo" || modo === "olhar" || modo === "reverencia" || modo === "reagir" || modo === "pose") && (fimDeAcao || agora > modoAte)) { modo = "andar"; tocar("andar", 0.6, false, ANDAR_TS); proximaOlhada = agora + 25000 + Math.random() * 20000; }
    // de vez em quando para e olha em volta; no pôr do sol, comenta a vista
    if (modo === "andar" && !reduz && jaVista && agora > proximaOlhada && !caixa.classList.contains("falando")) {
      modo = "olhar"; modoAte = agora + Math.min(tocar("olhar", 0.6, true, 0.8), 7) * 1000;
      const h = hora();
      if (h >= 17 && h < 18.6 && !comentouPorDoSol) { comentouPorDoSol = true; mostrarBalao("Que pôr do sol, hein? Guaratiba caprichou hoje."); }
    }
    if (hora() < 17 || hora() >= 18.6) comentouPorDoSol = false;
    if (modo === "andar" && !reduz && jaVista && agora > proximaPose && !caixa.classList.contains("falando")) {
      modo = "pose"; difRot = 9; tocar("pose", 0.6); modoAte = agora + 3600; proximaPose = agora + 60000 + Math.random() * 40000;
      mostrarBalao(["Opa, tira uma foto! Pega meu lado bom.", "Pose de quem chegou na praia agora.", "Marca o Guaratibinha no story, viu?"][Math.floor(Math.random() * 3)]);
    }
    if (modo === "virando" && (Math.abs(difRot) < 0.12 || agora > modoAte)) { modo = "acenar"; acenoIni = agora; }
    if (modo === "acenar" && agora - acenoIni > DUR_ACENO * 1000) {
      modo = "gesto"; const d = tocar(GESTOS[gestoI++ % GESTOS.length], 0.35, true); modoAte = agora + Math.min(d, 2.6) * 1000;
    }
    if (modo === "gesto" && (fimDeAcao || agora > modoAte)) { modo = "andar"; tocar("andar", 0.5, false, ANDAR_TS); }
    if (modo === "dancar" && agora > modoAte) { modo = "andar"; tocar("andar", 0.6, false, ANDAR_TS); }
    if (modo === "andar" && !reduz && jaVista && naPraca() && !dancouAqui) {
      modo = "dancar"; dancouAqui = true;
      if (!caixa.classList.contains("falando")) mostrarBalao(["Ensaiando pra sexta. Que tal o passinho?", "Sexta tem música ao vivo aqui. Bora?", "Daqui pra frente só areia. Bora dançar?"][dancaI % 3]);
      const d = tocar(DANCAS[dancaI++ % DANCAS.length], 0.6); modoAte = agora + Math.min(d, 14) * 1000;
    }
    if (!naPraca()) dancouAqui = false;
    if (reduz && modo === "andar") tocar("parado", 0.5);

    // anda pela varanda na mesma velocidade dos passos (sem o pé escorregar)
    if (modo === "andar" && !reduz && jaVista) {
      const pxPorUnidade = caixa.offsetHeight / (2 * 4.6 * Math.tan(13 * Math.PI / 180));
      x += dir * pxPorUnidade * VEL_PASSO * ANDAR_TS * dt;
      const fim = track.scrollWidth - caixa.offsetWidth * 0.6, ini = caixa.offsetWidth * 0.4;
      if (x > fim) { x = fim; dir = -1; } else if (x < ini) { x = ini; dir = 1; }
    }
    if (guiando) { x = walk.scrollLeft + Math.min(innerWidth, 900) * 0.34; dir = 1; }
    if (agora - tabT > 1000) { tabT = agora; mede(); }
    const alvoY = !dorme && sobreTablado() ? tabH : 0;
    subida += (alvoY - subida) * Math.min(1, dt * 9);
    caixa.style.transform = `translate(${(x - caixa.offsetWidth / 2).toFixed(1)}px,${(-subida).toFixed(1)}px)`;
    caixa.classList.toggle("dormindo", dorme);

    // só desenha quando aparece na tela e ninguém está dentro de uma loja
    const r = caixa.getBoundingClientRect();
    const visivel = naVaranda && !document.hidden && r.right > -20 && r.left < innerWidth + 20;
    if (visivel && r.left > 0 && r.right < innerWidth) jaVista = true;
    const intervalo = leve() ? 1000 / 24 : 1000 / 30;
    if (!visivel || agora - ultimoDesenho < intervalo) { mixer.update(dt); return; }
    ultimoDesenho = agora;
    mixer.update(dt);
    luzDoDia();

    // vira de 3/4 para andar e de frente para falar, dançar e dormir
    const deFrente = modo !== "andar";
    olhaEm -= dt; if (olhaEm < 0) { olhando = Math.min(1, olhando + dt * 2); if (olhaEm < -1.8) olhaEm = 6 + Math.random() * 5; } else olhando = Math.max(0, olhando - dt * 2);
    const alvoRot = modo === "dormir" || modo === "bocejoDormindo" ? (modo === "dormir" ? 1.45 : 0.15) : deFrente ? 0.15 : dir * (1.05 - olhando * 0.5);
    let dif = alvoRot - raiz.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); difRot = dif;
    // giro com mola amortecida: começa devagar, acelera e assenta sem tranco
    const passoR = Math.min(0.05, (agora - ultimoGiro) / 1000); ultimoGiro = agora;
    velRot += (dif * 38 - velRot * 12.3) * passoR; raiz.rotation.y += velRot * passoR;

    // pisca de vez em quando; dormindo, olhos fechados
    piscaEm -= dt;
    let fechado = 0;
    if (piscaEm < 0) { fechado = Math.max(0, 1 - Math.abs(piscaEm + 0.08) / 0.08); if (piscaEm < -0.16) piscaEm = 3 + Math.random() * 2.5; }
    if (modo === "dormir") fechado = 1;
    for (const p of palpebras) { p.visible = fechado > 0.05; p.scale.y = p.userData.sy * Math.max(0.1, fechado); }

    aceno(agora);
    renderer.render(scene, cam);
  }
  requestAnimationFrame(quadro);
}
