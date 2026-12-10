#!/usr/bin/env bash
# Build for GitHub Pages and push the result to the gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")/.."
BASE_PATH=/desk-buddy-prototype/ npm run build
cp dist/index.html dist/404.html   # deep links like /tasks/T042 load the app
touch dist/.nojekyll
remote=$(git remote get-url origin)
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $(git -C .. rev-parse --short HEAD)"
git push -f "$remote" gh-pages
rm -rf .git
echo "Deployed: https://witxhhaven.github.io/desk-buddy-prototype/"
