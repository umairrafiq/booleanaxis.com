#!/usr/bin/env bash
# Publish an Android build on booleanaxis.com/apps/.
#
#   tools/publish-android.sh <app.apk> <category> [release-tag]
#
# Uploads the APK as <Name>-<version>.apk to a GitHub Release on umairrafiq/booleanaxis.com
# (default tag: android-<today>, created if missing) and adds or updates its entry in apps/apps.json:
# version, file, url, size, sha256, minimum Android, date. The entry is matched by package name,
# so a new version replaces the old one. A new app gets a placeholder description and icon path;
# edit them in apps/apps.json (and put the icon in apps/icons/) before committing.
#
# Categories are the ids in apps/apps.json "categories" (games, social, education, productivity,
# personalization, driving). A new id adds a new vertical with its name taken from the id.
#
# It does not commit or push: review `git diff`, then commit and push to publish.
set -euo pipefail

apk=${1:?usage: $0 <app.apk> <category> [release-tag]}
cat=${2:?usage: $0 <app.apk> <category> [release-tag]}
tag=${3:-android-$(date +%F)}
repo=umairrafiq/booleanaxis.com
root=$(cd "$(dirname "$0")/.." && pwd)
aapt2=$(ls -d "$HOME"/android-sdk/build-tools/*/aapt2 | sort -V | tail -1)

badging=$("$aapt2" dump badging "$apk")
pkg=$(sed -n "s/^package: name='\([^']*\)'.*/\1/p" <<<"$badging")
ver=$(sed -n "s/^package: .*versionName='\([^']*\)'.*/\1/p" <<<"$badging")
label=$(sed -n "s/^application-label:'\(.*\)'$/\1/p" <<<"$badging" | head -1)
sdk=$(sed -n "s/^minSdkVersion:'\([0-9]*\)'.*/\1/p" <<<"$badging")
[ -n "$pkg" ] && [ -n "$ver" ] || { echo "could not read package/version from $apk" >&2; exit 1; }

# Use the existing entry's name for the file if there is one (e.g. "Deck of Cards" for label "Poly Deck").
name=$(python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(next((a["name"] for a in d["apps"] if a["package"]==sys.argv[2]), sys.argv[3]))' \
  "$root/apps/apps.json" "$pkg" "$label")
file="$(python3 -c 'import sys; print("".join(c for w in sys.argv[1].split() for c in w[:1].upper()+w[1:] if c.isalnum()))' "$name")-$ver.apk"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp "$apk" "$tmp/$file"

gh release view "$tag" -R "$repo" >/dev/null 2>&1 ||
  gh release create "$tag" -R "$repo" --title "Android apps — ${tag#android-}" \
    --notes "Android builds from Boolean Axis, listed at https://booleanaxis.com/apps/."
gh release upload "$tag" "$tmp/$file" -R "$repo" --clobber

url="https://github.com/$repo/releases/download/$tag/$file"
code=$(curl -sIL -o /dev/null -w '%{http_code}' "$url")
echo "$url -> $code"
[ "$code" = 200 ] || { echo "download link is not 200" >&2; exit 1; }

python3 - "$root/apps/apps.json" "$tmp/$file" "$pkg" "$ver" "$name" "$cat" "$url" "${sdk:-0}" <<'EOF'
import json, sys, hashlib, os, datetime
path, f, pkg, ver, name, cat, url, sdk = sys.argv[1:]
ANDROID = {21:"5.0",22:"5.1",23:"6.0",24:"7.0",25:"7.1",26:"8.0",27:"8.1",28:"9",29:"10",30:"11",31:"12",32:"12L",33:"13",34:"14",35:"15",36:"16"}
d = json.load(open(path))
if not any(c["id"] == cat for c in d["categories"]):
    d["categories"].append({"id": cat, "name": cat.replace("-", " ").title(), "blurb": ""})
b = open(f, "rb").read()
app = next((a for a in d["apps"] if a["package"] == pkg), None)
if app is None:
    slug = "".join(ch for ch in name.lower() if ch.isalnum())
    app = {"id": slug, "name": name, "icon": f"icons/{slug}.png", "description": "TODO: one line about the app."}
    d["apps"].append(app)
    print(f"new app: fill in description and icon for {slug} in apps/apps.json")
app.update(category=cat, version=ver, package=pkg, file=os.path.basename(f), url=url, bytes=len(b),
           sha256=hashlib.sha256(b).hexdigest(), minAndroid=ANDROID.get(int(sdk), f"API {sdk}"),
           released=datetime.date.today().isoformat())
json.dump(d, open(path, "w"), indent=2, ensure_ascii=False)
open(path, "a").write("\n")
print(f"apps.json: {name} {ver} ({cat})")
EOF
echo "Now: git diff apps/apps.json, then commit and push."
