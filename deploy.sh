#!/bin/sh
# push the site to cloudflare pages (christiant.me)
set -e
cd "$(dirname "$0")"
out=$(mktemp -d)
cp -R index.html 404.html _redirects christian.vcf assets "$out"/
npx --yes wrangler pages deploy "$out" --project-name christiant-me --branch master
rm -rf "$out"
