#!/bin/sh
# Gộp các phần mã nguồn trong src/ rồi đóng gói thành game.js
set -e
cd "$(dirname "$0")"
cat src/p1.js src/p2r.js src/p2.js src/p3.js src/p3r.js src/p3b.js src/p3c.js src/p3d.js src/p3e.js src/p3f.js src/p3g.js src/p3h.js src/p4.js src/p4b.js src/p4n.js src/p4c.js src/p4v.js src/p4w.js src/p4m.js src/p5a.js src/p5b.js src/p5s.js src/p5c.js src/p5d.js src/p5f.js src/p6.js src/p6b.js src/p6c.js src/p6d.js src/p6e.js src/p6f.js src/p6g.js src/p6r.js src/p6h.js src/p6k.js src/p7.js > src/main.js
npx esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=game.js --log-level=warning
rm src/main.js
echo "Đã tạo game.js"
