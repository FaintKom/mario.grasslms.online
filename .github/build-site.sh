#!/bin/sh
# Assembles the Pages site: the portfolio as it is, plus the games from the private repos under games/.
# Used by .github/workflows/pages.yml; runs the same way locally for a preview.
# usage: build-site.sh <portfolio checkout> <2d-project checkout> <cardgame checkout, built> <output dir>
set -eu
site=$1 games2d=$2 cardgame=$3 out=$4

mkdir -p "$out"
(cd "$site" && tar cf - --exclude=./.git --exclude=./.github .) | (cd "$out" && tar xf -)

g="$out/games"
# the same folders hub/Dockerfile ships to the live server; the games import ../shared/tg-game.js
for name in shared novel crown survivor leafpile colorbus holetown mergewall floorit icebreaker; do
  cp -R "$games2d/prototypes/$name" "$g/$name"
done
# development-only files, no game loads them; NOTICE.md and LICENSE stay with the assets they cover
find "$g" -type d \( -name tools -o -name screenshots -o -name node_modules \) -prune -exec rm -rf {} +
find "$g" -type f \( -name '*.py' -o -name check.mjs -o -name package.json -o -name .gitignore \
  -o \( -name '*.md' ! -name NOTICE.md \) \) -delete
# games/covers/ in this repo holds the Inkroll cover (a screenshot); the rest come from the hub
mkdir -p "$g/covers" && cp "$games2d"/hub/covers/* "$g/covers/"

cp -R "$cardgame/dist" "$g/inkroll"
