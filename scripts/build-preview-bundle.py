#!/usr/bin/env python3
"""Gabungkan halaman preview 3D menjadi satu file HTML untuk Orca artifact (D-017).

Pakai: scripts/build-preview-bundle.py [ref-git]   (default: branch 3d)
Hanya isi yang sudah di-commit yang ikut. Output: .share/luma-3d-preview.html
"""
import base64, gzip, io, json, mimetypes, pathlib, subprocess, sys, tarfile, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
REF = sys.argv[1] if len(sys.argv) > 1 else '3d'
OUT = ROOT / '.share' / 'luma-3d-preview.html'


def sub(text, old, new, count=1):
    assert text.count(old) >= 1, f'pola tidak ditemukan: {old!r}'
    return text.replace(old, new) if count == 0 else text.replace(old, new, count)


with tempfile.TemporaryDirectory() as tmp:
    tar = subprocess.check_output(['git', '-C', str(ROOT), 'archive', REF, 'design/3d/preview'])
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp)
    src = pathlib.Path(tmp) / 'design/3d/preview'
    read = lambda name: (src / name).read_text()

    assets = {}
    for f in sorted((src / 'assets').rglob('*')):
        if f.is_file() and f.name != '.DS_Store':
            data = f.read_bytes()
            assert not data.startswith(b'version https://git-lfs'), f'LFS belum terisi: {f}'
            mime = {'.glb': 'model/gltf-binary', '.webp': 'image/webp', '.svg': 'image/svg+xml',
                    '.json': 'application/json'}.get(f.suffix) or mimetypes.guess_type(f.name)[0] or 'application/octet-stream'
            packed = f.suffix == '.glb'  # GLB dikompres gzip agar muat di batas 10 MB Orca
            if packed:
                data = gzip.compress(data, 9, mtime=0)
            assets[f.relative_to(src).as_posix()] = [mime, base64.b64encode(data).decode(), int(packed)]

    def module(name, exports):
        body = read(name).replace('\nexport const ', '\nconst ')
        return f'const {{ {exports} }} = (() => {{\n{body}\nreturn {{ {exports} }};\n}})();\n'

    app = read('app.js')
    app = sub(app, "import { PRODUCTS, BACKGROUNDS } from './products.js';", '')
    app = sub(app, "import { LOOKS } from './looks.js';", '')
    app = sub(app, 'new GLTFLoader().loadAsync(p.model),',
              "gunzip(assetBytes(p.model)).then((b) => new GLTFLoader().parseAsync(b, '')),")
    app = sub(app, 'fetch(p.metaUrl).then((r) => (r.ok ? r.json() : null)).catch(() => null),',
              'Promise.resolve(JSON.parse(new TextDecoder().decode(assetBytes(p.metaUrl)))),')
    app = sub(app, 'if (!el.refImg.src.endsWith(src)) el.refImg.src = src;',
              'if (el.refImg.dataset.path !== src) { el.refImg.dataset.path = src; el.refImg.src = assetUrl(src); }')
    app = sub(app, "history.replaceState(null, '', url);", "try { history.replaceState(null, '', url); } catch {}")

    helpers = (
        f'const ASSETS = {json.dumps(assets, separators=(",", ":"))};\n'
        "const assetUrl = (p) => `data:${ASSETS[p][0]};base64,${ASSETS[p][1]}`;\n"
        'const assetBytes = (p) => Uint8Array.from(atob(ASSETS[p][1]), (c) => c.charCodeAt(0));\n'
        "const gunzip = (u8) => new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();\n"
    )
    imports = [l for l in app.splitlines() if l.startswith('import ')]
    rest = '\n'.join(l for l in app.splitlines() if not l.startswith('import '))
    script = '\n'.join(imports) + '\n' + helpers + module('products.js', 'PRODUCTS, BACKGROUNDS') \
        + module('looks.js', 'LOOKS') + rest
    assert '</script' not in script

    logo = 'assets/brand/luma-logo.svg'
    logo_url = f'data:{assets[logo][0]};base64,{assets[logo][1]}'
    html = read('index.html')
    html = sub(html, '<link rel="stylesheet" href="styles.css">', f'<style>\n{read("styles.css")}\n</style>')
    html = sub(html, logo, logo_url, count=0)
    html = sub(html, '<script type="module" src="app.js"></script>', f'<script type="module">\n{script}\n</script>')

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html)
assert OUT.stat().st_size <= 10 * 1024 * 1024, 'melewati batas konten Orca artifact (10 MB)'
sha = subprocess.check_output(['git', '-C', str(ROOT), 'rev-parse', '--short', REF], text=True).strip()
print(f'{OUT} ({OUT.stat().st_size / 1048576:.2f} MB) dari {REF}@{sha}')
