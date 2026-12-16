# Recortes das fachadas reais (v=132, 16/dez)

> Sem uso desde a v=133 (16/dez): a pedido do Samuel, nada na varanda é foto. A placa de cima voltou a ser a de madeira com o
> logo e os adesivos dos vidros são desenhados no app.js (`FR_VIDRO`). A tabela abaixo continua valendo para achar a foto de
> cada loja na hora de conferir um desenho.

`recortes.mjs` tira das fotos de frente das lojas o letreiro (a faixa de poste a poste, 436 cm) e os adesivos opacos dos vidros,
corrige a perspectiva e grava em WebP em `site/assets/fachadas/`. Onde a loja mandou o logo oficial em alta (Oral+, Leva & Lava,
Sander e Peixaria), o logo de `site/assets/logos/` entra por cima do recorte. Precisa do ffmpeg no PATH.

```
node recortes.mjs <pasta com f01.jpg ... f25.jpg> <fonte>/site/assets/fachadas <fonte>/site/assets/logos [só-este-nome]
```

As fotos não ficam no repositório: são as de 16/dez em `assets/fotos-fachadas/` da pasta do cliente. Para rodar, copie cada uma
com o nome fNN.jpg desta tabela (a f15, f16, f19, f22 e f25 são das lojas que já eram desenhadas, e a f20 é da Rui Construções,
que saiu da varanda):

| fNN | loja | foto original |
|---|---|---|
| f01 | Wahid | WhatsApp Image 2026-12-16 at 11.55.43 (1).jpeg |
| f02 | Imóveis Estruturar | WhatsApp Image 2026-12-16 at 11.55.43 (2).jpeg |
| f03 | Acarajé Costa Baiana | WhatsApp Image 2026-12-16 at 11.55.43 (3).jpeg |
| f04 | Instituto Oral+ | WhatsApp Image 2026-12-16 at 11.55.43.jpeg |
| f05 | Leva & Lava | WhatsApp Image 2026-12-16 at 11.55.44 (1).jpeg |
| f06 | Pastelão Paulista | WhatsApp Image 2026-12-16 at 11.55.44 (2).jpeg |
| f07 | Salão do Shopping | WhatsApp Image 2026-12-16 at 11.55.44.jpeg |
| f08 | Nutri Hort | WhatsApp Image 2026-12-16 at 11.55.45.jpeg |
| f09 | Sabor Gelado | WhatsApp Image 2026-12-16 at 11.55.47 (1).jpeg |
| f10 | La Taverna | WhatsApp Image 2026-12-16 at 11.55.47.jpeg |
| f11 | Caldos & Cia | WhatsApp Image 2026-12-16 at 11.55.48 (1).jpeg |
| f12 | Peixaria Pedro do Peixe | WhatsApp Image 2026-12-16 at 11.55.48 (2).jpeg |
| f13 | Crocanteiro's | WhatsApp Image 2026-12-16 at 11.55.48.jpeg |
| f14 | Lampião Burger | WhatsApp Image 2026-12-16 at 11.55.49.jpeg |
| f15 | IP Moda masculina | WhatsApp Image 2026-12-16 at 11.55.50.jpeg |
| f16 | Espaço Play Kids | WhatsApp Image 2026-12-16 at 11.55.51 (1).jpeg |
| f17 | Sander Empórium | WhatsApp Image 2026-12-16 at 11.55.51 (2).jpeg |
| f18 | UtiliLar | WhatsApp Image 2026-12-16 at 11.55.51.jpeg |
| f19 | IP Moda feminina | WhatsApp Image 2026-12-16 at 11.55.52 (1).jpeg |
| f20 | Rui Construções (saiu) | WhatsApp Image 2026-12-16 at 11.55.52.jpeg |
| f21 | Klar Tech | WhatsApp Image 2026-12-16 at 11.55.53 (1).jpeg |
| f22 | Farmácia Harmonize | WhatsApp Image 2026-12-16 at 11.55.53 (2).jpeg |
| f23 | Armazém do Shopping | WhatsApp Image 2026-12-16 at 11.55.53.jpeg |
| f24 | Ancorp | WhatsApp Image 2026-12-16 at 11.55.54 (1).jpeg |
| f25 | Farmácia Harmonize | WhatsApp Image 2026-12-16 at 11.55.54.jpeg |

Medidas de cada foto (no começo do script): as bordas de fora dos dois postes do módulo (436 cm), o chão e o topo do vidro
(268 cm). Com uma foto nova, acerte essas medidas, rode só a loja dela e, se o recorte mudar de altura, acerte a `placa` dela
no objeto `FR` do `app.js` (a base é onde o pé da placa assenta na viga, a 292 cm).
