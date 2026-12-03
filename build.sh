#!/bin/bash
# copia o site para o repositório, minifica css/js e gera o service worker com a lista do essencial
set -e
SRC=/home/claude/shop/site; DST=/home/claude/guaratiba-shopping; ESB=/tmp/esb/node_modules/.bin/esbuild
python3 - "$SRC" "$DST" <<'PY'
import sys, os, shutil
src, dst = sys.argv[1:3]
manter = {'.git', '.nojekyll', 'robots.txt', 'sitemap.xml'}
for n in os.listdir(dst):
    if n in manter: continue
    p = os.path.join(dst, n); shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
ign = shutil.ignore_patterns('.taste-skill', 'credits.json', 'netlify.toml', '*.pyc')
for n in os.listdir(src):
    if n in manter or n in ('.taste-skill', 'credits.json', 'netlify.toml'): continue
    s, d = os.path.join(src, n), os.path.join(dst, n)
    shutil.copytree(s, d, ignore=ign) if os.path.isdir(s) else shutil.copy2(s, d)
PY
for f in app.js sky.js data.js intro.js la-taverna/taverna.js; do $ESB "$DST/$f" --minify --target=es2019 --allow-overwrite --outfile="$DST/$f" --log-level=warning; done
for f in styles.css la-taverna/taverna.css; do $ESB "$DST/$f" --minify --allow-overwrite --outfile="$DST/$f" --log-level=warning; done
cd "$DST"
VER=$(date +%Y%m%d%H%M)
python3 - "$VER" <<'PY'
import sys, re, json, os
ver=sys.argv[1]
h=open('index.html').read()
ess=['./','index.html']+re.findall(r'(?:href|src)="((?:styles\.css|data\.js|sky\.js|app\.js|intro\.js)\?v=\d+)"',h)
ess+=['assets/fonts/jost-latin.woff2','assets/favicon.svg']
ess+=['assets/tex/'+f for f in sorted(os.listdir('assets/tex'))]
ess+=['assets/logos/'+f for f in sorted(os.listdir('assets/logos'))]
ess+=['assets/marca/'+f for f in sorted(os.listdir('assets/marca'))]
ess+=['assets/copa-c.webp','assets/copa-d.webp','assets/copa-e.webp','assets/coqueiro-copa-p.webp']
ess=[e for e in ess if e in ('./',) or os.path.exists(e.split('?')[0])]
s=open('sw.js').read().replace('__VERSAO__',ver).replace('__ESSENCIAL__',json.dumps(ess))
open('sw.js','w').write(s); print('sw', ver, len(ess), 'itens')
PY
$ESB sw.js --minify --allow-overwrite --outfile=sw.js --log-level=warning
du -sh --exclude=.git .
