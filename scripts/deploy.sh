#!/usr/bin/env bash
# Publica a landing page no GitHub Pages (branch gh-pages do repositório marketing-af/natal-europeu).
#
# Uso: npm run deploy   (a partir da branch main, sem mudanças pendentes)
#
# O build exige VITE_LEADS_ENDPOINT e VITE_POLITICA_URL em .env.production.local.
# A branch gh-pages guarda só o resultado do build: cada publicação substitui a anterior.
set -euo pipefail
cd "$(dirname "$0")/.."

ramo=$(git rev-parse --abbrev-ref HEAD)
if [ "$ramo" != "main" ]; then
  echo "✗ Publique a partir da main (você está em '$ramo'). Faça o merge de dev em main primeiro." >&2
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "✗ Há mudanças não commitadas. Commite ou descarte antes de publicar." >&2
  exit 1
fi

versao=$(git rev-parse --short HEAD)
echo "→ Build de produção ($versao)…"
PUBLICAR=1 npm run build

# Monta um commit só com o conteúdo de dist/, sem trocar de branch nem mexer na pasta de trabalho.
indice=$(mktemp)
trap 'rm -f "$indice"' EXIT
rm -f "$indice"
GIT_INDEX_FILE="$indice" git --work-tree=dist add -A
arvore=$(GIT_INDEX_FILE="$indice" git write-tree)
commit=$(git commit-tree "$arvore" -m "publica $versao")

echo "→ Enviando para a branch gh-pages…"
git push --force origin "$commit:refs/heads/gh-pages"
echo "✓ Publicado: versão $versao. O GitHub Pages leva cerca de um minuto para atualizar."
