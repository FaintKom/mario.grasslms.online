#!/bin/sh
# Rebuilds the Line demo from the private tov-trainer repo.
# usage: sh pipeline/line/build.sh <tov-trainer checkout, after npm ci>
# The demo mode of that repo answers every request in the browser from its seed files and leaves the AI out.
# with-ai.html and shots/ next to this script are written by hand and stay as they are.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
src=${1:?usage: sh pipeline/line/build.sh <tov-trainer checkout>}
tmp=$(mktemp -d)
(cd "$src" && npx vite build --mode demo --base=./ --outDir "$tmp" --emptyOutDir)
rm -rf "$here/assets" "$here/index.html"
cp -R "$tmp/assets" "$tmp/index.html" "$here/"
rm -rf "$tmp"
