set -eu
node build.mjs
cp dist/index.html Sturmwacht.html
cp Sturmwacht.html /workspace/output/Sturmwacht.html
publish=/workspace/sites/sturmwacht/dist
cp Sturmwacht.html "$publish/spiel.html"
zip -q -9 -j "$publish/Sturmwacht.zip" Sturmwacht.html
unzip -t "$publish/Sturmwacht.zip"
unzip -p "$publish/Sturmwacht.zip" Sturmwacht.html > offline-copy.html
cmp offline-copy.html dist/index.html
cp dist/index.html "$publish/Sturmwacht.zip" /workspace/work/dist/
sed -i 's/10 Bosse · 1 Tal/10 Bosse · 3 Welten/g' "$publish/index.html"
git -C /workspace/sites/sturmwacht status --short
