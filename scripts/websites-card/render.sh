#!/bin/sh
# Redraws the /websites link preview from card.html. Needs Google Chrome, `npm ci` and a connection (for the fonts).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
"${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}" --headless=new --user-data-dir="$tmp/profile" \
  --hide-scrollbars --window-size=1200,630 --force-device-scale-factor=1 --virtual-time-budget=8000 \
  --screenshot="$tmp/card.png" "file://$here/card.html"
cd "$here/../.."
node -e 'require("sharp")(process.argv[1]).flatten({background:"#080706"}).jpeg({quality:88,mozjpeg:true}).toFile("src/app/websites/opengraph-image.jpg").then(i=>console.log(i.width+"x"+i.height,Math.round(i.size/1024)+" KB"))' "$tmp/card.png"
