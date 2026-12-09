# Letreiros vetoriais (LR_G no app.js)

Os letreiros da IP Moda e do Espaço Play Kids são contornos de fontes livres (OFL), gerados uma vez e colados no `app.js` como `LR_G`:

- IP Moda: Cinzel 700 ("IP", "MODA") e Cinzel 600 ("& ACESSÓRIOS", "ACESSÓRIOS & VARIEDADES", "BEM-VINDO").
- Play Kids: Baloo 2 800 ("ESPAÇO", "PLAYKIDS"), uma letra por path para colorir cada uma.
- Palmeira do logo da IP: vetorizada (potrace) do `assets/logos/ipmoda.webp`, normalizada para o anel com raio ~93.

Como gerar de novo:

```bash
mkdir -p /tmp/fontes && cd /tmp/fontes && npm i @fontsource/cinzel @fontsource/baloo-2
pip install --break-system-packages brotli fonttools
python3 glifos.py node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff2 "MODA" 100 9
```

Argumentos: fonte, texto, tamanho do eme (100) e espaço extra entre letras. Espaçamentos usados (medidos nas fotos):
IP -3, MODA 9 (masculina) e -6 (feminina), "& ACESSÓRIOS" 25, "ACESSÓRIOS & VARIEDADES" 7, BEM-VINDO 8, ESPAÇO -9, PLAYKIDS -11.
Os números são arredondados para inteiros (só "IP" com uma casa).
