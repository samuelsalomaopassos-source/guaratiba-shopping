// Fim da varanda em 3D: você sai para a praia, o tempo corre até sexta à noite olhando o mar,
// e a câmera sobe para mostrar o Guaratiba Shopping inteiro, com a praça, a rua e o mar.
// O céu é o mesmo do site (canvas de trás); esta cena é transparente acima do horizonte.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const LOJAS = window.GS_LOJAS || [];
if (LOJAS.length && document.getElementById("praca")) iniciarPraia();

function iniciarPraia() {
  const cel = innerWidth < 700;
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.id = "cena3d"; canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const pinos = document.createElement("div");
  pinos.className = "cena-pinos"; pinos.setAttribute("aria-hidden", "true");
  document.body.appendChild(pinos);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, cel ? 1.6 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfe6f2, 380, 2600);
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.4, 9000);

  // ---------- texturas ----------
  const tl = new THREE.TextureLoader();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (url, rx = 1, ry = 1, cor = true) => {
    const t = tl.load(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = aniso;
    if (cor) t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const canvasTex = (w, h, desenha, rx = 1, ry = 1) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; desenha(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
  };
  const ruido = (g, w, h, n, a, cores) => { for (let i = 0; i < n; i++) { g.fillStyle = cores[i % cores.length]; g.globalAlpha = a * Math.random(); g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } g.globalAlpha = 1; };

  // ---------- materiais ----------
  const N = LOJAS.filter(l => l.slug !== "sorriso-baiano").length;
  const LJ = 5, L = N * LJ;                // cada loja tem 5 m de frente
  const EAVE = 2.0, H_PAR = 4.4;           // beiral da varanda e altura da parede
  const mParede = new THREE.MeshStandardMaterial({ map: tex("assets/tex/reboco.webp", L / 6, 1), color: 0xf1e7d4, roughness: .92 });
  const mTelha = new THREE.MeshStandardMaterial({ map: tex("assets/tex/telha.webp", L / 7, 2.2), bumpMap: tex("assets/tex/telha.webp", L / 7, 2.2, false), bumpScale: 1.2, color: 0xd9896a, roughness: .78 });
  const mMadeira = new THREE.MeshStandardMaterial({ map: tex("assets/tex/madeira-hd-v.webp", 1, 1), color: 0x9a6b44, roughness: .7 });
  const mMadeiraH = new THREE.MeshStandardMaterial({ map: tex("assets/tex/madeira-hd.webp", 4, 1), color: 0xb9895a, roughness: .72 });
  const mPiso = new THREE.MeshStandardMaterial({ map: tex("assets/tex/piso-cimento.webp", L / 4, 1), color: 0xd8d2c6, roughness: .85 });
  const mVidro = new THREE.MeshStandardMaterial({ color: 0x1d2830, roughness: .15, metalness: .5, emissive: 0xffc98a, emissiveIntensity: 0 });

  // ---------- chão: grama, jardim, estacionamento, rua ----------
  const Z_JARDIM = EAVE + 0.4, Z_ESTAC = 6, Z_RUA = 27, Z_CALC = 34, Z_AREIA = 36, Z_MAR = 58;
  const X0 = -1600, X1 = L + 1600;
  const plano = (w, d, mat, x, z, y = 0, sombra = true) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z);
    m.receiveShadow = sombra; scene.add(m); return m;
  };
  const texGrama = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#5f7c45"; g.fillRect(0, 0, w, h); ruido(g, w, h, 9000, .5, ["#4c6a37", "#7b9656", "#6a8a4a", "#3e5a2e"]); }, (X1 - X0) / 6, 1500 / 6);
  plano(X1 - X0, 1500, new THREE.MeshStandardMaterial({ map: texGrama, roughness: 1 }), (X0 + X1) / 2, -750, -0.02);
  plano(X1 - X0, Z_ESTAC - Z_JARDIM, new THREE.MeshStandardMaterial({ map: texGrama, roughness: 1 }), (X0 + X1) / 2, (Z_JARDIM + Z_ESTAC) / 2, 0);
  // estacionamento com vagas pintadas
  const texEstac = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = "#4b4f54"; g.fillRect(0, 0, w, h); ruido(g, w, h, 26000, .35, ["#3c4045", "#5c6066", "#6b6f74"]);
    g.strokeStyle = "rgba(240,236,224,.85)"; g.lineWidth = 3;
    for (let x = 0; x <= w; x += w / 12) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, h * .36); g.moveTo(x, h * .64); g.lineTo(x, h - 6); g.stroke(); }
    g.beginPath(); g.moveTo(0, h * .36); g.lineTo(w, h * .36); g.moveTo(0, h * .64); g.lineTo(w, h * .64); g.stroke();
  }, (X1 - X0) / 30, 1);
  plano(X1 - X0, Z_RUA - Z_ESTAC, new THREE.MeshStandardMaterial({ map: texEstac, roughness: .95 }), (X0 + X1) / 2, (Z_ESTAC + Z_RUA) / 2, 0.01);
  // meio-fio do jardim
  const meioFio = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, .18, .3), new THREE.MeshStandardMaterial({ color: 0xcfc8ba, roughness: .9 }));
  meioFio.position.set((X0 + X1) / 2, .09, Z_ESTAC); meioFio.receiveShadow = true; scene.add(meioFio);
  // rua com faixa amarela e o nome pintado
  const texRua = canvasTex(2048, 256, (g, w, h) => {
    g.fillStyle = "#2c3034"; g.fillRect(0, 0, w, h); ruido(g, w, h, 40000, .3, ["#1f2226", "#3a3e43"]);
    g.fillStyle = "rgba(240,236,224,.8)"; g.fillRect(0, 10, w, 5); g.fillRect(0, h - 15, w, 5);
    g.fillStyle = "#e8c44c"; for (let x = 0; x < w; x += 120) g.fillRect(x, h / 2 - 4, 70, 8);
  }, (X1 - X0) / 120, 1);
  plano(X1 - X0, Z_CALC - Z_RUA, new THREE.MeshStandardMaterial({ map: texRua, roughness: .9 }), (X0 + X1) / 2, (Z_RUA + Z_CALC) / 2, 0.01);
  const texNomeRua = canvasTex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(240,236,224,.85)"; g.font = "700 86px Jost, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.letterSpacing = "18px"; g.fillText("AV. ITÁLIA", w / 2, h / 2 + 4); });
  texNomeRua.wrapS = texNomeRua.wrapT = THREE.ClampToEdgeWrapping; texNomeRua.repeat.set(1, 1);
  plano(26, 3.2, new THREE.MeshBasicMaterial({ map: texNomeRua, transparent: true, depthWrite: false }), L * .3, Z_RUA + 1.9, 0.03, false);
  plano(X1 - X0, Z_AREIA - Z_CALC, new THREE.MeshStandardMaterial({ map: tex("assets/tex/piso-cimento.webp", (X1 - X0) / 6, 1), color: 0xcfc6b5, roughness: .9 }), (X0 + X1) / 2, (Z_CALC + Z_AREIA) / 2, 0.02);

  // ---------- areia e mar (shaders próprios) ----------
  const comum = {
    uTempo: { value: 0 }, uSol: { value: new THREE.Vector3(0, .4, 1).normalize() }, uSolCor: { value: new THREE.Color(1, .95, .85) },
    uLua: { value: new THREE.Vector3(-.3, .5, 1).normalize() }, uNoite: { value: 0 },
    uZenite: { value: new THREE.Color(0x5ea8d8) }, uHorizonte: { value: new THREE.Color(0xcfe6f2) },
    uCam: { value: new THREE.Vector3() }, uMarZ: { value: Z_MAR }, uLuzDia: { value: 1 }
  };
  const glslRuido = `
    float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
      return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y); }
    float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
    // a água sobe e desce na areia
    float lavagem(float x, float t){ return 2.6*sin(t*.55 + x*.045) + 1.2*sin(t*.9 + x*.11 + 1.3) + .6*sin(t*1.7 + x*.23); }
  `;
  const areia = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z_MAR - Z_AREIA + 3, 1, 1), new THREE.ShaderMaterial({
    uniforms: comum,
    vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uTempo,uNoite,uMarZ,uLuzDia; uniform vec3 uSol,uSolCor,uLua; varying vec3 vP; ${glslRuido}
      void main(){
        float g = fbm(vP.xz*3.1), gr = h21(floor(vP.xz*40.));
        vec3 seca = mix(vec3(.86,.76,.56), vec3(.93,.85,.66), g) * (.93+.07*gr);
        float ondas = fbm(vP.xz*vec2(.06,.6));
        seca *= .94 + .08*smoothstep(.35,.65,ondas);
        float linha = uMarZ - 6. + lavagem(vP.x, uTempo);
        float molhada = smoothstep(linha-9., linha-1.5, vP.z);
        vec3 c = mix(seca, vec3(.52,.44,.31)*(.95+.1*g), molhada*.85);
        float espuma = smoothstep(.6,0.,abs(vP.z-linha+.2)) * (.55+.45*vn(vP.xz*vec2(.8,3.)+uTempo*.4));
        c = mix(c, vec3(.97), espuma*.9*step(vP.z, linha+.4));
        vec3 n = vec3(0,1,0);
        float sol = max(dot(n,uSol),0.)*uLuzDia, lua = max(dot(n,uLua),0.)*uNoite;
        vec3 luz = vec3(.42,.44,.5)*(1.-uNoite) + vec3(.2,.23,.34)*uNoite + uSolCor*sol*1.1 + vec3(.3,.36,.5)*lua*.8;
        gl_FragColor = vec4(c*luz, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  areia.rotation.x = -Math.PI / 2; areia.position.set((X0 + X1) / 2, 0.015, (Z_AREIA + Z_MAR + 3) / 2); scene.add(areia);

  // o mar: ondas de Gerstner no vértice, ondulação fina no pixel, céu refletido, brilho do sol/lua e espuma
  const SEG = cel ? 180 : 300;
  const marGeo = new THREE.PlaneGeometry(1, 1, SEG, SEG);
  // densidade maior perto da praia: os vértices se espalham em progressão
  const pos = marGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + .5, v = pos.getY(i) + .5;
    const z = Z_MAR - 7 + Math.pow(v, 2.4) * 2600;
    const x = (u - .5) * (2 * 1700) + (L / 2);
    pos.setXYZ(i, x, 0, z);
  }
  marGeo.computeBoundingSphere();
  const mar = new THREE.Mesh(marGeo, new THREE.ShaderMaterial({
    uniforms: comum, transparent: false, side: THREE.DoubleSide,
    vertexShader: `uniform float uTempo, uMarZ; varying vec3 vP; varying vec3 vN; varying float vCrista;
      vec3 gerstner(vec4 w, vec2 p, inout vec3 tg, inout vec3 bn){
        float k = 6.28318/w.w, c = sqrt(9.8/k), a = w.z/k; vec2 d = normalize(w.xy);
        float f = k*(dot(d,p) - c*uTempo);
        tg += vec3(-d.x*d.x*w.z*sin(f), d.x*w.z*cos(f), -d.x*d.y*w.z*sin(f));
        bn += vec3(-d.x*d.y*w.z*sin(f), d.y*w.z*cos(f), -d.y*d.y*w.z*sin(f));
        return vec3(d.x*a*cos(f), a*sin(f), d.y*a*cos(f));
      }
      void main(){
        vec3 p = position; vec2 xz = p.xz;
        float perto = smoothstep(uMarZ-9., uMarZ+22., p.z) * (1. - smoothstep(220., 520., p.z - uMarZ));   // ondas nascem fora da arrebentação e somem longe (sem serrilhar)
        vec3 tg = vec3(1,0,0), bn = vec3(0,0,1), d = vec3(0);
        d += gerstner(vec4(.15,-1., .16, 34.), xz, tg, bn);
        d += gerstner(vec4(-.35,-1., .12, 19.), xz, tg, bn);
        d += gerstner(vec4(.6,-1., .09, 11.), xz, tg, bn);
        d += gerstner(vec4(-.1,-1., .08, 6.5), xz, tg, bn);
        p += d*perto;
        vN = normalize(mix(vec3(0,1,0), normalize(cross(bn,tg)), perto));
        vCrista = d.y*perto;
        vec4 w = modelMatrix*vec4(p,1.); vP = w.xyz;
        gl_Position = projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: `uniform float uTempo,uNoite,uMarZ,uLuzDia; uniform vec3 uSol,uSolCor,uLua,uZenite,uHorizonte,uCam; varying vec3 vP; varying vec3 vN; varying float vCrista; ${glslRuido}
      vec3 ceu(vec3 r){ float t = clamp(r.y*2.2,0.,1.); return mix(uHorizonte, uZenite, pow(t,.6)); }
      void main(){
        vec3 V = normalize(uCam - vP); float dist = length(uCam - vP);
        // ondulação fina (some com a distância para não serrilhar)
        float fino = exp(-dist*.004);
        vec2 q = vP.xz*.35 + vec2(uTempo*.18, -uTempo*.32);
        float e = .02; float n0 = fbm(q), nx = fbm(q+vec2(e,0)), nz = fbm(q+vec2(0,e));
        vec2 q2 = vP.xz*1.4 + vec2(-uTempo*.5, -uTempo*.7);
        float m0 = vn(q2), mx = vn(q2+vec2(e,0)), mz = vn(q2+vec2(0,e));
        vec3 N = normalize(vN + vec3((n0-nx)*7.+(m0-mx)*3., 0., (n0-nz)*7.+(m0-mz)*3.)*fino*.55);
        float fres = .02 + .98*pow(1. - max(dot(N,V),0.), 5.);
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        vec3 refl = ceu(R);
        // cor do corpo d'água: turquesa no raso, azul fundo longe
        float raso = exp(-(vP.z-uMarZ)/22.);
        vec3 fundo = mix(vec3(.012,.09,.2), vec3(.02,.26,.34), raso);
        fundo = mix(fundo, vec3(.07,.42,.42), raso*raso*.7);
        float luzD = (1.-uNoite)*.85 + .08;
        float sss = pow(max(vCrista,0.)*.9, 1.5)*(1.-uNoite);
        vec3 corpo = (fundo*luzD + vec3(.1,.55,.5)*sss*.6) * mix(vec3(1.), vec3(.45,.6,1.3), uNoite);
        vec3 c = mix(corpo, refl*mix(.82,.5,uNoite), clamp(fres,0.,1.));
        // sol e lua no mar: um reflexo firme e o brilho picotado em volta
        float s = max(dot(R, uSol), 0.);
        c += uSolCor*(pow(s, 700.)*14. + pow(s, 90.)*.9)*uLuzDia;
        float l = max(dot(R, uLua), 0.);
        c += vec3(.75,.82,1.)*(pow(l, 900.)*7. + pow(l, 160.)*.35)*uNoite;
        // espuma: nas cristas e na arrebentação
        float linha = uMarZ - 6. + lavagem(vP.x, uTempo);
        float dz = vP.z - linha; float arrebenta = smoothstep(4.5, 0., dz) * smoothstep(-.6, .2, dz) * (.55 + .45*sin(dz*2.2 - uTempo*1.6 + vn(vP.xz*.3)*4.));
        float textura = vn(vP.xz*vec2(.5,2.2) + vec2(0., uTempo*.6)) * vn(vP.xz*1.3 - uTempo*.2);
        float espuma = clamp(arrebenta*(.25+textura*1.2) + smoothstep(.75,1.05,vCrista)*textura*.55, 0., 1.);
        c = mix(c, vec3(.96,.98,1.)*(luzD+.08), espuma*.85);
        // horizonte: a água vira céu lá longe
        float nevoa = 1. - exp(-pow(dist*.0021, 1.35));
        c = mix(c, uHorizonte, clamp(nevoa,0.,1.));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  mar.frustumCulled = false; scene.add(mar);

  // ---------- o prédio ----------
  const grupoLojas = new THREE.Group(); scene.add(grupoLojas);
  const add = (geo, mat, x, y, z, sombra = true, g = grupoLojas) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(L, H_PAR, 10), mParede, L / 2, H_PAR / 2, -5);
  add(new THREE.BoxGeometry(L, .16, EAVE + .3), mPiso, L / 2, .08, EAVE / 2 - .1, false);
  // telhado de duas águas, com a água da frente cobrindo a varanda
  const ZC = -4.2, YC = 7.6, ZF = EAVE + .25, YF = H_PAR + .05, ZT = -10.8, YT = H_PAR + .1;
  const agua = (z1, y1, z2, y2) => {
    const comp = Math.hypot(z2 - z1, y2 - y1), ang = Math.atan2(y2 - y1, z2 - z1);
    const g = new THREE.BoxGeometry(L + 1.2, .22, comp);
    const m = add(g, mTelha, L / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    m.rotation.x = -ang; return m;
  };
  agua(ZC, YC, ZF, YF); agua(ZT, YT, ZC, YC);
  // oitões
  const oitao = new THREE.BufferGeometry();
  oitao.setAttribute("position", new THREE.Float32BufferAttribute([0, H_PAR, -10, 0, H_PAR, 0, 0, YC - .1, ZC], 3)); oitao.computeVertexNormals();
  const mOitao = new THREE.MeshStandardMaterial({ color: 0xeadfca, roughness: .9, side: THREE.DoubleSide });
  add(oitao, mOitao, 0, 0, 0); add(oitao, mOitao, L, 0, 0);
  // testeira de madeira no beiral e colunas de madeira (troncos, como no shopping de verdade)
  add(new THREE.BoxGeometry(L + 1.2, .35, .18), mMadeira, L / 2, H_PAR - .1, ZF);
  const colGeo = new THREE.CylinderGeometry(.17, .2, H_PAR, 12);
  for (let x = 0; x <= L + .01; x += LJ * 2) add(colGeo, mMadeira, x, H_PAR / 2, EAVE - .15);
  // fachadas das lojas: vitrine e placa com a logo de cada uma
  const lojas = LOJAS.filter(l => l.slug !== "sorriso-baiano");
  const alvosClique = [];
  const placaTex = (l) => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 192;
    const g = c.getContext("2d"); g.fillStyle = l.cor || "#fff"; g.fillRect(0, 0, 512, 192);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    const img = new Image(); img.decoding = "async";
    img.onload = () => { const s = Math.min(440 / img.width, 150 / img.height); const w = img.width * s, h = img.height * s; g.drawImage(img, (512 - w) / 2, (192 - h) / 2, w, h); t.needsUpdate = true; };
    img.src = `assets/logos/${l.logo}.webp`; return t;
  };
  const mPlacaMoldura = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: .8 });
  const mPlacas = [];
  lojas.forEach((l, i) => {
    const x = LJ * i + LJ / 2;
    const vidro = add(new THREE.PlaneGeometry(3.4, 2.1), mVidro, x, 1.15, .02, false); vidro.userData.slug = l.slug; alvosClique.push(vidro);
    add(new THREE.BoxGeometry(3.6, .1, .08), mPlacaMoldura, x, 2.24, .04, false);
    add(new THREE.BoxGeometry(4.0, 1.24, .1), mPlacaMoldura, x, 2.95, .05, false);
    const mp = new THREE.MeshStandardMaterial({ map: placaTex(l), roughness: .6, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 });
    mp.emissiveMap = mp.map; mPlacas.push(mp);
    const placa = add(new THREE.PlaneGeometry(3.8, 1.06), mp, x, 2.95, .105, false); placa.userData.slug = l.slug; alvosClique.push(placa);
    if (i) add(new THREE.BoxGeometry(.12, H_PAR - .2, .12), mMadeira, LJ * i, (H_PAR - .2) / 2, .06, false);
  });

  // ---------- Sorriso Baiano: a casa grande separada, no começo ----------
  const sor = LOJAS.find(l => l.slug === "sorriso-baiano");
  if (sor) {
    const g = new THREE.Group(); g.position.set(-14, 0, 0); scene.add(g);
    const W = 15, D = 12, HP = 5;
    const mParedeS = new THREE.MeshStandardMaterial({ map: tex("assets/tex/madeira-hd.webp", 3, 1.4), color: 0xc9a476, roughness: .75 });
    add(new THREE.BoxGeometry(W, HP, D), mParedeS, 0, HP / 2, -D / 2 + 1.5, true, g);
    add(new THREE.BoxGeometry(W + 2, .2, 3.5), mMadeiraH, 0, .1, 2.6, false, g);
    // telhado com a cumeeira de frente (oitão virado pra rua)
    const ang = Math.atan2(4, W / 2 + 1);
    const comp = Math.hypot(W / 2 + 1.2, 4);
    const tS = new THREE.MeshStandardMaterial({ map: tex("assets/tex/telha.webp", 3, 3.4), bumpMap: tex("assets/tex/telha.webp", 3, 3.4, false), bumpScale: 1.2, color: 0xd38a68, roughness: .78 });
    const a1 = add(new THREE.BoxGeometry(comp, .24, D + 4.6), tS, -comp / 2 * Math.cos(ang) + .05, HP + 2, -D / 2 + 1.5 + 1.2, true, g); a1.rotation.z = ang;
    const a2 = add(new THREE.BoxGeometry(comp, .24, D + 4.6), tS, comp / 2 * Math.cos(ang) - .05, HP + 2, -D / 2 + 1.5 + 1.2, true, g); a2.rotation.z = -ang;
    const fr = new THREE.BufferGeometry();
    fr.setAttribute("position", new THREE.Float32BufferAttribute([-W / 2, HP, 0, W / 2, HP, 0, 0, HP + 4, 0], 3)); fr.computeVertexNormals();
    add(fr, new THREE.MeshStandardMaterial({ color: 0xf6ecd6, roughness: .85, side: THREE.DoubleSide }), 0, 0, 1.52, false, g);
    const sp = new THREE.MeshStandardMaterial({ map: placaTex({ ...sor, cor: "#ffffff" }), roughness: .5, emissive: 0xffffff, emissiveIntensity: 0 });
    sp.emissiveMap = sp.map; mPlacas.push(sp);
    const ps = add(new THREE.CircleGeometry(1.5, 40), sp, 0, HP + 1.4, 1.56, false, g); ps.userData.slug = sor.slug; alvosClique.push(ps);
    const vs = add(new THREE.PlaneGeometry(W - 3, 2.8), mVidro, 0, 1.55, 1.53, false, g); vs.userData.slug = sor.slug; alvosClique.push(vs);
    for (const x of [-W / 2 - .6, W / 2 + .6]) add(new THREE.CylinderGeometry(.2, .24, HP + 1.2, 12), mMadeira, x, (HP + 1.2) / 2, 4, true, g);
  }

  // ---------- jardim com plantas, a praça, o palco e os carros ----------
  const arbusto = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.6, 1), new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: .95, flatShading: true }), 90);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
    for (let x = -2; x < L + 2 && k < 90; x += 1.7) { const s = .55 + Math.random() * .6; m.compose(new THREE.Vector3(x + Math.random() * .6, .25, Z_JARDIM + 1.2 + Math.random() * 1.6), q, new THREE.Vector3(s * 1.3, s, s)); arbusto.setMatrixAt(k++, m); }
    arbusto.count = k; arbusto.castShadow = true; scene.add(arbusto); }

  const PX = L * .5, PW = L * .3, PZ = Z_ESTAC + 1, PD = 15;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(PW, .2, PD), new THREE.MeshStandardMaterial({ map: tex("assets/tex/madeira-hd.webp", PW / 5, PD / 5), color: 0xc49a6c, roughness: .7 }));
  deck.position.set(PX + PW / 2, .1, PZ + PD / 2); deck.receiveShadow = true; scene.add(deck);
  // mesas e banquinhos
  const mesaG = mergeGeometries([new THREE.CylinderGeometry(.55, .55, .06, 20).translate(0, .78, 0), new THREE.CylinderGeometry(.06, .08, .78, 8).translate(0, .39, 0)]);
  const banqG = new THREE.CylinderGeometry(.22, .2, .46, 12).translate(0, .23, 0);
  const mesas = new THREE.InstancedMesh(mesaG, new THREE.MeshStandardMaterial({ color: 0xf3e6cc, roughness: .6 }), 40);
  const banqs = new THREE.InstancedMesh(banqG, new THREE.MeshStandardMaterial({ color: 0x6a4127, roughness: .7 }), 160);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1); let a = 0, b = 0;
    for (let ix = 0; ix < 6; ix++) for (let iz = 0; iz < 3; iz++) {
      const x = PX + 3 + ix * (PW - 6) / 5, z = PZ + 2.2 + iz * 3.2;
      m.compose(new THREE.Vector3(x, .2, z), q, um); mesas.setMatrixAt(a++, m);
      for (let s = 0; s < 4; s++) { const an = s * Math.PI / 2 + .4; m.compose(new THREE.Vector3(x + Math.cos(an) * 1, .2, z + Math.sin(an) * 1), q, um); banqs.setMatrixAt(b++, m); }
    }
    mesas.count = a; banqs.count = b; mesas.castShadow = banqs.castShadow = true; scene.add(mesas, banqs); }
  // palco da sexta: tablado, treliça e caixas de som, virado para as mesas
  const palcoG = new THREE.Group(); palcoG.position.set(PX + PW / 2, 0, PZ + PD - 1.5); scene.add(palcoG);
  add(new THREE.BoxGeometry(9, .9, 4), mMadeiraH, 0, .55, 0, true, palcoG);
  const mTrel = new THREE.MeshStandardMaterial({ color: 0x8d969e, metalness: .7, roughness: .35 });
  for (const x of [-4.6, 4.6]) add(new THREE.BoxGeometry(.3, 5.2, .3), mTrel, x, 3.1, 1.6, true, palcoG);
  add(new THREE.BoxGeometry(9.6, .3, .3), mTrel, 0, 5.6, 1.6, true, palcoG);
  for (const x of [-3.6, 3.6]) add(new THREE.BoxGeometry(.9, 1.5, .8), new THREE.MeshStandardMaterial({ color: 0x15181b, roughness: .5 }), x, 1.75, .4, true, palcoG);
  // carros
  const carroG = new RoundedBoxGeometry(1.85, .9, 4.3, 3, .32).translate(0, .62, 0);
  const cabineG = new RoundedBoxGeometry(1.6, .62, 2.3, 3, .26).translate(0, 1.32, -.2);
  const NC = 70;
  const carros = new THREE.InstancedMesh(carroG, new THREE.MeshStandardMaterial({ roughness: .3, metalness: .55 }), NC);
  const cabines = new THREE.InstancedMesh(cabineG, new THREE.MeshStandardMaterial({ color: 0x1b2229, roughness: .12, metalness: .6 }), NC);
  { const cores = [0xf2f0ea, 0x1d1d1f, 0x9aa3ab, 0xb33a2b, 0x2f5f8a, 0xe8e3d6, 0x3a3f44, 0xc9c3b6, 0x6e1f22];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1); let k = 0;
    const vaga = (X1 - X0) / 30 / 12;   // largura de vaga do desenho
    for (let x = -34; x < L + 36 && k < NC; x += 2.9) {
      for (const lado of [0, 1]) {
        if (x > PX - 2 && x < PX + PW + 2) continue;          // na praça não estaciona
        if (Math.random() < .42 || k >= NC) continue;
        const z = lado ? Z_RUA - 4 : Z_ESTAC + 4.2;
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (lado ? Math.PI : 0) + (Math.random() - .5) * .06);
        m.compose(new THREE.Vector3(x + Math.random() * .2, 0, z), q, um);
        carros.setMatrixAt(k, m); cabines.setMatrixAt(k, m); carros.setColorAt(k, new THREE.Color(cores[Math.floor(Math.random() * cores.length)])); k++;
      }
    }
    carros.count = cabines.count = k; carros.castShadow = cabines.castShadow = true; scene.add(carros, cabines); }

  // ---------- coqueiros ----------
  const folhaTex = canvasTex(128, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let y = 18; y < h - 8; y += 7) {
      const k = y / h, len = (w / 2 - 6) * Math.sin(Math.PI * Math.min(1, k * 1.08)) * .95;
      const gr = g.createLinearGradient(w / 2, 0, w / 2 + len, 0); gr.addColorStop(0, "#3f6b2c"); gr.addColorStop(1, "#6f9a48");
      g.strokeStyle = gr; g.lineWidth = 4.2; g.lineCap = "round";
      g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + len * .5, y + 10, w / 2 + len, y + 26); g.stroke();
      g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 - len * .5, y + 10, w / 2 - len, y + 26); g.stroke();
    }
    g.strokeStyle = "#8a7b45"; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
  });
  folhaTex.wrapS = folhaTex.wrapT = THREE.ClampToEdgeWrapping;
  const folhaGeo = (() => {
    const fs = [];
    for (let i = 0; i < 11; i++) {
      const g = new THREE.PlaneGeometry(1.5, 5.6, 1, 12); const p = g.attributes.position;
      for (let j = 0; j < p.count; j++) { const t = (p.getY(j) + 2.8) / 5.6; p.setXYZ(j, p.getX(j) * (1 - t * .25), t * 5.0 - t * t * 1.2, -t * t * 2.6 + Math.abs(p.getX(j)) * .25); }
      g.rotateX(-.25 - (i % 3) * .12); g.rotateY(i / 11 * Math.PI * 2); fs.push(g);
    }
    return mergeGeometries(fs).rotateX(0).translate(0, 0, 0);
  })();
  const mFolha = new THREE.MeshStandardMaterial({ map: folhaTex, alphaTest: .45, side: THREE.DoubleSide, roughness: .8 });
  const troncoGeo = (() => { const g = new THREE.CylinderGeometry(.16, .3, 9, 10, 18); const p = g.attributes.position;
    for (let j = 0; j < p.count; j++) { const y = p.getY(j) + 4.5; p.setX(j, p.getX(j) + y * y * .018); const anel = .02 * Math.sin(y * 9); p.setX(j, p.getX(j) * (1 + anel)); p.setZ(j, p.getZ(j) * (1 + anel)); }
    g.translate(0, 4.5, 0); g.computeVertexNormals(); return g; })();
  const mTronco = new THREE.MeshStandardMaterial({ map: tex("assets/tex/madeira-hd-v.webp", 1, 3), color: 0x8b7a62, roughness: .9 });
  const locais = [];
  for (let i = 0; i < 14; i++) locais.push([-40 + i * (L + 90) / 13 + (Math.random() - .5) * 6, Z_AREIA + 2 + Math.random() * 7]);
  for (const x of [-30, -24, L + 8, L + 18, L + 26]) locais.push([x, Z_JARDIM + 2 + Math.random() * 2]);
  locais.push([L + 4, Z_AREIA + 14], [L + 30, Z_AREIA + 11]);
  const troncos = new THREE.InstancedMesh(troncoGeo, mTronco, locais.length), copas = new THREE.InstancedMesh(folhaGeo, mFolha, locais.length);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    locais.forEach(([x, z], i) => {
      const s = .8 + Math.random() * .45, rot = Math.random() * Math.PI * 2;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s)); troncos.setMatrixAt(i, m);
      const topo = new THREE.Vector3(9 * 9 * .018 * s, 9 * s, 0).applyQuaternion(q);
      m.compose(new THREE.Vector3(x + topo.x, topo.y, z + topo.z), q, new THREE.Vector3(s, s, s)); copas.setMatrixAt(i, m);
    });
    troncos.castShadow = copas.castShadow = true; scene.add(troncos, copas); }

  // ---------- luzes ----------
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x6b5a43, 1.1); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff1dc, 2.6);
  sol.castShadow = true; sol.shadow.mapSize.set(cel ? 1024 : 2048, cel ? 1024 : 2048);
  const sc = sol.shadow.camera; sc.left = -110; sc.right = 110; sc.top = 70; sc.bottom = -70; sc.near = 10; sc.far = 500; sol.shadow.bias = -.0006; sol.shadow.normalBias = .04;
  scene.add(sol, sol.target); sol.target.position.set(L / 2, 0, 10);
  const lua = new THREE.DirectionalLight(0x9fb4e8, 0); scene.add(lua, lua.target); lua.target.position.set(L / 2, 0, 10);
  // lâmpadas quentes da varanda e da praça
  const quentes = [];
  for (let i = 0; i < 6; i++) { const p = new THREE.PointLight(0xffb866, 0, 26, 1.6); p.position.set(L * (i + .5) / 6, 3.6, EAVE - .6); scene.add(p); quentes.push(p); }
  const luzPraca = new THREE.PointLight(0xffc27a, 0, 40, 1.4); luzPraca.position.set(PX + PW / 2, 6, PZ + PD / 2); scene.add(luzPraca);
  const luzPalco = new THREE.SpotLight(0xffd9a0, 0, 30, .7, .5, 1.2); luzPalco.position.set(PX + PW / 2, 7, PZ + PD - 8); luzPalco.target.position.set(PX + PW / 2, 1, PZ + PD - 1.5); scene.add(luzPalco, luzPalco.target);
  // varais de lâmpadas: no beiral e sobre a praça
  const bulbos = [];
  for (let x = .5; x < L; x += 1.1) bulbos.push([x, H_PAR - .45 - .25 * Math.abs(Math.sin((x % 10) / 10 * Math.PI)), EAVE + .05]);
  for (let f = 0; f < 4; f++) { const z = PZ + 1.5 + f * (PD - 4) / 3; for (let t = 0; t <= 1.001; t += 1 / 22) bulbos.push([PX + 1 + t * (PW - 2), 5.2 - Math.sin(Math.PI * t) * 1.2, z]); }
  const mBulbo = new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffc56b, emissiveIntensity: .4, roughness: .3 });
  const bulbosM = new THREE.InstancedMesh(new THREE.SphereGeometry(.11, 10, 8), mBulbo, bulbos.length);
  { const m = new THREE.Matrix4(); bulbos.forEach(([x, y, z], i) => { m.makeTranslation(x, y, z); bulbosM.setMatrixAt(i, m); }); scene.add(bulbosM); }
  // brilho em volta de cada lâmpada (sprite aditivo)
  const brilhoTex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, "rgba(255,214,140,1)"); r.addColorStop(.25, "rgba(255,190,100,.45)"); r.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const brilhoGeo = new THREE.BufferGeometry(); brilhoGeo.setAttribute("position", new THREE.Float32BufferAttribute(bulbos.flat(), 3));
  const mBrilho = new THREE.PointsMaterial({ map: brilhoTex, size: 1.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, sizeAttenuation: true });
  scene.add(new THREE.Points(brilhoGeo, mBrilho));

  // ---------- pinos (HTML que acompanha a cena) ----------
  const fmtH = h => `${Math.floor(h)}h${h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, "0") : ""}`;
  const M = (window.SHOPPING && window.SHOPPING.musica) || { dia: 5, inicio: 20 };
  const PINOS = [
    { el: null, txt: `<b>Música ao vivo</b> · sexta ${fmtH(M.inicio)}`, cls: "musica", p: new THREE.Vector3(PX + PW / 2, 7.4, PZ + PD - 1.5) },
    { el: null, txt: "Você saiu por aqui", cls: "aqui", p: new THREE.Vector3(L, 8.4, 1) },
    { el: null, txt: "Sorriso Baiano", cls: "", p: new THREE.Vector3(-14, 11.8, -4) },
    { el: null, txt: "Praia de Guaratiba", cls: "praia", p: new THREE.Vector3(L * .7, 1.5, Z_MAR + 30) },
  ];
  PINOS.forEach(o => { o.el = document.createElement("div"); o.el.className = "cp " + o.cls; o.el.innerHTML = `<span>${o.txt}</span><i></i>`; pinos.appendChild(o.el); });

  // ---------- câmera: praia → maquete ----------
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const cl = v => Math.max(0, Math.min(1, v));
  const roofY = () => { const r = document.querySelector(".roof"); return r ? parseFloat(getComputedStyle(r).top) : innerHeight * .27; };
  const vistaPraia = { pos: new THREE.Vector3(), alvo: new THREE.Vector3() };
  const vistaCima = { pos: new THREE.Vector3(), alvo: new THREE.Vector3() };
  let deslocaX = 0, deslocaY = 0;
  function enquadra() {
    const W = innerWidth, H = innerHeight, celAgora = W < 700;
    camera.clearViewOffset(); camera.aspect = W / H; camera.fov = celAgora ? 50 : 40; camera.updateProjectionMatrix();
    // na areia, olhando o mar; o horizonte cai na mesma altura do horizonte do céu do site
    const hz = (roofY() + 4) / H;                  // fração da tela, de cima
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const pitch = Math.atan((.5 - hz) * 2 * tanV);  // olhar levemente para baixo
    vistaPraia.pos.set(L + 12, 2.7, Z_MAR - 5);
    vistaPraia.alvo.set(L + 12 - 30 * .22, 2.7 - Math.tan(pitch) * 30, Z_MAR - 5 + 30);
    // vista de cima: procura a distância que faz o shopping inteiro caber no espaço livre da tela
    const alvo = new THREE.Vector3(L * .42, 0, 10);
    const dir = celAgora ? new THREE.Vector3(-.95, 1.25, .62).normalize() : new THREE.Vector3(-.42, .72, .9).normalize();
    const caixaPts = [[-22, 0, -11], [L + 4, 0, -11], [-22, 0, Z_RUA], [L + 4, 0, Z_RUA], [-22, 9, -5], [L + 4, 9, -5]].map(a => new THREE.Vector3(...a));
    const area = celAgora ? { x0: .05, x1: .95, y0: .22, y1: .6 } : { x0: .03, x1: .66, y0: .14, y1: .94 };
    const cx = (area.x0 + area.x1) / 2, cy = (area.y0 + area.y1) / 2;
    let d = 300, mx0, mx1, my0, my1;
    const mede = () => {
      camera.position.copy(alvo).addScaledVector(dir, d); camera.lookAt(alvo); camera.updateMatrixWorld();
      mx0 = 9; mx1 = -9; my0 = 9; my1 = -9;
      caixaPts.forEach(p => { const v = p.clone().project(camera); const sx = (v.x + 1) / 2, sy = (1 - v.y) / 2; mx0 = Math.min(mx0, sx); mx1 = Math.max(mx1, sx); my0 = Math.min(my0, sy); my1 = Math.max(my1, sy); });
    };
    for (let it = 0; it < 30; it++) { mede(); const esc = Math.max((mx1 - mx0) / (area.x1 - area.x0), (my1 - my0) / (area.y1 - area.y0)); d *= Math.pow(esc, .8); }
    mede();
    // desloca o quadro (sem mexer na câmera) para o shopping ficar no espaço livre ao lado do cartão
    deslocaX = ((mx0 + mx1) / 2 - cx) * W; deslocaY = ((my0 + my1) / 2 - cy) * H;
    vistaCima.alvo.copy(alvo); vistaCima.pos.copy(alvo).addScaledVector(dir, d);
  }
  enquadra();

  // ---------- céu e luz conforme a hora do site ----------
  const cssCor = (v, fb) => { const s = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); try { return new THREE.Color(s || fb); } catch (e) { return new THREE.Color(fb); } };
  const ndcDe = (x, y) => new THREE.Vector3(x / innerWidth * 2 - 1, -(y / innerHeight * 2 - 1), .5);
  const dirDaTela = (x, y) => ndcDe(x, y).unproject(camera).sub(camera.position).normalize();
  function luzDaHora(h, n) {
    const el = h >= 6 && h <= 18.5 ? Math.sin(Math.PI * (h - 6) / 12.5) : -Math.min(1, (h < 6 ? 6 - h : h - 18.5) / 1.6);
    const t = (h - 6) / 12.5, az = (t - .5) * 2.1;
    const solMundo = new THREE.Vector3(Math.sin(az) * Math.cos(Math.max(el, .05)), Math.max(el, .05), Math.cos(az) * Math.cos(Math.max(el, .05)) * .6 - .4).normalize();
    const tarde = Math.max(0, 1 - Math.abs(h - 17.6) / 1.4), manha = Math.max(0, 1 - Math.abs(h - 6.6) / 1.2);
    const corSol = new THREE.Color(0xfff3e0).lerp(new THREE.Color(0xff9a52), Math.max(tarde, manha) * .85);
    const dia = Math.max(0, el);
    sol.position.copy(sol.target.position).addScaledVector(solMundo, 220);
    sol.intensity = 3.1 * Math.pow(dia, .6) * (1 - n * .9); sol.color.copy(corSol);
    hemi.intensity = 1.0 + .35 * (1 - n); hemi.color.set(n > .5 ? 0x7d8fc4 : 0xcfe6ff).lerp(new THREE.Color(0xffc9a0), tarde * .5);
    hemi.groundColor.set(n > .5 ? 0x3a3542 : 0x6b5a43);
    lua.intensity = 2.2 * n; lua.position.copy(lua.target.position).add(new THREE.Vector3(-120, 160, 90));
    quentes.forEach(p => p.intensity = 70 * n); luzPraca.intensity = 260 * n; luzPalco.intensity = 500 * n;
    mBulbo.emissiveIntensity = .3 + 3.2 * n; mBrilho.opacity = .9 * n;
    mVidro.emissiveIntensity = .9 * n; mPlacas.forEach(m => m.emissiveIntensity = .55 * n);
    renderer.toneMappingExposure = 1.05 + n * .25;
    // água e areia
    // céu refletido pela água: paleta própria por hora (o céu do site não atualiza essa cor durante a viagem)
    const CEU = [[0, 0x070b1e, 0x161d3a], [4.8, 0x070b1e, 0x161d3a], [5.8, 0x2a3466, 0xd98f78], [6.8, 0x5d93c9, 0xf5c9a0], [8, 0x4f9fd8, 0xd3ebf6], [16.2, 0x4f9fd8, 0xd3ebf6], [17.3, 0x5a86bf, 0xf3c08e], [18.2, 0x3a4f88, 0xf09060], [19, 0x1b2350, 0x5a4a78], [19.8, 0x0b1230, 0x1c2547], [24, 0x070b1e, 0x161d3a]];
    let k = 0; while (k < CEU.length - 2 && h > CEU[k + 1][0]) k++;
    const [ha, za, hza] = CEU[k], [hb, zb, hzb] = CEU[k + 1], f = Math.max(0, Math.min(1, (h - ha) / (hb - ha)));
    comum.uZenite.value.set(za).lerp(new THREE.Color(zb), f);
    comum.uHorizonte.value.set(hza).lerp(new THREE.Color(hzb), f);
    comum.uNoite.value = n; comum.uLuzDia.value = Math.max(0, Math.min(1, dia * 3)) * (1 - n);
    comum.uSolCor.value.copy(corSol);
    // o reflexo do sol fica embaixo do sol que aparece no céu do site
    const sEl = document.getElementById("sun");
    if (sEl && sEl.style.opacity !== "0" && el > 0) {
      const r = sEl.getBoundingClientRect(); const d = dirDaTela(r.left + r.width / 2, r.top + r.height / 2);
      comum.uSol.value.copy(d.y > .02 ? d : solMundo);
    } else comum.uSol.value.copy(solMundo);
    // a lua (mesma conta do céu do site)
    const hm = h < 12 ? h + 24 : h, tl2 = (hm - 18.5) / 11.5, roof = roofY(), topo = Math.max(122, roof * .42), base = roof - 26;
    const mx = innerWidth * (.08 + .84 * tl2), my = base - Math.sin(Math.PI * tl2) * (base - topo);
    const dl = dirDaTela(mx, my); comum.uLua.value.copy(dl.y > .02 ? dl : new THREE.Vector3(-.3, .5, 1).normalize());
  }

  // ---------- clique numa loja da maquete ----------
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  document.addEventListener("click", e => {
    const v = window.GSViagem; if (!v || v.p < .86) return;
    if (e.target.closest(".ae-cartao, .bar, .clock, .tempo, .diretorio, .loja")) return;
    mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(alvosClique, false)[0];
    if (hit && window.GSirLoja) { e.preventDefault(); e.stopPropagation(); window.GSirLoja(hit.object.userData.slug); }
  }, true);
  document.addEventListener("pointermove", e => {
    const v = window.GSViagem; if (!v || v.p < .86) { document.body.classList.remove("mapa-mao"); return; }
    mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mouse, camera);
    document.body.classList.toggle("mapa-mao", !!ray.intersectObjects(alvosClique, false)[0]);
  }, { passive: true });

  // ---------- quadro ----------
  let ultimoT = performance.now(), tempoAgua = 0, ultimaHora = -1, ultimaN = -1, rodando = false;
  const pa = new THREE.Vector3(), pt = new THREE.Vector3();
  function quadro(agora) {
    const v = window.GSViagem || { p: 0 };
    const vis = v.p > 0 && !document.hidden;
    canvas.style.opacity = cl(v.p / .1).toFixed(3);
    pinos.style.opacity = cl((v.p - .8) / .1).toFixed(3);
    if (!vis) { rodando = false; ultimoT = agora; requestAnimationFrame(quadro); return; }
    rodando = true;
    const dt = Math.min(.05, (agora - ultimoT) / 1000); ultimoT = agora;
    tempoAgua += reduz ? dt * .3 : dt; comum.uTempo.value = tempoAgua;
    // câmera
    const t2 = ease(cl((v.p - .55) / .33));
    const deriva = cl(v.p / .55) * 6;
    pa.copy(vistaPraia.pos).add(new THREE.Vector3(0, 0, deriva)); pt.copy(vistaPraia.alvo).add(new THREE.Vector3(0, 0, deriva));
    const pos = pa.clone().lerp(vistaCima.pos, t2); pos.y += Math.sin(Math.PI * t2) * 25;
    const alvo = pt.clone().lerp(vistaCima.alvo, ease(cl((v.p - .55) / .2)));
    camera.position.copy(pos); camera.lookAt(alvo);
    if (t2 > 0) camera.setViewOffset(innerWidth, innerHeight, deslocaX * t2, deslocaY * t2, innerWidth, innerHeight); else camera.clearViewOffset();
    comum.uCam.value.copy(camera.position);
    const est = window.GSestado || { hora: 12, noite: 0 };
    if (Math.abs(est.hora - ultimaHora) > .01 || est.noite !== ultimaN) { camera.updateMatrixWorld(); luzDaHora(est.hora, est.noite); ultimaHora = est.hora; ultimaN = est.noite; }
    else if (t2 > 0 && t2 < 1) { camera.updateMatrixWorld(); luzDaHora(est.hora, est.noite); }
    renderer.render(scene, camera);
    // pinos
    if (v.p > .8) PINOS.forEach(o => {
      const s = o.p.clone().project(camera);
      o.el.style.transform = `translate(${((s.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - s.y) / 2 * innerHeight).toFixed(1)}px)`;
      o.el.style.visibility = s.z < 1 ? "visible" : "hidden";
    });
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  let rT = 0;
  addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { renderer.setSize(innerWidth, innerHeight, false); enquadra(); ultimaHora = -1; }, 150); });
  window.GSPraiaPronta = true;
}
