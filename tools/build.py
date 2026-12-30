#!/usr/bin/env python3
"""Prepara il sito: elenco dei file per il funzionamento offline e anteprima per Claude."""
import hashlib, json, os, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / 'web'
files, h = [], hashlib.sha256()
for p in sorted(WEB.rglob('*')):
    if p.is_file() and p.name not in ('sw.js',) and not p.name.startswith('.') and '.well-known' not in p.parts:
        rel = p.relative_to(WEB).as_posix()
        if rel == 'privacy.html':
            continue
        files.append(rel); h.update(rel.encode()); h.update(p.read_bytes())
files = ['./'] + files
version = 'tavolo-' + h.hexdigest()[:10]
tpl = (ROOT / 'tools' / 'sw.template.js').read_text()
(WEB / 'sw.js').write_text(tpl.replace('__VERSION__', version).replace('__FILES__', json.dumps(files, indent=0)))
print('sw.js', version, len(files), 'file')
if '--preview' in sys.argv:
    import re
    out = ROOT / 'dist' / 'preview'
    out.mkdir(parents=True, exist_ok=True)
    html = (WEB / 'index.html').read_text()
    body = html.split('<body>', 1)[1].rsplit('</body>', 1)[0]
    body = '<script>window.__PREVIEW__=true;</script>\n' + body
    fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,700;0,800;1,400&family=Almendra:wght@400;700&family=Uncial+Antiqua&display=swap">\n'
    meta = '<meta name="claude:search" content="Anteprima giocabile della Ludoteca, una raccolta di giochi da tavolo digitali: il gioco di carte delle previsioni, un gioco di tessere medievale, un gioco di carte e agenti nel deserto , un duello di carte tra due città antiche, un gioco di parole a squadre e un gioco cooperativo di indizi. Si gioca contro giocatori automatici o passandosi un telefono, con illustrazioni dipinte, regolamenti e un profilo unico con le statistiche.">\n'
    page = '<title>Ludoteca</title>\n' + meta + fonts + '<link rel="stylesheet" href="app.css">\n' + body
    (out / 'index.html').write_text(page)
    for name in ('feudo.html', 'sabbie.html', 'duello.html', 'rotte.html', 'lanterne.html'):
        f = (WEB / name).read_text()
        f = re.sub(r'(<body[^>]*>)', r'\1\n<script>window.__PREVIEW__=true;</script>', f, count=1)
        f = re.sub(r'(<title>[^<]*</title>)', lambda m: m.group(1) + '\n' + meta, f, count=1)
        f = f.replace('<link rel="manifest" href="manifest.webmanifest">\n', '').replace('<link rel="stylesheet" href="app.css">', fonts + '<link rel="stylesheet" href="app.css">')
        (out / name).write_text(f)
    print('anteprima pronta in', out)
