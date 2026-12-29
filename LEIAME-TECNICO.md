# Guia técnico: Site do Guaratiba Shopping (OFFSET studio)

> Este repositório é público. O handoff completo (com informações comerciais) fica no projeto privado do Claude.

Atualizado em 3/dez/2026, 13h45, na conversa "Site de apresentação Shopping Guaratiba".
Este documento tem tudo o que é preciso para continuar o projeto numa conversa nova, sem depender da conversa antiga.
A conversa antiga continua no projeto para consulta, se algum detalhe faltar aqui.

---

## 0. Para o Claude que vai continuar (ler primeiro)

1. **Leia este documento inteiro antes de mexer em qualquer coisa.** A seção 8 (decisões e recusas) é a mais importante.
2. **Dê acesso de escrita ao repositório `samuelsalomaopassos-source/guaratiba-shopping`:**
   - chame `add_repo` com `access: "push"`;
   - clone as duas branches (seção 3).
3. **Instale o esbuild e ajuste os caminhos do `build.sh`** (seção 4).
4. **Converse com o Samuel em português do Brasil, direto e sem enrolação.** Ele avalia tudo pelo celular e pelo computador.
5. **Antes de dizer que terminou:** tire prints no celular (390×844) e no computador (1440×820), confira e publique.
6. **Detalhe que não está aqui:** busque na conversa antiga do projeto ("Site de apresentação Shopping Guaratiba"), usando palavras-chave como postal, Sorriso, telhado, grama, deslize, mapa, mar ou intro.

---

## 1. O projeto

Site do Guaratiba Shopping (Praia de Guaratiba, Prado-BA), conceito "A Varanda do Sol", feito pela OFFSET studio. Informações comerciais ficam no handoff privado do projeto no Claude, não aqui.

---

## 2. Onde está tudo

| O quê | Onde |
|---|---|
| Site no ar | https://shoppingguaratiba.com/, na Hostinger desde 18/dez (plano Business do Samuel, site PHP/HTML com o CDN dela). A Hostinger puxa a branch `main` do GitHub a cada push (hPanel › site › Avançado › GIT) e publica em `public_html`. O `site/.htaccess` cuida de https, sem www, cabeçalhos de segurança, cache e do bloqueio de `.git`, `.htaccess` e `CNAME`. Endereço temporário da Hostinger, bom para testar: https://stunning-papayawhip-ostrich-56.hostingersite.com/ |
| Domínio | `shoppingguaratiba.com`, registrado na Hostinger. DNS na Hostinger, gerado por ela ao ligar o domínio ao site: ALIAS do `@` e CNAME do `www` para o CDN (`*.cdn.hstgr.net`); SPF `-all`, DMARC `reject` e MX nulo (o domínio não manda e-mail). |
| Endereço antigo | O GitHub Pages continua ligado com o `site/CNAME`, só para que https://samuelsalomaopassos-source.github.io/guaratiba-shopping/ (links e QR antigos) redirecione para o domínio. Não tirar o `CNAME` da `main`. |
| Site publicado (minificado) | branch `main` do repositório `samuelsalomaopassos-source/guaratiba-shopping`. Não editar direto. |
| Código-fonte | branch `fonte` do mesmo repositório: `site/`, `build.sh`, `ferramentas/` e este HANDOFF |
| Site do Sorriso Baiano (separado) | https://samuelsalomaopassos-source.github.io/sorriso-baiano/ (repositório `sorriso-baiano`) |
| Handoff | conhecimento do projeto "Shopping Guaratiba" e a branch `fonte` |

---

## 3. Preparar a sessão nova

```bash
# depois do add_repo com access "push":
git clone -b fonte https://github.com/samuelsalomaopassos-source/guaratiba-shopping shop      # fonte
git clone https://github.com/samuelsalomaopassos-source/guaratiba-shopping guaratiba-shopping  # publicado (main)
mkdir -p /tmp/esb && cd /tmp/esb && npm i esbuild
```

Estrutura da branch `fonte`:
```
build.sh                 copia site/ para o clone da main, minifica e gera o sw.js
site/                    o site (é isto que se edita)
ferramentas/prints/      scripts de print (Chrome headless)
ferramentas/preguica/    fonte do mascote 3D (preguica.src.js, cena, comprime.mjs do modelo, praia.src.js antigo)
HANDOFF.md               este documento
```

---

## 4. Como publicar (sempre nesta ordem)

1. Edite os arquivos em `shop/site/`.
2. No topo do `build.sh`, ajuste `SRC` (a pasta `site/` da fonte) e `DST` (o clone da `main`). O `ESB` fica em `/tmp/esb/node_modules/.bin/esbuild`.
3. No `index.html`, troque `?v=99` por `?v=100` em todos os arquivos (`sed -i 's/v=99/v=100/g' index.html`). A versão atual é **v=147**.
4. Rode `bash build.sh`. **No Windows (sem bash nem Python):** `node build.mjs <clone da main> <caminho do esbuild.cmd>`, que faz o mesmo e ainda deixa no precache só os logos e arquivos da marca que alguma página usa.
   Se mexer no mascote (`ferramentas/preguica/preguica.src.js`), gere o `site/preguica.js` antes: numa pasta com `npm i esbuild three@0.170.0`, rode `node ferramentas/preguica/bundle.mjs <essa pasta>/node_modules` e suba o `?v=` do `preguica.js` no `app.js`. Se trocar o modelo (`site/guaratibinha.glb`), passe o arquivo novo pelo `ferramentas/preguica/comprime.mjs` (instruções no topo dele) e suba o `?v=` do `.glb` no `intro.js` e no `preguica.src.js`. O build apaga o conteúdo da `main` (menos `.git` e `.nojekyll`), copia o site, minifica JS e CSS e gera o `sw.js` com a lista de arquivos essenciais.
5. Faça o commit na `main`:
   ```bash
   cd guaratiba-shopping && git add -A && git -c user.name="Samuel Salomão" -c user.email="samuelsalomaopassos@gmail.com" commit -m "mensagem em português" && git -c push.negotiate=true push -q
   ```
   O commit termina com estas linhas:
   ```
   Co-Authored-By: Claude <noreply@anthropic.com>
   Claude-Session: <link da sessão atual>
   ```
6. Faça commit e push da mesma mudança na branch `fonte`, para a fonte não ficar desatualizada.
   A Hostinger publica sozinha a cada push na `main` (em menos de um minuto). Se não atualizar, use "Implantar" em hPanel › site › Avançado › GIT e, se preciso, "Limpar cache" no painel do site.
7. **Service worker:** depois de cada publicação, o Samuel precisa fechar a aba e abrir de novo para ver a mudança. Avisar sempre.
8. **Push:** se der o aviso "push negotiation failed", pode ignorar, porque o push conclui assim mesmo.

---

## 5. Como o site funciona (site/)

### Arquivos
- `index.html`: a intro vem logo depois do `<body>`; depois o cabeçalho, a varanda (`#walk`, dentro de `#palco`), a dica de deslizar e o postal (`#postal`).
- `data.js`: os dados editáveis.
  - `SHOPPING`: endereço, WhatsApp (553189815364), Instagram, link do Maps, slogan e `musica: {dia:5, inicio:20, fim:24}` (horário ainda NÃO confirmado).
  - `AGENDA`: os avisos da temporada, como quando, o quê e detalhe. Hoje tem música toda sexta, Natal e Réveillon, e Carnaval.
  - `GRUPOS`: Café & mercado (manha), Moda & presentes (moda), Casa & serviços (servicos), Comer & brindar (noite).
  - `LOJAS`: as 26 lojas, com slug, nome, grupo, número, logo, cor, tinta, categoria, frase, texto, o que tem, Instagram, WhatsApp ou telefone, link, horários (`h`) e `est`.
  - Dicionário de sinônimos da busca.
  - `SERVICOS` (11/dez, v=125): as plaquinhas de serviços da fachada da entrada (nome, loja e ícone). Cada uma leva até a porta da loja com o Guaratibinha (`guiarAte`). A do estacionamento não tem loja: mostra um aviso ("em frente à varanda, com cancela na entrada", visto no vídeo de 11/dez) e abre o "Como chegar". No celular aparecem as 6 primeiras (4 em tela baixa); no tablet e no computador, todas, em duas fileiras. Os ícones ficam em `ICO_SERV` no app.js. A frase "29 lojas numa varanda só..." ficou só para leitor de tela (classe `.sr`), para abrir espaço.
- `app.js`, por seções:
  - **desenhos:** `coqueiro()`, `grama()` (touceiras de capim em degradê) e o `sol()` da marca.
  - **horários:** `aberta()`, `status()` ("Aberta · fecha às 18h", "Fechada · abre amanhã às 9h"), `tabelaHorario()`.
  - **interior vivo das lojas:** as pessoas e os objetos dentro das vitrines.
  - **monta a varanda:** cada loja é uma `.loja-baia`, com parede, rodapé, vitrine, placa e legenda. O Sorriso Baiano tem a casa própria, com o interior em perspectiva (`csInterior()`). Desde a v=112 a fachada é o pergolado (`casaSorrisoPergolado`); a casa de empena antiga continua no código (`casaSorriso`) e volta trocando a constante `FACHADA_SORRISO` para `"empena"`.
  - **Farmácia Harmonize por fora e por dentro (8/dez, v=118):** `lojaFarmacia()` no app.js e o bloco "Farmácia Harmonize" no fim do styles.css, feitos a partir das fotos e do vídeo da fachada (a farmácia ocupa as salas 29 e 30; a 28 é a Klar Tech). A baia tem a mesma largura das outras.
    - **Autoatendimento 24h (8/dez, v=119):** a máquina da frente funciona 24 horas (confirmado pelo Samuel). Campos novos no `data.js`: `salas` ("Lojas 29 e 30" na página, no mapa da varanda, na busca e no leitor de tela, pela função `rotuloLoja()`) e `aut` (com a loja fechada, a legenda ganha a linha verde "Autoatendimento 24h" e a busca trata a loja como atendendo agora, pela função `atende()`). A página tem o aviso verde (`alerta` com `ok:true`, o ponto pulsa em verde) e o "Como usar a máquina 24h" (`guia` com `titulo`, sem valor nem tempo). O texto só cita o que aparece na foto da máquina, sem marcas e sem preços.
    - **Escala:** tudo em centímetros reais. No CSS, `--fhs` é 1 cm na tela (da viga, a 2,92 m, até o chão); `--fhL` é a faixa do letreiro. No interior, `fhPt(x, y, z)` projeta um ponto (olho a 1,5 m do chão e 4,8 m antes do vidro; a fachada é z = 0). Os SVGs do interior e da fachada usam `slice` com a mesma altura em cm, então alinham em qualquer tela; telas mais largas mostram mais dos lados (a vitrine da loja 28 à esquerda e mais da loja 30 à direita).
    - **Letreiro:** `fhLetreiro()`: placa branca com beiral de spots e duas hastes, ocupando o letreiro inteiro. A grade de triângulos do ar-condicionado que ficava na ponta esquerda saiu na v=120, a pedido do Samuel (junto com a boia de peixe da vitrine); não recolocar. O logo (`FH_LOGO`, `fhLogo()`) é vetorial: o símbolo foi vetorizado da foto da própria placa (metade esquerda espelhada, o "V" cinza ajustado em curvas) e as letras são contornos da Montserrat ExtraBold (licença OFL), com as duas linhas na mesma largura, como na fachada. À noite, `.fh-luz-placa` (acima da gradação de cor) faz a luz dos spots descer pela placa. O `assets/logos/farmacia.webp` (página da loja e busca) foi refeito com o mesmo desenho, empilhado.
    - **Fachada fixa:** `fhFachada()` (reflexos e céu nos vidros, caixilhos, moldura de madeira da porta, soleira de granito, a placa "Farmácia autoatendimento aqui" colada no vidro e a câmera de segurança), `.fh-viga` e `.fh-poste` (madeira rústica, com `--x` em cm), `.fh-porta` (porta de vidro: aberta para dentro com a loja aberta, fecha com transição quando ela fecha) e `fhCalcada()` (a cadeira azul-petróleo). O número da loja fica no poste ao lado da porta e o aviso Aberto/Fechado pendurado na porta.
    - **Autoatendimento:** `fhMaquina()` desenha a máquina (porta de vidro com seis prateleiras, painel com adesivo, tela azul, teclado, maquininha, moedas e a gaveta PUSH). Ela fica acesa mesmo com a farmácia fechada, com brilho frio à noite. Sem preços.
    - **Placa redonda da cruz verde:** `fhBandeira()`, presa no pilar da esquerda. É de bandeira (perpendicular à fachada), então gira conforme a caminhada: `bandeira()` dentro de `profundidade()` calcula a largura aparente (|dx| / distância) e de que lado do pilar o disco aparece. Brilho verde à noite com a loja aberta.
    - **Interior em três planos** (com as classes `pl-*`, a câmera da entrada atravessa a cena): `fhSala()` (forro de ripas com trilhos de spots, paredes e piso branco, prateleiras com as faixas verde-água `FH_VERDE` "Medicamentos" e das laterais, o balcão com a atendente, o armário de madeira), `fhMeio()` (gôndolas, torre de papel higiênico, freezer de picolé, cestinhas rosa e a turista de chapéu de palha) e `fhVitrine()` (macarrões de piscina, prancha rosa e cadeira de praia listrada; a boia de peixe saiu na v=120). Os produtos de frente usam `pattern` (`fhLadrilho` + `fhEstante`); os em perspectiva são blocos com divisórias. Paralaxe de janela: o fundo corre mais (12%, 6% e 1,8%). Sem marcas de terceiros nas embalagens.
    - **Fechada:** sem porta de enrolar; a porta fecha, o interior escurece, as pessoas somem e os spots apagam. A máquina continua acesa.
    - **Peso:** cerca de 900 elementos SVG; a rolagem em volta da farmácia ficou mais leve que a do Sorriso Baiano.
  - **IP Moda masculina (19), Espaço Play Kids (21) e IP Moda feminina (24) por fora e por dentro (8/dez, v=121):** bloco entre os marcadores `/* >>> lojas desenhadas pelas fotos ... */` e `/* <<< ... */` no app.js e no styles.css (classe `.lr`), feito a partir das 14 fotos da noite de 8/dez (20h50). Mesmo sistema da farmácia (centímetros reais, `fhPt`, olho a 1,5 m e 4,8 m antes do vidro); `--rs` é 1 cm na tela e `--rL` a faixa do letreiro. As três salas têm vidro da vitrine à esquerda, poste do meio e porta à direita, com a plaquinha do número no poste da direita (o círculo do número fica à direita da baia, `right:3.5%`). Medidas das fotos de frente, em cm a partir do centro da baia: IP masculina vidro -178 a 49, porta 72 a 184; Play Kids vidro -171 a 24, porta 46 a 165; IP feminina vidro -172 a 51, porta 75 a 181.
    - **Montagem:** `LOJAS_REAIS[slug](l)` chama `lojaReal(l, {...})` (uma linha no `NA_ORDEM.forEach`). Para voltar uma delas à vitrine genérica, basta tirar a chave dela de `LOJAS_REAIS`.
    - **Objetos de frente em cm:** `lrG(x, z, corpo)` põe um desenho feito em cm (origem no chão, y negativo para cima) na profundidade z, com a escala da perspectiva. Pisos, paredes e tetos continuam com `fhQ`/`fhPt` (`lrSala()`).
    - **Manequins:** `lrManequim(id, {f, c, pele:"b"|"z", pose:""|"e"|"d", roupa, sobre, base})` (corpo em `lrCorpo()`, membros com `lrTubo()`, curvas por Catmull-Rom em `lrCR()`/`lrLaco()`/`lrSim()`); roupas por `lrBlusa()` (gola o, polo, v, reta, quadrada; manga curta ou sem), `lrCalca()` (calça, bermuda, short, com cinto) e `lrSaia()`; acessórios `lrCorrente()`, `lrPerolas()`, `lrPulseira()`. Pele branca laqueada ou bronze (`lrPele()`).
    - **Letreiros vetoriais:** `LR_G` guarda os contornos (Cinzel para a IP, Baloo 2 para o Play Kids, ambas OFL) e a palmeira do logo da IP (vetorizada do logo da loja). Gerados por `ferramentas/letreiros/glifos.py`; não editar à mão. `lrIPLogo()` monta a placa com as posições medidas nas fotos (dourado em relevo com sombra), `lrIPDisco()` a placa redonda luminosa e `pkPlaca()` a placa impressa do Play Kids (raios, piscina de bolinhas, balões, título de letras gordas, faixa vermelha, ingresso individual e os três selos).
    - **Placas redondas de bandeira:** `lrBandeira()` no poste da direita das duas IP. A mesma `bandeira()` da farmácia gira as duas: agora ela lê `o.pr` (onde o poste está na baia, `offsetLeft`) e `o.raio` (`data-r`, metade do disco em cm).
    - **Interiores (três planos, paralaxe 12%, 6% e 1,8%):** IP masculina `ipmSala/ipmMeio/ipmFrente` (painel de madeira com roupa dobrada e arara de camisas, logo redondo aceso, vitrine das correntes com bonés, balcão; tablado com quatro manequins e óculos, perfumes, relógios e copos térmicos; expositor de chinelos e arara de cobre com calças cinza pela porta). Play Kids `pkSala/pkMeio/pkFrente` (paredes azul-lavanda, telha vã com caibros, tapete de EVA, cortinas de luzinhas, bolinhas de luz do globo em `.pk-pontos`, cama elástica, piscina de bolinhas com toldo e escorregador, cercadinho com porta de ursinho, cavalinhos, poltrona vermelha, coluna de bolas na rede, estante de brinquedos). IP feminina `ipfSala/ipfMeio/ipfFrente` (parede do fundo dourada, balcão com a vendedora em `.lr-gente`, pendentes de cobre, bolsas, biquínis, arara colorida, parede de folhagem com florzinhas, araras douradas em arco, mesinhas de pés dourados, manequins da porta e cinco manequins na vitrine, palmeira e pendentes de lâmpada em corda de sisal).
    - **Fachada e calçada:** `lrFachada()` (perfis pretos, reflexos do céu, soleira; na Play Kids a porta de vidro é fixa, com o puxador duplo), `.lr-viga`/`.lr-poste` (CSS, `--x` e `--w` em cm), `.lr-porta` (IP: abre para dentro com a loja aberta e fecha quando ela fecha), `lrCalcadaSvg()` com o banco branco de ferro (`ipmBanco()`), o tapete BEM-VINDO (`lrTapete()`) e os três jipinhos (`pkJipe()`, classe `.pk-jipes`: somem com a loja fechada, como se fossem guardados). Na v=122 o banco, os jipinhos e os tapetes foram trazidos para dentro de ±160 cm do centro, para aparecerem inteiros no celular (antes ficavam cortados na borda da baia); o jipinho rosa do meio fica um pouco na frente dos outros dois.
    - **Fechada:** as luzes `.lr-luz` apagam, a vendedora sai, o interior escurece; os manequins ficam.
    - **Logos da página da loja:** `assets/logos/ipmodam.webp` e `ipmodaf.webp` (1120×700, empilhados, feitos com o mesmo vetor do letreiro). O `ipmoda.webp` antigo ficou no repositório, sem uso.
    - **Peso:** 700 a 780 elementos SVG por loja; rolagem medida igual à da farmácia.
  - **Grupo Guaratiba (loja 3) por fora e por dentro (11/dez, v=125; prédio inteiro na v=126):** no mesmo bloco `.lr`, funções `gg*` no app.js e regras `.lr.gg`/`.gg-*` no styles.css, feitas a partir das fotos IMG_2114 a 2126 e dos vídeos IMG_2123 e IMG_2128 do prédio do grupo (enviados pelo Samuel em 11/dez). É a **primeira loja da varanda** (abre a `ORDEM_VARANDA`, antes do Sorriso Baiano, como nos vídeos) e o único prédio de dois andares. A baia tem a largura dos dois vãos da frente: `.lr.gg{width:calc(860 * var(--rs) + 22px)}`, com x = 0 no pilar do meio e pilares grafite em -412, 0 e 412 (vão de vidro de -394 a -15, vão da placa de 15 a 394). Sala: `GG {XL:-395, XR:412, T:360, ZF:560}`.
    - **Duas vitrines, uma por vão:** `lojaReal` aceita `o.vitrines` (lista de `lrVitrine(sala, meio, frente, cls)`). A mesma sala é desenhada duas vezes, cada uma com o olho na frente do seu vão: `ggVista(v, fn)` troca `FH.ex` (o x do olho, que `fhPt` e `lrG` descontam) para -205 (`"e"`, vão de vidro: escada flutuante na parede da esquerda, quadros, arandelas, figueira, poltronas e mesa) ou 205 (`"d"`, vão da porta: balcão de pedra, recepcionista, letras GG no mural, sino). O que fica perto do pilar do meio entra nas duas vistas, para não sumir na emenda; ids de gradientes e recortes levam o sufixo da vista. A paralaxe (`--px`) e a câmera de entrada tratam cada vitrine (`recorteDaVitrine` mira o conjunto). Térreo mais alto que o das lojas: bandeira até 300 cm, `.lr-viga` grafite de 306 a 340 cm (a faixa entre os andares), fachada com viewBox `-460 -306 920 320`.
    - **Andar de cima e telhado:** `ggAlto()` e a placa `ggPlaca()` sozinha (z 7), na base do andar de cima, no vão da porta. O vidro de cima é **espelhado**, como no prédio (v=127): `.gg-espelho` tem o fundo `var(--ceu)` e dois degradês (azul mais fundo no alto, claro perto do horizonte), então de dia ele é azul, no fim da tarde lilás e pêssego e à noite azul-escuro. Dentro dele, a camada `<i>` (44% mais larga que o vidro) leva `ggReflexo()`: nuvens (mais com `--lua-nuvem`, a cobertura do céu), brilhos largos inclinados e as copas dos coqueiros do outro lado da rua, que são os mesmos `coqueiro()` do horizonte, pretos (`filter:brightness(0)`) e translúcidos; o da direita fica acima da placa azul. Essa camada desliza com a caminhada: `.gg-espelho` entra na lista `vs` da paralaxe e recebe `--px` como as vitrines. Por cima vem o desenho esticado (`preserveAspectRatio="none"`): a luz do saguão à noite, a sombra do beiral, o tom de cada vidro, as juntas e os pilares. O beiral (forro, viga e testeira) **não tem caibros à mostra**: desenhados de frente eles pareciam canos e saíram a pedido do Samuel (11/dez); não voltar com eles. O alto do vidro é `--ggE`, a meio caminho entre a proporção do prédio (530 cm em `--rs`) e o alto do telhado da varanda (`--roofTop`), para o beiral ficar rente a ele em toda tela. O telhado de quatro águas (`.gg-telhado`) usa a mesma `--tex-telha` da varanda, recortado em trapézio. A placa azul é desenhada nas posições da placa real (4,4 x 1); o símbolo é `ggSimbolo()`: dois anéis "G", o azul é o laranja girado 180° e a diagonal laranja é redesenhada por cima, para o encaixe.
    - **Fachada:** `ggFachada()` (caixilho grafite #4a4845, bandeira de quatro vidros, vidros fixos e o revestimento grafite nas laterais, que aparece nas telas largas), `ggBasculantes()` (três basculantes `.gg-basc` que abrem para fora com a loja aberta e fecham com ela fechada) e a porta preta de vidro `.gg-porta` (dobradiça à direita, abre para fora).
    - **Interior (três planos):** `ggSala()` (forro de esteira com caibros roliços e vigas de eucalipto, paredes verde-oliva com o mural de folhas amarelas `ggFolha()`, "GRUPO | GUARATIBA" com o símbolo na parede do fundo, quadros, arandelas e a escada flutuante branca com guarda-corpo de vidro), `ggMeio()` (figueira, recepcionista e notebook, balcão de pedra rústica `ggPedra()` com o GG aceso e pilares de madeira de demolição, luminária de bambu trançado e pendente de palha) e `ggFrente()` (mesa rústica, poltrona branca e o sino de bronze no quadro de madeira, `ggSino()`, que balança quando o mouse passa pela loja).
    - **Calçada:** `ggCalcada()`, duas ânforas de barro (`ggVaso()`), uma com arbusto e outra com areca.
    - **Composição:** o GG do balcão, o notebook e a recepcionista ficam no vão da porta aberta, para aparecerem em qualquer tela; a placa Aberto/Fechado fica à direita deles.
    - **Fechada:** basculantes e porta fecham, o interior escurece, a recepcionista sai e as luzes apagam.
    - **Peso:** cerca de 400 elementos na baia.
  - **Fachadas reais das outras 19 lojas (16/dez, v=132; tudo desenhado desde 16/dez, v=133):** bloco entre `/* ===== fachadas reais` e `/* <<< fachadas reais */` no app.js (antes de `LOJAS_REAIS`) e regras `.fr-*` e `.lr.fr .placa` no styles.css, no fim da seção `.lr`. Desenhadas pelas 25 fotos de dia de 16/dez (originais em `assets/fotos-fachadas/` da pasta do cliente, fora do repositório; o `LEIAME.md` de `ferramentas/fachadas` liga cada fNN à foto). Nada é foto, a pedido do Samuel: a placa de cima é a de sempre (`frPlaca`: madeira, a cor de `PLACA` e o logo de `assets/logos`), pendurada na frente da viga e esticada até ela pelo CSS (`z-index:7`). Os adesivos, cartazes e faixas dos vidros de 13 lojas são desenhos em vetor (`FR_VIDRO`, uma função por loja; medidas em cm, `vP` põe a origem no canto de cima do adesivo, `vT` escreve na Jost comprimida na largura medida na foto). O desenho entra numa camada `svg.lr-fachada.fr-desenho` logo atrás da fachada (z 5; o puxador e os perfis ficam na frente), montada junto com o interior por `frMonta` (a vaga é o `<i class="fr-vaga">`). O logo da Oral+ vai no `vinil`, por cima da película fosca. Os ids dos gradientes começam com `v` + sigla da loja (cada loja aparece uma vez só). Os recortes da v=132 (`site/assets/fachadas/`, 42 WebP) e `ferramentas/fachadas/recortes.mjs` ficaram sem uso; apagar só com o ok do Samuel. Só a Tony's Cortinas continua com a vitrine padrão, por falta de foto.
    - **Configuração:** objeto `FR`, uma entrada por slug: `placa` [recorte, x0, x1, base, altura] em cm (a base foi acertada para o pé da placa assentar na viga, a 292 cm; antes a viga cortava o "BURGER" da Lampião e o "FRANGO E FRITAS" do Crocanteiro's), `hastes` (refletores: `true`, `"e"` ou nada), `postes` [centro, largura, classe], `vidro`, `porta`, `abre` (lado do puxador), `ads` (adesivos [arquivo, x0, x1, base, topo]), `vinil` (SVG desenhado no vidro, em cm), `tapete`, `calcada(R)`, `band` (placa redonda de bandeira com `frBand()`, girada pela mesma `bandeira()`) e `int` (cores da sala e as funções `sala`/`meio`/`frente`, montadas com o kit `k*`/`it*`). As classes `fr-azul` (Oral+) e `fr-grama` (Acarajé) revestem postes e viga. `lojaReal` passou a aceitar `attrs`, `viga` (classe) e a classe de cada poste.
    - **Largura:** essas lojas, as IP e o Play Kids têm a largura do módulo real: `.lr:is(.fr,.ipm,.ipf,.pk){width:calc(436 * var(--rs) + 22px)}`. Antes a baia tinha a largura padrão e a fachada ficava solta no meio da parede.
    - **Peso:** o interior só é montado quando a loja chega a uma tela de distância (`frMonta`, IntersectionObserver no `#walk`; `abrirLoja` também chama antes de a câmera entrar), e o letreiro e os adesivos (`loading="lazy"`) passam a carregar nessa hora. Na abertura a página tem cerca de 9,7 mil elementos (v=131: 9,2 mil); depois de percorrer a varanda inteira, cerca de 13 mil.
    - **Observação:** no fim da varanda, a lateral do prédio (`fimPredio`) cobre o lado direito da última loja enquanto a ponta do prédio está à direita do ponto de fuga (75% da tela). No celular, com a Ancorp no meio da tela, o "P" do letreiro fica atrás dessa parede; ao andar mais um pouco ele aparece. Já era assim antes.
  - **tempo:** céu (`sky.js` em canvas), sol e lua que andam com a hora, e a régua de hora no topo, com botão "Agora". As vitrines acendem à noite e as lojas mostram se estão abertas na hora escolhida. O parâmetro `?h=21` abre direto num horário.
  - **caminhar:** a roda do mouse vira passo lateral com inércia; no celular, deslizar na vertical também anda.
  - **Fim da varanda, o Postal:** ver seção 8.
  - **loja aberta:** a página de cada loja, com horários da semana, contatos, "o que tem", vizinhas e "próxima porta".
  - **transição das lojas:** a animação de entrar e sair da loja (`camera()`; o estado fica em `Cena`: varanda → entrando → loja → saindo, espelhado em `html[data-cena]`). Revista em 15/dez (v=130) depois de o Samuel ver o site "inteiro bugado e com erro" no tablet ao entrar e sair das lojas:
    - **Tablet:** em tela grande de toque (`telaTablet()`: dedo e lado menor de 600 px ou mais) a câmera aproxima no máximo 1,6x (`ZMAX`; no celular 2,6x e em aparelho fraco 1,9x). Ampliar a varanda inteira é o momento mais pesado do site: o Safari do iPad redesenha a cena na escala da câmera e, na tela grande, isso pode estourar a memória e a página recarrega com aviso de erro. É a causa provável (não deu para reproduzir sem um iPad de verdade).
    - **Endereço:** a loja aberta ganha uma entrada no histórico (`#/slug`). O "← Varanda" volta essa entrada (`enderecoVaranda()`) em vez de empilhar outra, e trocar de loja lá dentro (porta ao lado, setas) substitui a entrada. Assim o voltar do navegador e o gesto de deslizar da borda do iPad nunca reabrem lojas antigas (antes cada visita deixava duas entradas). Do site próprio de uma loja (La Taverna, Sorriso Baiano), o voltar cai na varanda.
    - **Toques:** nos primeiros 55% da câmera a página da loja, ainda invisível, não recebe toques (classe `sem-toque`): o segundo toque de um toque duplo na vitrine acertava o botão do WhatsApp.
    - **Aparelho ocupado:** os prazos da câmera contam do primeiro quadro em que ela anda de fato (`inicioDaCamera()`, pelo `animation.ready`), não de quando foi criada; antes, com o aparelho travando, a loja era dada por aberta com a página ainda a meio caminho e o toque no "← Varanda" caía em outro lugar. A guarda (`setInterval` de 1 s) espera até 8 s quando a câmera ainda está andando e, ao abrir a loja à força, zera o `Cena.preparo`, para uma câmera atrasada não começar depois. Se a câmera der erro, a loja abre ou fecha direto (`try/catch`). Sair logo no começo da entrada apaga a vitrine acesa e devolve o título da varanda (`cenaLimpa()`).
    - **Teste:** a bateria de 17 cenários (X, voltar, toque duplo, girar o tablet, porta ao lado, diretório, Escape, GG, histórico, zoom, La Taverna) roda no Playwright, fora do repositório (na pasta `.claude/saida/testes/` do PC do Samuel). Rodar um aparelho por vez: em paralelo eles dividem a mesma placa de vídeo simulada e travam uns aos outros.
  - **diretório e busca:** o botão Busca abre a lista por grupo e a busca com sinônimos (ex.: "drink" leva à La Taverna).
  - **toast:** avisos rápidos.
  - **som ambiente:** gerado no navegador (mar, vento, porta). Começa mudo; o botão do topo liga e desliga.
  - **previsão do tempo:** Open-Meteo, sem chave de API, com temperatura no topo e o céu mais fechado quando chove (sem animação de chuva desde 4/dez).
  - **início:** trata os parâmetros da URL (ver abaixo) e registra o service worker.
  - **Novidades da v=116 (7/dez):**
    - letreiro aceso: à noite o nome da entrada ganha luz de fundo e liga piscando uma vez quando escurece (`ligaLetreiro()`, classe `.ligando`);
    - placas de praia: a tábua "A varanda" é azul-mar com corda de sisal e os avisos Aberto/Fechado têm alça de corda;
    - camadas estilo Apple (dentro da física da caminhada): na entrada, o texto adianta e some e o totem adianta. Desligado com "reduzir movimento". As folhas de coqueiro desfocadas na frente da tela entraram na v=116 e saíram na v=117 (8/dez): o Samuel achou sem sentido. **Não voltar a propor elemento solto passando na frente do site;**
    - lua com a fase real do dia (`faseLua()`); `?lua=0.25` força uma fase para apresentar;
    - Guaratibinha guia: na busca, "O Guaratibinha te leva até a porta" (`guiarAte()`) caminha até a loja com ele junto e, na porta, ele apresenta a loja. O mascote escuta o evento `guaratibinha:guiar`;
    - minimapa "Onde fica na varanda" na página da loja (`mapaLoja()`), com "Você" para quem veio pelo QR de outra porta. "Porta ao lado" e as setas agora seguem a ordem da varanda (`vizinha()`);
    - botão de compartilhar fixo no topo da página da loja;
    - ícone na tela de início: `manifest.webmanifest` + `icone-192.png` e `icone-maskable-512.png`;
    - medição sem cookies (`Medir`, GoatCounter por pixel): visitas, `/loja/<slug>`, `qr/<slug>`, `app/aberto` e `clique/<whatsapp|instagram|telefone|site|como-chegar|compartilhar>/<slug>`. **Desligada até preencher `GC_CODIGO`** no `app.js` (conta criada pelo Samuel em goatcounter.com). A CSP já libera `https://*.goatcounter.com` em `img-src`.
- `intro.js`: a abertura com o sol da marca nascendo enquanto o site carrega por trás.
  - Fica no mínimo 2,5 s e no máximo 7 s, e só aparece 1x por sessão (sessionStorage `gsIntro`).
  - Ao terminar, dispara o evento `intro:fim`.
- `preguica.js`: o mascote 3D (Three.js + `guaratibinha.glb?v=8`, textura de 1024 px; cerca de 1,4 MB no fio desde a v=131, recomprimido sem mexer no desenho). Carrega depois do `load` e do `intro:fim`, num momento livre do navegador. O modelo é baixado uma vez só: o `intro.js` começa o download e deixa em `window.__glb`, e o `preguica.js` usa o mesmo arquivo. Com economia de dados, rede 2G ou menos de 2 GB de memória o mascote não carrega (`window.__mascoteOk`, no `intro.js`).
- **Desempenho (v=147, 29/dez):**
  - o CSS da abertura (`.intro`) e a `@font-face` ficam no `<style>` do `index.html`; o `styles.css` entra logo depois da abertura, para não segurar a primeira pintura. O script curto do `<head>` é liberado por sha256 na CSP (do `index.html` e do `netlify.toml`): se mudar uma letra dele, recalcular o hash.
  - o interior das lojas detalhadas (Sorriso, farmácia, IP, Play Kids, GG) fica em `INTERIOR` e só é montado quando a loja chega a uma tela de distância, ou nas folgas depois do primeiro toque (`frMonta`).
  - `guaratibinha.bin` é o `.glb` em gzip (gerado pelo `build.mjs`; o CDN não comprime `.glb`). Navegador sem `DecompressionStream` baixa o `.glb`. Ao trocar o modelo, subir o `?v=` dos dois no `intro.js`.
  - na montagem, usar `TELA.W`/`TELA.H` e `roofTop()` em vez de `innerWidth` e `getComputedStyle`: ler a tela ali força o layout inteiro.
  - cache de 1 ano para css, js, webp, woff2, glb e bin: **imagem trocada precisa de nome novo**; css e js, de `?v=` novo.
- `sky.js`: o céu em canvas, com nuvens, estrelas e pássaros.
- `sw.js`: o service worker, gerado pelo build com versão e data. Guarda o essencial para abrir rápido e aguentar sinal fraco. Desde a v=130, os arquivos com `?v=` (css, js e o mascote) saem do aparelho sem perguntar à rede, porque nunca mudam (a versão nova ganha outro número); as páginas continuam indo à rede primeiro e as imagens se atualizam em segundo plano. Com muita gente ao mesmo tempo, cada visita de volta faz bem menos pedidos.
- `la-taverna/`: o mini-site personalizado da La Taverna (index, taverna.css, taverna.js, img, fonts). Duas famílias de fonte só (Cormorant e Allura; "Cormorant Texto" é a mesma Cormorant com `size-adjust` para o texto corrido). A luz da parede segue o horário da casa (qui a sáb, 19h às 23h; às 23h o emblema pisca e a parede escurece) e, para apresentar fora do horário, `?hora=22:58&dia=6` simula o relógio. A taça gira em perspectiva com o mouse, o dedo ou a inclinação do celular (Android), o líquido balança com física e a taça enche sozinha; ela se serve sozinha ao aparecer. O botão "Postar meu brinde no story" gera um card 1080×1920 em canvas (compartilhar no celular, baixar no computador). No celular as seções ficam numa comanda presa embaixo.
- `assets/`:
  - `marca/`: logo oficial em `sol.webp`, `palavra-creme.webp`, `palavra-verde.webp`, `horizontal-creme.webp`, `vertical-verde.webp` e `icone-32/180/512.png`;
  - `logos/`: logos das lojas;
  - `tex/`: texturas Poly Haven (CC0);
  - `fotos/`;
  - `fonts/`: Jost;
  - `og.png`: imagem de compartilhamento, com a logo oficial;
  - `favicon.svg`;
  - copas de coqueiro: foto de Anoopan, Wikimedia Commons, CC BY 3.0. O crédito está no pé do postal.

### Endereços especiais (QR codes)
- `?porta=<slug>`: é o QR da porta de cada loja. Abre a loja com o aviso "Você está aqui", as vizinhas de verdade e quantos passos até elas.
- `?porta=entrada`: QR da entrada. Mostra "Bem-vindo ao Guaratiba Shopping".
- `#/<slug>`: abre a loja direto. Se a loja tem site próprio, leva até a baía dela.
- `?em=<slug>`: posiciona a varanda na loja.
- `?h=<hora>`: força uma hora, entre 6 e 24.

---

## 6. As 26 lojas (ordem da varanda)

| # | Loja | slug | grupo | observação |
|---|---|---|---|---|
| 1 | Sorriso Baiano | `sorriso-baiano` | manha | site próprio: https://samuelsalomaopassos-source.github.io/sorriso-baiano/?de=shopping |
| 2 | Sander Empórium | `sander-emporium` | manha | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 3 | Nutri Hort Boutique | `nutri-hort` | manha | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 4 | Peixaria Pedro do Peixe | `peixaria-pedro-do-peixe` | manha | só telefone (5573999206693); fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 5 | Armazém do Shopping | `armazem-do-shopping` | manha | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 6 | Farmácia Harmonize | `farmacia-harmonize` | manha | vitrine própria desde 8/dez (v=118): fachada e interior fiéis às fotos (seção 5, "Farmácia Harmonize por fora e por dentro"). Salas 29 e 30; máquina de autoatendimento 24h na frente da 30 (v=119) |
| 7 | IP Moda Acessórios & Variedades | `ip-moda` | moda | vitrine própria desde 8/dez (v=121), loja 24 |
| 8 | IP Moda & Acessórios | `ip-moda-masculina` | moda | vitrine própria desde 8/dez (v=121), loja 19 |
| 9 | Tony's Cortinas | `tonys-cortinas` | moda |  |
| 10 | Leva & Lava | `leva-e-lava` | servicos | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 11 | UtiliLar | `utililar` | servicos | loja 23 desde 29/dez (v=146; antes era a 20), entre o Sander e a IP Moda feminina; fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 12 | Espaço Play Kids | `espaco-play-kids` | servicos | vitrine própria desde 8/dez (v=121), loja 21 |
| 13 | Instituto Oral+ | `instituto-oral-mais` | servicos | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 14 | Salão do Shopping | `salao-do-shopping` | servicos | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 15 | Ancorp | `ancorp` | servicos | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 16 | Klar Tech | `klar-tech` | servicos | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 17 | Grupo Guaratiba | `grupo-guaratiba` | servicos | vitrine própria desde 11/dez (v=125), loja 3; prédio de dois vãos e primeira da varanda desde a v=126 |
| 18 | Imóveis Estruturar | `imoveis-estruturar` | servicos | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 19 | Acarajé Costa Baiana | `acaraje-costa-baiana` | noite | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 20 | Pastelão Paulista | `pastelao-paulista` | noite | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 21 | Sabor Gelado | `sabor-gelado` | noite | só telefone (5573998423223); fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 22 | Wahid Shawarma | `wahid` | noite | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 23 | Crocanteiro's | `crocanteiros` | noite | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 24 | Lampião Burger | `lampiao-burger` | noite | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 25 | Caldos & Cia | `caldos-e-cia` | noite | fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |
| 26 | La Taverna | `la-taverna` | noite | site próprio: la-taverna/; fachada real desde 16/dez (v=132), desenhada desde 16/dez (v=133) |

A Peixaria Pedro do Peixe entra só com a identidade e o telefone. O Manzuko não entra no site do shopping (tem projeto à parte). A Rui Construções (loja 23) saiu da varanda em 13/dez (v=128), e o Empório Raízes da Terra (loja 33) e a Guaratiba Beach (sem sala) saíram em 14/dez (v=129); desde então a Ancorp é a última loja da varanda. A Imóveis Estruturar é a loja 6 e o Pastelão Paulista a 11, como nas plaquinhas dos postes (o `data.js` dizia 5 e 10 até a v=132). Os logos (`rui.webp`, `raizes.webp`, `gbeach.webp`) e as cores do `PLACA` ficaram no repositório sem uso, como os das lojas que saíram antes, e o `build.mjs` não põe os logos no cache. Na v=129 também saiu a fala do Guaratibinha que citava a Guaratiba Beach (no `preguica.src.js` e, à mão, no `site/preguica.js` já montado; o `?v=` do mascote no `app.js` foi para 97).

---

## 7. Identidade visual

- **Logo oficial:** veio no PDF da marca e está aplicada em todo o site: cabeçalho, entrada, totem, frontão, sol do céu, intro, favicon e imagem de compartilhamento.
- **Cores:**
  - amarelo `#EAC955`
  - laranja `#E8913C`
  - água `#57A9BB`
  - celeste `#8ACADA`
  - verde `#12603F`
  - creme `#F2E2CA`
- **Fonte:** Jost (local, em `assets/fonts`).
- **Padrões:**
  - botão `.btn-marca`: selo verde com o sol, texto em caixa alta espaçado, seta e um risco nas 4 cores dos raios;
  - subtítulos da marca: caixa alta espaçada com o risco de 4 cores (`.entrada-sub strong`, `.loja-cols h3`, `.dir-lista h3`, `.tempo h3`, `.pc-kicker`);
  - arquitetura: parede creme de reboco, telhado de telha laranja, colunas de madeira, forro de ripas, luminárias de vime nos pilares e varal de luz à noite.

---

## 8. Decisões tomadas e o que o Samuel RECUSOU (não refazer)

**Fim da varanda = cartão-postal (feito em 3/dez, módulo `Postal` em app.js e bloco "o postal do fim da varanda" no CSS).**
- **Como roda:** depois da última loja, a varanda some aos poucos, o postal sobe girando e, com a rolagem, vira sozinho. O botão "virar o postal" também vira.
- **Frente (foto desde 18/dez, v=135):** a fachada de verdade no fim da tarde, de frente para o frontão, vista da faixa de pedestres (foto do Samuel, 18/dez), a pedido dele. É a única foto real da cena: a varanda continua toda desenhada. Dois recortes em `assets/fotos/`: `postal.webp` (deitado, 1125×685, na proporção da arte do postal deitado e da imagem de mandar; o telhado fica abaixo da metade para o título caber no céu) e `postal-em-pe.webp` (1000×1472, celular e tablet em pé, pela `<source media="(max-aspect-ratio:4/5)">`). A foto entra uma vez só (`pinta`), num momento livre do navegador ou quando o postal aparece. Até a v=134 a frente era um desenho em SVG com o céu da hora (manhã, pôr do sol e noite; função `arte()` no histórico do git); a foto é fixa.
- **Título da frente:** "Lembrança do" com a logo. A legenda diz "Praia de Guaratiba · Prado, Bahia · dia, hora".
- **Verso, lado dos avisos:**
  - lojas abertas agora ("22 de 29"), ou que horas as primeiras abrem;
  - música ao vivo (hoje, amanhã ou "toda sexta");
  - os itens da `AGENDA`;
  - "De carro? Estacionamento em frente à varanda";
  - Como chegar (Maps), WhatsApp e Instagram.
- **Verso, lado do endereço:**
  - selo com o sol e carimbo dos correios com a data e a hora da visita;
  - "Para você, que passou por aqui", com o endereço;
  - botão "Mandar este postal" (compartilhar nativo, ou WhatsApp com o link).
- **No celular:** o postal fica em pé, e o verso empilha (endereço em cima, avisos embaixo).
- **Botão "Como chegar" (7/dez, v=115):** a linha dos botões (`.pc-acoes`) é um container (`acoes`). Conforme a largura dela, o botão perde a seta (até 352 px), diminui letra, selo e ícones (até 298), perde o selo (até 258) e diminui mais a letra (até 206). Se ainda faltar espaço, o texto quebra em duas linhas em vez de ser cortado. No iOS 15 ou mais antigo, que não tem container query, um bloco `@supports not` aplica tamanhos fixos pela largura da tela. Antes, no iPhone, o texto saía cortado ("COMO CHEGA").
- **Por que não tem evento no fim:** o evento do shopping acontece no meio dele, não no fim. Por isso o fim não tem praça, palco nem viagem no tempo.
- **Desempenho (7/dez, v=114):** a imagem para compartilhar (`geraImagem`) só é montada com a rolagem parada há 800 ms e num momento livre do navegador, em 70% do tamanho (`ESC_POSTAL`, 1260×1755). A arte do cartão (`pinta`) fica pronta antes de a pessoa chegar ao fim. Antes a imagem era montada durante a rolagem e travava o fim da varanda.

**Recusados (NÃO voltar a propor):**
- o mar 3D de alta qualidade (pesado demais);
- a maquete 3D do shopping vista de cima;
- o mapa ilustrado do balneário;
- a "viagem no tempo até sexta" com o HUD de dia e hora;
- os panos ou velas coloridos;
- o telhado marrom;
- o Sorriso Baiano de dois andares;
- as ideias do fim que pareciam "fora do padrão do shopping" ou desproporcionais (poste de placas e outras). O Samuel quer coisas que façam sentido para o shopping real e mantenham a proporção do resto.

**Geografia real:** o mar NÃO fica em frente ao shopping. Ele segue a avenida rumo a Guaratiba, a leste. O Samuel conferiu pelo Google Maps e pelo Street View.

**Sorriso Baiano (2ª loja, logo depois do prédio do Grupo Guaratiba):**
- É uma casa própria, maior que as outras baías, com varanda listrada amarela e interior de café.
- Fachada (v=112, 6/dez): pergolado como a casa é de verdade, vista da calçada. O telhado de telha do shopping continua por cima; na frente, calha de alumínio (`.cs-calha`), toldo de lona preta enrolado e amarrado (`.cs-toldo`), pilares quadrados de madeira rústica (`.cs-pilar`, o da esquerda tomado de folhagem com flores `.cs-trepadeira`, o da direita com cacho rosa `.cs-penca`), a placa redonda luminosa no canto esquerdo (`.cs-luminoso`, com o logo oficial do Café & Bistrô: turbante vinho e faixa dourada, a paleta do manual que mais bate com a placa real; NÃO recolorir pela foto noturna, que puxa para lilás e verde), varal de lâmpadas, cascata de luzinhas na quina direita (`.cs-cascata`) e meio-fio branco (`.cs-meiofio`). Tudo isso só vale com a classe `.pergolado`.
- Para voltar à casa de empena (frontão de tábuas com o logo no meio, até a v=111): no `app.js`, `const FACHADA_SORRISO = "empena";`. O CSS das duas versões convive.
- Atrás e dos lados da casa fica a mesma parede creme do resto do shopping (o céu não pode aparecer nos vãos).
- Interior refeito em 5/dez (v=111) a partir do vídeo e das fotos da casa: `csInterior()` no app.js, em três planos (café `.cs-fundo`, varanda `.cs-varanda` e frente `.cs-frente`), cada um um SVG com `viewBox="-1000 0 2000 1000"` e `slice` (escala pela altura da vitrine, corta só as sobras dos lados). Objetos em centímetros reais, numa perspectiva só (`csY`, `csX`, `csK`). Luzes pelas classes `cs-bulbo`, `cs-halo`, `cs-luz`, `cs-tinta`, `cs-frio` e `cs-filamento`: desde a v=112 ficam acesas sempre que a casa está aberta e crescem ao anoitecer. Fechada, não tem porta de enrolar (a varanda real é aberta): as luzes apagam (placa, varal e cascata também) e as pessoas somem.
- `--px` (posição da vitrine para a paralaxe) é registrada com `@property` como não herdada e repassada só a `.interior` e aos planos: assim a caminhada não recalcula o estilo dos ~2 mil elementos do interior a cada quadro.

**Outros:**
- Entrada: logo, textos proporcionais e botão "Caminhar pela varanda" no padrão `.btn-marca`.
- Dica "Deslize pra caminhar" (só no celular): pílula fixa embaixo, centralizada, com a mãozinha animada. Aparece depois da intro e some no primeiro passo. Não pode ficar em cima do botão.
- Grama do canteiro: touceiras de capim ornamental em degradê (escuro na base, claro na ponta).
- Telhado: telha laranja original.

---

## 9. Como o Samuel gosta de trabalhar (resumo)

- Português do Brasil. Mensagens escritas no nome dele (ex.: WhatsApp para lojistas) vão SEM emoji, com tom natural.
- Quer detalhes com significado, ligados à marca, e interações que tenham a ver com o conceito. O nível de qualidade são sites de referência premium.
- Prefere 3D e visuais feitos em código. Higgsfield (IA) só com plano aprovado antes: o que gerar, por quê e custo. Assets em 2K no máximo.
- Antes de publicar ou lançar um site: rodar a revisão de segurança `lancar-site` (27 proteções) e entregar o relatório.
- Avalia pelos prints e pelo celular. Ser honesto quando algo não ficou bom.
- Quando ele recusa algo, desfazer exatamente como estava antes, sem "melhorias" no lugar.

---

## 10. Pendências (em ordem de prioridade)

1. **Confirmar com a gerente de marketing:**
   - [ ] horário da música ao vivo (hoje está sexta, 20h–24h, em `data.js > SHOPPING.musica`);
   - [ ] o aviso "Estacionamento em frente à varanda", tirado do Street View;
   - [ ] as datas e a programação de Natal, Réveillon e Carnaval (trocar na `AGENDA`; o postal atualiza sozinho);
   - [ ] a foto aérea do shopping, se vier.
3. **Sites personalizados das lojas:** reunião e site pronto até 8/dez (modelo: La Taverna).
4. **Sorriso Baiano:** confirmar o horário real com a dona (o cadastrado desde a v=124, 7h–22h todos os dias, ainda é estimado; a v=124 foi feita só na `main` pela sessão da nuvem e passou para a `fonte` em 11/dez, junto com a v=125; ela funciona do fim da tarde para a noite). Trocar `h` e tirar `est` no `data.js`.
5. **Revisão de segurança `lancar-site`:** feita de novo em 15/dez (v=130), sem item crítico. O `robots.txt` e o `sitemap.xml` apontam para o domínio (desde a v=134 eles saem da `fonte`, como o resto); CSP por `<meta>` e, desde a ida para a Hostinger (18/dez), cabeçalhos pelo `.htaccess` (HSTS de 1 ano, `frame-ancestors 'none'`, `X-Frame-Options`, `nosniff`, Referrer-Policy e Permissions-Policy), http e www indo para https sem www; `connect-src` libera só o Open-Meteo; os 22 links que abrem nova aba têm `noopener`; nenhum segredo nos 175 commits; `.git`, build, LEIAME e ferramentas dão 404 no ar. Teste de carga leve: 3 rodadas de 30 visitas ao mesmo tempo, sem erro, tudo do cache do CDN. Primeira visita: cerca de 2,9 MB, sendo 1,4 MB do mascote (desde a v=131; antes eram 3,6 e 2,2 MB). Na Hostinger o CDN não comprime o `.glb` (nem com `SetOutputFilter DEFLATE` no `.htaccess`), então o mascote chega com 1,9 MB em vez de 1,5 MB.
6. **Domínio:** `shoppingguaratiba.com` desde a v=134 (`canonical`, `og:url`, `og:image` do index e da La Taverna, `robots.txt`, `sitemap.xml`, o `SITE` do postal no `app.js` e o `assets/marca/qr-site.png`). Os QR codes impressos devem levar `https://shoppingguaratiba.com/`. Se a hospedagem mudar, o domínio continua e só o DNS na Hostinger muda.
7. **Depois do lançamento:**
   - casa "Em breve" para o Mercadinho do Ricardo;
   - fachadas reais (v=133, seção 5): falta a foto da Tony's Cortinas (a única ainda com a vitrine padrão); fotos novas da Lampião (mesas, cadeiras e lixeira na frente dos adesivos) e da Oral+ ajudariam a conferir o desenho. No Salão, o começo de duas linhas do cartaz fica atrás do puxador na foto e foi completado como "Mirra Cosméticos" e "ou L'Oréal" [A CONFIRMAR]. Com a foto nova: medir o adesivo em cm e acertar a função da loja em `FR_VIDRO`.
8. **Precache:** o `build.sh` põe no service worker todos os arquivos de `logos/` e `marca/`, inclusive alguns que nenhuma página usa. O `build.mjs` (Windows) já filtra; se usar o `build.sh`, filtrar nele também.
9. **Medição:** criar a conta no GoatCounter, pôr o código em `GC_CODIGO` (app.js) e publicar.
10. **Hospedagem e previsão do tempo:** desde 18/dez o site está na Hostinger (ver a seção 2), o que resolve o limite de 100 GB por mês e as regras do GitHub Pages contra hospedar negócio. O `site/netlify.toml` ficou sem uso (o build não o copia para a `main`); se a CSP do `index.html` mudar, mudar também ali, caso o Netlify volte a ser opção. Ainda pendente [decisão do Samuel]: o Open-Meteo de graça é só para uso não comercial (com as lojas pagando para aparecer, o site fica do lado comercial); as opções são o plano pago dele ou outra fonte de previsão. O crédito "Previsão e maré: Open-Meteo" (CC BY 4.0) fica no painel do tempo, com link.
11. **Mascote:** resolvido na v=131 (16/dez). O `guaratibinha.glb` foi recomprimido pelo `ferramentas/preguica/comprime.mjs` (meshopt no nível alto, posições e UV em 11 bits): mesma malha de 79 mil triângulos, mesmos ossos, animações, nomes e textura, e caiu de 2,2 para 1,4 MB no fio. Simplificar a malha não serve: a textura deste modelo tem emendas demais e, de 12 a 63 mil triângulos, o rosto estraga (o sorriso some e aparecem manchas nas bochechas). Para ficar mais leve que isso, só refazendo o modelo com menos emendas na textura.
12. **Arquivos sem uso no repositório (apagar só com o ok do Samuel):** logos de lojas que saíram (`rui`, `raizes`, `gbeach`) e antigos (`beachpet`, `lilu`, `pane`, `ipmoda`), `assets/fotos/` (4 fotos), `marca/palavra-verde` e `vertical-verde`, `la-taverna/img/tintos-640.webp`. Não pesam para quem visita (não entram no precache).

---

## 11. Ferramentas de print (ferramentas/prints/)

Precisam de `google-chrome` headless e sobem um servidor local na porta 8765, servindo a pasta `site/`. Ajuste os caminhos `cd /home/claude/shop/site` e `/tmp/intro` dentro dos scripts.

- `run2.sh 1440 820 nome b-<slug>`: print do computador centralizado numa loja. Salva `h-nome.jpg`.
- `runp.sh 390 844 nome <p> <hora>`: print do postal na posição `p` (0 = começo do fim da varanda, ~0.35 = frente, 1 = verso) e na hora informada. Salva `p-nome.jpg`.
- `multi.mjs W H hora tag:b-<slug>[:aberta|fechada][:deslocamento]`: várias fotos numa sessão só do Chrome (servidor já rodando). `aberta` força a loja aberta; o deslocamento (em telas, ex.: 0.3) tira a loja do centro para ver a paralaxe e as placas de bandeira. Salva `m-tag.jpg`.
- `peca.mjs "<seletor>" largura altura saida.png`: fotografa um pedaço isolado e grande (ex.: a placa do Play Kids).
- Medidas padrão: celular 390×844 e computador 1440×820.

---

## 12. Teste para provar que a sessão nova está funcionando

Peça ao Claude da conversa nova:
> Leia o HANDOFF.md, prepare a sessão (repositório com acesso de escrita, as duas branches e o esbuild), mude na AGENDA o texto de Natal para "Natal e Réveillon: programação em breve, fique de olho", publique e me mande um print do verso do postal no celular.

Se ele fizer tudo certo (publicar na `main`, salvar na `fonte` e mostrar o print), a passagem de bastão funcionou.
