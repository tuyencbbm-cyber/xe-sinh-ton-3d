#!/usr/bin/env python3
"""Đóng gói game cho PlayDrop: dist/playdrop/ (thư mục) và dist/xe-sinh-ton-3d.zip.
Chạy sau `npm run build`:  python3 scripts/playdrop-pack.py"""
import json, os, shutil, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'dist', 'playdrop')
shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, 'assets'))
shutil.copy(os.path.join(ROOT, 'playdrop', 'catalogue.json'), OUT)
for f in ('index.html', 'game.js'):
    shutil.copy(os.path.join(ROOT, f), OUT)
for f in sorted(os.listdir(os.path.join(ROOT, 'assets'))):
    if f.endswith('.txt'):
        shutil.copy(os.path.join(ROOT, 'assets', f), os.path.join(OUT, 'assets'))
shutil.copytree(os.path.join(ROOT, 'playdrop', 'listing'), os.path.join(OUT, 'listing'))
cat = json.load(open(os.path.join(OUT, 'catalogue.json')))
files = []
for d, _, fs in os.walk(OUT):
    for f in fs:
        files.append(os.path.relpath(os.path.join(d, f), OUT).replace(os.sep, '/'))
app = cat['apps'][0]
lst = app['listing']
claimed = {lst['icon'], lst['heroLandscape'], lst['heroPortrait'], *lst['screenshotsLandscape']}
for f in files:
    if f.startswith('listing/') and f not in claimed:
        raise SystemExit('Ảnh không được khai báo trong catalogue.json: ' + f)
for f in claimed:
    if f not in files:
        raise SystemExit('Thiếu ảnh: ' + f)
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in files)
zp = os.path.join(ROOT, 'dist', app['name'] + '.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(files):
        z.write(os.path.join(OUT, f), f)
print(f'{len(files)} tệp, {size/1048576:.1f} MiB -> {zp} ({os.path.getsize(zp)/1048576:.1f} MiB), phiên bản {app["version"]}')
