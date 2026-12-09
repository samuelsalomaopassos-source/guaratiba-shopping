"""Converte texto em contornos SVG (um path por letra), para os letreiros desenhados em código.
uso: python3 glifos.py fonte.woff2 "TEXTO" [tamanho_em=100] [espaco_extra=0]
Saída JSON: {"w": largura_total, "cap": altura_das_maiusculas, "g": [[letra, x, path], ...]}
Coordenadas com y para baixo (SVG), linha de base em y=0."""
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

fonte, texto = sys.argv[1], sys.argv[2]
em = float(sys.argv[3]) if len(sys.argv) > 3 else 100
extra = float(sys.argv[4]) if len(sys.argv) > 4 else 0
f = TTFont(fonte)
upm = f["head"].unitsPerEm
k = em / upm
cmap = f.getBestCmap()
gs = f.getGlyphSet()
hmtx = f["hmtx"]
# kerning simples (tabela kern ou GPOS par simples não tratado: só a tabela kern, se houver)
x = 0.0
saida = []
cap = getattr(f["OS/2"], "sCapHeight", 0) * k


def fmt(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


for ch in texto:
    if ch == " ":
        x += hmtx[cmap[32]][0] * k + extra
        continue
    gname = cmap.get(ord(ch))
    if gname is None:
        raise SystemExit(f"sem glifo para {ch!r}")
    pen = SVGPathPen(gs, ntos=fmt)
    tp = TransformPen(pen, (k, 0, 0, -k, x, 0))
    gs[gname].draw(tp)
    saida.append([ch, round(x, 1), pen.getCommands()])
    x += hmtx[gname][0] * k + extra
print(json.dumps({"w": round(x - extra, 1), "cap": round(cap, 1), "g": saida}, ensure_ascii=False))
