#!/bin/sh
# Maakt public/thumbs/mijnleven.webp en public/og/mijnleven.jpg uit tools/mijnleven-beeld.html.
# Start zelf even een server op de projectmap (de dev-server van Vite laat een pagina in tools/
# geen modules uit public/ laden). Nodig: Google Chrome, cwebp. Gebruik: sh tools/mijnleven-beeld.sh
set -e
cd "$(dirname "$0")/.."
port=3078
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp=$(mktemp -d)
python3 -m http.server "$port" --bind 127.0.0.1 >/dev/null 2>&1 &
server=$!
trap 'kill "$server"; wait "$server" 2>/dev/null || true; rm -rf "$tmp"' EXIT
sleep 1
shot() {
  "$chrome" --headless --hide-scrollbars --user-data-dir="$tmp/profiel" --virtual-time-budget=5000 \
    --window-size="$1" --screenshot="$tmp/$2.png" "http://127.0.0.1:$port/tools/mijnleven-beeld.html$3" 2>/dev/null
}
shot 960,540 thumb ""
shot 1200,630 og "?og=1"
cwebp -quiet -q 82 "$tmp/thumb.png" -o public/thumbs/mijnleven.webp
sips -s format jpeg -s formatOptions 85 "$tmp/og.png" --out public/og/mijnleven.jpg >/dev/null
sips -g pixelWidth -g pixelHeight public/thumbs/mijnleven.webp public/og/mijnleven.jpg
