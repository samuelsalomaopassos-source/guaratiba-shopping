// Arquivos para buscadores e agentes de IA, gerados a partir do data.js (roda sozinho no build.mjs).
// Uso avulso: node ferramentas/agentes/gera.mjs   (na raiz da fonte)
// Escreve em site/: o bloco JSON-LD do index.html (entre <!--ld--> e <!--/ld-->), o llms.txt e o lastmod do sitemap.xml.
// Horários marcados como estimativa (est:true) ficam de fora do JSON-LD e aparecem como "a confirmar" no llms.txt.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const SITE = path.join(RAIZ, "site");
const URL_SITE = "https://shoppingguaratiba.com/";
const ler = f => fs.readFileSync(path.join(SITE, f), "utf8");
const grava = (f, t) => fs.writeFileSync(path.join(SITE, f), t);

const ctx = { window: {} };
vm.runInNewContext(ler("data.js"), ctx);
const S = ctx.window.SHOPPING, LOJAS = ctx.window.LOJAS, GRUPOS = ctx.window.GRUPOS;

const DIAS_EN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const DIAS_PT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const hh = h => { const H = Math.floor(h) % 24, M = Math.round((h % 1) * 60); return `${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}`; };
const hPt = h => { const H = Math.floor(h) % 24, M = Math.round((h % 1) * 60); return M ? `${H}h${String(M).padStart(2, "0")}` : `${H}h`; };
// "0,2-6 16-23" -> dias [0,2,3,4,5,6], 16 às 23
const regra = r => {
  const [d, t] = r.split(" "), dias = [];
  d.split(",").forEach(p => { const [a, b] = p.split("-").map(Number); for (let i = a; i <= (b ?? a); i++) dias.push(i); });
  const [ab, fe] = t.split("-").map(Number);
  return { dias, ab, fe };
};
const diasTxt = (dias, nomes) => dias.length === 7 ? (nomes === DIAS_EN ? "Mo-Su" : "todos os dias") : dias.map(d => nomes[d]).join(nomes === DIAS_EN ? "," : ", ");
const tel = n => "+" + n;
const ig = u => `https://www.instagram.com/${u}/`;
const urlLoja = l => l.site === "la-taverna/" ? URL_SITE + "la-taverna/" : `${URL_SITE}#/${l.slug}`;
const rotulo = l => l.salas ? `Lojas ${l.salas}` : l.num ? `Loja ${l.num}` : "";
const tipo = l => l.grupo === "noite" || l.slug === "sorriso-baiano" ? "FoodEstablishment" : "Store";

const endereco = { "@type": "PostalAddress", streetAddress: "Av. Itália", addressLocality: "Prado", addressRegion: "BA", addressCountry: "BR" };
const shopping = {
  // ShoppingCenter já é um LocalBusiness; o tipo explícito ajuda leitores que só procuram LocalBusiness/Organization
  "@type": ["ShoppingCenter", "LocalBusiness"],
  "@id": URL_SITE + "#shopping",
  name: S.nome,
  slogan: S.slogan,
  description: `Centro comercial na Praia de Guaratiba, em Prado (BA), com ${LOJAS.length} lojas e serviços numa varanda só: café, mercado, moda, serviços, comida e bebida.`,
  url: URL_SITE,
  logo: URL_SITE + "assets/marca/icone-512.png",
  image: URL_SITE + "assets/og.png",
  telephone: tel(S.whatsapp),
  address: { ...endereco, streetAddress: "Av. Itália, Praia de Guaratiba" },
  hasMap: S.maps,
  sameAs: [ig(S.instagram)],
  contactPoint: [{ "@type": "ContactPoint", contactType: "customer service", telephone: tel(S.whatsapp), url: "https://wa.me/" + S.whatsapp, availableLanguage: "pt-BR" }],
  containsPlace: LOJAS.map(l => ({ "@id": URL_SITE + "#loja-" + l.slug })),
};
const lojas = LOJAS.map(l => {
  const n = { "@type": tipo(l), "@id": URL_SITE + "#loja-" + l.slug, name: l.nome, description: l.texto, url: urlLoja(l), containedInPlace: { "@id": URL_SITE + "#shopping" }, address: endereco };
  if (l.logo) n.image = `${URL_SITE}assets/logos/${l.logo}.webp`;
  const fone = l.wa || l.tel; if (fone) n.telephone = tel(fone);
  const same = [l.ig && ig(l.ig), l.site && /^https:/.test(l.site) && l.site.split("?")[0], l.link].filter(Boolean);
  if (same.length) n.sameAs = same;
  if (!l.est) n.openingHours = l.h.map(regra).map(r => `${diasTxt(r.dias, DIAS_EN)} ${hh(r.ab)}-${hh(r.fe)}`);
  if (l.tem) n.keywords = l.tem.join(", ");
  return n;
});
const ld = {
  "@context": "https://schema.org",
  "@graph": [
    shopping,
    { "@type": "WebSite", "@id": URL_SITE + "#site", url: URL_SITE, name: S.nome, inLanguage: "pt-BR", publisher: { "@id": URL_SITE + "#shopping" } },
    { "@type": "WebPage", "@id": URL_SITE + "#pagina", url: URL_SITE, name: `${S.nome} · ${S.slogan.replace(/!$/, "")}`, isPartOf: { "@id": URL_SITE + "#site" }, about: { "@id": URL_SITE + "#shopping" }, inLanguage: "pt-BR" },
    { "@type": "AboutPage", "@id": URL_SITE + "sobre/#sobre", url: URL_SITE + "sobre/", name: `Sobre o ${S.nome}`, about: { "@id": URL_SITE + "#shopping" }, isPartOf: { "@id": URL_SITE + "#site" }, inLanguage: "pt-BR" },
    { "@type": "ContactPage", "@id": URL_SITE + "sobre/#contato", url: URL_SITE + "sobre/#contato", name: `Contato do ${S.nome}`, about: { "@id": URL_SITE + "#shopping" }, isPartOf: { "@id": URL_SITE + "#site" }, inLanguage: "pt-BR" },
    { "@type": "ItemList", "@id": URL_SITE + "#lojas", name: `Lojas do ${S.nome}`, numberOfItems: LOJAS.length, itemListElement: LOJAS.map((l, i) => ({ "@type": "ListItem", position: i + 1, item: { "@id": URL_SITE + "#loja-" + l.slug } })) },
    ...lojas,
  ],
};
// "</" escapado para o JSON nunca fechar o <script> antes da hora
const bloco = `<!--ld--><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script><!--/ld-->`;
const idx = ler("index.html");
if (!/<!--ld-->[\s\S]*<!--\/ld-->/.test(idx)) throw new Error("index.html sem os marcadores <!--ld--> <!--/ld-->");
grava("index.html", idx.replace(/<!--ld-->[\s\S]*<!--\/ld-->/, bloco));

// llms.txt
const linhaLoja = l => {
  const h = l.h.map(regra).map(r => `${diasTxt(r.dias, DIAS_PT)} ${hPt(r.ab)}–${r.fe >= 24 ? "0h" : hPt(r.fe)}`).join("; ");
  const cont = [l.wa && `WhatsApp ${tel(l.wa)}`, l.tel && `telefone ${tel(l.tel)}`, l.ig && `Instagram @${l.ig}`].filter(Boolean).join(", ");
  return `- [${l.nome}](${urlLoja(l)})${rotulo(l) ? ` (${rotulo(l)})` : ""}: ${l.cat}. ${l.texto.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ")} Horário: ${h}${l.est ? " (estimado, a confirmar)" : ""}.${cont ? " " + cont + "." : ""}`;
};
const llms = `# ${S.nome}

> Centro comercial na Praia de Guaratiba, em Prado (Bahia, Brasil), com ${LOJAS.length} lojas e serviços numa varanda só. "${S.slogan}" O site é uma varanda ilustrada que se percorre rolando a tela; cada loja tem a sua página, com horário em tempo real, contato e como chegar.

- Endereço: ${S.endereco}
- WhatsApp do shopping: ${tel(S.whatsapp)} (https://wa.me/${S.whatsapp})
- Instagram: https://www.instagram.com/${S.instagram}/
- Como chegar: ${S.maps}
- Página de cada loja: ${URL_SITE}#/<slug> (o slug está no link de cada loja abaixo)
- Horários no fuso de Brasília (UTC−3). Os marcados como "estimado" ainda estão sendo confirmados com os lojistas.

## Páginas

- [A varanda (página inicial)](${URL_SITE}): todas as lojas, com o que está aberto agora
- [Sobre e contato](${URL_SITE}sobre/): quem somos, contato, privacidade e uso do site
- [La Taverna](${URL_SITE}la-taverna/): site próprio da La Taverna, loja 13

${GRUPOS.map(g => `## ${g.titulo}\n\n${LOJAS.filter(l => l.grupo === g.id).map(linhaLoja).join("\n")}`).join("\n\n")}

## Optional

- [Mapa do site](${URL_SITE}sitemap.xml)
- Site feito pela [OFFSET studio](https://offsetstudio.com.br)
`;
grava("llms.txt", llms);
// a mesma versão em Markdown, servida no lugar da página inicial quando o agente pede Accept: text/markdown (.htaccess)
grava("index.md", llms);

// sitemap: lastmod com a data do build
const hoje = new Date().toISOString().slice(0, 10);
const urls = [URL_SITE, URL_SITE + "la-taverna/", URL_SITE + "sobre/"];
grava("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc><lastmod>${hoje}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log("agentes: JSON-LD com", ld["@graph"].length, "nós, llms.txt e sitemap", hoje);
